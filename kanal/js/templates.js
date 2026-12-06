// Tayyor shablonlar. {{Maydon}} — shablonni ishlatganda to'ldiriladi.
// {{bugun}}, {{hafta kuni}}, {{yil}} — avtomatik to'ldiriladi.
export const BUILTIN = [
  {
    id: 'b-elon', builtin: true, icon: '📢', name: "E'lon", hint: '1 ta rasm yoki afisha',
    text: "📢 <b>E'LON</b> | 通知\n\n{{Matn}}\n\n📅 Sana: {{Sana}}\n⏰ Vaqt: {{Vaqt}}\n📍 Manzil: {{Manzil}}\n\n#elon #KonfutsiyInstituti",
    buttons: [], opts: {},
  },
  {
    id: 'b-tadbir', builtin: true, icon: '📸', name: 'Tadbir fotoreportaji', hint: "Ko'p rasm — 10 tadan albomlarga bo'linadi",
    text: '🏮 <b>{{Tadbir nomi}}</b>\n\n{{Qisqacha mazmun}}\n\n📅 {{bugun}}\n📍 {{Joy}}\n\n📸 Fotoreportaj 👇\n\n#tadbir #SamDChTI #KonfutsiyInstituti',
    buttons: [], opts: {},
  },
  {
    id: 'b-hsk', builtin: true, icon: '📝', name: 'HSK / HSKK imtihoni', hint: "Ro'yxatdan o'tish tugmasi bilan",
    text: "📝 <b>HSK / HSKK imtihoniga ro'yxatdan o'tish</b> | 汉语水平考试\n\n🗓 Imtihon sanasi: <b>{{Imtihon sanasi}}</b>\n📌 Ro'yxatdan o'tish: {{Oxirgi muddat}} gacha\n🎯 Darajalar: {{Darajalar}}\n💳 To'lov: {{To'lov}}\n📍 Manzil: {{Manzil}}\n\n❗️ O'rinlar soni cheklangan.\n\n#HSK #HSKK #imtihon",
    buttons: [[{ text: "✍️ Ro'yxatdan o'tish", url: 'https://www.chinesetest.cn' }]], opts: {},
  },
  {
    id: 'b-soz', builtin: true, icon: '🀄', name: "Kunning so'zi · 每日一词", hint: 'Kartochka rasmi + audio talaffuz',
    text: "🀄 <b>Kunning so'zi</b> | 每日一词\n\n<b>{{Iyeroglif}}</b>  ·  <i>{{Pinyin}}</i>\n🇺🇿 {{Tarjima}}\n\n📖 Misol:\n{{Misol (xitoycha)}}\n<i>{{Misol (pinyin)}}</i>\n— {{Misol tarjimasi}}\n\n#kunning_sozi #xitoy_tili #HSK",
    buttons: [], opts: {},
  },
  {
    id: 'b-qabul', builtin: true, icon: '🎓', name: 'Kurslarga qabul', hint: 'Afisha + aloqa tugmasi',
    text: "🎓 <b>Xitoy tili kurslariga qabul davom etmoqda!</b> | 招生\n\n📚 Daraja: {{Daraja}}\n🗓 Boshlanish: {{Boshlanish sanasi}}\n⏰ Dars vaqti: {{Dars vaqti}}\n👩‍🏫 O'qituvchi: {{O'qituvchi}}\n\n📞 Ma'lumot uchun: {{Telefon}}\n\n#qabul #xitoy_tili_kursi",
    buttons: [[{ text: "📩 Ro'yxatdan o'tish", url: 'https://t.me/samarkand_confucius_institute' }]], opts: {},
  },
  {
    id: 'b-bayram', builtin: true, icon: '🎊', name: 'Bayram tabrigi', hint: 'Tabrik kartasi yoki video',
    text: "🎊 <b>{{Bayram nomi}}</b> muborak bo'lsin!\n\n{{Tabrik matni}}\n\n🇨🇳 {{Xitoycha tabrik}}\n\nHurmat bilan,\nSamarqand Konfutsiy instituti jamoasi 🏮",
    buttons: [], opts: {},
  },
  {
    id: 'b-video', builtin: true, icon: '🎬', name: 'Video dars', hint: 'Video (50 MB gacha)',
    text: '🎬 <b>Video dars:</b> {{Mavzu}}\n\n{{Tavsif}}\n\n⏱ Davomiyligi: {{Davomiyligi}}\n🎯 Daraja: {{Daraja}}\n\n#video_dars #xitoy_tili',
    buttons: [], opts: {},
  },
  {
    id: 'b-jadval', builtin: true, icon: '📅', name: 'Haftalik reja', hint: 'Jadval rasmi',
    text: '📅 <b>Haftalik tadbirlar rejasi</b> | 本周活动安排\n\n{{Reja (har qatorda bitta tadbir)}}\n\nBarchani taklif qilamiz! 🏮\n\n#reja #tadbirlar',
    buttons: [], opts: {},
  },
  {
    id: 'b-madaniyat', builtin: true, icon: '🏯', name: 'Xitoy madaniyati', hint: 'Bir nechta rasm',
    text: "🏯 <b>{{Mavzu}}</b> | {{Xitoycha nomi}}\n\n{{Matn}}\n\n💡 Bilasizmi? {{Qiziqarli fakt}}\n\n#xitoy_madaniyati #bilasizmi",
    buttons: [], opts: {},
  },
];
