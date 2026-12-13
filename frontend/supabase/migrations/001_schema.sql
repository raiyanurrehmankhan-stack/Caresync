begin;
create schema if not exists app;
create extension if not exists pgcrypto with schema extensions;
create type app.role as enum ('platform_owner','hospital_admin','doctor','pharmacist','patient');
create type app.appointment_status as enum ('booked','completed','cancelled','no_show');
create type app.rx_status as enum ('draft','issued','ready_for_pickup','partly_dispensed','dispensed','expired');
create type app.order_status as enum ('queued','held','partly_dispensed','dispensed');
create type app.scan_result as enum ('valid','expired','not_on_prescription','not_found');
create table public.hospitals (
  id uuid primary key default gen_random_uuid(), slug text not null unique,
  name text not null, city text not null, plan text not null,
  status text not null default 'active' check(status in ('active','paused')),
  is_demo boolean not null default false check(not is_demo),
  created_at timestamptz not null default now(),
  check(slug ~ '^[a-z0-9]+(-[a-z0-9]+)*$')
);
create table public.hospital_branding (
  hospital_id uuid primary key references public.hospitals(id), logo_key text,
  primary_hex text check(primary_hex ~ '^#[0-9a-fA-F]{6}$'),
  accent_hex text check(accent_hex ~ '^#[0-9a-fA-F]{6}$'),
  neutral_hex text check(neutral_hex ~ '^#[0-9a-fA-F]{6}$')
);
create table public.hospital_settings (
  hospital_id uuid primary key references public.hospitals(id),
  booking_fee_paisa bigint not null default 15000 check(booking_fee_paisa >= 0),
  rx_validity_days integer not null default 90 check(rx_validity_days between 7 and 180),
  subsidy_basis_points integer not null default 1000 check(subsidy_basis_points between 0 and 10000),
  tax_basis_points integer not null default 0 check(tax_basis_points between 0 and 10000),
  greeting_style text not null default 'standard', report_time time not null default '23:55',
  check(report_time = '23:55'::time)
);
create table public.profiles (
  user_id uuid primary key references auth.users(id), hospital_id uuid references public.hospitals(id),
  role app.role not null, display_name text not null, active boolean not null default true,
  unique(hospital_id,user_id),
  check((role='platform_owner') = (hospital_id is null))
);
create table public.doctors (
  id uuid primary key default gen_random_uuid(), hospital_id uuid not null references public.hospitals(id),
  user_id uuid not null, speciality text not null, grade text not null, pmdc text not null,
  active boolean not null default true, unique(hospital_id,id), unique(hospital_id,user_id),
  unique(hospital_id,pmdc), foreign key(hospital_id,user_id) references public.profiles(hospital_id,user_id)
);
create table public.doctor_schedule_rules (
  id uuid primary key default gen_random_uuid(), hospital_id uuid not null references public.hospitals(id),
  doctor_id uuid not null, weekday int not null check(weekday between 1 and 6), location text not null,
  start_time time not null, end_time time not null,
  unique(hospital_id,doctor_id,weekday,location,start_time),
  foreign key(hospital_id,doctor_id) references public.doctors(hospital_id,id),
  check(start_time >= '09:00' and end_time <= '17:00' and start_time < end_time),
  check(extract(minute from start_time) in (0,30) and extract(second from start_time)=0),
  check(extract(minute from end_time) in (0,30) and extract(second from end_time)=0)
);
create table public.patients (
  id uuid primary key default gen_random_uuid(), hospital_id uuid not null references public.hospitals(id),
  user_id uuid not null, mrn text not null, contact_email text not null, allergies text[] not null default '{}',
  diagnosis text, vitals jsonb not null default '{}', unique(hospital_id,id), unique(hospital_id,user_id),
  unique(hospital_id,mrn), foreign key(hospital_id,user_id) references public.profiles(hospital_id,user_id)
);
create table public.appointments (
  id uuid primary key default gen_random_uuid(), hospital_id uuid not null references public.hospitals(id),
  doctor_id uuid not null, patient_id uuid not null, start_at timestamptz not null, location text not null,
  status app.appointment_status not null default 'booked', fee_paisa bigint not null check(fee_paisa>=0),
  video_room_token text not null unique check(video_room_token ~ '^[a-f0-9]{48}$'),
  created_at timestamptz not null default now(), unique(hospital_id,id),
  foreign key(hospital_id,doctor_id) references public.doctors(hospital_id,id),
  foreign key(hospital_id,patient_id) references public.patients(hospital_id,id)
);
create unique index appointments_slot_unique on public.appointments(doctor_id,start_at) where status<>'cancelled';
create table public.medicines (
  id uuid primary key default gen_random_uuid(), hospital_id uuid not null references public.hospitals(id),
  generic_name text not null, brand_name text, strength text, active boolean not null default true,
  unique(hospital_id,id)
);
create unique index medicines_name_unique on public.medicines
  (hospital_id,lower(generic_name),coalesce(lower(brand_name),''),coalesce(lower(strength),''));
create table public.stock_batches (
  id uuid primary key default gen_random_uuid(), hospital_id uuid not null references public.hospitals(id),
  medicine_id uuid not null, batch_no text not null check(batch_no=upper(btrim(batch_no))),
  expiry_month date not null check(extract(day from expiry_month)=1),
  quantity_on_hand integer not null check(quantity_on_hand>=0), shelf text not null,
  unit_price_paisa bigint not null check(unit_price_paisa>=0),
  unique(hospital_id,id), unique(hospital_id,medicine_id,batch_no),
  foreign key(hospital_id,medicine_id) references public.medicines(hospital_id,id)
);
create table public.prescriptions (
  id uuid primary key default gen_random_uuid(), hospital_id uuid not null references public.hospitals(id),
  appointment_id uuid not null, doctor_id uuid not null, patient_id uuid not null,
  code text not null unique check(code ~ '^RX-[A-HJ-NP-Z2-9]{4}-[A-HJ-NP-Z2-9]{4}$'),
  status app.rx_status not null default 'draft', note text, override_reason text,
  issued_at timestamptz, valid_until timestamptz, version integer not null default 1,
  created_at timestamptz not null default now(), unique(hospital_id,id), unique(hospital_id,appointment_id),
  foreign key(hospital_id,appointment_id) references public.appointments(hospital_id,id),
  foreign key(hospital_id,doctor_id) references public.doctors(hospital_id,id),
  foreign key(hospital_id,patient_id) references public.patients(hospital_id,id),
  check((status='draft' and issued_at is null and valid_until is null) or
    (status<>'draft' and issued_at is not null and valid_until>issued_at))
);
create table public.prescription_items (
  id uuid primary key default gen_random_uuid(), hospital_id uuid not null references public.hospitals(id),
  prescription_id uuid not null, medicine_id uuid not null, dose text not null, frequency text not null,
  duration text not null, quantity integer not null check(quantity>0), unit_price_paisa bigint not null default 0,
  unique(hospital_id,id), unique(hospital_id,prescription_id,medicine_id), check(unit_price_paisa>=0),
  foreign key(hospital_id,prescription_id) references public.prescriptions(hospital_id,id),
  foreign key(hospital_id,medicine_id) references public.medicines(hospital_id,id)
);
create table public.pharmacy_token_counters (
  hospital_id uuid primary key references public.hospitals(id), next_number bigint not null check(next_number>0)
);
create table public.pharmacy_orders (
  id uuid primary key default gen_random_uuid(), hospital_id uuid not null references public.hospitals(id),
  prescription_id uuid not null, token text not null, status app.order_status not null default 'queued',
  priority boolean not null default false, created_at timestamptz not null default now(),
  unique(hospital_id,id), unique(hospital_id,token), unique(hospital_id,prescription_id),
  foreign key(hospital_id,prescription_id) references public.prescriptions(hospital_id,id)
);
create table public.dispense_lines (
  id uuid primary key default gen_random_uuid(), hospital_id uuid not null references public.hospitals(id),
  order_id uuid not null, item_id uuid not null, batch_id uuid, quantity_dispensed integer not null default 0,
  unique(hospital_id,id), unique(hospital_id,order_id,item_id), check(quantity_dispensed>=0),
  foreign key(hospital_id,order_id) references public.pharmacy_orders(hospital_id,id),
  foreign key(hospital_id,item_id) references public.prescription_items(hospital_id,id),
  foreign key(hospital_id,batch_id) references public.stock_batches(hospital_id,id)
);
create table public.scan_events (
  id uuid primary key default gen_random_uuid(), hospital_id uuid not null references public.hospitals(id),
  order_id uuid not null, actor_id uuid not null, batch_id uuid, result app.scan_result not null,
  scanned_at timestamptz not null default now(),
  foreign key(hospital_id,order_id) references public.pharmacy_orders(hospital_id,id),
  foreign key(hospital_id,actor_id) references public.profiles(hospital_id,user_id),
  foreign key(hospital_id,batch_id) references public.stock_batches(hospital_id,id)
);
create table public.sales (
  id uuid primary key default gen_random_uuid(), hospital_id uuid not null references public.hospitals(id),
  order_id uuid not null, pharmacist_id uuid not null, request_key uuid not null,
  subtotal_paisa bigint not null check(subtotal_paisa>=0), subsidy_paisa bigint not null check(subsidy_paisa>=0),
  tax_paisa bigint not null check(tax_paisa>=0), net_paisa bigint not null check(net_paisa>=0),
  sold_at timestamptz not null default now(), unique(hospital_id,id), unique(hospital_id,request_key),
  foreign key(hospital_id,order_id) references public.pharmacy_orders(hospital_id,id),
  foreign key(hospital_id,pharmacist_id) references public.profiles(hospital_id,user_id),
  check(net_paisa=subtotal_paisa-subsidy_paisa+tax_paisa)
);
create table public.sale_lines (
  id uuid primary key default gen_random_uuid(), hospital_id uuid not null references public.hospitals(id),
  sale_id uuid not null, batch_id uuid not null, item_id uuid not null, quantity integer not null check(quantity>0),
  unit_price_paisa bigint not null check(unit_price_paisa>=0),
  foreign key(hospital_id,sale_id) references public.sales(hospital_id,id),
  foreign key(hospital_id,batch_id) references public.stock_batches(hospital_id,id),
  foreign key(hospital_id,item_id) references public.prescription_items(hospital_id,id)
);
create table public.dispense_otps (
  id uuid primary key, hospital_id uuid not null references public.hospitals(id), order_id uuid not null,
  digest text not null check(digest ~ '^[a-f0-9]{64}$'), attempts integer not null default 0 check(attempts between 0 and 5),
  created_at timestamptz not null default now(), expires_at timestamptz not null, consumed_at timestamptz,
  foreign key(hospital_id,order_id) references public.pharmacy_orders(hospital_id,id)
);
create unique index dispense_active_otp on public.dispense_otps(order_id) where consumed_at is null;
create table public.reports (
  id uuid primary key default gen_random_uuid(), hospital_id uuid not null references public.hospitals(id),
  kind text not null check(kind in ('pharmacy_daily','doctor_counts')), report_date date not null,
  storage_key text not null unique, generated_at timestamptz not null default now(), retain_until date not null,
  unique(hospital_id,kind,report_date), check(retain_until>=(report_date+interval '7 years')::date)
);
create table public.files (
  id uuid primary key default gen_random_uuid(), hospital_id uuid not null references public.hospitals(id),
  kind text not null check(kind in ('logo','report')), storage_key text not null unique,
  mime text not null, size_bytes bigint not null check(size_bytes>0), created_at timestamptz not null default now()
);
create table public.audit_log (
  id uuid primary key default gen_random_uuid(), hospital_id uuid references public.hospitals(id),
  actor_id uuid references public.profiles(user_id), action text not null, record_type text not null,
  record_id uuid, occurred_at timestamptz not null default now(), request_id uuid
);
create table public.interaction_rules (
  id uuid primary key default gen_random_uuid(), hospital_id uuid references public.hospitals(id),
  kind text not null check(kind in ('allergy','interaction')), left_name text not null, right_name text not null,
  severity text not null default 'danger' check(severity='danger'), active boolean not null default true
);
create unique index interaction_rule_unique on public.interaction_rules
  (coalesce(hospital_id,'00000000-0000-0000-0000-000000000000'::uuid),kind,left_name,right_name);
create table public.login_attempts (
  bucket text primary key check(bucket ~ '^[a-f0-9]{64}$'), failures integer not null default 0,
  locked_until timestamptz, last_attempt timestamptz not null default now()
);
create table public.app_sessions (
  id uuid primary key, user_id uuid not null references public.profiles(user_id), hospital_id uuid references public.hospitals(id),
  last_activity timestamptz not null default now(), patient_verified_at timestamptz, revoked_at timestamptz
);
create table public.auth_challenges (
  id uuid primary key, session_id uuid not null references public.app_sessions(id),
  user_id uuid not null references public.profiles(user_id), digest text not null check(digest ~ '^[a-f0-9]{64}$'),
  attempts integer not null default 0 check(attempts between 0 and 5), expires_at timestamptz not null,
  created_at timestamptz not null default now(), consumed_at timestamptz
);
create unique index auth_active_challenge on public.auth_challenges(session_id) where consumed_at is null;
create table public.staff_invites (
  id uuid primary key default gen_random_uuid(), hospital_id uuid not null references public.hospitals(id),
  email text not null, role app.role not null check(role in ('hospital_admin','doctor','pharmacist','patient')),
  display_name text not null, expires_at timestamptz not null, accepted_at timestamptz,
  doctor_details jsonb, created_at timestamptz not null default now()
);
create table app.gateway_config (singleton boolean primary key default true check(singleton),
  secret_hash text not null check(secret_hash ~ '^[a-f0-9]{64}$'));
-- No client grants. All application tables default-deny until the next migration's controlled RPC roles.
alter table public.hospitals enable row level security;
alter table public.hospitals force row level security;
revoke all on public.hospitals from public, anon, authenticated;
create index if not exists idx_hospital_branding_hospital_id on public.hospital_branding(hospital_id);
alter table public.hospital_branding enable row level security;
alter table public.hospital_branding force row level security;
revoke all on public.hospital_branding from public, anon, authenticated;
create index if not exists idx_hospital_settings_hospital_id on public.hospital_settings(hospital_id);
alter table public.hospital_settings enable row level security;
alter table public.hospital_settings force row level security;
revoke all on public.hospital_settings from public, anon, authenticated;
create index if not exists idx_profiles_hospital_id on public.profiles(hospital_id);
create index if not exists idx_profiles_user_id on public.profiles(user_id);
alter table public.profiles enable row level security;
alter table public.profiles force row level security;
revoke all on public.profiles from public, anon, authenticated;
create index if not exists idx_doctors_hospital_id on public.doctors(hospital_id);
create index if not exists idx_doctors_user_id on public.doctors(user_id);
alter table public.doctors enable row level security;
alter table public.doctors force row level security;
revoke all on public.doctors from public, anon, authenticated;
create index if not exists idx_doctor_schedule_rules_doctor_id on public.doctor_schedule_rules(doctor_id);
create index if not exists idx_doctor_schedule_rules_hospital_id on public.doctor_schedule_rules(hospital_id);
alter table public.doctor_schedule_rules enable row level security;
alter table public.doctor_schedule_rules force row level security;
revoke all on public.doctor_schedule_rules from public, anon, authenticated;
create index if not exists idx_patients_hospital_id on public.patients(hospital_id);
create index if not exists idx_patients_user_id on public.patients(user_id);
alter table public.patients enable row level security;
alter table public.patients force row level security;
revoke all on public.patients from public, anon, authenticated;
create index if not exists idx_appointments_doctor_id on public.appointments(doctor_id);
create index if not exists idx_appointments_hospital_id on public.appointments(hospital_id);
create index if not exists idx_appointments_patient_id on public.appointments(patient_id);
alter table public.appointments enable row level security;
alter table public.appointments force row level security;
revoke all on public.appointments from public, anon, authenticated;
create index if not exists idx_medicines_hospital_id on public.medicines(hospital_id);
alter table public.medicines enable row level security;
alter table public.medicines force row level security;
revoke all on public.medicines from public, anon, authenticated;
create index if not exists idx_stock_batches_hospital_id on public.stock_batches(hospital_id);
create index if not exists idx_stock_batches_medicine_id on public.stock_batches(medicine_id);
alter table public.stock_batches enable row level security;
alter table public.stock_batches force row level security;
revoke all on public.stock_batches from public, anon, authenticated;
create index if not exists idx_prescriptions_appointment_id on public.prescriptions(appointment_id);
create index if not exists idx_prescriptions_doctor_id on public.prescriptions(doctor_id);
create index if not exists idx_prescriptions_hospital_id on public.prescriptions(hospital_id);
create index if not exists idx_prescriptions_patient_id on public.prescriptions(patient_id);
alter table public.prescriptions enable row level security;
alter table public.prescriptions force row level security;
revoke all on public.prescriptions from public, anon, authenticated;
create index if not exists idx_prescription_items_hospital_id on public.prescription_items(hospital_id);
create index if not exists idx_prescription_items_medicine_id on public.prescription_items(medicine_id);
create index if not exists idx_prescription_items_prescription_id on public.prescription_items(prescription_id);
alter table public.prescription_items enable row level security;
alter table public.prescription_items force row level security;
revoke all on public.prescription_items from public, anon, authenticated;
create index if not exists idx_pharmacy_token_counters_hospital_id on public.pharmacy_token_counters(hospital_id);
alter table public.pharmacy_token_counters enable row level security;
alter table public.pharmacy_token_counters force row level security;
revoke all on public.pharmacy_token_counters from public, anon, authenticated;
create index if not exists idx_pharmacy_orders_hospital_id on public.pharmacy_orders(hospital_id);
create index if not exists idx_pharmacy_orders_prescription_id on public.pharmacy_orders(prescription_id);
alter table public.pharmacy_orders enable row level security;
alter table public.pharmacy_orders force row level security;
revoke all on public.pharmacy_orders from public, anon, authenticated;
create index if not exists idx_dispense_lines_batch_id on public.dispense_lines(batch_id);
create index if not exists idx_dispense_lines_hospital_id on public.dispense_lines(hospital_id);
create index if not exists idx_dispense_lines_item_id on public.dispense_lines(item_id);
create index if not exists idx_dispense_lines_order_id on public.dispense_lines(order_id);
alter table public.dispense_lines enable row level security;
alter table public.dispense_lines force row level security;
revoke all on public.dispense_lines from public, anon, authenticated;
create index if not exists idx_scan_events_actor_id on public.scan_events(actor_id);
create index if not exists idx_scan_events_batch_id on public.scan_events(batch_id);
create index if not exists idx_scan_events_hospital_id on public.scan_events(hospital_id);
create index if not exists idx_scan_events_order_id on public.scan_events(order_id);
alter table public.scan_events enable row level security;
alter table public.scan_events force row level security;
revoke all on public.scan_events from public, anon, authenticated;
create index if not exists idx_sales_hospital_id on public.sales(hospital_id);
create index if not exists idx_sales_order_id on public.sales(order_id);
create index if not exists idx_sales_pharmacist_id on public.sales(pharmacist_id);
alter table public.sales enable row level security;
alter table public.sales force row level security;
revoke all on public.sales from public, anon, authenticated;
create index if not exists idx_sale_lines_batch_id on public.sale_lines(batch_id);
create index if not exists idx_sale_lines_hospital_id on public.sale_lines(hospital_id);
create index if not exists idx_sale_lines_item_id on public.sale_lines(item_id);
create index if not exists idx_sale_lines_sale_id on public.sale_lines(sale_id);
alter table public.sale_lines enable row level security;
alter table public.sale_lines force row level security;
revoke all on public.sale_lines from public, anon, authenticated;
create index if not exists idx_dispense_otps_hospital_id on public.dispense_otps(hospital_id);
create index if not exists idx_dispense_otps_order_id on public.dispense_otps(order_id);
alter table public.dispense_otps enable row level security;
alter table public.dispense_otps force row level security;
revoke all on public.dispense_otps from public, anon, authenticated;
create index if not exists idx_reports_hospital_id on public.reports(hospital_id);
alter table public.reports enable row level security;
alter table public.reports force row level security;
revoke all on public.reports from public, anon, authenticated;
create index if not exists idx_files_hospital_id on public.files(hospital_id);
alter table public.files enable row level security;
alter table public.files force row level security;
revoke all on public.files from public, anon, authenticated;
create index if not exists idx_audit_log_actor_id on public.audit_log(actor_id);
create index if not exists idx_audit_log_hospital_id on public.audit_log(hospital_id);
alter table public.audit_log enable row level security;
alter table public.audit_log force row level security;
revoke all on public.audit_log from public, anon, authenticated;
create index if not exists idx_interaction_rules_hospital_id on public.interaction_rules(hospital_id);
alter table public.interaction_rules enable row level security;
alter table public.interaction_rules force row level security;
revoke all on public.interaction_rules from public, anon, authenticated;
alter table public.login_attempts enable row level security;
alter table public.login_attempts force row level security;
revoke all on public.login_attempts from public, anon, authenticated;
create index if not exists idx_app_sessions_hospital_id on public.app_sessions(hospital_id);
create index if not exists idx_app_sessions_user_id on public.app_sessions(user_id);
alter table public.app_sessions enable row level security;
alter table public.app_sessions force row level security;
revoke all on public.app_sessions from public, anon, authenticated;
create index if not exists idx_auth_challenges_session_id on public.auth_challenges(session_id);
create index if not exists idx_auth_challenges_user_id on public.auth_challenges(user_id);
alter table public.auth_challenges enable row level security;
alter table public.auth_challenges force row level security;
revoke all on public.auth_challenges from public, anon, authenticated;
create index if not exists idx_staff_invites_hospital_id on public.staff_invites(hospital_id);
alter table public.staff_invites enable row level security;
alter table public.staff_invites force row level security;
revoke all on public.staff_invites from public, anon, authenticated;
alter table app.gateway_config enable row level security;
alter table app.gateway_config force row level security;
revoke all on schema app from public;
commit;
