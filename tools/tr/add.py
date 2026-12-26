# Qo'shimcha tarjimalar: tools/tr/extra.tsv (o'zbekcha <TAB> ru <TAB> en <TAB> zh) → shared/tr/{ru,en,zh}.js ga qo'shadi.
# Kalit: apostrof ' , raqam o'rnida {n}, boshidagi emoji va oxiridagi : … ! ? . yozilmasa ham bo'ladi (shared/autotr.js ga qarang).
import json,re,os
R=os.path.join(os.path.dirname(os.path.abspath(__file__)),'../..')
rows=[l.rstrip('\n').split('\t') for l in open(os.path.join(R,'tools/tr/extra.tsv'),encoding='utf-8') if l.strip()]
assert all(len(r)==4 and all(r) for r in rows),[r for r in rows if len(r)!=4 or not all(r)]
for i,l in enumerate(('ru','en','zh'),1):
    p=os.path.join(R,'shared/tr',l+'.js'); s=open(p,encoding='utf-8').read(); a=s.index('window.LZ_TR.'+l+'=')+len('window.LZ_TR.'+l+'='); d=json.loads(s[a:].rstrip().rstrip(';')); n=len(d)
    for r in rows: d[r[0]]=r[i]
    open(p,'w',encoding='utf-8').write(s[:a]+json.dumps(d,ensure_ascii=False,separators=(',',':'))+';\n'); print(l,n,'→',len(d))
