'use strict';
const mini=window.Telegram?.WebApp,app=document.querySelector('#app'),nav=document.querySelector('nav'),lang=document.querySelector('#lang');
const api='https://tpxxsijbrgmtjjynzkqs.supabase.co/functions/v1/tg-laoshi';
const labels={
 student:'Mening kabinetim|Мой кабинет|My space|我的学习',teacher:'Laoshi paneli|Учитель|Teacher|教师工作台',
 home:'Asosiy|Главная|Home|首页',calendar:'Jadval|График|Schedule|课表',list:'Guruhlar|Группы|Groups|班级',book:'Kundalik|Дневник|Diary|学习日志',
 tasks:'Vazifalar|Задания|Tasks|作业',news:'E’lonlar|Новости|Notices|通知',today:'Bugungi darslar|Уроки сегодня|Today’s classes|今日课程',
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
function go(key){view=key;render();window.scrollTo(0,0)}
mini?.BackButton?.onClick(()=>go('home'));
function message(key){
 data=null;view='home';nav.innerHTML='';mini?.BackButton?.hide();
 app.innerHTML='<section class="hero"><small>ZHULI · 助理</small><h1>'+t('student')+'</h1></section><article><p>'+t(key)+'</p><div class="actions">'+(key==='error'?'<button data-retry>'+t('retry')+'</button>':'<a class="primary" href="https://t.me/rest_osbot">@rest_osbot ↗</a>')+'</div></article>';
}
async function request(payload){
 const response=await fetch(api,{method:'POST',cache:'no-store',credentials:'omit',headers:{'Content-Type':'application/json'},body:JSON.stringify({action:'mini',initData:mini.initData,prefer:new URLSearchParams(location.search).get('view'),...payload}),signal:AbortSignal.timeout(18000)});
 if(!response.ok)throw Error(response.status===401?'expired':'error');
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
 const tabs=teacher?['home','list','news']:['home','book','tasks','news','calendar'];
 const dates=groups.flatMap(g=>g.dates.map(date=>({...g,date}))).sort((a,b)=>(a.date+a.time).localeCompare(b.date+b.time));
 const now=dates.filter(x=>x.date===today);
 const stat=(key,n)=>'<button data-tab="'+key+'"><strong>'+n+'</strong><span>'+t(key)+'</span></button>';
 const row=(a,b)=>'<div class="row"><b>'+a+'</b><span class="chip">'+b+'</span></div>';
 const cards=(title,rows)=>'<h2>'+t(title)+'</h2>'+(rows.length?rows.map(x=>'<article>'+x+'</article>').join(''):'<div class="empty">'+t('empty')+'</div>');
 const dateRows=rows=>rows.map(x=>row(esc(x.name),esc(x.time||'—'))+'<small>'+d(x.date)+'</small>');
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
  html+=cards(now.length?'today':'upcoming',dateRows(now.length?now:dates.slice(0,3)))+'<small>'+t('time')+'</small>';
  if((teacher?notices:posts).length)html+=cards('news',news().slice(0,1));
 }else if(view==='list'||view==='calendar'){
  html+=cards(view,groups.map(g=>row(esc(g.name),esc(g.time||'—'))+'<p class="muted">'+(g.dates.map(d).join(' · ')||t('noDates'))+'</p>'))+'<small>'+t('time')+'</small>';
 }else if(view==='news')html+=cards('news',news());
 else if(view==='book')html+=cards('book',entries.map(x=>row(esc(x.date.replace('_',' · №')),t('grade')+' '+esc(x.grade||'—'))+'<small>'+(['p','a','l','e'].includes(x.status)?t(x.status):'—')+'</small><p>'+t('work')+' · '+esc(x.work||'—')+'</p><p class="muted">'+esc(x.note)+'</p>'));
 else if(view==='tasks')html+=cards('tasks',tasks.map(x=>'<h3>'+esc(x.title)+'</h3><small>'+t('due')+' · '+esc(x.due)+'</small><div class="actions"><a class="primary" href="../hsk-xotira/#hw/'+encodeURIComponent(x.code)+'">'+t('start')+' ↗</a></div>'));
 app.innerHTML=html;
 nav.innerHTML=tabs.map(k=>'<button data-tab="'+k+'" aria-current="'+(k===view?'page':'false')+'"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round"><path d="'+icons[k]+'"/></svg>'+t(k)+'</button>').join('');
 if(view==='home')mini?.BackButton?.hide();else mini?.BackButton?.show();
}
document.addEventListener('click',e=>{
 const link=e.target.closest('a.primary');
 if(link&&mini?.initData&&link.href.includes('/hsk-xotira/')){e.preventDefault();mini.openLink(link.href);return}
 const b=e.target.closest('button');if(!b||busy)return;
 const {tab,role,op}=b.dataset;
 if(tab)return go(tab);
 if(op){
  const card=b.closest('[data-id]'),text=op==='reply'?card.querySelector('textarea').value.trim():'';
  if(op==='reply'&&!text)return card.querySelector('textarea').focus();
  return run(data.role,op,card.dataset.id,text);
 }
 run(role||data?.role);
});
lang.onchange=()=>data?render():run();
run();
