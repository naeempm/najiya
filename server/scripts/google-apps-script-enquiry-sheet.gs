/**
 * Speech Connect — Google Enquiry Sheet Auto-Sync Script
 * Matched to your existing "SPEECH CONNECT_ENQUIRY SHEET" columns (A–J):
 *   A: Date (DD/MM/YY)
 *   B: Name (Title Case, color-coded to match your L2:M4 legend)
 *   C: Age
 *   D: Country/Place (Title Case)
 *   E: Language (Title Case)
 *   F: Concern (Sentence Case)
 *   G: Contact
 *   H: Enquiry mode (Website/Whatsapp)
 *   I: STATUS
 *   J: REMARKS (Preferred Timings IST, Gender, Email)
 *
 * All new cells are centered horizontally & vertically with text wrapping
 * and match your existing row formatting. Existing rows are never modified.
 */

// Optional: set a specific tab name (e.g. "December'26"), or leave '' to use the first tab automatically.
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
  return String(val || '').trim().replace(/\b([a-z])/g, function (m) {
    return m.toUpperCase();
  });
}

function capitalizeFirst_(val) {
  var s = String(val || '').trim();
  if (!s) return '';
  return s.charAt(0).toUpperCase() + s.slice(1);
}

// Find the next empty row looking ONLY at Columns A–J (so legend in L2:M4 is never affected)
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
    var match = note.match(/SC_ID:([^\s]+)/);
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

  // Match font family & size from the previous data row if available
  if (rowNum > 2) {
    var prevCell = sheet.getRange(rowNum - 1, 2);
    rowRange.setFontFamily(prevCell.getFontFamily() || 'Arial');
    rowRange.setFontSize(prevCell.getFontSize() || 10);
  }

  rowRange.setValues([rowValues]);
  rowRange.setHorizontalAlignment('center');
  rowRange.setVerticalAlignment('middle');
  rowRange.setWrap(true);

  // Color-code Name cell (Column B) to match your L2:M4 legend
  var statusKey = String(lead.status || 'new').toLowerCase();
  var color = getStatusColor_(sheet, statusKey);
  if (color) {
    sheet.getRange(rowNum, 2).setBackground(color);
  }

  // Save Inquiry ID silently as a note on Column A for duplicate protection & status sync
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
}
