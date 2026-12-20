// Run inside Firebase emulators:exec --project demo-zhuli. No external requests.
const {chromium}=require('playwright'),assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
const base='http://127.0.0.1:8139/',config={firebase:{projectId:'demo-zhuli',apiKey:'demo-only',authDomain:'demo-zhuli.firebaseapp.com',databaseURL:'https://demo-zhuli-default-rtdb.firebaseio.com'},emulator:{host:'127.0.0.1',authPort:9912,dbPort:9911}};
(async()=>{
 const browser=await chromium.launch({channel:'chrome',args:['--disable-background-networking']});
 const page=await browser.newPage({permissions:['local-network-access'],viewport:{width:1366,height:850},serviceWorkers:'block',locale:'uz-UZ'});
 page.setDefaultTimeout(8000);
 const errors=[];page.on('pageerror',e=>errors.push(e.message));
 await page.route('**/*',async route=>{
  const u=new URL(route.request().url());
  if(['http://127.0.0.1:9911','http://127.0.0.1:9912'].includes(u.origin))return route.fulfill({response:await route.fetch()});
  if(u.origin!==new URL(base).origin){
   if(u.hostname.endsWith('supabase.co')||u.hostname==='api.telegram.org')errors.push('unexpected backend '+u.hostname);
   return route.fulfill({status:204,body:''});
  }
  if(u.pathname==='/config.js')return route.fulfill({body:'window.CI_CONFIG='+JSON.stringify(config),contentType:'application/javascript'});
  const file=path.resolve('.'+u.pathname+(u.pathname.endsWith('/')?'index.html':''));
  if(!file.startsWith(process.cwd()+'/')||!fs.existsSync(file))return route.abort();
  return route.fulfill({path:file,headers:{'Content-Security-Policy':"connect-src 'self' http://127.0.0.1:9911 http://127.0.0.1:9912 ws://127.0.0.1:9911"}});
 });
 page.on('console',m=>{if(m.type()==='error'){if(m.text().includes('Content Security Policy'))errors.push('Unexpected network attempt');console.log(m.text().slice(0,140))}});
 try{
 await page.goto(base);
 await page.locator('a[href="panel/"]').click();
 await page.locator('#a-name').fill('Demo');
 await page.fill('#a-email','test@example.invalid');await page.fill('#a-pass','Demo123456!');
 await page.click('#a-go');await page.waitForSelector('[data-view=roles]');
 await page.click('[data-view=roles]');
 await page.waitForSelector('#presence:has-text("Demo")');
 await page.click('details:has(#visitUser) summary');
 await page.waitForSelector('#visits:has-text("panel#roles")');
 await page.click('[data-view=home]');
 console.log('PASS presence, logged visits');
 console.log('PASS classic homepage + admin login');
 await page.evaluate(()=>{CI.sbRpc=async n=>{if(n!=='t_panel_badges')throw Error(n);return {apps:3,failed:2,warn:1,bad:1,paused:true}}});
 await page.click('#bell');await page.click('[data-action=alertsRefresh]');
 await page.waitForSelector('#alertList a.severe[href="#routes/queue"]');
 assert.equal(await page.innerText('aside [data-counter=apps]'),'3');
 assert.equal(await page.innerText('#bell .hub-count'),'! 7');
 await page.click('[data-view=hub]');await page.waitForSelector('[data-link=apps]');
 await page.setViewportSize({width:390,height:844});
 assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1),'hub overflow');
 await page.setViewportSize({width:1366,height:850});
 await page.click('[data-view=home]');
 await page.click('[data-view=roles]');
 const preview=page.locator('[data-action=preview][data-id=teacher]');
 await preview.evaluate(b=>b.closest('details').open=true);await preview.click();
 assert.equal(await page.locator('aside [data-counter=apps]').count(),0);
 assert.equal(await page.locator('[data-link=health]').count(),0);
 await page.click('[data-action=backAdmin]');await page.click('[data-view=home]');
 console.log('PASS alerts, totals, severity, teacher preview, mobile directory');
 await page.click('details.allmods summary');await page.click('details.allmods [data-link=groups]');await page.waitForSelector('#g-name');
 await page.fill('#g-name','HSK 1');
 await page.locator('button').filter({hasText:'Guruh yaratish'}).first().click();
 await page.waitForSelector('textarea[id^="gs-"]');await page.fill('textarea[id^="gs-"]','Demo Student');
 await page.locator('button').filter({hasText:/Qo.shish va kod berish/i}).first().click();
 await page.waitForSelector('b.code');
 await page.goto(base+'panel/');
 await page.click('[data-view=diary]');await page.fill('[name=grade]','4');await page.fill('[name=work]','HSK');
 await page.click('#entry button');await page.waitForSelector('#status:not(:empty)');
 await page.reload();await page.click('[data-view=diary]');assert.equal(await page.inputValue('[name=grade]'),'4');
 console.log('PASS group, student, persistent grade');
 await page.click('[data-view=board]');await page.fill('[name=text]','Test notice');await page.fill('[name=due]','2030-01-01');
 await page.click('#notice button');await page.click('[data-action=ack]');await page.waitForSelector('[data-action=ack]:disabled');
 await page.click('[data-action=done]');await page.waitForSelector('[data-action=done]',{state:'detached'});
 await page.click('[data-action=filterNotice][data-id=completed]');
 await page.waitForSelector('#inbox article:has-text("Test notice")');
 await page.fill('#noticeFind','no such entry');assert.equal(await page.locator('#inbox article').count(),0);
 await page.click('[data-action=filterNotice][data-id=sent]');await page.click('#inbox summary');
 await page.waitForSelector('#inbox [data-action=approve]');
 const file=page.waitForEvent('download');await page.click('[data-action=csv]');assert.ok((await file).suggestedFilename().endsWith('.csv'));
 await page.setViewportSize({width:390,height:844});
 assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1),'notice overflow');
 await page.setViewportSize({width:1366,height:850});
 await page.click('[data-action=filterNotice][data-id=mine]');
 console.log('PASS notice, ack, done, search, archive, sender report, mobile view and CSV');
 await page.selectOption('[name=target]','*');await page.fill('[name=text]','Cancel all');await page.fill('[name=due]','2030-01-02');
 page.once('dialog',d=>d.dismiss());await page.click('#notice button');
 assert.equal(await page.inputValue('[name=text]'),'Cancel all');assert.ok(!await page.locator('#inbox').innerText().then(x=>x.includes('Cancel all')));
 await page.evaluate(()=>{
  const data={enabled:false,open:true,start:'22:00',end:'08:00',held:0,waiting:3,sent:25,failed:1,sending:0,paused:false,schedule:[{name:'HSK',day:'2030-01-02',time:'09:00',count:2}],groups:[{name:'HSK',code:'g',linked:true,mode:'group'}]};
  CI.sbRpc=async(name,args)=>{
   if(name==='t_panel_badges')return {failed:1,paused:data.paused};
   if(name==='t_tg_status')return {linked:false,bot:'rest_osbot'};
   if(name==='t_tg_link')return {bot:'rest_osbot',code:'TESTONLY'};
   if(name==='t_group_chat_code'){assertGroup(args);return {code:'LOCAL000',bot:'rest_osbot'}}
   function assertGroup(x){if(x.p_gid!=='gid')throw Error('gid')}
   if(name==='t_bot_mine'||name==='t_bot_auto')return {groups:[{zhuli_gid:'gid',name:"O'zbek tili 中文",code:'abc',n:3,n_tg:0}]};
   if(name==='t_zl_queue')return window.cancelled?[]:[{id:'77',state:'waiting',destination:'private',created_at:new Date().toISOString(),duplicate_of:'76',preview:'Test only'}];
   if(name==='t_zl_cancel'){window.cancelled=args.p_ids;return 1}
   if(name==='t_zl_control'){data.held=args.p_pause?7:0;data.paused=args.p_pause}
   else if(name!=='t_zl_panel')throw Error(name);
   if(args.p_enabled!=null)Object.assign(data,{enabled:args.p_enabled,start:args.p_from,end:args.p_to});
   return data
  };
  const local=window.fetch;window.fetch=async(url,init)=>{
   if(!String(url).endsWith('/tg-laoshi'))return local(url,init);
   const b=JSON.parse(init.body);if(!['selfTest','botStatus'].includes(b.action)||b.chat_id)throw Error('role');
   return Response.json({ok:true,bot:'local',online:true});
  };
 });
 await page.click('[data-view=routes]');
 await page.click('#ba-account');
 await page.evaluate(()=>window.open=()=>null);
 await page.click('#tg-l');await page.waitForSelector('#tg-b a[href*="TESTONLY"]');
 await page.click('.modal .m-act button');
 for(const mode of ['mine','auto']){
   if(mode==='auto')await page.click('[data-tg=auto]');
   await page.click('[data-group-action=link]');
   await page.waitForSelector('.modal code:has-text("LOCAL000")');
   assert.ok((await page.innerText('.modal h2')).includes("O'zbek"));
   await page.click('.modal .m-act button');
 }
 console.log('PASS personal Telegram, popup fallback, quoted group names on both tabs');
 await page.click('[data-tg=queue]');await page.waitForSelector('#botHealth:has-text("local")');
 await page.selectOption('#queueManager select','duplicate');
 await page.check('#queueManager input');page.once('dialog',d=>d.dismiss());await page.click('#qCancel');
 assert.ok(!await page.evaluate(()=>window.cancelled));
 page.once('dialog',d=>d.accept());await page.click('#qCancel');
 await page.waitForSelector('#queueManager input',{state:'detached'});
 assert.deepEqual(await page.evaluate(()=>window.cancelled),['77']);
 console.log('PASS duplicate list, cancellation confirmation and selected IDs');
 await page.click('#selfTest');await page.waitForSelector('#status:not(:empty)');
 await page.check('#night [name=enabled]');await page.fill('#night [name=start]','23:15');await page.click('#night button');
 assert.equal(await page.inputValue('#night [name=start]'),'23:15');
 for(const width of [390,1366]){
  await page.setViewportSize({width,height:840});
  assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1),'bot overflow '+width)
 }
 await page.click('#pauseQueue');await page.waitForSelector('#deliveryMode:has-text("7")');
 assert.equal(await page.inputValue('[name=mode]'),'group');
 page.once('dialog',d=>d.accept());await page.click('#pauseQueue');
 await page.waitForSelector('#deliveryMode:has-text("0")');
 console.log('PASS bulk cancel, self test, quiet hours, responsive dashboard, emergency pause and resume');
 await page.click('[data-view=home]');
 for(const width of [390,1366]){
  await page.setViewportSize({width,height:840});
  assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1),'overflow '+width)
 }
 await page.click('details.allmods summary');await page.click('details.allmods [data-link=archive]');await page.click('button[onclick*="logs"]');await page.waitForSelector('#lg-q');
 await page.click('button[onclick*="trash"]');await page.waitForSelector('#l-body h2');
 console.log('PASS mobile/desktop, history & trash');
 await page.goto(base+'davomat/?gid=');
 await page.waitForSelector('.tabs');console.log('PASS attendance screen');
 await page.evaluate(async()=>{
  CI.sbRpc=async (name,args)=>{
   if(name==='t_offdays')return {admin:true,today:'2026-12-19',groups:[{name:'HSK',code:'a'},{name:'HSK2',code:'b'}],list:[]};
   if(name!=='t_break_plan'||args.p_rate!=='weekly'||args.p_days.length!==29)throw Error('invalid plan');
   if(args.p_confirm)window.savedPlan=args.p_confirm;
   return {n:24,hw:4,groups:2,skipped:0,summary:2,tasks:4,blocked:[]};
  };
  ATT.view='off';await ATT.drawOff();
 });
 await page.fill('#od-to','2027-01-17');await page.check('#od-all');await page.click('#od-save');
 await page.waitForSelector('.modal:has-text("· 6")');
 assert.ok(!await page.evaluate(()=>window.savedPlan));
 await page.locator('.modal button.btn-p').last().click();
 await page.waitForFunction(()=>window.savedPlan?.tasks===4);
 console.log('PASS 29-day break message preview and confirmation');
 await page.goto(base+'hisobot/?tab=month');
 await page.waitForSelector('#hb-m table');console.log('PASS monthly report');
 await page.goto(base+'laoshi/#tests');
 const tab=k=>page.click('.shelf-tab[data-id="'+k+'"]');
 await tab('first');
 await page.click('.shelf-body .btn-red');
 assert.equal(await page.inputValue('#task-folder'),'first');
 await page.fill('#e-title','HSK 1 · A');
 await page.evaluate(()=>L.editor.addQ('tf',{type:'tf',text:'你好',points:1},{c:true}));
 await page.click('.e-foot .btn-ghost:has-text("Qoralama")');
 await page.waitForSelector('.shelf-body .lrow');
 await tab('hsk1');await page.waitForSelector('.lrow-title');
 await page.click('[data-shelf=star]');await tab('fav');await page.waitForSelector('.lrow-title');
 await tab('recent');await page.waitForSelector('.lrow-title');
 await tab('drafts');await page.waitForSelector('.lrow-title');
 await page.click('[data-shelf=move]');await page.selectOption('.modal select','grammar');await page.click('.modal .btn-p');
 await tab('grammar');await page.waitForSelector('.lrow-title');
 await page.click('[data-shelf=add]');await page.fill('.modal input','Fe’llar');await page.click('.modal .btn-p');
 await page.waitForSelector('.shelf-body h2:has-text("Fe’llar")');
 await tab('grammar');await page.reload();await tab('grammar');await page.waitForSelector('.lrow-title');
 await page.evaluate(()=>L.setShared(Object.keys(L.tests)[0],true));
 await tab('library');await page.click('[data-shelf=move]');await page.selectOption('.modal select','approved');await page.click('.modal .btn-p');
 await tab('approved');await page.waitForSelector('.lrow-title');
 await tab('mine');await page.evaluate(()=>{void L.delTest(Object.keys(L.tests)[0])});
 await page.click('.modal .btn-red');await page.waitForSelector('.shelf-body .lrow',{state:'detached'});
 await page.click('.shelf-nav [onclick]');await page.click('.lrow-act .btn-brand');
 await page.waitForSelector('.lrow-act .btn-brand',{state:'detached'});
 await page.evaluate(()=>L.go('tests'));await tab('grammar');await page.waitForSelector('.lrow-title');
 for(const width of [390,1366]){
  await page.setViewportSize({width,height:840});
  await page.screenshot({path:'../test/folders-'+width+'.png'});
  assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1),'folder overflow '+width);
 }
 console.log('PASS folder selection, draft, favorites, recent, subfolder, move, approved library, reload, restore, mobile');
 assert.deepEqual(errors,[]);
 }catch(err){console.error((await page.locator('body').innerText()).slice(-400),errors);throw err}
 finally{await browser.close()}
})().catch(err=>{console.error(err.message.slice(0,350));process.exitCode=1})
