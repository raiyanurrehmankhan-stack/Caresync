-- TEST ONLY. Security tests for the initial schema. Run on a throwaway database after
-- 00_supabase_stub.sql and the migration. Every failed check raises an error.
\set ON_ERROR_STOP 1
set client_min_messages = notice;

create function public.t_eq(label text, actual bigint, expected bigint) returns void language plpgsql as $$
begin
  if actual is distinct from expected then raise exception 'FAIL %: got %, expected %', label, actual, expected; end if;
  raise notice 'ok  %', label;
end $$;
create function public.t_fails(label text, stmt text) returns void language plpgsql as $$
begin
  begin execute stmt; exception when others then raise notice 'ok  % (blocked: %)', label, sqlerrm; return; end;
  raise exception 'FAIL %: statement was allowed', label;
end $$;
grant execute on function public.t_eq(text, bigint, bigint), public.t_fails(text, text) to anon, authenticated;

-- Fictional people and two hospitals
insert into auth.users (id, email) values
  ('00000000-0000-0000-0000-0000000000f0', 'founder@example.test'),
  ('00000000-0000-0000-0000-0000000000a1', 'admin.a@example.test'),
  ('00000000-0000-0000-0000-0000000000d1', 'doctor.a@example.test'),
  ('00000000-0000-0000-0000-0000000000c1', 'pharm.a@example.test'),
  ('00000000-0000-0000-0000-0000000000e1', 'patient.a@example.test'),
  ('00000000-0000-0000-0000-0000000000e2', 'patient.a2@example.test'),
  ('00000000-0000-0000-0000-0000000000d2', 'doctor.b@example.test'),
  ('00000000-0000-0000-0000-0000000000e3', 'patient.b@example.test');
insert into public.platform_owners values ('00000000-0000-0000-0000-0000000000f0');
insert into public.hospitals (id, slug, name, city, status, plan) values
  ('11111111-1111-1111-1111-111111111111', 'meher-medical', 'Meher Medical Centre', 'Karachi', 'active', 'enterprise'),
  ('22222222-2222-2222-2222-222222222222', 'noor', 'Noor Women''s Hospital', 'Lahore', 'active', 'standard');
insert into public.memberships (user_id, hospital_id, role) values
  ('00000000-0000-0000-0000-0000000000a1', '11111111-1111-1111-1111-111111111111', 'hospital_admin'),
  ('00000000-0000-0000-0000-0000000000d1', '11111111-1111-1111-1111-111111111111', 'doctor'),
  ('00000000-0000-0000-0000-0000000000c1', '11111111-1111-1111-1111-111111111111', 'pharmacist'),
  ('00000000-0000-0000-0000-0000000000e1', '11111111-1111-1111-1111-111111111111', 'patient'),
  ('00000000-0000-0000-0000-0000000000e2', '11111111-1111-1111-1111-111111111111', 'patient'),
  ('00000000-0000-0000-0000-0000000000d2', '22222222-2222-2222-2222-222222222222', 'doctor'),
  ('00000000-0000-0000-0000-0000000000e3', '22222222-2222-2222-2222-222222222222', 'patient');
insert into public.doctors (id, hospital_id, user_id, name, speciality) values
  ('d1000000-0000-0000-0000-000000000001', '11111111-1111-1111-1111-111111111111', '00000000-0000-0000-0000-0000000000d1', 'Dr. Asim Qureshi', 'Cardiology'),
  ('d2000000-0000-0000-0000-000000000002', '22222222-2222-2222-2222-222222222222', '00000000-0000-0000-0000-0000000000d2', 'Dr. Sara Khan', 'Endocrinology');
insert into public.patients (id, hospital_id, user_id, full_name, mrn) values
  ('e1000000-0000-0000-0000-000000000001', '11111111-1111-1111-1111-111111111111', '00000000-0000-0000-0000-0000000000e1', 'Ayesha Fictional', 'MRN-001'),
  ('e2000000-0000-0000-0000-000000000002', '11111111-1111-1111-1111-111111111111', '00000000-0000-0000-0000-0000000000e2', 'Bilal Fictional', 'MRN-002'),
  ('e3000000-0000-0000-0000-000000000003', '22222222-2222-2222-2222-222222222222', '00000000-0000-0000-0000-0000000000e3', 'Noor Patient', 'MRN-900');
insert into public.medicines (id, hospital_id, name, generic, unit_price_pkr) values
  ('a1000000-0000-0000-0000-000000000001', '11111111-1111-1111-1111-111111111111', 'Tab. Concor 5mg', 'Bisoprolol', 16),
  ('a2000000-0000-0000-0000-000000000002', '11111111-1111-1111-1111-111111111111', 'Cap. Risek 40mg', 'Omeprazole', 25);
insert into public.stock_batches (id, hospital_id, medicine_id, batch_code, expiry_month, qty_on_hand, shelf) values
  ('b1000000-0000-0000-0000-000000000001', '11111111-1111-1111-1111-111111111111', 'a1000000-0000-0000-0000-000000000001', 'B4028', '2027-12-01', 100, 'A-04'),
  ('b2000000-0000-0000-0000-000000000002', '11111111-1111-1111-1111-111111111111', 'a2000000-0000-0000-0000-000000000002', 'B2291', '2026-08-01', 50, 'B-02'),
  ('b3000000-0000-0000-0000-000000000003', '11111111-1111-1111-1111-111111111111', 'a2000000-0000-0000-0000-000000000002', 'B3310', '2028-06-01', 50, 'B-03');

set role authenticated;

-- ===== Signed out (anon) =====
set role anon;
select set_config('request.jwt.claim.sub', '', false);
select t_fails('anon cannot read hospitals', 'select * from public.hospitals');
select t_eq('anon gets public login branding', (select count(*) from public.hospital_public_profile('meher-medical')), 1);
select t_fails('anon cannot read patients', 'select * from public.patients');

-- ===== Patient A =====
set role authenticated;
select set_config('request.jwt.claim.sub', '00000000-0000-0000-0000-0000000000e1', false);
select t_eq('patient sees only own patient record', (select count(*) from public.patients), 1);
select t_eq('patient sees own hospital only', (select count(*) from public.hospitals), 1);
select t_eq('patient sees doctors of own hospital', (select count(*) from public.doctors), 1);
select t_eq('patient cannot see medicines/stock', (select count(*) from public.stock_batches), 0);
insert into public.appointments (hospital_id, patient_id, doctor_id, starts_at)
  values ('11111111-1111-1111-1111-111111111111', 'e1000000-0000-0000-0000-000000000001', 'd1000000-0000-0000-0000-000000000001', date_trunc('day', now()) + interval '2 days 10 hours');
select t_eq('patient booked own appointment', (select count(*) from public.appointments), 1);
select t_fails('patient cannot book for another patient (IDOR)', $$insert into public.appointments (hospital_id, patient_id, doctor_id, starts_at)
  values ('11111111-1111-1111-1111-111111111111', 'e2000000-0000-0000-0000-000000000002', 'd1000000-0000-0000-0000-000000000001', now() + interval '2 day')$$);
select t_fails('patient cannot book a doctor in another hospital', $$insert into public.appointments (hospital_id, patient_id, doctor_id, starts_at)
  values ('11111111-1111-1111-1111-111111111111', 'e1000000-0000-0000-0000-000000000001', 'd2000000-0000-0000-0000-000000000002', now() + interval '2 day')$$);
select t_fails('patient cannot book in the past', $$insert into public.appointments (hospital_id, patient_id, doctor_id, starts_at)
  values ('11111111-1111-1111-1111-111111111111', 'e1000000-0000-0000-0000-000000000001', 'd1000000-0000-0000-0000-000000000001', now() - interval '1 day')$$);
select t_fails('patient cannot make themself hospital admin', $$insert into public.memberships (user_id, hospital_id, role)
  values ('00000000-0000-0000-0000-0000000000e1', '11111111-1111-1111-1111-111111111111', 'hospital_admin')$$);
select t_fails('patient cannot make themself a doctor', $$insert into public.memberships (user_id, hospital_id, role)
  values ('00000000-0000-0000-0000-0000000000e1', '11111111-1111-1111-1111-111111111111', 'doctor')$$);
select t_fails('patient cannot change hospital branding', $$select public.update_hospital_settings('11111111-1111-1111-1111-111111111111', '#000000', '#000000', '#000000', null, null, 10, 0, 90)$$);
select t_fails('patient cannot read the audit log', 'select * from public.audit_log');
select t_fails('patient cannot use console stats', 'select * from public.console_hospital_stats()');

-- ===== Patient A2 (same hospital) =====
select set_config('request.jwt.claim.sub', '00000000-0000-0000-0000-0000000000e2', false);
select t_eq('other patient cannot see patient A appointment', (select count(*) from public.appointments), 0);
select t_fails('double booking the same slot is blocked', $$insert into public.appointments (hospital_id, patient_id, doctor_id, starts_at)
  values ('11111111-1111-1111-1111-111111111111', 'e2000000-0000-0000-0000-000000000002', 'd1000000-0000-0000-0000-000000000001', date_trunc('day', now()) + interval '2 days 10 hours')$$);

-- ===== Doctor A =====
select set_config('request.jwt.claim.sub', '00000000-0000-0000-0000-0000000000d1', false);
select t_eq('doctor sees own appointment', (select count(*) from public.appointments), 1);
select t_eq('doctor sees only linked patients', (select count(*) from public.patients), 1);
select t_fails('doctor cannot prescribe for an unlinked patient', $$insert into public.prescriptions (hospital_id, patient_id, doctor_id)
  values ('11111111-1111-1111-1111-111111111111', 'e2000000-0000-0000-0000-000000000002', 'd1000000-0000-0000-0000-000000000001')$$);
insert into public.prescriptions (id, hospital_id, patient_id, doctor_id, validity_days, code, status)
  values ('c1000000-0000-0000-0000-000000000001', '11111111-1111-1111-1111-111111111111', 'e1000000-0000-0000-0000-000000000001',
          'd1000000-0000-0000-0000-000000000001', 365, 'RX-AAAA-AAAA', 'dispensed');
select t_eq('server forces draft status and its own RX code',
  (select count(*) from public.prescriptions where status = 'draft' and code <> 'RX-AAAA-AAAA' and code ~ '^RX-[A-HJ-NP-Z2-9]{4}-[A-HJ-NP-Z2-9]{4}$'), 1);
select t_eq('validity capped at the hospital maximum (90)', (select validity_days from public.prescriptions), 90);
insert into public.prescription_items (prescription_id, hospital_id, medicine_id, batch_id, dose, frequency, duration, quantity, unit_price_pkr, dispensed_qty)
  values ('c1000000-0000-0000-0000-000000000001', '11111111-1111-1111-1111-111111111111', 'a1000000-0000-0000-0000-000000000001', 'b1000000-0000-0000-0000-000000000001', '5 mg', 'OD', '30 days', 30, 0.01, 30),
         ('c1000000-0000-0000-0000-000000000001', '11111111-1111-1111-1111-111111111111', 'a2000000-0000-0000-0000-000000000002', 'b2000000-0000-0000-0000-000000000002', '40 mg', 'OD', '14 days', 14, 0.01, 0);
select t_eq('price comes from the catalogue, not the client (price manipulation)', (select sum(unit_price_pkr)::bigint from public.prescription_items), 41);
select t_eq('client cannot pre-mark items dispensed', (select sum(dispensed_qty) from public.prescription_items), 0);
select t_fails('negative quantity is rejected', $$insert into public.prescription_items (prescription_id, hospital_id, medicine_id, dose, frequency, duration, quantity)
  values ('c1000000-0000-0000-0000-000000000001', '11111111-1111-1111-1111-111111111111', 'a1000000-0000-0000-0000-000000000001', '5 mg', 'OD', '1 day', -5)$$);
select t_fails('doctor cannot dispense', $$select public.dispense_prescription('c1000000-0000-0000-0000-000000000001')$$);
select public.issue_prescription('c1000000-0000-0000-0000-000000000001');
select t_eq('issued prescription has validity set', (select count(*) from public.prescriptions where status = 'issued' and valid_until > now() + interval '89 days'), 1);
update public.prescriptions set note = 'changed after issue' where id = 'c1000000-0000-0000-0000-000000000001';
select t_eq('issued prescription stayed unchanged', (select count(*) from public.prescriptions where note = 'changed after issue'), 0);

-- ===== Doctor B (other hospital) =====
select set_config('request.jwt.claim.sub', '00000000-0000-0000-0000-0000000000d2', false);
select t_eq('other-hospital doctor sees no Meher patients', (select count(*) from public.patients), 0);
select t_eq('other-hospital doctor sees no Meher prescriptions', (select count(*) from public.prescriptions), 0);
select t_eq('other-hospital doctor sees only own hospital', (select count(*) from public.hospitals), 1);

-- ===== Patient A sees the issued prescription =====
select set_config('request.jwt.claim.sub', '00000000-0000-0000-0000-0000000000e1', false);
select t_eq('patient sees own issued prescription', (select count(*) from public.prescriptions), 1);
select t_eq('patient sees its items', (select count(*) from public.prescription_items), 2);

-- ===== Pharmacist A =====
select set_config('request.jwt.claim.sub', '00000000-0000-0000-0000-0000000000c1', false);
select t_eq('pharmacist cannot read patient records', (select count(*) from public.patients), 0);
select t_eq('pharmacist finds prescription by code', (select count(*) from public.find_prescription_by_code(lower((select code from public.prescriptions)))), 1);
select t_eq('expired batch blocks dispensing', (select count(*) from (select public.dispense_prescription('c1000000-0000-0000-0000-000000000001') as r) x where r ->> 'blocked' = 'expired_batch'), 1);
select t_eq('blocked attempt left stock untouched', (select qty_on_hand from public.stock_batches where batch_code = 'B4028'), 100);
select t_fails('pharmacist cannot set dispensed quantity directly', $$update public.prescription_items set dispensed_qty = quantity$$);
select t_fails('pharmacist cannot change prescription status directly', $$update public.prescriptions set status = 'dispensed'$$);

-- Replacing a batch is a pharmacist flow still to be built (spec 8); here the database owner
-- swaps it so the successful path can be tested.
reset role;
update public.prescription_items set batch_id = 'b3000000-0000-0000-0000-000000000003' where batch_id = 'b2000000-0000-0000-0000-000000000002';
set role authenticated;
select set_config('request.jwt.claim.sub', '00000000-0000-0000-0000-0000000000c1', false);
select public.dispense_prescription('c1000000-0000-0000-0000-000000000001');
select t_eq('net total computed on the server: 830 - 10% subsidy = 747', (select net_total_pkr::bigint from public.dispensings), 747);
select t_eq('stock decremented', (select qty_on_hand from public.stock_batches where batch_code = 'B4028'), 70);
select t_fails('prescription cannot be dispensed twice', $$select public.dispense_prescription('c1000000-0000-0000-0000-000000000001')$$);

-- ===== Hospital admin A =====
select set_config('request.jwt.claim.sub', '00000000-0000-0000-0000-0000000000a1', false);
select t_eq('hospital admin sees no patient records', (select count(*) from public.patients), 0);
select t_eq('hospital admin sees no prescriptions', (select count(*) from public.prescriptions), 0);
select t_eq('hospital admin sees pharmacy sales totals', (select count(*) from public.dispensings), 1);
select public.update_hospital_settings('11111111-1111-1111-1111-111111111111', '#0C5A4E', '#D4A359', '#1E293B', 'Welcome', null, 10, 0, 60);
select t_fails('hospital admin cannot grant another hospital admin', $$insert into public.memberships (user_id, hospital_id, role)
  values ('00000000-0000-0000-0000-0000000000e2', '11111111-1111-1111-1111-111111111111', 'hospital_admin')$$);
select t_fails('hospital admin cannot add staff to another hospital', $$insert into public.memberships (user_id, hospital_id, role)
  values ('00000000-0000-0000-0000-0000000000e2', '22222222-2222-2222-2222-222222222222', 'doctor')$$);
select t_fails('bad colour value rejected', $$select public.update_hospital_settings('11111111-1111-1111-1111-111111111111', 'red;}', '#D4A359', '#1E293B', null, null, 10, 0, 60)$$);
select t_fails('hospital admin cannot change plan/status', $$select public.set_hospital_status('11111111-1111-1111-1111-111111111111', 'active', 'enterprise')$$);

-- ===== Founder (platform owner) =====
select set_config('request.jwt.claim.sub', '00000000-0000-0000-0000-0000000000f0', false);
select t_eq('founder sees all hospitals', (select count(*) from public.hospitals), 2);
select t_eq('founder sees NO patient records', (select count(*) from public.patients), 0);
select t_eq('founder sees NO prescriptions', (select count(*) from public.prescriptions), 0);
select t_eq('founder sees NO appointments', (select count(*) from public.appointments), 0);
select t_eq('founder gets console counts', (select count(*) from public.console_hospital_stats()), 2);
select t_eq('founder can create a hospital', (select count(*) from (select public.create_hospital('zameen', 'Zameen Care Hospital', 'Multan', 'enterprise')) x), 1);
select t_fails('nobody can make themselves platform owner via the API', $$insert into public.platform_owners values ('00000000-0000-0000-0000-0000000000e1')$$);

reset role;
select t_eq('audit trail recorded actions', (select count(*) from public.audit_log where action in ('prescription.issue', 'prescription.lookup', 'dispense.blocked_expired', 'prescription.dispense', 'hospital.settings', 'hospital.create')), 6);
\echo ALL SECURITY TESTS PASSED
