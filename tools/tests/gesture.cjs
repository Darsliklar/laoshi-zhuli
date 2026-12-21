// NODE_PATH=<playwright modules> node tools/tests/gesture.cjs
// No real camera or Telegram calls. Serve the actual board with HTTP caching disabled.
const fs=require('node:fs'),http=require('node:http'),assert=require('node:assert/strict');
const {chromium}=require('playwright');
const requests=[],errors=[];
const server=http.createServer((req,res)=>{
 const p=new URL(req.url,'http://localhost').pathname;
 if(!/^\/doska\/(?:index\.html|board-[a-f0-9]+\.js|homework\.js|mediapipe\/[\w.-]+)$/.test(p)){
   res.writeHead(404);res.end();return;
 }
 if(p.includes('mediapipe/'))requests.push(p);
 res.setHeader('Content-Type',p.endsWith('.html')?'text/html':p.endsWith('.js')?'text/javascript':'application/octet-stream');
 res.setHeader('Cache-Control','no-store');
 res.end(fs.readFileSync('.'+p));
});
(async()=>{
 await new Promise(r=>server.listen(0,'127.0.0.1',r));
 const browser=await chromium.launch({channel:'chrome',args:['--use-fake-device-for-media-stream','--use-fake-ui-for-media-stream','--enable-unsafe-swiftshader']});
 try{
   const page=await browser.newPage({viewport:{width:1250,height:850}});
   await page.route('**/*',r=>new URL(r.request().url()).hostname==='127.0.0.1'?r.continue():r.abort());
   page.on('pageerror',e=>errors.push(e.message));
   const url='http://127.0.0.1:'+server.address().port+'/doska/index.html';
   async function start(){
     await page.goto(url);
     await page.waitForSelector('#board-send');
     await page.waitForTimeout(500);
     assert.equal(await page.evaluate(()=>typeof window.ZhuliBoardSource),'function');
   }
   async function gesture(){
     await page.keyboard.press('Shift+G');
     try{await page.waitForSelector('[data-testid="gesture-pause"]',{timeout:16000})}
     catch(e){console.log(requests,errors,(await page.locator('body').innerText()).slice(-850));throw e}
   }
   await start();assert.equal(requests.length,0);
   await gesture();assert.equal(new Set(requests).size,4);assert.equal(requests.length,4);
   console.log('PASS cold board: 0 gesture requests; first activation: 4');
   await start();await gesture();assert.equal(requests.length,4);
   console.log('PASS reload and activate with no additional requests');
   await page.evaluate(async()=>{
     const name='teachboard-studio';
     const db=await new Promise((resolve,reject)=>{const req=indexedDB.open(name);req.onsuccess=()=>resolve(req.result);req.onerror=reject});
     await new Promise((resolve,reject)=>{
       const tx=db.transaction('kv','readwrite'),store=tx.objectStore('kv');
       const key='teachboard:gesture:model',req=store.get(key);
       req.onsuccess=()=>store.put({...req.result,integrity:'old'},key);
       tx.oncomplete=resolve;tx.onerror=reject;
     });
     db.close();
   });
   await start();await gesture();assert.equal(requests.length,5);assert.ok(requests[4].includes('model-'));
   assert.deepEqual(errors,[]);console.log('PASS only changed model reloaded');
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1}).finally(()=>server.close());
