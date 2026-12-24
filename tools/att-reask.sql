-- 🔁 Pauzadagi o'quvchiga «Davom etasizmi?» ni qayta so'rash (2026-12-24). Supabase'da qo'llangan.
alter table public.att_pause add column if not exists reasked_at timestamptz, add column if not exists reask_n int not null default 0;
-- t_att_reask(p_pin, p_id): att_edit huquqi, faqat status='paused', 20 soatda bir marta, botga ulangan o'quvchiga
-- notify_queue'ga xuddi shu ap:<id>:y|p|n tugmali xabar; javobni _att_answer qayta yozadi.
-- t_att_pauses natijasiga p.reasked_at, p.reask_n qo'shildi.
