import crypto from 'node:crypto';

function parseJsonBody(req) {
  if (!req || req.body == null) return null;
  if (typeof req.body === 'object') return req.body;
  if (typeof req.body === 'string') {
    try {
      return JSON.parse(req.body);
    } catch {
      return null;
    }
  }
  return null;
}

export default async function handler(req, res) {
  if (req.method !== 'POST') {
    res.setHeader('Allow', 'POST');
    return res.status(405).json({error: 'Method not allowed'});
  }

  const keySecret = process.env.RAZORPAY_KEY_SECRET;
  if (!keySecret) {
    return res.status(500).json({
      verified: false,
      error: 'Razorpay secret is not configured on the server.',
    });
  }

  const body = parseJsonBody(req);
  if (!body) {
    return res.status(400).json({
      verified: false,
      error: 'Invalid JSON request body.',
    });
  }

  const orderId = typeof body.razorpay_order_id === 'string' ? body.razorpay_order_id.trim() : '';
  const paymentId =
    typeof body.razorpay_payment_id === 'string' ? body.razorpay_payment_id.trim() : '';
  const signature =
    typeof body.razorpay_signature === 'string' ? body.razorpay_signature.trim() : '';

  if (
    !orderId ||
    !paymentId ||
    !signature ||
    orderId.length > 128 ||
    paymentId.length > 128 ||
    signature.length > 256
  ) {
    return res.status(400).json({
      verified: false,
      error: 'Missing or invalid Razorpay payment verification fields.',
    });
  }

  const expectedSignature = crypto
    .createHmac('sha256', keySecret)
    .update(`${orderId}|${paymentId}`)
    .digest('hex');

  const expectedBuf = Buffer.from(expectedSignature, 'utf8');
  const providedBuf = Buffer.from(signature, 'utf8');

  const isValid =
    expectedBuf.length === providedBuf.length &&
    crypto.timingSafeEqual(expectedBuf, providedBuf);

  if (!isValid) {
    return res.status(400).json({
      verified: false,
      error: 'Invalid payment signature.',
    });
  }

  return res.status(200).json({verified: true});
}
