-- 📣 Kanalga (@xiaogou_hsk) obuna uchun bir martalik mukofot: 200 XP + «Kanal do'sti» nishoni.
-- A'zolikni bot (chinese-content-manager/worker/rest.js, /kanal) Telegram'dan tekshiradi va _channel_reward ni service_role bilan chaqiradi.
-- Bir o'quvchi — bir marta, bir Telegram hisobi — bir marta. Sahifa faqat holatni o'qiydi (student_channel_status).
-- Qaytarish: drop function public._channel_reward(bigint); drop function public.student_channel_status(text); drop table public.channel_rewards;
create table if not exists public.channel_rewards (
  student_id text primary key,
  chat_id bigint not null unique,
  gift_id bigint,
  granted_at timestamptz not null default now()
);
alter table public.channel_rewards enable row level security;
revoke all on public.channel_rewards from anon, authenticated;

create or replace function public._channel_reward(p_chat bigint) returns json
language plpgsql security definer set search_path to 'public' as $$
declare s record; gid bigint;
begin
  select x.id, x.group_code, x.name, x.frozen_at into s from student_tg t join students x on x.id = t.student_id where t.chat_id = p_chat limit 1;
  if s.id is null then return json_build_object('st', 'no_link'); end if;
  if s.frozen_at is not null then return json_build_object('st', 'frozen'); end if;
  insert into channel_rewards(student_id, chat_id) values (s.id, p_chat) on conflict do nothing;
  if not found then
    return json_build_object('st', case when exists(select 1 from channel_rewards where student_id = s.id) then 'already' else 'chat_used' end, 'name', s.name);
  end if;
  insert into gifts(group_code, student_id, from_name, kind, amount, badge, msg)
    values (s.group_code, s.id, 'Doggy', 'xp', 200, '📣 Kanal do''sti', 'Kanalimizga obuna bo''lganingiz uchun rahmat! 谢谢你！') returning id into gid;
  update channel_rewards set gift_id = gid where student_id = s.id;
  return json_build_object('st', 'granted', 'name', s.name, 'xp', 200);
end $$;
revoke all on function public._channel_reward(bigint) from public, anon, authenticated;
grant execute on function public._channel_reward(bigint) to service_role;

create or replace function public.student_channel_status(p_sid text) returns json
language plpgsql stable security definer set search_path to 'public' as $$
begin
  if not exists(select 1 from students where id = p_sid) then raise exception 'no_student'; end if;
  return json_build_object('done', exists(select 1 from channel_rewards where student_id = p_sid),
    'linked', exists(select 1 from student_tg where student_id = p_sid and chat_id is not null),
    'bot', (select v from app_secrets where k = 'bot_username'), 'xp', 200);
end $$;
revoke all on function public.student_channel_status(text) from public;
grant execute on function public.student_channel_status(text) to anon, authenticated, service_role;
