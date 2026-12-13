begin;
grant create on schema public to caresync_runtime;
create function app.batch_expired(p_month date) returns boolean language sql stable set search_path='' as $$
 select (p_month+interval '1 month'-interval '1 day')::date<(now() at time zone 'Asia/Karachi')::date
$$;
revoke all on function app.batch_expired(date) from public,anon,authenticated;
grant execute on function app.batch_expired(date) to caresync_runtime;
create function app.open_order(p_id uuid) returns public.pharmacy_orders
language plpgsql security invoker set search_path='' as $$
declare o public.pharmacy_orders; rx public.prescriptions;
begin
  select * into o from public.pharmacy_orders where id=p_id for update;
  if o.id is null then raise sqlstate 'PT404'; end if;
  select * into rx from public.prescriptions where id=o.prescription_id;
  if o.status='dispensed' or rx.valid_until<=now() or rx.status in ('expired','draft','dispensed') then
    raise sqlstate 'PT409' using message='Order is not available for dispensing.';
  end if;
  return o;
end $$;
revoke all on function app.open_order(uuid) from public,anon,authenticated;
grant execute on function app.open_order(uuid) to caresync_runtime;
create function public.care_scan_batch(p_order uuid,p_code text,p_line uuid default null) returns jsonb
language plpgsql security definer set search_path='' as $$
declare p public.profiles:=app.require_role(array['pharmacist']::app.role[]);
 o public.pharmacy_orders:=app.open_order(p_order); b public.stock_batches; l_id uuid;
 result app.scan_result; matches int; code text:=upper(btrim(p_code));
begin
  select count(*) into matches from public.stock_batches b1 join public.prescription_items i on i.medicine_id=b1.medicine_id
   join public.dispense_lines l on l.item_id=i.id where l.order_id=o.id and b1.hospital_id=p.hospital_id
   and b1.batch_no=code and l.quantity_dispensed<i.quantity and (p_line is null or l.id=p_line);
  if matches>1 then raise sqlstate 'PT409' using message='Select the medicine line for this batch.'; end if;
  if matches=1 then
    select b1.* into b from public.stock_batches b1 join public.prescription_items i on i.medicine_id=b1.medicine_id
      join public.dispense_lines l on l.item_id=i.id where l.order_id=o.id and b1.hospital_id=p.hospital_id
      and b1.batch_no=code and l.quantity_dispensed<i.quantity and (p_line is null or l.id=p_line);
    select l.id into l_id from public.dispense_lines l join public.prescription_items i on i.id=l.item_id
      where l.order_id=o.id and i.medicine_id=b.medicine_id and (p_line is null or l.id=p_line);
    result:=case when app.batch_expired(b.expiry_month) then 'expired'::app.scan_result else 'valid' end;
    update public.dispense_lines set batch_id=b.id where id=l_id;
  elsif exists(select 1 from public.stock_batches where hospital_id=p.hospital_id and batch_no=code) then
    result:='not_on_prescription';
  else result:='not_found'; end if;
  insert into public.scan_events(hospital_id,order_id,actor_id,batch_id,result)
    values(p.hospital_id,o.id,p.user_id,b.id,result);
  perform app.audit(p.hospital_id,'scan','pharmacy_order',o.id);
  return jsonb_build_object('result',result,'batchId',b.id,'lineId',l_id);
end $$;
create function public.care_replace_batch(p_order uuid,p_line uuid) returns jsonb
language plpgsql security definer set search_path='' as $$
declare p public.profiles:=app.require_role(array['pharmacist']::app.role[]);
  o public.pharmacy_orders:=app.open_order(p_order); l public.dispense_lines; i public.prescription_items;
  b public.stock_batches;
begin
  select * into l from public.dispense_lines where id=p_line and order_id=o.id for update;
  if l.id is null then raise sqlstate 'PT404'; end if;
  select * into i from public.prescription_items where id=l.item_id;
  if l.quantity_dispensed>=i.quantity then raise sqlstate 'PT409'; end if;
  select * into b from public.stock_batches where hospital_id=p.hospital_id and medicine_id=i.medicine_id
    and not app.batch_expired(expiry_month) and quantity_on_hand>=i.quantity-l.quantity_dispensed
    order by expiry_month,id limit 1;
  if b.id is null then raise sqlstate 'PT409' using message='No valid batch with enough stock.'; end if;
  update public.dispense_lines set batch_id=b.id where id=l.id;
  perform app.audit(p.hospital_id,'replace_batch','pharmacy_order',o.id);
  return jsonb_build_object('lineId',l.id,'batch',to_jsonb(b));
end $$;
create function public.care_hold(p_order uuid,p_hold boolean) returns jsonb
language plpgsql security definer set search_path='' as $$
declare p public.profiles:=app.require_role(array['pharmacist']::app.role[]);
 o public.pharmacy_orders:=app.open_order(p_order);
begin
  update public.pharmacy_orders set status=case when p_hold then 'held'::app.order_status
    when exists(select 1 from public.dispense_lines where order_id=o.id and quantity_dispensed>0)
      then 'partly_dispensed'::app.order_status else 'queued'::app.order_status end where id=o.id returning * into o;
  perform app.audit(p.hospital_id,'hold','pharmacy_order',o.id); return to_jsonb(o);
end $$;
-- OTP send: privileged SQL owner reads only the explicitly scoped order's contact, never a general patient list.
-- The independent gateway secret is required; this function is called only by the server-side mail sender.
create function public.care_dispense_challenge(p_secret text,p_order uuid,p_id uuid,p_digest text) returns text
language plpgsql security definer set search_path='' as $$
declare p public.profiles:=app.require_role(array['pharmacist']::app.role[]); o public.pharmacy_orders;
 recipient text;
begin
  perform app.require_gateway(p_secret);
  select * into o from public.pharmacy_orders where id=p_order and hospital_id=p.hospital_id for update;
  if o.id is null then raise sqlstate 'PT404'; end if;
  if o.status in ('dispensed','held') or not exists(select 1 from public.prescriptions where id=o.prescription_id
    and valid_until>now() and status in ('ready_for_pickup','partly_dispensed')) then raise sqlstate 'PT409'; end if;
  if exists(select 1 from public.dispense_otps where order_id=o.id and created_at>now()-interval '60 sec') or
    (select count(*) from public.dispense_otps where order_id=o.id and created_at>now()-interval '15 min')>=5 then
    raise sqlstate 'PT429' using message='Please wait before requesting another code.'; end if;
  update public.dispense_otps set consumed_at=now() where order_id=o.id and consumed_at is null;
  insert into public.dispense_otps(id,hospital_id,order_id,digest,expires_at)
    values(p_id,p.hospital_id,o.id,p_digest,now()+interval '5 min');
  select pt.contact_email into recipient from public.prescriptions r join public.patients pt
    on pt.id=r.patient_id and pt.hospital_id=r.hospital_id where r.id=o.prescription_id;
  if recipient is null then raise sqlstate 'PT409'; end if;
  perform app.audit(p.hospital_id,'otp_send','pharmacy_order',o.id); return recipient;
end $$;
create function public.care_dispense_order(p_secret text,p_order uuid,p_challenge uuid,p_digest text,
 p_request uuid,p_quantities jsonb) returns jsonb language plpgsql security definer set search_path='' as $$
declare p public.profiles:=app.require_role(array['pharmacist']::app.role[]);
 o public.pharmacy_orders:=app.open_order(p_order); otp public.dispense_otps; settings public.hospital_settings;
 line record; sale public.sales; subtotal bigint:=0; discount bigint; tax bigint; partial boolean;
 qty int; selected_count int:=0;
begin
  perform app.require_gateway(p_secret);
  if o.status='held' or exists(select 1 from public.sales where request_key=p_request) then raise sqlstate 'PT409'; end if;
  if p_quantities is null or jsonb_typeof(p_quantities)<>'object' or p_quantities='{}'::jsonb then
    raise sqlstate 'PT400'; end if;
  -- Lock selected batch rows in a stable order before checking stock. Order rows serialise the same order.
  perform 1 from public.stock_batches b where b.id in (select batch_id from public.dispense_lines where order_id=o.id)
    order by b.id for update;
  if exists(select 1 from public.dispense_lines l join public.prescription_items i on i.id=l.item_id
    join public.stock_batches b on b.id=l.batch_id where l.order_id=o.id and l.quantity_dispensed<i.quantity
      and app.batch_expired(b.expiry_month)) then raise sqlstate 'PT409' using
    message='Expired batch. Dispensing is blocked until the batch is replaced.'; end if;
  for line in select l.id,l.quantity_dispensed,i.quantity,i.medicine_id,b.id as batch_id,b.medicine_id as batch_medicine,
    b.quantity_on_hand,b.unit_price_paisa,i.id as item_id from public.dispense_lines l
    join public.prescription_items i on i.id=l.item_id left join public.stock_batches b on b.id=l.batch_id
    where l.order_id=o.id loop
    if not p_quantities ? line.id::text then continue; end if;
    qty:=(p_quantities->>line.id::text)::int; selected_count:=selected_count+1;
    if qty<=0 or qty>line.quantity-line.quantity_dispensed or line.batch_id is null
      or line.batch_medicine<>line.medicine_id or qty>line.quantity_on_hand then raise sqlstate 'PT409'
      using message='Insufficient stock or invalid dispensing quantity.'; end if;
    subtotal:=subtotal+qty*line.unit_price_paisa;
  end loop;
  if selected_count=0 or selected_count<>(select count(*) from jsonb_object_keys(p_quantities)) then
    raise sqlstate 'PT400'; end if;
  select * into otp from public.dispense_otps where id=p_challenge and order_id=o.id for update;
  if otp.id is null or otp.consumed_at is not null or otp.expires_at<=now() or otp.attempts>=5 then
    return jsonb_build_object('ok',false,'code','INVALID_OTP'); end if;
  update public.dispense_otps set attempts=attempts+1 where id=otp.id;
  if otp.digest<>p_digest then return jsonb_build_object('ok',false,'code','INVALID_OTP'); end if;
  select * into settings from public.hospital_settings where hospital_id=p.hospital_id;
  discount:=round(subtotal::numeric*settings.subsidy_basis_points/10000)::bigint;
  tax:=round((subtotal-discount)::numeric*settings.tax_basis_points/10000)::bigint;
  insert into public.sales(hospital_id,order_id,pharmacist_id,request_key,subtotal_paisa,subsidy_paisa,tax_paisa,net_paisa)
    values(p.hospital_id,o.id,p.user_id,p_request,subtotal,discount,tax,subtotal-discount+tax) returning * into sale;
  for line in select l.id,l.batch_id,l.item_id,b.unit_price_paisa from public.dispense_lines l
    join public.stock_batches b on b.id=l.batch_id where l.order_id=o.id loop
    if not p_quantities ? line.id::text then continue; end if;
    qty:=(p_quantities->>line.id::text)::int;
    update public.stock_batches set quantity_on_hand=quantity_on_hand-qty where id=line.batch_id
      and quantity_on_hand>=qty;
    if not found then raise sqlstate 'PT409' using message='Insufficient stock.'; end if;
    update public.dispense_lines set quantity_dispensed=quantity_dispensed+qty where id=line.id;
    insert into public.sale_lines(hospital_id,sale_id,batch_id,item_id,quantity,unit_price_paisa)
      values(p.hospital_id,sale.id,line.batch_id,line.item_id,qty,line.unit_price_paisa);
  end loop;
  select exists(select 1 from public.dispense_lines l join public.prescription_items i on i.id=l.item_id
    where l.order_id=o.id and l.quantity_dispensed<i.quantity) into partial;
  update public.dispense_otps set consumed_at=now() where id=otp.id;
  update public.pharmacy_orders set status=case when partial then 'partly_dispensed'::app.order_status
    else 'dispensed' end where id=o.id returning * into o;
  update public.prescriptions set status=case when partial then 'partly_dispensed'::app.rx_status
    else 'dispensed' end where id=o.prescription_id;
  perform app.audit(p.hospital_id,'dispense','pharmacy_order',o.id);
  return jsonb_build_object('ok',true,'sale',to_jsonb(sale),'order',to_jsonb(o));
end $$;
create function public.care_queue() returns jsonb language plpgsql security definer set search_path='' as $$
declare p public.profiles:=app.require_role(array['pharmacist']::app.role[]); result jsonb;
begin
  select coalesce(jsonb_agg(to_jsonb(o) order by priority desc,created_at),'[]') into result from
    (select * from public.pharmacy_orders where status<>'dispensed' order by priority desc,created_at limit 200) o;
  perform app.audit(p.hospital_id,'list','pharmacy_order'); return result;
end $$;
create function public.care_order(p_id uuid default null,p_code text default null) returns jsonb
language plpgsql security definer set search_path='' as $$
declare p public.profiles:=app.require_role(array['pharmacist']::app.role[]); o public.pharmacy_orders;
 rx public.prescriptions; lines jsonb;
begin
  select r.* into rx from public.prescriptions r join public.pharmacy_orders q on q.prescription_id=r.id
   where (p_id is not null and q.id=p_id) or (p_id is null and r.code=upper(btrim(p_code)) and r.valid_until>now());
  if rx.id is null then raise sqlstate 'PT404'; end if;
  select * into o from public.pharmacy_orders where prescription_id=rx.id;
  select coalesce(jsonb_agg(jsonb_build_object('lineId',l.id,'medicine',m.generic_name,'dose',i.dose,
   'frequency',i.frequency,'duration',i.duration,'quantity',i.quantity,'dispensed',l.quantity_dispensed,
   'batch',to_jsonb(b),'expired',case when b.id is not null then app.batch_expired(b.expiry_month) else false end)),
   '[]') into lines from public.dispense_lines l join public.prescription_items i on i.id=l.item_id
   join public.medicines m on m.id=i.medicine_id left join public.stock_batches b on b.id=l.batch_id where l.order_id=o.id;
  perform app.audit(p.hospital_id,'read','pharmacy_order',o.id);
  return jsonb_build_object('order',to_jsonb(o),'code',rx.code,'validUntil',rx.valid_until,'lines',lines);
end $$;
create function public.care_inventory() returns jsonb language plpgsql security definer set search_path='' as $$
declare p public.profiles:=app.require_role(array['pharmacist']::app.role[]);
begin return jsonb_build_object('medicines',(select coalesce(jsonb_agg(to_jsonb(m)),'[]') from
 (select * from public.medicines order by generic_name limit 1000)m),'batches',
 (select coalesce(jsonb_agg(to_jsonb(b)),'[]') from (select * from public.stock_batches order by expiry_month limit 1000)b));
end $$;
create function public.care_add_medicine(p_generic text,p_brand text,p_strength text) returns jsonb
language plpgsql security definer set search_path='' as $$
declare p public.profiles:=app.require_role(array['pharmacist']::app.role[]); m public.medicines;
begin
 insert into public.medicines(hospital_id,generic_name,brand_name,strength) values(p.hospital_id,btrim(p_generic),
 nullif(btrim(p_brand),''),nullif(btrim(p_strength),'')) returning * into m;
 perform app.audit(p.hospital_id,'create','medicine',m.id); return to_jsonb(m);
end $$;
create function public.care_add_batch(p_medicine uuid,p_batch text,p_month date,p_quantity int,p_shelf text,p_price bigint)
returns jsonb language plpgsql security definer set search_path='' as $$
declare p public.profiles:=app.require_role(array['pharmacist']::app.role[]); b public.stock_batches;
begin
 if not exists(select 1 from public.medicines where id=p_medicine and active) then raise sqlstate 'PT404'; end if;
 insert into public.stock_batches(hospital_id,medicine_id,batch_no,expiry_month,quantity_on_hand,shelf,unit_price_paisa)
 values(p.hospital_id,p_medicine,upper(btrim(p_batch)),p_month,p_quantity,p_shelf,p_price) returning * into b;
 perform app.audit(p.hospital_id,'create','stock_batch',b.id); return to_jsonb(b);
end $$;
alter function public.care_scan_batch(uuid,text,uuid) owner to caresync_runtime;
revoke all on function public.care_scan_batch(uuid,text,uuid) from public,anon;
grant execute on function public.care_scan_batch(uuid,text,uuid) to authenticated;
alter function public.care_replace_batch(uuid,uuid) owner to caresync_runtime;
revoke all on function public.care_replace_batch(uuid,uuid) from public,anon;
grant execute on function public.care_replace_batch(uuid,uuid) to authenticated;
alter function public.care_hold(uuid,boolean) owner to caresync_runtime;
revoke all on function public.care_hold(uuid,boolean) from public,anon;
grant execute on function public.care_hold(uuid,boolean) to authenticated;
revoke all on function public.care_dispense_challenge(text,uuid,uuid,text) from public,anon;
grant execute on function public.care_dispense_challenge(text,uuid,uuid,text) to authenticated;
alter function public.care_dispense_order(text,uuid,uuid,text,uuid,jsonb) owner to caresync_runtime;
revoke all on function public.care_dispense_order(text,uuid,uuid,text,uuid,jsonb) from public,anon;
grant execute on function public.care_dispense_order(text,uuid,uuid,text,uuid,jsonb) to authenticated;
alter function public.care_queue() owner to caresync_runtime;
revoke all on function public.care_queue() from public,anon;
grant execute on function public.care_queue() to authenticated;
alter function public.care_order(uuid,text) owner to caresync_runtime;
revoke all on function public.care_order(uuid,text) from public,anon;
grant execute on function public.care_order(uuid,text) to authenticated;
alter function public.care_inventory() owner to caresync_runtime;
revoke all on function public.care_inventory() from public,anon;
grant execute on function public.care_inventory() to authenticated;
alter function public.care_add_medicine(text,text,text) owner to caresync_runtime;
revoke all on function public.care_add_medicine(text,text,text) from public,anon;
grant execute on function public.care_add_medicine(text,text,text) to authenticated;
alter function public.care_add_batch(uuid,text,date,int,text,bigint) owner to caresync_runtime;
revoke all on function public.care_add_batch(uuid,text,date,int,text,bigint) from public,anon;
grant execute on function public.care_add_batch(uuid,text,date,int,text,bigint) to authenticated;
revoke create on schema public from caresync_runtime;
commit;
