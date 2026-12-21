'use strict';
const mini=window.Telegram?.WebApp,app=document.querySelector('#app'),nav=document.querySelector('nav'),lang=document.querySelector('#lang');
const api='https://tpxxsijbrgmtjjynzkqs.supabase.co/functions/v1/tg-laoshi';
const labels={
 student:'Mening kabinetim|Мой кабинет|My space|我的学习',teacher:'Laoshi paneli|Учитель|Teacher|教师工作台',
 home:'Asosiy|Главная|Home|首页',calendar:'Jadval|График|Schedule|课表',list:'Guruhlar|Группы|Groups|班级',book:'Kundalik|Дневник|Diary|学习日志',
 tasks:'Vazifalar|Задания|Tasks|作业',news:'E’lonlar|Новости|Notices|通知',staffNews:'Ichki e’lonlar|Объявления для сотрудников|Staff notices|内部通知',groupNews:'Guruh e’lonlari|Объявления группы|Group notices|班级通知',today:'Bugungi darslar|Уроки сегодня|Today’s classes|今日课程',
 upcoming:'Yaqin darslar|Ближайшие уроки|Upcoming classes|近期课程',time:'Toshkent vaqti|Время Ташкента|Tashkent time|塔什干时间',
 noDates:'28 kun ichida dars belgilanmagan|Нет уроков на 28 дней|No classes in the next 28 days|未来28天内没有课程',
 empty:'Hozircha yozuv yo‘q|Пока записей нет|Nothing here yet|暂无记录',due:'Muddat|Срок|Due|截止日期',start:'Mashqni ochish|Открыть задание|Open exercise|打开练习',
 new:'Yangi|Новое|New|新',ack:'Tanishdim|Ознакомлен|Read|已读',done:'Bajardim|Выполнено|Done|已完成',approved:'Tasdiqlandi|Одобрено|Approved|已确认',
 reply:'Javob yozish|Ответить|Reply|回复',send:'Yuborish|Отправить|Send|发送',important:'Muhim|Важно|Important|重要',
 login:'Telegram bot menyusida Zhuli tugmasini bosing.|Нажмите Zhuli в меню бота Telegram.|Tap Zhuli in the Telegram bot menu.|请从 Telegram 机器人菜单打开 Zhuli。',
 link:'Hisob ulanmagan. Botda talaba yoki laoshi hisobingizni ulang.|Привяжите профиль ученика или преподавателя в боте.|Link your student or teacher account in the bot.|请在机器人中绑定学生或教师账号。',
 expired:'Sessiya tugadi. Bot menyusidan qayta oching.|Откройте заново из меню бота.|Session ended. Reopen from the bot menu.|会话已过期，请从机器人菜单重新打开。',
 error:'Yuklab bo‘lmadi. Qayta urinib ko‘ring.|Ошибка загрузки. Повторите.|Unable to load. Try again.|加载失败，请重试。',
 retry:'Qayta urinish|Повторить|Retry|重试',grade:'Baho|Оценка|Grade|成绩',work:'Uy vazifasi|Задание|Homework|作业',p:'Keldi|Был|Present|出勤',l:'Kechikdi|Опоздал|Late|迟到',e:'Sababli|Уважительно|Excused|请假',a:'Kelmadi|Отсутствовал|Absent|缺勤'
};
const icons={home:'M3 10L12 3l9 7v11h-6v-8H9v8H3Z',book:'M12 6Q7 3 2 5v15q5-2 10 1 5-3 10-1V5Q17 3 12 6v15',tasks:'M5 3h14v18H5ZM8 12l3 3 5-6',news:'M3 9h4l13-5v16L7 15H3ZM7 15l2 6h3l-2-5',calendar:'M3 5h18v16H3ZM7 3v4m10-4v4M3 10h18',list:'M3 5h4v4H3ZM3 15h4v4H3ZM11 7h10M11 17h10'};
let data=null,view='home',busy=false;
lang.selectedIndex=({ru:1,en:2,zh:3})[(mini?.initDataUnsafe?.user?.language_code||navigator.language).slice(0,2)]||0;
const t=k=>labels[k].split('|')[lang.selectedIndex],esc=v=>String(v??'').replace(/[&<>"']/g,c=>'&#'+c.charCodeAt(0)+';');
const d=v=>{
 if(!lang.selectedIndex){
  const date=new Date(new Date(v).getTime()+18000000);
  return date.getUTCDate()+' '+('yanvar fevral mart aprel may iyun iyul avgust sentabr oktabr noyabr dekabr'.split(' ')[date.getUTCMonth()])+', '+('yakshanba dushanba seshanba chorshanba payshanba juma shanba'.split(' ')[date.getUTCDay()]);
 }
 return new Intl.DateTimeFormat(['uz','ru','en-GB','zh'][lang.selectedIndex],{timeZone:'Asia/Tashkent',weekday:'short',day:'numeric',month:'short'}).format(new Date(v));
};
function theme(){document.documentElement.classList.toggle('dark',mini?.colorScheme==='dark'||(!mini&&matchMedia('(prefers-color-scheme: dark)').matches))}
theme();mini?.onEvent('themeChanged',theme);mini?.ready();mini?.expand();
// Trusted local routes only. Each application still checks its own session and permissions.
Object.assign(labels,{
 modules:'Bo‘limlar|Разделы|Modules|模块',hsk:'HSK Xotira|HSK Xotira|HSK Xotira|HSK Xotira',
 teaching:'Dars va topshiriqlar|Занятия и задания|Classes and assignments|课程与作业',
 resources:'Dars vositalari|Материалы|Teaching tools|教学工具',
 office:'Nazorat va boshqaruv|Управление|Reports and management|教学管理',
 browser:'Brauzerda ochish|Открыть в браузере|Open in browser|在浏览器中打开',
 back:'Orqaga|Назад|Back|返回',
 signHint:'Sayt sessiyasi tugagan bo‘lsa, qayta kiring.|Если сеанс истёк, войдите снова.|Sign in again if your website session has expired.|网站登录已过期时请重新登录。'
});
icons.modules='M3 3h7v7H3ZM14 3h7v7h-7ZM3 14h7v7H3ZM14 14h7v7h-7Z';
const catalog={
 teaching:[
 ['考','laoshi/#tests','Topshiriqlar|Задания|Assignments|作业'],
 ['典','laoshi/#library','Kutubxona|Библиотека|Library|题库'],
 ['✓','davomat/','Davomat va jurnal|Посещаемость и журнал|Attendance and register|考勤与记录'],
 ['册','kabinet/#diary','Kundalik|Дневник|Diary|学习日志'],
 ['升','daraja-test/natijalar.html','Daraja testi|Тест уровня|Level test|分级考试'],
 ['班','laoshi/#groups','Guruhlarni boshqarish|Управление группами|Manage groups|班级管理'],
 ['休','davomat/?tab=off','Dars yo‘q kunlar|Выходные|Days off|停课'],
 ['课','kabinet/#tasks','Vazifalar markazi|Центр заданий|Homework centre|作业中心']
 ],
 resources:[
 ['词','laoshi/#words','So‘zlar|Слова|Vocabulary|词汇'],
 ['卡','kartochka/','Kartochkalar|Карточки|Flashcards|记忆卡'],
 ['板','doska/','Doska|Доска|Whiteboard|白板'],
 ['表','jadval/','Jadval|Расписание|Timetable|课程表'],
 ['演','ppt/','Make Easy PPT'],
 ['具','asboblar/','Dars vositalari|Инструменты|Class tools|教学工具']
 ],
 office:[
 ['报','hisobot/','Hisobotlar|Отчёты|Reports|报告'],
 ['绩','laoshi/#live','Natijalar|Результаты|Results|成绩'],
 ['月','hisobot/?tab=month','Oylik hisobot|Отчёт за месяц|Monthly report|月报'],
 ['!','hisobot/?tab=risk','E’tibor kerak|Требуют внимания|Needs attention|需要关注'],
 ['↺','laoshi/#trash','Qaydlar va korzinka|История и корзина|History and trash|历史与回收站'],
 ['助','kabinet/#home','To‘liq kabinet|Весь кабинет|Full workspace|完整工作台']
 ]
};
const moduleName=s=>s.split('|')[lang.selectedIndex]||s.split('|')[0];
const directory=()=>Object.entries(catalog).map(([section,items])=>
 '<h2>'+t(section)+'</h2><div class="directory">'+items.map(([icon,path,name])=>
 '<button data-module="'+path+'"><span>'+icon+'</span>'+moduleName(name)+'</button>').join('')+'</div>').join('')+'<p class="muted">'+t('signHint')+'</p>';
const shortcuts=teacher=>'<div class="shortcuts">'+
 '<button data-hsk=""><span>记</span> HSK Xotira</button>'+
 (teacher?'<button data-tab="modules"><span>学</span> '+t('modules')+'</button>':'')+'</div>';
const viewer=document.createElement('dialog');
viewer.id='viewer';document.body.append(viewer);
function openModule(path,name){
 if(viewer.open||!data)return;
 const url=new URL('../'+path,location.href);
 if(url.origin!==location.origin)return;
 viewer.innerHTML='<div class="row"><button id="return">← '+t('back')+'</button><b>'+esc(name)+'</b><button id="outside" aria-label="'+t('browser')+'" title="'+t('browser')+'">↗</button></div>';
 const frame=document.createElement('iframe');
 frame.title=name;frame.referrerPolicy='no-referrer';frame.src=url.href;
 if(path==='doska/'){
   const board=document.createElement('div');
   board.className='board-scroll';board.append(frame);viewer.append(board);
 }else viewer.append(frame);
 viewer.querySelector('#return').onclick=()=>viewer.close();
 viewer.querySelector('#outside').onclick=()=>mini.openLink(url.href);
 viewer.showModal();mini.BackButton?.show();
}
viewer.onclose=()=>{
 viewer.replaceChildren();
 if(view==='home')mini.BackButton?.hide();
};
function openMemory(code){
 if(data?.role==='student')return openModule('hsk-xotira/#home','HSK Xotira');
 if(data?.role!=='teacher'||code&&!data.groups.some(g=>g.code===code))return;
 openModule('hsk-xotira/?embed=1#teacher'+(code?'/'+encodeURIComponent(code):''),'HSK Xotira');
}

function go(key){view=key;render();window.scrollTo(0,0)}
mini?.BackButton?.onClick(()=>viewer.open?viewer.close():room?leave():go('home'));
function message(key){
 data=null;view='home';nav.innerHTML='';mini?.BackButton?.hide();
 app.innerHTML='<section class="hero"><small>ZHULI · 助理</small><h1>'+t('student')+'</h1></section><article><p>'+t(key)+'</p><div class="actions">'+(key==='error'?'<button data-retry>'+t('retry')+'</button>':'<a class="primary" href="https://t.me/rest_osbot">@rest_osbot ↗</a>')+'</div></article>';
}
async function request(payload){
 const response=await fetch(api,{method:'POST',cache:'no-store',credentials:'omit',headers:{'Content-Type':'application/json'},body:JSON.stringify({action:'mini',initData:mini.initData,prefer:new URLSearchParams(location.search).get('view')==='student'?'student':'teacher',...payload}),signal:AbortSignal.timeout(18000)});
 if(!response.ok)throw Error(response.status===401?'expired':(await response.json().catch(()=>({}))).reason||'error');
 return response.json();
}
async function run(role='',op='',id='',text=''){
 if(busy)return;
 if(!mini?.initData)return message('login');
 busy=true;document.querySelectorAll('button,select').forEach(x=>x.disabled=true);
 try{
  if(op){
   const result=await request({role,op,id,text});
   const item=data.notices.find(x=>x.id===id);
   item.state=result.state;item.reply=result.reply;
  }else{
   const next=await request({role});
   if(!next.roles.length)return message('link');
   if(next.role!==data?.role)view='home';
   data=next;
  }
  render();
 }catch(err){message(err.message==='expired'?'expired':'error')}
 finally{busy=false;document.querySelectorAll('button,select').forEach(x=>x.disabled=false)}
}
function render(){
 document.documentElement.lang=['uz','ru','en','zh'][lang.selectedIndex];
 if(!data)return;
 const {role,roles,groups,today,name,entries=[],tasks=[],posts=[],notices=[]}=data,teacher=role==='teacher';
 const newsTitle=teacher?'staffNews':'groupNews';
 const tabs=teacher?['home','list','modules','news']:['home','book','tasks','news','calendar'];
 const dates=groups.flatMap(g=>g.dates.map(date=>({...g,date}))).sort((a,b)=>(a.date+a.time).localeCompare(b.date+b.time));
 const now=dates.filter(x=>x.date===today);
 const stat=(key,n)=>'<button data-tab="'+key+'"><strong>'+n+'</strong><span>'+t(key==='news'?newsTitle:key)+'</span></button>';
 const row=(a,b)=>'<div class="row"><b>'+a+'</b><span class="chip">'+b+'</span></div>';
 const cards=(title,rows)=>'<h2>'+t(title==='news'?newsTitle:title)+'</h2>'+(rows.length?rows.map(x=>'<article>'+x+'</article>').join(''):'<div class="empty">'+t('empty')+'</div>');
 const dateRows=rows=>rows.map(x=>row(esc(x.name),esc(x.time||'—'))+'<small>'+d(x.date)+'</small>'+(teacher?classButton(x):''));
 const news=()=>teacher?notices.map(x=>{
  const state=x.approved?'approved':x.state==='done'?'done':x.state==='ack'?'ack':'new';
  const act=k=>'<button data-op="'+k+'">'+t(k)+'</button>';
  return '<div data-id="'+esc(x.id)+'">'+row((x.important?'<span class="hot">'+t('important')+' · </span>':'')+(x.due?t('due')+' · '+esc(x.due):''),t(state))+'<p>'+esc(x.text)+'</p>'+
    (x.reply?'<p class="muted">↳ '+esc(x.reply)+'</p>':'')+
    '<div class="actions">'+(state==='new'?act('ack'):'')+(['new','ack'].includes(state)?act('done'):'')+'</div>'+
    '<details><summary>'+t('reply')+'</summary><textarea aria-label="'+t('reply')+'" maxlength="900"></textarea><div class="actions"><button data-op="reply">'+t('send')+'</button></div></details></div>';
 }):posts.map(x=>'<small>'+d(x.created_at)+'</small><p>'+esc(x.text)+'</p>');
 let html=roles.length>1?'<div class="roles">'+roles.map(k=>'<button data-role="'+k+'" aria-pressed="'+(k===role)+'">'+t(k)+'</button>').join('')+'</div>':'';
 if(view==='home'){
  html+='<section class="hero"><small>'+t(role)+'</small><h1>'+esc(name)+'</h1><div class="sub">'+(teacher?d(today):esc(groups[0]?.name))+'</div></section>';
  html+='<div class="stats">'+(teacher?stat('list',groups.length)+stat('news',notices.length):stat('tasks',tasks.length)+stat('news',posts.length))+'</div>';
  html+=shortcuts(teacher);
  html+=cards(now.length?'today':'upcoming',dateRows(now.length?now:dates.slice(0,3)))+'<small>'+t('time')+'</small>';
  if((teacher?notices:posts).length)html+=cards('news',news().slice(0,1));
 }else if(view==='modules'&&teacher)html+=shortcuts(false)+directory();
 else if(view==='list'||view==='calendar'){
  html+=cards(view,groups.map(g=>row(esc(g.name),esc(g.time||'—'))+'<p class="muted">'+(g.dates.map(d).join(' · ')||t('noDates'))+'</p>'+(teacher?classButton(g):'')))+'<small>'+t('time')+'</small>';
 }else if(view==='news')html+=cards('news',news());
 else if(view==='book')html+=cards('book',entries.map(x=>row(esc(x.date.replace('_',' · №')),t('grade')+' '+esc(x.grade||'—'))+'<small>'+(['p','a','l','e'].includes(x.status)?t(x.status):'—')+'</small><p>'+t('work')+' · '+esc(x.work||'—')+'</p><p class="muted">'+esc(x.note)+'</p>'));
 else if(view==='tasks')html+=cards('tasks',tasks.map(x=>'<h3>'+esc(x.title)+'</h3><small>'+t('due')+' · '+esc(x.due)+'</small><div class="actions"><a class="primary" href="../hsk-xotira/#hw/'+encodeURIComponent(x.code)+'">'+t('start')+' ↗</a></div>'));
 app.innerHTML=html;
 if(!teacher&&view==='home'){
   const host=document.createElement('article');
   app.querySelector('.stats').after(host);
   window.mountStudentPhone?.(host,{initData:mini.initData},document.documentElement.lang);
 }
 nav.innerHTML=tabs.map(k=>'<button data-tab="'+k+'" aria-current="'+(k===view?'page':'false')+'"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round"><path d="'+icons[k]+'"/></svg>'+t(k)+'</button>').join('');
 if(view==='home')mini?.BackButton?.hide();else mini?.BackButton?.show();
}
document.addEventListener('click',e=>{
 const link=e.target.closest('a.primary');
 if(link&&data?.role==='student'&&link.hash.startsWith('#hw/')){
   e.preventDefault();
   if(data.tasks.some(x=>'#hw/'+encodeURIComponent(x.code)===link.hash))openModule('hsk-xotira/'+link.hash,'HSK Xotira');
   return;
 }
 const b=e.target.closest('button');if(!b||busy)return;
 if(viewer.contains(b)||b.id==='return'||b.id==='outside')return;
 if(b.hasAttribute('data-hsk'))return openMemory(b.dataset.hsk);
 if(b.dataset.module&&data?.role==='teacher'){
   const item=Object.values(catalog).flat().find(x=>x[1]===b.dataset.module);
   if(item)openModule(item[1],moduleName(item[2]));
   return;
 }
 const {tab,role,op}=b.dataset;
 if(b.dataset.class)return openClass(b.dataset.class);
 if(tab)return go(tab);
 if(op){
  const card=b.closest('[data-id]'),text=op==='reply'?card.querySelector('textarea').value.trim():'';
  if(op==='reply'&&!text)return card.querySelector('textarea').focus();
  return run(data.role,op,card.dataset.id,text);
 }
 run(role||data?.role);
});
lang.onchange=()=>data?render():run();

// Native dialog keeps the class register separate from the student's workspace.
Object.assign(labels,{
 openClass:'Darsni boshqarish|Управление уроком|Manage class|课堂管理',
 attendance:'Davomat|Посещаемость|Attendance|考勤',grades:'Baholar|Оценки|Grades|成绩',
 assign:'Vazifa berish|Задать урок|Assign work|布置作业',announce:'E’lon yuborish|Объявление|Announce|发通知',
 lesson:'Dars|Урок|Lesson|课',save:'Saqlash|Сохранить|Save|保存',saved:'Saqlandi|Сохранено|Saved|已保存',
 left:'Qolganlar keldi|Остальные пришли|Mark unmarked present|其余出勤',
 locked:'Dars yopilgan yoki ta’til kuni|Урок закрыт или выходной|Closed or a day off|已结束或休息日',
 note:'Izoh|Комментарий|Comment|评语',studentName:'Talaba|Студент|Student|学生',
 title:'Vazifa nomi|Название|Task title|作业标题',memory:'Kartalar|Карточки|Cards|记忆卡',tone:'Tonlar|Тоны|Tones|声调',write:'Yozish|Письмо|Writing|书写',speed:'Tezlik|Скорость|Speed|速度',build:'Ieroglif|Сборка|Build|拼字',dict:'Diktant|Диктант|Dictation|听写',
 cabinet:'Guruhning HSK vazifalariga qo‘shiladi. Telegram xabari ketmaydi.|В задания группы HSK, без рассылки.|Adds a group HSK task without sending messages.|添加到班级HSK作业，不发消息。',
 preview:'Oldindan ko‘rish|Предпросмотр|Preview|预览',cancel:'Bekor qilish|Отмена|Cancel|取消',
 sendGroup:'Guruhga 1 ta xabar yuborish|Отправить 1 сообщение в группу|Send 1 group message|发送一条群消息',
 sent:'Guruhga yuborildi|Отправлено в группу|Sent to group|已发到群里',
 noArchive:'Yuborildi. Arxivga saqlanmadi.|Отправлено без архива.|Sent, archive failed.|已发，未存档。',
 noGroup:'Guruh chati ulanmagan yoki yuborish yopiq.|Нет подключения к группе или отправка запрещена.|No active group route.|未关联群或禁止发送。',
 duplicate:'Takroriy amal bloklandi. Biroz kuting.|Повтор заблокирован. Подождите.|Repeat blocked. Please wait.|已拦截重复操作，请稍候。',
 conflict:'Ma’lumot o‘zgardi. Qayta oching.|Данные изменились. Откройте заново.|Data changed. Reopen.|数据已变，请重新打开。',
 invalid:'Maydonlarni tekshiring.|Проверьте поля.|Check the fields.|请检查输入。',forbidden:'Ruxsat yo‘q|Нет доступа|Access denied|无权限',
 failed:'Telegram rad etdi. Bot ruxsatlarini tekshiring.|Telegram отклонил отправку.|Telegram rejected delivery.|发送被拒。',
 uncertain:'Natija noma’lum. Qayta yuborishdan oldin guruhni tekshiring.|Проверьте чат перед повтором.|Check the chat before retrying.|请先查看群消息。',
 discard:'Saqlanmagan o‘zgarishlar bekor qilinsinmi?|Отменить изменения?|Discard changes?|放弃更改？'
});
const sheet=document.createElement('dialog');
sheet.id='classroom';document.body.append(sheet);
const find=selector=>sheet.querySelector(selector);
const classButton=g=>'<button class="primary manage" data-class="'+esc(g.code)+'">'+t('openClass')+' →</button><button class="manage" data-hsk="'+esc(g.code)+'">记 · HSK Xotira →</button>';
let room=null;
function leave(){
 if(room?.waiting||room?.dirty&&!confirm(t('discard')))return false;
 room=null;sheet.close();sheet.innerHTML='';
 if(view==='home')mini?.BackButton?.hide();
 return true;
}
sheet.oncancel=e=>{e.preventDefault();leave()};
const classOptions=(items,value)=>items.map(([v,name])=>'<option value="'+esc(v)+'" '+(String(value)===String(v)?'selected':'')+'>'+esc(name)+'</option>').join('');
const range=n=>Array.from({length:n},(_,i)=>[i+1,i+1]);
function statusClass(key,fail=false){
 find('[role=status]').textContent=key?t(key):'';
 find('[role=status]').className=fail?'hot':'';
}
async function operate(fn,posting=false){
 if(!room||room.waiting)return;
 room.waiting=true;sheet.setAttribute('aria-busy','true');find('fieldset').disabled=true;statusClass('');
 try{await fn()}
 catch(err){
   const reason=Object.hasOwn(labels,err.message)?err.message:posting?'uncertain':'error';
   statusClass(reason,true);
   if(reason==='expired'){room.dirty=false;find('#workarea').innerHTML=''}
 }finally{room.waiting=false;find('fieldset').disabled=false;sheet.removeAttribute('aria-busy')}
}
function classCall(op,fields={}){
 return request({role:'teacher',group:room.g.code,op,day:room.day,lesson:room.lesson,...fields});
}
function openClass(code){
 const g=data.groups.find(x=>x.code===code);if(!g||data.role!=='teacher')return;
 room={g,day:data.today,lesson:1,mode:'attendance'};
 sheet.innerHTML='<div class="row"><b>'+esc(g.name)+'</b><button id="dismiss" aria-label="'+t('cancel')+'">×</button></div>'+
 '<fieldset><div class="modes"></div><div id="when"><input type="date" aria-label="'+t('calendar')+'" max="'+data.today+'" value="'+room.day+'"><select aria-label="'+t('lesson')+'">'+classOptions(range(4).map(([n])=>[n,t('lesson')+' '+n]),1)+'</select></div><div id="workarea"></div></fieldset><div role="status"></div>';
 sheet.showModal();mini?.BackButton?.show();operate(loadRoster);
}
async function loadRoster(){
 find('#workarea').innerHTML='<p class="wait">…</p>';room.loaded=false;
 const r=await classCall('roster');Object.assign(room,r,{loaded:true,dirty:false});
 const modes=['attendance',...(r.caps.grade?['grades']:[]),...(r.caps.hw?['assign']:[]),...(r.caps.announce?['announce']:[])];
 if(!modes.includes(room.mode))room.mode=modes[0];
 find('.modes').innerHTML=modes.map(k=>'<button data-mode="'+k+'">'+t(k)+'</button>').join('');
 await showMode();
}
async function showMode(){
 room.dirty=false;room.preview=null;
 const {mode,roster,closed,holiday}=room,area=find('#workarea');
 sheet.querySelectorAll('[data-mode]').forEach(x=>x.setAttribute('aria-pressed',String(x.dataset.mode===mode)));
 find('#when').hidden=!['attendance','grades'].includes(mode);
 if(mode==='attendance'){
  area.innerHTML=closed||holiday?'<p class="hot">'+t('locked')+'</p>':!roster.length?'<p>'+t('empty')+'</p>':
   '<button id="rest">'+t('left')+'</button>'+roster.map((s,i)=>'<label class="person">'+esc(s.name)+'<select data-index="'+i+'">'+classOptions([['','—'],...['p','a','l','e'].map(k=>[k,t(k)])],s.status)+'</select></label>').join('')+'<button class="primary save" id="mark">'+t('save')+'</button>';
  for(const el of sheet.querySelectorAll('[data-index]'))if(el.value)el.options[0].disabled=true;
 }else if(mode==='grades'){
  area.innerHTML=roster.length?'<label>'+t('studentName')+'<select id="kid">'+classOptions(roster.map(s=>[s.id,s.name]),room.sid)+'</select></label><div id="entry"></div>':t('empty');
  if(roster.length)await loadEntry();
 }else if(mode==='assign'){
  const future=n=>new Date(Date.parse(data.today)+86400000*n).toISOString().slice(0,10);
  area.innerHTML='<p class="muted">'+t('cabinet')+'</p><label>'+t('title')+'<input id="title" maxlength="80" placeholder="HSK"></label><div class="pair"><label>HSK<select id="level">'+classOptions(range(6),1)+'</select></label><label>'+t('lesson')+'<select id="unit">'+classOptions(range(15),1)+'</select></label></div>'+
   '<div class="kinds">'+['memory','tone','write','speed','build','dict'].map((k,i)=>'<label><input type="checkbox" value="'+k+'" '+(i<3?'checked':'')+'>'+t(k)+'</label>').join('')+'</div>'+
   '<label>'+t('due')+'<input type="date" id="due" min="'+data.today+'" max="'+future(180)+'" value="'+future(3)+'"></label><button id="assign" class="primary save">'+t('assign')+'</button>';
 }else{
  area.innerHTML='<label>'+t('announce')+'<textarea maxlength="1000" rows="6" id="post"></textarea></label><button id="preview" class="primary save">'+t('preview')+'</button><div id="confirmation"></div>';
 }
}
async function loadEntry(){
 room.sid=find('#kid').value;room.dirty=false;find('#entry').innerHTML='';
 const x=await classCall('entry',{sid:room.sid});room.version=x.tag;
 find('#entry').innerHTML='<label>'+t('grade')+'<select id="grade">'+classOptions([['','—'],...range(5)],x.grade)+'</select></label>'+
 ['work','note'].map(k=>'<label>'+t(k)+'<textarea rows="3" maxlength="800" id="'+k+'" '+(k==='work'&&!room.caps.hw?'readonly':'')+'>'+esc(x[k])+'</textarea></label>').join('')+
 '<button class="primary save" id="record">'+t('save')+'</button>';
}
sheet.addEventListener('input',e=>{
 if(e.target.closest('#workarea')&&e.target.id!=='kid')room.dirty=true;
 if(e.target.id==='post'){room.preview=null;find('#confirmation').innerHTML=''}
});
sheet.addEventListener('change',e=>{
 const x=e.target;
 if(x.id==='level'){find('#unit').innerHTML=classOptions(range([15,15,18,20,32,36][x.value-1]),1);return}
 if(x.id==='kid'||x.closest('#when')){
   const key=x.id==='kid'?'sid':x.type==='date'?'day':'lesson';
   if(!x.value||!x.checkValidity()||room.dirty&&!confirm(t('discard'))){x.value=room[key];return}
   room[key]=key==='lesson'?Number(x.value):x.value;
   operate(key==='sid'?loadEntry:loadRoster);
 }
});
sheet.addEventListener('click',e=>{
 e.stopPropagation();const b=e.target.closest('button');if(!b||!room||room.waiting)return;
 if(b.id==='dismiss')return leave();
 if(b.dataset.mode&&room.dirty&&!confirm(t('discard')))return;
 operate(async()=>{
   if(b.dataset.mode){room.mode=b.dataset.mode;return room.loaded?showMode():loadRoster()}
   if(b.id==='rest'){
    for(const x of sheet.querySelectorAll('[data-index]'))if(!x.value){x.value='p';room.dirty=true}
    return;
   }
   if(b.id==='mark'){
    const changes=[...sheet.querySelectorAll('[data-index]')].flatMap(x=>{
     const s=room.roster[Number(x.dataset.index)];return x.value&&x.value!==s.status?[{id:s.id,status:x.value}]:[];
    });
    if(!changes.length)return statusClass('invalid',true);
    await classCall('attendance',{tag:room.tag,changes});room.dirty=false;await loadRoster();
   }else if(b.id==='record'){
    await classCall('grade',{sid:room.sid,tag:room.version,grade:find('#grade').value,work:find('#work').value,note:find('#note').value});
    room.dirty=false;await loadEntry();
   }else if(b.id==='assign'){
    const level=+find('#level').value,unit=+find('#unit').value;
    const title=find('#title').value.trim()||'HSK '+level+' · '+t('lesson')+' '+unit;
    await classCall('assign',{level,unit,title,due:find('#due').value,kinds:[...sheet.querySelectorAll('.kinds input:checked')].map(el=>el.value)});
    room.dirty=false;await showMode();
   }else if(b.id==='preview'){
    const text=find('#post').value.trim(),preview=await classCall('preview',{text});room.preview={text,token:preview.token,expires:preview.expires};
    find('#confirmation').innerHTML='<article><b>'+esc(preview.target)+'</b><p>'+esc(preview.message)+'</p><button class="primary save" id="publish">'+t('sendGroup')+'</button><button class="save" id="cancel">'+t('cancel')+'</button></article>';
    find('#confirmation').scrollIntoView({block:'nearest'});return;
   }else if(b.id==='cancel'){room.preview=null;find('#confirmation').innerHTML='';return}
   else if(b.id==='publish'&&room.preview){
    const preview=room.preview;room.preview=null;find('#confirmation').innerHTML='';
    const result=await classCall('publish',{...preview,confirm:true});
    room.dirty=false;find('#post').value='';return statusClass(result.archived?'sent':'noArchive');
   }else return;
   statusClass('saved');
 },b.id==='publish');
});

run();
