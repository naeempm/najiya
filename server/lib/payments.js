// Razorpay payment links, created and tracked from the admin panel.
// The key secret stays on this server: it is read from the environment and
// never sent to the browser. Clients pay on Razorpay's own page, so no card
// or bank details ever reach this site.
import mongoose from 'mongoose';

const API = 'https://api.razorpay.com/v1/payment_links';
// Two-decimal currencies only, so an amount is always sent as amount x 100
const CURRENCIES = ['INR', 'AED', 'SAR', 'QAR', 'USD', 'GBP', 'EUR', 'CAD', 'AUD'];
const OPEN_STATUSES = ['created', 'partially_paid'];
const LINK_ID = /^plink_[A-Za-z0-9]+$/;
const SITE_URL = 'https://www.speechconnect.in';
const isLive = () => Boolean(process.env.VERCEL || process.env.NODE_ENV === 'production');

const paymentSchema = new mongoose.Schema(
  {
    linkId: { type: String, required: true, unique: true },
    shortUrl: { type: String, required: true },
    name: { type: String, required: true, trim: true },
    phone: { type: String, default: '' },
    email: { type: String, default: '' },
    description: { type: String, default: '' },
    // In the smallest unit (paise, fils, cents), as Razorpay uses
    amount: { type: Number, required: true },
    amountPaid: { type: Number, default: 0 },
    currency: { type: String, enum: CURRENCIES, default: 'INR' },
    status: { type: String, default: 'created' },
    expiresAt: { type: Date, default: null },
  },
  { timestamps: true, versionKey: false },
);

paymentSchema.set('toJSON', {
  transform: (_document, returnedObject) => {
    returnedObject.id = returnedObject._id.toString();
    // What the client receives. The website page shows the Speech Connect
    // picture in WhatsApp. It can only find payments in the live database,
    // so a local server shares Razorpay's own link.
    returnedObject.shareUrl = isLive()
      ? `${SITE_URL}/pay/${returnedObject.linkId.replace('plink_', '')}`
      : returnedObject.shortUrl;
    delete returnedObject._id;
  },
});

const Payment = mongoose.model('Payment', paymentSchema);

class PaymentError extends Error {
  constructor(status, message) {
    super(message);
    this.status = status;
  }
}

function credentials() {
  const clean = (value) => value?.replace(/^["']|["']$/g, '').trim();
  return { id: clean(process.env.RAZORPAY_KEY_ID), secret: clean(process.env.RAZORPAY_KEY_SECRET) };
}

async function razorpay(path = '', body) {
  const { id, secret } = credentials();
  if (!id || !secret) {
    throw new PaymentError(503, 'Razorpay is not connected. Set RAZORPAY_KEY_ID and RAZORPAY_KEY_SECRET on the server.');
  }
  let response;
  try {
    response = await fetch(`${API}${path}`, {
      method: body ? 'POST' : 'GET',
      headers: {
        Authorization: `Basic ${Buffer.from(`${id}:${secret}`).toString('base64')}`,
        'Content-Type': 'application/json',
      },
      body: body && JSON.stringify(body),
      signal: AbortSignal.timeout(15000),
    });
  } catch {
    // The request may still have gone through, so don't suggest a blind retry
    throw new PaymentError(502, 'No reply from Razorpay. Check your Razorpay dashboard before trying again.');
  }
  const data = await response.json().catch(() => ({}));
  if (!response.ok) {
    if (response.status === 401) {
      throw new PaymentError(502, 'Razorpay rejected the API keys. Check them in the server settings.');
    }
    throw new PaymentError(502, `Razorpay: ${data.error?.description || `error ${response.status}`}`);
  }
  return data;
}

// "1500.50" -> 150050, without floating-point rounding
function toMinorUnits(value) {
  const match = String(value ?? '').trim().match(/^(\d{1,7})(?:\.(\d{1,2}))?$/);
  const minor = match ? Number(match[1]) * 100 + Number((match[2] || '').padEnd(2, '0')) : 0;
  if (minor < 100) throw new PaymentError(400, 'Enter an amount of at least 1, with up to 2 decimals.');
  return minor;
}

function toPhone(value) {
  const raw = String(value ?? '').trim();
  if (!raw) return '';
  const digits = raw.replace(/\D/g, '').replace(/^00/, '');
  // A bare 10-digit number is taken as Indian
  const full = !raw.startsWith('+') && digits.length === 10 ? `91${digits}` : digits;
  if (full.length < 10 || full.length > 15) {
    throw new PaymentError(400, 'Enter the mobile number with its country code, e.g. +971 50 000 0000.');
  }
  return `+${full}`;
}

function linkRequestFrom(body = {}) {
  const name = String(body.name ?? '').trim();
  if (name.length < 2 || name.length > 100) throw new PaymentError(400, "Enter the client's name.");
  const currency = body.currency || 'INR';
  if (!CURRENCIES.includes(currency)) throw new PaymentError(400, 'This currency is not supported.');
  const email = String(body.email ?? '').trim().toLowerCase();
  if (email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) throw new PaymentError(400, 'Check the email address.');
  const days = Number(body.expiresInDays ?? 7);
  if (!Number.isInteger(days) || days < 1 || days > 90) {
    throw new PaymentError(400, 'The link can be valid for 1 to 90 days.');
  }
  return {
    name,
    currency,
    email,
    phone: toPhone(body.phone),
    amount: toMinorUnits(body.amount),
    description: String(body.description ?? '').trim().slice(0, 250) || 'Speech therapy session',
    expiresAt: new Date(Date.now() + days * 86400000),
  };
}

async function syncPayment(payment) {
  const link = await razorpay(`/${payment.linkId}`);
  payment.set({ status: link.status, amountPaid: link.amount_paid || 0 });
  await payment.save();
}

function sendError(error, response, next) {
  if (error instanceof PaymentError) return response.status(error.status).json({ error: error.message });
  return next(error);
}

// The default admin login is public in the source code. Without a private
// password and token secret, payments only work from this same computer.
function requireSecureLogin(request, response, next) {
  const hasOwnLogin = process.env.JWT_SECRET && process.env.ADMIN_PASSWORD;
  const local = ['127.0.0.1', '::1', '::ffff:127.0.0.1'].includes(request.socket?.remoteAddress);
  if (hasOwnLogin || (!isLive() && local)) return next();
  return response.status(503).json({
    error: 'Payments are locked. Set JWT_SECRET and ADMIN_PASSWORD in the server settings, then redeploy.',
  });
}

const escapeHtml = (value) =>
  String(value).replace(/[&<>"']/g, (char) => `&#${char.charCodeAt(0)};`);

function payPage(payment) {
  const amount = new Intl.NumberFormat('en-IN', { style: 'currency', currency: payment.currency })
    .format(payment.amount / 100);
  const summary = escapeHtml(`${amount} for ${payment.description}. Tap to pay securely with Razorpay.`);
  const target = escapeHtml(payment.shortUrl);
  return `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<meta name="robots" content="noindex">
<title>Speech Connect payment</title>
<meta property="og:type" content="website">
<meta property="og:site_name" content="Speech Connect">
<meta property="og:title" content="Speech Connect payment">
<meta property="og:description" content="${summary}">
<meta property="og:image" content="${SITE_URL}/images/speech-connect-share.jpg">
<meta property="og:image:width" content="1200">
<meta property="og:image:height" content="630">
<meta name="twitter:card" content="summary_large_image">
</head>
<body style="font-family:sans-serif;text-align:center;padding:48px 20px;color:#22302b">
<h1>Speech Connect</h1>
<p>${summary}</p>
<p><a id="pay" href="${target}" style="display:inline-block;padding:14px 28px;border-radius:99px;background:#3f6f5b;color:#fff;text-decoration:none">Continue to payment</a></p>
<script>location.replace(document.getElementById('pay').href)</script>
</body>
</html>`;
}

export function registerPaymentRoutes(app, authenticateToken) {
  // Public: the website forwards speechconnect.in/pay/... here. Link
  // previews read the picture; people go straight on to Razorpay.
  app.get('/pay/:code', async (request, response, next) => {
    try {
      const linkId = `plink_${request.params.code}`;
      const payment = LINK_ID.test(linkId) ? await Payment.findOne({ linkId }) : null;
      response.set({ 'X-Robots-Tag': 'noindex', 'Cache-Control': 'no-store' });
      if (!payment || !payment.shortUrl.startsWith('https://rzp.io/')) {
        return response.status(404).type('text').send('Payment link not found. Please contact Speech Connect.');
      }
      return response.type('html').send(payPage(payment));
    } catch (error) {
      return next(error);
    }
  });

  const guard = [authenticateToken, requireSecureLogin];

  app.get('/api/admin/payments', guard, async (_request, response, next) => {
    try {
      const { id, secret } = credentials();
      response.json({
        mode: !id || !secret ? 'off' : id.startsWith('rzp_live_') ? 'live' : 'test',
        payments: await Payment.find().sort({ createdAt: -1 }),
      });
    } catch (error) {
      next(error);
    }
  });

  app.post('/api/admin/payments', guard, async (request, response, next) => {
    try {
      const details = linkRequestFrom(request.body);
      const customer = { name: details.name };
      if (details.phone) customer.contact = details.phone;
      if (details.email) customer.email = details.email;

      const link = await razorpay('', {
        amount: details.amount,
        currency: details.currency,
        description: details.description,
        customer,
        // The admin shares the link; Razorpay sends nothing by itself
        notify: { sms: false, email: false },
        reminder_enable: false,
        expire_by: Math.floor(details.expiresAt.getTime() / 1000),
      });
      try {
        const payment = await Payment.create({
          ...details,
          linkId: link.id,
          shortUrl: link.short_url,
          status: link.status,
        });
        return response.status(201).json(payment);
      } catch (error) {
        console.error('[Payments] Link created but not saved:', link.id, error.message);
        throw new PaymentError(500, `The link was created but could not be saved here. Copy it now: ${link.short_url}`);
      }
    } catch (error) {
      return sendError(error, response, next);
    }
  });

  // Asks Razorpay for the latest status of links that are still open
  app.post('/api/admin/payments/sync', guard, async (_request, response, next) => {
    try {
      const open = await Payment.find({ status: { $in: OPEN_STATUSES } }).sort({ createdAt: -1 }).limit(50);
      let failed = 0;
      let lastError = null;
      for (let i = 0; i < open.length; i += 5) {
        const results = await Promise.allSettled(open.slice(i, i + 5).map(syncPayment));
        for (const result of results) {
          if (result.status === 'rejected') {
            failed += 1;
            lastError = result.reason;
          }
        }
      }
      if (failed && failed === open.length) throw lastError;
      response.json({ failed, payments: await Payment.find().sort({ createdAt: -1 }) });
    } catch (error) {
      sendError(error, response, next);
    }
  });

  app.post('/api/admin/payments/:id/cancel', guard, async (request, response, next) => {
    try {
      const { id } = request.params;
      const payment = mongoose.isValidObjectId(id) ? await Payment.findById(id) : null;
      if (!payment || !LINK_ID.test(payment.linkId)) {
        return response.status(404).json({ error: 'Payment link not found.' });
      }
      // It may have been paid since the page was loaded
      await syncPayment(payment);
      if (payment.status !== 'created') {
        throw new PaymentError(409, `This link can't be cancelled: it is ${payment.status.replace('_', ' ')}.`);
      }
      const link = await razorpay(`/${payment.linkId}/cancel`, {});
      payment.status = link.status;
      await payment.save();
      return response.json(payment);
    } catch (error) {
      return sendError(error, response, next);
    }
  });
}
