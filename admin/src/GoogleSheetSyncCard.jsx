import { useEffect, useState } from 'react';

const APPS_SCRIPT_CODE = `// Optional: set a specific tab name (e.g. "December'26"), or leave '' to use the first tab automatically.
var TARGET_SHEET_NAME = '';

var STATUS_FALLBACK_COLORS = {
  new: '#f4cccc',       // Red: NOT CONTACTED
  contacted: '#fff2cc', // Yellow: CONTACTED, BUT APPOINTMENT NOT SCHEDULED
  completed: '#d9ead3'  // Green: APPOINTMENT SCHEDULED
};

var STATUS_LABELS = {
  new: 'New',
  contacted: 'Contacted',
  completed: 'Completed'
};

function getTargetSheet_() {
  var ss = SpreadsheetApp.getActiveSpreadsheet();
  if (TARGET_SHEET_NAME) {
    var named = ss.getSheetByName(TARGET_SHEET_NAME);
    if (named) return named;
  }
  return ss.getSheets()[0];
}

function getStatusColor_(sheet, statusKey) {
  var legendCell = statusKey === 'new' ? 'L2' : statusKey === 'contacted' ? 'L3' : statusKey === 'completed' ? 'L4' : '';
  if (legendCell) {
    var bg = String(sheet.getRange(legendCell).getBackground() || '').toLowerCase();
    if (bg && bg !== '#ffffff' && bg !== 'white') return bg;
  }
  return STATUS_FALLBACK_COLORS[statusKey] || null;
}

function toTitleCase_(val) {
  return String(val || '').trim().replace(/\\b([a-z])/g, function (m) {
    return m.toUpperCase();
  });
}

function capitalizeFirst_(val) {
  var s = String(val || '').trim();
  if (!s) return '';
  return s.charAt(0).toUpperCase() + s.slice(1);
}

// Find the next empty row looking ONLY at Columns A-J (so legend in L2:M4 is never affected)
function getNextEmptyRow_(sheet) {
  var maxRow = Math.max(sheet.getLastRow(), 1);
  if (maxRow < 2) return 2;
  var values = sheet.getRange(2, 1, maxRow - 1, 10).getValues();
  var lastDataOffset = -1;
  for (var i = values.length - 1; i >= 0; i--) {
    var hasData = false;
    for (var c = 0; c < 10; c++) {
      if (String(values[i][c] || '').trim() !== '') {
        hasData = true;
        break;
      }
    }
    if (hasData) {
      lastDataOffset = i;
      break;
    }
  }
  return lastDataOffset === -1 ? 2 : lastDataOffset + 3;
}

// Track Inquiry IDs via cell notes on Column A so Columns K+ and L2:M4 legend stay untouched
function getExistingIdMap_(sheet) {
  var map = {};
  var lastRow = sheet.getLastRow();
  if (lastRow < 2) return map;
  var notes = sheet.getRange(2, 1, lastRow - 1, 1).getNotes();
  for (var i = 0; i < notes.length; i++) {
    var note = String(notes[i][0] || '');
    var match = note.match(/SC_ID:([^\\s]+)/);
    if (match && match[1]) {
      map[match[1]] = i + 2;
    }
  }
  return map;
}

function leadToRow_(lead) {
  var statusKey = String(lead.status || 'new').toLowerCase();
  var dateVal = lead.dateShortIST || lead.createdAtIST || '';
  return [
    dateVal ? "'" + String(dateVal) : '',
    toTitleCase_(lead.name || ''),
    lead.age || '',
    toTitleCase_(lead.countryPlace || ''),
    toTitleCase_(lead.language || ''),
    capitalizeFirst_(lead.concerns || ''),
    lead.phone ? "'" + String(lead.phone) : '',
    toTitleCase_(lead.enquiryMode || 'Website'),
    STATUS_LABELS[statusKey] || capitalizeFirst_(lead.status || 'New'),
    capitalizeFirst_(lead.remarks || '')
  ];
}

function writeLeadRow_(sheet, rowNum, lead) {
  var rowValues = leadToRow_(lead);
  var rowRange = sheet.getRange(rowNum, 1, 1, 10);
  if (rowNum > 2) {
    var prevCell = sheet.getRange(rowNum - 1, 2);
    rowRange.setFontFamily(prevCell.getFontFamily() || 'Arial');
    rowRange.setFontSize(prevCell.getFontSize() || 10);
  }
  rowRange.setValues([rowValues]);
  rowRange.setHorizontalAlignment('center');
  rowRange.setVerticalAlignment('middle');
  rowRange.setWrap(true);
  var statusKey = String(lead.status || 'new').toLowerCase();
  var color = getStatusColor_(sheet, statusKey);
  if (color) {
    sheet.getRange(rowNum, 2).setBackground(color);
  }
  if (lead.id) {
    sheet.getRange(rowNum, 1).setNote('SC_ID:' + String(lead.id));
  }
}

function jsonOut_(obj) {
  return ContentService.createTextOutput(JSON.stringify(obj))
    .setMimeType(ContentService.MimeType.JSON);
}

function doPost(e) {
  try {
    var payload = JSON.parse(e.postData && e.postData.contents ? e.postData.contents : '{}');
    var sheet = getTargetSheet_();
    var action = payload.action || 'append';

    if (action === 'test') {
      return jsonOut_({ ok: true, sheetName: sheet.getName() });
    }

    if (action === 'append' && payload.lead) {
      var existing = getExistingIdMap_(sheet);
      var leadId = String(payload.lead.id || '').trim();
      if (leadId && existing[leadId]) {
        return jsonOut_({ ok: true, skipped: true, row: existing[leadId] });
      }
      var nextRow = getNextEmptyRow_(sheet);
      writeLeadRow_(sheet, nextRow, payload.lead);
      return jsonOut_({ ok: true, added: 1, row: nextRow });
    }

    if (action === 'sync_all' && Array.isArray(payload.leads)) {
      var existingMap = getExistingIdMap_(sheet);
      var nextRowNum = getNextEmptyRow_(sheet);
      var added = 0;
      var skipped = 0;
      for (var i = 0; i < payload.leads.length; i++) {
        var item = payload.leads[i];
        var itemId = String(item.id || '').trim();
        if (itemId && existingMap[itemId]) {
          skipped++;
        } else {
          writeLeadRow_(sheet, nextRowNum, item);
          if (itemId) existingMap[itemId] = nextRowNum;
          nextRowNum++;
          added++;
        }
      }
      return jsonOut_({ ok: true, added: added, skipped: skipped });
    }

    if (action === 'update_status' && payload.id) {
      var idMap = getExistingIdMap_(sheet);
      var rowNum = idMap[String(payload.id).trim()];
      if (rowNum) {
        var statusKey = String(payload.status || 'new').toLowerCase();
        sheet.getRange(rowNum, 9).setValue(STATUS_LABELS[statusKey] || capitalizeFirst_(payload.status || 'New'));
        var color = getStatusColor_(sheet, statusKey);
        if (color) {
          sheet.getRange(rowNum, 2).setBackground(color);
        }
        return jsonOut_({ ok: true, updated: true, row: rowNum });
      }
      return jsonOut_({ ok: true, updated: false });
    }

    return jsonOut_({ ok: false, error: 'Unsupported action: ' + action });
  } catch (err) {
    return jsonOut_({ ok: false, error: String(err && err.message ? err.message : err) });
  }
}`;

export default function GoogleSheetSyncCard({ apiUrl, token, showToast }) {
  const [webhookUrl, setWebhookUrl] = useState('');
  const [enabled, setEnabled] = useState(true);
  const [lastSyncedAt, setLastSyncedAt] = useState(null);
  const [lastError, setLastError] = useState('');
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [testing, setTesting] = useState(false);
  const [syncingAll, setSyncingAll] = useState(false);
  const [showSetup, setShowSetup] = useState(false);

  async function loadConfig() {
    if (!token) return;
    setLoading(true);
    try {
      const res = await fetch(`${apiUrl}/integrations/google-sheet`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      if (res.ok) {
        const data = await res.json();
        setWebhookUrl(data.webhookUrl || '');
        setEnabled(data.enabled !== false);
        setLastSyncedAt(data.lastSyncedAt || null);
        setLastError(data.lastError || '');
      }
    } catch {
      // Ignore initial load error when offline
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadConfig();
  }, [token]);

  async function saveConfig() {
    setSaving(true);
    try {
      const res = await fetch(`${apiUrl}/integrations/google-sheet`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ webhookUrl: webhookUrl.trim(), enabled }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Failed to save Google Sheet settings.');
      setWebhookUrl(data.webhookUrl || '');
      setEnabled(data.enabled !== false);
      setLastError(data.lastError || '');
      showToast('Google Enquiry Sheet settings saved!', 'success');
    } catch (err) {
      showToast(err.message || 'Could not save settings.', 'error');
    } finally {
      setSaving(false);
    }
  }

  async function testConnection() {
    setTesting(true);
    try {
      const res = await fetch(`${apiUrl}/integrations/google-sheet/test`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ webhookUrl: webhookUrl.trim() }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Connection test failed.');
      setLastSyncedAt(new Date().toISOString());
      setLastError('');
      showToast(data.message || 'Connected to Google Sheet!', 'success');
    } catch (err) {
      setLastError(err.message || 'Connection test failed.');
      showToast(err.message || 'Connection test failed.', 'error');
    } finally {
      setTesting(false);
    }
  }

  async function syncAllExisting() {
    if (!window.confirm('Push all existing inquiries to your Google Sheet? (Duplicates are automatically skipped.)')) {
      return;
    }
    setSyncingAll(true);
    try {
      const res = await fetch(`${apiUrl}/integrations/google-sheet/sync-all`, {
        method: 'POST',
        headers: { Authorization: `Bearer ${token}` },
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Failed to sync existing inquiries.');
      setLastSyncedAt(new Date().toISOString());
      setLastError('');
      showToast(
        `Google Sheet synced: ${data.added} added, ${data.skipped} already present.`,
        'success'
      );
    } catch (err) {
      setLastError(err.message || 'Sync failed.');
      showToast(err.message || 'Failed to sync existing inquiries.', 'error');
    } finally {
      setSyncingAll(false);
    }
  }

  async function copyScript() {
    try {
      await navigator.clipboard.writeText(APPS_SCRIPT_CODE);
      showToast('Apps Script copied! Paste it in Extensions → Apps Script.', 'success');
    } catch {
      showToast('Could not auto-copy. Please select and copy the script manually.', 'info');
    }
  }

  const isConnected = Boolean(webhookUrl.trim()) && enabled;

  return (
    <div className="min-card max-w-lg mb-lg">
      <div className="card-head-row">
        <div>
          <div className="card-title">Google Enquiry Sheet Auto-Sync</div>
          <p className="card-desc">
            Automatically append every new website enquiry (and status updates) into your Google Sheet in real time.
          </p>
        </div>
        <span className={`pill-status ${isConnected ? 'ok' : 'err'}`}>
          {loading ? 'Loading...' : isConnected ? 'Connected' : 'Not Connected'}
        </span>
      </div>

      <div className="input-group mt-md">
        <label htmlFor="google-sheet-url">Google Apps Script Web App URL</label>
        <input
          id="google-sheet-url"
          type="url"
          value={webhookUrl}
          onChange={(e) => setWebhookUrl(e.target.value)}
          placeholder="https://script.google.com/macros/s/.../exec"
          disabled={loading}
        />
        <small className="field-hint">
          Paste the deployed Web App URL from your Google Sheet&apos;s Apps Script.
        </small>
      </div>

      <div className="enquiry-field-toggles" style={{ marginBottom: '16px' }}>
        <label className="enquiry-toggle-label">
          <input
            type="checkbox"
            checked={enabled}
            onChange={(e) => setEnabled(e.target.checked)}
            disabled={loading}
          />
          <span>Auto-sync new enquiries &amp; status updates to Google Sheet</span>
        </label>
      </div>

      {lastSyncedAt && (
        <div className="diag-row" style={{ marginBottom: '12px' }}>
          <span>Last Synced</span>
          <strong>{new Date(lastSyncedAt).toLocaleString([], { dateStyle: 'medium', timeStyle: 'short' })}</strong>
        </div>
      )}

      {lastError && (
        <div className="min-alert error" style={{ marginBottom: '14px' }}>
          Last sync error: {lastError}
        </div>
      )}

      <div className="flex-row-gap" style={{ flexWrap: 'wrap' }}>
        <button
          type="button"
          className="min-btn primary sm"
          onClick={saveConfig}
          disabled={saving || loading}
        >
          {saving ? 'Saving...' : 'Save Sheet URL'}
        </button>

        <button
          type="button"
          className="min-btn secondary sm"
          onClick={testConnection}
          disabled={testing || !webhookUrl.trim()}
        >
          {testing ? 'Testing...' : 'Test Connection'}
        </button>

        <button
          type="button"
          className="min-btn secondary sm"
          onClick={syncAllExisting}
          disabled={syncingAll || !webhookUrl.trim()}
        >
          {syncingAll ? 'Syncing...' : 'Sync Existing Inquiries'}
        </button>

        <button
          type="button"
          className="min-btn ghost sm"
          onClick={() => setShowSetup((v) => !v)}
        >
          {showSetup ? 'Hide Setup Script' : 'Show Setup Instructions & Script'}
        </button>
      </div>

      {showSetup && (
        <div className="sheet-setup-box">
          <ol className="sheet-setup-steps">
            <li>Open your Google Enquiry Sheet and click <strong>Extensions → Apps Script</strong>.</li>
            <li>Delete any placeholder code, click <strong>Copy Apps Script</strong> below, and paste it in.</li>
            <li>Click <strong>Deploy → New deployment → Select type: Web app</strong>. Set <strong>Execute as: Me</strong> and <strong>Who has access: Anyone</strong>, then click <strong>Deploy</strong> and authorize.</li>
            <li>Copy the generated <strong>Web app URL</strong>, paste it above, click <strong>Save Sheet URL</strong>, and click <strong>Test Connection</strong>.</li>
          </ol>

          <div className="flex-row-gap" style={{ marginBottom: '10px' }}>
            <button type="button" className="min-btn primary sm" onClick={copyScript}>
              Copy Apps Script Code
            </button>
          </div>

          <pre className="sheet-script-pre">
            <code>{APPS_SCRIPT_CODE}</code>
          </pre>
        </div>
      )}
    </div>
  );
}
