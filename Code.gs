const SPREADSHEET_ID = '1ZIMK3eq0qZ8pFOR7dHX1jAdBNDGzXHXBc6I0cQzxP44';
const TAB = 'Sheet1';
const HEADERS = ['Timestamp','Name','College','Year of Residency','Phone Number','Email ID'];
const YEARS = ['1st Year (JR1)','2nd Year (JR2)','3rd Year (JR3)','Senior Resident (SR)','Intern / Other'];
function sheet_() {
  const s = SpreadsheetApp.openById(SPREADSHEET_ID).getSheetByName(TAB);
  if (!s) throw new Error('Missing target tab');
  if (s.getLastRow() === 0) {
    s.getRange(1,1,1,6).setValues([HEADERS]).setFontWeight('bold');
    s.setFrozenRows(1);
  } else if (JSON.stringify(s.getRange(1,1,1,6).getDisplayValues()[0]) !== JSON.stringify(HEADERS)) {
    throw new Error('Existing headers do not match. Preserve existing data and correct row 1.');
  }
  return s;
}
function json_(obj) { return ContentService.createTextOutput(JSON.stringify(obj)).setMimeType(ContentService.MimeType.JSON); }
function receipt_(s, id, ts) {
  if (s.getLastRow() < 2) return false;
  const matches = s.getRange(2,1,s.getLastRow()-1,1).createTextFinder(ts).matchEntireCell(true).findAll();
  return matches.some(cell => cell.getNote() === id);
}
function doGet(e) {
  const p = (e && e.parameter) || {};
  let result;
  const lock = LockService.getScriptLock();
  try {
    lock.waitLock(15000);
    const s = sheet_();
    if (p.action === 'test') result = {ok:true, service:'ortho-workshop-v1'};
    else if (p.action === 'receipt' && /^[a-f0-9]{32}$/.test(p.id||'') && /^\d{4}-\d\d-\d\dT\d\d:\d\d:\d\d\.\d{3}Z$/.test(p.ts||'')) result = {ok:true, saved:receipt_(s,p.id,p.ts)};
    else result = {ok:false};
    SpreadsheetApp.flush();
  } catch (err) { result = {ok:false}; }
  finally { if (lock.hasLock()) lock.releaseLock(); }
  if (/^orthoCb_[a-f0-9]{32}$/.test(p.callback||'')) return ContentService.createTextOutput(p.callback+'('+JSON.stringify(result)+');').setMimeType(ContentService.MimeType.JAVASCRIPT);
  return json_(result);
}
function doPost(e) {
  const lock = LockService.getScriptLock();
  try {
    const d = JSON.parse(e.postData.contents);
    const name = String(d.name||'').trim(), college = String(d.college||'').trim(), phone = String(d.phone||'').trim(), email = String(d.email||'').trim(), year = String(d.year||'');
    if (!/^[a-f0-9]{32}$/.test(d.id||'') || !/^\d{4}-\d\d-\d\dT\d\d:\d\d:\d\d\.\d{3}Z$/.test(d.timestamp||'') || !name || name.length>100 || !college || college.length>150 || !YEARS.includes(year) || !/^\+?\d{10,15}$/.test(phone) || email.length>254 || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return json_({ok:false,error:'Invalid registration'});
    lock.waitLock(20000);
    const s = sheet_();
    if (!receipt_(s,d.id,d.timestamp)) {
      const row = s.getLastRow()+1;
      // Plain text preserves phone numbers, prevents formula execution and keeps timestamps exact.
      const safe = v => /^[=+\-@\t\r]/.test(v) ? "'"+v : v;
      s.getRange(row,1,1,6).setNumberFormat('@').setValues([[d.timestamp,safe(name),safe(college),year,safe(phone),safe(email)]]);
      s.getRange(row,1).setNote(d.id);
      SpreadsheetApp.flush();
    }
    return json_({ok:true,saved:true});
  } catch (err) { return json_({ok:false,error:'Registration could not be saved'}); }
  finally { if (lock.hasLock()) lock.releaseLock(); }
}
