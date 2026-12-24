/* Separate personal metadata and admin-curated categories. No test bodies or keys here. */
(()=>{
'use strict';
const {CI,L}=window,esc=CI.esc;
const labels={
 mine:'Mening topshiriqlarim|Мои задания|My tasks|我的作业',library:'Institut kutubxonasi|Библиотека института|Institute library|学院题库',
 grammar:'Grammatika|Грамматика|Grammar|语法',dict:'Diktantlar|Диктанты|Dictations|听写',
 first:'01-dars|Урок 01|Lesson 01|第01课',second:'02-dars|Урок 02|Lesson 02|第02课',exam:'Yakuniy imtihon|Итоговый экзамен|Final exam|期末考试',
 general:'Umumiy testlar|Общие тесты|General tests|公共测试',approved:'Tasdiqlangan imtihonlar|Утверждённые экзамены|Approved exams|已批准考试',sample:'Namunaviy mashqlar|Образцы упражнений|Sample exercises|示范练习',
 fav:'Sevimlilar|Избранное|Favorites|收藏',recent:'Oxirgi ishlatilganlar|Недавние|Recently used|最近使用',drafts:'Qoralamalar|Черновики|Drafts|草稿',none:'Papkasiz|Без папки|Unfiled|未分类',
 folder:'Papka|Папка|Folder|文件夹',add:'Yangi papka|Новая папка|New folder|新建文件夹',edit:'Nomini o‘zgartirish|Переименовать|Rename|重命名',
 move:'Papkaga ko‘chirish|Переместить|Move to folder|移动到',remove:'Papkani olib tashlash|Удалить папку|Remove folder|移除文件夹',
 removeHint:'Topshiriqlar saqlanadi va yuqori papkaga o‘tadi.|Задания перейдут на уровень выше.|Tasks move up one level.|作业移至上一级。',
 bad:'Boshqa nom tanlang (1–60 belgi).|Выберите другое имя (1–60 знаков).|Choose another name (1–60 characters).|请输入其他名称（1–60字）。',
 empty:'Bu yerda hali topshiriq yo‘q|Здесь пока нет заданий|No tasks here yet|暂无作业',
 parent:'Ichida|Расположение|Inside|上级目录',all:'Barcha topshiriqlar|Все задания|All tasks|全部作业'
};
const t=k=>labels[k].split('|')[['uz','ru','en','zh'].indexOf(CI.lang)]||labels[k].split('|')[0];
const S=L.shelf={},libKeys=['general','approved','sample'];
let state={},categories={},section='mine',uid,find='',filter='';
const own=()=>Object.entries(L.tests).filter(([,x])=>x.ownerUid===CI.me());
const privatePath=()=> 'taskShelf/'+CI.me();
const fail=e=>CI.toast(CI.errMsg(e),'err');
const isLib=()=>L.view==='library';
function folders(){
 const map=new Map([['hsk1',{name:'HSK 1'}],['first',{name:t('first'),parent:'hsk1'}],['second',{name:t('second'),parent:'hsk1'}],['exam',{name:t('exam'),parent:'hsk1'}],['hsk2',{name:'HSK 2'}],['hsk3',{name:'HSK 3'}],['hsk4',{name:'HSK 4'}],['hsk4s',{name:'HSK 4上 · 1–10-dars',parent:'hsk4'}],['hsk4x',{name:'HSK 4下 · 11–20-dars',parent:'hsk4'}],['grammar',{name:t('grammar')}],['dict',{name:t('dict')}]]);
 for(const [k,v] of Object.entries(state.folders||{}))if(/^f_[\w-]+$/.test(k)&&v?.name)map.set(k,{...v,custom:true});
 return map;
}
function tree(){
 const nodes=folders(),out=[],seen=new Set();
 function add(k,x,depth,base){
   if(seen.has(k))return;
   seen.add(k);
   const path=base?base+' / '+x.name:x.name;
   out.push({...x,k,depth,path});
   nodes.forEach((y,id)=>{if(y.parent===k)add(id,y,depth+1,path)});
 }
 nodes.forEach((x,k)=>{if(!nodes.has(x.parent))add(k,x,0,'')});
 nodes.forEach((x,k)=>add(k,x,0,''));
 return out;
}
const options=(value,lib=false,root=false)=> (lib?libKeys.map(k=>[k,t(k)]):[['',t(root?'mine':'none')],...tree().map(x=>[x.k,x.path])]).map(([k,n])=>`<option value="${esc(k)}" ${k===value?'selected':''}>${esc(n)}</option>`).join('');
const sharedCat=id=>libKeys.includes(categories[id])?categories[id]:'general';
/* Kutubxonada daraja bo'yicha papkalar: testning nomi, shaxsiy papkasi (HSK 1/2/3) yoki guruhidan aniqlanadi — bazaga yozilmaydi */
const LV=[['lv1','HSK 1'],['lv2','HSK 2'],['lv3','HSK 3'],['lv4s','HSK 4上 · 1–10'],['lv4x','HSK 4下 · 11–20'],['lv56','HSK 5–6'],['lvuz',"O'zbek tili"]];
const lvName=k=>(LV.find(x=>x[0]===k)||[])[1]||k;
// HSK 4: «4上» / 1–10-dars → lv4s, «4下» / 11–20-dars → lv4x; HSK 5–6 → lv56
function lvOf(n,txt){if(n<4)return 'lv'+n;if(n>4)return 'lv56';if(/4\s*下|下册/.test(txt))return 'lv4x';if(/4\s*上|上册/.test(txt))return 'lv4s';const d=txt.match(/(\d{1,2})\s*-\s*dars/i);return d&&+d[1]>=11?'lv4x':'lv4s'}
function testLevel(id,x){
 const txt=String(x.title||'')+' '+String(x.desc||'');
 if(/o['‘’ʻ]?zbek|uzbek|乌兹别克/i.test(txt))return 'lvuz';
 const m=txt.match(/hsk\s*-?\s*([1-6])/i);
 if(m)return lvOf(+m[1],txt);
 let f=x.ownerUid===CI.me()?state.items?.[id]:null;const nodes=folders();
 for(let i=0;f&&i<10;i++){if(/^hsk[1-3]$/.test(f))return 'lv'+f.slice(3);if(f==='hsk4s'||f==='hsk4x')return 'lv'+f.slice(3);if(f==='hsk4')return 'lv4s';f=nodes.get(f)?.parent}
 const g=x.groupId&&CI.G&&CI.G.groups&&CI.G.groups[x.groupId];
 if(g){if(/o['‘’ʻ]?zbek|乌兹别克/i.test(g.name||''))return 'lvuz';const gm=String(g.name||'').match(/hsk\s*-?\s*([1-6])/i);if(gm)return lvOf(+gm[1],String(g.name||''))}
 return '';
}
S.testLevel=testLevel;
/* Admin: o'zining HSK 1–3 testlarini birdaniga umumiy kutubxonaga ochish */
S.shareLevels=async()=>{
 if(!CI.isAdmin())return;
 const list=own().filter(([id,x])=>!x.shared&&['lv1','lv2','lv3','lv4s','lv4x'].includes(testLevel(id,x)));
 if(!list.length)return CI.toast("Umumiyga ochiladigan HSK 1–4 testi topilmadi (nomida «HSK 1/2/3/4» yoki HSK papkasida bo'lishi kerak)",'warn');
 const by=k=>list.filter(([id,x])=>testLevel(id,x)===k).length;
 if(!await CI.confirm(`🌐 ${list.length} ta test umumiy kutubxonaga ochilsinmi?<br>HSK 1: ${by('lv1')} · HSK 2: ${by('lv2')} · HSK 3: ${by('lv3')} · HSK 4上: ${by('lv4s')} · HSK 4下: ${by('lv4x')}<br><small class="muted">Laoshilar ko'radi va nusxa oladi, o'quvchilar emas. Istalgan vaqt «🚫 umumiydan olish» mumkin.</small>`))return;
 let n=0;for(const [id] of list){try{await L.setShared(id,true);n++}catch(e){fail(e)}}
 CI.toast(`✅ ${n} ta test umumiyga ochildi`,'ok');section='library';L.go('library');
};
S.start=()=>{
 L.tests={};L.shared={};L.testsLoaded=false;L.testsErr=null;
 uid=CI.me();state={};categories={};section=isLib()?'library':'mine';find=filter='';L.showAll=false;
 for(const path of [privatePath(),'libraryShelf']){
   const r=CI.db.ref(path);
   r.on('value',snap=>{
     if(uid!==CI.me())return;
     if(path==='libraryShelf')categories=snap.val()||{};else state=snap.val()||{};
     if(['tests','library'].includes(L.view))L.redraw();
   },fail);
   L.refs.push(r);
 }
};
S.defaultFolder=()=>!isLib()&&folders().has(section)?section:'';
S.field=value=>`<label>${t('folder')}<select id="task-folder" onchange="L.editor.state().folder=this.value">${options(value)}</select></label>`;
S.track=id=>{
 if(!id||!uid||uid!==CI.me()||!L.testById(id))return;
 CI.db.ref(privatePath()+'/recent/'+id).set(CI.serverNow()).catch(fail);
};
S.enter=v=>{section=v==='library'?'library':'mine';find=filter='';L.showAll=false};
const isLvKey=k=>LV.some(x=>x[0]===k);
S.tools=(id,x,lib)=>{
 const star=!!state.fav?.[id],canMove=lib?CI.isAdmin():x.ownerUid===uid;
 return `<button class="btn-ghost btn-sm shelf-star" data-shelf="star" data-id="${esc(id)}" aria-label="${t('fav')}" aria-pressed="${star}" title="${t('fav')}">${star?'★':'☆'}</button>`+
 (canMove?`<button class="btn-ghost btn-sm" data-shelf="move" data-lib="${lib?1:0}" data-id="${esc(id)}" title="${t('move')}" aria-label="${t('move')}">📂</button>`:'');
};
S.place=(id,x,lib)=>{
 const label=lib?t(sharedCat(id)):x.ownerUid===uid?folders().get(state.items?.[id])?.name:'';
 return label?' · 📁 '+esc(label):'';
};
function select(k){
 const page=libKeys.includes(k)||isLvKey(k)||k==='library'?'library':'tests';
 if(page!==L.view)L.go(page);
 section=k;find=filter='';L.showAll=false;L.redraw();
}
function dialog(title,body,save){
 CI.modal({title:esc(title),html:body,actions:[{label:CI.t('c.cancel'),cls:'btn-ghost'},{label:CI.t('c.save'),keep:true,fn:async(close,bg)=>{
 const btn=bg.querySelector('[data-i="1"]');btn.disabled=true;
 try{if(await save(bg)!==false)close()}catch(e){fail(e)}finally{btn.disabled=false}
 }}]});
}
function changeFolder(key){
 const node=folders().get(key);
 if(key&&!node?.custom)return;
 const parent=key?node.parent:S.defaultFolder();
 dialog(t(key?'edit':'add'),`<label>${t('folder')}<input maxlength="60" value="${esc(node?.name||'')}"></label>`+(key?'':`<label>${t('parent')}<select>${options(parent,false,true)}</select></label>`),async bg=>{
 const name=bg.querySelector('input').value.trim(),p=key?parent:bg.querySelector('select').value;
 if(!name||name.length>60||tree().some(x=>x.k!==key&&(x.parent||'')===(p||'')&&x.name.toLowerCase()===name.toLowerCase())){CI.toast(t('bad'),'err');return false}
 const id=key||'f_'+CI.rid(12);
 await CI.db.ref(privatePath()+'/folders/'+id).set({name,parent:p||''});select(id);
 });
}
async function removeFolder(k){
 const node=folders().get(k);
 if(!node?.custom||!await CI.confirm(esc(node.name)+' · '+t('removeHint'),{title:t('remove'),danger:true}))return;
 const patch={['folders/'+k]:null};
 for(const [id,x] of folders())if(x.parent===k)patch['folders/'+id+'/parent']=node.parent||'';
 for(const [id,x] of Object.entries(state.items||{}))if(x===k)patch['items/'+id]=node.parent||null;
 await CI.db.ref(privatePath()).update(patch);select(node.parent||'mine');
}
L.app.addEventListener('click',event=>{
 const b=event.target.closest('[data-shelf]');if(!b)return;
 const {shelf,id,lib}=b.dataset;
 if(shelf==='select')return select(id);
 if(shelf==='add')return changeFolder('');
 if(shelf==='edit')return changeFolder(section);
 if(shelf==='remove')return removeFolder(section).catch(fail);
 if(shelf==='star')return CI.db.ref(privatePath()+'/fav/'+id).set(state.fav?.[id]?null:true).catch(fail);
 if(shelf==='move'){
  const shared=lib==='1';
  if(shared?!CI.isAdmin():L.tests[id]?.ownerUid!==uid)return;
  dialog(t('move'),`<p>${esc(L.testById(id)?.title)}</p><select>${options(shared?sharedCat(id):state.items?.[id],shared)}</select>`,async bg=>{
   const target=bg.querySelector('select').value;
   await CI.db.ref((shared?'libraryShelf':privatePath()+'/items')+'/'+id).set(target||null);
   CI.toast(CI.t('c.saved'),'ok');
  });
 }
});
S.draw=row=>{
 if(!L.testsLoaded&&!L.testsErr){L.app.innerHTML=L.shell(CI.t('c.loading'));return}
 const lib=isLib(),nodes=folders(),flat=tree();
 if(lib&&!libKeys.includes(section)&&!isLvKey(section))section='library';
 if(!lib&&!nodes.has(section)&&!['mine','fav','recent','drafts','none','library'].includes(section)&&!isLvKey(section)&&!libKeys.includes(section))section='mine';
 const mine=own(),pool=Object.entries({...L.shared,...Object.fromEntries(mine)}),shared=Object.entries(L.shared);
 const assigned=id=>nodes.has(state.items?.[id])?state.items[id]:'none';
 const inside=(id,k)=>{
   let f=assigned(id);
   for(let i=0;f&&i<=nodes.size;i++,f=nodes.get(f)?.parent)if(f===k)return true;
   return false;
 };
 function items(k){
   if(k==='mine')return CI.isAdmin()&&L.showAll?L.myTests():mine;
   if(k==='library')return shared;
   if(libKeys.includes(k))return shared.filter(([id])=>sharedCat(id)===k);
   if(LV.some(x=>x[0]===k))return shared.filter(([id,x])=>testLevel(id,x)===k);
   if(k==='drafts')return mine.filter(([,x])=>(x.status||'draft')==='draft');
   if(k==='fav')return pool.filter(([id])=>state.fav?.[id]);
   if(k==='recent')return pool.filter(([id])=>state.recent?.[id]).sort(([a],[b])=>state.recent[b]-state.recent[a]).slice(0,20);
   return mine.filter(([id])=>inside(id,k));
 }
 const tab=(k,name,depth=0)=>`<button data-shelf="select" data-id="${k}" class="shelf-tab" style="padding-inline-start:${10+Math.min(depth,5)*16}px" aria-pressed="${section===k}"><span>${esc(name)}</span><small>${items(k).length}</small></button>`;
 const current=flat.find(x=>x.k===section);
 const title=current?.path||(section==='mine'&&L.showAll?t('all'):isLvKey(section)?t('library')+' / '+lvName(section):t(section));
 let list=items(section).slice();
 if(section!=='recent')list.sort((a,b)=>(b[1].createdAt||0)-(a[1].createdAt||0));
 if(find)list=list.filter(([,x])=>(x.title+' '+(x.ownerName||'')).toLowerCase().includes(find.toLowerCase().trim()));
 if(filter&&!lib)list=list.filter(([,x])=>(x.status||'draft')===filter);
 const focus=document.activeElement?.id==='l-q',pos=focus?document.activeElement.selectionStart:0;
 L.app.innerHTML=L.shell(`<div class="shelf-wrap">
 <aside class="card shelf-nav">
 ${tab('mine','📂 '+t('mine'))}
 ${flat.map(x=>tab(x.k,'📁 '+x.name,x.depth+1)).join('')}
 ${tab('none',t('none'),1)}
 <button class="btn-ghost btn-sm" data-shelf="add">＋ ${t('add')}</button><hr>
 ${tab('library','🏫 '+t('library'))}${LV.map(([k,n])=>tab(k,'📚 '+n,1)).join('')}${libKeys.map(k=>tab(k,'📁 '+t(k),1)).join('')}<hr>
 ${tab('fav','⭐ '+t('fav'))}${tab('recent','🕐 '+t('recent'))}${tab('drafts','📝 '+t('drafts'))}
 <button class="shelf-tab" onclick="L.go('trash')">🗑 ${CI.t('l.tab.trash')}</button></aside>
 <section class="shelf-body"><div class="flex mb"><h2>${esc(title)}</h2>
 ${current?.custom?`<button class="btn-ghost btn-xs" data-shelf="edit">${t('edit')}</button><button class="btn-ghost btn-xs" data-shelf="remove">${t('remove')}</button>`:''}
 ${lib?'':`<span class="spacer"></span><button class="btn-red" onclick="L.go('editor')">➕ ${CI.t('l.newTest')}</button>`}</div>
 ${lib?`<p class="muted">${CI.t('l.libHint')}</p>${CI.isAdmin()?`<p><button class="btn-ghost btn-sm" onclick="L.shelf.shareLevels()">🌐 Mening HSK 1–4 testlarimni umumiyga ochish</button></p>`:''}`:''}
 <div class="flex mb"><input id="l-q" type="search" placeholder="${esc(CI.t('c.search'))}" value="${esc(find)}">
 ${lib?'':`<select id="shelf-status"><option value="">${CI.t('c.all')}</option>${['open','draft','closed'].map(k=>`<option value="${k}" ${filter===k?'selected':''}>${CI.t('l.st.'+k)}</option>`).join('')}</select>`}
 ${CI.isAdmin()&&section==='mine'?`<label class="chk"><input type="checkbox" id="shelf-all" ${L.showAll?'checked':''}> ${CI.t('l.showAllTeachers')}</label>`:''}</div>
 ${L.testsErr?CI.esc(CI.errMsg(L.testsErr)):''}
 ${list.map(([id,x])=>row(id,x,{lib:lib||x.ownerUid!==uid&&['fav','recent'].includes(section)})).join('')||`<div class="card empty">${find||filter?CI.t('l.noMatch'):t('empty')}</div>`}
 </section></div>`);
 const search=document.querySelector('#l-q');search.oninput=()=>{find=search.value;L.redraw()};
 if(focus){search.focus({preventScroll:true});search.setSelectionRange(pos,pos)}
 const status=document.querySelector('#shelf-status'),all=document.querySelector('#shelf-all');
 if(status)status.onchange=()=>{filter=status.value;L.redraw()};
 if(all)all.onchange=()=>{L.showAll=all.checked;L.redraw()};
};
})();