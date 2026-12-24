-- 🔐 Xavfsizlik auditi 2026-12-24 — Supabase uchun TAYYORLANGAN tuzatishlar.
-- ⚠️ HALI QO'LLANMAGAN. Admin tasdiqlagandan keyin, avval zaxira (pg_get_functiondef) olib qo'llanadi.

-- [L-1] search_path o'zgaruvchan 12 ta funksiya (Supabase advisor: function_search_path_mutable).
-- Xatti-harakat o'zgarmaydi, faqat boshqa sxemadagi bir xil nomli obyekt bilan almashtirish imkoni yopiladi.
alter function public._audit_block() set search_path = public, extensions;
alter function public._battle_from() set search_path = public, extensions;
alter function public._cap(p text) set search_path = public, extensions;
alter function public._code_net(p_ip text) set search_path = public, extensions;
alter function public._day_hours() set search_path = public, extensions;
alter function public._h(x text) set search_path = public, extensions;
alter function public._hzn(x text) set search_path = public, extensions;
alter function public._lt_norm(s text) set search_path = public, extensions;
alter function public._pyn(x text, tones boolean) set search_path = public, extensions;
alter function public._short_name(n text) set search_path = public, extensions;
alter function public._today() set search_path = public, extensions;
alter function public._week() set search_path = public, extensions;

-- [M-6] O'quvchi RPC'lari (issue_cert, my_access, promo_redeem, ... ~70 ta) o'quvchini faqat p_sid orqali taniydi.
-- Reja (alohida bosqich, ilova bilan birga): student_sessions tokenini (student-auth edge function allaqachon beradi)
-- har bir RPC'ga p_tok sifatida qo'shish va _student_by_token(p_tok) = p_sid ni tekshirish. Avval kuzatuv rejimi:
-- token kelmasa ishlayveradi, lekin student_token_miss jadvaliga yoziladi; 2 hafta keyin majburiy qilinadi.
