#!/usr/bin/env python3
"""database.rules.json ni yaratadi. Qoidalarni shu yerda o'zgartiring va qayta ishga tushiring:
    python3 tools/build-rules.py
Firebase Rules'da funksiya yo'q, shuning uchun takrorlanadigan shartlar shu yerda satr sifatida yig'iladi."""
import json, os

def tch(uid='auth.uid'):
    return f"root.child('teachers').child({uid})"

# faol laoshi (yoki admin)
T = f"(auth != null && {tch()}.exists() && {tch()}.child('active').val() !== false)"
# faol administrator
ADM = f"(auth != null && {tch()}.child('role').val() === 'admin' && {tch()}.child('active').val() !== false)"

# 💰 to'lovlarga ruxsat berilgan xodim (Kabinet → Xodimlar → panelAccess/<uid>/pay = 'allow'), cd33b16 da qo'shilgan
PAYX = f"(auth != null && {tch()}.child('active').val() !== false && root.child('panelAccess').child(auth.uid).child('pay').val() === 'allow')"
ADMPAY = f"({ADM} || {PAYX})"

def grp(g):
    return f"root.child('groups').child({g})"

def MG(g):
    """g guruhini boshqara oladi: egasi, hamkor laoshi yoki admin"""
    return f"({T} && ({grp(g)}.child('ownerUid').val() === auth.uid || {grp(g)}.child('members').child(auth.uid).val() === true || {ADM}))"

def OWN(g):
    return f"({T} && ({grp(g)}.child('ownerUid').val() === auth.uid || {ADM}))"

def att(g, k, path):
    return f"root.child('attendance').child({g}).child({k}).child('{path}')"

# ---------------------------------------------------------------- tests (Laoshi) yordamchilari
def test(tid):
    return f"root.child('tests').child({tid})"

def MT(tid):
    """testni boshqara oladi: egasi yoki admin"""
    return f"({T} && ({test(tid)}.child('ownerUid').val() === auth.uid || {ADM}))"

def MTnew(tid, up):
    """yangi holatdagi test egasi (test va kalit bir vaqtda yozilganda). up — newData dan ildizgacha .parent() zanjiri"""
    return f"({T} && ({test(tid)}.child('ownerUid').val() === auth.uid || newData{up}.child('tests').child({tid}).child('ownerUid').val() === auth.uid || {ADM}))"

rules = {
  "rules": {
    # -------------------------------------------------- tizim va hisoblar
    "system": {
      ".read": True,
      "bootstrapped": { ".write": f"auth != null && (!data.exists() || {ADM})" }
    },
    "teachers": {
      # 🔐 audit 2026-12-24: ro'yxatdan o'tish (sign-up) ochiq — har qanday yangi hisob emas, faqat faol xodim o'qiydi
      ".read": T,
      "$uid": {
        ".read": "auth != null && auth.uid === $uid",
        # 1) eng birinchi foydalanuvchi o'zini admin qiladi (tizim bo'sh bo'lsa)
        # 2) admin har qanday hisobni o'zgartiradi
        # 3) laoshi faqat o'z ismini o'zgartira oladi — rol va holatni EMAS
        ".write": (f"auth != null && ("
                   f"(auth.uid === $uid && !data.exists() && !root.child('system').child('bootstrapped').exists() && !root.child('teachers').exists()) || "
                   f"{ADM} || "
                   f"(auth.uid === $uid && data.exists() && newData.exists() && newData.child('role').val() === data.child('role').val() "
                   f"&& newData.child('active').val() === data.child('active').val() && newData.child('email').val() === data.child('email').val()))"),
        ".validate": "!newData.exists() || (newData.child('name').isString() && (newData.child('role').val() === 'admin' || newData.child('role').val() === 'teacher'))"
      }
    },
    "announcements": { ".read": T, "$id": { ".write": ADM } },
    "logs": {
      ".read": ADM, ".indexOn": ["at"],
      "$id": {
        ".write": f"({T} && !data.exists() && newData.child('byUid').val() === auth.uid) || {ADM}"
      }
    },
    "trash": {
      ".read": ADM,
      "$owner": {
        ".read": "auth != null && auth.uid === $owner",
        ".write": f"{T} && (auth.uid === $owner || {ADM})"
      }
    },
    "logins": {
      ".read": ADM,
      "$uid": {
        ".read": "auth != null && auth.uid === $uid",
        ".write": f"{T} && (auth.uid === $uid || {ADM})"
      }
    },

    # -------------------------------------------------- guruhlar (umumiy)
    "groups": {
      ".read": T,
      ".indexOn": ["ownerUid"],
      "$gid": {
        # admin boshqa laoshi nomiga ham yaratadi (eski bazadan ko'chirishda kerak)
        ".write": f"{T} && ((!data.exists() && (newData.child('ownerUid').val() === auth.uid || {ADM})) || (data.exists() && (data.child('ownerUid').val() === auth.uid || {ADM})))",
        ".validate": "newData.hasChildren(['name', 'ownerUid']) && newData.child('name').isString() && newData.child('name').val().length <= 200",
        # hamkor laoshilar nom/izoh/arxivni o'zgartira oladi (egasi va hamkorlar ro'yxatini emas)
        "name": { ".write": MG("$gid") },
        "note": { ".write": MG("$gid") },
        "archived": { ".write": MG("$gid") }
      }
    },
    "groupStudents": {
      "$gid": {
        # to'lov ruxsati bor xodim barcha guruh o'quvchilarini ko'radi (to'lovlar jadvali uchun)
        ".read": f"({T} && ({grp('$gid')}.child('ownerUid').val() === auth.uid || {grp('$gid')}.child('members').child(auth.uid).val() === true || {ADMPAY}))",
        ".write": f"{MG('$gid')} || ({T} && newData.parent().parent().child('groups').child($gid).child('ownerUid').val() === auth.uid)",
        "$sid": { ".validate": "!newData.exists() || (newData.child('name').isString() && newData.child('code').isString())" }
      }
    },
    "roster": {
      "$gid": {
        ".write": f"{OWN('$gid')} || ({T} && newData.parent().parent().child('groups').child($gid).child('ownerUid').val() === auth.uid)",
        "_owner": {},
        "$hash": {
          # 🔐 o'quvchi kodi endi server orqali tekshiriladi (rest-osbot /code/check, 10 xato/15 daq); ochiq o'qish yopildi
          ".read": MG("$gid"),
          ".write": MG("$gid"),
          ".validate": "!newData.exists() || newData.child('s').isString()"
        }
      }
    },

    # kodlar indeksi: o'quvchi faqat kodi bilan o'z guruhini topadi
    "codes": {
      "$h": {
        # faqat faol xodim (yangi kod band emasligini tekshirish uchun); o'quvchi — /code/check orqali
        ".read": T,
        ".write": (f"{T} && ("
                   "(data.exists() && (root.child('groups').child(data.child('g').val()).child('ownerUid').val() === auth.uid || root.child('groups').child(data.child('g').val()).child('members').child(auth.uid).val() === true)) || "
                   "(newData.exists() && (root.child('groups').child(newData.child('g').val()).child('ownerUid').val() === auth.uid || root.child('groups').child(newData.child('g').val()).child('members').child(auth.uid).val() === true "
                   "|| newData.parent().parent().child('groups').child(newData.child('g').val()).child('ownerUid').val() === auth.uid)) || "
                   f"{ADM})"),
        ".validate": "!newData.exists() || newData.child('g').isString()"
      }
    },

    # -------------------------------------------------- davomat
    "attendance": {
      "$gid": {
        ".read": MG("$gid"),
        "$k": {
          ".write": MG("$gid"),
          "meta": { ".read": True },
          "rec": {
            "$sid": {
              ".read": True,
              # o'quvchi o'zini QR orqali belgilaydi: faqat bir marta, dars ochiq bo'lsa, kod (xesh) va chipta to'g'ri bo'lsa,
              # vaqt — server vaqti, kechikish chegarasidan keyin faqat "kechikdi"
              ".write": ("!data.exists() && newData.child('via').val() === 'qr' "
                         f"&& {att('$gid','$k','meta')}.child('open').val() === true "
                         f"&& (!{att('$gid','$k','meta')}.child('closeAt').exists() || now < {att('$gid','$k','meta')}.child('closeAt').val()) "
                         "&& newData.child('h').isString() && newData.child('tk').isString() "
                         "&& root.child('roster').child($gid).child(newData.child('h').val()).child('s').val() === $sid "
                         "&& root.child('roster').child($gid).child(newData.child('h').val()).child('n').val() === newData.child('n').val() "
                         "&& root.child('attTickets').child($gid).child($k).child(newData.child('tk').val()).child('at').val() > now - 300000 "
                         "&& newData.child('at').val() === now "
                         "&& (newData.child('st').val() === 'l' || (newData.child('st').val() === 'p' "
                         f"&& now <= {att('$gid','$k','meta')}.child('startedAt').val() + {att('$gid','$k','meta')}.child('lateMin').val() * 60000))"),
              ".validate": "!newData.exists() || (newData.hasChildren(['st', 'at', 'via']) && newData.child('st').isString() && newData.child('st').val().matches(/^[plae]$/))"
            }
          }
        }
      }
    },
    # -------------------------------------------------- to'lovlar (administrator yoki to'lov ruxsati berilgan xodim)
    "payments": {
      ".read": ADMPAY, ".write": ADMPAY,
      "$month": {
        ".validate": "$month.matches(/^[0-9]{4}-[0-9]{2}$/)",
        "$gid": {
          "_fee": { ".validate": "newData.isNumber() && newData.val() >= 0" },
          "$sid": {
            ".validate": ("$sid === '_fee' || !newData.exists() || (newData.child('st').isString() && newData.child('st').val().matches(/^(paid|part|none|free)$/) "
                          "&& (!newData.child('amt').exists() || (newData.child('amt').isNumber() && newData.child('amt').val() >= 0)) "
                          "&& (!newData.child('note').exists() || (newData.child('note').isString() && newData.child('note').val().length <= 1000)) "
                          "&& (!newData.child('date').exists() || newData.child('date').val().matches(/^[0-9]{4}-[0-9]{2}-[0-9]{2}$/)))")
          }
        }
      }
    },
    "payCfg": {
      ".read": ADMPAY, ".write": ADMPAY,
      "groups": { "$gid": { ".validate": "newData.isNumber() && newData.val() >= 0" } }
    },
    "attTokens": {
      "$gid": { ".read": MG("$gid"), ".write": MG("$gid") }
    },
    "attTickets": {
      "$gid": {
        ".write": MG("$gid"),
        "$k": {
          "$tid": {
            ".write": ("!data.exists() && newData.child('at').val() === now && newData.child('t').isString() "
                       f"&& {att('$gid','$k','meta')}.child('open').val() === true "
                       "&& (newData.child('t').val() === root.child('attTokens').child($gid).child($k).child('cur').val() "
                       "|| newData.child('t').val() === root.child('attTokens').child($gid).child($k).child('prev').val())")
          }
        }
      }
    },
  }
}

# Laoshi (test + hanzi) qoidalari alohida faylda
extra = os.path.join(os.path.dirname(__file__), 'rules-laoshi.py')
if os.path.exists(extra):
    ns = {'T': T, 'ADM': ADM, 'MG': MG, 'OWN': OWN, 'MT': MT, 'MTnew': MTnew, 'test': test, 'tch': tch}
    exec(open(extra, encoding='utf-8').read(), ns)
    rules['rules'].update(ns['LAOSHI_RULES'])

# Panel rights are independent of Firebase admin and group membership.
manager = f"({ADM} || ({T} && (root.child('panelRoles').child(auth.uid).val() === 'director' || root.child('panelRoles').child(auth.uid).val() === 'moderator')))"
state = "(newData.val() === 'ack' || newData.val() === 'done') && (!data.exists() || data.val() !== 'done')"
rules['rules'].update({
 "panelRoles":{".read":ADM,"$uid":{".read":f"{T} && auth.uid === $uid",".write":ADM,".validate":"newData.val() === 'director' || newData.val() === 'moderator' || newData.val() === 'teacher'"}},
 "diary":{"$gid":{".read":MG("$gid"),"$sid":{"$day":{
  ".write":MG("$gid")+" && root.child('groupStudents').child($gid).child($sid).exists() && newData.exists()",
  ".validate":"$day.matches(/^[0-9]{4}-[0-9]{2}-[0-9]{2}(_[234])?$/) && newData.hasChildren(['by','grade','note','work','at']) && newData.child('by').val() === auth.uid && newData.child('at').val() === now",
  "grade":{".validate":"newData.isString() && newData.val().matches(/^[1-5]?$/)"},
  "work":{".validate":"newData.isString() && newData.val().length <= 800"},
  "note":{".validate":"newData.isString() && newData.val().length <= 800"}
 }}}},
 "outbox":{"$sender":{".read":f"{manager} && auth.uid === $sender","$id":{".write":f"{manager} && auth.uid === $sender && !data.exists() && newData.child('by').val() === auth.uid"}}},
 "inbox":{"$uid":{".read":f"{T} && $uid === auth.uid","$id":{
  ".write":f"{manager} && !data.exists() && newData.child('by').val() === auth.uid && !newData.child('state').exists()",
  ".validate":"newData.hasChildren(['by','text','due','at']) && newData.child('text').isString() && newData.child('text').val().length <= 900 && newData.child('due').isString()",
  "state":{".write":f"{T} && auth.uid === $uid && data.parent().exists() && {state}"}
 }}},
 "receipts":{"$sender":{".read":f"{manager} && auth.uid === $sender","$id":{"$uid":{".write":f"{T} && auth.uid === $uid && root.child('inbox').child($uid).child($id).child('by').val() === $sender && {state}"}}}}
})

# Per-user choices can restrict existing group rights, never grant group membership.
R = rules['rules']
R['panelAccess']={'.read':ADM,'$uid':{'.read':f'{T} && auth.uid === $uid','.write':ADM,'$key':{'.validate':"($key === 'diary' || $key === 'editDiary' || $key === 'postNotice' || $key === 'pay') && (newData.val() === 'allow' || newData.val() === 'deny' || newData.val() === 'defaults')"}}}
def perm(k): return f"root.child('panelAccess').child(auth.uid).child('{k}').val()"
for name in ['diary','editDiary']:
    path=R['diary']['$gid'] if name=='diary' else R['diary']['$gid']['$sid']['$day']
    field='.read' if name=='diary' else '.write'
    path[field]=f"({path[field]}) && ({ADM} || ({perm('diary')} !== 'deny' && {perm(name)} !== 'deny'))"
post=f"({ADM} || ({T} && ({perm('postNotice')} === 'allow' || ({perm('postNotice')} !== 'deny' && {manager}))))"
for node in [R['outbox']['$sender'],R['outbox']['$sender']['$id'],R['inbox']['$uid']['$id'],R['receipts']['$sender']]:
    for field in ['.read','.write']:
        if field in node: node[field]=node[field].replace(manager,post)
# Session cutoffs are written only by the verified admin service.
R['staffOnline']={'.read':ADM,'$uid':{'$tab':{
 '.write':f"auth != null && auth.uid === $uid && (!newData.exists() || {T})",
 '.validate':"newData.hasChildren(['at','page','device']) && newData.child('at').val() === now",
 'at':{'.validate':'newData.isNumber()'},
 'device':{'.validate':'newData.isString() && newData.val().length <= 50'},
 'page':{'.validate':'newData.isString() && newData.val().length <= 50'},
 '$other':{'.validate':False}}}}
# 🔐 B-2: qurilma tasdig'i serverda. secCfg/gate === true bo'lsa, xodim faqat Worker tasdiqlagan kirish (secOk/<uid>/<auth_time>) bilan ishlaydi.
# secOk va secCfg ni faqat server yozadi. Favqulodda holatda: Firebase konsolida secCfg/gate ni false qiling — hammasi avvalgidek ishlaydi.
GATE = ("(root.child('secCfg/gate').val() !== true || !root.child('teachers/' + auth.uid).exists() "
        "|| root.child('secOk/' + auth.uid + '/' + auth.token.auth_time).exists())")
OPEN = {('teachers', '$uid', '.read'), ('staffOnline', '$uid', '$tab', '.write')}   # tasdiqdan oldin ham kerak: o'z profili va «onlayn» belgisi
def guard(tree, path=()):
    for key, value in tree.items():
        if isinstance(value,dict): guard(value, path+(key,))
        elif key in ('.read','.write') and isinstance(value,str) and 'auth' in value:
            tree[key]="(auth === null || !root.child('staffCutoff').child(auth.uid).exists() || auth.token.auth_time * 1000 > root.child('staffCutoff').child(auth.uid).val()) && "+("" if path+(key,) in OPEN else "(auth === null || "+GATE+") && ")+"("+value+")"
# Personal organization never changes test visibility or ownership.
R['taskShelf']={'$uid':{
 '.read':f"{T} && auth.uid === $uid",'.write':f"{T} && auth.uid === $uid",
 'folders':{'$folder':{
   '.validate':"$folder.matches(/^f_[a-zA-Z0-9_-]+$/) && newData.hasChildren(['name','parent'])",
   'name':{'.validate':"newData.isString() && newData.val().length > 0 && newData.val().length <= 60"},
   'parent':{'.validate':"newData.isString() && newData.val().matches(/^[A-Za-z0-9_-]{0,60}$/) && newData.val() !== $folder"},
   '$other':{'.validate':False}}},
 'items':{'$test':{'.validate':"newData.isString() && newData.val().matches(/^[A-Za-z0-9_-]{1,60}$/)"}},
 'fav':{'$test':{'.validate':"newData.val() === true"}},
 'recent':{'$test':{'.validate':"newData.val() === now"}},
 '$other':{'.validate':False}}}
R['libraryShelf']={'.read':T,'$test':{'.write':ADM,'.validate':"root.child('tests').child($test).child('shared').val() === true && (newData.val() === 'general' || newData.val() === 'approved' || newData.val() === 'sample')"}}
guard(R)
R['staffCutoff']={'$uid':{'.read':'auth != null && auth.uid === $uid'}}
R['secOk']={'$uid':{'.read':'auth != null && auth.uid === $uid'}}
R['secCfg']={'gate':{'.read':'auth != null'}}
out = os.path.join(os.path.dirname(__file__), '..', 'database.rules.json')
with open(out, 'w', encoding='utf-8') as f:
    json.dump(rules, f, ensure_ascii=False, indent=2)
print('OK →', os.path.normpath(out))
