// Google Apps Script: records who opened the invite (the name typed on the cover).
// Paste into a Google Sheet: Extensions → Apps Script, then Deploy → Web app
// (Execute as: Me · Who has access: Anyone). Full steps in GUEST-SHEET.md.
//
// Creates a "Guests" tab on the first visit. Leave the sheet empty and don't type headers yourself.
// One row per guest and invite link: the same person opening again updates their row
// (last opened, times opened) instead of adding a new one.
// The script only ever writes to the sheet; it never sends sheet data back to anyone.

const SHEET = 'Guests';
const HEADERS = ['Name', 'Invite link', 'First opened', 'Last opened', 'Times opened', 'Device'];
const MAX_PER_MINUTE = 60; // a crude brake on junk submissions

function doPost(e) {
  const lock = LockService.getScriptLock();
  lock.waitLock(10000); // two guests opening at the same moment won't clash
  try {
    const data = JSON.parse((e.postData && e.postData.contents) || '{}');
    if (data.website) return json({ ok: true }); // hidden field that only bots fill in
    if (tooMany()) return json({ ok: false, error: 'busy' });

    const name = clean(data.name, 80);
    const invite = clean(data.invite, 40) || 'all';
    const device = clean(data.device, 20);
    if (name.length < 2) return json({ ok: false, error: 'name' });

    const sheet = getSheet();
    const now = new Date();
    const last = sheet.getLastRow();
    const rows = last > 1 ? sheet.getRange(2, 1, last - 1, 2).getValues() : [];
    const key = (n, i) => String(n).toLowerCase() + '|' + String(i).toLowerCase();
    const found = rows.findIndex((r) => key(r[0], r[1]) === key(name, invite));
    if (found === -1) {
      sheet.appendRow([safe(name), safe(invite), now, now, 1, safe(device)]);
    } else {
      const row = found + 2;
      const times = Number(sheet.getRange(row, 5).getValue()) || 0;
      sheet.getRange(row, 4, 1, 3).setValues([[now, times + 1, safe(device)]]);
    }
    return json({ ok: true });
  } catch (err) {
    return json({ ok: false, error: 'server' });
  } finally {
    lock.releaseLock();
  }
}

function getSheet() {
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  const sheet = ss.getSheetByName(SHEET) || ss.insertSheet(SHEET);
  if (sheet.getLastRow() === 0) {
    sheet.appendRow(HEADERS);
    sheet.getRange(1, 1, 1, HEADERS.length).setFontWeight('bold');
    sheet.setFrozenRows(1);
    sheet.getRange('C:D').setNumberFormat('dd mmm yyyy, h:mm am/pm');
  }
  return sheet;
}

function tooMany() {
  const cache = CacheService.getScriptCache();
  const count = Number(cache.get('guest-count') || 0) + 1;
  cache.put('guest-count', String(count), 60);
  return count > MAX_PER_MINUTE;
}

const clean = (value, max) => String(value == null ? '' : value).replace(/\s+/g, ' ').trim().slice(0, max);
// Text starting with = + - @ would run as a spreadsheet formula; store it as plain text instead.
const safe = (text) => (/^[=+\-@]/.test(text) ? "'" + text : text);

function json(obj) {
  return ContentService.createTextOutput(JSON.stringify(obj)).setMimeType(ContentService.MimeType.JSON);
}
