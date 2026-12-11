import { useEffect, useState } from 'react';

const CURRENCIES = ['INR', 'AED', 'SAR', 'QAR', 'USD', 'GBP', 'EUR', 'CAD', 'AUD'];

const EMPTY_FORM = {
  name: '',
  amount: '',
  currency: 'INR',
  description: 'Speech therapy session',
  phone: '',
  email: '',
  expiresInDays: 7,
};

// Razorpay's status -> label and the matching pill colour
const STATUS = {
  created: ['Waiting for payment', 'scheduled'],
  partially_paid: ['Partly paid', 'missed'],
  paid: ['Paid', 'completed'],
  expired: ['Expired', 'missed'],
  cancelled: ['Cancelled', 'cancelled'],
};

const FILTERS = [
  ['all', 'All', () => true],
  ['open', 'Waiting', (p) => ['created', 'partially_paid'].includes(p.status)],
  ['paid', 'Paid', (p) => p.status === 'paid'],
  ['closed', 'Expired / cancelled', (p) => ['expired', 'cancelled'].includes(p.status)],
];

const money = (minorUnits, currency) =>
  new Intl.NumberFormat('en-IN', { style: 'currency', currency }).format(minorUnits / 100);

const formatDate = (value) =>
  new Date(value).toLocaleString('en-IN', { timeZone: 'Asia/Kolkata', dateStyle: 'medium', timeStyle: 'short' });

function shareMessage(payment) {
  return `Hello ${payment.name}, here is your Speech Connect payment link for ${money(payment.amount, payment.currency)} (${payment.description}): ${payment.shareUrl}`;
}

function ShareButtons({ payment, showToast }) {
  const text = encodeURIComponent(shareMessage(payment));

  async function copyLink() {
    try {
      await navigator.clipboard.writeText(payment.shareUrl);
      showToast('Payment link copied.', 'success');
    } catch {
      window.prompt('Copy the payment link:', payment.shareUrl);
    }
  }

  return (
    <>
      <button type="button" className="min-btn sm primary" onClick={copyLink}>
        Copy link
      </button>
      {/* Without a number, WhatsApp asks who to send it to */}
      <a
        className="min-btn sm whatsapp-btn"
        href={`https://wa.me/${payment.phone.replace(/\D/g, '')}?text=${text}`}
        target="_blank"
        rel="noopener noreferrer"
      >
        WhatsApp
      </a>
      {payment.email && (
        <a
          className="min-btn sm secondary"
          href={`mailto:${payment.email}?subject=${encodeURIComponent('Speech Connect payment link')}&body=${text}`}
        >
          Email
        </a>
      )}
    </>
  );
}

export default function PaymentsManager({ apiUrl, token, showToast, onSessionExpired }) {
  const [payments, setPayments] = useState([]);
  const [mode, setMode] = useState('');
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState('');
  const [form, setForm] = useState(EMPTY_FORM);
  const [saving, setSaving] = useState(false);
  const [busyId, setBusyId] = useState(null);
  const [newest, setNewest] = useState(null);
  const [filter, setFilter] = useState('all');

  async function api(path = '', body) {
    const response = await fetch(`${apiUrl}/admin/payments${path}`, {
      method: body ? 'POST' : 'GET',
      headers: { Authorization: `Bearer ${token}`, 'Content-Type': 'application/json' },
      body: body && JSON.stringify(body),
    });
    if (response.status === 401 || response.status === 403) {
      onSessionExpired();
      throw new Error('Your session expired. Please sign in again.');
    }
    const data = await response.json().catch(() => ({}));
    if (!response.ok) throw new Error(data.error || 'The request failed. Is the server up to date?');
    return data;
  }

  async function syncStatuses(manual = false) {
    setLoading(true);
    try {
      const data = await api('/sync', {});
      setPayments(data.payments);
      if (data.failed) showToast(`${data.failed} link(s) could not be checked.`, 'error');
      else if (manual) showToast('Payment statuses updated.', 'success');
    } catch (err) {
      showToast(err.message, 'error');
    } finally {
      setLoading(false);
    }
  }

  async function load() {
    setLoading(true);
    try {
      const data = await api();
      setPayments(data.payments);
      setMode(data.mode);
      setLoadError('');
      if (data.mode !== 'off' && data.payments.length) await syncStatuses();
    } catch (err) {
      setLoadError(err.message);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    load();
  }, []);

  const setField = (event) => setForm((current) => ({ ...current, [event.target.name]: event.target.value }));

  async function createLink(event) {
    event.preventDefault();
    setSaving(true);
    try {
      const created = await api('', { ...form, expiresInDays: Number(form.expiresInDays) });
      setPayments((current) => [created, ...current]);
      setNewest(created);
      setForm(EMPTY_FORM);
      showToast('Payment link created.', 'success');
    } catch (err) {
      showToast(err.message, 'error');
    } finally {
      setSaving(false);
    }
  }

  async function cancelLink(payment) {
    if (!window.confirm(`Cancel ${payment.name}'s payment link? They will no longer be able to pay with it.`)) return;
    setBusyId(payment.id);
    try {
      const updated = await api(`/${payment.id}/cancel`, {});
      setPayments((current) => current.map((item) => (item.id === updated.id ? updated : item)));
      setNewest((current) => (current?.id === updated.id ? null : current));
      showToast('Payment link cancelled.', 'success');
    } catch (err) {
      showToast(err.message, 'error');
      syncStatuses();
    } finally {
      setBusyId(null);
    }
  }

  const visible = payments.filter(FILTERS.find(([id]) => id === filter)[2]);

  return (
    <div className="tab-pane">
      <div className="pane-header">
        <div>
          <h2>Payments</h2>
          <p>Create a Razorpay payment link, share it with the client, and see when it is paid.</p>
        </div>
        <button
          type="button"
          className="min-btn secondary sm"
          onClick={() => syncStatuses(true)}
          disabled={loading || mode === 'off' || Boolean(loadError)}
        >
          {loading ? 'Checking...' : 'Refresh status'}
        </button>
      </div>

      {loadError ? (
        <div className="min-card" role="alert">
          <p>Could not load payments: {loadError}</p>
          <button type="button" className="min-btn secondary sm mt-md" onClick={load}>
            Try again
          </button>
        </div>
      ) : (
        <>
          {mode === 'off' && (
            <div className="min-card payment-notice" role="alert">
              Razorpay is not connected. Add RAZORPAY_KEY_ID and RAZORPAY_KEY_SECRET to the server settings.
            </div>
          )}
          {mode === 'test' && (
            <div className="min-card payment-notice">Razorpay is in test mode: these links don't take real money.</div>
          )}

          <form className="min-card schedule-form" onSubmit={createLink}>
            <div className="card-title">New payment link</div>
            <div className="grid-two-col">
              <div>
                <div className="input-group">
                  <label htmlFor="pay-name">Client name *</label>
                  <input id="pay-name" name="name" type="text" minLength="2" maxLength="100" required value={form.name} onChange={setField} />
                </div>
                <div className="grid-row-two">
                  <div className="input-group">
                    <label htmlFor="pay-amount">Amount *</label>
                    <input
                      id="pay-amount"
                      name="amount"
                      type="number"
                      min="1"
                      max="9999999"
                      step="0.01"
                      required
                      placeholder="e.g. 1500"
                      value={form.amount}
                      onChange={setField}
                    />
                  </div>
                  <div className="input-group">
                    <label htmlFor="pay-currency">Currency</label>
                    <select id="pay-currency" name="currency" value={form.currency} onChange={setField}>
                      {CURRENCIES.map((code) => <option key={code}>{code}</option>)}
                    </select>
                  </div>
                </div>
                {form.currency !== 'INR' && (
                  <span className="field-hint">Needs international payments to be enabled on your Razorpay account.</span>
                )}
              </div>
              <div>
                <div className="input-group">
                  <label htmlFor="pay-description">Payment for</label>
                  <input id="pay-description" name="description" type="text" maxLength="250" value={form.description} onChange={setField} />
                </div>
                <div className="grid-row-two">
                  <div className="input-group">
                    <label htmlFor="pay-phone">Mobile / WhatsApp</label>
                    <input id="pay-phone" name="phone" type="tel" placeholder="With country code, e.g. +971" value={form.phone} onChange={setField} />
                  </div>
                  <div className="input-group">
                    <label htmlFor="pay-email">Email</label>
                    <input id="pay-email" name="email" type="email" value={form.email} onChange={setField} />
                  </div>
                </div>
                <div className="input-group">
                  <label htmlFor="pay-expiry">Link valid for (days)</label>
                  <input id="pay-expiry" name="expiresInDays" type="number" min="1" max="90" required value={form.expiresInDays} onChange={setField} />
                </div>
              </div>
            </div>
            <div className="blog-admin-actions">
              <button type="submit" className="min-btn primary sm" disabled={saving || !mode || mode === 'off'}>
                {saving ? 'Creating...' : 'Create payment link'}
              </button>
            </div>
          </form>

          {newest && (
            <div className="min-card payment-ready" role="status">
              <strong>
                Link ready: {money(newest.amount, newest.currency)} from {newest.name}
              </strong>
              <a href={newest.shareUrl} target="_blank" rel="noopener noreferrer">{newest.shareUrl}</a>
              <div className="blog-admin-actions">
                <ShareButtons payment={newest} showToast={showToast} />
              </div>
            </div>
          )}

          <div className="inquiry-controls-bar">
            <div className="filter-pill-group">
              {FILTERS.map(([id, label, matches]) => (
                <button key={id} type="button" className={`pill-tab ${filter === id ? 'active' : ''}`} onClick={() => setFilter(id)}>
                  {label} ({payments.filter(matches).length})
                </button>
              ))}
            </div>
          </div>

          {!visible.length ? (
            <div className="min-card">
              <p>{loading ? 'Loading...' : 'No payment links here yet.'}</p>
            </div>
          ) : (
            visible.map((payment) => {
              const [label, tone] = STATUS[payment.status] || [payment.status, 'scheduled'];
              const open = ['created', 'partially_paid'].includes(payment.status);
              return (
                <div className="min-card payment-row" key={payment.id}>
                  <div className="payment-main">
                    <div className="session-title">
                      <span>{payment.name}</span>
                      <span className={`session-pill ${tone}`}>{label}</span>
                    </div>
                    <span>{payment.description}</span>
                    <span className="field-hint">
                      Created {formatDate(payment.createdAt)}
                      {open && payment.expiresAt && ` · Valid until ${formatDate(payment.expiresAt)}`}
                    </span>
                  </div>
                  <strong className="payment-amount">{money(payment.amount, payment.currency)}</strong>
                  {open && (
                    <div className="blog-admin-actions payment-actions">
                      <ShareButtons payment={payment} showToast={showToast} />
                      {payment.status === 'created' && (
                        <button
                          type="button"
                          className="min-btn sm ghost danger-text"
                          onClick={() => cancelLink(payment)}
                          disabled={busyId === payment.id}
                        >
                          {busyId === payment.id ? 'Cancelling...' : 'Cancel link'}
                        </button>
                      )}
                    </div>
                  )}
                </div>
              );
            })
          )}
        </>
      )}
    </div>
  );
}
