/* ============================================================================
   LAOSHI — ⏰ Testni Telegram'ga rejalashtirish. Server: t_ts_targets, t_ts_add, t_ts_list, t_ts_cancel
   (tools/test-send.sql). Bot belgilangan vaqtda guruh chatiga va/yoki laoshining o'z Telegramiga
   «📝 Testni ochish» tugmali xabar yuboradi. Umumiy pauza va guruh jim vaqtiga bo'ysunadi.
   ============================================================================ */
(function(){
'use strict';
const CI = window.CI, L = window.L, esc = CI.esc, $ = CI.$;
const TS = L.tsend = {};
const ERR = {
  group_unlinked: "Guruhning Telegram chati botga ulanmagan. Guruh chatida botni qo'shib, /ulash buyrug'ini yuboring.",
  me_unlinked: "Sizning Telegramingiz botga ulanmagan. Profil menyusi → 📲 Telegram bot → ulash.",
  no_target: "Kamida bitta manzilni tanlang.", invalid_time: "Vaqt noto'g'ri (o'tib ketgan yoki 90 kundan uzoq).",
  no_access: "Bu guruhga yuborishga ruxsatingiz yo'q.", too_many: "Rejalashtirilgan xabarlar juda ko'p (60 ta). Avval eskilarini bekor qiling.",
  queue_changed: "Holat o'zgardi — ro'yxatni yangilang.", invalid: "Test ma'lumoti noto'g'ri."
};
const msg = e => { const m = String(e && e.message || e); const k = Object.keys(ERR).find(x => m.includes(x)); return k ? ERR[k] : m; };
const rpc = async (fn, a) => { if(!CI.sbRpc) await CI.loadScript(CI.root + 'shared/sb.js'); return CI.sbRpc(fn, a); };
const pad = n => String(n).padStart(2, '0');
/* Toshkent vaqti (UTC+5) ↔ datetime-local */
const toLocal = ms => { const d = new Date(ms + 5 * 3600e3); return `${d.getUTCFullYear()}-${pad(d.getUTCMonth()+1)}-${pad(d.getUTCDate())}T${pad(d.getUTCHours())}:${pad(d.getUTCMinutes())}`; };
const fromLocal = v => v ? Date.parse(v + ':00+05:00') : NaN;
const fmt = iso => toLocal(Date.parse(iso)).replace('T', ' ');
let S = null;

TS.open = async id => {
  const x = L.testById(id); if(!x) return;
  const groups = CI.G.mine ? CI.G.mine() : [];
  const def = Date.now() + 3600e3; const start = Math.ceil(def / 300e3) * 300e3;
  S = { id, x, gid: x.groupId || (groups[0] && groups[0][0]) || '', at: toLocal(start), toGroup: true, toMe: false, tg: null, list: [], openAt: x.status !== 'open' };
  S.m = CI.modal({ title: '⏰ Telegram\'ga rejalashtirish', wide: true, html: '<div id="ts"></div>', sticky: true,
    actions: [{ label: 'Yopish', cls: 'btn-ghost' }, { label: '⚡ Hozir yuborish', cls: 'btn-ghost', keep: true, fn: () => { save(true); return false; } },
      { label: '⏰ Rejalashtirish', cls: 'btn-brand', keep: true, fn: () => { save(); return false; } }] });
  S.groups = groups;
  draw(); await refresh();
};
async function refresh(){
  S.tg = null; draw();
  try { [S.tg, S.list] = await Promise.all([rpc('t_ts_targets', { p_zgid: S.gid || null }), rpc('t_ts_list', { p_test: S.id })]); }
  catch(e){ S.tg = { error: msg(e) }; }
  if(S.tg && !S.tg.error){ if(!S.tg.group_linked) S.toGroup = false; if(!S.tg.me_linked) S.toMe = false; if(S.tg.group_linked && !S.tg.me_linked) S.toGroup = true; if(!S.tg.group_linked && S.tg.me_linked) S.toMe = true; }
  draw();
}
function draw(){
  const el = $('#ts'); if(!el) return;
  const g = S.tg, ok = g && !g.error, none = ok && !g.group_linked && !g.me_linked;
  const row = (on, txt, fix) => `<div style="margin:4px 0">${on ? '✅' : '❌'} ${txt} ${on ? 'botga ulangan' : '<b>ulanmagan</b>'}${on ? '' : ` <span class="muted" style="font-size:12.5px">— ${fix}</span>`}</div>`;
  el.innerHTML = `
    <p class="muted" style="margin-top:0">«${esc(S.x.title)}» — belgilangan vaqtda bot «📝 Testni ochish» tugmali xabar yuboradi. O'quvchi tugmani bosib, shaxsiy kodini kiritadi.</p>
    <label>Guruh</label>
    <select id="ts-g" onchange="L.tsend.g(this.value)">${S.groups.length ? '' : '<option value="">— guruh yo\'q —</option>'}${S.groups.map(([gid, gr]) => `<option value="${esc(gid)}" ${gid === S.gid ? 'selected' : ''}>${esc(gr.name)}</option>`).join('')}</select>
    <div class="mt">${!g ? '<p class="muted">Bot ulanishi tekshirilmoqda…</p>' : g.error ? `<div class="note red">${esc(g.error)}</div>` : `
      ${row(g.group_linked, `Guruh chati${g.gname ? ' («' + esc(g.gname) + '»)' : ''}`, g.group ? "Telegram guruhga botni qo'shing va guruhda <b>/ulash</b> deb yozing" : "bu guruh bot tizimida topilmadi yoki sizga biriktirilmagan")}
      ${row(g.me_linked, "Mening Telegramim", "profil menyusi → <b>📲 Telegram bot</b> → ulash")}
      ${none ? `<div class="note red mt">⚠️ <b>Bot ulanmagan.</b> Guruh chati ham, sizning Telegramingiz ham botga ulanmagan — xabar yuborib bo'lmaydi. Avval ulang.
        <div class="mt"><button class="btn-ghost btn-sm" onclick="CI.tgModal(()=>L.tsend.refresh())">📲 Telegramimni ulash</button></div></div>` : ''}`}</div>
    <label>Kimga yuborilsin</label>
    <label class="chk"><input type="checkbox" ${S.toGroup ? 'checked' : ''} ${ok && g.group_linked ? '' : 'disabled'} onchange="L.tsend.s('toGroup',this.checked)"> <span>👥 Guruh chatiga</span></label>
    <label class="chk"><input type="checkbox" ${S.toMe ? 'checked' : ''} ${ok && g.me_linked ? '' : 'disabled'} onchange="L.tsend.s('toMe',this.checked)"> <span>👤 Menga (o'z Telegramimga)<small>Faqat «Menga» belgilansa — xabar faqat sizga keladi, o'zingiz guruhga yuborasiz.</small></span></label>
    <label>Yuborish vaqti (Toshkent)</label>
    <input type="datetime-local" id="ts-at" value="${esc(S.at)}" step="300" onchange="L.tsend.s('at',this.value)" style="max-width:260px">
    ${S.x.status !== 'open' ? `<label class="chk mt"><input type="checkbox" ${S.openAt ? 'checked' : ''} onchange="L.tsend.s('openAt',this.checked)"> <span>Testni hozir ochiq qilish va boshlanish vaqtini shu vaqtga qo'yish<small>Test hozir yopiq/qoralama. Belgilanmasa, o'quvchi havolani ochganda test yopiq bo'ladi.</small></span></label>` : ''}
    <p class="muted" style="font-size:12.5px">Bot har 5 daqiqada tekshiradi. Umumiy pauza yoki guruhning jim vaqtida xabar navbatda kutib, ochilganda yuboriladi.</p>
    ${S.list && S.list.length ? `<h3 class="mt">Rejalar</h3>${S.list.map(r => `<div class="flex" style="padding:5px 0;border-top:1px solid var(--line)">
      <span>${r.cancelled_at ? '🚫' : r.sent_at ? (/unlinked/.test(r.result || '') ? '⚠️' : '✅') : '⏳'} ${fmt(r.at)}</span>
      <span class="muted spacer">${[r.to_group ? '👥 ' + esc(r.gname || 'guruh') : '', r.to_me ? '👤 menga' : ''].filter(Boolean).join(' · ')}${r.sent_at ? ' · yuborildi ' + fmt(r.sent_at) : ''}${/unlinked/.test(r.result || '') ? ' · ulanmagan' : ''}</span>
      ${!r.sent_at && !r.cancelled_at ? `<button class="btn-ghost btn-xs" onclick="L.tsend.now(${r.id})">⚡ Hozir</button> <button class="btn-ghost btn-xs" onclick="L.tsend.cancel(${r.id})">Bekor qilish</button>` : ''}</div>`).join('')}` : ''}`;
}
TS.g = v => { S.gid = v; refresh(); };
TS.s = (k, v) => { S[k] = v; if(k !== 'at') draw(); };
TS.refresh = () => S && refresh();
TS.now = async id => { if(!await CI.confirm('Hozir yuborilsinmi?')) return; try { await rpc('t_ts_now', { p_id: id }); CI.toast('⚡ Yuborildi — 1 daqiqada Telegramda paydo bo\'ladi', 'ok'); refresh(); } catch(e){ CI.toast(msg(e), 'err'); } };
TS.cancel = async id => { if(!await CI.confirm('Bu reja bekor qilinsinmi?')) return; try { await rpc('t_ts_cancel', { p_id: id }); CI.toast('Bekor qilindi', 'ok'); refresh(); } catch(e){ CI.toast(msg(e), 'err'); } };
async function save(now){
  const g = S.tg;
  if(!g || g.error) return CI.toast('Bot ulanishi tekshirilmadi', 'warn');
  if(!g.group_linked && !g.me_linked) return CI.toast("Bot ulanmagan — avval guruh chatini yoki o'z Telegramingizni ulang", 'err');
  if(!S.toGroup && !S.toMe) return CI.toast(ERR.no_target, 'warn');
  const at = now ? Date.now() : fromLocal(($('#ts-at') || {}).value || S.at);
  if(now && !await CI.confirm(`Hozir yuborilsinmi? ${[S.toGroup ? '👥 ' + (g.gname || 'guruh') : '', S.toMe ? '👤 menga' : ''].filter(Boolean).join(' · ')}`)) return;
  if(!(at > Date.now() - 60e3)) return CI.toast(ERR.invalid_time, 'warn');
  try {
    if(S.x.status !== 'open' && S.openAt){
      await CI.db.ref('tests/' + S.id).update({ status: 'open', startAt: at, updatedAt: Date.now() });
      CI.log('test.open', { targetName: S.x.title, testId: S.id });
    }
    const id = await rpc('t_ts_add', { p_test: S.id, p_title: S.x.title, p_zgid: S.gid || null, p_to_group: !!S.toGroup, p_to_me: !!S.toMe, p_at: new Date(at).toISOString() });
    if(now) await rpc('t_ts_now', { p_id: id });
    CI.toast(now ? '⚡ Yuborildi — 1 daqiqada Telegramda paydo bo\'ladi' : `⏰ Rejalashtirildi: ${toLocal(at).replace('T', ' ')}`, 'ok');
    refresh();
  } catch(e){ CI.toast(msg(e), 'err'); }
}
})();
