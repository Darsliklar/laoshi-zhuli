-- ⏰ Qog'oz test: varaq (PDF) va imtihon xabarlarini rejalashtirish (tools/varaq-send.ts, qogoz/yarim.js). Qayta ishga tushirsa bo'ladi.
-- Faqat yangi obyektlar. Matn va fayl yuborilgach o'chadi. Umumiy pauza (zl_switch) yoqilgan bo'lsa, kutadi.
create table if not exists public.tg_sends(
  id bigserial primary key, teacher_id uuid not null, kind text not null check (kind in ('sheet','exam')), title text not null, target jsonb not null default '{}', items jsonb, caption text, path text, fname text,
  silent boolean not null default false, send_at timestamptz not null, status text not null default 'pending' check (status in ('pending','sending','sent','failed','cancelled')), sent int, result text, created_at timestamptz not null default now(), done_at timestamptz);
create index if not exists tg_sends_due on public.tg_sends(send_at) where status = 'pending';
alter table public.tg_sends enable row level security;
revoke all on public.tg_sends from public, anon, authenticated;
insert into storage.buckets(id,name,public,file_size_limit,allowed_mime_types) values('tg-sends','tg-sends',false,20971520,array['application/pdf']) on conflict (id) do nothing;

create or replace function public._kick_sends() returns void language plpgsql security definer set search_path to 'public','extensions' as $$
declare ck text;
begin
  -- yarmida uzilgani qayta yuborilmaydi (takror xabar ketmasin), ro'yxatda «yuborilmadi» bo'lib ko'rinadi
  update tg_sends set status='failed', result='stuck', done_at=now(), items=null, caption=null where status='sending' and send_at < now() - interval '15 minutes';
  if not exists(select 1 from tg_sends where status='pending' and send_at<=now()) or coalesce((select bool_or(paused) from zl_switch),false) then return; end if;
  select v into ck from app_secrets where k='cron_key';
  perform net.http_post(url := 'https://tpxxsijbrgmtjjynzkqs.supabase.co/functions/v1/varaq-send', body := jsonb_build_object('key',ck,'op','tick'), headers := '{"Content-Type":"application/json"}'::jsonb, timeout_milliseconds := 60000);
end $$;
revoke all on function public._kick_sends() from public, anon, authenticated;
select cron.schedule('tg-sends-tick','* * * * *','select public._kick_sends()');
