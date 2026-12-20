// Local Firebase Database Emulator only. No real users or credentials.
const fs=require('node:fs'),{initializeTestEnvironment,assertFails,assertSucceeds}=require('@firebase/rules-unit-testing');
const {ref,set,update,get,serverTimestamp}=require('firebase/database');
(async()=>{
 const env=await initializeTestEnvironment({projectId:'demo-zhuli',database:{host:'127.0.0.1',port:Number(process.env.FIREBASE_DATABASE_EMULATOR_HOST?.split(':').pop()||9901),rules:fs.readFileSync('database.rules.json','utf8')}});
 try{
 await env.withSecurityRulesDisabled(async ctx=>set(ref(ctx.database()),{
 teachers:{admin:{role:'admin'},t:{role:'teacher'},m:{role:'teacher'},d:{role:'teacher'},b:{role:'teacher',active:false}},
 groups:{g:{ownerUid:'t'}},groupStudents:{g:{s:{name:'Test'}}}
 }));
 const db=u=>env.authenticatedContext(u).database();
 const a=db('admin'),t=db('t'),m=db('m'),d=db('d'),b=db('b');
 await assertSucceeds(update(ref(a,'panelRoles'),{m:'moderator',d:'director'}));
 await assertFails(set(ref(t,'panelRoles/t'),'director'));
 await assertFails(set(ref(m,'panelRoles/t'),'director'));
 const path='diary/g/s/2026-12-19_2',row={by:'t',at:serverTimestamp(),work:'HSK',grade:'5',note:'OK'};
 await assertSucceeds(set(ref(t,path),row));
 await assertFails(set(ref(t,path),{...row,grade:'7'}));
 await assertSucceeds(get(ref(a,path)));
 for(const other of [b,d,m,env.unauthenticatedContext().database()])await assertFails(get(ref(other,path)));
 const x={by:'m',due:'2026-12-20',at:serverTimestamp(),text:'demo'};
 await assertSucceeds(update(ref(m),{'inbox/t/test':x,'outbox/m/test':{...x,to:{t:'Test'}}}));
 await assertFails(get(ref(d,'inbox/t')));
 await assertFails(set(ref(t,'inbox/m/no'),{...x,by:'t'}));
 await assertSucceeds(update(ref(t),{'inbox/t/test/state':'ack','receipts/m/test/t':'ack'}));
 await assertSucceeds(update(ref(t),{'inbox/t/test/state':'done','receipts/m/test/t':'done'}));
 await assertFails(set(ref(t,'inbox/t/test/state'),'ack'));
 await assertFails(set(ref(t,'panelAccess/t/postNotice'),'allow'));
 await assertSucceeds(set(ref(a,'panelAccess/t'),{diary:'deny',postNotice:'allow'}));
 await assertFails(get(ref(t,path)));
 await assertFails(set(ref(t,path),row));
 await assertSucceeds(set(ref(t,'inbox/m/extra'),{...x,by:'t'}));
 await assertSucceeds(set(ref(a,'panelAccess/t'),{editDiary:'deny'}));
 await assertSucceeds(get(ref(t,path)));
 await assertFails(set(ref(t,path),row));
 await assertSucceeds(set(ref(a,'panelAccess/m/postNotice'),'deny'));
 await assertFails(set(ref(m,'inbox/t/extra'),x));
 await assertFails(get(ref(t,'staffKeys')));
 await assertFails(get(ref(m,'payments')));
 await assertFails(get(ref(d,'logs')));
 await assertSucceeds(set(ref(t,'taskShelf/t/folders/f_test'),{name:'Test',parent:'hsk1'}));
 await assertSucceeds(set(ref(t,'taskShelf/t/fav/test'),true));
 await assertFails(get(ref(m,'taskShelf/t')));
 await assertFails(set(ref(m,'taskShelf/t/items/test'),'dict'));
 await assertFails(set(ref(b,'taskShelf/b/fav/test'),true));
 await env.withSecurityRulesDisabled(ctx=>set(ref(ctx.database(),'tests/sample'),{shared:true,ownerUid:'t'}));
 await assertFails(set(ref(t,'libraryShelf/sample'),'approved'));
 await assertSucceeds(set(ref(a,'libraryShelf/sample'),'approved'));
 await assertSucceeds(get(ref(m,'libraryShelf')));
 await assertFails(get(ref(env.unauthenticatedContext().database(),'libraryShelf')));
 const presence={at:serverTimestamp(),device:'Mac',page:'panel'};
 await assertSucceeds(set(ref(t,'staffOnline/t/one'),presence));
 await assertFails(set(ref(m,'staffOnline/t/two'),presence));
 await assertFails(get(ref(t,'staffOnline')));
 await assertSucceeds(get(ref(a,'staffOnline')));
 await assertFails(set(ref(t,'staffCutoff/m'),1));
 await env.withSecurityRulesDisabled(ctx=>set(ref(ctx.database(),'staffCutoff/t'),Date.now()));
 const stale=env.authenticatedContext('t',{auth_time:1}).database();
 await assertFails(get(ref(stale,'teachers/t')));
 await assertSucceeds(get(ref(t,'staffCutoff/t')));
 const fresh=env.authenticatedContext('t',{auth_time:Math.ceil(Date.now()/1000)+2}).database();
 await assertSucceeds(get(ref(fresh,'teachers/t')));
 console.log('PASS Firebase emulator: roles, diary, notices, receipts, payments, logs');
 }finally{await env.cleanup()}
})().catch(e=>{console.error(e.message);process.exitCode=1})
