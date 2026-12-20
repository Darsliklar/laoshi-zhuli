const {JSDOM}=require('jsdom'),assert=require('node:assert/strict'),fs=require('fs');
const {window:w}=new JSDOM('<div id="app"></div>',{url:'https://test.invalid/panel/',runScripts:'outside-only'});
const $=s=>w.document.querySelector(s), wait=()=>new Promise(r=>setTimeout(r,20));
for(const f of ['shared/i18n.js','shared/app.js','shared/modules.js','tools/tests/panel-fixture.js','panel/panel.js'])w.eval(fs.readFileSync(f,'utf8'));
(async()=>{
for(const lang of ['uz','ru','en','zh']){
 w.CI.lang=lang;w.document.dispatchEvent(new w.Event('ci:lang'));
 assert.equal($('#role'),null);assert.ok(!$('main').textContent.includes('undefined'));
}
const role=r=>{if(!$('#role'))$('[data-view=roles]').click();$('#role').value=r;$('#role').dispatchEvent(new w.Event('change',{bubbles:true}))};
for(const r of ['teacher','moderator','director']){
 role(r);assert.equal($('[data-view=roles]'),null);assert.ok($('[data-link]'));
 $('[data-view=diary]').click();await wait();assert.ok($('#entry'));assert.ok(!$('#entry button').disabled);
 $('[data-view=board]').click();await wait();assert.ok($('#inbox').textContent.includes('HSK 3'));
 assert.equal(!!$('#notice'),r!=='teacher');assert.equal(w.location.hash,'#board');
 role('admin');$('[data-view=home]').click();
}
$('[data-action=fav]').click();assert.ok($('article button').textContent==='★');
$('[data-view=diary]').click();await wait();assert.ok($('#entry'));
$('[name=grade]').value='5';$('#entry button').click();await wait();assert.equal($('[name=grade]').value,'5');
$('[data-view=board]').click();await wait();$('[data-action=ack]').click();await wait();assert.ok($('[data-action=ack]').disabled);
assert.equal($('[name=target]').value,'demo');$('[name=text]').value='<img src=x>'; $('[name=due]').value='2030-01-01';$('#notice button').click();await wait();assert.ok(!$('#inbox img'));assert.ok($('#inbox').textContent.includes('<img'));
$('[data-view=roles]').click();await wait();assert.ok($('[data-role=teacher]'));
assert.ok($('#presence')&&$('#visitUser')&&$('[data-action=endSessions]'));
const select=$('[data-role=teacher] [name=diary]');select.value='deny';select.dispatchEvent(new w.Event('change',{bubbles:true}));
assert.ok(!$('.staffPreview .line').textContent.includes('学习日志'));
assert.ok($('.staffPreview').textContent.includes('⛔'));
console.log('PASS: languages, live workspaces, favorites, diary roundtrip, receipts, notice escaping, roles');w.close()
})().catch(err=>{console.error(err);process.exitCode=1})
