begin;
-- Public theme: a deliberately narrow projection, no internal identifiers or clinical data.
create function public.care_theme(p_slug text) returns jsonb language plpgsql security definer set search_path='' as $$
declare result jsonb;
begin
 select jsonb_build_object('name',h.name,'logoKey',b.logo_key,'primary',b.primary_hex,'accent',b.accent_hex,
 'neutral',b.neutral_hex,'greeting',s.greeting_style) into result from public.hospitals h
 join public.hospital_branding b on b.hospital_id=h.id join public.hospital_settings s on s.hospital_id=h.id
 where h.slug=p_slug and h.status='active' and not h.is_demo;
 if result is null then raise sqlstate 'PT404'; end if; return result;
end $$;
-- Platform owner gets only hospital metadata and aggregates; no clinical rows.
create view app.platform_statistics with (security_barrier=true) as
 select count(*) as hospitals,count(*) filter(where status='active') as active,
 count(*) filter(where status='paused') as paused from public.hospitals where not is_demo;
create function public.care_platform_summary() returns jsonb language plpgsql security definer set search_path='' as $$
declare p public.profiles:=app.require_role(array['platform_owner']::app.role[]);
begin return (select to_jsonb(s) from app.platform_statistics s); end $$;
create function public.care_platform_hospitals(p_search text default '') returns jsonb
language plpgsql security definer set search_path='' as $$
declare p public.profiles:=app.require_role(array['platform_owner']::app.role[]);
begin return (select coalesce(jsonb_agg(to_jsonb(h)),'[]') from (select id,slug,name,city,plan,status,created_at
 from public.hospitals where not is_demo and (strpos(lower(name),lower(p_search))>0 or p_search='')
 order by name limit 200) h); end $$;
create function public.care_platform_update(p_id uuid,p_status text,p_plan text) returns jsonb
language plpgsql security definer set search_path='' as $$
declare p public.profiles:=app.require_role(array['platform_owner']::app.role[]); h public.hospitals;
begin
 update public.hospitals set status=coalesce(p_status,status),plan=coalesce(p_plan,plan)
 where id=p_id and not is_demo returning * into h;
 if h.id is null then raise sqlstate 'PT404'; end if;
 if h.status='paused' then update public.app_sessions set revoked_at=now()
 where hospital_id=h.id and revoked_at is null; end if;
 perform app.audit(null,'update','hospital',h.id); return to_jsonb(h);
end $$;
-- Called by audited service-role provisioning only after verifying the platform owner's session in the BFF.
-- The first admin joins by an email-bound invitation rather than a fictional user or default password.
create function public.care_provision_hospital(p_owner uuid,p_name text,p_slug text,p_city text,p_plan text,
 p_admin_email text,p_admin_name text) returns jsonb language plpgsql security definer set search_path='' as $$
declare h public.hospitals;
begin
 if not exists(select 1 from public.profiles where user_id=p_owner and role='platform_owner' and active) then
  raise sqlstate 'PT403'; end if;
 insert into public.hospitals(name,slug,city,plan) values(p_name,p_slug,p_city,p_plan) returning * into h;
 insert into public.hospital_branding(hospital_id) values(h.id);
 insert into public.hospital_settings(hospital_id) values(h.id);
 insert into public.staff_invites(hospital_id,email,role,display_name,expires_at)
 values(h.id,lower(btrim(p_admin_email)),'hospital_admin',p_admin_name,now()+interval '7 days');
 insert into public.audit_log(hospital_id,actor_id,action,record_type,record_id)
 values(null,p_owner,'create','hospital',h.id);
 return to_jsonb(h);
end $$;
create function public.care_branding(p_patch jsonb default null,p_reset boolean default false) returns jsonb
language plpgsql security definer set search_path='' as $$
declare p public.profiles:=app.require_role(array['hospital_admin']::app.role[]); b public.hospital_branding;
begin
 if p_reset then update public.hospital_branding set primary_hex=null,accent_hex=null,neutral_hex=null
  where hospital_id=p.hospital_id returning * into b;
 elsif p_patch is not null then update public.hospital_branding set primary_hex=p_patch->>'primary',
  accent_hex=p_patch->>'accent',neutral_hex=p_patch->>'neutral' where hospital_id=p.hospital_id returning * into b;
 else select * into b from public.hospital_branding where hospital_id=p.hospital_id; end if;
 if b.hospital_id is null then raise sqlstate 'PT404'; end if;
 if p_reset or p_patch is not null then perform app.audit(p.hospital_id,'update','branding',p.hospital_id); end if;
 return to_jsonb(b);
end $$;
create function public.care_settings(p_patch jsonb default null) returns jsonb
language plpgsql security definer set search_path='' as $$
declare p public.profiles:=app.require_role(array['hospital_admin']::app.role[]); s public.hospital_settings;
begin
 if p_patch is not null then update public.hospital_settings set booking_fee_paisa=(p_patch->>'bookingFeePaisa')::bigint,
  rx_validity_days=(p_patch->>'rxValidityDays')::int,subsidy_basis_points=(p_patch->>'subsidyBasisPoints')::int,
  tax_basis_points=(p_patch->>'taxBasisPoints')::int,greeting_style=p_patch->>'greetingStyle'
  where hospital_id=p.hospital_id returning * into s;
  perform app.audit(p.hospital_id,'update','settings',p.hospital_id);
 else select * into s from public.hospital_settings where hospital_id=p.hospital_id; end if;
 if s.hospital_id is null then raise sqlstate 'PT404'; end if; return to_jsonb(s);
end $$;
create function public.care_doctors() returns jsonb language plpgsql security definer set search_path='' as $$
declare p public.profiles:=app.require_role(array['hospital_admin','doctor','patient']::app.role[]);
begin return (select coalesce(jsonb_agg(to_jsonb(d)),'[]') from (select d.id,d.speciality,d.grade,d.pmdc,d.active,
  pr.display_name from public.doctors d join public.profiles pr on pr.user_id=d.user_id where d.hospital_id=p.hospital_id
  and (p.role='hospital_admin' or d.active) and (p.role<>'doctor' or d.user_id=p.user_id)
  order by pr.display_name limit 200)d); end $$;
create function public.care_invite(p_email text,p_role app.role,p_name text,p_details jsonb default null) returns jsonb
language plpgsql security definer set search_path='' as $$
declare p public.profiles:=app.require_role(array['hospital_admin']::app.role[]); i public.staff_invites;
begin
 if p_role not in ('doctor','pharmacist','patient') or (p_role='doctor' and (p_details is null or
  coalesce(p_details->>'speciality','')='' or coalesce(p_details->>'grade','')='' or coalesce(p_details->>'pmdc','')='')) then
  raise sqlstate 'PT400'; end if;
 perform pg_advisory_xact_lock(hashtextextended(p.hospital_id::text||lower(btrim(p_email)),0));
 if exists(select 1 from public.staff_invites where hospital_id=p.hospital_id and email=lower(btrim(p_email))
  and accepted_at is null and expires_at>now()) then raise sqlstate 'PT409'; end if;
 insert into public.staff_invites(hospital_id,email,role,display_name,expires_at,doctor_details)
 values(p.hospital_id,lower(btrim(p_email)),p_role,p_name,now()+interval '7 days',p_details) returning * into i;
 perform app.audit(p.hospital_id,'invite','staff_invite',i.id);
 return jsonb_build_object('id',i.id,'role',i.role,'expiresAt',i.expires_at);
end $$;
-- Called by BFF after the provider verifies email and password. Role derives from invite or patient-only signup.
create function public.care_claim_profile(p_secret text,p_email text,p_slug text,p_name text,p_patient_signup boolean)
returns void language plpgsql security definer set search_path='' as $$
declare h public.hospitals; i public.staff_invites; u uuid:=auth.uid();
begin
 perform app.require_gateway(p_secret);
 if u is null or lower(coalesce(auth.jwt()->>'email',''))<>lower(p_email) then raise sqlstate 'PT403'; end if;
 if exists(select 1 from public.profiles where user_id=u) then return; end if;
 select * into h from public.hospitals where slug=p_slug and status='active' and not is_demo;
 if h.id is null then raise sqlstate 'PT404'; end if;
 select * into i from public.staff_invites where hospital_id=h.id and email=lower(p_email) and accepted_at is null
  and expires_at>now() order by created_at desc limit 1 for update;
 if i.id is null and not p_patient_signup then raise sqlstate 'PT403'; end if;
 insert into public.profiles(user_id,hospital_id,role,display_name) values(u,h.id,coalesce(i.role,'patient'),
  coalesce(i.display_name,p_name));
 if coalesce(i.role,'patient')='patient' then
  insert into public.patients(hospital_id,user_id,mrn,contact_email) values(h.id,u,'MRN-'||upper(replace(u::text,'-','')),
  lower(p_email));
 elsif i.role='doctor' then insert into public.doctors(hospital_id,user_id,speciality,grade,pmdc)
  values(h.id,u,i.doctor_details->>'speciality',i.doctor_details->>'grade',i.doctor_details->>'pmdc'); end if;
 if i.id is not null then update public.staff_invites set accepted_at=now() where id=i.id; end if;
 insert into public.audit_log(hospital_id,actor_id,action,record_type,record_id)
 values(h.id,u,'register','profile',u);
end $$;
create function public.care_doctor_update(p_id uuid,p_speciality text,p_grade text,p_pmdc text,p_active boolean)
returns jsonb language plpgsql security definer set search_path='' as $$
declare p public.profiles:=app.require_role(array['hospital_admin']::app.role[]); d public.doctors;
begin
 update public.doctors set speciality=p_speciality,grade=p_grade,pmdc=p_pmdc,active=p_active
 where id=p_id and hospital_id=p.hospital_id returning * into d;
 if d.id is null then raise sqlstate 'PT404'; end if;
 perform app.audit(p.hospital_id,'update','doctor',d.id);return to_jsonb(d);
end $$;
create function public.care_schedule(p_id uuid,p_rules jsonb) returns jsonb
language plpgsql security definer set search_path='' as $$
declare p public.profiles:=app.require_role(array['hospital_admin']::app.role[]); r jsonb;
begin
 perform 1 from public.doctors where id=p_id and hospital_id=p.hospital_id for update;
 if not found then raise sqlstate 'PT404'; end if;
 if jsonb_typeof(p_rules)<>'array' or jsonb_array_length(p_rules)>50 then raise sqlstate 'PT400'; end if;
 delete from public.doctor_schedule_rules where hospital_id=p.hospital_id and doctor_id=p_id;
 for r in select value from jsonb_array_elements(p_rules) loop
  insert into public.doctor_schedule_rules(hospital_id,doctor_id,weekday,location,start_time,end_time)
  values(p.hospital_id,p_id,(r->>'weekday')::int,r->>'location',(r->>'start')::time,(r->>'end')::time);
 end loop;
 perform app.audit(p.hospital_id,'update','schedule',p_id);return p_rules;
end $$;
create function public.care_admin_dashboard() returns jsonb language plpgsql security definer set search_path='' as $$
declare p public.profiles:=app.require_role(array['hospital_admin']::app.role[]);
begin return jsonb_build_object('doctors',(select count(*) from public.doctors where hospital_id=p.hospital_id and active),
 'patients',(select count(*) from public.patients where hospital_id=p.hospital_id),
 'appointments',(select count(*) from public.appointments where hospital_id=p.hospital_id)); end $$;
create function public.care_audit() returns jsonb language plpgsql security definer set search_path='' as $$
declare p public.profiles:=app.require_role(array['hospital_admin']::app.role[]);
begin return (select coalesce(jsonb_agg(to_jsonb(a)),'[]') from (select id,action,record_type,occurred_at,actor_id
 from public.audit_log where hospital_id=p.hospital_id order by occurred_at desc limit 200)a); end $$;
create function public.care_patient_home() returns jsonb language plpgsql security definer set search_path='' as $$
declare p public.profiles:=app.require_role(array['patient']::app.role[]); result jsonb;
begin
 select jsonb_build_object('profile',jsonb_build_object('displayName',p.display_name,'mrn',pt.mrn),
 'appointments',(select coalesce(jsonb_agg(to_jsonb(a)-'video_room_token'),'[]') from public.appointments a
 where a.patient_id=pt.id and a.hospital_id=p.hospital_id),
 'prescriptions',(select coalesce(jsonb_agg(jsonb_build_object('id',r.id,'status',r.status,'validUntil',r.valid_until)),
 '[]') from public.prescriptions r where r.patient_id=pt.id and r.hospital_id=p.hospital_id and r.status<>'draft'))
 into result from public.patients pt where pt.user_id=p.user_id and pt.hospital_id=p.hospital_id;
 if result is null then raise sqlstate 'PT404'; end if;
 perform app.audit(p.hospital_id,'read','patient',app.patient_id());return result;
end $$;
create function public.care_doctor_patients() returns jsonb language plpgsql security definer set search_path='' as $$
declare p public.profiles:=app.require_role(array['doctor']::app.role[]); result jsonb;
begin
 select coalesce(jsonb_agg(to_jsonb(x)),'[]') into result from (select pt.id,pt.mrn,pr.display_name,pt.allergies
 from public.patients pt join public.profiles pr on pr.user_id=pt.user_id where pt.hospital_id=p.hospital_id
 and exists(select 1 from public.appointments a where a.hospital_id=p.hospital_id and a.patient_id=pt.id
 and a.doctor_id=app.doctor_id()) order by pr.display_name limit 200)x;
 perform app.audit(p.hospital_id,'list','patient');return result;
end $$;
create function public.care_doctor_dashboard() returns jsonb language plpgsql security definer set search_path='' as $$
declare p public.profiles:=app.require_role(array['doctor']::app.role[]);
begin return (select jsonb_build_object('booked',count(*) filter(where status='booked'),
 'seen',count(*) filter(where status='completed'),'noShows',count(*) filter(where status='no_show'))
 from public.appointments where hospital_id=p.hospital_id and doctor_id=app.doctor_id()
 and (start_at at time zone 'Asia/Karachi')::date=(now() at time zone 'Asia/Karachi')::date); end $$;
create function public.care_report_data(p_kind text,p_day date) returns jsonb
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
   'blocked',(select count(*) from public.scan_events where hospital_id=p.hospital_id and result='expired'
     and (scanned_at at time zone 'Asia/Karachi')::date=p_day)) into result;
 else raise sqlstate 'PT403'; end if;
 perform app.audit(p.hospital_id,'generate','report');return result;
end $$;
create function public.care_mark_no_shows(p_day date) returns bigint language plpgsql security definer set search_path='' as $$
declare n bigint;
begin update public.appointments set status='no_show' where status='booked' and start_at+interval '30 min'<=now()
 and (start_at at time zone 'Asia/Karachi')::date<=p_day; get diagnostics n=row_count;return n; end $$;
revoke all on function public.care_platform_summary() from public,anon;
grant execute on function public.care_platform_summary() to authenticated;
revoke all on function public.care_platform_hospitals(text) from public,anon;
grant execute on function public.care_platform_hospitals(text) to authenticated;
revoke all on function public.care_platform_update(uuid,text,text) from public,anon;
grant execute on function public.care_platform_update(uuid,text,text) to authenticated;
revoke all on function public.care_branding(jsonb,boolean) from public,anon;
grant execute on function public.care_branding(jsonb,boolean) to authenticated;
revoke all on function public.care_settings(jsonb) from public,anon;
grant execute on function public.care_settings(jsonb) to authenticated;
revoke all on function public.care_doctors() from public,anon;
grant execute on function public.care_doctors() to authenticated;
revoke all on function public.care_invite(text,app.role,text,jsonb) from public,anon;
grant execute on function public.care_invite(text,app.role,text,jsonb) to authenticated;
revoke all on function public.care_claim_profile(text,text,text,text,boolean) from public,anon;
grant execute on function public.care_claim_profile(text,text,text,text,boolean) to authenticated;
revoke all on function public.care_doctor_update(uuid,text,text,text,boolean) from public,anon;
grant execute on function public.care_doctor_update(uuid,text,text,text,boolean) to authenticated;
revoke all on function public.care_schedule(uuid,jsonb) from public,anon;
grant execute on function public.care_schedule(uuid,jsonb) to authenticated;
revoke all on function public.care_admin_dashboard() from public,anon;
grant execute on function public.care_admin_dashboard() to authenticated;
revoke all on function public.care_audit() from public,anon;
grant execute on function public.care_audit() to authenticated;
revoke all on function public.care_patient_home() from public,anon;
grant execute on function public.care_patient_home() to authenticated;
revoke all on function public.care_doctor_patients() from public,anon;
grant execute on function public.care_doctor_patients() to authenticated;
revoke all on function public.care_doctor_dashboard() from public,anon;
grant execute on function public.care_doctor_dashboard() to authenticated;
revoke all on function public.care_report_data(text,date) from public,anon;
grant execute on function public.care_report_data(text,date) to authenticated;
revoke all on function public.care_provision_hospital(uuid,text,text,text,text,text,text) from public,anon,authenticated;
grant execute on function public.care_provision_hospital(uuid,text,text,text,text,text,text) to service_role;
revoke all on function public.care_mark_no_shows(date) from public,anon,authenticated;
grant execute on function public.care_mark_no_shows(date) to service_role;
revoke all on function public.care_theme(text) from public;
grant execute on function public.care_theme(text) to anon,authenticated;
commit;
