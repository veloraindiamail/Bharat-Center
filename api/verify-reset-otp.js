import {Timestamp} from 'firebase-admin/firestore';
import {
  MAX_VERIFY_ATTEMPTS,
  OTP_COLLECTION,
  getAdminServices,
  isValidNewPassword,
  isValidOtpCode,
  normalizeIndianPhone,
  parseJsonBody,
  verifyOtpHash,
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

  const otp = typeof body.otp === 'string' ? body.otp.trim() : '';
  if (!isValidOtpCode(otp)) {
    return res.status(400).json({
      success: false,
      error: 'Please enter a valid 6-digit OTP code.',
    });
  }

  const newPassword = body.newPassword;
  if (!isValidNewPassword(newPassword)) {
    return res.status(400).json({
      success: false,
      error: 'Password must be between 8 and 128 characters.',
    });
  }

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

      // Atomically claim this OTP so concurrent replay requests are rejected.
      tx.update(docRef, {
        verified: true,
        verifiedAt: Timestamp.fromMillis(now),
        attempts: attempts + 1,
      });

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
