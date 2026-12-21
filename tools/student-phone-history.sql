-- Apply after student-phone.sql. Only superseded numbers go into this table.
begin;
create table public.zl_phone_history (
 zhuli_sid text not null,
 version int not null,
 phone text not null,
 removed boolean not null,
 changed_at timestamptz not null default clock_timestamp(),
 primary key (zhuli_sid,version)
);
alter table public.zl_phone_history enable row level security;
revoke all on public.zl_phone_history from public,anon,authenticated,service_role;
grant select on public.zl_phone_history to service_role;
create function public._zl_archive_phone() returns trigger
language plpgsql security definer set search_path=pg_catalog as $$
begin
 insert into public.zl_phone_history(zhuli_sid,version,phone,removed)
 values(old.zhuli_sid,old.version,old.phone,new.phone is null);
 return new;
end $$;
revoke all on function public._zl_archive_phone() from public,anon,authenticated;
create trigger zl_archive_phone after update of phone on public.zl_student_phone
 for each row when (old.phone is not null and old.phone is distinct from new.phone)
 execute function public._zl_archive_phone();
commit;
