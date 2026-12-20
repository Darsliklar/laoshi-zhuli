const {PGlite}=require('@electric-sql/pglite'),assert=require('node:assert/strict'),fs=require('fs');
(async()=>{
 const d=new PGlite(),q=async s=>(await d.query(s)).rows[0]?.v;
 await d.exec(`create role anon;create role authenticated;create role service_role;
 create table groups(code text primary key,name text,sched jsonb,lang text);
 insert into groups values('a','A','{"days":[1,2,3,4,5,6,7]}','zh'),('b','B',null,'zh');
 create table group_chats(group_code text,chat_id bigint);insert into group_chats values('a',-101);
 create table student_tg(student_id int,chat_id bigint);insert into student_tg values(1,55);
 create table students(id int,group_code text,frozen_at timestamp);insert into students values(1,'a',null);
 create table homework(code text primary key,group_code text,title text,level int,lessons int[],tasks jsonb,due date,students text[]);
 create table notify_queue(chat_id bigint,text text,btn_text text,btn_url text,tries int default 0,sent_at timestamp);
 create table no_lesson(id serial,batch uuid,day date,group_code text,reason text,note text,task text,kinds jsonb,hw_code text,notify boolean,send_time text,by_teacher uuid,all_groups boolean,pre_sent_at timestamp,sent_at timestamp);
 create table hsk_lesson_words(level int,lesson int);insert into hsk_lesson_words values(2,1);
 create table lesson_log(group_code text,level int,lesson int,created_at timestamp);insert into lesson_log values('a',2,1,now());
 create function _teacher(text) returns uuid language sql as $$select gen_random_uuid()$$;
 create function _is_admin(uuid) returns boolean language sql as $$select true$$;
 create function _can_group(uuid,text) returns boolean language sql as $$select true$$;
 create function _paused(int) returns boolean language sql as $$select false$$;
 create function _h(text) returns text language sql as $$select $1$$;
 create function _rand_code(int) returns text language sql as $$select left(gen_random_uuid()::text,6)$$;
 create function _off_level(text) returns int language sql as $$select 2$$;
 create function _next_lesson(text,int) returns int language sql as $$select 1$$;
 create function _today() returns date language sql as $$select (now() at time zone 'Asia/Tashkent')::date$$;
 create function _kick_notify() returns int language sql as $$select 0$$;`);
 await d.exec(fs.readFileSync('tools/break-routing.sql','utf8'));
 await d.exec('create trigger hw_stg after insert on homework for each row execute function _trg_hw_stg()');
 const plan=(rate,confirm=null)=>q(`select t_break_plan('x','${rate}','${JSON.stringify(confirm)}'::jsonb,array(select _today()+i from generate_series(0,13)i),null,'Ta’til','', 'review','[]',true,'00:00') v`.replace("'null'::jsonb",'null'));
 for(const [r,n] of [['daily',14],['weekly',2],['once',1]]){
 const p=await plan(r);assert.deepEqual([p.n,p.hw,p.tasks,p.summary,p.skipped],[14,n,n,1,1]);}
 assert.equal(await q('select count(*)::int v from notify_queue'),0);
 await plan('weekly',await plan('weekly'));assert.equal(await q('select count(*)::int v from notify_queue'),1);
 assert.equal(await q('select _offday_tick() v'),1);assert.equal(await q('select _offday_tick() v'),0);
 assert.equal(await q('select bool_and(chat_id=-101) v from notify_queue'),true);
 assert.equal((await plan('weekly')).n,0);
 assert.equal((await q("select t_zl_control('x',true) v")).held,2);
 await d.exec("insert into homework(code,group_code,title) values('aa','a','test'),('bb','b','no chat')");
 assert.equal((await q("select t_zl_control('x') v")).held,3);
 assert.equal((await q("select t_zl_control('x',false) v")).held,0);
 console.log('PASS preview, frequency, group-only, no schedule, missing chat, dedup, timed delivery, stop/resume');
 await d.exec(`alter table homework add column created_at timestamptz default now();
 create table tg_links(teacher_id uuid,chat_id bigint);insert into tg_links values(gen_random_uuid(),15);
 create function _zl_require(uuid,text) returns void language plpgsql as $$begin return;end$$;`);
 await d.exec(fs.readFileSync('tools/mini-class.sql','utf8'));
 const hw=`select zl_mini_assign(15,'a','Dars',2,1,'[{"k":"memory"}]',_today()) v`;
 assert.equal((await q(hw)).ok,true);assert.equal((await q(hw)).duplicate,true);
 assert.equal(await q('select count(*)::int v from notify_queue'),3);
 await assert.rejects(q(hw.replace('2,1,','2,60,')));
 await d.exec('set role anon');await assert.rejects(q(hw));await d.exec('reset role');
 console.log('PASS teacher assignment, dedup, ACL and no extra Telegram sends');
 await d.close()
})().catch(e=>{console.error(e.message,e.where,e.position,e.detail);process.exitCode=1})