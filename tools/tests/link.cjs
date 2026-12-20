// Offline SQL and Telegram fixtures for teacher-only group linking.
const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict');
const {PGlite}=require('@electric-sql/pglite');
const {stripTypeScriptTypes}=require('node:module');
(async()=>{
 const db=new PGlite();
 await db.exec(`create role anon;create role authenticated;create role service_role;
 create table groups(code text primary key,teacher_id int,frozen_at timestamp);
 create table tg_links(teacher_id int,chat_id bigint);
 create table group_chats(group_code text primary key,chat_id bigint,title text,link_code text,link_at timestamptz,linked_at timestamptz);
 create function zl_auto_open() returns boolean language sql as $$select true$$;
 insert into groups values('G',1,null),('H',2,null);
 insert into tg_links values(1,42),(2,55);
 insert into group_chats(group_code,chat_id) values('H',-2);`);
 await db.exec(fs.readFileSync('tools/group-link.sql','utf8'));
 const tables={groups:[{code:'G',name:'HSK',teacher_id:1}],tg_links:[{teacher_id:1,chat_id:42}],group_chats:[]};
 const sb={from:n=>({select(){return this},is(){return this},gt(){return this},lt(){return this},eq(){return this},maybeSingle(){return {data:null}},data:tables[n]}),
 rpc:async(n,args)=>{
   const vals=Object.values(args).map(String);
   const params=Object.keys(args).map((k,i)=>k+'=> $'+(i+1));
   const r=await db.query('select '+n+'('+params.join(',')+') as v',vals);
   return {data:r.rows[0].v};
 }};
 let blocked=false;
 const sent=[];
 const fetch=async(url,opt)=>{
   const body=JSON.parse(opt.body);
   if(url.endsWith('/sendMessage'))sent.push(body);
   return {json:()=>({ok:!(blocked&&body.chat_id===42),result:{status:'member',title:'HSK'}})};
 };
 const src=fs.readFileSync('tools/tg-notify.ts','utf8').replace(/^import .*$/gm,'');
 const update=vm.runInNewContext(stripTypeScriptTypes(src)+';handleUpdate',{Deno:{env:{get:()=> '999:local'},serve(){}},createClient:()=>sb,fetch});
 const send=(actor,text,extra={})=>update({message:{chat:{id:-1,title:'HSK',type:'group'},from:{id:actor},text,...extra}});
 const join={new_chat_members:[{id:999,is_bot:true}]};
 blocked=true;await send(77,'',join);assert.equal(sent.at(-1).chat_id,-1);assert.ok(!sent.at(-1).text.includes('/ulash'));
 const count=sent.length;await send(77,'',join);assert.equal(sent.length,count);
 blocked=false;await update({message:{chat:{id:42,type:'private'},text:'/start link_1'}});
 const cmd=sent.at(-1).text.split('\n').pop();assert.match(cmd,/^\/ulash [A-F0-9]{10}$/);
 await send(77,cmd);assert.match(sent.at(-1).text,/Ulanmadi/);
 await send(42,cmd,{sender_chat:{id:-1}});assert.match(sent.at(-1).text,/Ulanmadi/);
 await send(42,cmd,{chat:{type:'group',id:-2}});assert.match(sent.at(-1).text,/Ulanmadi/);
 await send(42,cmd);assert.match(sent.at(-1).text,/✅/);
 await send(42,cmd);assert.match(sent.at(-1).text,/Ulanmadi/);
 assert.deepEqual((await db.query('select chat_id::int as id from group_chats order by group_code')).rows.map(x=>x.id),[-1,-2]);
 await db.close();console.log('PASS teacher-only link, private code, join dedup, Start fallback, anonymous/admin denial, replay and existing chat protection');
})().catch(e=>{console.error(e.message,e.stack?.slice(0,300));process.exitCode=1});
