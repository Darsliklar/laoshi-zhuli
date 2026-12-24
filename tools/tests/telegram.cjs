// No external network. Run from repository root with Node 22.13+.
const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict');
const {webcrypto:crypto}=require('node:crypto');
const {stripTypeScriptTypes}=require('node:module');
const source=fs.readFileSync('tools/tg-laoshi.ts','utf8').replace(/^import .*$/gm,'').replace('export default async function handler','async function handler').replace("let fbTok = '';","let fbTok = 'local';");
const messages=[],db={
 'teachers/t':{role:'teacher'},announcements:{old:{title:'Old',at:1,text:'Common'}},'inbox/t':{a:{text:'Sinov',by:'admin',due:'2026-12-19',at:123}},
 'diary/g/s':{'2026-12-19':{grade:5,note:'OK',work:'HSK',at:1,by:'t'}},
 'attendance/g/2026-12-19/rec/s':{st:'p'}
};
db['inbox/t/a']=db['inbox/t'].a;
db['diary/g/s/2026-12-19']=db['diary/g/s']['2026-12-19'];
const sb={rpc:async name=>({data:({_tg_me:{gid:'g',zsid:'s'},_tg_teacher:{id:1},_tg_chat_map:{s:42},_auth_try:{blocked:false,id:1,left:9},_auth_done:{blocked:false,left:9}})[name]}),
 from(name){return {delete(){assert.equal(name,'teacher_sessions');return this},in(k,v){assert.equal(k,'teacher_id');assert.equal(v[0],1);db.ended=true;return {error:null}},data:[{id:1}],insert:async row=>{assert.equal(name,'notify_queue');messages.push(row);return {error:null}},select(){return this},eq(){return this},maybeSingle:async()=>({data:({app_secrets:{v:'local'},teachers:{fb_uid:'t',id:1},tg_links:{chat_id:42},groups:{code:'G'}})[name]})}}};
async function fake(url,opts={}){
 const u=new URL(url);
 if(u.hostname==='api.telegram.org'){if(u.pathname.endsWith('/getChat'))return Response.json({ok:true,result:{type:'private',id:42}});messages.push(JSON.parse(opts.body));return Response.json({ok:true,result:{message_id:100}})}
 assert.equal(u.hostname,'laoshi-zhuli-default-rtdb.firebaseio.com');
 if(u.pathname.startsWith('/panelDelivery/')){
  if(opts.method==='PUT')db[u.pathname]=JSON.parse(opts.body);
  return Response.json(db[u.pathname]||null,{headers:{etag:'local'}});
 }
 if(opts.method==='PATCH'){const patch=JSON.parse(opts.body);Object.assign(db,patch);
  for(const [p,v] of Object.entries(patch)){const parts=p.split('/'),key=parts.pop();const obj=db[parts.join('/')];if(obj&&typeof obj==='object')obj[key]=v}
  return Response.json({})}
 return Response.json(db[u.pathname.slice(1,-5)]||null);
}
const handler=vm.runInNewContext(stripTypeScriptTypes(source.replace('let refreshAt=0','let refreshAt=Infinity'))+';handler',{Deno:{env:{get:k=>k==='ZHULI_PANEL_ALERTS'?'enabled':'local'}},fetch:fake,createClient:()=>sb,createRemoteJWKSet:()=>null,jwtVerify:async tok=>({payload:{sub:tok,exp:1}}),crypto,Response,TextEncoder,URL,console});
async function call(body){const r=await handler({json:async()=>({key:'local',...body})});assert.equal(r.status,200,await r.text())}
const msg=(text,type='private')=>call({update:{message:{chat:{id:42,type},text}}});
(async()=>{
 const request=body=>handler({headers:new Headers(),json:async()=>body});
 db['teachers/admin']={role:'admin'};
 const issue={action:'staffKey',idToken:'admin',uid:'t'};
 assert.equal((await request({...issue,idToken:'t'})).status,403);
 const {code,pin}=await (await request(issue)).json();
 assert.ok(code&&pin&&db['staffKeyCurrent/t']);
 assert.equal((await request({action:'staffLogin',code,pin:'wrong'})).status,401);
 assert.equal((await request({...issue,revoke:true})).status,200);
 assert.equal((await request({action:'staffLogin',code,pin})).status,401);
 assert.equal((await request({action:'selfTest',idToken:'t',chat_id:-999})).status,403);
 await request({action:'selfTest',idToken:'admin',chat_id:-999});assert.equal(messages.pop().chat_id,42);
 await msg('/kundalik','group');assert.equal(messages.length,0);
 await msg('/kundalik');assert.match(messages.pop().text,/HSK/);
 { const n=messages.length;await msg('/qollanma zh');const out=messages.splice(n);assert.equal(out.length,3);assert.ok(out[0].document.endsWith('/qollanma/kabinet-zh.pdf'));assert.ok(out[1].document.endsWith('/qollanma/telegram-zh.pdf'));assert.equal(out[2].reply_markup.inline_keyboard[0][0].callback_data,'guide:uz');
   await msg('/qollanma');const uz=messages.splice(n);assert.ok(uz[0].document.endsWith('kabinet-uz.pdf')); }
 await msg('/elonlar');
 const menu=messages.pop();
 assert.match(menu.text,/E’lonlar markazi/);
 assert.ok(!menu.text.includes('/tanishdim'));
 const press=data=>call({update:{callback_query:{from:{id:42},id:'cb',data:'lj:z:'+data,message:{chat:{type:'private',id:42},message_id:17}}}});
 await press('general:0');assert.match(messages.pop().text,/Old\s+Common/);
 await press('open:a');const card=messages.pop();
 assert.match(card.text,/Sinov/);assert.ok(!card.text.includes('/bajardim'));
 assert.equal(card.reply_markup.inline_keyboard[0][0].callback_data,'lj:z:ack:a');
 db['outbox/admin/a/to/t']='Teacher';
 db['outbox/admin/a']={by:'admin',to:{t:'Teacher'},text:'Sinov'};
 await press('ack:a');assert.equal(db['receipts/admin/a/t'],'ack');
 assert.equal(messages.pop().message_id,17);
 await call({action:'noticeAction',idToken:'t',op:'reply',id:'a',text:'Salom'});
 assert.equal(db['outbox/admin/a/progress/t/reply'],'Salom');
 await call({action:'noticeAction',idToken:'admin',op:'edit',id:'a',text:'Changed',due:'2030-01-01'});
 assert.equal(db['inbox/t/a/text'],'Changed');
 assert.equal((await request({action:'noticeAction',idToken:'t',op:'remove',id:'a'})).status,403);
 await call({action:'noticeAction',idToken:'admin',op:'remove',id:'a'});
 assert.ok(db['inbox/t/a/removed']);
 await call({action:'noticeAction',idToken:'admin',op:'restore',id:'a'});
 assert.equal(db['inbox/t/a/removed'],null);
 await call({action:'deliverNotice',card:{uid:'t',id:'a'},chat:42});
 assert.match(messages.pop().text,/Changed/);
 assert.equal((await handler({json:async()=>({action:'noticeHistory',idToken:'t'})})).status,403);
 for(const [cmd,v] of [['tanishdim','ack'],['bajardim','done']]){
 await msg('/'+cmd+' a');assert.equal(db['receipts/admin/a/t'],v)}
 for(const path of ['inbox/t/a','diary/g/s/2026-12-19']){
 await call({action:'panelAlert',path});assert.equal(messages.pop().chat_id,42)}
 await call({action:'noticeAction',idToken:'admin',op:'approve',id:'a',target:'t'});
 assert.ok(db['inbox/t/a/approved']);
 await press('ack:a');assert.equal(db['inbox/t/a'].state,'done');
 assert.equal((await request({action:'noticeAction',idToken:'admin',op:'remind',id:'a',count:1})).status,409);
 db['announcements'].old.text='A'.repeat(1699)+'故'.repeat(200)+'THE END';
 await press('general:0');const part=messages.pop();assert.ok(part.reply_markup.inline_keyboard.flat().some(x=>x.text.includes('Davomi')));
 await press('general:0:1');assert.match(messages.pop().text,/THE END/);
 const denied=await handler({json:async()=>({idToken:'wrong',action:'panelAlert',path:'inbox/t/a'})});
 assert.equal(denied.status,403);
 const n=messages.length;
 await call({action:'panelAlert',path:'inbox/t/a'});assert.equal(messages.length,n);
 db['diary/g/s/2026-12-19'].at=Date.now();db['groups/g']={ownerUid:'t'};
 await call({idToken:'t',key:null,action:'panelAlert',path:'diary/g/s/2026-12-19'});assert.equal(messages.length,n+1);
 await msg('/zhuli');assert.ok(messages.pop().reply_markup.inline_keyboard[0][0].web_app.url.endsWith('/mini/'));
 await msg('/kundalik');assert.ok(messages.pop().reply_markup.inline_keyboard[0][0].web_app.url.endsWith('view=student'));
 await msg('/elonlar');assert.ok(messages.pop().reply_markup.inline_keyboard[0][0].web_app.url.endsWith('view=teacher'));
 const end={action:'endSessions',uid:'t',idToken:'admin'};
 assert.equal((await request({...end,idToken:'t'})).status,403);
 assert.equal((await request({...end,uid:'admin'})).status,403);
 assert.equal((await request(end)).status,200);
 assert.ok(db.ended&&db['staffCutoff/t']);
 db['staffCutoff/t']=Date.now();
 assert.equal((await request({...issue,idToken:'t'})).status,401);
 console.log('PASS Telegram simulator: diary, private access, announcements, receipts, alerts');
})().catch(e=>{console.error(e);process.exitCode=1})
