/**
 * Laoshi Zhuli — bepul yordamchi server (Google Apps Script)
 * ==============================================================================
 * Nima qiladi:
 *   1) grade         — o'quvchi testni tugatganda natijani SERVERDA hisoblaydi. To'g'ri javoblar
 *                      (testKeys) o'quvchilarga hech qachon ko'rinmaydi; natija darhol chiqadi.
 *   2) resetPassword — administrator laoshi parolini tasodifiy vaqtinchalik parolga tiklaydi (email ishlamasa ham).
 *   3) deleteUser    — administrator o'chirilgan laoshining kirish hisobini ham butunlay o'chiradi.
 *
 * Xavfsizlik: maxfiy kalit (service account JSON) faqat shu yerda — Script Properties'da turadi.
 * Admin amallarida chaqiruvchining Firebase idToken'i Google'da tekshiriladi va uning roli bazadan o'qiladi.
 *
 * O'RNATISH: QOLLANMA.md → "Apps Script (bepul server)" bo'limi. Qisqasi:
 *   - pastdagi 3 qatorni to'ldiring;
 *   - Project Settings → Script Properties → SERVICE_ACCOUNT_JSON = service account JSON faylining butun matni;
 *   - Deploy → New deployment → Web app → Execute as: Me, Who has access: Anyone → URL'ni config.js ga yozing.
 *   - Tekshirish: yuqoridagi ro'yxatdan "testSetup" ni tanlab ▷ Run.
 *
 * DIQQAT: bu fayl tools/build-gas.py orqali yaratiladi (baholash qismi laoshi/grade.js dan olinadi).
 */

// ====== SHU UCH QATORNI config.js dagi qiymatlar bilan bir xil qiling ======
const FIREBASE_PROJECT_ID = 'PROJECT_ID_BU_YERGA';   // config.js → firebase.projectId
const FIREBASE_API_KEY    = 'API_KEY_BU_YERGA';      // config.js → firebase.apiKey
const FIREBASE_DB_URL     = 'DATABASE_URL_BU_YERGA'; // config.js → firebase.databaseURL (oxirida / bo'lmasin)
// ==============================================================================
// 🔐 audit 2026-12-24: hamma uchun bir xil "111111" o'rniga har safar tasodifiy 12 belgili vaqtinchalik parol.
// Parol faqat shu javobda adminga qaytariladi, hech qayerda saqlanmaydi; eski sessiyalar staffCutoff bilan yopiladi.
function tempPassword_() {
  const abc = 'ABCDEFGHJKLMNPQRSTUVWXYZabcdefghijkmnpqrstuvwxyz23456789';
  let out;
  do {   // parol siyosati: kichik harf va raqam albatta bo'lsin
    const bytes = Utilities.computeDigest(Utilities.DigestAlgorithm.SHA_256, Utilities.getUuid() + Utilities.getUuid() + Date.now());
    out = '';
    for (let i = 0; i < 12; i++) out += abc.charAt(((bytes[i] % 256) + 256) % 256 % abc.length);
  } while (!/[a-z]/.test(out) || !/[0-9]/.test(out));
  return out;
}
const GRACE_MS = 60000;   // vaqt tugagandan keyin javoblar yetib kelishi uchun zaxira

const SCOPES_ = [
  'https://www.googleapis.com/auth/firebase.database',
  'https://www.googleapis.com/auth/userinfo.email',
  'https://www.googleapis.com/auth/identitytoolkit',
  'https://www.googleapis.com/auth/cloud-platform'
].join(' ');

/*@@GRADE@@*/

function doGet() { return json_({ ok: true, app: 'laoshi-zhuli', version: 2 }); }

function doPost(e) {
  try {
    const body = JSON.parse((e && e.postData && e.postData.contents) || '{}');
    switch (body.action) {
      case 'grade': return json_(grade_(body.tid, body.sid));
      case 'resetPassword': return json_(adminAction_(body, 'reset'));
      case 'deleteUser': return json_(adminAction_(body, 'delete'));
      case 'usage': return json_(usage_(body));
      default:
        // eski versiya bilan moslik: {idToken, targetUid}
        if (body.idToken && body.targetUid) return json_(adminAction_(body, 'reset'));
        return json_({ ok: false, error: 'unknown_action' });
    }
  } catch (err) {
    return json_({ ok: false, error: String(err && err.message || err) });
  }
}

/* ------------------------------------------------------------------ baholash */
function safeKey_(s) { return /^[A-Za-z0-9_-]{1,64}$/.test(String(s || '')); }

function grade_(tid, sid) {
  if (!safeKey_(tid) || !safeKey_(sid)) return { ok: false, error: 'bad_request' };
  const tok = getServiceAccountToken_();
  const test = dbGet_(tok, 'tests/' + tid);
  if (!test) return { ok: false, error: 'no_test' };
  const sess = dbGet_(tok, 'sessions/' + tid + '/' + sid);
  if (!sess) return { ok: false, error: 'no_session' };
  const now = Date.now();
  const timeUp = sess.deadline && now > sess.deadline + GRACE_MS;
  if (sess.status !== 'done' && !timeUp) return { ok: false, error: 'not_finished' };
  const keys = dbGet_(tok, 'testKeys/' + tid) || {};
  const r = LZGrade.gradeSession(test, keys, sess, sess.review && sess.review.overrides);
  r.gradedAt = now; r.by = 'server';
  dbPut_(tok, 'results/' + tid + '/' + sid, r);
  if (sess.status !== 'done') dbPatch_(tok, 'sessions/' + tid + '/' + sid, { status: 'done', finishedAt: sess.deadline || now, timeout: true });
  return { ok: true, result: publicResult_(test, keys, r) };
}

/* O'quvchiga qaytariladigan qism — test sozlamalariga qarab */
function publicResult_(test, keys, r) {
  const st = test.settings || {};
  const closed = test.status === 'closed';
  const showScore = st.showScore || 'now';
  if (showScore === 'never' || (showScore === 'end' && !closed)) return { hidden: true, pending: r.pending };
  const out = { score: r.score, maxScore: r.maxScore, percent: r.percent, correct: r.correct, total: r.total, grade: r.grade, pending: r.pending, verdicts: r.verdicts };
  const showAns = st.showAnswers || 'never';
  if (showAns === 'now' || (showAns === 'end' && closed)) {
    out.key = {};
    const K = (keys && keys.answers) || {};
    Object.keys(K).forEach(function (id) { out.key[id] = K[id]; });
  }
  return out;
}

/* ------------------------------------------------------------------ admin amallari */
// 🔐 B-2: secCfg/gate yoqilgan bo'lsa, faqat Worker tasdiqlagan kirish. Token bundan oldin Google'da (accounts:lookup) tekshirilgan.
function deviceOk_(tok, uid, idToken) {
  if (dbGet_(tok, 'staffCutoff/' + uid) >= tokenTime_(idToken) * 1000) return false;
  if (dbGet_(tok, 'secCfg/gate') !== true) return true;
  return !!dbGet_(tok, 'secOk/' + uid + '/' + tokenTime_(idToken));
}
function tokenTime_(idToken) {
  const p = String(idToken).split('.')[1] || '';
  return Number(JSON.parse(Utilities.newBlob(Utilities.base64DecodeWebSafe(p + '==='.slice((p.length + 3) % 4))).getDataAsString()).auth_time) || 0;
}
function adminAction_(body, kind) {
  const idToken = body.idToken, targetUid = body.targetUid;
  if (!idToken || !targetUid) return { ok: false, error: 'idToken va targetUid kerak' };
  const lookup = callIdentityToolkitPublic_('accounts:lookup', { idToken: idToken });
  if (!lookup.users || !lookup.users.length) return { ok: false, error: "Token yaroqsiz yoki muddati o'tgan. Sahifani yangilab qayta urinib ko'ring." };
  const callerUid = lookup.users[0].localId;
  const tok = getServiceAccountToken_();
  const caller = dbGet_(tok, 'teachers/' + callerUid);
  if (!caller || caller.role !== 'admin' || caller.active === false) return { ok: false, error: 'Faqat faol administrator bajara oladi.' };
  if (!deviceOk_(tok, callerUid, idToken)) return { ok: false, error: "Bu qurilma hali tasdiqlanmagan. Telegram'dagi so'rovni tasdiqlang." };
  if (kind === 'reset') {
    const target = dbGet_(tok, 'teachers/' + targetUid);
    if (!target) return { ok: false, error: 'Bunday hisob bazada topilmadi.' };
    const temp = tempPassword_();
    identityAdmin_(tok, 'accounts:update', { localId: targetUid, password: temp, returnSecureToken: false });
    dbPut_(tok, 'staffCutoff/' + targetUid, Date.now());   // eski kirishlar yopiladi
    return { ok: true, email: target.email, temp: temp };
  }
  if (kind === 'delete') {
    if (targetUid === callerUid) return { ok: false, error: "O'zingizni o'chira olmaysiz." };
    identityAdmin_(tok, 'accounts:delete', { localId: targetUid });
    return { ok: true };
  }
  return { ok: false, error: 'unknown' };
}

/* ------------------------------------------------------------------ Firebase limitlari (faqat admin) */
/* Cloud Monitoring'dan: saqlangan hajm, shu oydagi yuklab olish, ulanishlar, yuklama.
   Service account'da "Monitoring Viewer" roli bo'lishi kerak (bo'lmasa error: monitoring_denied). */
function usage_(body) {
  const lookup = callIdentityToolkitPublic_('accounts:lookup', { idToken: body.idToken || '' });
  if (!lookup.users || !lookup.users.length) return { ok: false, error: 'bad_token' };
  const tok = getServiceAccountToken_();
  const caller = dbGet_(tok, 'teachers/' + lookup.users[0].localId);
  if (!caller || caller.role !== 'admin' || caller.active === false) return { ok: false, error: 'not_admin' };
  if (!deviceOk_(tok, lookup.users[0].localId, body.idToken)) return { ok: false, error: 'device_pending' };
  const cache = CacheService.getScriptCache(), hit = cache.get('USAGE_V1');
  if (hit && !body.fresh) return JSON.parse(hit);
  const now = new Date(), month0 = new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), 1)), day1 = new Date(now.getTime() - 86400000);
  const q = function (metric, from, aligner, reducer, period) {
    const p = ['filter=' + encodeURIComponent('metric.type="firebasedatabase.googleapis.com/' + metric + '"'),
      'interval.startTime=' + from.toISOString(), 'interval.endTime=' + now.toISOString(),
      'aggregation.alignmentPeriod=' + period + 's', 'aggregation.perSeriesAligner=' + aligner, 'aggregation.crossSeriesReducer=' + reducer];
    const res = UrlFetchApp.fetch('https://monitoring.googleapis.com/v3/projects/' + FIREBASE_PROJECT_ID + '/timeSeries?' + p.join('&'),
      { headers: { Authorization: 'Bearer ' + tok }, muteHttpExceptions: true });
    if (res.getResponseCode() === 403) throw new Error('monitoring_denied: ' + res.getContentText().slice(0, 300));
    if (res.getResponseCode() !== 200) throw new Error('monitoring_http_' + res.getResponseCode() + ': ' + res.getContentText().slice(0, 200));
    const pts = []; (JSON.parse(res.getContentText()).timeSeries || []).forEach(function (ts) { (ts.points || []).forEach(function (pt) {
      const v = pt.value; pts.push(+(v.int64Value != null ? v.int64Value : v.doubleValue != null ? v.doubleValue : 0)); }); });
    return pts;
  };
  const sum = function (a) { return a.reduce(function (x, y) { return x + y; }, 0); }, max = function (a) { return a.length ? Math.max.apply(null, a) : 0; };
  let out;
  try {
    const span = Math.max(3600, Math.floor((now - month0) / 1000));
    out = { ok: true, at: now.getTime(),
      storageBytes: max(q('storage/total_bytes', day1, 'ALIGN_MAX', 'REDUCE_SUM', 86400)),
      sentBytesMonth: sum(q('network/sent_bytes_count', month0, 'ALIGN_SUM', 'REDUCE_SUM', span)),
      sentBytesDay: sum(q('network/sent_bytes_count', day1, 'ALIGN_SUM', 'REDUCE_SUM', 86400)),
      connMax24h: max(q('network/active_connections', day1, 'ALIGN_MAX', 'REDUCE_SUM', 300)),
      loadMax24h: max(q('io/database_load', day1, 'ALIGN_MAX', 'REDUCE_MAX', 300)),
      limits: { storageBytes: 1073741824, sentBytesMonth: 10737418240, conn: 100 } };
  } catch (e) { return { ok: false, error: String(e.message || e) }; }
  cache.put('USAGE_V1', JSON.stringify(out), 600);
  return out;
}

/* ------------------------------------------------------------------ yordamchilar */
function json_(obj) { return ContentService.createTextOutput(JSON.stringify(obj)).setMimeType(ContentService.MimeType.JSON); }

function callIdentityToolkitPublic_(method, payload) {
  const res = UrlFetchApp.fetch('https://identitytoolkit.googleapis.com/v1/' + method + '?key=' + FIREBASE_API_KEY, {
    method: 'post', contentType: 'application/json', payload: JSON.stringify(payload), muteHttpExceptions: true });
  return JSON.parse(res.getContentText());
}
function identityAdmin_(tok, method, payload) {
  const res = UrlFetchApp.fetch('https://identitytoolkit.googleapis.com/v1/projects/' + FIREBASE_PROJECT_ID + '/' + method, {
    method: 'post', contentType: 'application/json', headers: { Authorization: 'Bearer ' + tok },
    payload: JSON.stringify(payload), muteHttpExceptions: true });
  const parsed = JSON.parse(res.getContentText() || '{}');
  if (parsed.error) throw new Error(parsed.error.message || 'Identity Toolkit xatosi');
  return parsed;
}
function dbUrl_(path) { return FIREBASE_DB_URL.replace(/\/+$/, '') + '/' + path + '.json'; }
function dbGet_(tok, path) {
  const res = UrlFetchApp.fetch(dbUrl_(path), { method: 'get', headers: { Authorization: 'Bearer ' + tok }, muteHttpExceptions: true });
  const code = res.getResponseCode(), text = res.getContentText();
  if (code !== 200) throw new Error('Bazaga ulanib bo\'lmadi (HTTP ' + code + '): ' + text + ' — FIREBASE_DB_URL to\'g\'rimi va service account\'da "Firebase Realtime Database Admin" roli bormi?');
  return JSON.parse(text);
}
function dbPatch_(tok, path, obj) {
  const res = UrlFetchApp.fetch(dbUrl_(path), { method: 'patch', contentType: 'application/json', headers: { Authorization: 'Bearer ' + tok },
    payload: JSON.stringify(obj), muteHttpExceptions: true });
  if (res.getResponseCode() !== 200) throw new Error('Yozib bo\'lmadi (HTTP ' + res.getResponseCode() + '): ' + res.getContentText());
}

function dbPut_(tok, path, obj) {
  const res = UrlFetchApp.fetch(dbUrl_(path), { method: 'put', contentType: 'application/json', headers: { Authorization: 'Bearer ' + tok },
    payload: JSON.stringify(obj), muteHttpExceptions: true });
  if (res.getResponseCode() !== 200) throw new Error('Yozib bo\'lmadi (HTTP ' + res.getResponseCode() + '): ' + res.getContentText());
}

function getServiceAccountToken_() {
  const cache = CacheService.getScriptCache();
  const cached = cache.get('SA_TOKEN_V4');
  if (cached) return cached;
  const raw = PropertiesService.getScriptProperties().getProperty('SERVICE_ACCOUNT_JSON');
  if (!raw) throw new Error("Script Properties'da SERVICE_ACCOUNT_JSON topilmadi. QOLLANMA.md ga qarang.");
  const key = JSON.parse(raw);
  const now = Math.floor(Date.now() / 1000);
  const claim = { iss: key.client_email, scope: SCOPES_, aud: 'https://oauth2.googleapis.com/token', iat: now, exp: now + 3600 };
  const toSign = b64_(JSON.stringify({ alg: 'RS256', typ: 'JWT' })) + '.' + b64_(JSON.stringify(claim));
  const sig = Utilities.computeRsaSha256Signature(toSign, key.private_key);
  const jwt = toSign + '.' + Utilities.base64EncodeWebSafe(sig).replace(/=+$/, '');
  const res = UrlFetchApp.fetch('https://oauth2.googleapis.com/token', {
    method: 'post', payload: { grant_type: 'urn:ietf:params:oauth:grant-type:jwt-bearer', assertion: jwt }, muteHttpExceptions: true });
  const data = JSON.parse(res.getContentText());
  if (!data.access_token) throw new Error('Service account tokeni olinmadi: ' + res.getContentText());
  cache.put('SA_TOKEN_V4', data.access_token, Math.min(3000, (data.expires_in || 3600) - 300));
  return data.access_token;
}
function b64_(str) { return Utilities.base64EncodeWebSafe(Utilities.newBlob(str).getBytes()).replace(/=+$/, ''); }

/* ==============================================================================
   DIAGNOSTIKA — ro'yxatdan "testSetup" ni tanlab ▷ Run bosing, "Execution log" ni o'qing.
   ============================================================================== */
function testSetup() {
  Logger.log('PROJECT_ID: ' + FIREBASE_PROJECT_ID + '   DB_URL: ' + FIREBASE_DB_URL);
  let tok;
  try { tok = getServiceAccountToken_(); Logger.log('✅ Service account tokeni olindi.'); }
  catch (e) { Logger.log('❌ Token olinmadi: ' + e.message); return; }
  try {
    const t = dbGet_(tok, 'teachers') || {};
    Logger.log('✅ Baza o\'qildi. Hisoblar: ' + Object.keys(t).length);
    const admins = Object.keys(t).filter(function (u) { return (t[u] || {}).role === 'admin'; });
    Logger.log(admins.length ? '✅ Administratorlar: ' + admins.length : '⚠️ role="admin" bo\'lgan hisob yo\'q (saytni bir marta ochib admin yarating).');
  } catch (e) { Logger.log('❌ Bazani o\'qib bo\'lmadi: ' + e.message); }
  try {
    const r = LZGrade.gradeSession({ settings: {}, order: ['a'], questions: { a: { type: 'single' } } }, { answers: { a: { c: 1 } } }, { answers: { a: { v: 1 } } });
    Logger.log(r.percent === 100 ? '✅ Baholash funksiyasi ishlayapti.' : '❌ Baholashda xato');
  } catch (e) { Logger.log('❌ Baholash: ' + e.message); }
}
