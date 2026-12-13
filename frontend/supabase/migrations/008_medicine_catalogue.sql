begin;
-- Doctors need the hospital's medicine catalogue to prescribe; care_inventory is pharmacist-only and
-- includes stock and prices. This returns names only, for the caller's own hospital.
create function public.care_medicines() returns jsonb language plpgsql stable security definer set search_path='' as $$
declare p public.profiles:=app.require_role(array['doctor','pharmacist']::app.role[]); result jsonb;
begin
  select coalesce(jsonb_agg(jsonb_build_object('id',m.id,'genericName',m.generic_name,'brandName',m.brand_name,
    'strength',m.strength) order by m.generic_name,m.brand_name),'[]') into result
  from public.medicines m where m.hospital_id=p.hospital_id and m.active;
  return result;
end $$;
revoke all on function public.care_medicines() from public,anon;
grant execute on function public.care_medicines() to authenticated;
-- care_call returned the room token for any appointment id; restrict it to the caller's own appointment.
create or replace function public.care_call(p_id uuid) returns jsonb language plpgsql security definer set search_path='' as $$
declare p public.profiles:=app.require_role(array['doctor','patient']::app.role[]); a public.appointments;
begin
  select * into a from public.appointments where id=p_id and hospital_id=p.hospital_id
    and ((p.role='patient' and patient_id=app.patient_id()) or (p.role='doctor' and doctor_id=app.doctor_id()));
  if a.id is null then raise sqlstate 'PT404'; end if;
  if a.status not in ('booked','completed') or now()<a.start_at-interval '10 min'
    or now()>a.start_at+interval '150 min' then raise sqlstate 'PT403' using message='Call is not available.'; end if;
  perform app.audit(p.hospital_id,'join','appointment',a.id);
  return jsonb_build_object('roomToken',a.video_room_token,'closesAt',a.start_at+interval '150 min');
end $$;
-- Prescription items carry only medicine_id and patients cannot read public.medicines under RLS, so the
-- prescription view could not show medicine names. This helper returns a display name only, same hospital only,
-- and is callable only by the runtime role that owns care_read_rx.
create function app.medicine_label(p_medicine uuid,p_hospital uuid) returns text language sql stable security definer
set search_path='' as $$
  select m.generic_name||coalesce(' ('||nullif(m.brand_name,'')||')','')||coalesce(' '||nullif(m.strength,''),'')
  from public.medicines m where m.id=p_medicine and m.hospital_id=p_hospital
$$;
revoke all on function app.medicine_label(uuid,uuid) from public;
grant execute on function app.medicine_label(uuid,uuid) to caresync_runtime;
create or replace function public.care_read_rx(p_id uuid default null) returns jsonb language plpgsql security definer
set search_path='' as $$
declare p public.profiles:=app.require_role(array['doctor','patient']::app.role[]); result jsonb;
begin
  if p_id is not null then
    select jsonb_build_object('prescription',to_jsonb(r),'items',(select coalesce(jsonb_agg(to_jsonb(i)||
      jsonb_build_object('medicine',app.medicine_label(i.medicine_id,i.hospital_id))),'[]')
      from public.prescription_items i where i.prescription_id=r.id)) into result from public.prescriptions r
      where r.id=p_id and (p.role='doctor' or r.status<>'draft');
    if result is null then raise sqlstate 'PT404'; end if;
  else
    select coalesce(jsonb_agg(to_jsonb(r) order by created_at desc),'[]') into result from
      (select * from public.prescriptions where p.role='doctor' or status<>'draft' order by created_at desc limit 200) r;
  end if;
  perform app.audit(p.hospital_id,'read','prescription',p_id); return result;
end $$;
-- The pharmacy daily report failed: the PL/pgSQL variable "result" clashed with scan_events.result.
create or replace function public.care_report_data(p_kind text,p_day date) returns jsonb
language plpgsql security definer set search_path='' as $$
declare p public.profiles:=app.require_role(array['hospital_admin','doctor','pharmacist']::app.role[]); result jsonb;
begin
 if p_day>(now() at time zone 'Asia/Karachi')::date then raise sqlstate 'PT400'; end if;
 if p_kind='doctor_counts' and p.role in ('hospital_admin','doctor') then
  select coalesce(jsonb_agg(to_jsonb(x)),'[]') into result from (select a.doctor_id,
   count(*) filter(where a.status='completed') as seen,count(*) as booked,
   count(*) filter(where a.status='no_show') as no_shows from public.appointments a where a.hospital_id=p.hospital_id
   and (a.start_at at time zone 'Asia/Karachi')::date=p_day and (p.role<>'doctor' or a.doctor_id=app.doctor_id())
   group by a.doctor_id)x;
 elsif p_kind='pharmacy_daily' and p.role in ('hospital_admin','pharmacist') then
  select jsonb_build_object('lines',(select coalesce(jsonb_agg(to_jsonb(x)),'[]') from (select m.generic_name,b.batch_no,
   s.pharmacist_id,sum(sl.quantity) as quantity,sum(sl.quantity*sl.unit_price_paisa) as gross_paisa
   from public.sale_lines sl join public.sales s on s.id=sl.sale_id join public.stock_batches b on b.id=sl.batch_id
   join public.medicines m on m.id=b.medicine_id where sl.hospital_id=p.hospital_id
   and (s.sold_at at time zone 'Asia/Karachi')::date=p_day group by m.generic_name,b.batch_no,s.pharmacist_id)x),
   'netPaisa',(select coalesce(sum(net_paisa),0) from public.sales where hospital_id=p.hospital_id
     and (sold_at at time zone 'Asia/Karachi')::date=p_day),
   'blocked',(select count(*) from public.scan_events e where e.hospital_id=p.hospital_id and e.result='expired'
     and (e.scanned_at at time zone 'Asia/Karachi')::date=p_day)) into result;
 else raise sqlstate 'PT403'; end if;
 perform app.audit(p.hospital_id,'generate','report');return result;
end $$;
commit;
