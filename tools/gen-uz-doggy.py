#!/usr/bin/env python3
"""HSK Xotira'dagi kuchukcha rasmi va buyumlarini O'zbekcha Xotira uchun uz/doggy.js ga ko'chiradi.
HSK Xotira'da kuchukchaga yangi kiyim qo'shilsa, shu skriptni qayta ishga tushiring:  python3 tools/gen-uz-doggy.py"""
import re, os
root = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
s = open(os.path.join(root, 'hsk-xotira/js/app.js'), encoding='utf-8').read()
def cut(a, b):
    i = s.index(a); j = s.index(b, i); return s[i:j]
parts = [
    cut('  function doggy(mood, size, wear) {', '  const dogMood ='),
    cut('  /* Doggy buyumlari:', '\n\n  /* ---- Kunlik vazifalar'),
    re.search(r'^  const TREATS = .*$', s, re.M).group(0),
]
out = ("/* 🐶 Kuchukcha (HSK Xotira'dan avtomatik ko'chirilgan: tools/gen-uz-doggy.py) — rasm va buyumlar.\n"
       "   O'zbekcha Xotira ilovasi uchun: window.UZDOG = { doggy, DOG_ITEMS, DOG_CATS, slotOf, TREATS } */\n"
       "(() => {\n  const ST = null;\n" + '\n'.join(parts) +
       "\n  window.UZDOG = { doggy, DOG_ITEMS, DOG_CATS, slotOf, TREATS };\n})();\n")
open(os.path.join(root, 'uz/doggy.js'), 'w', encoding='utf-8').write(out)
print('uz/doggy.js', len(out))
