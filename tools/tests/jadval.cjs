// Pinyin jadvali: bo'g'inlar, ohang belgisi, izohlar va ohang chizig'i
const assert=require('assert'),path=require('path');const window={},fs=require('fs');new Function('window','innerWidth',fs.readFileSync(path.join(__dirname,'../../hsk-xotira/js/jadval.js'),'utf8'))(window,1000);const J=window.HSKJadval;
assert.equal(J.ALL.length,Object.keys(J.S).length);assert.equal(new Set(J.ALL.map(c=>c.s)).size,J.ALL.length);assert(J.ALL.length>=395);
for(const [i,f,s] of [['j','v','ju'],['x','van','xuan'],['n','v','nv'],['zh','-i','zhi'],['','uen','' ],['','un','wen'],['','iu','you'],['l','ve','lve'],['q','iong','qiong'],['b','ong',null],['j','u',null],['zh','i',null],['f','i',null]])if(s!=='')assert.equal(J.spell(i,f),s,i+f);
for(const [s,t,r] of [['liu',4,'liù'],['gui',4,'guì'],['hao',3,'hǎo'],['dou',1,'dōu'],['lve',4,'lüè'],['nv',3,'nǚ'],['xue',2,'xué'],['zhuang',1,'zhuāng'],['ma',5,'ma']])assert.equal(J.mark(s,t),r);
let n=0;for(const c of J.ALL){assert(J.TI[c.i]&&J.TI[c.i].length===4,c.i);assert(J.TF[c.f]&&J.TF[c.f].length===4,c.f);const T=Object.keys(J.S[c.s]);assert(T.length);for(const t of T){const x=J.item(c.s,t);assert(/^[1-5]$/.test(t)&&/^[\u3400-\u9fff]$/.test(x.c),c.s+t);assert(x.say.includes(x.c));if(x.m)assert.equal(x.m.length,3);n++}}
const mk=f=>{const sr=16000,N=sr*0.8,d=new Float32Array(N+sr*0.4);let ph=0;for(let i=0;i<N;i++){const x=i/N;ph+=2*Math.PI*f(x)/sr;d[i+3200]=Math.min(1,x*20,(1-x)*20)*(0.4*Math.sin(ph)+0.3*Math.sin(2*ph))}return d};
const g=(f,t)=>J.fit(J.pitch(mk(f),16000),t);let a=g(x=>200,1);assert(Math.max(...a)-Math.min(...a)<0.3);a=g(x=>150+80*x,2);assert(a[15]-a[0]>1.5);a=g(x=>x<.5?130-50*x:105+90*(x-.5),3);assert(a[0]>a[6]&&a[15]>a[6]);a=g(x=>280-140*x,4);assert(a[0]-a[15]>2);assert.equal(J.pitch(new Float32Array(16000),16000),null);
// Kodsiz faqat jadvalning o'zi ochiq: guruh testi, sinov va laoshi bo'limlari yopiq
{const s=fs.readFileSync(path.join(__dirname,'../../hsk-xotira/js/app.js'),'utf8'),f=/function jdOpen\(r\) \{[^\n]+\}/.exec(s);assert(f,'jdOpen');const o=new Function('return '+f[0])();
for(const [n,a,x] of [['jadval',null,true],['jadval','zhang',true],['jadval','hw-ABC234-0',false],['jadval','hw-sinov',false],['jadval','yubor',false],['jadval','yubor-G1',false],['jadval','natija-G1',false],['pinyin',null,false],['home',null,false],['vocab',null,false]])assert.equal(o({name:n,arg:a}),x,n+'/'+a);
assert(/const OPEN_ROUTES = \['teacher', 'cert', 'parent', 'dc', 'dars'\];/.test(s),'boshqa bo‘limlar ochilmagan');}
// Test bo'limlari
for(const x of J.SC){const c=Object.keys(J.cells([x.k]));assert(c.length>=30,x.k+c.length);const K=J.deal([x.k],30);assert.equal(K.length,30);assert.equal(new Set(K.map(k=>k[0])).size,30);assert(K.every(k=>c.includes(k[0])&&J.item(k[0],k[1])&&k[1]<5))}
assert(!Object.keys(J.cells(['j'])).some(s=>!/^[jqx]/.test(s)));
(async()=>{
 const {PGlite}=require('@electric-sql/pglite');const db=new PGlite();
 await db.exec(`create role anon;create role authenticated;create role service_role;
 create table teachers(id uuid primary key,name text);create table groups(code text primary key,name text,level int,teacher_id uuid,frozen_at timestamptz,created_at timestamptz default now());
 create table students(id text primary key,name text,avatar text,group_code text,frozen_at timestamptz,last_seen timestamptz);
 create table homework(code text primary key,group_code text,title text,level int,lessons int[],tasks jsonb,due date,created_at timestamptz default clock_timestamp(),words text[],students text[]);
 create table results(id bigint generated always as identity,student_id text,group_code text,kind text,level int,lessons int[],score int,acc int,pairs int,secs int,xp int,missed jsonb,hw_code text,task_idx int,created_at timestamptz);
 create table zl_dispatch(event text,dest bigint);
 insert into groups(code,name,level,teacher_id) values('G1','A',1,'00000000-0000-0000-0000-000000000001'),('G2','B',2,'00000000-0000-0000-0000-000000000001'),('G3','C',3,'00000000-0000-0000-0000-000000000002');
 insert into students(id,name,group_code) values('s1','Ali','G1'),('s2','Vali','G1'),('s3','Soli','G3');
 create function _teacher(p text) returns uuid language sql as $$select case p when 'p' then '00000000-0000-0000-0000-000000000001'::uuid end$$;
 create function _zl_require(t uuid,c text) returns void language sql as $$select null$$;create function _can_group(t uuid,c text) returns boolean language sql as $$select exists(select 1 from groups where code=c and teacher_id=t)$$;
 create function _zl_targets(c text) returns table(dest bigint) language sql as $$select 5::bigint where c='G1'$$;create sequence cq;create function _rand_code(n int) returns text language sql as $$select 'HWCOD'||nextval('cq')$$;
 create function t_create_homework(p_pin text,p_code text,p_title text,p_level int,p_lessons int[],p_tasks jsonb,p_due date) returns json language plpgsql as $$declare c text:=_rand_code(6);begin insert into homework(code,group_code,title,level,lessons,tasks,due) values(c,p_code,p_title,p_level,p_lessons,p_tasks,p_due);insert into zl_dispatch select 'hw:'||c,dest from _zl_targets(p_code);return json_build_object('code',c);end$$;`);
 const sql=fs.readFileSync(path.join(__dirname,'../jadval-test.sql'),'utf8');await db.exec(sql);await db.exec(sql);
 const h='HWAAA1',T=o=>JSON.stringify([{k:'jadval',sc:['j'],n:10,tn:1,once:o}]);await db.query("insert into homework(code,group_code,title,level,tasks,due) values($1,'G1','Test',1,$2::jsonb,'2020-01-01'),('HWAAA2','G1','Boshqa',1,'[{\"k\":\"memory\"}]',null)",[h,T(1)]);
 const bad=(p,re)=>assert.rejects(p,re),sub=(sid,o)=>db.query('select submit_results($1,$2,$3,$4::jsonb) v',[sid,'','',JSON.stringify([o])]).then(r=>r.rows[0].v),R=(ok,b,x)=>({kind:'jadval',level:1,score:ok,acc:ok*10,hw:h,task:0,extra:{n:10,t:1,b},...x}),get=async()=>(await db.query("select t_jadval_results('p','G1') v")).rows[0].v;
 assert.equal(await sub('s1',R(7,[['zhang',1,'zang',1],['ji',1,'ji',2]])),1);assert.equal(await sub('s1',R(10,[])),1,'navbat tozalanishi uchun qabul qilingandek javob beradi');let L=await get();assert.equal(L.length,1);
 assert.deepEqual(L[0].st.map(x=>[x.name,x.did,x.ok,x.pct,x.best,x.tr,x.late]),[['Ali',true,7,70,7,1,true],['Vali',false,null,null,null,0,false]],'1 marta: birinchi natija qoladi');assert.deepEqual(L[0].bad,[['ji','ji',1],['zhang','zang',1]]);
 await db.query('update homework set tasks=$1::jsonb where code=$2',[T(0),h]);await sub('s1',R(10,[]));L=await get();assert.deepEqual([L[0].st[0].ok,L[0].st[0].best,L[0].st[0].tr],[7,10,2]);
 await sub('s1',{kind:'memory',score:5,extra:{a:1}});await sub('s1',{kind:'memory',score:5,hw:'HWAAA2',task:0});await sub('s1',{kind:'memory',score:6,hw:'HWAAA2',task:0});await sub('s2',R(3,'x'.repeat(5000)));await sub('s2',R(3,[1,{a:1},[null]]));L=await get();assert.deepEqual(L[0].bad.length,2);
 assert.deepEqual((await db.query("select kind,count(*)::int n,count(extra)::int e from results group by 1 order by 1")).rows,[{kind:'jadval',n:4,e:3},{kind:'memory',n:3,e:0}],'boshqa mashqlar o‘zgarmaydi');
 await bad(db.query("select t_jadval_results('p','G3')"),/no_access/);await bad(db.query("select t_jadval_results('x','G1')"),/no_access/);await bad(sub('yoq',R(1,[])),/no_student/);
 console.log('PASS jadval: '+J.ALL.length+' bo‘g‘in, '+n+' ohang, izohlar, ohang chizig‘i, guruh natijalari');
})().catch(e=>{console.error(e);process.exit(1)});
