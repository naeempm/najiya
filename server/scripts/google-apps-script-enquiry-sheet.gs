/**
 * Speech Connect — Google Enquiry Sheet Auto-Sync Script (Header-Aware)
 *
 * Maps each enquiry field strictly to its own matching column header:
 *   Date                            -> Date (DD/MM/YY in IST)
 *   Name                            -> Name (Title Case, color-coded by status)
 *   Age                             -> Age
 *   Gender                          -> Gender
 *   Country/Place                   -> Country / Place
 *   Language                        -> Language
 *   Profession                      -> Profession
 *   Concern                         -> Primary concerns or goals (ONLY concern)
 *   Contact                         -> Phone / WhatsApp
 *   Email                           -> Email
 *   Enquiry mode (Website/Whatsapp) -> Website
 *   Preferred Timing for Appointment-> Patient's local preferred timing
 *   Preferred Timing (IST)          -> Preferred timing in IST
 *   Extra's                         -> Auto-created before STATUS if missing; holds ONLY extra custom fields
 *   STATUS                          -> New / Contacted / Completed
 *   REMARKS                         -> Left empty for your team's notes
 *
 * Existing rows are never modified.
 */

// Optional: set a specific tab name (e.g. "December'26"), or leave '' to use the first tab automatically.
var TARGET_SHEET_NAME = '';

var STATUS_COLORS = {
  new: '#f4cccc',       // Red: NOT CONTACTED
  contacted: '#ffff00', // Yellow: CONTACTED, BUT APPOINTMENT NOT SCHEDULED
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

function normalizeHeader_(text) {
  return String(text || '')
    .toLowerCase()
    .replace(/['’]/g, '')
    .replace(/\s+/g, ' ')
    .trim();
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

// Read Row 1 headers and auto-insert "Extra's" right after "Preferred Timing (IST)" & before "STATUS" if missing
function ensureHeadersAndMap_(sheet) {
  var lastCol = Math.max(sheet.getLastColumn(), 1);
  var rawHeaders = sheet.getRange(1, 1, 1, lastCol).getValues()[0];

  var hasExtras = false;
  var statusCol = -1;
  var timingIstCol = -1;

  for (var i = 0; i < rawHeaders.length; i++) {
    var norm = normalizeHeader_(rawHeaders[i]);
    if (norm === 'extras' || norm === 'extra') hasExtras = true;
    if (norm === 'status' && statusCol === -1) statusCol = i + 1;
    if (norm.indexOf('preferred timing') !== -1 && norm.indexOf('ist') !== -1) timingIstCol = i + 1;
  }

  if (!hasExtras) {
    var insertAt = statusCol > 0 ? statusCol : (timingIstCol > 0 ? timingIstCol + 1 : lastCol + 1);
    if (insertAt <= lastCol) {
      sheet.insertColumnBefore(insertAt);
    }
    var headerCell = sheet.getRange(1, insertAt);
    headerCell.setValue("Extra's");
    headerCell.setFontWeight('bold');
    headerCell.setHorizontalAlignment('center');
    headerCell.setVerticalAlignment('middle');
    headerCell.setBackground('#ffffff');
    headerCell.setWrap(true);
    if (timingIstCol > 0) {
      var refHeader = sheet.getRange(1, timingIstCol);
      headerCell.setFontFamily(refHeader.getFontFamily() || 'Arial');
      headerCell.setFontSize(refHeader.getFontSize() || 10);
    }
    lastCol = sheet.getLastColumn();
    rawHeaders = sheet.getRange(1, 1, 1, lastCol).getValues()[0];
  }

  var map = {};
  var maxUsedCol = 1;
  for (var c = 0; c < rawHeaders.length; c++) {
    var h = normalizeHeader_(rawHeaders[c]);
    if (!h) continue;
    var colNum = c + 1;
    maxUsedCol = colNum;

    if (h === 'date') map.date = colNum;
    else if (h === 'name') map.name = colNum;
    else if (h === 'age') map.age = colNum;
    else if (h === 'gender') map.gender = colNum;
    else if (h.indexOf('country') !== -1 || h.indexOf('place') !== -1) map.countryPlace = colNum;
    else if (h === 'language') map.language = colNum;
    else if (h === 'profession') map.profession = colNum;
    else if (h.indexOf('concern') !== -1) map.concerns = colNum;
    else if (h === 'contact' || h === 'phone' || h.indexOf('mobile') !== -1) map.phone = colNum;
    else if (h === 'email') map.email = colNum;
    else if (h.indexOf('enquiry mode') !== -1 || h.indexOf('mode') !== -1) map.enquiryMode = colNum;
    else if (h.indexOf('preferred timing') !== -1 && h.indexOf('ist') !== -1) map.preferredTimingsIST = colNum;
    else if (h.indexOf('preferred timing') !== -1) map.preferredTimingsLocal = colNum;
    else if (h === 'extras' || h === 'extra') map.extras = colNum;
    else if (h === 'status') map.status = colNum;
    else if (h === 'remarks' || h === 'remark') map.remarks = colNum;
  }

  map.maxUsedCol = maxUsedCol;
  return map;
}

// Find the next empty row looking only at header columns
function getNextEmptyRow_(sheet, maxUsedCol) {
  var maxRow = Math.max(sheet.getLastRow(), 1);
  if (maxRow < 2) return 2;
  var values = sheet.getRange(2, 1, maxRow - 1, maxUsedCol).getValues();
  var lastDataOffset = -1;
  for (var i = values.length - 1; i >= 0; i--) {
    var hasData = false;
    for (var c = 0; c < maxUsedCol; c++) {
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

// Track Inquiry IDs via cell notes on Column A for duplicate protection & status sync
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

function writeLeadRow_(sheet, colMap, rowNum, lead) {
  var totalCols = colMap.maxUsedCol;
  var rowValues = [];
  for (var i = 0; i < totalCols; i++) rowValues.push('');

  var statusKey = String(lead.status || 'new').toLowerCase();
  var dateVal = lead.dateShortIST || lead.createdAtIST || '';

  if (colMap.date) rowValues[colMap.date - 1] = dateVal ? "'" + String(dateVal) : '';
  if (colMap.name) rowValues[colMap.name - 1] = toTitleCase_(lead.name || '');
  if (colMap.age) rowValues[colMap.age - 1] = lead.age || '';
  if (colMap.gender) rowValues[colMap.gender - 1] = toTitleCase_(lead.gender || '');
  if (colMap.countryPlace) rowValues[colMap.countryPlace - 1] = toTitleCase_(lead.countryPlace || '');
  if (colMap.language) rowValues[colMap.language - 1] = toTitleCase_(lead.language || '');
  if (colMap.profession) rowValues[colMap.profession - 1] = toTitleCase_(lead.profession || '');
  if (colMap.concerns) rowValues[colMap.concerns - 1] = capitalizeFirst_(lead.concerns || '');
  if (colMap.phone) rowValues[colMap.phone - 1] = lead.phone ? "'" + String(lead.phone) : '';
  if (colMap.email) rowValues[colMap.email - 1] = String(lead.email || '').trim();
  if (colMap.enquiryMode) rowValues[colMap.enquiryMode - 1] = toTitleCase_(lead.enquiryMode || 'Website');
  if (colMap.preferredTimingsLocal) rowValues[colMap.preferredTimingsLocal - 1] = capitalizeFirst_(lead.preferredTimingsLocal || '');
  if (colMap.preferredTimingsIST) rowValues[colMap.preferredTimingsIST - 1] = capitalizeFirst_(lead.preferredTimingsIST || '');
  if (colMap.extras) rowValues[colMap.extras - 1] = capitalizeFirst_(lead.extras || '');
  if (colMap.status) rowValues[colMap.status - 1] = STATUS_LABELS[statusKey] || capitalizeFirst_(lead.status || 'New');
  // REMARKS is intentionally left blank for your clinic team's own notes

  var rowRange = sheet.getRange(rowNum, 1, 1, totalCols);
  if (rowNum > 2 && colMap.name) {
    var prevCell = sheet.getRange(rowNum - 1, colMap.name);
    rowRange.setFontFamily(prevCell.getFontFamily() || 'Arial');
    rowRange.setFontSize(prevCell.getFontSize() || 10);
  }

  rowRange.setValues([rowValues]);
  rowRange.setHorizontalAlignment('center');
  rowRange.setVerticalAlignment('middle');
  rowRange.setWrap(true);

  if (colMap.name && STATUS_COLORS[statusKey]) {
    sheet.getRange(rowNum, colMap.name).setBackground(STATUS_COLORS[statusKey]);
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
    var colMap = ensureHeadersAndMap_(sheet);
    var action = payload.action || 'append';

    if (action === 'test') {
      return jsonOut_({ ok: true, sheetName: sheet.getName(), extrasColumnReady: Boolean(colMap.extras) });
    }

    if (action === 'append' && payload.lead) {
      var existing = getExistingIdMap_(sheet);
      var leadId = String(payload.lead.id || '').trim();
      if (leadId && existing[leadId]) {
        return jsonOut_({ ok: true, skipped: true, row: existing[leadId] });
      }
      var nextRow = getNextEmptyRow_(sheet, colMap.maxUsedCol);
      writeLeadRow_(sheet, colMap, nextRow, payload.lead);
      return jsonOut_({ ok: true, added: 1, row: nextRow });
    }

    if (action === 'sync_all' && Array.isArray(payload.leads)) {
      var existingMap = getExistingIdMap_(sheet);
      var nextRowNum = getNextEmptyRow_(sheet, colMap.maxUsedCol);
      var added = 0;
      var skipped = 0;
      for (var i = 0; i < payload.leads.length; i++) {
        var item = payload.leads[i];
        var itemId = String(item.id || '').trim();
        if (itemId && existingMap[itemId]) {
          skipped++;
        } else {
          writeLeadRow_(sheet, colMap, nextRowNum, item);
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
        if (colMap.status) {
          sheet.getRange(rowNum, colMap.status).setValue(STATUS_LABELS[statusKey] || capitalizeFirst_(payload.status || 'New'));
        }
        if (colMap.name && STATUS_COLORS[statusKey]) {
          sheet.getRange(rowNum, colMap.name).setBackground(STATUS_COLORS[statusKey]);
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
