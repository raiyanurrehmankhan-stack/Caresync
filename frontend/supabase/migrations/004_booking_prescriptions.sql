begin;
grant create on schema public to caresync_runtime;
create function public.care_book_appointment(p_doctor uuid,p_start timestamptz,p_location text)
returns jsonb language plpgsql security definer set search_path='' as $$
declare p public.profiles:=app.require_role(array['patient']::app.role[]); a public.appointments;
  local_start timestamp := p_start at time zone 'Asia/Karachi';
begin
  if not exists(select 1 from public.doctors where id=p_doctor and hospital_id=p.hospital_id and active) then
    raise sqlstate 'PT404' using message='Not found.'; end if;
  if p_start<=now() or p_start>now()+interval '60 days' or extract(dow from local_start) not between 1 and 6
    or extract(minute from local_start) not in (0,30) or extract(second from local_start)<>0
    or local_start::time<'09:00' or (local_start+interval '30 minutes')::time>'17:00'
    or not exists(select 1 from public.doctor_schedule_rules where hospital_id=p.hospital_id and doctor_id=p_doctor
      and weekday=extract(dow from local_start) and location=p_location and local_start::time>=start_time
      and (local_start+interval '30 minutes')::time<=end_time) then
    raise sqlstate 'PT400' using message='Choose an available appointment slot.';
  end if;
  insert into public.appointments(hospital_id,doctor_id,patient_id,start_at,location,fee_paisa,video_room_token)
    select p.hospital_id,p_doctor,app.patient_id(),p_start,p_location,booking_fee_paisa,encode(extensions.gen_random_bytes(24),'hex')
    from public.hospital_settings where hospital_id=p.hospital_id returning * into a;
  if a.id is null then raise sqlstate 'PT409' using message='Hospital settings unavailable.'; end if;
  perform app.audit(p.hospital_id,'book','appointment',a.id);
  return to_jsonb(a)-'video_room_token';
exception when unique_violation then raise sqlstate 'PT409' using message='That slot was just booked. Choose another time.';
end $$;
create function public.care_cancel_appointment(p_id uuid) returns jsonb
language plpgsql security definer set search_path='' as $$
declare p public.profiles:=app.require_role(array['patient']::app.role[]); a public.appointments;
begin
  select * into a from public.appointments where id=p_id and patient_id=app.patient_id() for update;
  if a.id is null then raise sqlstate 'PT404'; end if;
  if a.status<>'booked' or a.start_at-now()<interval '1 hour' then raise sqlstate 'PT409'; end if;
  update public.appointments set status='cancelled' where id=a.id returning * into a;
  perform app.audit(p.hospital_id,'cancel','appointment',a.id); return to_jsonb(a)-'video_room_token';
end $$;
create function public.care_list_appointments() returns jsonb language plpgsql security definer set search_path='' as $$
declare p public.profiles:=app.require_role(array['patient','doctor']::app.role[]); result jsonb;
begin
  select coalesce(jsonb_agg(to_jsonb(a)-'video_room_token' order by a.start_at),'[]') into result
    from (select * from public.appointments order by start_at desc limit 200) a;
  perform app.audit(p.hospital_id,'list','appointment'); return result;
end $$;
create function public.care_consultation(p_id uuid,p_complete boolean default false) returns jsonb
language plpgsql security definer set search_path='' as $$
declare p public.profiles:=app.require_role(array['doctor']::app.role[]); a public.appointments; patient_data jsonb;
begin
  select * into a from public.appointments where id=p_id and doctor_id=app.doctor_id() for update;
  if a.id is null then raise sqlstate 'PT404'; end if;
  if p_complete then
    if a.status<>'booked' then raise sqlstate 'PT409'; end if;
    update public.appointments set status='completed' where id=p_id returning * into a;
  end if;
  select to_jsonb(x)-'contact_email' into patient_data from public.patients x where id=a.patient_id;
  perform app.audit(p.hospital_id,case when p_complete then 'complete' else 'read' end,'appointment',a.id);
  return jsonb_build_object('appointment',to_jsonb(a)-'video_room_token','patient',patient_data);
end $$;
create function public.care_call(p_id uuid) returns jsonb language plpgsql security definer set search_path='' as $$
declare p public.profiles:=app.require_role(array['doctor','patient']::app.role[]); a public.appointments;
begin
  select * into a from public.appointments where id=p_id;
  if a.id is null then raise sqlstate 'PT404'; end if;
  if a.status not in ('booked','completed') or now()<a.start_at-interval '10 min'
    or now()>a.start_at+interval '150 min' then raise sqlstate 'PT403' using message='Call is not available.'; end if;
  perform app.audit(p.hospital_id,'join','appointment',a.id);
  return jsonb_build_object('roomToken',a.video_room_token,'closesAt',a.start_at+interval '150 min');
end $$;
-- Availability deliberately exposes no booked patient identifiers. Migration owner performs the aggregate.
create function public.care_slots(p_doctor uuid,p_week date) returns jsonb language plpgsql security definer
set search_path='' as $$
declare p public.profiles:=app.require_role(array['patient','doctor','hospital_admin']::app.role[]); result jsonb;
begin
  if not exists(select 1 from public.doctors where id=p_doctor and hospital_id=p.hospital_id and active
    and (p.role<>'doctor' or user_id=p.user_id)) then raise sqlstate 'PT404'; end if;
  if p_week<(now() at time zone 'Asia/Karachi')::date-6 or p_week>(now() at time zone 'Asia/Karachi')::date+60 then
    raise sqlstate 'PT400'; end if;
  select coalesce(jsonb_agg(jsonb_build_object('startAt',q.at,'location',q.location) order by q.at,q.location),'[]')
  into result from (select distinct (d.day::date+s.start_time+n*interval '30 min') at time zone 'Asia/Karachi' as at,
    s.location from generate_series(p_week::timestamp,(p_week+6)::timestamp,interval '1 day') d(day)
    join public.doctor_schedule_rules s on s.weekday=extract(dow from d.day) and s.doctor_id=p_doctor
    cross join generate_series(0,15) n where s.hospital_id=p.hospital_id
    and s.start_time+(n+1)*interval '30 min'<=s.end_time) q
    where q.at>now() and q.at<=now()+interval '60 days' and not exists(select 1 from public.appointments a
      where a.hospital_id=p.hospital_id and a.doctor_id=p_doctor and a.start_at=q.at and a.status<>'cancelled');
  return result;
end $$;
create function public.care_draft(p_appointment uuid) returns jsonb
language plpgsql security definer set search_path='' as $$
declare p public.profiles:=app.require_role(array['doctor']::app.role[]); a public.appointments; rx public.prescriptions;
 code text; chars constant text:='ABCDEFGHJKLMNPQRSTUVWXYZ23456789'; bytes bytea;
begin
  select * into a from public.appointments where id=p_appointment and doctor_id=app.doctor_id() for update;
  if a.id is null then raise sqlstate 'PT404'; end if;
  if a.status<>'booked' then raise sqlstate 'PT409'; end if;
  if exists(select 1 from public.prescriptions where appointment_id=a.id) then raise sqlstate 'PT409'; end if;
  for attempt in 1..8 loop
    bytes:=extensions.gen_random_bytes(8); code:='RX-';
    for k in 0..7 loop
      if k=4 then code:=code||'-'; end if;
      code:=code||substr(chars,(get_byte(bytes,k)%32)+1,1);
    end loop;
    insert into public.prescriptions(hospital_id,appointment_id,doctor_id,patient_id,code)
      values(p.hospital_id,a.id,a.doctor_id,a.patient_id,code) on conflict on constraint prescriptions_code_key do nothing returning * into rx;
    if rx.id is not null then exit; end if;
  end loop;
  if rx.id is null then raise sqlstate 'PT409' using message='Please try again.'; end if;
  perform app.audit(p.hospital_id,'create','prescription',rx.id); return to_jsonb(rx);
end $$;
create function public.care_save_draft(p_id uuid,p_version int,p_items jsonb,p_note text) returns jsonb
language plpgsql security definer set search_path='' as $$
declare p public.profiles:=app.require_role(array['doctor']::app.role[]); rx public.prescriptions; item jsonb;
begin
  select * into rx from public.prescriptions where id=p_id and doctor_id=app.doctor_id() for update;
  if rx.id is null then raise sqlstate 'PT404'; end if;
  if rx.status<>'draft' or rx.version<>p_version then raise sqlstate 'PT409'; end if;
  if jsonb_typeof(p_items)<>'array' or jsonb_array_length(p_items)>50 then raise sqlstate 'PT400'; end if;
  delete from public.prescription_items where prescription_id=rx.id;
  for item in select value from jsonb_array_elements(p_items) loop
    if not exists(select 1 from public.medicines where id=(item->>'medicineId')::uuid and active) then
      raise sqlstate 'PT404'; end if;
    insert into public.prescription_items(hospital_id,prescription_id,medicine_id,dose,frequency,duration,quantity)
      values(p.hospital_id,rx.id,(item->>'medicineId')::uuid,item->>'dose',item->>'frequency',item->>'duration',
        (item->>'quantity')::int);
  end loop;
  update public.prescriptions set note=p_note,version=version+1 where id=rx.id returning * into rx;
  perform app.audit(p.hospital_id,'update','prescription',rx.id); return to_jsonb(rx);
end $$;
create function app.rx_conflicts(p_id uuid) returns jsonb language sql stable security invoker set search_path='' as $$
 with names as (select lower(btrim(m.generic_name)) as name from public.prescription_items i
  join public.medicines m on m.id=i.medicine_id where i.prescription_id=p_id),
 allergies as (select lower(btrim(x)) as name from public.prescriptions r join public.patients p on p.id=r.patient_id
  cross join unnest(p.allergies) x where r.id=p_id),
 conflicts as (select 'allergy' as kind,a.name as left_name,n.name as right_name from allergies a join names n
  on a.name=n.name union select rule.kind,rule.left_name,rule.right_name from public.interaction_rules rule
  where rule.active and exists(select 1 from names n where n.name=rule.right_name) and
  ((rule.kind='allergy' and exists(select 1 from allergies a where a.name=rule.left_name)) or
   (rule.kind='interaction' and exists(select 1 from names n where n.name=rule.left_name))))
 select coalesce(jsonb_agg(to_jsonb(conflicts)),'[]') from conflicts
$$;
revoke all on function app.rx_conflicts(uuid) from public,anon,authenticated;
grant execute on function app.rx_conflicts(uuid) to caresync_runtime;
create function public.care_check_rx(p_id uuid) returns jsonb language plpgsql security definer set search_path='' as $$
declare p public.profiles:=app.require_role(array['doctor']::app.role[]);
begin
  if not exists(select 1 from public.prescriptions where id=p_id and doctor_id=app.doctor_id()) then
    raise sqlstate 'PT404'; end if;
  perform app.audit(p.hospital_id,'check','prescription',p_id); return app.rx_conflicts(p_id);
end $$;
create function public.care_issue_prescription(p_id uuid,p_version int,p_override text default null) returns jsonb
language plpgsql security definer set search_path='' as $$
declare p public.profiles:=app.require_role(array['doctor']::app.role[]); rx public.prescriptions;
  order_row public.pharmacy_orders; n bigint; days int;
begin
  select * into rx from public.prescriptions where id=p_id and doctor_id=app.doctor_id() for update;
  if rx.id is null then raise sqlstate 'PT404'; end if;
  if rx.status<>'draft' or rx.version<>p_version or not exists(select 1 from public.prescription_items
    where prescription_id=rx.id) then raise sqlstate 'PT409'; end if;
  if jsonb_array_length(app.rx_conflicts(rx.id))>0 and coalesce(length(btrim(p_override)),0)<10 then
    raise sqlstate 'PT409' using message='An allergy or danger interaction requires a documented override.'; end if;
  select rx_validity_days into days from public.hospital_settings where hospital_id=p.hospital_id;
  insert into public.pharmacy_token_counters(hospital_id,next_number) values(p.hospital_id,2)
    on conflict(hospital_id) do update set next_number=public.pharmacy_token_counters.next_number+1
    returning next_number-1 into n;
  update public.prescriptions set status='ready_for_pickup',issued_at=now(),valid_until=now()+days*interval '1 day',
    override_reason=nullif(btrim(p_override),''),version=version+1 where id=rx.id returning * into rx;
  insert into public.pharmacy_orders(hospital_id,prescription_id,token) values(p.hospital_id,rx.id,
    'PH-'||lpad(n::text,greatest(4,length(n::text)),'0')) returning * into order_row;
  insert into public.dispense_lines(hospital_id,order_id,item_id)
    select p.hospital_id,order_row.id,id from public.prescription_items where prescription_id=rx.id;
  perform app.audit(p.hospital_id,case when p_override is null then 'issue' else 'issue_override' end,'prescription',rx.id);
  return jsonb_build_object('prescription',to_jsonb(rx),'order',to_jsonb(order_row));
end $$;
create function public.care_read_rx(p_id uuid default null) returns jsonb language plpgsql security definer
set search_path='' as $$
declare p public.profiles:=app.require_role(array['doctor','patient']::app.role[]); result jsonb;
begin
  if p_id is not null then
    select jsonb_build_object('prescription',to_jsonb(r),'items',(select coalesce(jsonb_agg(to_jsonb(i)),'[]')
      from public.prescription_items i where i.prescription_id=r.id)) into result from public.prescriptions r
      where r.id=p_id and (p.role='doctor' or r.status<>'draft');
    if result is null then raise sqlstate 'PT404'; end if;
  else
    select coalesce(jsonb_agg(to_jsonb(r) order by created_at desc),'[]') into result from
      (select * from public.prescriptions where p.role='doctor' or status<>'draft' order by created_at desc limit 200) r;
  end if;
  perform app.audit(p.hospital_id,'read','prescription',p_id); return result;
end $$;
alter function public.care_book_appointment(uuid,timestamptz,text) owner to caresync_runtime;
revoke all on function public.care_book_appointment(uuid,timestamptz,text) from public,anon;
grant execute on function public.care_book_appointment(uuid,timestamptz,text) to authenticated;
alter function public.care_cancel_appointment(uuid) owner to caresync_runtime;
revoke all on function public.care_cancel_appointment(uuid) from public,anon;
grant execute on function public.care_cancel_appointment(uuid) to authenticated;
alter function public.care_list_appointments() owner to caresync_runtime;
revoke all on function public.care_list_appointments() from public,anon;
grant execute on function public.care_list_appointments() to authenticated;
alter function public.care_consultation(uuid,boolean) owner to caresync_runtime;
revoke all on function public.care_consultation(uuid,boolean) from public,anon;
grant execute on function public.care_consultation(uuid,boolean) to authenticated;
alter function public.care_call(uuid) owner to caresync_runtime;
revoke all on function public.care_call(uuid) from public,anon;
grant execute on function public.care_call(uuid) to authenticated;
revoke all on function public.care_slots(uuid,date) from public,anon;
grant execute on function public.care_slots(uuid,date) to authenticated;
alter function public.care_draft(uuid) owner to caresync_runtime;
revoke all on function public.care_draft(uuid) from public,anon;
grant execute on function public.care_draft(uuid) to authenticated;
alter function public.care_save_draft(uuid,int,jsonb,text) owner to caresync_runtime;
revoke all on function public.care_save_draft(uuid,int,jsonb,text) from public,anon;
grant execute on function public.care_save_draft(uuid,int,jsonb,text) to authenticated;
alter function public.care_check_rx(uuid) owner to caresync_runtime;
revoke all on function public.care_check_rx(uuid) from public,anon;
grant execute on function public.care_check_rx(uuid) to authenticated;
alter function public.care_issue_prescription(uuid,int,text) owner to caresync_runtime;
revoke all on function public.care_issue_prescription(uuid,int,text) from public,anon;
grant execute on function public.care_issue_prescription(uuid,int,text) to authenticated;
alter function public.care_read_rx(uuid) owner to caresync_runtime;
revoke all on function public.care_read_rx(uuid) from public,anon;
grant execute on function public.care_read_rx(uuid) to authenticated;
revoke create on schema public from caresync_runtime;
commit;
