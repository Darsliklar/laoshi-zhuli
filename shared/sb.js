/* ============================================================================
   Supabase (HSK Xotira serveri) bilan ishlash — Laoshi Zhuli laoshi sahifalari uchun.
   Kirish: laoshining Firebase tokeni → teacher-auth funksiyasi → 30 kunlik sessiya (pin).
   CI.sbRpc('t_apps', {...})  — p_pin avtomatik qo'shiladi; sessiya eskirsa bir marta yangilanadi.
   ============================================================================ */
(function(){
'use strict';
const CI = window.CI;
const SB = 'https://tpxxsijbrgmtjjynzkqs.supabase.co', SBK = 'sb_publishable_9EhZ28gunFg3RWcOyOmkIg_j5jPHttj';
const HDR = { 'Content-Type': 'application/json', apikey: SBK, Authorization: 'Bearer ' + SBK };
let pin = null, owner=null;
CI.sbSession = async force => {
  if(CI.cfg?.emulator) throw new Error('Supabase disabled in local Firebase emulator');
  if(owner!==CI.me()){pin=null;owner=CI.me()}
  if(pin && !force) return pin;
  if(!force){ try{ const c = JSON.parse(sessionStorage.getItem('hb.pin') || 'null'); if(c && c.u === CI.me() && Date.now() - c.at < 20 * 3600e3){ pin = c.p; return pin; } }catch(e){} }
  if(!CI.user) throw new Error('no_user');
  const forUid=CI.me(),idToken = await CI.user.getIdToken(true);
  const r = await fetch(SB + '/functions/v1/teacher-auth', { method: 'POST', headers: HDR, body: JSON.stringify({ idToken }) });
  const d = await r.json().catch(() => ({}));
  if(!r.ok || !d.token) throw new Error(d.error || ('HTTP ' + r.status));
  if(forUid!==CI.me())throw new Error('session_changed');
  pin = d.token; try{ sessionStorage.setItem('hb.pin', JSON.stringify({ u: CI.me(), p: d.token, at: Date.now() })); }catch(e){}
  return pin;
};
/* 🔐 Xodim huquqlari: t_zl_caps — granted (admin bo'limlari ochilgan) va blocked (yopilgan amallar) */
CI._caps = null;
CI.loadCaps = async (force) => {
  if(CI._caps && !force) return CI._caps;
  try { const r = await CI.sbRpc('t_zl_caps', {}); CI._caps = { g: new Set(r.granted || []), b: new Set(r.mine || []), admin: !!r.admin }; }
  catch(e) { CI._caps = { g: new Set(), b: new Set(), admin: false }; }
  return CI._caps;
};
CI._payOK = false;
CI.loadPay = () => (CI.isAdmin && CI.isAdmin()) ? Promise.resolve(true) : CI.db.ref('panelAccess/' + CI.me() + '/pay').once('value').then(s => (CI._payOK = s.val() === 'allow')).catch(() => (CI._payOK = false));
CI.canPay = () => (CI.isAdmin && CI.isAdmin()) || !!CI._payOK;
CI.granted = cap => (CI.isAdmin && CI.isAdmin()) || !!(CI._caps && CI._caps.g.has(cap));
CI.blocked = cap => !(CI.isAdmin && CI.isAdmin()) && !!(CI._caps && CI._caps.b.has(cap));
CI.sbRpc = async (fn, args, retry) => {
  const p = await CI.sbSession(retry);
  const r = await fetch(SB + '/rest/v1/rpc/' + fn, { method: 'POST', headers: HDR, body: JSON.stringify(Object.assign({ p_pin: p }, args || {})) });
  const d = await r.json().catch(() => null);
  if(!r.ok){ const msg = (d && (d.message || d.hint)) || ('HTTP ' + r.status); if(/bad_session/.test(msg) && !retry){ pin = null; return CI.sbRpc(fn, args, true); } throw new Error(msg); }
  return d;
};
})();
