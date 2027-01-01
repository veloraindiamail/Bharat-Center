import {Timestamp} from 'firebase-admin/firestore';
import {
  MAX_VERIFY_ATTEMPTS,
  OTP_COLLECTION,
  RESET_TOKEN_TTL_MS,
  createOtpSalt,
  generateResetToken,
  getAdminServices,
  hashResetToken,
  isValidNewPassword,
  isValidOtpCode,
  isValidResetToken,
  normalizeIndianPhone,
  parseJsonBody,
  verifyOtpHash,
  verifyResetTokenHash,
} from './_resetOtpHelpers.js';

function getAuthErrorCode(err) {
  if (err && typeof err === 'object' && 'code' in err) {
    return String(err.code || '');
  }
  return '';
}

async function findAuthUserByPhone(adminAuth, phone) {
  const candidateEmails = [`${phone}@bharatcenter.in`, `${phone}@mobile.bharatcenter.in`];
  for (const email of candidateEmails) {
    try {
      const userRecord = await adminAuth.getUserByEmail(email);
      if (userRecord) return userRecord;
    } catch (err) {
      if (getAuthErrorCode(err) !== 'auth/user-not-found') {
        throw err;
      }
    }
  }
  return null;
}

async function updatePasswordAndCleanup(adminAuth, docRef, phone, newPassword, res) {
  try {
    const userRecord = await findAuthUserByPhone(adminAuth, phone);
    if (!userRecord) {
      await docRef.delete().catch(() => {});
      return res.status(404).json({
        success: false,
        error:
          'No password-based account was found for this mobile number. Try Continue with Google or create a new account.',
      });
    }

    await adminAuth.updateUser(userRecord.uid, {password: newPassword});
    await adminAuth.revokeRefreshTokens(userRecord.uid).catch(() => {});
    await docRef.delete().catch(() => {});

    return res.status(200).json({success: true});
  } catch {
    await docRef.delete().catch(() => {});
    return res.status(500).json({
      success: false,
      error: 'Unable to update your password right now. Please request a new OTP and try again.',
    });
  }
}

export default async function handler(req, res) {
  if (req.method !== 'POST') {
    res.setHeader('Allow', 'POST');
    return res.status(405).json({success: false, error: 'Method not allowed.'});
  }

  const body = parseJsonBody(req);
  if (!body) {
    return res.status(400).json({
      success: false,
      error: 'Invalid JSON request body.',
    });
  }

  const phone = normalizeIndianPhone(body.phone);
  if (!phone) {
    return res.status(400).json({
      success: false,
      error: 'Please enter a valid 10-digit Indian mobile number.',
    });
  }

  const hasResetToken = body.resetToken !== undefined && body.resetToken !== null && body.resetToken !== '';
  const isVerifyOnly = body.verifyOnly === true || (!hasResetToken && body.newPassword === undefined);

  let adminDb;
  let adminAuth;
  try {
    ({adminDb, adminAuth} = getAdminServices());
  } catch {
    return res.status(500).json({
      success: false,
      error: 'Server authentication service is not configured.',
    });
  }

  const docRef = adminDb.collection(OTP_COLLECTION).doc(phone);
  const now = Date.now();

  // --- STEP 2: Finalize password reset using the single-use server-issued resetToken ---
  if (hasResetToken) {
    const resetToken = typeof body.resetToken === 'string' ? body.resetToken.trim() : '';
    if (!isValidResetToken(resetToken)) {
      return res.status(400).json({
        success: false,
        error: 'Invalid or expired verification session. Please request a new OTP.',
      });
    }

    const newPassword = body.newPassword;
    if (!isValidNewPassword(newPassword)) {
      return res.status(400).json({
        success: false,
        error: 'Password must be between 8 and 128 characters.',
      });
    }

    let tokenCheck;
    try {
      tokenCheck = await adminDb.runTransaction(async (tx) => {
        const snap = await tx.get(docRef);
        if (!snap.exists) {
          return {
            ok: false,
            status: 400,
            error: 'Verification session expired. Please request a new OTP.',
          };
        }

        const record = snap.data() || {};
        if (record.verified !== true || record.resetUsed === true) {
          return {
            ok: false,
            status: 400,
            error: 'This verification has already been used. Please request a new OTP.',
          };
        }

        const resetExpiresAtMs =
          typeof record.resetExpiresAtMs === 'number'
            ? record.resetExpiresAtMs
            : record.resetExpiresAt?.toMillis?.() ?? 0;

        if (!resetExpiresAtMs || now > resetExpiresAtMs) {
          tx.delete(docRef);
          return {
            ok: false,
            status: 400,
            error: 'Verification session expired. Please request a new OTP.',
          };
        }

        const resetAttempts = Number.isFinite(Number(record.resetAttempts))
          ? Number(record.resetAttempts)
          : 0;
        if (resetAttempts >= MAX_VERIFY_ATTEMPTS) {
          tx.delete(docRef);
          return {
            ok: false,
            status: 429,
            error: 'Too many invalid attempts. Please request a new OTP.',
          };
        }

        const tokenMatches = verifyResetTokenHash(
          phone,
          resetToken,
          record.resetTokenSalt,
          record.resetTokenHash
        );
        if (!tokenMatches) {
          const nextAttempts = resetAttempts + 1;
          if (nextAttempts >= MAX_VERIFY_ATTEMPTS) {
            tx.delete(docRef);
            return {
              ok: false,
              status: 429,
              error: 'Too many invalid attempts. Please request a new OTP.',
            };
          }
          tx.update(docRef, {resetAttempts: nextAttempts});
          return {
            ok: false,
            status: 400,
            error: 'Invalid verification session. Please request a new OTP.',
          };
        }

        // Atomically consume the reset token so it cannot be reused or replayed concurrently.
        tx.update(docRef, {
          resetUsed: true,
          resetUsedAt: Timestamp.fromMillis(now),
        });

        return {ok: true};
      });
    } catch {
      return res.status(500).json({
        success: false,
        error: 'Unable to verify reset session right now. Please try again.',
      });
    }

    if (!tokenCheck.ok) {
      return res.status(tokenCheck.status).json({
        success: false,
        error: tokenCheck.error,
      });
    }

    return updatePasswordAndCleanup(adminAuth, docRef, phone, newPassword, res);
  }

  // --- STEP 1: Verify the 6-digit OTP (or legacy single-step OTP + newPassword) ---
  const otp = typeof body.otp === 'string' ? body.otp.trim() : '';
  if (!isValidOtpCode(otp)) {
    return res.status(400).json({
      success: false,
      error: 'Please enter a valid 6-digit OTP code.',
    });
  }

  if (!isVerifyOnly && !isValidNewPassword(body.newPassword)) {
    return res.status(400).json({
      success: false,
      error: 'Password must be between 8 and 128 characters.',
    });
  }

  const resetToken = isVerifyOnly ? generateResetToken() : '';
  const resetTokenSalt = isVerifyOnly ? createOtpSalt() : '';
  const resetTokenHash = isVerifyOnly ? hashResetToken(phone, resetToken, resetTokenSalt) : '';

  let verification;
  try {
    verification = await adminDb.runTransaction(async (tx) => {
      const snap = await tx.get(docRef);
      if (!snap.exists) {
        return {
          ok: false,
          status: 400,
          error: 'No active OTP found for this mobile number. Please request a new OTP.',
        };
      }

      const record = snap.data() || {};
      if (record.deliveryPending === true) {
        return {
          ok: false,
          status: 400,
          error: 'No active OTP found for this mobile number. Please request a new OTP.',
        };
      }

      if (record.verified === true) {
        return {
          ok: false,
          status: 400,
          error: 'This OTP has already been used. Please request a new OTP.',
        };
      }

      const expiresAtMs =
        typeof record.expiresAtMs === 'number'
          ? record.expiresAtMs
          : record.expiresAt?.toMillis?.() ?? 0;

      if (!expiresAtMs || now > expiresAtMs) {
        tx.delete(docRef);
        return {
          ok: false,
          status: 400,
          error: 'This OTP has expired. Please request a new OTP.',
        };
      }

      const attempts = Number.isFinite(Number(record.attempts)) ? Number(record.attempts) : 0;
      if (attempts >= MAX_VERIFY_ATTEMPTS) {
        tx.delete(docRef);
        return {
          ok: false,
          status: 429,
          error: 'Too many invalid attempts. Please request a new OTP.',
        };
      }

      const isMatch = verifyOtpHash(phone, otp, record.otpSalt, record.otpHash);
      if (!isMatch) {
        const nextAttempts = attempts + 1;
        if (nextAttempts >= MAX_VERIFY_ATTEMPTS) {
          tx.delete(docRef);
          return {
            ok: false,
            status: 429,
            error: 'Too many invalid attempts. Please request a new OTP.',
          };
        }
        tx.update(docRef, {attempts: nextAttempts});
        return {
          ok: false,
          status: 400,
          error: 'Invalid OTP code. Please check and try again.',
        };
      }

      if (isVerifyOnly) {
        // Atomically mark OTP verified and issue a single-use short-lived reset token for Step 2.
        tx.update(docRef, {
          verified: true,
          verifiedAt: Timestamp.fromMillis(now),
          attempts: attempts + 1,
          resetUsed: false,
          resetAttempts: 0,
          resetTokenSalt,
          resetTokenHash,
          resetExpiresAt: Timestamp.fromMillis(now + RESET_TOKEN_TTL_MS),
          resetExpiresAtMs: now + RESET_TOKEN_TTL_MS,
        });
      } else {
        // Legacy single-step mode: mark OTP claimed before updating password.
        tx.update(docRef, {
          verified: true,
          verifiedAt: Timestamp.fromMillis(now),
          attempts: attempts + 1,
          resetUsed: true,
        });
      }

      return {ok: true};
    });
  } catch {
    return res.status(500).json({
      success: false,
      error: 'Unable to verify OTP right now. Please try again.',
    });
  }

  if (!verification.ok) {
    return res.status(verification.status).json({
      success: false,
      error: verification.error,
    });
  }

  if (isVerifyOnly) {
    return res.status(200).json({
      success: true,
      verified: true,
      resetToken,
    });
  }

  return updatePasswordAndCleanup(adminAuth, docRef, phone, body.newPassword, res);
}
