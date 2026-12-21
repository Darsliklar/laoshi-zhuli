'use strict';
(()=>{
 const tr=v=>v.split('|')[['uz','ru','en','zh'].indexOf(CI.lang)]||v.split('|')[0];
 const title=()=>tr('O‘quvchi kartasi|Карточка ученика|Student profile|学生资料');
 CI.cardTitle=title;
 CI.studentCard=async(gid,sid)=>{
   if(!CI.isAdmin()||!CI.user)return;
   const user=CI.user,e=CI.esc;
   let off=()=>{};
   const modal=CI.modal({title:title(),html:'…',onClose:()=>off()});
   const body=modal.el.querySelector('.m-body');
   const alive=()=>body.isConnected&&CI.user===user&&CI.isAdmin();
   if(CI.auth?.onAuthStateChanged)off=CI.auth.onAuthStateChanged(u=>{if(!u||u.uid!==user.uid)modal.close()});
   async function api(op,args={}){
     if(!alive()||CI.cfg?.emulator)throw Error();
     const r=await fetch('https://tpxxsijbrgmtjjynzkqs.supabase.co/functions/v1/tg-laoshi',{method:'POST',cache:'no-store',headers:{'Content-Type':'application/json'},body:JSON.stringify({action:'adminStudent',idToken:await user.getIdToken(),op,gid,sid,...args}),signal:AbortSignal.timeout(18000)});
     if(!r.ok)throw Error(String(r.status));
     const data=await r.json();if(!data.ok)throw Error();return data;
   }
   const date=v=>v?new Date(v).toLocaleString('uz-UZ',{timeZone:'Asia/Tashkent'}):'';
   const warn=tr('Ma’lumot yuklanmadi. Qayta oching.|Не удалось загрузить данные.|Could not load. Reopen the profile.|加载失败，请重试。');
   async function draw(){
     const x=await api('read');if(!alive())return;
     const a=x.application||{},phone=x.phone||a.phone,email=x.email||a.email,tg=x.username||x.tg||a.tg;
     const row=(label,val,href='',copy=false)=>{
       const value=val==null||val===''?'—':String(val);
       return '<div style="display:flex;align-items:center;gap:6px;flex-wrap:wrap;padding:7px 0;border-bottom:1px solid #8882"><span style="flex:1 1 130px;opacity:.75">'+tr(label)+'</span><b style="min-width:0;overflow-wrap:anywhere">'+(href?'<a href="'+e(href)+'" target="_blank" rel="noopener noreferrer">'+e(value)+'</a>':e(value))+'</b>'+(copy&&value!=='—'?'<button class="btn-ghost btn-xs" aria-label="'+tr('Nusxalash|Копировать|Copy|复制')+'" data-copy="'+e(value)+'">⧉</button>':'')+'</div>';
     };
     const part=(label,content)=>'<details style="margin-top:12px"><summary style="cursor:pointer;font-weight:bold;padding:8px 0">'+tr(label)+'</summary>'+content+'</details>';
     const tel='Telefon|Телефон|Phone|电话',mail='Email|Эл. почта|Email|邮箱',edit=tr('Kontaktlarni tahrirlash|Изменить контакты|Edit contacts|编辑联系方式');
     const c=x.counts,pm=x.payment||{};
     const statuses={paid:'To‘langan|Оплачено|Paid|已付',part:'Qisman|Частично|Partial|部分',none:'To‘lanmagan|Не оплачено|Unpaid|未付',free:'Bepul|Бесплатно|Free|免费'};
     body.innerHTML='<div style="padding:14px;border-radius:14px;background:#08755612;overflow-wrap:anywhere"><strong style="font-size:20px">'+e(x.name)+'</strong><br>'+e(x.group)+' · '+(x.frozen?tr('Muzlatilgan|Заморожен|Frozen|已冻结'):tr('Faol|Активен|Active|活跃'))+'</div>'+
       (x.partial||x.unmapped?'<p role="status">⚠ '+tr('Ayrim ma’lumotlar topilmadi yoki yuklanmadi.|Часть данных недоступна.|Some records are missing or unavailable.|部分资料不可用。')+'</p>':'')+
       (x.studentPhone?row('Talaba kiritgan raqam|Номер от ученика|Student-provided phone|学生填写的电话',x.studentPhone,'tel:'+x.studentPhone,true):'')+
       (x.phoneHistory?.length?part(tr('Raqamlar tarixi|История номеров|Phone history|号码历史')+' ('+x.phoneHistory.length+')',
         x.phoneHistory.map(h=>{
           const status=h.removed?tr('Profildan olingan|Убран из профиля|Removed from profile|已移除'):tr('Almashtirilgan|Заменён|Replaced|已更换');
           return row(status+' · '+e(new Date(h.changed_at).toLocaleString(CI.lang)),h.phone,'',true);
         }).join('')):'')+
       row(tel,phone,phone?'tel:'+String(phone).replace(/[^+0-9]/g,''):'',true)+row(mail,email,email?'mailto:'+encodeURIComponent(email).replace('%40','@'):'',true)+
       row('Telegram',tg?'@'+String(tg).replace(/^@/,''):'',/^@?\w{5,32}$/.test(tg||'')?'https://t.me/'+tg.replace(/^@/,''):'',true)+row('Telegram ID',x.chatId,'',true)+
       row('Telegram · Ism|Telegram · Имя|Telegram · Name|Telegram · 姓名',x.telegramName)+(x.username&&x.tg&&x.username!==x.tg?row('Telegram · Admin',x.tg):'')+row('Bot',x.chatId?tr('Ulangan|Подключён|Linked|已绑定'):x.link?.blocked?tr('Bloklangan|Заблокирован|Blocked|已屏蔽'):x.partial||x.unmapped?'—':tr('Ulanmagan|Не подключён|Not linked|未绑定'))+
       row('O‘quvchi kodi|Код ученика|Student code|学生代码',x.code,'',true)+
       part(edit,'<form autocomplete="off" style="display:grid;gap:9px">'+[[tel,'phone','tel'],[mail,'email','email'],['Telegram @','tg','text']].map(([l,k,type])=>'<label>'+tr(l)+'<input style="width:100%" type="'+type+'" name="'+k+'" value="'+e(x[k]||'')+'"></label>').join('')+'<button class="btn-brand">'+tr('Saqlash|Сохранить|Save|保存')+'</button><small role="status"></small></form>')+
       part('Profil|Профиль|Profile|档案',row('Laoshi|Преподаватель|Teacher|老师',x.teacher)+row('HSK',x.level)+row('Tug‘ilgan kun|День рождения|Birthday|生日',x.bday)+row('Qo‘shilgan|Добавлен|Added|加入日期',date(x.added||x.created))+row('Oxirgi faollik|Активность|Last seen|上次活动',date(x.seen))+row('Botga ulangan|Подключён|Linked on|绑定时间',date(x.link?.at))+row('Bot · Oxirgi aloqa|Бот · Последняя связь|Bot · Last contact|最后联系',date(x.link?.lastOk))+row('Eslatma|Напоминание|Reminder|提醒',x.link?.remind?x.link.time:'—')+row('Guruh ID|ID группы|Group ID|班级编号',x.gid)+row('Firebase ID',x.sid,'',true)+row('HSK Xotira ID',x.studentId,'',true))+
       part(x.month+' · '+tr('Davomat va to‘lov|Посещения и оплата|Attendance and payment|考勤与缴费'),row('Keldi|Был|Present|出席',c.p)+row('Kechikdi|Опоздал|Late|迟到',c.l)+row('Kelmadi|Отсутствовал|Absent|缺席',c.a)+row('Sababli|Уважительно|Excused|请假',c.e)+row('Baholar|Оценки|Grades|成绩',x.grades.map(v=>v.grade).join(', '))+row('To‘lov|Оплата|Payment|缴费',statuses[pm.status]?tr(statuses[pm.status]):pm.status)+row('Summa|Сумма|Amount|金额',pm.amount)+row('Sana|Дата|Date|日期',pm.date)+row('Izoh|Комментарий|Note|备注',pm.note))+
       part('HSK Xotira',row('Natijalar|Результаты|Results|成绩',x.total)+(x.results||[]).map(v=>row(date(v.created_at),v.kind+' · '+(v.score??'—'))).join(''))+
       (a.id?part('Ariza|Заявка|Application|申请',row('№',a.id)+row(tel,a.phone)+row(mail,a.email)+row('Telegram',a.tg)+row('Kurs|Курс|Course|课程',a.course)+row('Yosh|Возраст|Age|年龄',a.age)+row('Maqsad|Цель|Goal|目标',a.goal)+row('HSK',a.test_level)+row('Maqsadli daraja|Целевой уровень|Target|目标级别',a.target)+row('Til|Язык|Language|语言',a.lang)+row('Tajriba|Опыт|Experience|经历',a.studied)+row('Davomiylik|Длительность|Duration|时长',a.duration)+row('HSK · Sertifikat|Сертификат HSK|HSK certificate|HSK证书',a.hsk_cert)+row('Vaqt|Время|Time|时间',a.time_pref)+row('Kunlar|Дни|Days|日期',a.days)+row('Manba|Источник|Source|来源',a.source)+row('Sana|Дата|Date|日期',date(a.created_at))+row('Izoh|Комментарий|Note|备注',a.note)):'');
     for(const btn of body.querySelectorAll('[data-copy]'))btn.onclick=async()=>{try{await navigator.clipboard.writeText(btn.dataset.copy);btn.textContent='✓'}catch{btn.textContent='!'}};
     const form=body.querySelector('form');
     form.onsubmit=async ev=>{
       ev.preventDefault();form.querySelector('button').disabled=true;
       try{await api('save',{...Object.fromEntries(new FormData(form)),version:x.version});await draw();CI.toast(CI.t('c.saved'),'ok')}
       catch(err){form.querySelector('small').textContent=err.message==='400'?tr('Telefon, email va Telegram nomini tekshiring.|Проверьте контакты.|Check the contact fields.|请检查联系方式。'):warn;form.querySelector('button').disabled=false}
     };
   }
   try{await draw()}catch{if(alive())body.textContent=warn}
 };
})();
