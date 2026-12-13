begin;
-- Dedicated, non-login, non-bypass role for public API RPCs. Never grant it to application users.
create role caresync_runtime nologin noinherit nobypassrls;
grant caresync_runtime to postgres;
grant usage on schema public, app, auth, extensions to caresync_runtime;
grant execute on function auth.uid(), auth.jwt() to caresync_runtime;
-- These minimal identity helpers run as the migration owner. The owner must be a trusted
-- administrator with the ability to read the protected identity tables; verify on a dev project.
create function app.actor(p_verified boolean default true) returns public.profiles
language plpgsql stable security definer set search_path = '' as $$
declare p public.profiles; s public.app_sessions;
begin
  select * into p from public.profiles where user_id=auth.uid() and active;
  if p.user_id is null then return null; end if;
  if p.hospital_id is not null and not exists(select 1 from public.hospitals
    where id=p.hospital_id and status='active' and not is_demo) then return null; end if;
  select * into s from public.app_sessions where id=(auth.jwt()->>'session_id')::uuid
    and user_id=p.user_id and revoked_at is null;
  if s.id is null or s.last_activity <= now()-(case when p.role='patient' then interval '30 min'
    else interval '15 min' end) then return null; end if;
  if p_verified and ((p.role='patient' and s.patient_verified_at is null) or
    (p.role<>'patient' and coalesce(auth.jwt()->>'aal','')<>'aal2')) then return null; end if;
  return p;
end $$;
create function app.current_hospital_id() returns uuid language sql stable security definer set search_path=''
  as $$ select (app.actor()).hospital_id $$;
create function app.current_role() returns app.role language sql stable security definer set search_path=''
  as $$ select (app.actor()).role $$;
create function app.require_role(allowed app.role[]) returns public.profiles language plpgsql stable
security invoker set search_path='' as $$
declare p public.profiles := app.actor();
begin
  if p.user_id is null then raise sqlstate 'PT401' using message='Authentication required.'; end if;
  if not(p.role=any(allowed)) then raise sqlstate 'PT403' using message='Access denied.'; end if;
  return p;
end $$;
create function app.doctor_id() returns uuid language sql stable security definer set search_path='' as $$
 select id from public.doctors where user_id=auth.uid() and hospital_id=app.current_hospital_id() and active
$$;
create function app.patient_id() returns uuid language sql stable security definer set search_path='' as $$
 select id from public.patients where user_id=auth.uid() and hospital_id=app.current_hospital_id()
$$;
create function app.require_gateway(p_secret text) returns void language plpgsql stable security definer
set search_path='' as $$
begin
  if p_secret is null or length(p_secret)<32 or not exists(select 1 from app.gateway_config where
    singleton and secret_hash=encode(extensions.digest(p_secret,'sha256'),'hex')) then
    raise sqlstate 'PT403' using message='Access denied.';
  end if;
end $$;
-- caresync_runtime cannot be granted USAGE on Supabase's auth schema, so callers it owns read the
-- current user through this definer helper instead of calling auth.uid() directly.
create function app.uid() returns uuid language sql stable security definer set search_path='' as $$
 select auth.uid()
$$;
revoke all on function app.uid() from public;
grant execute on function app.uid() to authenticated, caresync_runtime;
create function app.audit(p_hospital uuid,p_action text,p_type text,p_id uuid default null)
returns void language sql security invoker set search_path='' as $$
 insert into public.audit_log(hospital_id,actor_id,action,record_type,record_id)
 values(p_hospital,app.uid(),p_action,p_type,p_id)
$$;
create function app.immutable_audit() returns trigger language plpgsql set search_path='' as $$
begin raise exception 'Audit records are append-only'; end $$;
create trigger audit_immutable before update or delete or truncate on public.audit_log
 for each statement execute function app.immutable_audit();
revoke execute on all functions in schema app from public, anon, authenticated;
grant execute on all functions in schema app to caresync_runtime;
-- The runtime role can only use the tenant and role allowed by the verified session.
-- Browser JWT roles have no direct access to application tables.
grant select, insert, update, delete on public.hospital_branding to caresync_runtime;
create policy runtime_scope on public.hospital_branding for all to caresync_runtime
 using (hospital_id=app.current_hospital_id() and app.current_role() in ('hospital_admin','doctor','pharmacist','patient'))
 with check (hospital_id=app.current_hospital_id() and app.current_role() in ('hospital_admin','doctor','pharmacist','patient'));
grant select, insert, update, delete on public.hospital_settings to caresync_runtime;
create policy runtime_scope on public.hospital_settings for all to caresync_runtime
 using (hospital_id=app.current_hospital_id() and app.current_role() in ('hospital_admin','doctor','pharmacist','patient'))
 with check (hospital_id=app.current_hospital_id() and app.current_role() in ('hospital_admin','doctor','pharmacist','patient'));
grant select, insert, update, delete on public.profiles to caresync_runtime;
create policy runtime_scope on public.profiles for all to caresync_runtime
 using (hospital_id=app.current_hospital_id() and app.current_role() in ('hospital_admin','doctor','pharmacist','patient') and (app.current_role()='hospital_admin' or user_id=auth.uid() or role='doctor'))
 with check (hospital_id=app.current_hospital_id() and app.current_role() in ('hospital_admin','doctor','pharmacist','patient') and (app.current_role()='hospital_admin' or user_id=auth.uid() or role='doctor'));
grant select, insert, update, delete on public.doctors to caresync_runtime;
create policy runtime_scope on public.doctors for all to caresync_runtime
 using (hospital_id=app.current_hospital_id() and app.current_role() in ('hospital_admin','doctor','patient'))
 with check (hospital_id=app.current_hospital_id() and app.current_role() in ('hospital_admin','doctor','patient'));
grant select, insert, update, delete on public.doctor_schedule_rules to caresync_runtime;
create policy runtime_scope on public.doctor_schedule_rules for all to caresync_runtime
 using (hospital_id=app.current_hospital_id() and app.current_role() in ('hospital_admin','doctor','patient'))
 with check (hospital_id=app.current_hospital_id() and app.current_role() in ('hospital_admin','doctor','patient'));
grant select, insert, update, delete on public.patients to caresync_runtime;
create policy runtime_scope on public.patients for all to caresync_runtime
 using (hospital_id=app.current_hospital_id() and app.current_role() in ('doctor','patient') and (user_id=auth.uid() or (app.current_role()='doctor' and exists(select 1 from public.appointments a where a.patient_id=patients.id and a.doctor_id=app.doctor_id()))))
 with check (hospital_id=app.current_hospital_id() and app.current_role() in ('doctor','patient') and (user_id=auth.uid() or (app.current_role()='doctor' and exists(select 1 from public.appointments a where a.patient_id=patients.id and a.doctor_id=app.doctor_id()))));
grant select, insert, update, delete on public.appointments to caresync_runtime;
create policy runtime_scope on public.appointments for all to caresync_runtime
 using (hospital_id=app.current_hospital_id() and app.current_role() in ('doctor','patient') and ((app.current_role()='doctor' and doctor_id=app.doctor_id()) or (app.current_role()='patient' and patient_id=app.patient_id())))
 with check (hospital_id=app.current_hospital_id() and app.current_role() in ('doctor','patient') and ((app.current_role()='doctor' and doctor_id=app.doctor_id()) or (app.current_role()='patient' and patient_id=app.patient_id())));
grant select, insert, update, delete on public.medicines to caresync_runtime;
create policy runtime_scope on public.medicines for all to caresync_runtime
 using (hospital_id=app.current_hospital_id() and app.current_role() in ('doctor','pharmacist'))
 with check (hospital_id=app.current_hospital_id() and app.current_role() in ('doctor','pharmacist'));
grant select, insert, update, delete on public.stock_batches to caresync_runtime;
create policy runtime_scope on public.stock_batches for all to caresync_runtime
 using (hospital_id=app.current_hospital_id() and app.current_role() in ('pharmacist'))
 with check (hospital_id=app.current_hospital_id() and app.current_role() in ('pharmacist'));
grant select, insert, update, delete on public.prescriptions to caresync_runtime;
create policy runtime_scope on public.prescriptions for all to caresync_runtime
 using (hospital_id=app.current_hospital_id() and app.current_role() in ('doctor','patient','pharmacist') and ((app.current_role()='doctor' and doctor_id=app.doctor_id()) or (app.current_role()='patient' and patient_id=app.patient_id()) or (app.current_role()='pharmacist' and status<>'draft')))
 with check (hospital_id=app.current_hospital_id() and app.current_role() in ('doctor','patient','pharmacist') and ((app.current_role()='doctor' and doctor_id=app.doctor_id()) or (app.current_role()='patient' and patient_id=app.patient_id()) or (app.current_role()='pharmacist' and status<>'draft')));
grant select, insert, update, delete on public.prescription_items to caresync_runtime;
create policy runtime_scope on public.prescription_items for all to caresync_runtime
 using (hospital_id=app.current_hospital_id() and app.current_role() in ('doctor','patient','pharmacist') and exists(select 1 from public.prescriptions p where p.id=prescription_items.prescription_id))
 with check (hospital_id=app.current_hospital_id() and app.current_role() in ('doctor','patient','pharmacist') and exists(select 1 from public.prescriptions p where p.id=prescription_items.prescription_id));
grant select, insert, update, delete on public.pharmacy_token_counters to caresync_runtime;
create policy runtime_scope on public.pharmacy_token_counters for all to caresync_runtime
 using (hospital_id=app.current_hospital_id() and app.current_role() in ('doctor'))
 with check (hospital_id=app.current_hospital_id() and app.current_role() in ('doctor'));
grant select, insert, update, delete on public.pharmacy_orders to caresync_runtime;
create policy runtime_scope on public.pharmacy_orders for all to caresync_runtime
 using (hospital_id=app.current_hospital_id() and app.current_role() in ('doctor','pharmacist','patient') and exists(select 1 from public.prescriptions p where p.id=pharmacy_orders.prescription_id))
 with check (hospital_id=app.current_hospital_id() and app.current_role() in ('doctor','pharmacist','patient') and exists(select 1 from public.prescriptions p where p.id=pharmacy_orders.prescription_id));
grant select, insert, update, delete on public.dispense_lines to caresync_runtime;
create policy runtime_scope on public.dispense_lines for all to caresync_runtime
 using (hospital_id=app.current_hospital_id() and app.current_role() in ('doctor','pharmacist'))
 with check (hospital_id=app.current_hospital_id() and app.current_role() in ('doctor','pharmacist'));
grant select, insert, update, delete on public.scan_events to caresync_runtime;
create policy runtime_scope on public.scan_events for all to caresync_runtime
 using (hospital_id=app.current_hospital_id() and app.current_role() in ('pharmacist'))
 with check (hospital_id=app.current_hospital_id() and app.current_role() in ('pharmacist'));
grant select, insert, update, delete on public.sales to caresync_runtime;
create policy runtime_scope on public.sales for all to caresync_runtime
 using (hospital_id=app.current_hospital_id() and app.current_role() in ('pharmacist'))
 with check (hospital_id=app.current_hospital_id() and app.current_role() in ('pharmacist'));
grant select, insert, update, delete on public.sale_lines to caresync_runtime;
create policy runtime_scope on public.sale_lines for all to caresync_runtime
 using (hospital_id=app.current_hospital_id() and app.current_role() in ('pharmacist'))
 with check (hospital_id=app.current_hospital_id() and app.current_role() in ('pharmacist'));
grant select, insert, update, delete on public.dispense_otps to caresync_runtime;
create policy runtime_scope on public.dispense_otps for all to caresync_runtime
 using (hospital_id=app.current_hospital_id() and app.current_role() in ('pharmacist'))
 with check (hospital_id=app.current_hospital_id() and app.current_role() in ('pharmacist'));
grant select, insert, update, delete on public.reports to caresync_runtime;
create policy runtime_scope on public.reports for all to caresync_runtime
 using (hospital_id=app.current_hospital_id() and app.current_role() in ('hospital_admin','doctor','pharmacist') and (app.current_role()='hospital_admin' or (app.current_role()='pharmacist' and kind='pharmacy_daily')))
 with check (hospital_id=app.current_hospital_id() and app.current_role() in ('hospital_admin','doctor','pharmacist') and (app.current_role()='hospital_admin' or (app.current_role()='pharmacist' and kind='pharmacy_daily')));
grant select, insert, update, delete on public.files to caresync_runtime;
create policy runtime_scope on public.files for all to caresync_runtime
 using (hospital_id=app.current_hospital_id() and app.current_role() in ('hospital_admin','pharmacist','doctor'))
 with check (hospital_id=app.current_hospital_id() and app.current_role() in ('hospital_admin','pharmacist','doctor'));
grant select, insert, update, delete on public.staff_invites to caresync_runtime;
create policy runtime_scope on public.staff_invites for all to caresync_runtime
 using (hospital_id=app.current_hospital_id() and app.current_role() in ('hospital_admin'))
 with check (hospital_id=app.current_hospital_id() and app.current_role() in ('hospital_admin'));
grant select,update on public.hospitals to caresync_runtime;
create policy runtime_hospitals on public.hospitals to caresync_runtime
 using (app.current_role()='platform_owner' or id=app.current_hospital_id());
grant select on public.interaction_rules to caresync_runtime;
create policy runtime_interactions on public.interaction_rules for select to caresync_runtime
 using (app.current_role()='doctor' and (hospital_id is null or hospital_id=app.current_hospital_id()));
grant insert,select on public.audit_log to caresync_runtime;
create policy runtime_audit_write on public.audit_log for insert to caresync_runtime
 with check(actor_id=auth.uid() and (hospital_id=app.current_hospital_id() or
 (hospital_id is null and app.current_role()='platform_owner')));
create policy runtime_audit_read on public.audit_log for select to caresync_runtime
 using (hospital_id=app.current_hospital_id() and app.current_role()='hospital_admin');
commit;
