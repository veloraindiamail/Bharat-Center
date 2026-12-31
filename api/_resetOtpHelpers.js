import crypto from 'node:crypto';
import {applicationDefault, cert, getApp, getApps, initializeApp} from 'firebase-admin/app';
import {getAuth} from 'firebase-admin/auth';
import {getFirestore} from 'firebase-admin/firestore';

export const OTP_COLLECTION = 'password_reset_otps';
export const OTP_TTL_MS = 5 * 60 * 1000; // 5 minutes
export const RATE_LIMIT_MS = 60 * 1000; // 60 seconds
export const MAX_VERIFY_ATTEMPTS = 5;
export const FIREBASE_PROJECT_ID = 'bharat-center';

export function parseJsonBody(req) {
  if (!req || req.body == null) return null;
  if (typeof req.body === 'object' && !Array.isArray(req.body)) return req.body;
  if (typeof req.body === 'string') {
    try {
      const parsed = JSON.parse(req.body);
      return parsed && typeof parsed === 'object' && !Array.isArray(parsed) ? parsed : null;
    } catch {
      return null;
    }
  }
  return null;
}

export function normalizeIndianPhone(raw) {
  if (typeof raw !== 'string') return null;
  const trimmed = raw.trim();
  if (!/^[6-9]\d{9}$/.test(trimmed)) return null;
  return trimmed;
}

export function isValidOtpCode(raw) {
  if (typeof raw !== 'string') return false;
  return /^\d{6}$/.test(raw.trim());
}

export function isValidNewPassword(raw) {
  if (typeof raw !== 'string') return false;
  return raw.length >= 8 && raw.length <= 128;
}

export function generateSixDigitOtp() {
  return crypto.randomInt(100000, 1000000).toString();
}

export function createOtpSalt() {
  return crypto.randomBytes(16).toString('hex');
}

export function hashOtp(phone, otp, salt) {
  const pepper = process.env.OTP_HASH_SECRET || '';
  return crypto.scryptSync(`${phone}:${otp}`, `${salt}:${pepper}`, 32).toString('hex');
}

export function verifyOtpHash(phone, otp, salt, expectedHash) {
  if (typeof salt !== 'string' || typeof expectedHash !== 'string' || !salt || !expectedHash) {
    return false;
  }
  const computedHex = hashOtp(phone, otp, salt);
  const computedBuf = Buffer.from(computedHex, 'hex');
  const expectedBuf = Buffer.from(expectedHash, 'hex');
  if (computedBuf.length !== expectedBuf.length || computedBuf.length === 0) {
    return false;
  }
  return crypto.timingSafeEqual(computedBuf, expectedBuf);
}

function getOrInitAdminApp() {
  if (getApps().length > 0) {
    return getApp();
  }

  const serviceAccountJson = process.env.FIREBASE_SERVICE_ACCOUNT_JSON;
  if (serviceAccountJson && serviceAccountJson.trim()) {
    let parsed;
    try {
      parsed = JSON.parse(serviceAccountJson);
    } catch {
      throw new Error('FIREBASE_SERVICE_ACCOUNT_JSON is not valid JSON.');
    }
    if (typeof parsed.private_key === 'string') {
      parsed.private_key = parsed.private_key.replace(/\\n/g, '\n');
    }
    return initializeApp({
      credential: cert(parsed),
      projectId: parsed.project_id || FIREBASE_PROJECT_ID,
    });
  }

  return initializeApp({
    credential: applicationDefault(),
    projectId: FIREBASE_PROJECT_ID,
  });
}

export function getAdminServices() {
  const app = getOrInitAdminApp();
  return {
    adminDb: getFirestore(app),
    adminAuth: getAuth(app),
  };
}
