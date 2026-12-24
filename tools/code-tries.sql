-- 🔐 Noto'g'ri kod urinishlarini cheklash: bir IP (IPv6 da /64 tarmoq) dan 15 daqiqada 10 xato → 15 daqiqa blok.
-- Hisob umumiy: Laoshi Zhuli (rest-osbot /code/check) va HSK Xotira (student-auth). Faqat service_role chaqiradi.
-- 1 kundan eski yozuvlar o'chiriladi. Qaytarish — fayl oxirida.
create table public.code_tries(
  id bigint generated always as identity primary key,
  at timestamptz not null default now(),
  net inet not null,
  src text
);
create index code_tries_net on public.code_tries(net, at desc);
alter table public.code_tries enable row level security;
revoke all on public.code_tries from public, anon, authenticated;

create function public._code_net(p_ip text) returns inet language sql immutable as $$
  select case when family(p_ip::inet) = 6 then network(set_masklen(p_ip::inet, 64))::inet else host(p_ip::inet)::inet end;
$$;

-- Blokmi? {blocked, wait (soniya), left}
create function public._code_gate(p_ip text) returns json language plpgsql security definer set search_path = public as $$
declare n inet; c int; first timestamptz;
begin
  if p_ip is null or p_ip = '' then return json_build_object('blocked', false, 'left', 10); end if;
  n := _code_net(p_ip);
  select count(*), min(at) into c, first from (select at from code_tries where net = n and at > now() - interval '15 minutes' order by at desc limit 10) x;
  if c >= 10 then
    return json_build_object('blocked', true, 'wait', greatest(1, ceil(extract(epoch from (first + interval '15 minutes' - now())))::int), 'left', 0);
  end if;
  return json_build_object('blocked', false, 'left', 10 - c);
end $$;

-- Xato urinishni yozish → qolgan urinishlar
create function public._code_fail(p_ip text, p_src text default null) returns json language plpgsql security definer set search_path = public as $$
begin
  if p_ip is null or p_ip = '' then return json_build_object('blocked', false, 'left', 10); end if;
  insert into code_tries(net, src) values (_code_net(p_ip), left(p_src, 20));
  if random() < 0.05 then delete from code_tries where at < now() - interval '1 day'; end if;
  return _code_gate(p_ip);
end $$;

revoke all on function public._code_net(text), public._code_gate(text), public._code_fail(text, text) from public, anon, authenticated;
grant execute on function public._code_gate(text), public._code_fail(text, text) to service_role;

-- ROLLBACK:
-- drop function public._code_fail(text, text), public._code_gate(text), public._code_net(text);
-- drop table public.code_tries;
