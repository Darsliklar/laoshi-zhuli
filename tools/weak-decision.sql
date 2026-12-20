-- Serialize decisions for one reminder and acknowledge queueing, not delivery.
do $migration$
declare
  src text := pg_get_functiondef('public._wk_cb(bigint,bigint,text)'::regprocedure);
  lookup text := 'select * into r from weak_req where id = p_id;';
  notice text := 'Guruh chatiga yuborildi';
begin
  if position(lookup in src)=0 or position(notice in src)=0 then
    raise exception 'Unexpected _wk_cb version. Check deployed definition first.';
  end if;
  src := replace(src,lookup,'select * into r from weak_req where id = p_id for update;');
  execute replace(src,notice,'Guruhga yuborish uchun navbatga qo‘yildi');
end $migration$;
