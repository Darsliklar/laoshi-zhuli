const {PGlite}=require('@electric-sql/pglite'),assert=require('node:assert/strict'),fs=require('node:fs');
(async()=>{
 const db=new PGlite();
 await db.exec(`create role anon;create role authenticated;create role service_role;
 create table students(id text,group_code text,zhuli_sid text,frozen_at timestamp);
 create table groups(code text,zhuli_gid text,frozen_at timestamp);
 create table gifts(id bigint generated always as identity,student_id text,group_code text,kind text,amount int,from_name text,msg text);
 insert into students values('user','G','s',null);insert into groups values('G','g',null);`);
 await db.exec(fs.readFileSync('tools/student-phone.sql','utf8'));
 await db.exec(fs.readFileSync('tools/student-phone-history.sql','utf8'));
 const call=async(op,v=0,phone='+998901234567')=>(await db.query("select _zl_student_phone('g','s',$1,$2,$3) x",[op,phone,v])).rows[0].x;
 assert.equal((await call('read')).rewarded,false);
 await assert.rejects(call('save',0,'bad'));
 assert.equal((await call('save')).awarded,true);
 assert.equal((await call('save')).ok,false);
 assert.equal((await call('save',1,'+998901234568')).last,'568');
 assert.equal((await call('remove',2)).last,null);
 assert.equal((await call('save',3)).awarded,false);
 assert.deepEqual((await db.query('select student_id,amount,kind from gifts')).rows,[{student_id:'user',amount:50,kind:'bones'}]);
 await call('save',4);
 assert.deepEqual((await db.query('select phone,removed from zl_phone_history order by version')).rows,
   [{phone:'+998901234567',removed:false},{phone:'+998901234568',removed:true}]);
 assert.equal(JSON.stringify(await call('read')).includes('90123456'),false);
 await db.exec('set role authenticated');
 await assert.rejects(db.query('select * from zl_phone_history'));
 await assert.rejects(call('read'));await assert.rejects(db.query('select * from zl_student_phone'));
 await db.close();
 console.log('PASS private phone, edits, removal and one personal gift');
})().catch(e=>{console.error(e);process.exitCode=1});
