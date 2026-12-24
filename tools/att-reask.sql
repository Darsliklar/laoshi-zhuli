-- 🔁 Pauzadagi o'quvchiga «Davom etasizmi?» ni qayta so'rash (2026-12-24). Supabase'da qo'llangan.
alter table public.att_pause add column if not exists reasked_at timestamptz, add column if not exists reask_n int not null default 0;
-- t_att_reask(p_pin, p_id): att_edit huquqi, faqat status='paused', 20 soatda bir marta, botga ulangan o'quvchiga
-- notify_queue'ga xuddi shu ap:<id>:y|p|n tugmali xabar; javobni _att_answer qayta yozadi.
-- t_att_pauses natijasiga p.reasked_at, p.reask_n qo'shildi.

-- 2026-12-24 (2): att_pause.reason/reason_at + _att_reason(id,chat,kod) — bot p/n javobidan keyin sabab so'raydi (ar:ID:kod).
-- _cap(name) — xabarlarda ism bosh harf bilan. _att_reask_one(id,force); t_att_reask(pin,id,force default false);
-- t_att_reask_all(pin,force default false) -> {sent,soon,no_tg}. Kabinet: «🔁 Hammadan qayta so'rash», bugun so'ralganga «baribir yuborish».

-- 2026-12-24 (3): ⚠️ pauzadan oldin ogohlantirish (att_stats.warn_at, streak = n-1, 09:00–20:00, _day_hours()),
-- 🎉 _att_welcome(id) — avto-qaytganga o'tkazib yuborilgan darslar (lesson_log, #dars/<token>) + #review tugmasi,
-- att_pause.last_seen/welcomed_at; _att_reason: «qiyin» 30 kunda >=2 -> guruh ustoziga signal (att_hard_alert, 14 kunda 1).
-- t_att_pauses: risk, reasons (oy x sabab), hard. 📊 _student_week_text/_student_weekly — yakshanba hsk-weekly cron ichida.
-- 2026-12-24 (4): _att_answer: 'y' (kelaman / qaytaman) bosilsa reason va reason_at tozalanadi — adashib tanlangan sabab hisobotda qolmaydi.
