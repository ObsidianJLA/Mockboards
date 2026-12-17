// Mock Board Examination – results collector for Google Sheets.
// Paste this into Extensions → Apps Script of a Google Sheet, then Deploy → New deployment → Web app
// (Execute as: Me, Who has access: Anyone). Change the secret word below first.
const SECRET = 'change-this-secret';

const RESULT_HEADERS = ['Received', 'Receipt', 'Exam ID', 'Exam', 'Student no.', 'Name', 'Score', 'Total', 'Percent', 'Result',
  'Answered', 'Time up', 'Started', 'Submitted', 'Computer', 'Answers (JSON)'];

function sheet_(name, headers) {
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  let sh = ss.getSheetByName(name);
  if (!sh) {
    sh = ss.insertSheet(name);
    sh.appendRow(headers);
    sh.setFrozenRows(1);
    sh.getRange(1, 1, 1, headers.length).setFontWeight('bold');
  }
  return sh;
}
function out_(obj) { return ContentService.createTextOutput(JSON.stringify(obj)).setMimeType(ContentService.MimeType.JSON); }
function keys_() {
  const sh = sheet_('Answer keys', ['Exam ID', 'Exam', 'Passing %', 'Answers (JSON)', 'Updated']);
  const map = {};
  sh.getDataRange().getValues().slice(1).forEach(r => { if (r[0]) map[r[0]] = { title: r[1], passing: Number(r[2]) || 75, answers: JSON.parse(r[3] || '[]') }; });
  return map;
}
function score_(answers, key) {
  if (!key) return ['', '', '', 'No key yet'];
  let c = 0;
  key.answers.forEach((a, i) => { if (answers[i] === a) c++; });
  const pct = Math.round(c / key.answers.length * 10000) / 100;
  return [c, key.answers.length, pct, pct >= key.passing ? 'Passed' : 'Failed'];
}

function doPost(e) {
  const lock = LockService.getScriptLock();
  lock.waitLock(20000);
  try {
    const body = JSON.parse(e.postData.contents);
    if (body.type === 'submit') {
      const r = body.result;
      if (!r || !r.sid || !Array.isArray(r.answers)) return out_({ ok: false, error: 'bad result' });
      const sh = sheet_('Results', RESULT_HEADERS);
      const ids = sh.getRange(1, 2, sh.getLastRow(), 1).getValues().flat();
      if (ids.indexOf(r.sid) === -1) {
        const s = score_(r.answers, keys_()[r.examId]);
        sh.appendRow([new Date(), r.sid, r.examId, r.examTitle, String(r.studentNo), r.name, s[0], s[1], s[2], s[3],
          r.answered, r.auto ? 'yes' : '', new Date(r.startedAt), new Date(r.submittedAt), r.device || '', JSON.stringify(r)]);
      }
      return out_({ ok: true });
    }
    if (body.type === 'keys') {
      if (body.token !== SECRET) return out_({ ok: false, error: 'Wrong secret word' });
      const sh = sheet_('Answer keys', ['Exam ID', 'Exam', 'Passing %', 'Answers (JSON)', 'Updated']);
      const rows = sh.getDataRange().getValues();
      body.keys.forEach(k => {
        const row = [k.examId, k.title, k.passing, JSON.stringify(k.answers), new Date()];
        const i = rows.findIndex(r => r[0] === k.examId);
        if (i > 0) sh.getRange(i + 1, 1, 1, row.length).setValues([row]); else { sh.appendRow(row); rows.push(row); }
      });
      // Re-score every saved result with the new keys
      const keys = keys_(), res = sheet_('Results', RESULT_HEADERS), data = res.getDataRange().getValues();
      let n = 0;
      for (let i = 1; i < data.length; i++) {
        const r = JSON.parse(data[i][15] || '{}');
        if (!r.answers) continue;
        res.getRange(i + 1, 7, 1, 4).setValues([score_(r.answers, keys[r.examId])]); n++;
      }
      return out_({ ok: true, rescored: n });
    }
    return out_({ ok: false, error: 'unknown request' });
  } catch (err) {
    return out_({ ok: false, error: String(err) });
  } finally {
    lock.releaseLock();
  }
}

function doGet(e) {
  const p = e.parameter || {};
  if (p.token !== SECRET) return out_({ ok: false, error: 'Wrong secret word' });
  const sh = sheet_('Results', RESULT_HEADERS);
  if (p.action === 'ping') return out_({ ok: true, sheet: SpreadsheetApp.getActiveSpreadsheet().getName(), count: Math.max(0, sh.getLastRow() - 1) });
  if (p.action === 'results') {
    const data = sh.getDataRange().getValues().slice(1);
    return out_({ ok: true, results: data.map(r => { try { return JSON.parse(r[15]); } catch (x) { return null; } }).filter(Boolean) });
  }
  return out_({ ok: false, error: 'unknown action' });
}
