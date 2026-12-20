// Offline Telegram callback regression test. Node 22.13+
const {stripTypeScriptTypes}=require('node:module');
const assert=require('node:assert/strict');
const source=require('node:fs').readFileSync('tools/tg-notify.ts','utf8').replace(/^import .*$/gm,'');
const events=[];
const sb={
  rpc:async(name,args)=>{
    events.push([name,args.p_id,args.p_chat,args.p_act]);
    return {data:args.p_id===9?{ok:false,msg:'Done'}:{ok:true,append:'OK'}};
  },
  from:()=>({select(){return this},eq(){return this},maybeSingle(){return {data:{v:'mock'}}}})
};
const update=require('node:vm').runInNewContext(stripTypeScriptTypes(source)+'\nhandleUpdate',{
  Deno:{env:{get:()=>''},serve(){}},createClient:()=>sb,
  fetch:async url=>{events.push(url.split('/').pop());return {json:()=>({ok:true})}}
});
(async()=>{
  for(const [id,action] of [[1,'send'],[2,'skip'],[9,'send']]){
    await update({callback_query:{id:'test',data:'wk:'+id+':'+action,from:{id:42},message:{chat:{id:42},message_id:7}}});
    assert.deepEqual(events.splice(0),[['_wk_cb',id,42,action],'answerCallbackQuery',...(id===9?[]:['editMessageText'])]);
  }
  await update({callback_query:{id:'other',data:'lj:other'}});
  assert.deepEqual(events,['tg-laoshi']);
  console.log('PASS send, skip, rejected action and unrelated callback');
})().catch(e=>{console.error(e);process.exitCode=1});
