// 🏹 Doggy o'yini serveri (tools/dgame.sql): PGlite'da, haqiqiy ma'lumotsiz
const fs = require('fs'), path = require('path'), assert = require('assert');
(async () => {
  const { PGlite } = require('@electric-sql/pglite'); const { pgcrypto } = require('@electric-sql/pglite/contrib/pgcrypto');
  const db = new PGlite({ extensions: { pgcrypto } });
  const T1 = '00000000-0000-0000-0000-000000000001', T2 = '00000000-0000-0000-0000-000000000002', tok = c => c.repeat(64);
  await db.exec(`create role anon; create role authenticated; create role service_role; create schema extensions; create extension pgcrypto;
   create table teachers(id uuid primary key,name text,role text,fb_uid text); create table tg_links(teacher_id uuid,chat_id bigint);
   create table groups(code text primary key,name text,level int,teacher_id uuid,lang text,zhuli_gid text,frozen_at timestamptz); create table group_chats(group_code text,chat_id bigint);
   create table students(id text primary key,name text,group_code text,frozen_at timestamptz); create table student_tg(student_id text,chat_id bigint,linked_at timestamptz);
   create table student_sessions(token_hash text,student_id text,expires_at timestamptz);
   create table notify_queue(id bigserial,chat_id bigint,text text,btn_text text,btn_url text); create table sw(k text primary key,v boolean); insert into sw values('auto',true),('chat',true),('cap',true);
   create function _auto_on(k text) returns boolean language sql as $$select v from sw where sw.k='auto'$$;
   create function _zl_chat_open(a text,b text) returns boolean language sql as $$select v from sw where k='chat'$$;
   create function _zl_require(t uuid,cap text) returns void language plpgsql as $$begin if not (select v from sw where k='cap') then raise exception 'cap'; end if; end$$;
   create function _can_group(t uuid,g text) returns boolean language sql as $$select exists(select 1 from groups where code=g and teacher_id=t)$$;
   create function _teacher(p text) returns uuid language plpgsql as $$begin if p=repeat('p',64) then return '${T1}'::uuid; end if; raise exception 'bad_session'; end$$;
   insert into teachers values('${T1}','Laoshi A','teacher','u1'),('${T2}','Laoshi B','teacher','u2'); insert into tg_links values('${T1}',900);
   insert into groups values('g1','HSK 1',1,'${T1}',null,'z1',null),('g3','HSK 3',3,'${T2}',null,'z3',null); insert into group_chats values('g1',-100);
   insert into students values('s1','Aziza <b>','g1',null),('s2','Bobur','g1',null),('s3','Davron','g3',null),('s4','Muzlagan','g1',now());
   insert into student_tg values('s1',11,now()),('s4',14,now()),('s3',13,now());
   insert into student_sessions values(encode(digest('${tok('x')}','sha256'),'hex'),'s2',now()+interval '1 day'),(encode(digest('${tok('y')}','sha256'),'hex'),'s4',now()+interval '1 day');`);
  const sql = fs.readFileSync(path.join(__dirname, '../dgame.sql'), 'utf8'); await db.exec(sql); await db.exec(sql);   // qayta ishga tushsa ham buzilmaydi
  const q = async (s, a) => Object.values((await db.query(s, a)).rows[0])[0], bad = (p, re) => assert.rejects(p, re);
  const tg = (chat, member, t, init, name) => q('select dgame_tg($1,$2,$3,$4,$5::jsonb)', [chat, name || 'Mehmon Ali', member, t, init ? JSON.stringify(init) : null]);
  const rest = () => db.exec("update dgame_players set last_round=null");
  const round = async (t, o) => { await rest(); const r = { lv: 1, ls: 1, g: 2, gr: 1, h: 10, n: 10, w: true, ...o }; return q('select dgame_round($1,$2,$3,$4,$5,$6,$7,$8)', [t, r.lv, r.ls, r.g, r.gr, r.h, r.n, r.w]); };
  // Kirish
  let r = await tg(11, null, tok('1'), { bones: 9999, owned: [0, 1, 4, 9, 'x'] }); assert(r.ok); assert.equal(r.state.kind, 's'); assert.equal(r.state.bones, 150); assert.deepEqual([...r.state.owned].sort(), ['s0', 's1', 's4']); assert.equal(r.state.lvl, 2);
  r = await tg(11, null, tok('2'), { bones: 150 }); assert.equal(r.state.bones, 150, 'boshlang\'ich suyak faqat bir marta');
  assert.equal((await tg(77, null, tok('3'))).need, 'check'); assert.equal((await tg(77, false, tok('3'))).need, 'sub'); r = await tg(77, true, tok('3')); assert.equal(r.state.kind, 'g'); assert.equal(r.state.lvl, 2);
  assert.equal((await tg(14, null, tok('4'))).need, 'check', 'muzlatilgan o\'quvchi — oddiy mehmon');
  r = await tg(900, null, tok('5')); assert.equal(r.state.lvl, 5); assert(r.state.all); assert.equal(r.state.owned.length, r.state.items.length);
  r = await tg(13, null, tok('6')); assert.equal(r.state.lvl, 3, 'o\'z guruhining darajasi ochiq');
  // Chipta
  const k = await q('select dgame_ticket_s($1)', [tok('x')]); r = await q('select dgame_ticket_use($1,$2)', [k, tok('7')]); assert.equal(r.state.name, 'Bobur'); assert.equal((await q('select dgame_ticket_use($1,$2)', [k, tok('8')])).need, 'login', 'chipta bir martalik');
  await bad(q('select dgame_ticket_s($1)', [tok('y')]), /bad_session/); await bad(q('select dgame_ticket_s($1)', ['qisqa']), /bad_session/); await bad(q('select dgame_ticket_t($1)', [tok('q')]), /bad_session/);
  const kt = await q('select dgame_ticket_t($1)', [tok('p')]); assert.equal((await q('select dgame_ticket_use($1,$2)', [kt, tok('9')])).state.kind, 't');
  const ke = await q('select dgame_ticket_s($1)', [tok('x')]); await db.exec("update dgame_tickets set expires_at=now()-interval '1 second'"); assert.equal((await q('select dgame_ticket_use($1,$2)', [ke, tok('8')])).need, 'login');
  await bad(q('select dgame_state($1)', [tok('z')]), /bad_session/);
  // Raund va darajalar
  const A = tok('7'); r = await round(A, {}); assert.equal(r.points, 150); assert.equal(r.bones, 2 + 1 + 3); r = await round(A, { ls: 2, n: 20 }); assert.equal(r.points, 75); assert.equal(r.bones, 2);
  assert.equal((await q('select dgame_round($1,1,1,2,1,10,10,true)', [A])).err, 'fast'); assert.equal((await round(A, { lv: 3 })).err, 'locked'); await bad(round(A, { lv: 9 }), /bad_round/); await bad(round(A, { g: 12 }), /bad_round/);
  assert.equal((await round(A, { ls: 3, h: 5000, n: 1, gr: 2 })).points, 225, 'oshirib yuborilgan natija chegaralanadi'); assert.equal((await round(A, { h: 3, n: 9 })).points, 10);
  assert.equal((await round(A, { h: 3, n: 3 })).bones, 0, 'to\'liq bajarilmagan raund g\'alaba emas');
  let pts = 0; for (let i = 0; i < 30; i++) { r = await round(A, { lv: 2, ls: i % 9 + 1, gr: 2 }); pts = r.state.points; } assert.equal(pts, 3000, 'kunlik chegara'); assert.equal((await round(A, {})).bones, 0);
  assert.equal(r.state.lvl, 2, 'ball yetadi, lekin 9 ta bosqich'); assert.equal(r.state.next.have, 9); r = await round(A, { lv: 2, ls: 10, gr: 0 }); assert.equal(r.state.next.have, 9, 'Oson hisobga kirmaydi');
  r = await round(A, { lv: 2, ls: 10, gr: 1 }); assert.equal(r.opened, 3); assert.equal(r.state.lvl, 3); assert(r.state.owned.includes('medal')); assert.equal(r.state.next.lvl, 4); assert.equal(r.state.next.have, 0);
  await db.exec("update dgame_players set points=13900 where id='s:s2'; update dgame_rounds set at=now()-interval '3 days'"); for (let i = 1; i <= 15; i++) r = await round(A, { lv: 3, ls: i }); assert.equal(r.opened, 4, 'bittalab ochiladi'); assert.equal(r.state.lvl, 4); assert(r.state.owned.includes('crown'));
  // Bir bosqichni qayta-qayta o'ynash
  const R = tok('6'), rp = []; for (let i = 0; i < 6; i++) { r = await round(R, { ls: 7, g: 5, h: 15, n: 15 }); rp.push(r.points); } assert.deepEqual(rp, [150, 150, 75, 38, 15, 15]); assert.equal(r.pct, 10); assert.equal(r.rep, 6);
  assert.equal((await round(R, { ls: 7, g: 6 })).points, 150, 'boshqa o\'yin — to\'liq ball'); assert.equal((await round(R, { ls: 8, g: 5, h: 15, n: 15 })).pct, 100); assert.deepEqual(r.state.stages, { 1: [75] });
  await round(R, { ls: 9, h: 3, n: 9, w: false }); await round(R, { ls: 9, h: 3, n: 9, w: false }); await round(R, { ls: 9, h: 3, n: 9, w: false }); assert.equal((await round(R, { ls: 9 })).pct, 100, 'yutqazilgan raund sanalmaydi');
  await db.exec("update dgame_rounds set at=now()-interval '1 day' where player='s:s3'"); assert.equal((await round(R, { ls: 7, g: 5, h: 15, n: 15 })).pct, 100, 'ertasi kuni yangidan'); await db.exec("delete from dgame_rounds where player='s:s3'");
  // Do'kon
  const B = tok('2'), buy = (t, i) => q('select dgame_buy($1,$2)', [t, i]); r = await buy(B, 'wings'); assert.equal(r.state.bones, 30); assert.equal((await buy(B, 'wings')).state.bones, 30, 'ikki marta to\'lanmaydi');
  assert.equal((await buy(B, 'tiger')).lack, 30); assert.equal((await buy(B, 'dragon')).err, 'gift'); assert.equal((await buy(B, 'crown')).err, 'win'); await bad(buy(B, 'zzz'), /bad_item/);
  assert.deepEqual((await q("select dgame_wear($1,array['s4','wings','dragon','s1','dou'])", [B])).worn.sort(), ['s1', 'wings'], 'joyiga bittadan va faqat o\'ziniki');
  assert.deepEqual((await q("select dgame_wear($1,array[]::text[])", [B])).worn, ['s0']); assert.equal((await q("select dgame_wear($1,array['dragon','s3'])", [tok('5')])).worn.length, 2);
  // Sovg'a
  const gift = (t, g, s, b, i, m) => q('select dgame_gift($1,$2,$3,$4,$5,$6)', [t, g, s, b, i, m]), L = tok('5');
  assert.equal((await gift(L, 'g1', 's1', 0, 'dragon', 'Barakalla <3')).n, 1); assert.equal((await gift(L, 'g1', 's1', 0, 'dragon', null)).n, 0, 'bor buyum qayta berilmaydi'); assert.equal((await gift(L, 'g1', null, 9999, null, null)).n, 2);
  await bad(gift(B, 'g1', 's1', 50, null, null), /no_access/); await bad(gift(L, 'g3', 's3', 50, null, null), /no_access/); await bad(gift(L, 'g1', 's1', 0, 'zz', null), /bad_item/);
  await db.exec("update sw set v=false where k='cap'"); await bad(gift(L, 'g1', 's1', 50, null, null), /cap/); await db.exec("update sw set v=true where k='cap'");
  assert.match(await q("select text from notify_queue order by id limit 1"), /Ajdar do‘st[\s\S]*Barakalla &lt;3/); assert.equal(Number(await q('select count(*) from notify_queue')), 2);
  r = await q('select dgame_state($1)', [B]); assert.equal(r.state.gifts.length, 2); assert.equal(r.state.bones, 530); assert.equal((await q('select dgame_state($1)', [B])).state.gifts.length, 0);
  const G = await q('select dgame_groups($1)', [L]); assert.equal(G.groups.length, 1); assert.deepEqual(G.groups[0].students.map(x => x.id), ['s1', 's2']); await bad(q('select dgame_groups($1)', [B]), /no_access/);
  // Reyting va guruh xabari
  await round(B, {}); await round(tok('3'), { ls: 3, n: 11 }); const top = await q('select dgame_top($1,1)', [B]); assert.equal(top.group.length, 2); assert.equal(top.all.length, 3); assert(top.group.find(x => x.me)); assert(top.all.some(x => x.n === 'Mehmon')); assert.equal((await q('select dgame_top($1,7)', [tok('3')])).group, null);
  await db.exec(sql.match(/create or replace function public\.dgame_board_due[\s\S]*?end \$\$;/)[0].replace(/h int:=[^;]+;/, 'h int:=12;'));
  const due = () => q('select dgame_board_due()'); let D = await due(); assert.equal(D.length, 1); assert.equal(D[0].n, 2); assert.equal(D[0].msg, null); assert.equal(D[0].top[0].n, 'Bobur');
  const sent = (d, m) => db.query('select dgame_board_sent($1,$2,$3,$4,$5)', [d.code, d.day, d.chat, m, d.h]); await sent(D[0], 55); assert.equal((await due()).length, 0, 'o\'zgarish bo\'lmasa jim');
  await round(B, { ls: 4 }); D = await due(); assert.equal(Number(D[0].msg), 55, 'yangi xabar emas, tahrir'); for (const k of ['auto', 'chat']) { await db.query('update sw set v=false where k=$1', [k]); assert.equal((await due()).length, 0); await db.query('update sw set v=true where k=$1', [k]); }
  await sent(D[0], null); await round(B, { ls: 5 }); assert.equal((await due())[0].msg, null);
  await db.exec(sql.match(/create or replace function public\.dgame_board_due[\s\S]*?end \$\$;/)[0].replace(/h int:=[^;]+;/, 'h int:=23;')); assert.equal((await due()).length, 0, 'kechasi yo\'q');
  // Muzlatish sessiyani ham yopadi; ruxsatlar
  await db.exec("update students set frozen_at=now() where id='s1'"); await bad(q('select dgame_state($1)', [B]), /bad_session/);
  const pr = (await db.query("select proname,has_function_privilege('anon',oid,'execute') a from pg_proc where pronamespace='public'::regnamespace and proname ~ '^_?dgame_'")).rows; assert.deepEqual(pr.filter(x => x.a).map(x => x.proname).sort(), ['dgame_ticket_s', 'dgame_ticket_t']); assert(pr.length > 15);
  assert.equal(await q("select bool_or(has_table_privilege('anon',c.oid,'select')) from pg_class c where relname ~ '^dgame_' and relkind='r'"), false);
  console.log('PASS dgame: identity, tickets, scoring caps, level unlock, shop, gifts, board, privileges');
})().catch(e => { console.error(e); process.exit(1); });
