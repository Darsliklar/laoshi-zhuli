// Run from the repository root with Node 24+. No live services.
const {readFileSync,existsSync}=require('node:fs');
const {execFileSync}=require('node:child_process');
const assert=require('node:assert/strict');
const docs=['AGENTS.md','CLAUDE.md','TODO.md','BUGS.md','ARCHITECTURE.md','CHANGELOG.md'];
for(const file of docs){
  const body=readFileSync(file,'utf8');
  assert.ok(body.trim(),file);
  for(const [,link] of body.matchAll(/\]\(([^)]+)\)/g)){
    if(!/^https?:/.test(link)) assert.ok(existsSync(link.split('#')[0]),file+' → '+link);
  }
}
assert.match(readFileSync('CLAUDE.md','utf8'),/^@AGENTS\.md$/m);
for(const file of ['doska/homework.js','kabinet/kabinet.js','kabinet/group-post.js','kabinet/chat-options.js','shared/groups.js','shared/student-card.js','shared/app.js','shared/sb.js','chat/chat.js','tools/tests/kabinet.cjs'])
  execFileSync(process.execPath,['--check',file],{stdio:'inherit'});
for(const suite of ['weak','telegram','group-post','student-card','student-phone','link','break','att-name','tour','varaq','omr','mock-exam','mock-tests','royxat','varaq-send','imtihon','onlayn','pult','xitoy','bot-inbox','tg-inbox','dgame','ovoz','juft','jadval','group-transfer','group-merge'])
  execFileSync(process.execPath,['tools/tests/'+suite+'.cjs'],{stdio:'inherit'});
console.log('PASS shared docs, syntax, bot and scheduling');
