import json,glob,re,os
D={'ru':{},'en':{},'zh':{}}
for f in sorted(glob.glob('/home/claude/tr/out/*.tsv')):
  n=os.path.basename(f)[:-4]
  keys=json.load(open(f'/home/claude/tr/chunks/{n}.json'))
  for line in open(f,encoding='utf-8'):
    line=line.rstrip('\n')
    if not line.strip(): continue
    p=line.split('\t')
    if len(p)!=4: print('BAD',f,line[:60]);continue
    i=int(p[0]);k=keys[i]
    if re.match(r'^n\}',k): k='{'+k
    for l,v in zip(('ru','en','zh'),p[1:]):
      if v.strip(): D[l][k]=v.strip()
os.makedirs('/home/claude/laoshi-zhuli/shared/tr',exist_ok=True)
for l,d in D.items():
  open(f'/home/claude/laoshi-zhuli/shared/tr/{l}.js','w').write('/* Avtomatik tarjima lug‘ati (shared/autotr.js) — '+l+'. Manba: /home/claude/tr (qayta yig‘iladi) */\nwindow.LZ_TR=window.LZ_TR||{};window.LZ_TR.'+l+'='+json.dumps(d,ensure_ascii=False,separators=(',',':'))+';\n')
print({l:len(d) for l,d in D.items()})
