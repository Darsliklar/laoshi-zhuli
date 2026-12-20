// No external network. Exercises the real handler with fake Firebase, Supabase and Telegram.
const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict');
const {stripTypeScriptTypes}=require('node:module');
const src=fs.readFileSync('tools/tg-laoshi.ts','utf8').replace(/^import .*$/gm,'').replace('export default async function handler','async function handler').replace("let fbTok = '';","let fbTok = 'fake';").replace('let refreshAt=0','let refreshAt=Infinity');
const db={'teachers/a':{role:'admin'},'teachers/b':{role:'teacher'},'groups/g':{ownerUid:'a'}};
const tables={teachers:[{id:1}],tg_links:[{chat_id:42}],groups:[{code:'G',name:'Demo',lang:'uz',zhuli_gid:'g'}],group_chats:[{chat_id:-77,title:'Demo'}]};
const calls=[];let paused=false,now=Date.now();
const sb={from:n=>({select(){return this},lt(){return this},eq(){return this},maybeSingle(){return {data:this.data[0]}},data:tables[n]||[]}),rpc:async()=>({data:!paused})};
async function fake(url,opt={}){
 const u=new URL(url),p=u.pathname.slice(1,-5);
 if(u.hostname==='api.telegram.org'){
   const method=u.pathname.split('/').pop(),body=JSON.parse(opt.body);
   calls.push({method,...body});
   return Response.json({ok:method!=='pinChatMessage',result:{type:'private',id:42,message_id:71,status:'administrator',can_pin_messages:true}});
 }
 assert.equal(u.hostname,'laoshi-zhuli-default-rtdb.firebaseio.com');
 if(opt.method==='PUT')db[p]=JSON.parse(opt.body);
 if(opt.method==='PATCH')Object.assign(db,JSON.parse(opt.body));
 return Response.json(db[p]||null,{headers:{etag:encodeURIComponent(JSON.stringify(db[p]||null))}});
}
const handler=vm.runInNewContext(stripTypeScriptTypes(src)+';handler',{Deno:{env:{get:()=> 'local'}},fetch:fake,createClient:()=>sb,createRemoteJWKSet:()=>null,jwtVerify:async sub=>({payload:{sub,exp:1}}),crypto:require('node:crypto').webcrypto,Date:class extends Date{static now(){return now}},Response,TextEncoder,URL,console});
const draft={code:'G',lang:'uz',variants:{uz:{text:'Hello',label:'Test'},zh:{text:'你好',label:'测试'}},photo:'https://example.org/test.jpg',url:'https://example.org',pin:true};
const call=async(op,extra={})=>(await handler({json:async()=>({action:'groupPost',idToken:'a',...draft,...extra,op})})).json();
(async()=>{
 assert.equal((await call('sample',{idToken:'b'})).reason,'denied');
 assert.equal((await call('sample',{chat_id:-77,lang:'zh'})).ok,true);
 assert.equal(calls.at(-1).chat_id,42);assert.equal(calls.at(-1).caption,'你好');
 assert.equal(calls.at(-1).reply_markup.inline_keyboard[0][0].text,'测试');
 assert.equal((await call('diagnose')).pin,true);
 assert.equal((await call('review',{lang:'zh'})).reason,'language');
 const review=await call('review'),publish={token:review.token,expires:review.expires,confirm:true};
 assert.equal((await call('publish',{...publish,pin:false})).reason,'changed');
 paused=true;assert.equal((await call('publish',publish)).reason,'paused');paused=false;
 const r=await call('publish',publish);assert.equal(r.ok,true);assert.equal(r.pinned,false);
 assert.equal((await call('publish',publish)).reason,'duplicate');
 const row=(await call('history')).rows[0];now+=5000;
 const edit={id:row.id,version:1,variants:{uz:{text:'Changed',label:'Test'}},pin:false};
 const v=await call('review',edit);
 assert.equal((await call('publish',{...edit,token:v.token,expires:v.expires,confirm:true})).ok,true);
 assert.equal(calls.at(-1).method,'editMessageCaption');assert.equal(calls.at(-1).message_id,71);
 assert.equal((await call('review',edit)).reason,'changed');
 assert.equal(calls.filter(c=>c.method==='sendPhoto'&&c.chat_id===-77).length,1);
 console.log('PASS private sample, access, language, pause, confirmation, pin failure, duplicate, edit and stale version');
})().catch(e=>{console.error(e);process.exitCode=1});
