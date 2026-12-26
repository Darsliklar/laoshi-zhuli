-- ✍️ QR davomat, ism bilan rejimi: chipta bo'yicha urinishlar (edge funksiya att-name). Mijozga yopiq.
create table if not exists public.att_name_tries (key text primary key, n int not null default 0, sid text, at timestamptz not null default now());
alter table public.att_name_tries enable row level security;
revoke all on public.att_name_tries from anon, authenticated;
create or replace function public._att_name_try(p_key text) returns json language plpgsql security definer set search_path to 'public' as $$
declare r att_name_tries%rowtype;
begin
  insert into att_name_tries(key, n) values (left(p_key, 140), 1) on conflict (key) do update set n = att_name_tries.n + 1 returning * into r;
  if random() < 0.05 then delete from att_name_tries where at < now() - interval '1 day'; end if;
  return json_build_object('n', r.n, 'sid', r.sid);
end $$;
revoke all on function public._att_name_try(text) from public, anon, authenticated;
grant execute on function public._att_name_try(text) to service_role;
