'use strict';
(()=>{
const D={
refresh:'Yangilash|Обновить|Refresh|刷新',online:'Bot ishlayapti|Бот работает|Bot online|机器人在线',unknown:'Ulanish tasdiqlanmadi|Нет подтверждения связи|Connection unconfirmed|未确认连接',
selfTest:'Faqat o‘zimga sinov|Тест только себе|Test only to me|仅发给我测试',testOk:'Shaxsiy chatga yuborildi|Отправлено в личный чат|Sent to your private chat|已发到私聊',noChat:'Shaxsiy Telegram hisobingizni ulang|Подключите личный Telegram|Link your Telegram account|请绑定个人账号',
running:'Yuborish faol|Отправка активна|Sending enabled|发送已开启',queue:'Telegram xabarlar navbati|Очередь Telegram|Telegram queue|消息队列',todaySent:'Bugun yuborilgan|Отправлено сегодня|Sent today|今日已发',waiting:'Kutilmoqda|Ожидают|Waiting|等待中',sending:'Yuborilmoqda|Отправляются|Sending|发送中',failed:'Yetkazilmagan|Не доставлены|Undelivered|未送达',planned:'Rejalashtirilgan vazifa xabarlari|Плановые задания|Scheduled task messages|定时作业消息',
quiet:'Tungi jim rejim|Тихие часы|Quiet hours|夜间静音',fromHour:'Boshlanishi|Начало|From|开始',toHour:'Tugashi|Конец|Until|结束',hoursError:'Ikki xil vaqt tanlang|Укажите разное время|Choose different times|请选择不同时间',
nightHint:'Navbatdagi xabarlar kutadi. Bot buyruqlari va shaxsiy sinov ishlaydi.|Очередь ждёт. Команды и личный тест доступны.|Queued messages wait. Commands and self-tests remain available.|队列暂停，指令和个人测试可用。',
confirmAll:'Barchaga yuborilsinmi?|Отправить всем?|Send to everyone?|发送给所有人？',
breaks:'Ta’til belgilash|Каникулы|Schedule breaks|设置假期',announce:'Guruhga e’lon|Объявления группе|Group announcements|班级通知',summary:'Dars xulosasi|Итоги занятия|Class summaries|课堂总结',homework:'HSK vazifa berish|Задания HSK|Assign HSK tasks|布置HSK作业',
limitHint:'Guruhlar bo‘yicha mavjud huquqlar doirasida|В пределах доступа к группам|Within assigned group access|仅限有权访问的班级',

makeKey:'Yangi kod va PIN|Новый код и PIN|New code and PIN|生成代码和密码',dropKey:'Kodni bekor qilish|Отозвать код|Revoke code|撤销代码',
routes:'Telegram|Telegram|Telegram|Telegram',leave:'Dars yo‘q kunlar|Выходные|Days off|停课',
stop:'Xabarlar navbatini to‘xtatish|Остановить очередь|Pause queue|暂停队列',resume:'Navbatni davom ettirish|Возобновить очередь|Resume queue|继续发送',held:'To‘xtatilgan|Приостановлено|Held|已暂停',
group:'Faqat guruh|Только группа|Group only|仅群聊',private:'Faqat shaxsiy|Только лично|Private only|仅私聊',both:'Ikkalasiga|Оба|Both|两者',none:'Yuborilmasin|Не отправлять|Off|不发送',
missing:'Guruh ulanmagan|Группа не подключена|No linked group|未绑定群聊',
routeInfo:'Oddiy uy vazifalari va ta’til xabarlari|Задания и каникулы|Homework and breaks|作业和假期',
editDiary:'Kundalikni tahrirlash|Редактировать дневник|Edit diary|编辑日志',
postNotice:'Xodimlarga e’lon yuborish|Рассылка сотрудникам|Post staff notices|发布内部通知',
defaults:'Rol bo‘yicha|По роли|Role default|按角色',allow:'Ruxsat|Разрешить|Allow|允许',deny:'Taqiqlash|Запретить|Deny|禁止',

partial:'Saqlandi. Telegram yetkazilishi tasdiqlanmadi.|Сохранено. Доставка не подтверждена.|Saved. Telegram delivery unconfirmed.|已保存，未确认送达。',
home:'Bosh sahifa|Главная|Home|首页',teacher:'Laoshi|Учитель|Teacher|教师',moderator:'Moderator|Модератор|Moderator|协调员',director:'Direktor|Директор|Director|校长',admin:'Admin|Администратор|Admin|管理员',
roles:'Xodimlar va ruxsatlar|Сотрудники и права|Staff access|员工权限',workspace:'Ishchi panel|Рабочая панель|Workspace|工作台',exit:'Chiqish|Выход|Sign out|退出',search:'Qidirish|Поиск|Search|搜索',
diary:'Kundalik|Дневник|Diary|学习日志',staffMsg:'Xodimlarga|Сотрудникам|Staff|教职工',groupMsg:'Guruhlarga|Группам|Groups|班级通知',general:'Umumiy|Общее|General|全体',board:'Ichki e’lonlar|Объявления|Notices|内部通知',archive:'Tarix va korzinka|История и корзина|History & trash|历史和回收站',groups:'Guruhlar|Группы|Groups|班级',fav:'Sevimlilar|Избранное|Favorites|收藏',recent:'Oxirgi|Недавние|Recent|最近',modules:'Bo‘limlar|Разделы|Modules|模块',
empty:'Ma’lumot yo‘q|Нет данных|No entries|暂无数据',error:'Yuklash yoki saqlash imkonsiz. Ulanish va ruxsatlarni tekshiring.|Ошибка доступа или сети|Check connection and permissions|检查网络或权限',
save:'Saqlash|Сохранить|Save|保存',saved:'Saqlandi|Сохранено|Saved|已保存',grade:'Baho (1–5)|Оценка (1–5)|Grade (1–5)|评分 (1–5)',work:'Uy vazifasi|Домашнее задание|Homework|作业',note:'Izoh|Комментарий|Comment|评语',duration:'Daqiqa|Минуты|Minutes|分钟',att:'Davomat|Посещение|Attendance|出勤',
msg:'Topshiriq|Задание|Task|任务',due:'Muddat|Срок|Deadline|截止日期',all:'Barcha xodimlar|Всем|All staff|全体员工',ack:'Tanishdim|Прочитано|Acknowledged|已读',done:'Bajardim|Выполнено|Completed|已完成',pending:'Kutilmoqda|Ожидание|Pending|待办',sent:'Yuborilgan|Отправлено|Sent|已发送',status:'Holat|Статус|Status|状态',
stats:'Nazorat|Обзор|Overview|概览',staff:'Xodimlar|Сотрудники|Staff|员工',today:'Bugun|Сегодня|Today|今天',active:'Faol guruhlar|Активные группы|Active groups|活跃班级',tools:'Dars asboblari|Инструменты|Class tools|课堂工具',cards:'Kartochkalar|Карточки|Flashcards|卡片',cert:'Sertifikat|Сертификат|Certificates|证书',offline:'Oflayn|Нет сети|Offline|离线',retry:'Yangilash|Обновить|Refresh|刷新',conflict:'Yozuv o‘zgargan. Qayta yuklang.|Запись изменилась|Record changed. Reload.|记录已更改，请刷新'};
const t=k=>D[k].split('|')[['uz','ru','en','zh'].indexOf(CI.lang)]||D[k].split('|')[0];
const app=document.querySelector('#app'), $=s=>app.querySelector(s),e=v=>CI.esc(String(v??'')),roles=['teacher','moderator','director','admin'];
const diagnostics=[];
function record(type){
 diagnostics.push({type,at:Date.now(),view});
 try{sessionStorage.setItem('zhuli.diagnostics',JSON.stringify(diagnostics.slice(-30)))}catch{}
}
window.addEventListener('error',()=>record('error'));
window.addEventListener('unhandledrejection',()=>record('promise'));
window.addEventListener('offline',()=>{if($('#status'))$('#status').textContent=t('offline')});
window.addEventListener('online',()=>{if($('#status'))$('#status').textContent=''});
const read=async p=>(await CI.db.ref(p).once('value')).val(),stamp=()=>firebase.database.ServerValue.TIMESTAMP;
let access={};
const can=(k,fallback)=>actual==='admin'?fallback:access[k]==='allow'||(access[k]!=='deny'&&fallback);
let view='home',role,actual,uid,epoch=0,off,legacy={},historyRows=[],notices={},groups={},student='',gid='',day=CI.dayKey(),lesson='1';
const key=k=>'panel.'+uid+'.'+k, get=k=>CI.ls.json(key(k),[]),set=(k,v)=>CI.ls.set(key(k),JSON.stringify(v));
const options=(rows,v)=>rows.map(([k,n])=>`<option value="${e(k)}" ${k===v?'selected':''}>${e(n)}</option>`).join('');
const button=(k,title,attr='')=>`<button type="button" data-action="${k}" ${attr}>${e(title)}</button>`;
const entries=x=>Object.entries(x||{}), active=()=>entries(groups).filter(([,g])=>!g.archived);
function links(){
 const all=CI_MODULES.filter(m=>!m.admin||role==='admin').map(m=>[m.id,CI.t('mod.'+m.id+'.t'),m.path,m.icon]);
 return [...all,['break',t('leave'),'davomat/?tab=off','📅'],['groups',t('groups'),'laoshi/#groups','班'],['tools',t('tools'),'asboblar/','具'],['cards',t('cards'),'kartochka/','卡'],['archive',t('archive'),'laoshi/#'+(role==='admin'?'logs':'trash'),'↺'],...(role==='admin'?[['staff',t('staff'),'laoshi/#teachers','师'],['cert',t('cert'),'sertifikat/','证']]:[])];
}
function tiles(items){
 return '<div class="tiles">'+items.map(([id,name,path,icon])=>`<article class="line"><em style="background:${CI_MODULES.find(m=>m.id===id)?.color||'#00865a'}">${icon}</em><a ${`href="../${path}" data-link="${id}"`}>${e(name)}${CI_MODULES.some(m=>m.id===id)?'<small>'+e(CI.t('mod.'+id+'.d'))+'</small>':''}</a>${button('fav',get('fav').includes(id)?'★':'☆',`data-id="${id}" aria-label="${t('fav')}"`)}</article>`).join('')+'</div>';
}
function home(q=''){
 const list=links(),chosen=k=>get(k).map(id=>list.find(a=>a[0]===id)).filter(Boolean);
 if(q)return tiles(list.filter(a=>a[1].toLowerCase().includes(q.toLowerCase()))) ;
 return (['fav','recent'].map(k=>chosen(k).length?`<h2>${t(k)}</h2>${tiles(chosen(k))}`:'').join(''))+'<h2>'+t('modules')+'</h2>'+tiles(list);
}
function count(){return entries(notices).filter(([,x])=>!x.state).length}
function error(){record('operation');if($('#status'))$('#status').textContent=t('error')}
function render(){
 if(uid!==CI.user?.uid||!CI.profile||!role||CI.profile.active===false)return;
 const tick=++epoch,nav=['home',...(can('diary',true)?['diary']:[]),'board',...(role==='teacher'?[]:['stats']),...(role==='admin'?['roles','routes']:[])];
 if(!nav.includes(view))view='home';
 if(location.hash!=='#'+view)history.replaceState(null,'','#'+view);
 app.innerHTML=`<aside><img src="../shared/logo.svg" alt="Laoshi Zhuli"><b>老师助理<br>Laoshi Zhuli</b>${nav.map(k=>`<a href="#${k}" class="${k===view?'on':''}" data-view="${k}">${t(k)}</a>`).join('')}<a href="../">↗ ${t('modules')}</a></aside>
 <main><header><input type="search" id="find" placeholder="⌘ / Ctrl K · ${t('search')}">${button('board','♢ '+(count()),'id="bell"')}${button('theme','◐')}${CI.langSwitcher()}${button('exit',t('exit'))}</header>
 <section class="hero2"><small>${e(CI.myName())} · ${CI.dayKey()} · ${t(role)}</small><h1>${t(view)}</h1>
 ${actual==='admin'&&(view==='roles'||role!==actual)?`<label class="line">${t('workspace')} <select id="role">${options(roles.map(k=>[k,t(k)]),role)}</select></label>`:''}</section>
 <div id="status" role="status">${navigator.onLine?'':t('offline')}</div><section id="content" class="stack"></section></main>`;
 const box=$('#content');
 if(view==='home'){box.innerHTML=home();return}
 box.textContent='…';
 load(box,tick).catch(()=>{if(tick===epoch){box.innerHTML=button('retry',t('retry'));error()}});
}
async function botConsole(box,tick){
 const call=async action=>{
  const r=await fetch('https://tpxxsijbrgmtjjynzkqs.supabase.co/functions/v1/tg-laoshi',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({action,idToken:await CI.user.getIdToken()}),signal:AbortSignal.timeout(12000)});
  if(!r.ok)throw Error();return r.json();
 };
 async function refresh(args={}){
  const data=await CI.sbRpc('t_zl_panel',args);
  if(tick!==epoch||role!=='admin')return;
  const schedule=data.schedule||[],total=schedule.reduce((n,x)=>n+x.count,0);
  box.innerHTML=`<article class="bot-head"><div><b id="botHealth">…</b><small>Asia/Tashkent · ${new Date().toLocaleTimeString('en-GB',{timeZone:'Asia/Tashkent'})}</small></div>
  <button id="refreshBot">${t('refresh')}</button><button id="selfTest">${t('selfTest')}</button>
  <button id="pauseQueue" class="${data.paused?'btn-brand':'btn-red'}">${t(data.paused?'resume':'stop')}</button>
  <small id="deliveryMode">${data.paused?'⏸ '+t('held'):data.open?t('running'):'🌙 '+t('quiet')} · ${t('held')} ${data.held}</small></article>
  <h2>${t('queue')}</h2><div class="bot-grid">${[['todaySent',data.sent],['waiting',data.waiting],['sending',data.sending],['failed',data.failed],['planned',total]].map(([k,v])=>`<article><small>${t(k)}</small><strong>${Number(v)||0}</strong></article>`).join('')}</div>
  <article><form id="night" class="line"><label><input type="checkbox" name="enabled" ${data.enabled?'checked':''}> ${t('quiet')}</label><label>${t('fromHour')}<input required type="time" name="start" value="${e(data.start)}"></label><label>${t('toHour')}<input required type="time" name="end" value="${e(data.end)}"></label><button>${t('save')}</button></form><small>${t('nightHint')}</small></article>
  <article><details><summary>${t('planned')} · ${total}</summary>${schedule.map(x=>`<p>${e(x.day)} · ${e(x.time)} · ${e(x.name)} · ${Number(x.count)}</p>`).join('')||t('empty')}</details></article>
  <h2>${t('routeInfo')}</h2>`+(data.groups||[]).map(g=>`<article><form class="line" data-route="${e(g.code)}"><b>${e(g.name)}</b> ${g.linked?'':'⚠ '+t('missing')}<select name="mode">${options(['group','private','both','none'].map(k=>[k,t(k)]),g.mode)}</select><button>${t('save')}</button></form></article>`).join('');
  const health=$('#botHealth');
  call('botStatus').then(s=>{health.textContent=(s.online?'🟢 ':'⚠ ')+(s.bot?'@'+s.bot+' · ':'')+t(s.online?'online':'unknown')}).catch(()=>health.textContent=t('unknown'));
  const change=async(el,fn)=>{el.disabled=true;try{await fn()}catch{error()}finally{el.disabled=false}};
  $('#refreshBot').onclick=ev=>change(ev.currentTarget,()=>refresh());
  $('#selfTest').onclick=ev=>change(ev.currentTarget,async()=>{
    const r=await call('selfTest');if(tick===epoch)$('#status').textContent=t(r.ok?'testOk':r.unlinked?'noChat':'error')
  });
  $('#pauseQueue').onclick=ev=>{if(!data.paused||confirm(t('resume')+' · '+data.held+'?'))change(ev.currentTarget,async()=>{await CI.sbRpc('t_zl_control',{p_pause:!data.paused});await refresh()})};
  $('#night').onsubmit=ev=>{ev.preventDefault();const f=ev.currentTarget,x=f.elements;
   if(x.start.value===x.end.value){$('#status').textContent=t('hoursError');return}
   if(data.enabled&&!data.open&&!data.paused&&!confirm(t('resume')+' · '+data.waiting+'?'))return;
   change(f.querySelector('button'),()=>refresh({p_enabled:x.enabled.checked,p_from:x.start.value,p_to:x.end.value}))};
  for(const f of box.querySelectorAll('[data-route]'))f.onsubmit=ev=>{ev.preventDefault();const mode=f.elements.mode.value;if(['private','both'].includes(mode)&&!confirm(f.querySelector('b').textContent+' · '+t(mode)+'?'))return;change(f.querySelector('button'),async()=>{await CI.sbRpc('t_zl_control',{p_group:f.dataset.route,p_mode:mode});await refresh()})};
 }
 await refresh();
}
async function load(box,tick){
 if(view==='board')return board(box,tick);
 if(view==='routes')return botConsole(box,tick);
 if(view==='roles'){
  const [staff,rights,access]=await Promise.all([read('teachers'),read('panelRoles'),read('panelAccess')]);
  if(tick!==epoch)return;
  box.innerHTML=entries(staff).filter(([,s])=>s.role!=='admin'&&s.active!==false).map(([id,s])=>`<article><form class="line" data-role="${e(id)}"><b>${e(s.name)}</b><select name="role">${options(roles.slice(0,3).map(k=>[k,t(k)]),rights?.[id]||'teacher')}</select>${['diary','editDiary','postNotice'].map(k=>`<label>${t(k)}<select name="${k}">${options(['defaults','allow','deny'].map(v=>[v,t(v)]),access?.[id]?.[k]||'defaults')}</select></label>`).join('')}<button>${t('save')}</button></form><div data-caps="${e(id)}"></div>${['makeKey','dropKey'].map(k=>button(k,t(k),`data-id="${e(id)}"`)).join(' ')}</article>`).join('')||t('empty');
  if(CI.sbRpc&&!CI.cfg?.emulator){
   const limits=await CI.sbRpc('t_zl_limits',{}).catch(()=>null);
   if(tick!==epoch)return;
   if(!limits){error();return}
   for(const item of box.querySelectorAll('[data-caps]')){
    const u=item.dataset.caps,keys=['breaks','announce','summary','homework'];
    item.innerHTML=`<form class="line"><small>${t('limitHint')}</small>${keys.map(k=>`<label><input type="checkbox" name="${k}" ${limits[u]?.includes(k)?'':'checked'}> ${t(k)}</label>`).join('')}<button>${t('save')}</button></form>`;
    item.querySelector('form').onsubmit=submit(async f=>{await CI.sbRpc('t_zl_limits',{p_uid:u,p_blocked:keys.filter(k=>!f.has(k))});CI.log('staff.limits',{note:u})});
   }
  }
  return;
 }
 groups=await read('groups')||{};
 if(tick!==epoch)return;
 if(view==='stats'){
  const teachers=await read('teachers');
  box.innerHTML=(role==='director'?'<h2>'+t('director')+' · '+t('stats')+'</h2>'+tiles([['month',t('stats'),'hisobot/?tab=month','月']]):'')+`<div class="tiles"><article>${t('active')}<h1>${active().length}</h1></article><article>${t('staff')}<h1>${entries(teachers).filter(([,s])=>s.active!==false).length}</h1></article></div>`+active().map(([,g])=>`<article>${e(g.name)} · ${e(g.ownerName)}</article>`).join('');return;
 }
 const mine=active().filter(([,g])=>CI.isAdmin()||g.ownerUid===uid||g.members?.[uid]===true);
 if(!mine.length){box.textContent=t('empty');return}
 if(!mine.some(([id])=>id===gid))gid=mine[0][0];
 const kids=entries(await read('groupStudents/'+gid)).filter(([,s])=>!s.frozen);
 if(tick!==epoch)return;
 if(!kids.some(([id])=>id===student))student=kids[0]?.[0];
 box.innerHTML=`<article class="line"><select id="group">${options(mine.map(([id,s])=>[id,s.name]),gid)}</select><select id="student">${options(kids.map(([id,s])=>[id,s.name]),student)}</select><select id="lesson">${options(['1','2','3','4'].map(n=>[n,'№ '+n]),lesson)}</select><input type="date" id="day" value="${day}"></article>`;
 if(!student){box.insertAdjacentText('beforeend',t('empty'));return}
 const date=day+(lesson==='1'?'':'_'+lesson);const path='diary/'+gid+'/'+student+'/'+date,att='attendance/'+gid+'/'+date;
 const [old,a]=await Promise.all([read(path),read(att)]);
 if(tick!==epoch)return;
 const st=a?.rec?.[student]?.st;
 const label={p:['Keldi','Был','Present','出席'],a:['Kelmadi','Отсутствовал','Absent','缺席'],l:['Kechikdi','Опоздал','Late','迟到'],e:['Sababli','Уважительная','Excused','请假']}[st]?.[['uz','ru','en','zh'].indexOf(CI.lang)]||'—';
 box.insertAdjacentHTML('beforeend',`<article><form id="entry"><b>${t('att')} · ${label}</b>
 ${a?.meta?`<label>${t('duration')}<input name="mins" type="number" min="1" max="720" value="${Number(a.meta.durationMin)||90}"></label>`:''}
 <label>${t('grade')}<input name="grade" type="number" min="1" max="5" value="${e(old?.grade)}"></label>
 ${['work','note'].map(k=>`<label>${t(k)}<textarea rows="3" maxlength="800" name="${k}">${e(old?.[k])}</textarea></label>`).join('')}
 <button class="btn-brand">${t('save')}</button></form></article>`);
 if(!can('editDiary',true)){for(const el of $('#entry').elements)el.disabled=true;return}
 $('#entry').onsubmit=submit(async f=>{
  const row={grade:f.get('grade'),work:f.get('work'),note:f.get('note'),by:uid,at:stamp()};
  const res=await CI.db.ref(path).transaction(x=>(x?.at??null)===(old?.at??null)?row:undefined);
  if(!res.committed)throw Error('conflict');
  if(f.has('mins')&&Number(f.get('mins'))!==(Number(a.meta.durationMin)||90))await CI.db.ref(att+'/meta/durationMin').set(Number(f.get('mins')));
  CI.log('diary.save',{groupId:gid,note:day});return notify([path]);
 });
}
async function board(box,tick){
 let html='',out='';
 if(can('postNotice',role!=='teacher')){
  const staff=entries(await read('teachers')).filter(([,s])=>s.active!==false);
  if(tick!==epoch)return;
  html=`<article><b>${t('staffMsg')}</b> ${role==='admin'?` · <a href="https://t.me/rest_osbot?text=%2Felon" target="_blank" rel="noopener">${t('groupMsg')} ↗ /elon</a>`:''}<form id="notice"><select name="target">${options([['*',t('all')],...staff.map(([id,s])=>[id,s.name])],uid)}</select><label>${t('msg')}<textarea name="text" maxlength="900" required></textarea></label><label>${t('due')}<input type="date" name="due" required></label><button class="btn-brand">${t('save')}</button></form></article>`;
  const sent=entries((await CI.db.ref('outbox/'+uid).limitToLast(15).once('value')).val()).reverse().slice(0,15);
  out='<h2>'+t('sent')+'</h2>'+(await Promise.all(sent.map(async ([id,x])=>{
    const status=await read('receipts/'+uid+'/'+id)||{};
    return `<article>${e(x.text)} · ${e(x.due)}<details><summary>${t('status')} · ${entries(status).length}/${entries(x.to).length}</summary>${entries(x.to).map(([u,n])=>`<div>${e(n)} · ${t(['ack','done'].includes(status[u])?status[u]:'pending')}</div>`).join('')}</details></article>`;
  }))).join('');
  if(tick!==epoch)return;
  box.innerHTML=html+'<div id="inbox" class="stack"></div>'+out;

  box.querySelector('#notice').onsubmit=submit(async f=>{
   const id=CI.db.ref('outbox/'+uid).push().key,targets=staff.filter(([u])=>f.get('target')==='*'||u===f.get('target'));
   if(!targets.length||!f.get('text').trim())throw Error();
   if(f.get('target')==='*'&&!confirm(t('confirmAll')+' · '+targets.length+'\n'+f.get('text').trim()+'\n'+f.get('due')))return null;
   const row={text:f.get('text').trim(),due:f.get('due'),by:uid,at:stamp()},patch={};
   patch['outbox/'+uid+'/'+id]={...row,to:Object.fromEntries(targets.map(([u,s])=>[u,s.name||u]))};
   for(const [u] of targets)patch['inbox/'+u+'/'+id]=row;
   await CI.db.ref().update(patch);CI.log('notice.post',{note:id});return notify(Object.keys(patch).filter(p=>p.startsWith('inbox/')));
  });
 }else box.innerHTML='<div id="inbox" class="stack"></div>';
 inbox();
 const ticket=epoch;
 if(role==='admin'&&!CI.cfg?.emulator&&CI.user?.getIdToken){
  try{
   const res=await fetch('https://tpxxsijbrgmtjjynzkqs.supabase.co/functions/v1/tg-laoshi',{
    method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({action:'noticeHistory',idToken:await CI.user.getIdToken()}),signal:AbortSignal.timeout(12000)});
   const result=await res.json();
   if(!result.ok)throw Error();
   if(ticket===epoch){historyRows=result.rows;inbox()}
  }catch{if(ticket===epoch)error()}
 }
}
function inbox(){
 if(!$('#inbox'))return;
 $('#inbox').innerHTML=[...entries(notices),...entries(legacy).map(([id,x])=>[id,{...x,source:'general'}]),...(role==='admin'?historyRows.map(x=>['',{...x,source:'groupMsg'}]):[])]
 .sort((a,b)=>b[1].at-a[1].at).map(([id,x])=>x.source?
 `<article><small>${t(x.source)} · ${e(new Date(x.at).toLocaleString())}</small><b> ${e(x.title||'')}</b><p>${e(x.text||'')}</p>${role==='admin'&&x.source==='general'?button('removeLegacy','🗑',`data-id="${e(id)}"`):''}</article>`:`<article><small>${e(x.due)}</small><p>${e(x.text)}</p>${x.state==='done'?t('done'):['ack','done'].map(k=>button(k,t(k),`data-id="${e(id)}" ${x.state===k?'disabled':''}`)).join(' ')}</article>`).join('')||t('empty');
}
async function notify(paths){
 if(CI.cfg?.emulator || !CI.user?.getIdToken)return true;
 try{
  const idToken=await CI.user.getIdToken();
  const queue=[...paths];
  let success=true;
  async function worker(){
   while(queue.length){
    const path=queue.shift();
    const r=await fetch('https://tpxxsijbrgmtjjynzkqs.supabase.co/functions/v1/tg-laoshi',{
      method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({action:'panelAlert',path,idToken}),
      signal:AbortSignal.timeout(12000)
    });
    if(!r.ok||!(await r.json()).ok)success=false;
   }
  }
  await Promise.all(Array.from({length:Math.min(paths.length,4)},worker));
  return success;
 }catch{record('telegram');return false}
}
function submit(fn){return async ev=>{
 ev.preventDefault();if(!navigator.onLine){error();return}
 const form=ev.currentTarget,b=form.querySelector('button');b.disabled=true;
 try{const sent=await fn(new FormData(form));if(sent===null){b.disabled=false;return}render();if($('#status'))$('#status').textContent=t(sent===false?'partial':'saved')}
 catch(err){b.disabled=false;if(err.message==='conflict')$('#status').textContent=t('conflict');else error()}
}}
app.addEventListener('submit',ev=>{
 const id=ev.target.dataset.role;
 if(id&&role==='admin'&&CI.isAdmin())submit(async f=>{const patch={['panelRoles/'+id]:f.get('role')};for(const k of ['diary','editDiary','postNotice'])patch['panelAccess/'+id+'/'+k]=f.get(k);await CI.db.ref().update(patch);CI.log('panel.role',{note:id})})(ev);
});
app.addEventListener('click',async ev=>{
 const el=ev.target.closest('[data-view],[data-link],[data-action]');if(!el)return;
 const {action,id,link}=el.dataset;
 if(link)set('recent',[link,...get('recent').filter(x=>x!==link)].slice(0,4));
 if(['makeKey','dropKey'].includes(action)&&role==='admin'&&CI.isAdmin()){
  if(!confirm(el.closest('article').querySelector('b').textContent+' · '+t(action)+'?'))return;
  el.disabled=true;
  try{
   if(CI.cfg?.emulator)throw Error();
   const res=await fetch('https://tpxxsijbrgmtjjynzkqs.supabase.co/functions/v1/tg-laoshi',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({action:'staffKey',idToken:await CI.user.getIdToken(),uid:id,revoke:action==='dropKey'})});
   const data=await res.json();if(!data.ok)throw Error();
   alert(data.code?'Laoshi ID · '+data.code+'\nPIN · '+data.pin:t('saved'));
  }catch{error()}finally{el.disabled=false}
  return;
 }
 if(action==='removeLegacy'&&role==='admin'){
  const id=el.dataset.id,a=legacy[id];
  if(a&&confirm(a.title||a.text)){
   try{await CI.trashPut('announce',uid,a.title||'',{id,a});await CI.db.ref('announcements/'+id).remove()}catch{error()}
  }
  return;
 }
 if(el.dataset.view||action==='board'){ev.preventDefault();view=el.dataset.view||'board';render();return}
 if(action==='exit')return CI.logout();
 if(action==='theme'){CI.ls.set('darkPanel',document.body.classList.toggle('dark'));return}
 if(action==='retry')render();
 if(action==='fav'){const ids=get('fav');set('fav',ids.includes(id)?ids.filter(x=>x!==id):[...ids,id]);render()}
 if(action==='ack'||action==='done'){
  try{await CI.db.ref().update({['inbox/'+uid+'/'+id+'/state']:action,['receipts/'+notices[id].by+'/'+id+'/'+uid]:action})}catch{error()}
 }
});
app.addEventListener('change',ev=>{
 const {id,value}=ev.target;
 if(id==='role'&&actual==='admin'&&roles.includes(value)){role=value;gid=student='';historyRows=[]}
 else if(id==='group')gid=value;
 else if(id==='lesson')lesson=value;else if(id==='student')student=value;
 else if(id==='day'&&value)day=value;
 else return;
 render();
});
app.addEventListener('input',ev=>{if(ev.target.id==='find'){epoch++;view='home';$('#content').innerHTML=home(ev.target.value.trim())}});
document.addEventListener('keydown',ev=>{if((ev.ctrlKey||ev.metaKey)&&ev.key.toLowerCase()==='k'&&$('#find')){ev.preventDefault();$('#find').focus()}});
window.addEventListener('hashchange',()=>{if(role){view=location.hash.slice(1)||'home';render()}});
document.addEventListener('ci:lang',render);
document.body.classList.toggle('dark',CI.ls.get('darkPanel')==='true');
function reset(){epoch++;off?.();role=null;notices={};legacy={};historyRows=[];gid=student='';view='home';}
function start(){
 reset();uid=CI.me();view=location.hash.slice(1)||'home';
 const perms=CI.db.ref('panelAccess/'+uid);access={};perms.on('value',s=>{access=s.val()||{};if(role)render()},error);
 const r=CI.db.ref('panelRoles/'+uid),n=CI.db.ref('inbox/'+uid).limitToLast(100);
 function apply(v){actual=role=CI.isAdmin()?'admin':(['director','moderator'].includes(v)?v:'teacher');render()}
 r.on('value',s=>apply(s.val()),()=>apply('teacher'));
 n.on('value',s=>{notices=s.val()||{};if($('#bell'))$('#bell').textContent='♢ '+count();inbox()},error);
 const a=CI.db.ref('announcements').limitToLast(100);
 a.on('value',s=>{legacy=s.val()||{};inbox()},error);
 off=()=>{perms.off();r.off();n.off();a.off()};
}
CI.requireTeacher(app,start,{onProfile:start,onLogout:reset});
})();