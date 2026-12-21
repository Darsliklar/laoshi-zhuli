// No external requests. Exercise the admin-only route with synthetic students.
const assert=require('node:assert/strict'),vm=require('node:vm'),fs=require('node:fs');
const {stripTypeScriptTypes}=require('node:module');
const source=fs.readFileSync('tools/tg-laoshi.ts','utf8').replace(/^import .*$/gm,'').replace('export default async function handler','async function handler').replace("let fbTok = '';","let fbTok = 'fake';").replace('let refreshAt=0','let refreshAt=Infinity');
const db={'teachers/admin':{role:'admin'},'teachers/t':{role:'teacher'},'teachers/off':{role:'admin',active:false},'groups/g':{name:'Group'},'groupStudents/g/s':{name:'Test',code:'ABCDEF'}};
const tables={zl_phone_history:[{zhuli_sid:'s',phone:'+998901234568',removed:true},{zhuli_sid:'other',phone:'private'}],zl_student_phone:[{zhuli_sid:'s',phone:'+998901234567'}],groups:[{code:'G',zhuli_gid:'g'}],students:[{id:1,group_code:'G',zhuli_sid:'s'}],student_tg:[{student_id:1,chat_id:42,link_code:'secret'}],results:[],applications:[{id:1,status:'enrolled',name:'Test',admin_note:'Other · ABCDEF',phone:'wrong'}]};
const sb={from:n=>({data:tables[n],select(){return this},eq(k,v){this.data=this.data.filter(x=>x[k]===v);return this},like(){return this},order(){return this},limit(){return this}})};
let reads=0;
const fetch=async(url,opt={})=>{
 const u=new URL(url),path=u.pathname.slice(1,-5);
 if(u.hostname==='api.telegram.org'){
   assert.ok(u.pathname.endsWith('/getChat'));return Response.json({result:{id:42,type:'private',username:'student'}});
 }
 assert.equal(u.hostname,'laoshi-zhuli-default-rtdb.firebaseio.com');
 if(path.startsWith('groupStudents/'))reads++;
 if(opt.method==='PUT'){assert.equal(path,'privateStudentContacts/s');db[path]=JSON.parse(opt.body)}
 return Response.json(db[path]||null,{headers:{etag:'test'}});
};
const handler=vm.runInNewContext(stripTypeScriptTypes(source)+';handler',{Deno:{env:{get:()=> 'local'}},fetch,createClient:()=>sb,createRemoteJWKSet:()=>null,jwtVerify:async sub=>({payload:{sub,exp:1}}),Response,crypto,TextEncoder,URL,URLSearchParams,console});
const call=(idToken,extra={})=>handler({json:async()=>({action:'adminStudent',idToken,op:'read',gid:'g',sid:'s',...extra})});
(async()=>{
 for(const actor of ['t','off','unknown'])for(const op of ['read','save'])assert.equal((await call(actor,{op})).status,403);
 assert.equal(reads,0);assert.equal((await call('admin',{sid:'s/other'})).status,403);
 const res=await call('admin');assert.match(res.headers.get('cache-control'),/no-store/);
 const card=await res.json();assert.equal(card.studentPhone,'+998901234567');assert.equal(card.phoneHistory.length,1);assert.equal(card.phoneHistory[0].phone,'+998901234568');assert.equal(card.chatId,'42');assert.equal(card.username,'student');
 assert.ok(!card.application&&!JSON.stringify(card).includes('secret'));
 const patch={op:'save',phone:'+998 00 000 00 00',email:'student@example.invalid',version:0};
 assert.equal((await call('admin',{...patch,phone:'bad'})).status,400);
 assert.equal((await call('admin',patch)).status,200);
 assert.equal((await call('admin',patch)).status,409);
 tables.applications[0].admin_note='Group · ABCDEF';
 const last=await (await call('admin')).json();assert.equal(last.phone,patch.phone);assert.equal(last.application.id,1);
 assert.equal(db['groupStudents/g/s'].phone,undefined);
 const student={action:'studentPhone',op:'save',version:0,phone:'901234567',consent:true};
 assert.equal((await call('',student)).status,403);
 db['roster/g/'+require('node:crypto').createHash('sha256').update('g:ABCDEF').digest('hex')]={s:'s'};
 student.code='ABCDEF';assert.equal((await call('',student)).status,409);student.historyNotice=1;
 assert.equal((await call('',{...student,consent:false})).status,400);
 assert.equal((await call('',{...student,sid:'other'})).status,403);
 sb.rpc=async(name,p)=>{
   assert.equal(name,'_zl_student_phone');
   assert.equal(p.p_phone,'+998901234567');return {data:{ok:true}};
 };
 assert.equal((await call('',student)).status,200);
 console.log('PASS admin student profile, restricted contacts, stale edits, Telegram and enrollment matching');
})().catch(e=>{console.error(e);process.exitCode=1});
