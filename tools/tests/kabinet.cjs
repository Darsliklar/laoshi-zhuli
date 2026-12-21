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
  if(u.pathname.endsWith('/rpc/apply_cfg'))return route.fulfill({json:{test:false}});
  if(u.origin!==new URL(base).origin){
   if(u.hostname.endsWith('supabase.co')||u.hostname==='api.telegram.org')errors.push('unexpected backend '+u.hostname);
   return route.fulfill({status:204,body:''});
  }
  if(u.pathname==='/config.js')return route.fulfill({body:'window.CI_CONFIG='+JSON.stringify(config),contentType:'application/javascript'});
  const file=path.resolve('.'+u.pathname+(u.pathname.endsWith('/')?'index.html':''));
  if(!file.startsWith(process.cwd()+'/')||!fs.existsSync(file))return route.abort();
  return route.fulfill({path:file,headers:{'Content-Security-Policy':"connect-src 'self' https://tpxxsijbrgmtjjynzkqs.supabase.co/rest/v1/rpc/apply_cfg http://127.0.0.1:9911 http://127.0.0.1:9912 ws://127.0.0.1:9911"}});
 });
 page.on('console',m=>{if(m.type()==='error'){if(m.text().includes('Content Security Policy'))errors.push('Unexpected network attempt');console.log(m.text().slice(0,140))}});
 try{
 await page.goto(base+'kabinet/');
 await page.waitForSelector('#entry:not([hidden]) .choices a');
 assert.equal(await page.locator('.choices a').count(),3);
 assert.equal(await page.getAttribute('.choices a:nth-child(2)','href'),'../laoshi/?portal');
 assert.equal(await page.getAttribute('.choices a:last-child','href'),'../ariza/');
 for(const width of [1366,390,320]){
  await page.setViewportSize({width,height:width===320?680:844});
  assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1));
  await page.screenshot({path:'../test/gate-'+width+'.png'});
 }
 await page.click('.entry-head [lang=en]');
 await page.waitForSelector('.choices a:has-text("Teacher")');
 await page.click('.entry-head [lang=uz]');
 await page.click('.choices a:first-child');await page.click('#return');
 await page.click('.choices a:first-child');await page.fill('#a-name','Demo');
 await page.fill('#a-email','test@example.invalid');await page.fill('#a-pass','Demo123456!');
 await page.click('#a-go');await page.waitForSelector('[data-view=settings]');
 await page.waitForSelector('.directory [data-link=groups]');
 await page.reload();await page.waitForSelector('.directory [data-link=groups]');
 assert.equal(await page.locator('[data-view=hub]').count(),0);
 assert.equal(await page.isVisible('#entry'),false);
 // The emulator banner covers the phone's bottom navigation.
 await page.addStyleTag({content:'.firebase-emulator-warning{pointer-events:none!important}'});
 for(const width of [390,1366]){
  await page.setViewportSize({width,height:844});
  await page.click('aside [data-view=settings]');
  await page.waitForSelector('[data-st=staff].selected');
  await page.waitForSelector('#st-body .new-staff');
  await page.click('aside [data-view=home]');
  await page.waitForSelector('.directory [data-link=groups]');
  await page.click('header button[onclick*="mySettings"]');
  const toggle=page.locator('[data-ms=dark]');
  await toggle.check();
  await page.locator(".modal").evaluate(el=>Promise.all(el.getAnimations({subtree:true}).map(a=>a.finished)));
  for(const selector of ['.modal','.modal .lrow','.modal .btn-ghost','.modal .ci-lang']){
   const bg=await page.locator(selector).first().evaluate(el=>getComputedStyle(el).backgroundColor);
   assert.notEqual(bg,'rgb(255, 255, 255)',selector);
  }
  await page.locator('.modal').screenshot({path:'../test/night-'+width+'.png'});
  await toggle.uncheck();
  assert.equal(await page.locator('.modal').evaluate(el=>getComputedStyle(el).backgroundColor),'rgb(255, 255, 255)');
  await page.keyboard.press('Escape');
  await page.screenshot({path:'../test/kb-'+width+'.png'});
  assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1),'dashboard overflow');
 }
 await page.click('[data-action=fav][data-id=laoshi]');await page.waitForSelector('.strip [data-link=laoshi]');
 await page.fill('#find','HSK');await page.waitForSelector('.directory [data-link=hsk]');
 await page.fill('#find','');
 await page.click('[data-action=exit]');
 await page.waitForSelector('.choices a:visible');
 await page.reload();await page.waitForSelector('.choices a:visible');
 await page.click('.choices a:first-child');
 await page.fill('#a-email','test@example.invalid');await page.fill('#a-pass','Demo123456!');
 await page.click('#a-go');await page.waitForSelector('.directory [data-link=laoshi]');
 await page.click('[data-action=exit]');await page.waitForSelector('.choices a:visible');
 await page.click('.choices a:nth-child(2)');await page.waitForSelector('#p-code');
 await page.goto(base+'kabinet/');await page.click('.choices a:last-child');await page.waitForSelector('#f-name');
 console.log('PASS 3 entry points, mobile/desktop, session restore, home and sections, search, logout, relogin, student and application pages');
  assert.deepEqual(errors,[]);
 }catch(err){console.error((await page.locator('body').innerText()).slice(-400),errors);throw err}
 finally{await browser.close()}
})().catch(err=>{console.error(err.message.slice(0,1000));process.exitCode=1})
