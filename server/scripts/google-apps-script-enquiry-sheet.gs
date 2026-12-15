/**
 * Speech Connect — Google Enquiry Sheet Auto-Sync & Auto-Format Script
 *
 * Features:
 * 1. Header-aware automatic sync from website bookings & popups:
 *    - Maps every field strictly to its own column (auto-creates "Extra's" before STATUS if missing)
 *    - Leaves REMARKS blank for your team's notes
 * 2. Automatic formatting for BOTH automated leads AND manual edits (via onEdit):
 *    - Centers all data horizontally & vertically
 *    - Adds clean left & right visual space around cell text
 *    - Wraps text inside the cell (never overflows into adjacent columns)
 *    - Enlarges the current column width cleanly when larger data is entered
 * 3. Custom menu "Speech Connect -> Format All Rows" to apply the same styling anytime.
 */

// Optional: set a specific tab name (e.g. "December'26"), or leave '' to use the first tab automatically.
var TARGET_SHEET_NAME = '';

var MIN_COL_WIDTH = 110;
var MAX_COL_WIDTH = 340;
var SIDE_PADDING_PX = 30; // Left & right breathing space inside centered cells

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

// Enlarge the current column cleanly with left/right padding without overflowing into neighbors
function fitColumnForValue_(sheet, colNum, value) {
  var str = String(value || '').trim();
  if (!str) return;
  var lines = str.split(/\r?\n/);
  var maxChars = 0;
  for (var i = 0; i < lines.length; i++) {
    if (lines[i].length > maxChars) maxChars = lines[i].length;
  }
  var desired = Math.min(
    MAX_COL_WIDTH,
    Math.max(MIN_COL_WIDTH, Math.round(maxChars * 7.6) + SIDE_PADDING_PX * 2)
  );
  if (desired > sheet.getColumnWidth(colNum)) {
    sheet.setColumnWidth(colNum, desired);
  }
}

// Center, wrap (no overflow), add left/right visual padding, and enlarge columns as needed
function formatRangeUniform_(sheet, range) {
  range.setHorizontalAlignment('center');
  range.setVerticalAlignment('middle');
  range.setWrapStrategy(SpreadsheetApp.WrapStrategy.WRAP);

  var values = range.getValues();
  var startRow = range.getRow();
  var startCol = range.getColumn();
  var numRows = range.getNumRows();
  var numCols = range.getNumColumns();

  for (var r = 0; r < numRows; r++) {
    for (var c = 0; c < numCols; c++) {
      var val = values[r][c];
      if (val !== '' && val !== null && val !== undefined) {
        var cell = sheet.getRange(startRow + r, startCol + c);
        // Add subtle left & right visual padding on text cells without altering actual data
        if (typeof val === 'string') {
          cell.setNumberFormat('"  "@"  "');
        }
        fitColumnForValue_(sheet, startCol + c, val);
      }
    }
  }

  try {
    sheet.autoResizeRows(startRow, numRows);
  } catch (ignore) {}
}

// Runs automatically whenever anyone manually edits or pastes into any cell in the sheet
function onEdit(e) {
  if (!e || !e.range) return;
  var range = e.range;
  var sheet = range.getSheet();
  // Skip header row
  if (range.getRow() < 2) return;
  formatRangeUniform_(sheet, range);
}

// Adds a convenient menu item in Google Sheets to format all existing rows in one click
function onOpen() {
  SpreadsheetApp.getUi()
    .createMenu('Speech Connect')
    .addItem('Format All Rows (Center + Wrap + Pad)', 'formatAllExistingRows')
    .addToUi();
}

function formatAllExistingRows() {
  var sheet = getTargetSheet_();
  var lastRow = sheet.getLastRow();
  var lastCol = sheet.getLastColumn();
  if (lastRow < 2 || lastCol < 1) return;
  formatRangeUniform_(sheet, sheet.getRange(2, 1, lastRow - 1, lastCol));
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
    headerCell.setWrapStrategy(SpreadsheetApp.WrapStrategy.WRAP);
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

  var rowRange = sheet.getRange(rowNum, 1, 1, totalCols);
  if (rowNum > 2 && colMap.name) {
    var prevCell = sheet.getRange(rowNum - 1, colMap.name);
    rowRange.setFontFamily(prevCell.getFontFamily() || 'Arial');
    rowRange.setFontSize(prevCell.getFontSize() || 10);
  }

  rowRange.setValues([rowValues]);
  formatRangeUniform_(sheet, rowRange);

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
        return jsonOut_({ ok: true, updated: true, row: rowNum });
      }
      return jsonOut_({ ok: true, updated: false });
    }

    return jsonOut_({ ok: false, error: 'Unsupported action: ' + action });
  } catch (err) {
    return jsonOut_({ ok: false, error: String(err && err.message ? err.message : err) });
  }
}
