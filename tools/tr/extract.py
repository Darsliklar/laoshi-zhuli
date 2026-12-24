import re,sys,glob,os,json
pat=re.compile(r"'((?:[^'\\\n]|\\.)*)'|\"((?:[^\"\\\n]|\\.)*)\"|`((?:[^`\\]|\\.)*)`",re.S)
UZW=r"(?:o'|g'|sh|ch)"
UZ=re.compile(r"(o'|g')[a-z]|\b(va|uchun|bilan|yo'q|ham|emas|qiling|tanlang|kiriting|bosing|bo'lsa|kerak|xato|mavjud|topilmadi|yuklanmoqda|saqlandi|yuborildi|bu|shu|barcha|hamma|yangi|eski|nomi|soni|qism\w*|o'quvchi\w*|guruh\w*|dars\w*|saqla\w*|yukla\w*|yubor\w*|o'chir\w*|qo'sh\w*|och\w*|yop\w*|savol\w*|javob\w*|natija\w*|vaqt\w*|soat|kun\w*|oy|ism\w*|so'z\w*|matn\w*|rasm\w*|ovoz\w*|ekran\w*|tugma\w*|sahifa\w*|ro'yxat\w*|ustoz\w*|laoshi\w*|test\w*|daraja\w*|baho\w*|vazifa\w*|davomat\w*|to'lov\w*|sozlama\w*|tahrir\w*|nusxa\w*|chiqish|kirish|orqaga|keyingi|oldingi|boshlash|tugatish|to'xtat\w*|davom\w*|tayyor\w*|qidir\w*|tasdiq\w*|bekor|ruxsat\w*|xabar\w*|kanal\w*|bot\w*|e'lon\w*|mashq\w*|o'yin\w*|ball\w*|sinf\w*|jadval\w*|hisobot\w*|sertifikat\w*)\b",re.I)
CODE=re.compile(r"(=>|function\b|\breturn\b|;\s*$|^\s*[.#][\w-]+\s*\{|px\b|rgba?\(|var\(--|https?://|\.js\b|\.css\b|^[\w.-]+$|^[\w-]+:[\w-]+$|\bconst\b|\blet\b|==|\|\||&&|querySelector|getElementById|innerHTML|\bwindow\.|document\.)")
def norm(s): return re.sub(r"\s+"," ",re.sub(r"[‘’`ʻʼ]","'",s)).strip()
EDGE=re.compile(r"^([^A-Za-z\u00C0-\u024F'\"«(]*)([\s\S]*?)([\s:.…!?»)\]]*)$")
out={}
for d in sys.argv[2:]:
  files=[f for f in glob.glob(d+'/**/*',recursive=True) if re.search(r'\.(js|html|jsx|tsx|mjs)$',f) and '/vendor/' not in f and 'mediapipe' not in f and not re.search(r'(data|strokes-\d|chars|examples|parts|i18n-dict|reading)\.js$',f) and 'node_modules' not in f]
  for f in files:
    if re.search(r'(i18n[^/]*\.js|bank-dialogs\.js)$',f): continue
    src=open(f,errors='ignore').read()
    if f.endswith('ppt/index.html'): src='\n'.join(l for l in src.split('\n') if len(l)<20000)
    for m in pat.finditer(src):
      s=m.group(1) or m.group(2) or m.group(3) or ''
      s=re.sub(r'\\u\{([0-9a-fA-F]+)\}',lambda x:chr(int(x.group(1),16)),s);s=re.sub(r'\\u([0-9a-fA-F]{4})',lambda x:chr(int(x.group(1),16)),s);s=s.replace("\\'","'").replace('\\"','"').replace('\\n',' ')
      for part in re.split(r"\$\{(?:[^{}]|\{[^}]*\})*\}",s):
        for seg in re.split(r"<[^>]*>",part):
          t=norm(seg)
          if len(t)<3 or len(t)>400: continue
          if re.search(r"[а-яА-ЯЁё]",t) or re.search(r"[\u4e00-\u9fff]",t) and not re.search(r"[a-z]{3}",t): continue
          if not re.search(r"[A-Za-z]{2}",t) or CODE.search(t): continue
          if not UZ.search(t): continue
          if re.search(r"\|.*\|.*\|",t): continue   # 'uz|ru|en|zh' lug'at qatorlari
          mm=EDGE.match(t); core=mm.group(2) if mm and mm.group(2) else t
          core=re.sub(r"\d+(?:[.,]\d+)?","{n}",core) if re.search(r"\d",core) else core
          if len(core)<3: continue
          out.setdefault(core,set()).add(f)
res={k:sorted(v) for k,v in out.items()}
json.dump(res,open(sys.argv[1],'w'),ensure_ascii=False,indent=0)
print(len(res), sum(len(k) for k in res))
