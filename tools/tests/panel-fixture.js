const data={
 'groups':{a:{name:'HSK 3',ownerUid:'demo',ownerName:'Demo'}},
 'groupStudents/a':{s:{name:'Demo 01'}},

 'teachers':{demo:{name:'Demo',role:'admin'},teacher:{name:'Laoshi',role:'teacher'}},
 'inbox/demo':{a:{by:'demo',text:'Demo · HSK 3',due:CI.dayKey()}}
};
data['attendance/a/'+CI.dayKey()]={meta:{durationMin:90},rec:{s:{st:'p'}}};
const subs={};
function ref(path=''){
 const snapshot=()=>({val:()=>data[path]??null});
 return {once:async()=>snapshot(),on:(k,cb)=>{subs[path]=cb;cb(snapshot())},off:()=>delete subs[path],limitToLast:()=>ref(path),push:()=>({key:'n'+Date.now()}),
 set:async v=>{data[path]=v},transaction:async fn=>{const value=fn(data[path]??null);if(!value)return {committed:false};data[path]=value;return {committed:true}},
 update:async patch=>{for(const [p,v] of Object.entries(patch)){const parts=p.split('/'),k=parts.splice(0,2).join('/');let o=data[k]??={};while(parts.length>1)o=o[parts.shift()]??={};o[parts[0]]=v;subs[k]?.({val:()=>data[k]})}}};
}
CI.db={ref};CI.user={uid:'demo'};CI.profile={role:'admin',name:'Demo'};
CI.requireTeacher=(app,start)=>start();CI.log=()=>{};CI.logout=()=>location.reload();
window.firebase={database:{ServerValue:{TIMESTAMP:Date.now()}}};
document.addEventListener('click',ev=>{if(ev.target.closest('a[href^="../"]'))ev.preventDefault()},true);
