// Admin-only per-group routing controls. Server validates each decision and the pending queue.
window.chatOptions=(root,code,refresh)=>{
 const e=CI.esc,txt=x=>x.split('|')[['uz','ru','en','zh'].indexOf(CI.lang)]||x.split('|')[0];
 const title=txt('Guruh boti|Бот группы|Group bot|班级机器人');
 const details=document.createElement('details');
 details.innerHTML='<summary style="cursor:pointer">'+title+'</summary><div></div><p role="status"></p>';
 root.append(details);
 const box=details.querySelector('div'),info=details.querySelector('p');
 let busy=false;
 async function run(op='read',args={}){
   if(busy)return;
   busy=true;box.inert=true;info.textContent='…';
   try{
     const x=await CI.sbRpc('t_zl_chat',{p_code:code,p_op:op,p_args:args});
     if(x.ok){await refresh();return}
     const p=x.prefs||{},m=x.pair||{};
     const check=(k,label,on)=>'<label><input type="checkbox" name="'+k+'" '+(on?'checked':'')+'> '+txt(label)+'</label>';
     const btn=(k,label)=>'<button type="button" data-op="'+k+'">'+txt(label)+'</button>';
     const before=e(x.title||'')+' ('+e(x.old)+')',after=e(m.title||'')+' ('+e(m.new_chat)+')';
     const pair=!x.old?'':!m.token?btn('begin','Ulanishni ko‘chirish|Перенос|Transfer chat|迁移群聊'):
       '<p>'+before+'</p>'+(m.new_chat?
        '<p>→ '+after+' · '+txt('Navbat|Очередь|Pending|待发送')+': '+x.pending+'</p>'+
        btn('move','Navbat bilan ko‘chirish|Перенести с очередью|Transfer with queue|连同队列迁移')+
        btn('archive','Ko‘chirish va navbatni arxivlash|Перенести и архивировать очередь|Transfer and archive queue|迁移并归档队列'):
        '<p>'+txt('Biriktirilgan laoshi yangi guruhga 15 daqiqa ichida yozsin|Преподаватель вводит в новой группе за 15 минут|Assigned teacher posts in new chat within 15 minutes|指定教师请于15分钟内在新群输入')+'</p><code style="word-break:break-all">/kochir '+e(m.token)+'</code><br>'+btn('read','Tekshirish|Проверить|Check|检查'))+btn('cancel','Bekor qilish|Отмена|Cancel|取消');
     box.innerHTML='<form style="display:grid;gap:8px;margin:12px 0"><label>'+txt('E’lon tili|Язык объявления|Post language|公告语言')+'<select name="lang">'+['uz','ru','en','zh'].map(l=>'<option value="'+l+'" '+(l===x.lang?'selected':'')+'>'+l.toUpperCase()+'</option>').join('')+'</select></label>'+
     check('quiet','Jim vaqt|Тихие часы|Quiet hours|静默时段',p.quiet)+'<div class="line">Asia/Tashkent <input required aria-label="Start" name="from" type="time" value="'+e((p.starts||'22:00').slice(0,5))+'"> → <input required aria-label="End" type="time" name="to" value="'+e((p.ends||'08:00').slice(0,5))+'"></div>'+
     check('reminders','Eslatma va boshqa navbat xabarlari|Напоминания и прочая очередь|Reminders and other queued posts|提醒及其他排队消息',p.reminders!==false)+
     check('homework','Vazifa havolalari|Ссылки на задания|Homework links|作业链接',p.homework!==false)+
     check('pin','E’lonni mahkamlashga ruxsat|Разрешить закрепление|Allow pinning|允许置顶',p.pin!==false)+
     '<small>'+txt('O‘chirilgan tur navbatda kutadi. Yoqilganda yuboriladi.|При включении очередь возобновится.|Held messages resume when enabled.|启用后将继续发送队列。')+'</small><button>'+txt('Saqlash|Сохранить|Save|保存')+'</button></form><div class="noticeActions">'+pair+'</div>'+
     (x.log||[]).map(v=>'<small>'+e(v.at.slice(0,10))+' · '+e(v.old)+' → '+e(v.title)+' · '+e(v.decision)+'</small>').join('<br>');
     box.querySelector('form').onsubmit=ev=>{
       ev.preventDefault();const f=new FormData(ev.target);
       const a={version:p.version||0,...Object.fromEntries(f)};
       for(const k of ['quiet','reminders','homework','pin'])a[k]=f.has(k);
       if(confirm(code+' · '+title+'?\n'+txt('Navbatdagi xabarlar ham ta’sirlanadi.|Настройки влияют на очередь.|This affects queued messages.|将影响待发送消息。')))run('save',a);
     };
     for(const b of box.querySelectorAll('[data-op]'))b.onclick=()=>{
       const k=b.dataset.op;
       if(k!=='read'&&!confirm(b.textContent+'?\n'+before+(m.new_chat?' → '+after+'\n'+x.pending:'')))return;
       run(k,{old:x.old,next:m.new_chat,token:m.token,revision:x.revision});
     };
     info.textContent=op==='save'?'✅':'';
   }catch{info.textContent=txt('Saqlanmadi. Qayta ochib tekshiring.|Проверьте заново.|Reopen and check.|请重新打开检查。')}
   finally{busy=false;box.inert=false}
 }
 details.ontoggle=()=>{if(details.open)run()};
};
