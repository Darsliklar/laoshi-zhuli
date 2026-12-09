// tg-notify ichiga qo'shilgan 🎧 kunlik tinglash bo'limi (to'liq funksiya Supabase'da: tg-notify, action:'listen').
// _listen_pick() (pg_cron, har kuni 08:45 Toshkent) kunning savolini tanlaydi va shu action'ni chaqiradi.
async function ttsMp3(text: string): Promise<Uint8Array | null> {
  const srcs = [
    'https://dict.youdao.com/dictvoice?le=zh&audio=' + encodeURIComponent(text),
    ...(text.length <= 190 ? ['https://translate.google.com/translate_tts?ie=UTF-8&client=tw-ob&tl=zh-CN&ttsspeed=0.9&q=' + encodeURIComponent(text)] : []),
  ];
  for (const u of srcs) {
    try {
      const r = await fetch(u, { headers: { 'User-Agent': 'Mozilla/5.0' } });
      if (!r.ok) continue;
      const b = new Uint8Array(await r.arrayBuffer());
      if (b.length > 2000) return b;
    } catch (_) { /* keyingi manba */ }
  }
  return null;
}
async function listen() {
  const channel = (await getSecret('channel_id')) || '@xiaogou_hsk';
  const { data: p } = await sb.rpc('_listen_post');
  if (!p) return { ok: true, skipped: 'no_item' };
  if (p.posted) return { ok: true, skipped: 'posted' };
  const e = (s: string) => String(s ?? '').replace(/[<>&]/g, (c) => ({ '<': '&lt;', '>': '&gt;', '&': '&amp;' }[c] as string));
  const dd = String(p.day).slice(8, 10) + '.' + String(p.day).slice(5, 7);
  const L = ['A', 'B', 'C', 'D'];
  const y = p.yday;
  let cap = `🎧 <b>Kunlik tinglash</b> · ${dd} · HSK ${p.level}${p.kind === 'read' ? ' · 📖 qisqa matn' : ''}\n\n` +
    `Audioni tinglang va javob bering:\n❓ <b>${e(p.q)}</b>\n` + (p.opts as string[]).map((o, i) => `${L[i]}) ${e(o)}`).join('\n') +
    `\n\n👇 Javobni ilovada belgilang — to'g'ri javobga <b>+10 XP</b>. To'g'ri javob ertaga shu yerda.`;
  if (y) cap += `\n\n✅ Kechagi javob: <b>${y.letter}</b> — ${e(y.opt)}` + (y.text ? `\n${e(y.text)} (${e(y.pinyin)})` : '') +
    (y.n ? `\n👥 ${y.n} kishi javob berdi, ${Math.round(100 * y.ok / y.n)}% to'g'ri` : '');
  if (cap.length > 1000) cap = cap.slice(0, 997) + '…';
  const kb = JSON.stringify({ inline_keyboard: [[{ text: '🎧 Javob berish (+10 XP)', url: APP + '#listen' }]] });
  const mp3 = await ttsMp3(p.text);
  const r = mp3
    ? await tgFile('sendAudio', 'audio', { chat_id: String(channel), caption: cap, parse_mode: 'HTML', title: 'Kunlik tinglash ' + dd, performer: 'HSK Xotira', reply_markup: kb }, mp3, `tinglash-${p.day}.mp3`, 'audio/mpeg')
    : await tg('sendMessage', { chat_id: channel, text: cap + '\n\n🔊 Audio ilovada', parse_mode: 'HTML', reply_markup: JSON.parse(kb) });
  await sb.from('listen_days').update({ posted_at: r.ok ? new Date().toISOString() : null, post_error: r.ok ? (mp3 ? null : 'no_audio') : String(r.description || 'tg').slice(0, 200) }).eq('day', p.day);
  return { ok: !!r.ok, audio: !!mp3, error: r.ok ? null : r.description };
}
