'use strict';
(()=>{
 const btn=document.createElement('button');
 btn.className='lz-fab';btn.id='board-send';btn.textContent='↗ Bugungi vazifa';
 btn.style.cssText='bottom:calc(196px + env(safe-area-inset-bottom,0px));background:#1766a3';
 const d=document.createElement('dialog');
 d.id='board-homework';
 const style=document.createElement('style');
 style.textContent=`
 #board-homework{box-sizing:border-box;position:fixed;inset:0;margin:auto;width:min(430px,94vw);max-height:92dvh;overflow:auto;border:0;border-radius:18px;background:#fbfaf5;color:#153932;padding:20px;font:15px/1.45 system-ui;box-shadow:0 10px 50px #1224}
 #board-homework::backdrop{background:#08222799}
 #board-homework *{box-sizing:border-box;font:inherit;color:inherit;overflow-wrap:anywhere}
 #board-homework label{display:block;margin:12px 0;font-weight:600}
 #board-homework input,#board-homework textarea,#board-homework select{display:block;margin-top:5px;padding:9px;background:white;border:1px solid #bdcfc5;width:100%;border-radius:9px;font-size:16px;font-weight:400}
 #board-homework button{cursor:pointer;padding:10px 13px;border-radius:10px;border:0;background:#e2eee8;font-weight:600;min-height:42px}
 #board-homework button:disabled{opacity:.5}
 #board-homework strong{font-size:19px;font-weight:700}
 #board-homework .primary{background:#006c50;color:white}
 #board-homework footer{display:flex;justify-content:space-between;gap:10px;margin-top:14px}
 #board-homework small{display:block;color:#51665d;font-size:13px;margin:6px 0}
 #board-homework output{white-space:pre-line;display:block;margin:10px 0;color:#8a3c20}
 #board-homework [hidden]{display:none!important}
 #board-homework .summary{white-space:pre-line;background:#e8f2eb;padding:12px;border-radius:12px;margin:12px 0}
 `;
 document.head.append(style);document.body.append(btn,d);
 const q=s=>d.querySelector(s);
 const max=15*1024*1024;
 const allowed=/\.(pdf|pptx?|docx?|xlsx?|png|jpe?g|webp|mp3|mp4)$/i;
 const errors={
   source:'Fayl oching yoki qurilmadan tanlang.',changed:'Fayl, guruh yoki tasdiqlash vaqti o‘zgardi. Qayta tekshiring.',
   size:'15 MB dan katta. Kamroq sahifa tanlang.',range:'Sahifalarni tekshiring. Masalan, 1-7 yoki 1,3-5.',
   invalid:'Fayl turi yoki hajmini tekshiring.',unlinked:'Bitta Telegram guruhi ulanishi kerak.',
   denied:'Bu guruhga yuborish huquqi yo‘q.',paused:'Yuborish vaqtincha yopiq.',
   duplicate:'Takroriy yuborish bloklandi. Bir xil fayl uchun 10 daqiqa kuting.',
   login:'Laoshi kabinetiga kiring va qayta tekshiring.',failed:'Bot faylni yetkaza olmadi. Guruhdagi ruxsatlarni tekshiring.',
   unknown:'Yetkazilishi tasdiqlanmadi. Qayta yuborishdan oldin guruhni tekshiring.'
 };
 let auth;
 async function session(){
   try{
     if(parent!==window&&parent.location.origin===location.origin&&parent.Telegram?.WebApp?.initData)
       return {initData:parent.Telegram.WebApp.initData};
   }catch{}
   if(!auth){
     for(const src of ['../config.js','../shared/vendor/firebase-app-compat.js','../shared/vendor/firebase-auth-compat.js']){
       if(src.includes('config')?window.CI_CONFIG:src.includes('firebase-app')?window.firebase:window.firebase?.auth)continue;
       await new Promise((resolve,reject)=>{const s=document.createElement('script');s.src=src;s.onload=resolve;s.onerror=reject;document.head.append(s)});
     }
     if(!firebase.apps.length)firebase.initializeApp(CI_CONFIG.firebase);
     auth=firebase.auth();
   }
   const user=await new Promise((resolve,reject)=>{const off=auth.onAuthStateChanged(u=>{off();resolve(u)},reject)});
   if(!user)throw Error('login');
   return {idToken:await user.getIdToken()};
 }
 async function api(op,fields={},file){
   const meta=JSON.stringify({action:'boardFile',op,...fields,...await session()});
   const init={method:'POST',cache:'no-store',credentials:'omit'};
   if(file){
     init.body=new FormData();init.body.set('meta',meta);init.body.set('document',file,fields.name);
   }else{init.body=meta;init.headers={'Content-Type':'application/json'}}
   const r=await fetch('https://tpxxsijbrgmtjjynzkqs.supabase.co/functions/v1/tg-laoshi',init);
   const x=await r.json();
   if(!r.ok||!x.ok)throw Error(x.reason||(r.status===401?'login':'failed'));
   return x;
 }
 function parsePages(s,n){
   const set=new Set();
   for(const part of s.split(',')){
     const m=part.trim().match(/^(\d+)(?:\s*[-–]\s*(\d+))?$/);
     if(!m)throw Error('range');
     const a=Number(m[1]),b=Number(m[2]||m[1]);
     if(!a||a>b||b>n)throw Error('range');
     for(let i=a;i<=b;i++)set.add(i-1);
   }
   return [...set].sort((a,b)=>a-b);
 }
 let busy=false,draft=null,download='';
 function release(){
   if(download)URL.revokeObjectURL(download);
   download='';draft=null;
 }
 d.oncancel=e=>{if(busy)e.preventDefault()};
 d.onclose=()=>{release();d.replaceChildren()};
 d.addEventListener('keydown',e=>e.stopPropagation());
 btn.onclick=async()=>{
   if(busy||d.open)return;
   const src=window.ZhuliBoardSource?.();
   d.innerHTML=`<strong>↗ Bugungi vazifa</strong>
   <section><label>Telegram guruhi<select id="group"><option value="">Guruhni tanlang</option></select></label>
   <label>Manba<select id="mode"></select></label>
   <small id="name"></small>
   <label id="pick" hidden>Fayl tanlang<input type="file" accept=".pdf,.ppt,.pptx,.doc,.docx,.xls,.xlsx,.png,.jpg,.jpeg,.webp,.mp3,.mp4"></label>
   <label id="range" hidden>Sahifalar · 1-7 yoki 1,3-5<input maxlength="100" placeholder="1-7"></label>
   <small id="hint"></small>
   <label>Guruhga izoh<textarea rows="2" maxlength="580">📚 Bugungi vazifa</textarea></label></section>
   <div class="summary" hidden></div><output role="status"></output>
   <a href="../kabinet/#login" target="_blank" rel="noopener" hidden>Laoshi kabinetiga kirish ↗</a>
   <footer><button id="back">Yopish</button><button class="primary" disabled>Tekshirish</button></footer>`;
   if(window.frameElement&&parent.innerWidth<innerWidth){
     d.style.width=Math.min(430,parent.innerWidth-24)+'px';d.style.marginLeft='12px';
     window.frameElement.parentElement.scrollLeft=0;
   }
   d.showModal();
   const mode=q('#mode'),group=q('#group'),input=q('[type=file]'),pages=q('#range input'),go=q('.primary'),back=q('#back'),out=q('output');
   if(src&&allowed.test(src.name))mode.add(new Option('Asl fayl to‘liq','original'));
   if(src?.count){
     mode.add(new Option('Yozuvlar bilan PDF · barcha sahifalar','all'));
     mode.add(new Option('Yozuvlar bilan PDF · tanlangan sahifalar','pages'));
     pages.value=String(src.page);
   }
   mode.add(new Option('Qurilmadan boshqa fayl','pick'));
   mode.onchange=()=>{
     q('#pick').hidden=mode.value!=='pick';q('#range').hidden=mode.value!=='pages';
     q('#name').textContent=mode.value==='pick'?'PDF, PPT, PPTX, Word, Excel, rasm, MP3, MP4':src.name+(src.count?' · '+src.count+' sahifa':'');
     q('#hint').textContent=(['pages','all'].includes(mode.value)?'Doskada ko‘ringan sahifalar yozuvlar bilan PDFga aylanadi. ':'Asl fayl barcha sahifa va ichki izohlari bilan yuboriladi. ')+'15 MB gacha.';
   };
   mode.onchange();
   const stage=()=>{
     q('section').hidden=!!draft;q('.summary').hidden=!draft;
     back.textContent=draft?'Tahrirlash':'Yopish';go.textContent=draft?'1 ta guruhga yuborish':'Tekshirish';
   };
   back.onclick=()=>{if(!draft)return d.close();release();out.textContent='';stage()};
   const lock=v=>{busy=v;d.querySelectorAll('input,select,textarea,button').forEach(el=>el.disabled=v)};
   const error=(e,fallback)=>{out.textContent=errors[e.message]||fallback;q('a[href*=kabinet]').hidden=e.message!=='login'};
   go.onclick=async()=>{
     if(busy)return;
     const sending=!!draft;lock(true);
     try{
       if(sending){
         out.textContent='Yuborilmoqda…';
         await api('fileSend',{...draft.meta,confirm:true},draft.file);
         out.textContent='✓ Guruhga yuborildi';draft=null;go.hidden=true;back.textContent='Yopish';return;
       }
       if(!group.value)throw Error('group');
       let caption=q('textarea').value.trim()||'📚 Bugungi vazifa',name,file;
       out.textContent='Fayl tayyorlanmoqda…';
       if(mode.value==='pick'){file=input.files[0];name=file?.name}
       else if(mode.value==='original'){file=await src.original();name=src.name}
       else{
         const range=mode.value==='all'?'1-'+src.count:pages.value.trim();
         const indices=parsePages(range,src.count);
         file=await src.pages(indices,i=>out.textContent=i+'-sahifa tayyorlanmoqda…');
         name=src.name.replace(/\.[^.]+$/,'').slice(0,60)+'-vazifa.pdf';
         caption+='\n📄 Sahifalar · '+range;
       }
       if(!file?.size)throw Error('source');
       if(file.size>max)throw Error('size');
       if(!allowed.test(name))throw Error('invalid');
       const digest=Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',await file.arrayBuffer()))).map(x=>x.toString(16).padStart(2,'0')).join('');
       const meta={code:group.value,caption,name,size:file.size,digest};
       const {target,expires,token}=await api('fileReview',meta);
       draft={file,meta:{...meta,expires,token}};
       q('.summary').textContent=group.selectedOptions[0].text+' → '+target+'\n\n'+caption+'\n\n'+name+' · '+Math.ceil(file.size/1024)+' KB';
       download=URL.createObjectURL(file);
       const a=document.createElement('a');a.href=download;a.download=name;a.textContent='Faylni yuklab tekshirish ↓';
       q('.summary').append(document.createElement('br'),a);
       out.textContent='';stage();
     }catch(e){
       if(sending){release();stage()}
       error(e,sending?errors.unknown:e.message==='group'?'Guruhni tanlang.':'Faylni tayyorlab bo‘lmadi. Ulanishni tekshiring.');
     }finally{lock(false)}
   };
   out.textContent='Guruhlar yuklanmoqda…';
   try{
     const x=await api('list');
     x.groups.forEach(g=>group.add(new Option(g.name+' · '+g.code,g.code)));
     go.disabled=!x.groups.length;out.textContent=go.disabled?'Guruh topilmadi.':'';
   }catch(e){if(d.contains(out))error(e,'Guruhlar yuklanmadi. Qayta oching.')}
 };
})();
