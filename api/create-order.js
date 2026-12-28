const MAX_AMOUNT_INR = 500000;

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

function sanitizeNotes(rawNotes) {
  if (!rawNotes || typeof rawNotes !== 'object' || Array.isArray(rawNotes)) {
    return {};
  }
  const clean = {};
  const entries = Object.entries(rawNotes).slice(0, 15);
  for (const [key, value] of entries) {
    const safeKey = String(key).trim().slice(0, 64);
    if (!safeKey) continue;
    clean[safeKey] = String(value ?? '').trim().slice(0, 256);
  }
  return clean;
}

export default async function handler(req, res) {
  if (req.method !== 'POST') {
    res.setHeader('Allow', 'POST');
    return res.status(405).json({error: 'Method not allowed'});
  }

  const keyId = process.env.RAZORPAY_KEY_ID;
  const keySecret = process.env.RAZORPAY_KEY_SECRET;

  if (!keyId || !keySecret) {
    return res.status(500).json({
      error: 'Razorpay credentials are not configured on the server.',
    });
  }

  const body = parseJsonBody(req);
  if (!body) {
    return res.status(400).json({error: 'Invalid JSON request body.'});
  }

  const numericAmount = Number(body.amount);
  if (!Number.isFinite(numericAmount) || numericAmount < 1 || numericAmount > MAX_AMOUNT_INR) {
    return res.status(400).json({
      error: `Amount must be a valid number between 1 and ${MAX_AMOUNT_INR} INR.`,
    });
  }

  const amountInPaise = Math.round(numericAmount * 100);
  const rawReceipt = typeof body.receipt === 'string' ? body.receipt.trim() : '';
  const receipt = (rawReceipt || `bc_${Date.now()}`).replace(/[^A-Za-z0-9_-]/g, '').slice(0, 40);
  const notes = sanitizeNotes(body.notes);

  try {
    const authHeader = Buffer.from(`${keyId}:${keySecret}`).toString('base64');
    const razorpayResponse = await fetch('https://api.razorpay.com/v1/orders', {
      method: 'POST',
      headers: {
        Authorization: `Basic ${authHeader}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        amount: amountInPaise,
        currency: 'INR',
        receipt,
        notes,
      }),
    });

    const data = await razorpayResponse.json().catch(() => ({}));

    if (!razorpayResponse.ok || !data.id) {
      const description =
        data?.error?.description || 'Failed to create Razorpay payment order.';
      return res.status(razorpayResponse.status >= 400 ? razorpayResponse.status : 502).json({
        error: description,
      });
    }

    return res.status(200).json({
      orderId: data.id,
      amount: data.amount,
      currency: data.currency || 'INR',
      keyId,
    });
  } catch {
    return res.status(502).json({
      error: 'Unable to reach Razorpay servers. Please try again.',
    });
  }
}
