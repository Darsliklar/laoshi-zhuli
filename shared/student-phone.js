'use strict';
window.mountStudentPhone=(host,auth,lang)=>{
 if(!host)return;
 const tr=s=>s.split('|')[Math.max(0,['uz','ru','en','zh'].indexOf(lang))];
 const title=tr('Telefon (ixtiyoriy)|Телефон (необязательно)|Phone (optional)|手机号（选填）');
 host.innerHTML='<details style="padding:14px 0"><summary style="cursor:pointer;font-weight:600">🎁 '+title+'</summary><div aria-live="polite"></div></details>';
 const box=host.firstChild,area=box.lastChild;
 let busy=false;
 box.ontoggle=()=>{if(box.open)run('read')};
 async function run(op,version){
   if(busy)return;
   if(op==='remove'&&!confirm(tr('Raqam profildan olinsinmi? U admin tarixida qoladi.|Убрать номер из профиля? Он останется в истории администратора.|Remove from profile? The number stays in admin history.|从个人资料移除？管理员仍可查看历史号码。')))return;
   busy=true;
   const data={action:'studentPhone',...auth,op,version,historyNotice:1};
   if(op==='save'){
     data.phone=area.querySelector('input').value;
     data.consent=area.querySelector('[type=checkbox]').checked;
   }
   area.querySelectorAll('button').forEach(b=>b.disabled=true);
   const status=area.querySelector('output')||area;
   status.textContent='…';
   try{
     const res=await fetch('https://tpxxsijbrgmtjjynzkqs.supabase.co/functions/v1/tg-laoshi',{method:'POST',cache:'no-store',credentials:'omit',headers:{'Content-Type':'application/json'},body:JSON.stringify(data)});
     if(res.status===400){
       status.textContent=tr('Raqamni tekshiring|Проверьте номер|Check your number|请检查号码');
       return;
     }
     const x=await res.json();
     if(!res.ok||!x.ok)throw Error();
     const bonus=x.rewarded?tr('Sovg‘a berilgan. HSK Xotira → Sovg‘alar|Подарок выдан. HSK Xotira → Подарки|Gift issued. HSK Xotira → Gifts|奖励已发放。HSK Xotira → 礼物'):
       tr('Birinchi saqlashda Doggy uchun 50 ta suyak|При первом сохранении 50 косточек для Doggy|Get 50 Doggy bones on first save|首次保存可获得50根 Doggy 骨头');
     const last=String(x.last||'').replace(/\D/g,'');
     area.innerHTML='<p>🎁 '+bonus+'</p>'+(last?'<p>✓ ••• '+last+'</p>':'')+
       '<form style="display:grid;gap:10px"><input type="tel" autocomplete="tel" aria-label="'+title+'" placeholder="+998 90 123 45 67" maxlength="28" required style="width:100%;box-sizing:border-box;font-size:16px;padding:10px">'+
       '<p>'+tr('Raqamni almashtirsangiz yoki profildan olib tashlasangiz ham, oldingi raqamlar faqat admin ko‘radigan tarixda saqlanadi.|После замены или удаления из профиля старые номера остаются в истории, доступной только администратору.|After editing or removing a number from your profile, previous numbers remain in admin-only history.|更改或移除号码后，旧号码仍保存在仅管理员可见的历史记录中。')+'</p>'+
       '<label><input type="checkbox" required style="width:auto"> '+tr('Institut admini men bilan bog‘lanishi uchun raqamimni ulashishga roziman.|Согласен предоставить номер администратору института для связи со мной.|I agree to share my number with the institute admin to contact me.|我同意向学院管理员提供号码以便联系我。')+'</label>'+
       '<div style="display:flex;flex-wrap:wrap;gap:8px"><button class="btn">'+tr('Saqlash|Сохранить|Save|保存')+'</button>'+
       (last?'<button class="btn btn-ghost" type="button" data-remove>'+tr('Profildan olish|Убрать из профиля|Remove from profile|从资料移除')+'</button>':'')+
       '<button class="btn btn-ghost" type="button" data-close>'+tr('Yopish|Закрыть|Close|关闭')+'</button></div><output></output></form>';
     area.querySelector('form').onsubmit=e=>{e.preventDefault();run('save',x.version)};
     area.querySelector('[data-close]').onclick=()=>box.open=false;
     if(last)area.querySelector('[data-remove]').onclick=()=>run('remove',x.version);
   }catch{
     area.innerHTML='<button class="btn">'+tr('Qayta yuklash|Обновить|Reload|重新加载')+'</button>';
     area.firstChild.onclick=()=>run('read');
   }finally{
     busy=false;
     area.querySelectorAll('button').forEach(b=>b.disabled=false);
   }
 }
};
