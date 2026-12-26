// QR davomat, ism bilan: ism topish va belgilash (sun'iy ma'lumot, tarmoqsiz). Node 22.18+.
const assert=require('node:assert/strict');
(async()=>{
 const {findName,attName,MAX_TRIES}=await import('../edge/att-core.ts');
 const L={a:{name:'Karimova Aziza'},b:{name:'玛莎Mahfuza'},c:{name:'Botir- 李安'},d:{name:'Каримов Жасур'},e:{name:'Aliyeva Dilnoza'},f:{name:'Saidova Dilnora'},g:{name:"To'rayev G'ayrat"},h:{name:'王小明'},i:{name:'Aliyev Bobur'},j:{name:'Rahimov Bobur'},k:{name:'umida'}};
 const is=(q,s)=>assert.equal(findName(L,q).sid,s,q+' → '+JSON.stringify(findName(L,q)));
 is('Aziza','a');is('aziza karimova','a');is('AZIZA KARIMOVA Olimovna','a');is('Maxfuza','b');is('玛莎','b');is('Ботир','c');is('李安','c');
 is('Karimov Jasur','d');is('Жасур','d');is('Dilnoza','e');is('Dilnora','f');is('Torayev Gayrat','g');is('Toʻrayev Gʻayrat','g');is('小明','h');is('王小明','h');
 is('Aliyev Bobur','i');is('Raximov Bobur','j');is('Umida Salimova','k');is('Azizaa','a');is('Karimva Aziza','a');
 assert.equal(findName(L,'Bobur').many,2);
 for(const q of ['','a','al','Begona Odam','明','   ','<script>'])assert.deepEqual(findName(L,q),{},q);
 // --- belgilash
 const now=1e12,mk=(meta={})=>{const D={'attendance/grp/2026-12-26/meta':{open:true,by:'name',startedAt:now-60000,lateMin:10,...meta},'groupStudents/grp':L,'attTickets/grp/2026-12-26/tick1':{at:now-1000},'attTickets/grp/2026-12-26/tick2':{at:now-1000},'attTickets/grp/2026-12-26/tick0':{at:now-300001}},T={},rec={};
  return{rec,T,db:{get:async p=>p.endsWith('/rec')?{...rec}:p.includes('/rec/')?rec[p.split('/').pop()]??null:D[p]??null,
   create:async(p,v)=>{const s=p.split('/').pop();if(rec[s])return false;rec[s]=v;return true},
   tryTicket:async k=>{T[k]??={n:0,sid:null};T[k].n++;return{...T[k]}},setTicket:async(k,s)=>{T[k].sid=s}}}};
 const B={g:'grp',k:'2026-12-26',tk:'tick1',dev:'phone1'};
 let e=mk();assert.deepEqual(await attName({...B,name:'Aziza'},e.db,now),{ok:true,n:'Karimova Aziza'});assert.deepEqual(e.rec,{},'topish hech narsa yozmaydi');
 let r=await attName({...B,confirm:true},e.db,now);assert.equal(r.done,true);assert.equal(r.st,'p');assert.deepEqual(e.rec.a,{st:'p',at:now,via:'qr',nm:true,n:'Karimova Aziza',tk:'tick1',dev:'phone1'});
 assert.equal((await attName({...B,confirm:true},e.db,now)).already,true);
 assert.equal((await attName({...B,tk:'tick2',name:'Dilnoza'},e.db,now)).error,'device','bitta telefondan ikkinchi o‘quvchi');
 assert.equal((await attName({...B,tk:'tick2',dev:'phone2',name:'Dilnoza'},e.db,now)).ok,true);
 e=mk({startedAt:now-11*60000});await attName({...B,name:'Aziza'},e.db,now);assert.equal((await attName({...B,confirm:true},e.db,now)).st,'l','kechikdi');
 for(const [m,b,err] of [[{by:null},{},'code_only'],[{open:false},{},'closed'],[{closeAt:now-1},{},'closed'],[{},{tk:'tick0'},'expired'],[{},{tk:'yoqchipta'},'expired'],[{},{confirm:true},'expired'],[{},{name:'Bobur'},'many'],[{},{name:'Begona'},'none'],[{},{g:'../x'},'bad'],[{},{k:'2026'},'bad'],[{},{dev:null},'bad']]){e=mk(m);const x=await attName({...B,name:'Aziza',...b},e.db,now);assert.deepEqual(x,{error:err},err);assert.deepEqual(e.rec,{})}
 e=mk();for(let i=0;i<MAX_TRIES;i++)assert.equal((await attName({...B,name:'Begona'},e.db,now)).error,'none');assert.equal((await attName({...B,name:'Aziza'},e.db,now)).error,'tries');
 console.log('PASS QR attendance by name: matching, tickets, tries, device, late, code-only default');
})().catch(e=>{console.error(e);process.exit(1)});
