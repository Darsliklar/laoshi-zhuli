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
   time:'Vaqt kamida 1 daqiqadan keyin va 60 kun ichida bo‘lsin|Время: не раньше чем через минуту и в пределах 60 дней|Time must be at least 1 minute ahead and within 60 days|时间须至少在1分钟后且60天内',
   limit:'Bu guruhda 20 ta rejalashtirilgan e’lon bor|В группе уже 20 запланированных|This group already has 20 scheduled|该班已有20条定时公告',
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
   edit=null;q('form').reset();q('#gpPhoto').disabled=false;q('#gpWhenBox').hidden=false;
   q('#gpSend').textContent=tr('Ko‘rib chiqish va yuborish|Проверить и отправить|Review and send|预览并发送');
   q('#gpCancel').hidden=true;q('#gpVersions').textContent='';
 }
 function drawRows(){
   q('#gpRows').innerHTML=rows.map((x,i)=>'<article><small>'+esc(x.target)+' · '+stamp(x.at)+' · '+x.lang.toUpperCase()+' · v'+x.version+'</small><p style="white-space:pre-wrap;overflow-wrap:anywhere">'+esc(x.variants[x.lang].text)+'</p><div class="noticeActions"><button data-edit="'+i+'">'+tr('Tahrirlash|Изменить|Edit|编辑')+'</button><button data-history="'+i+'">'+tr('Tarix|История|History|历史')+'</button></div></article>').join('');
 }
 const stLabel={pending:'⏰ '+tr('Kutilmoqda|Ожидает|Pending|等待中'),sending:'📤 '+tr('Yuborilmoqda|Отправляется|Sending|发送中'),sent:'✅ '+tr('Yuborildi|Отправлено|Sent|已发送'),failed:'❌ '+tr('Yuborilmadi|Не отправлено|Failed|失败'),cancelled:'🚫 '+tr('Bekor qilingan|Отменено|Cancelled|已取消')};
 let sched=[];
 function drawSched(){
   const box2=q('#gpSched');if(!box2)return;
   box2.innerHTML=sched.length?'<h3 style="font-size:15px;margin:14px 0 6px">⏰ '+tr('Rejalashtirilgan e’lonlar|Запланированные|Scheduled|定时公告')+' · '+sched.filter(x=>x.status==='pending').length+'</h3>'+sched.map((x,i)=>'<article style="'+(x.status==='pending'?'':'opacity:.7')+'"><small>'+stLabel[x.status]+' · <b>'+stamp(Date.parse(x.status==='sent'&&x.sent_at?x.sent_at:x.run_at))+'</b> · '+esc(x.target||'')+' · '+x.lang.toUpperCase()+(x.photo?' · 🖼':'')+(x.pin?' · 📌':'')+(x.reason&&x.status!=='sent'?' · '+esc(tr(messages[x.reason]||x.reason)):'')+(x.reason==='not_pinned'?' · 📌❌':'')+'</small><p style="white-space:pre-wrap;overflow-wrap:anywhere;margin:4px 0">'+esc(x.text)+'</p>'+(x.status==='pending'?'<div class="noticeActions"><input type="datetime-local" data-st="'+i+'" value="'+localVal(Date.parse(x.run_at))+'"><button data-smove="'+i+'">💾 '+tr('Vaqtni saqlash|Сохранить время|Save time|保存时间')+'</button><button data-snow="'+i+'">⚡ '+tr('Hozir yuborish|Отправить сейчас|Send now|立即发送')+'</button><button data-scancel="'+i+'">🚫 '+tr('Bekor qilish|Отменить|Cancel|取消')+'</button></div>':'')+'</article>').join(''):'';
 }
 const localVal=ms=>{const d=new Date(ms-new Date(ms).getTimezoneOffset()*60000);return d.toISOString().slice(0,16)};
 async function refresh(){
   const [r,sc]=await Promise.all([api({op:'history',code:q('select').value}),api({op:'scheduled',code:q('select').value}).catch(()=>({rows:[]}))]);
   rows=r.rows;drawRows();sched=sc.rows||[];drawSched();
   q('#gpTarget').textContent=r.linked?r.target:tr(messages.unlinked);
 }
 details.ontoggle=()=>{if(details.open&&!loaded)run(async()=>{
   groups=(await api({op:'list'})).groups;
   if(!groups.length)return tr('Faol guruh yo‘q|Нет активных групп|No active groups|没有可用班级');
   box.innerHTML='<label>'+tr('Guruh|Группа|Group|班级')+'<select>'+groups.map(g=>'<option value="'+esc(g.code)+'">'+esc(g.name)+' · '+esc(g.lang.toUpperCase())+'</option>').join('')+'</select></label><p id="gpTarget"></p><button id="gpCheck">'+tr('Botni tekshirish|Проверить бота|Check bot|检查机器人')+'</button>'+
   '<form style="display:grid;gap:10px;margin:14px 0">'+langs.map(l=>'<details data-lang="'+l+'"><summary style="cursor:pointer"><b>'+l.toUpperCase()+'</b></summary><textarea aria-label="'+l+'" rows="4" maxlength="900" style="width:100%"></textarea><input maxlength="48" placeholder="'+tr('Tugma matni|Текст кнопки|Button label|按钮文字')+'"><button type="button" data-sample="'+l+'">👤 '+tr('Faqat menga namuna|Образец только мне|Preview in my chat|仅发给我预览')+'</button></details>').join('')+
   '<label>'+tr('Tugma havolasi|Ссылка кнопки|Button URL|按钮链接')+'<input id="gpUrl" type="url" placeholder="https://" maxlength="500"></label><label>'+tr('Rasm havolasi|Ссылка на фото|Photo URL|图片链接')+'<input id="gpPhoto" type="url" placeholder="https://" maxlength="500"></label>'+
   '<label><input type="checkbox" id="gpPin"> '+tr('📌 Muhim xabarni mahkamlash|📌 Закрепить|📌 Pin message|📌 置顶')+'</label><label id="gpWhenBox">⏰ '+tr('Yuborish vaqti (bo‘sh qoldirsangiz — hozir)|Время отправки (пусто — сейчас)|Send time (empty = now)|发送时间（留空即立即发送）')+'<input type="datetime-local" id="gpWhen"></label><div class="noticeActions"><button class="btn-brand" id="gpSend"></button><button type="button" id="gpCancel">'+tr('Bekor qilish|Отмена|Cancel|取消')+'</button></div></form><div id="gpSched"></div><div id="gpVersions"></div><div id="gpRows"></div>';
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
     const {sample,history,edit:index,smove,snow,scancel}=btn.dataset;
     const sx=sched[smove??snow??scancel];
     if(sx&&smove!=null)run(async()=>{
       const v=q('[data-st="'+smove+'"]').value,at=v?new Date(v).getTime():NaN;
       if(!at)throw Error('time');
       await api({op:'reschedule',code:selected().code,sid:sx.id,at});await refresh();return '💾 '+stamp(at);
     });
     if(sx&&snow!=null)run(async()=>{
       if(!confirm(tr('Hozir guruhga yuborilsinmi?|Отправить в группу сейчас?|Send to the group now?|现在发送到群里吗？')+'\n\n'+sx.text))return;
       await api({op:'sendnow',code:selected().code,sid:sx.id});setTimeout(()=>run(refresh),40000);return '⚡ '+tr('Navbatga qo‘yildi, 1 daqiqa ichida ketadi|Поставлено в очередь, уйдёт в течение минуты|Queued, goes out within a minute|已排队，一分钟内发送');
     });
     if(sx&&scancel!=null)run(async()=>{
       if(!confirm(tr('Rejalashtirilgan e’lon bekor qilinsinmi?|Отменить запланированное объявление?|Cancel this scheduled notice?|取消这条定时公告吗？')+'\n\n'+sx.text))return;
       await api({op:'unschedule',code:selected().code,sid:sx.id});await refresh();return '🚫 '+tr('Bekor qilindi|Отменено|Cancelled|已取消');
     });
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
       q('#gpUrl').value=edit.url;q('#gpPhoto').value=edit.photo;q('#gpPhoto').disabled=true;q('#gpWhenBox').hidden=true;q('#gpWhen').value='';
       q('#gpSend').textContent=tr('Tahrirni tasdiqlash|Подтвердить правку|Confirm edit|确认编辑');q('#gpCancel').hidden=false;
       q('form').scrollIntoView({block:'start'});
     }
   };
   q('form').onsubmit=ev=>{ev.preventDefault();run(async()=>{
     const d=draft(selected().lang),w=!edit&&q('#gpWhen').value,at=w?new Date(w).getTime():0;
     if(w&&!(at>Date.now()+60000))throw Error('time');
     const v=await api({...d,op:'review'});
     if(!confirm([(at?'⏰ '+stamp(at):q('#gpSend').textContent+'? · 1'),v.target+' · '+v.lang.toUpperCase(),v.text,v.photo,v.label,v.url,v.pin?'📌':''].filter(Boolean).join('\n\n')))return;
     if(at){
       await api({...d,op:'schedule',at,confirm:true,token:v.token,expires:v.expires});
       clear();await refresh();
       return '⏰ '+tr('Rejalashtirildi|Запланировано|Scheduled|已定时')+' · '+stamp(at);
     }
     const r=await api({...d,op:'publish',confirm:true,token:v.token,expires:v.expires});
     const status=edit?tr('Tahrirlandi|Изменено|Edited|已修改'):tr('Yuborildi|Отправлено|Sent|已发送');
     clear();await refresh();
     return status+(d.pin&&!r.pinned?tr(' · Mahkamlanmadi. Bot huquqini tekshiring| · Не закреплено, проверьте права| · Not pinned, check bot rights| · 未置顶，请检查权限'):'');
   })};
   await change();loaded=true;
 })};
};
