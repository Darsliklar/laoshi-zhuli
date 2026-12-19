const {onValueWritten}=require('firebase-functions/v2/database');
const {defineSecret,defineString}=require('firebase-functions/params');
const key=defineSecret('PANEL_CRON_KEY');
const endpoint=defineString('PANEL_BOT_ENDPOINT');
const region=defineString('PANEL_DB_REGION');
function notify(ref){
 return onValueWritten({ref,secrets:[key],retry:false,region},async ev=>{
  const row=ev.data.after;
  if(!row.exists() || ev.data.before.child('at').val()===row.child('at').val())return;
  const path=ref.replace(/\{(\w+)\}/g,(_,k)=>ev.params[k]);
  const url=new URL(endpoint.value());
  if(url.protocol!=='https:'||!url.hostname.endsWith('.supabase.co')||url.pathname!=='/functions/v1/tg-laoshi')throw Error('endpoint');
  const response=await fetch(url,{method:'POST',redirect:'error',headers:{'Content-Type':'application/json'},body:JSON.stringify({key:key.value(),action:'panelAlert',path})});
  if(!response.ok||!(await response.json()).ok)throw Error('Notification failed');
 });
}
exports.notice=notify('inbox/{uid}/{id}');
exports.diary=notify('diary/{gid}/{sid}/{day}');
