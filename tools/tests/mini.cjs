// Local signed fixtures and a Chromium webview. No Telegram or production calls.
const fs=require('node:fs'),assert=require('node:assert/strict'),vm=require('node:vm');
const {createHmac,webcrypto:crypto}=require('node:crypto'),{stripTypeScriptTypes}=require('node:module');
const source=fs.readFileSync('tools/tg-laoshi.ts','utf8').replace(/^import .*$/gm,'').replace('export default async function handler','async function handler').replace("let fbTok = '';","let fbTok = 'fake';").replace('let refreshAt=0','let refreshAt=Infinity');
const today=new Date(Date.now()+18000000).toISOString().slice(0,10),sched={time:'16:00',days:[1,2,3,4,5,6,7]};
const group={name:'HSK 2',ownerUid:'t'},msg={by:'admin',text:'Yangi topshiriq',due:today};
const db={'teachers/t':{role:'teacher',name:'Aziza'},groups:{g:group},'groups/g':group,'groupStudents/g/s':{name:'Ali'},'inbox/t':{msg},'inbox/t/msg':msg,'diary/g/s':{[today]:{grade:5,work:'听力'}},'attendance/g':{[today]:{rec:{s:{st:'p'},other:{st:'a',name:'PRIVATE'}}}}};
const tables={groups:[{code:'G',name:'HSK 2',zhuli_gid:'g',sched},{code:'X',zhuli_gid:'foreign'}],
 no_lesson:[{group_code:'G',day:today},{hw_code:'later',day:'2099-12-01'}],
 homework:[{title:'HSK',code:'now',due:today},{code:'later'},{code:'foreign',students:['other']}],
 announcements:[{created_at:today,text:'Bugungi dars — HSK 2 <img onerror=alert(1)>'}]};
const sent=[],assigned=[];
tables.group_chats=[{chat_id:-555,title:'HSK 2'}];db['groupStudents/g']={s:{name:'Ali'},z:{name:'Frozen',frozen:true}};
const sb={rpc:async(n,{p_chat:c,p_code:code,...args})=>({data:n==='_tg_can'?{ok:code==='G',gid:'g'}:n==='zl_mini_assign'?(assigned.push(args),{ok:true}):n==='_tg_teacher'?([2,3].includes(c)?{id:'t'}:null):([1,3].includes(c)?{sid:'S',gid:'g',zsid:'s',code:'G',gname:'HSK 2',name:'Ali',sched}:null)}),
 from(n){return {lt(){return this},insert:async row=>({error:null}),select(){return this},eq(){return this},maybeSingle:async()=>({data:{fb_uid:'t'}}),gte(){return this},lte(){return this},in(){return this},order(){return this},limit(){return this},data:tables[n]}}};
const fake=async(url,opt={})=>{
 const u=new URL(url);
 if(u.hostname==='api.telegram.org'){sent.push(JSON.parse(opt.body));return Response.json({ok:true,result:{message_id:1}})}
 const path=u.pathname.slice(1,-5);
 if(opt.method==='PUT')db[path]=JSON.parse(opt.body);
 assert.equal(u.hostname,'laoshi-zhuli-default-rtdb.firebaseio.com');
 if(opt.method==='PATCH')Object.assign(db,JSON.parse(opt.body));
 return Response.json(db[path]||null,{headers:{etag:'version'}});
};
const handler=vm.runInNewContext(stripTypeScriptTypes(source)+';handler',{Deno:{env:{get:()=> 'local'}},crypto,createClient:()=>sb,fetch:fake,createRemoteJWKSet:()=>null,Response,TextEncoder,URL,URLSearchParams});
function signed(id,age=0){
 const p=new URLSearchParams({auth_date:String(Math.floor(Date.now()/1000)-age),query_id:'fixture',user:JSON.stringify({id,first_name:'王'})});
 const key=createHmac('sha256','WebAppData').update('local').digest();
 p.set('hash',createHmac('sha256',key).update([...p].map(a=>a.join('=')).join('\n')).digest('hex'));return p.toString();
}
const call=(initData,args={})=>handler({method:'POST',json:async()=>({action:'mini',initData,...args})});
(async()=>{
 for(const raw of ['',signed(1,1200),signed(1)+'&user=x',signed(1).replace('fixture','changed')])assert.equal((await call(raw)).status,401);
 assert.equal((await call(signed(1),{role:'teacher'})).status,403);
 assert.equal((await call(signed(1),{op:'done',id:'msg'})).status,403);
 assert.deepEqual((await (await call(signed(4))).json()).roles,[]);
 assert.equal((await (await call(signed(1),{prefer:'teacher'})).json()).role,'student');
 assert.equal((await (await call(signed(3),{prefer:'teacher'})).json()).role,'teacher');
 const student=await (await call(signed(1))).json();assert.equal(student.role,'student');assert.deepEqual(student.tasks.map(x=>x.code),['now']);assert.equal(student.entries[0].status,'p');assert.ok(!JSON.stringify(student).includes('PRIVATE'));assert.ok(!student.groups[0].dates.includes(today));
 assert.equal((await (await call(signed(2))).json()).groups.length,1);
 db['teachers/t'].active=false;assert.equal((await call(signed(2),{role:'teacher'})).status,403);db['teachers/t'].active=true;
 console.log('PASS Telegram signature, expiry, role isolation, holidays, HSK tasks');
 const teacher=(op,args={})=>call(signed(2),{role:'teacher',group:'G',op,...args});
 assert.equal((await call(signed(1),{role:'teacher',group:'G',op:'roster'})).status,403);
 assert.equal((await teacher('roster',{group:'X'})).status,403);
 assert.equal((await teacher('attendance',{changes:[{id:'s',status:'a'}],tag:'version'})).status,403);
 tables.no_lesson=[];
 assert.equal((await teacher('attendance',{changes:[{id:'s',status:'a'}],tag:'stale'})).status,409);
 assert.equal((await teacher('entry',{sid:'missing'})).status,403);
 db['panelAccess/t']={editDiary:'deny'};assert.equal((await teacher('entry',{sid:'s'})).status,403);delete db['panelAccess/t'];
 tables.zl_staff_limits=[{blocked:['announce','homework']}];
 assert.equal((await teacher('preview',{text:'Hello'})).status,403);
 assert.equal((await teacher('assign')).status,403);tables.zl_staff_limits=[];
 const preview=await (await teacher('preview',{text:'Salom'})).json();
 assert.equal((await teacher('publish',{...preview,text:'Boshqa',confirm:true})).status,409);
 assert.equal(sent.length,0);
 const browser=await require('playwright').chromium.launch({channel:'chrome'});
 try{
 const page=await browser.newPage({viewport:{width:375,height:780},locale:'uz-UZ'}),errors=[];
 page.setDefaultTimeout(4200);page.on('pageerror',e=>errors.push(e.message));
 await page.route('**/*',async r=>{
 const u=new URL(r.request().url());
 if(u.hostname==='telegram.org')return r.fulfill({contentType:'application/javascript',body:'window.Telegram={WebApp:{initData:'+JSON.stringify(signed(3))+',colorScheme:"light",ready(){},expand(){},onEvent(){}}}'});
 if(u.hostname.endsWith('supabase.co')){
 const body=r.request().postDataJSON(),res=await call(body.initData,body);
 return r.fulfill({status:res.status,headers:{'access-control-allow-origin':'*','content-type':'application/json'},body:await res.text()});
 }
 if(u.hostname!=='fixture.invalid')return r.abort();
 if(r.request().resourceType()==='document'&&!u.pathname.startsWith('/mini/')){
   assert.ok(fs.existsSync('.'+u.pathname+(u.pathname.endsWith('/')?'index.html':'')),u.pathname);
   return r.fulfill({contentType:'text/html',body:'<main>Local fixture</main>'});
 }
 return r.fulfill({path:'.'+u.pathname});
 });
 await page.goto('https://fixture.invalid/mini/index.html');
 await page.waitForSelector('[data-role=teacher][aria-pressed=true]');
 await page.selectOption('#lang','UZ');
 await page.getByRole('heading',{name:'Ichki e’lonlar'}).waitFor();
 assert.equal(await page.getByText(/Bugungi dars — HSK 2/).count(),0);
 const checkFrame=async(selector,suffix)=>{
   await page.click(selector);
   const frame=page.locator('#viewer iframe');
   await frame.waitFor();
   assert.ok((await frame.getAttribute('src')).endsWith(suffix),suffix);
   await page.frameLocator('#viewer iframe').locator('main').waitFor();
   await page.click('#return');await frame.waitFor({state:'detached'});
 };
 await checkFrame('[data-hsk=""]','/hsk-xotira/?embed=1#teacher');
 await page.click('nav [data-tab=modules]');
 await page.setViewportSize({width:320,height:740});
 for(const l of ['UZ','RU','EN','中文']){
   await page.selectOption('#lang',l);
   assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1));
 }
 const paths=await page.locator('[data-module]').evaluateAll(a=>a.map(b=>b.dataset.module));
 assert.equal(paths.length,20);
 for(const path of paths)await checkFrame('[data-module="'+path+'"]','/'+path);
 await page.click('nav [data-tab=list]');
 await checkFrame('[data-hsk="G"]','/hsk-xotira/?embed=1#teacher/G');
 await page.selectOption('#lang','UZ');
 await page.click('[data-role=student]');
 await page.waitForSelector('[data-role=student][aria-pressed=true]');
 await page.getByRole('heading',{name:'Guruh e’lonlari'}).waitFor();
 await page.getByText(/Bugungi dars — HSK 2/).waitFor();
 assert.equal(await page.locator('[data-op=ack]').count(),0);
 assert.equal(await page.locator('[data-tab=modules]').count(),0);
 await checkFrame('[data-hsk=""]','/hsk-xotira/#home');
 await page.click('nav [data-tab=tasks]');
 await checkFrame('a.primary','/hsk-xotira/#hw/now');
 console.log('PASS 20 modules, teacher/group/student HSK, student homework and role separation');
 await page.goto('https://fixture.invalid/mini/index.html?view=student');
 await page.waitForSelector('[data-role=student][aria-pressed=true]');
 for(const w of [320,390,768]){
 await page.setViewportSize({width:w,height:810});
 for(const language of ['UZ','EN','RU','中文']){
 await page.selectOption('#lang',language);
 assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1),language+' overflow');
 }}
 await page.setViewportSize({width:390,height:790});await page.selectOption('#lang','UZ');
 await page.screenshot({path:'../test/student.png'});
 await page.click('nav [data-tab=book]');await page.getByText(/听力/).waitFor();
 await page.click('nav [data-tab=news]');assert.equal(await page.locator('article img').count(),0);
 await page.click('[data-role=teacher]');await page.waitForSelector('[data-op=ack]');
 await page.screenshot({path:'../test/teacher.png'});
 await page.click('[data-op=ack]');await page.waitForSelector('[data-op=ack]',{state:'detached'});
 assert.equal(db['inbox/t/msg/state'],'ack');
 await page.click('nav [data-tab=list]');await page.click('[data-class=G]');
 await page.waitForSelector('#rest');
 await page.setViewportSize({width:320,height:680});
 await page.screenshot({path:'../test/classroom.png'});
 assert.ok(await page.locator('#classroom').evaluate(x=>x.scrollWidth<=x.clientWidth+1));
 await page.click('#rest');await page.click('#mark');
 const saved=()=>page.getByRole('status').filter({hasText:'Saqlandi'}).waitFor();
 await saved();assert.equal(db['attendance/g/'+today].rec.s.st,'p');
 await page.click('[data-mode=grades]');await page.selectOption('#grade','5');await page.fill('#work','Test');await page.click('#record');await saved();
 assert.equal(db['diary/g/s/'+today].grade,'5');
 await page.click('[data-mode=assign]');await page.fill('#title','Dars');
 await page.screenshot({path:'../test/classwork.png'});
 assert.ok(await page.locator('#classroom').evaluate(x=>x.scrollWidth<=x.clientWidth+1));await page.click('#assign');await saved();assert.equal(assigned.length,1);
 await page.click('[data-mode=announce]');await page.fill('#post','Salom');await page.click('#preview');await page.waitForSelector('#publish');
 assert.equal(sent.length,0);await page.click('#publish');await page.getByText('Guruhga yuborildi').waitFor();
 assert.equal(sent.length,1);assert.equal(sent[0].chat_id,-555);
 assert.equal((await teacher('publish',{...preview,text:'Salom',confirm:true})).status,409);assert.equal(sent.length,1);
 console.log('PASS classroom controls, grades, HSK task, group-only preview and dedup');
 assert.deepEqual(errors,[]);console.log('PASS dual-role browser UI, four languages, escaping, receipt sync');
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
