import mongoose from 'mongoose';

const integrationConfigSchema = new mongoose.Schema(
  {
    key: { type: String, required: true, unique: true },
    webhookUrl: { type: String, default: '', trim: true },
    enabled: { type: Boolean, default: true },
    lastSyncedAt: { type: Date, default: null },
    lastError: { type: String, default: '' },
  },
  {
    timestamps: true,
    versionKey: false,
  }
);

const IntegrationConfig =
  mongoose.models.IntegrationConfig ||
  mongoose.model('IntegrationConfig', integrationConfigSchema);

const localSheetConfig = {
  webhookUrl: '',
  enabled: true,
  lastSyncedAt: null,
  lastError: '',
};

function isLocalMemoryMode() {
  return process.env.NODE_ENV !== 'production' && mongoose.connection.readyState !== 1;
}

function getCustomFieldValue(appointment, targetId) {
  if (!Array.isArray(appointment?.customFields)) return '';
  const match = appointment.customFields.find(
    (cf) => cf && cf.id === targetId && String(cf.value || '').trim()
  );
  return match ? String(match.value).trim() : '';
}

function getOtherCustomFields(appointment) {
  if (!Array.isArray(appointment?.customFields)) return '';
  const knownIds = new Set(['country_place', 'preferred_timings', 'preferred_timings_ist', 'language', 'profession']);
  return appointment.customFields
    .filter((cf) => cf && !knownIds.has(cf.id) && String(cf.value || '').trim())
    .map((cf) => `${cf.label || cf.id}: ${String(cf.value).trim()}`)
    .join(' | ');
}

function toTitleCase(text = '') {
  return String(text || '')
    .trim()
    .replace(/\b([a-z])/g, (m) => m.toUpperCase());
}

function capitalizeFirst(text = '') {
  const s = String(text || '').trim();
  if (!s) return '';
  return s.charAt(0).toUpperCase() + s.slice(1);
}

export function formatAppointmentForSheet(appointment) {
  const doc = typeof appointment?.toJSON === 'function' ? appointment.toJSON() : appointment || {};
  const created = doc.createdAt ? new Date(doc.createdAt) : new Date();
  const createdAtIST = created.toLocaleString('en-IN', {
    timeZone: 'Asia/Kolkata',
    dateStyle: 'medium',
    timeStyle: 'short',
  });
  const istParts = new Intl.DateTimeFormat('en-GB', {
    timeZone: 'Asia/Kolkata',
    day: '2-digit',
    month: '2-digit',
    year: '2-digit',
  }).formatToParts(created);
  const dd = istParts.find((p) => p.type === 'day')?.value || '';
  const mm = istParts.find((p) => p.type === 'month')?.value || '';
  const yy = istParts.find((p) => p.type === 'year')?.value || '';
  const dateShortIST = dd && mm && yy ? `${dd}/${mm}/${yy}` : createdAtIST;

  const countryPlace = toTitleCase(
    getCustomFieldValue(doc, 'country_place') || String(doc.country || '').trim()
  );
  const preferredTimingsIST = capitalizeFirst(getCustomFieldValue(doc, 'preferred_timings_ist'));
  const preferredTimingsLocal = getCustomFieldValue(doc, 'preferred_timings');
  const language = toTitleCase(getCustomFieldValue(doc, 'language'));
  const profession = toTitleCase(getCustomFieldValue(doc, 'profession'));
  const extraFields = getOtherCustomFields(doc);

  const concernsBase = capitalizeFirst(String(doc.concerns || doc.message || '').trim());
  const concerns = extraFields
    ? concernsBase
      ? `${concernsBase} (${extraFields})`
      : capitalizeFirst(extraFields)
    : concernsBase;

  const remarkParts = [];
  if (profession) remarkParts.push(`Profession: ${profession}`);
  if (preferredTimingsIST) remarkParts.push(`Preferred Timings (IST): ${preferredTimingsIST}`);
  if (preferredTimingsLocal) remarkParts.push(`Patient's local time: ${preferredTimingsLocal}`);
  if (doc.gender) remarkParts.push(`Gender: ${toTitleCase(doc.gender)}`);
  if (doc.email) remarkParts.push(`Email: ${String(doc.email).trim()}`);

  return {
    id: String(doc.id || doc._id || ''),
    dateShortIST,
    createdAtIST,
    name: toTitleCase(doc.name || ''),
    phone: String(doc.phone || '').trim(),
    email: String(doc.email || '').trim(),
    age: String(doc.age || '').trim(),
    gender: toTitleCase(doc.gender || ''),
    countryPlace,
    preferredTimingsIST,
    language,
    concerns,
    enquiryMode: 'Website',
    remarks: remarkParts.join(' | '),
    status: String(doc.status || 'new').trim(),
  };
}

async function getEffectiveSheetConfig() {
  const envUrl = String(process.env.GOOGLE_SHEET_WEBHOOK_URL || '').trim();

  if (isLocalMemoryMode()) {
    return {
      doc: null,
      webhookUrl: localSheetConfig.webhookUrl || envUrl,
      enabled: localSheetConfig.enabled !== false,
      fromEnv: !localSheetConfig.webhookUrl && Boolean(envUrl),
      lastSyncedAt: localSheetConfig.lastSyncedAt || null,
      lastError: localSheetConfig.lastError || '',
    };
  }

  const doc = await IntegrationConfig.findOne({ key: 'google_sheet' });

  if (doc) {
    return {
      doc,
      webhookUrl: doc.webhookUrl || envUrl,
      enabled: doc.enabled !== false,
      fromEnv: !doc.webhookUrl && Boolean(envUrl),
      lastSyncedAt: doc.lastSyncedAt || null,
      lastError: doc.lastError || '',
    };
  }

  return {
    doc: null,
    webhookUrl: envUrl,
    enabled: Boolean(envUrl),
    fromEnv: Boolean(envUrl),
    lastSyncedAt: null,
    lastError: '',
  };
}

async function postToAppsScript(webhookUrl, payload) {
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 12000);

  try {
    const response = await fetch(webhookUrl, {
      method: 'POST',
      headers: {
        'Content-Type': 'text/plain;charset=utf-8',
      },
      body: JSON.stringify(payload),
      redirect: 'follow',
      signal: controller.signal,
    });

    const text = await response.text();
    let parsed = null;
    try {
      parsed = JSON.parse(text);
    } catch {
      parsed = null;
    }

    if (!response.ok) {
      throw new Error(parsed?.error || `Google Sheet webhook returned HTTP ${response.status}`);
    }

    if (parsed && parsed.ok === false) {
      throw new Error(parsed.error || 'Google Sheet script returned an error.');
    }

    return parsed || { ok: true, raw: text.slice(0, 200) };
  } finally {
    clearTimeout(timeout);
  }
}

async function recordSyncOutcome(ok, errorMessage = '') {
  if (isLocalMemoryMode()) {
    if (ok) {
      localSheetConfig.lastSyncedAt = new Date();
      localSheetConfig.lastError = '';
    } else {
      localSheetConfig.lastError = String(errorMessage || 'Sync failed').slice(0, 300);
    }
    return;
  }

  try {
    await IntegrationConfig.findOneAndUpdate(
      { key: 'google_sheet' },
      {
        $set: ok
          ? { lastSyncedAt: new Date(), lastError: '' }
          : { lastError: String(errorMessage || 'Sync failed').slice(0, 300) },
      },
      { upsert: true }
    );
  } catch (err) {
    console.error('[GoogleSheetSync] Failed to record sync status:', err.message);
  }
}

export async function sendLeadToGoogleSheet(appointment) {
  try {
    const config = await getEffectiveSheetConfig();
    if (!config.enabled || !config.webhookUrl) {
      return { synced: false, skipped: true };
    }

    const lead = formatAppointmentForSheet(appointment);
    const result = await postToAppsScript(config.webhookUrl, {
      action: 'append',
      lead,
    });

    await recordSyncOutcome(true);
    return { synced: true, result };
  } catch (error) {
    console.error('[GoogleSheetSync] Append error:', error.message);
    await recordSyncOutcome(false, error.message);
    return { synced: false, error: error.message };
  }
}

export async function updateLeadStatusInGoogleSheet(id, status) {
  try {
    const config = await getEffectiveSheetConfig();
    if (!config.enabled || !config.webhookUrl) {
      return { synced: false, skipped: true };
    }

    const result = await postToAppsScript(config.webhookUrl, {
      action: 'update_status',
      id: String(id || ''),
      status: String(status || 'new'),
    });

    await recordSyncOutcome(true);
    return { synced: true, result };
  } catch (error) {
    console.error('[GoogleSheetSync] Status update error:', error.message);
    await recordSyncOutcome(false, error.message);
    return { synced: false, error: error.message };
  }
}

function isValidWebhookUrl(url) {
  if (!url) return true;
  try {
    const parsed = new URL(url);
    return parsed.protocol === 'https:' && parsed.hostname.endsWith('google.com');
  } catch {
    return false;
  }
}

export function registerGoogleSheetRoutes(app, authenticateToken, Appointment) {
  app.get('/api/integrations/google-sheet', authenticateToken, async (_request, response, next) => {
    try {
      const config = await getEffectiveSheetConfig();
      response.json({
        webhookUrl: config.webhookUrl || '',
        enabled: config.enabled,
        fromEnv: config.fromEnv,
        lastSyncedAt: config.lastSyncedAt,
        lastError: config.lastError,
      });
    } catch (error) {
      next(error);
    }
  });

  app.put('/api/integrations/google-sheet', authenticateToken, async (request, response, next) => {
    try {
      const webhookUrl = String(request.body?.webhookUrl || '').trim();
      const enabled = request.body?.enabled !== false;

      if (webhookUrl && !isValidWebhookUrl(webhookUrl)) {
        return response.status(400).json({
          error: 'Please enter a valid Google Apps Script Web App URL (starting with https://script.google.com/...).',
        });
      }

      if (isLocalMemoryMode()) {
        localSheetConfig.webhookUrl = webhookUrl;
        localSheetConfig.enabled = enabled;
        localSheetConfig.lastError = '';
        return response.json({
          webhookUrl: localSheetConfig.webhookUrl,
          enabled: localSheetConfig.enabled,
          fromEnv: false,
          lastSyncedAt: localSheetConfig.lastSyncedAt,
          lastError: '',
        });
      }

      const doc = await IntegrationConfig.findOneAndUpdate(
        { key: 'google_sheet' },
        {
          $set: {
            webhookUrl,
            enabled,
            lastError: '',
          },
        },
        { new: true, upsert: true }
      );

      response.json({
        webhookUrl: doc.webhookUrl || '',
        enabled: doc.enabled !== false,
        fromEnv: false,
        lastSyncedAt: doc.lastSyncedAt || null,
        lastError: doc.lastError || '',
      });
    } catch (error) {
      next(error);
    }
  });

  app.post('/api/integrations/google-sheet/test', authenticateToken, async (request, response) => {
    try {
      const config = await getEffectiveSheetConfig();
      const targetUrl = String(request.body?.webhookUrl || config.webhookUrl || '').trim();

      if (!targetUrl) {
        return response.status(400).json({ error: 'Please paste your Google Apps Script Web App URL first.' });
      }
      if (!isValidWebhookUrl(targetUrl)) {
        return response.status(400).json({ error: 'Invalid Google Apps Script Web App URL.' });
      }

      const result = await postToAppsScript(targetUrl, { action: 'test' });
      await recordSyncOutcome(true);
      return response.json({
        ok: true,
        message: result?.sheetName
          ? `Connected to Google Sheet "${result.sheetName}"!`
          : 'Connected to Google Sheet successfully!',
        result,
      });
    } catch (error) {
      await recordSyncOutcome(false, error.message);
      return response.status(502).json({
        error: error.message || 'Could not reach the Google Sheet webhook.',
      });
    }
  });

  app.post('/api/integrations/google-sheet/sync-all', authenticateToken, async (_request, response) => {
    try {
      const config = await getEffectiveSheetConfig();
      if (!config.webhookUrl) {
        return response.status(400).json({ error: 'Please save your Google Apps Script Web App URL first.' });
      }

      const appointments = await Appointment.find().sort({ createdAt: 1 });
      const leads = appointments.map(formatAppointmentForSheet);

      const result = await postToAppsScript(config.webhookUrl, {
        action: 'sync_all',
        leads,
      });

      await recordSyncOutcome(true);
      return response.json({
        ok: true,
        total: leads.length,
        added: result?.added ?? leads.length,
        skipped: result?.skipped ?? 0,
        result,
      });
    } catch (error) {
      await recordSyncOutcome(false, error.message);
      return response.status(502).json({
        error: error.message || 'Failed to sync existing inquiries to Google Sheet.',
      });
    }
  });
}
