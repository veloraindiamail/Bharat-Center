import {Timestamp} from 'firebase-admin/firestore';
import {
  OTP_COLLECTION,
  OTP_TTL_MS,
  RATE_LIMIT_MS,
  createOtpSalt,
  generateSixDigitOtp,
  getAdminServices,
  hashOtp,
  normalizeIndianPhone,
  parseJsonBody,
} from './_resetOtpHelpers.js';

const NINZASMS_ENDPOINT = 'https://ninzasms.in.net/auth/send_sms.php';
const SMS_TIMEOUT_MS = 12000;

export default async function handler(req, res) {
  if (req.method !== 'POST') {
    res.setHeader('Allow', 'POST');
    return res.status(405).json({success: false, error: 'Method not allowed.'});
  }

  const apiKey = process.env.NINZASMS_API_KEY;
  if (!apiKey || !apiKey.trim()) {
    return res.status(500).json({
      success: false,
      error: 'SMS service is not configured on the server.',
    });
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

  let adminDb;
  try {
    ({adminDb} = getAdminServices());
  } catch {
    return res.status(500).json({
      success: false,
      error: 'Server authentication storage is not configured.',
    });
  }

  const otp = generateSixDigitOtp();
  const otpSalt = createOtpSalt();
  const otpHash = hashOtp(phone, otp, otpSalt);
  const docRef = adminDb.collection(OTP_COLLECTION).doc(phone);
  const now = Date.now();

  try {
    const rateLimitResult = await adminDb.runTransaction(async (tx) => {
      const snap = await tx.get(docRef);
      if (snap.exists) {
        const existing = snap.data() || {};
        const lastSentMs =
          typeof existing.lastSentAtMs === 'number'
            ? existing.lastSentAtMs
            : existing.lastSentAt?.toMillis?.() ?? 0;

        if (lastSentMs > 0 && now - lastSentMs < RATE_LIMIT_MS) {
          const retryAfterSeconds = Math.ceil((RATE_LIMIT_MS - (now - lastSentMs)) / 1000);
          return {allowed: false, retryAfterSeconds};
        }
      }

      tx.set(docRef, {
        phone,
        otpHash,
        otpSalt,
        expiresAt: Timestamp.fromMillis(now + OTP_TTL_MS),
        expiresAtMs: now + OTP_TTL_MS,
        lastSentAt: Timestamp.fromMillis(now),
        lastSentAtMs: now,
        attempts: 0,
        verified: false,
        deliveryPending: true,
      });

      return {allowed: true};
    });

    if (!rateLimitResult.allowed) {
      res.setHeader('Retry-After', String(rateLimitResult.retryAfterSeconds));
      return res.status(429).json({
        success: false,
        error: `Please wait ${rateLimitResult.retryAfterSeconds} seconds before requesting another OTP.`,
        retryAfterSeconds: rateLimitResult.retryAfterSeconds,
      });
    }
  } catch {
    return res.status(500).json({
      success: false,
      error: 'Unable to prepare OTP request right now. Please try again.',
    });
  }

  const senderId = (process.env.NINZASMS_SENDER_ID || '16482').trim();
  const controller = new AbortController();
  const timeoutId = setTimeout(() => controller.abort(), SMS_TIMEOUT_MS);

  try {
    const smsResponse = await fetch(NINZASMS_ENDPOINT, {
      method: 'POST',
      headers: {
        Authorization: apiKey.trim(),
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        sender_id: senderId,
        numbers: phone,
        rout: 'sms',
        variables_values: otp,
      }),
      signal: controller.signal,
    });

    clearTimeout(timeoutId);
    const data = await smsResponse.json().catch(() => ({}));

    if (!smsResponse.ok || data?.status !== 1) {
      await docRef.delete().catch(() => {});
      return res.status(502).json({
        success: false,
        error: 'Unable to send SMS OTP right now. Please verify the mobile number and try again.',
      });
    }

    await docRef.update({deliveryPending: false}).catch(() => {});
    return res.status(200).json({success: true});
  } catch {
    clearTimeout(timeoutId);
    await docRef.delete().catch(() => {});
    return res.status(502).json({
      success: false,
      error: 'Unable to reach SMS gateway. Please try again in a moment.',
    });
  }
}
