'use strict';
window.mountGroupPost=function(host){
 const esc=CI.esc,langs=['uz','ru','en','zh'];
 const tr=s=>s.split('|')[langs.indexOf(CI.lang)]||s.split('|')[0];
 const title=tr('Telegram guruhiga e’lon|Объявление в группу|Telegram group notice|群公告');
 host.innerHTML='<details><summary style="cursor:pointer"><b>📢 '+title+'</b></summary><div></div></details>';
 const details=host.firstChild,box=details.querySelector('div');
 const q=s=>box.querySelector(s);
 const messages={
   denied:'Ruxsat yo‘q|Нет доступа|No access|没有权限',
   invalid:'Matn, tugma va HTTPS havolasini tekshiring|Проверьте текст, кнопку и HTTPS-ссылку|Check text, button and HTTPS link|请检查内容、按钮和链接',
   language:'Guruh tilida matn kiriting|Введите текст на языке группы|Enter text in the group language|请填写班级语言版本',
   paused:'Pauza yoki jim vaqt|Пауза или тихие часы|Paused or quiet hours|已暂停或处于静默时段',
   private:'Avval botga shaxsiy hisobingizni ulang|Сначала подключите бота|Link your Telegram account first|请先绑定机器人',
   duplicate:'Takroriy yoki juda tez urinish bloklandi|Повтор заблокирован|Duplicate or rapid action blocked|已阻止重复操作',
   unlinked:'Yagona guruh chati ulanmagan|Нет однозначной привязки|No unique group chat linked|未绑定唯一群聊',
   changed:'Ma’lumot o‘zgardi. Qayta oching|Данные изменились. Обновите|Data changed. Reload|数据已变更，请刷新',
   failed:'Telegram amalni bajarmadi|Telegram отклонил запрос|Telegram rejected the request|Telegram 操作失败',
   unknown:'Holat noma’lum. Takrorlashdan oldin chatni tekshiring|Статус неизвестен. Проверьте чат|Unknown status. Check the chat first|状态未知，请先查看群聊'
 };
 async function api(data){
   if(CI.cfg?.emulator)throw Error('denied');
   const r=await fetch('https://tpxxsijbrgmtjjynzkqs.supabase.co/functions/v1/tg-laoshi',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({...data,action:'groupPost',idToken:await CI.user.getIdToken()}),signal:AbortSignal.timeout(25000)});
   const result=await r.json();if(!result.ok)throw Error(result.reason||'unknown');return result;
 }
 let busy=false,loaded=false,edit=null,groups=[],rows=[];
 async function run(fn){
   if(busy)return;
   busy=true;box.inert=true;
   const info=host.lastElementChild;info.textContent='…';
   try{info.textContent=await fn()||''}catch(err){info.textContent=tr(messages[err.message]||messages.unknown)}
   finally{busy=false;box.inert=false}
 }
 host.insertAdjacentHTML('beforeend','<p role="status" aria-live="polite"></p>');
 const stamp=ms=>new Date(ms).toLocaleString('uz-UZ',{timeZone:'Asia/Tashkent'});
 function clear(){
   edit=null;q('form').reset();q('#gpPhoto').disabled=false;
   q('#gpSend').textContent=tr('Ko‘rib chiqish va yuborish|Проверить и отправить|Review and send|预览并发送');
   q('#gpCancel').hidden=true;q('#gpVersions').textContent='';
 }
 function drawRows(){
   q('#gpRows').innerHTML=rows.map((x,i)=>'<article><small>'+esc(x.target)+' · '+stamp(x.at)+' · '+x.lang.toUpperCase()+' · v'+x.version+'</small><p style="white-space:pre-wrap;overflow-wrap:anywhere">'+esc(x.variants[x.lang].text)+'</p><div class="noticeActions"><button data-edit="'+i+'">'+tr('Tahrirlash|Изменить|Edit|编辑')+'</button><button data-history="'+i+'">'+tr('Tarix|История|History|历史')+'</button></div></article>').join('');
 }
 async function refresh(){
   const r=await api({op:'history',code:q('select').value});rows=r.rows;drawRows();
   q('#gpTarget').textContent=r.linked?r.target:tr(messages.unlinked);
 }
 details.ontoggle=()=>{if(details.open&&!loaded)run(async()=>{
   groups=(await api({op:'list'})).groups;
   if(!groups.length)return tr('Faol guruh yo‘q|Нет активных групп|No active groups|没有可用班级');
   box.innerHTML='<label>'+tr('Guruh|Группа|Group|班级')+'<select>'+groups.map(g=>'<option value="'+esc(g.code)+'">'+esc(g.name)+' · '+esc(g.lang.toUpperCase())+'</option>').join('')+'</select></label><p id="gpTarget"></p><button id="gpCheck">'+tr('Botni tekshirish|Проверить бота|Check bot|检查机器人')+'</button>'+
   '<form style="display:grid;gap:10px;margin:14px 0">'+langs.map(l=>'<details data-lang="'+l+'"><summary style="cursor:pointer"><b>'+l.toUpperCase()+'</b></summary><textarea aria-label="'+l+'" rows="4" maxlength="900" style="width:100%"></textarea><input maxlength="48" placeholder="'+tr('Tugma matni|Текст кнопки|Button label|按钮文字')+'"><button type="button" data-sample="'+l+'">👤 '+tr('Faqat menga namuna|Образец только мне|Preview in my chat|仅发给我预览')+'</button></details>').join('')+
   '<label>'+tr('Tugma havolasi|Ссылка кнопки|Button URL|按钮链接')+'<input id="gpUrl" type="url" placeholder="https://" maxlength="500"></label><label>'+tr('Rasm havolasi|Ссылка на фото|Photo URL|图片链接')+'<input id="gpPhoto" type="url" placeholder="https://" maxlength="500"></label>'+
   '<label><input type="checkbox" id="gpPin"> '+tr('📌 Muhim xabarni mahkamlash|📌 Закрепить|📌 Pin message|📌 置顶')+'</label><div class="noticeActions"><button class="btn-brand" id="gpSend"></button><button type="button" id="gpCancel">'+tr('Bekor qilish|Отмена|Cancel|取消')+'</button></div></form><div id="gpVersions"></div><div id="gpRows"></div>';
   const selected=()=>groups[q('select').selectedIndex];
   const fields=l=>q('[data-lang="'+l+'"]');
   function change(){clear();for(const l of langs)fields(l).open=l===selected().lang;rows=[];drawRows();q('#gpTarget').textContent='';return refresh()}
   q('select').onchange=()=>run(change);
   q('#gpCancel').onclick=clear;
   const draft=lang=>{
     const variants={};
     for(const l of langs){
       const text=fields(l).querySelector('textarea').value.trim(),label=fields(l).querySelector('input').value.trim();
       if(text||label)variants[l]={text,label};
     }
     return {variants,lang,code:selected().code,url:q('#gpUrl').value.trim(),photo:q('#gpPhoto').value.trim(),pin:q('#gpPin').checked,id:edit?.id,version:edit?.version};
   };
   box.onclick=ev=>{
     const btn=ev.target.closest('button');if(!btn)return;
     const {sample,history,edit:index}=btn.dataset;
     if(btn.id==='gpCheck')run(async()=>{
       const r=await api({op:'diagnose',code:selected().code});
       return '🤖 '+r.status+' · 📌 '+(r.pin?'✅':'❌')+' · Laoshi · '+(r.teacher==='unknown'?tr('Noma’lum|Неизвестно|Unknown|未知'):r.teacher);
     });
     if(sample)run(async()=>{await api({...draft(sample),op:'sample'});return tr('Namuna faqat sizga yuborildi|Образец отправлен вам|Sent only to you|仅发送给您')});
     if(history)run(async()=>{
       const r=await api({op:'versions',code:selected().code,id:rows[history].id});
       q('#gpVersions').innerText=r.rows.map(x=>'v'+x.version+' · '+stamp(x.at)+'\n'+x.text).join('\n\n');
       q('#gpVersions').scrollIntoView({block:'center'});
     });
     if(index){
       clear();edit=rows[index];
       for(const l of langs){
         const v=edit.variants[l];fields(l).open=!!v;
         fields(l).querySelector('textarea').value=v?.text||'';fields(l).querySelector('input').value=v?.label||'';
       }
       q('#gpUrl').value=edit.url;q('#gpPhoto').value=edit.photo;q('#gpPhoto').disabled=true;
       q('#gpSend').textContent=tr('Tahrirni tasdiqlash|Подтвердить правку|Confirm edit|确认编辑');q('#gpCancel').hidden=false;
       q('form').scrollIntoView({block:'start'});
     }
   };
   q('form').onsubmit=ev=>{ev.preventDefault();run(async()=>{
     const d=draft(selected().lang),v=await api({...d,op:'review'});
     if(!confirm([q('#gpSend').textContent+'? · 1',v.target+' · '+v.lang.toUpperCase(),v.text,v.photo,v.label,v.url,v.pin?'📌':''].filter(Boolean).join('\n\n')))return;
     const r=await api({...d,op:'publish',confirm:true,token:v.token,expires:v.expires});
     const status=edit?tr('Tahrirlandi|Изменено|Edited|已修改'):tr('Yuborildi|Отправлено|Sent|已发送');
     clear();await refresh();
     return status+(d.pin&&!r.pinned?tr(' · Mahkamlanmadi. Bot huquqini tekshiring| · Не закреплено, проверьте права| · Not pinned, check bot rights| · 未置顶，请检查权限'):'');
   })};
   await change();loaded=true;
 })};
};
