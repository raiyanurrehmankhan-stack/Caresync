-- CareSync initial schema (v1)
-- Multi-hospital: every clinical row carries hospital_id, and Row Level Security (RLS)
-- keeps each hospital's data separate. Role rules follow spec section 5:
--   platform_owner  console only: hospitals and counts, never patient records
--   hospital_admin  own hospital: doctors, schedules, branding, counts. No patient records
--   doctor          own schedule, own patients, prescriptions they issued
--   pharmacist      prescription lookup, dispensing, stock and batches
--   patient         own appointments and prescriptions
-- Sensitive writes (issuing, dispensing, branding, role grants) go through functions that
-- check permissions and calculate prices on the server, never trusting values from the browser.

-- ---------------------------------------------------------------------------
-- Types
-- ---------------------------------------------------------------------------
create type public.hospital_role as enum ('hospital_admin', 'doctor', 'pharmacist', 'patient');
create type public.hospital_status as enum ('active', 'setting_up', 'paused');
create type public.hospital_plan as enum ('starter', 'standard', 'enterprise');
create type public.appointment_status as enum ('booked', 'checked_in', 'completed', 'cancelled', 'no_show');
create type public.prescription_status as enum ('draft', 'issued', 'ready_for_pickup', 'partly_dispensed', 'dispensed', 'expired');

-- Helper functions live in a schema the Supabase API does not expose.
create schema if not exists private;

-- ---------------------------------------------------------------------------
-- Tenants and people
-- ---------------------------------------------------------------------------
create table public.hospitals (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique check (slug ~ '^[a-z0-9]+(-[a-z0-9]+)*$' and length(slug) <= 60),
  name text not null check (length(name) between 2 and 120),
  city text not null check (length(city) between 2 and 80),
  status public.hospital_status not null default 'setting_up',
  plan public.hospital_plan not null default 'starter',
  symbol text not null default 'disc',
  brand_primary text not null default '#0F766E' check (brand_primary ~ '^#[0-9A-Fa-f]{6}$'),
  brand_accent text not null default '#D4A359' check (brand_accent ~ '^#[0-9A-Fa-f]{6}$'),
  brand_neutral text not null default '#1E293B' check (brand_neutral ~ '^#[0-9A-Fa-f]{6}$'),
  logo_path text,                -- path in private Storage, served with expiring links
  greeting text check (length(greeting) <= 160),
  timezone text not null default 'Asia/Karachi',
  subsidy_percent numeric(5,2) not null default 10 check (subsidy_percent between 0 and 100),
  sales_tax_percent numeric(5,2) not null default 0 check (sales_tax_percent between 0 and 100),
  rx_validity_days int not null default 90 check (rx_validity_days between 7 and 180),
  created_at timestamptz not null default now()
);

-- One row per signed-in person (id = Supabase Auth user id).
create table public.profiles (
  id uuid primary key references auth.users (id) on delete cascade,
  full_name text not null default '' check (length(full_name) <= 120),
  created_at timestamptz not null default now()
);

-- The founder. Granted only by the database owner / service role, never through the API.
create table public.platform_owners (
  user_id uuid primary key references auth.users (id) on delete cascade,
  created_at timestamptz not null default now()
);

-- Which hospital a user belongs to and in which role.
create table public.memberships (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users (id) on delete cascade,
  hospital_id uuid not null references public.hospitals (id) on delete cascade,
  role public.hospital_role not null,
  created_at timestamptz not null default now(),
  unique (user_id, hospital_id, role)
);
create index on public.memberships (hospital_id, role);

create table public.doctors (
  id uuid primary key default gen_random_uuid(),
  hospital_id uuid not null references public.hospitals (id) on delete cascade,
  user_id uuid references auth.users (id) on delete set null,
  name text not null check (length(name) between 2 and 120),
  speciality text not null check (length(speciality) between 2 and 80),
  grade text not null default '' check (length(grade) <= 80),
  active boolean not null default true,
  created_at timestamptz not null default now(),
  unique (hospital_id, user_id),
  unique (id, hospital_id)
);

-- Weekly schedule a patient sees before booking.
create table public.doctor_schedules (
  id uuid primary key default gen_random_uuid(),
  hospital_id uuid not null references public.hospitals (id) on delete cascade,
  doctor_id uuid not null,
  weekday smallint not null check (weekday between 1 and 7),   -- ISO: 1 = Monday
  location text not null check (length(location) between 2 and 120),
  starts_at time not null,
  ends_at time not null,
  slot_minutes smallint not null default 15 check (slot_minutes between 5 and 120),
  check (ends_at > starts_at),
  foreign key (doctor_id, hospital_id) references public.doctors (id, hospital_id) on delete cascade
);

create table public.patients (
  id uuid primary key default gen_random_uuid(),
  hospital_id uuid not null references public.hospitals (id) on delete cascade,
  user_id uuid references auth.users (id) on delete set null,
  full_name text not null check (length(full_name) between 2 and 120),
  mrn text not null check (length(mrn) between 3 and 40),
  phone text check (phone ~ '^\+?[0-9]{7,15}$'),
  date_of_birth date,
  created_at timestamptz not null default now(),
  unique (hospital_id, mrn),
  unique (hospital_id, user_id),
  unique (id, hospital_id)
);

-- ---------------------------------------------------------------------------
-- Appointments
-- ---------------------------------------------------------------------------
create table public.appointments (
  id uuid primary key default gen_random_uuid(),
  hospital_id uuid not null references public.hospitals (id) on delete cascade,
  patient_id uuid not null,
  doctor_id uuid not null,
  starts_at timestamptz not null,
  location text not null default '' check (length(location) <= 120),
  status public.appointment_status not null default 'booked',
  token_number int check (token_number > 0),
  created_at timestamptz not null default now(),
  foreign key (patient_id, hospital_id) references public.patients (id, hospital_id) on delete cascade,
  foreign key (doctor_id, hospital_id) references public.doctors (id, hospital_id) on delete cascade,
  unique (id, hospital_id)
);
-- A doctor cannot be double-booked; cancelled slots become free again.
create unique index appointments_no_double_booking on public.appointments (doctor_id, starts_at)
  where status <> 'cancelled';
create index on public.appointments (patient_id);

-- ---------------------------------------------------------------------------
-- Pharmacy catalogue and stock
-- ---------------------------------------------------------------------------
create table public.medicines (
  id uuid primary key default gen_random_uuid(),
  hospital_id uuid not null references public.hospitals (id) on delete cascade,
  name text not null check (length(name) between 2 and 120),
  generic text not null default '' check (length(generic) <= 120),
  unit_price_pkr numeric(12,2) not null check (unit_price_pkr >= 0),
  created_at timestamptz not null default now(),
  unique (hospital_id, name),
  unique (id, hospital_id)
);

create table public.stock_batches (
  id uuid primary key default gen_random_uuid(),
  hospital_id uuid not null references public.hospitals (id) on delete cascade,
  medicine_id uuid not null,
  batch_code text not null check (batch_code ~ '^[A-Z0-9-]{2,30}$'),
  expiry_month date not null check (extract(day from expiry_month) = 1),  -- first day of expiry month
  qty_on_hand int not null check (qty_on_hand >= 0),
  shelf text not null default '' check (length(shelf) <= 20),
  created_at timestamptz not null default now(),
  unique (hospital_id, batch_code),
  unique (id, hospital_id),
  foreign key (medicine_id, hospital_id) references public.medicines (id, hospital_id) on delete restrict
);

-- ---------------------------------------------------------------------------
-- Prescriptions and dispensing
-- ---------------------------------------------------------------------------
create table public.prescriptions (
  id uuid primary key default gen_random_uuid(),
  hospital_id uuid not null references public.hospitals (id) on delete cascade,
  code text not null unique check (code ~ '^RX-[ABCDEFGHJKLMNPQRSTUVWXYZ23456789]{4}-[ABCDEFGHJKLMNPQRSTUVWXYZ23456789]{4}$'),
  patient_id uuid not null,
  doctor_id uuid not null,
  appointment_id uuid,
  status public.prescription_status not null default 'draft',
  note text not null default '' check (length(note) <= 2000),
  validity_days int not null default 90 check (validity_days between 7 and 180),
  issued_at timestamptz,
  valid_until timestamptz,
  created_at timestamptz not null default now(),
  foreign key (patient_id, hospital_id) references public.patients (id, hospital_id) on delete restrict,
  foreign key (doctor_id, hospital_id) references public.doctors (id, hospital_id) on delete restrict,
  foreign key (appointment_id, hospital_id) references public.appointments (id, hospital_id) on delete set null (appointment_id),
  unique (id, hospital_id),
  check ((status = 'draft') = (issued_at is null))
);
create index on public.prescriptions (patient_id);
create index on public.prescriptions (doctor_id);

create table public.prescription_items (
  id uuid primary key default gen_random_uuid(),
  prescription_id uuid not null,
  hospital_id uuid not null,
  medicine_id uuid not null,
  batch_id uuid,
  dose text not null check (length(dose) between 1 and 60),
  frequency text not null check (length(frequency) between 1 and 120),
  duration text not null check (length(duration) between 1 and 60),
  quantity int not null check (quantity between 1 and 1000),
  dispensed_qty int not null default 0 check (dispensed_qty >= 0),
  unit_price_pkr numeric(12,2) not null default 0,  -- set by trigger from the catalogue
  check (dispensed_qty <= quantity),
  foreign key (prescription_id, hospital_id) references public.prescriptions (id, hospital_id) on delete cascade,
  foreign key (medicine_id, hospital_id) references public.medicines (id, hospital_id) on delete restrict,
  foreign key (batch_id, hospital_id) references public.stock_batches (id, hospital_id) on delete set null (batch_id)
);
create index on public.prescription_items (prescription_id);

create table public.dispensings (
  id uuid primary key default gen_random_uuid(),
  hospital_id uuid not null,
  prescription_id uuid not null,
  pharmacist_id uuid not null references auth.users (id),
  subtotal_pkr numeric(12,2) not null,
  subsidy_pkr numeric(12,2) not null,
  tax_pkr numeric(12,2) not null,
  net_total_pkr numeric(12,2) not null,
  dispensed_at timestamptz not null default now(),
  foreign key (prescription_id, hospital_id) references public.prescriptions (id, hospital_id) on delete restrict
);

create table public.dispensing_items (
  id uuid primary key default gen_random_uuid(),
  dispensing_id uuid not null references public.dispensings (id) on delete cascade,
  prescription_item_id uuid not null references public.prescription_items (id) on delete restrict,
  batch_id uuid not null references public.stock_batches (id) on delete restrict,
  quantity int not null check (quantity > 0),
  line_total_pkr numeric(12,2) not null check (line_total_pkr >= 0)
);

-- Append-only audit trail (spec 11). Nobody can read, change or delete it through the API.
create table public.audit_log (
  id bigint generated always as identity primary key,
  hospital_id uuid references public.hospitals (id) on delete set null,
  actor_id uuid,
  action text not null check (length(action) between 2 and 60),
  record_type text not null check (length(record_type) between 2 and 40),
  record_id text not null check (length(record_id) <= 80),
  created_at timestamptz not null default now()
);

-- ---------------------------------------------------------------------------
-- Permission helpers (SECURITY DEFINER so policies do not recurse; fixed search_path)
-- ---------------------------------------------------------------------------
create function private.is_platform_owner() returns boolean
language sql stable security definer set search_path = '' as $$
  select exists (select 1 from public.platform_owners where user_id = (select auth.uid()));
$$;

create function private.has_role(p_hospital uuid, p_roles public.hospital_role[]) returns boolean
language sql stable security definer set search_path = '' as $$
  select exists (
    select 1 from public.memberships m
    where m.user_id = (select auth.uid()) and m.hospital_id = p_hospital and m.role = any (p_roles));
$$;

create function private.is_member(p_hospital uuid) returns boolean
language sql stable security definer set search_path = '' as $$
  select exists (select 1 from public.memberships m where m.user_id = (select auth.uid()) and m.hospital_id = p_hospital);
$$;

create function private.my_doctor_ids() returns setof uuid
language sql stable security definer set search_path = '' as $$
  select d.id from public.doctors d
  join public.memberships m on m.user_id = d.user_id and m.hospital_id = d.hospital_id and m.role = 'doctor'
  where d.user_id = (select auth.uid());
$$;

create function private.my_patient_ids() returns setof uuid
language sql stable security definer set search_path = '' as $$
  select p.id from public.patients p
  join public.memberships m on m.user_id = p.user_id and m.hospital_id = p.hospital_id and m.role = 'patient'
  where p.user_id = (select auth.uid());
$$;

-- Patients a doctor may see: those with an appointment or prescription with that doctor.
create function private.doctor_can_see_patient(p_patient uuid) returns boolean
language sql stable security definer set search_path = '' as $$
  select exists (select 1 from public.appointments a where a.patient_id = p_patient and a.doctor_id in (select private.my_doctor_ids()))
      or exists (select 1 from public.prescriptions r where r.patient_id = p_patient and r.doctor_id in (select private.my_doctor_ids()));
$$;

create function private.record_audit(p_hospital uuid, p_action text, p_type text, p_id text) returns void
language sql security definer set search_path = '' as $$
  insert into public.audit_log (hospital_id, actor_id, action, record_type, record_id)
  values (p_hospital, (select auth.uid()), p_action, p_type, p_id);
$$;

-- RX-XXXX-XXXX from a cryptographic source (spec 9). 256 is a multiple of 32, so no bias.
create function private.generate_rx_code() returns text
language plpgsql volatile set search_path = '' as $$
declare
  alphabet constant text := 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  bytes bytea := extensions.gen_random_bytes(8);
  out text := 'RX-';
begin
  for i in 0..7 loop
    if i = 4 then out := out || '-'; end if;
    out := out || substr(alphabet, (get_byte(bytes, i) % 32) + 1, 1);
  end loop;
  return out;
end $$;

grant usage on schema private to authenticated;
revoke all on all functions in schema private from public, anon;
grant execute on function private.is_platform_owner(), private.has_role(uuid, public.hospital_role[]),
  private.is_member(uuid), private.my_doctor_ids(), private.my_patient_ids(),
  private.doctor_can_see_patient(uuid) to authenticated;

-- ---------------------------------------------------------------------------
-- Triggers: server-side values the browser must not control
-- ---------------------------------------------------------------------------
-- New prescription: server picks the code, status and validity limits.
create function private.prescriptions_before_insert() returns trigger
language plpgsql security definer set search_path = '' as $$
declare v_max int;
begin
  select rx_validity_days into v_max from public.hospitals where id = new.hospital_id;
  new.code := private.generate_rx_code();
  new.status := 'draft';
  new.issued_at := null;
  new.valid_until := null;
  new.validity_days := least(coalesce(new.validity_days, v_max), v_max);  -- doctor may only shorten
  return new;
end $$;
create trigger prescriptions_before_insert before insert on public.prescriptions
  for each row execute function private.prescriptions_before_insert();

-- Item price always comes from the catalogue; dispensed quantity only changes via dispense_prescription.
create function private.prescription_items_before_write() returns trigger
language plpgsql security definer set search_path = '' as $$
begin
  select unit_price_pkr into new.unit_price_pkr from public.medicines where id = new.medicine_id and hospital_id = new.hospital_id;
  if tg_op = 'INSERT' then new.dispensed_qty := 0;
  elsif current_setting('caresync.dispensing', true) is distinct from 'on' then new.dispensed_qty := old.dispensed_qty;
  end if;
  return new;
end $$;
create trigger prescription_items_before_write before insert or update on public.prescription_items
  for each row execute function private.prescription_items_before_write();

-- New sign-ups get an empty profile.
create function private.handle_new_user() returns trigger
language plpgsql security definer set search_path = '' as $$
begin
  insert into public.profiles (id) values (new.id) on conflict do nothing;
  return new;
end $$;
create trigger on_auth_user_created after insert on auth.users
  for each row execute function private.handle_new_user();

-- ---------------------------------------------------------------------------
-- Row Level Security
-- ---------------------------------------------------------------------------
alter table public.hospitals enable row level security;
alter table public.profiles enable row level security;
alter table public.platform_owners enable row level security;
alter table public.memberships enable row level security;
alter table public.doctors enable row level security;
alter table public.doctor_schedules enable row level security;
alter table public.patients enable row level security;
alter table public.appointments enable row level security;
alter table public.medicines enable row level security;
alter table public.stock_batches enable row level security;
alter table public.prescriptions enable row level security;
alter table public.prescription_items enable row level security;
alter table public.dispensings enable row level security;
alter table public.dispensing_items enable row level security;
alter table public.audit_log enable row level security;

-- Deny by default: anon gets nothing; authenticated gets only what is granted below.
revoke all on all tables in schema public from anon, authenticated;
grant select on public.hospitals, public.profiles, public.memberships, public.doctors,
  public.doctor_schedules, public.patients, public.appointments, public.medicines,
  public.stock_batches, public.prescriptions, public.prescription_items, public.dispensings,
  public.dispensing_items to authenticated;
grant update (full_name) on public.profiles to authenticated;
grant insert, delete on public.memberships to authenticated;
grant insert, update, delete on public.doctors, public.doctor_schedules to authenticated;
grant insert, update (full_name, phone, date_of_birth) on public.patients to authenticated;
grant insert on public.appointments to authenticated;
grant update (status) on public.appointments to authenticated;
grant insert, update, delete on public.medicines, public.stock_batches to authenticated;
grant insert, update (note, validity_days, appointment_id), delete on public.prescriptions to authenticated;
grant insert, update (dose, frequency, duration, quantity, batch_id), delete on public.prescription_items to authenticated;

-- hospitals: founder sees and manages all; members see their own. Branding via update_hospital_branding.
create policy hospitals_select on public.hospitals for select to authenticated
  using ((select private.is_platform_owner()) or (select private.is_member(id)));

-- profiles: own row only.
create policy profiles_select on public.profiles for select to authenticated using (id = (select auth.uid()));
create policy profiles_update on public.profiles for update to authenticated
  using (id = (select auth.uid())) with check (id = (select auth.uid()));

-- memberships: see your own; a hospital admin sees and manages staff/patients of their hospital,
-- but cannot create another hospital_admin (only the founder can, via grant_hospital_admin).
create policy memberships_select on public.memberships for select to authenticated
  using (user_id = (select auth.uid()) or (select private.has_role(hospital_id, '{hospital_admin}')));
create policy memberships_insert on public.memberships for insert to authenticated
  with check (role <> 'hospital_admin' and (select private.has_role(hospital_id, '{hospital_admin}')));
create policy memberships_delete on public.memberships for delete to authenticated
  using (role <> 'hospital_admin' and (select private.has_role(hospital_id, '{hospital_admin}')));

-- doctors and schedules: any member of the hospital can view (patients book from these);
-- hospital admins manage them.
create policy doctors_select on public.doctors for select to authenticated using ((select private.is_member(hospital_id)));
create policy doctors_write on public.doctors for all to authenticated
  using ((select private.has_role(hospital_id, '{hospital_admin}')))
  with check ((select private.has_role(hospital_id, '{hospital_admin}')));
create policy schedules_select on public.doctor_schedules for select to authenticated using ((select private.is_member(hospital_id)));
create policy schedules_write on public.doctor_schedules for all to authenticated
  using ((select private.has_role(hospital_id, '{hospital_admin}')))
  with check ((select private.has_role(hospital_id, '{hospital_admin}')));

-- patients: the patient themself, and doctors linked by an appointment or prescription.
-- No access for platform owner, hospital admin or pharmacist.
create policy patients_select on public.patients for select to authenticated
  using (id in (select private.my_patient_ids()) or (select private.doctor_can_see_patient(id)));
create policy patients_insert_self on public.patients for insert to authenticated
  with check (user_id = (select auth.uid()) and (select private.has_role(hospital_id, '{patient}')));
create policy patients_update_self on public.patients for update to authenticated
  using (id in (select private.my_patient_ids())) with check (id in (select private.my_patient_ids()));

-- appointments: patients book and cancel their own; doctors see and update their own.
create policy appointments_select on public.appointments for select to authenticated
  using (patient_id in (select private.my_patient_ids()) or doctor_id in (select private.my_doctor_ids()));
create policy appointments_insert_patient on public.appointments for insert to authenticated
  with check (status = 'booked' and starts_at > now() and patient_id in (select private.my_patient_ids()));
create policy appointments_update_patient on public.appointments for update to authenticated
  using (patient_id in (select private.my_patient_ids()) and status = 'booked')
  with check (patient_id in (select private.my_patient_ids()) and status in ('booked', 'cancelled'));
create policy appointments_update_doctor on public.appointments for update to authenticated
  using (doctor_id in (select private.my_doctor_ids())) with check (doctor_id in (select private.my_doctor_ids()));

-- medicines and stock: hospital staff view; pharmacists and admins manage.
create policy medicines_select on public.medicines for select to authenticated
  using ((select private.has_role(hospital_id, '{hospital_admin,doctor,pharmacist}')));
create policy medicines_write on public.medicines for all to authenticated
  using ((select private.has_role(hospital_id, '{hospital_admin,pharmacist}')))
  with check ((select private.has_role(hospital_id, '{hospital_admin,pharmacist}')));
create policy batches_select on public.stock_batches for select to authenticated
  using ((select private.has_role(hospital_id, '{hospital_admin,doctor,pharmacist}')));
create policy batches_write on public.stock_batches for all to authenticated
  using ((select private.has_role(hospital_id, '{hospital_admin,pharmacist}')))
  with check ((select private.has_role(hospital_id, '{hospital_admin,pharmacist}')));

-- prescriptions: the issuing doctor (including drafts); the patient and the hospital's
-- pharmacists once issued. Doctors edit only their own drafts; issuing is a function.
create policy prescriptions_select on public.prescriptions for select to authenticated
  using (doctor_id in (select private.my_doctor_ids())
     or (status <> 'draft' and (patient_id in (select private.my_patient_ids())
                                or (select private.has_role(hospital_id, '{pharmacist}')))));
create policy prescriptions_insert_doctor on public.prescriptions for insert to authenticated
  with check (doctor_id in (select private.my_doctor_ids()) and (select private.doctor_can_see_patient(patient_id)));
create policy prescriptions_update_draft on public.prescriptions for update to authenticated
  using (status = 'draft' and doctor_id in (select private.my_doctor_ids()))
  with check (status = 'draft' and doctor_id in (select private.my_doctor_ids()));
create policy prescriptions_delete_draft on public.prescriptions for delete to authenticated
  using (status = 'draft' and doctor_id in (select private.my_doctor_ids()));

create policy items_select on public.prescription_items for select to authenticated
  using (exists (select 1 from public.prescriptions r where r.id = prescription_id));  -- inherits prescription RLS
create policy items_write_draft on public.prescription_items for all to authenticated
  using (exists (select 1 from public.prescriptions r where r.id = prescription_id and r.status = 'draft'
                 and r.doctor_id in (select private.my_doctor_ids())))
  with check (exists (select 1 from public.prescriptions r where r.id = prescription_id and r.status = 'draft'
                      and r.hospital_id = prescription_items.hospital_id and r.doctor_id in (select private.my_doctor_ids())));

-- dispensings: pharmacists and admins of the hospital (sales totals, no patient names).
create policy dispensings_select on public.dispensings for select to authenticated
  using ((select private.has_role(hospital_id, '{hospital_admin,pharmacist}')));
create policy dispensing_items_select on public.dispensing_items for select to authenticated
  using (exists (select 1 from public.dispensings d where d.id = dispensing_id));

-- platform_owners and audit_log: no policies, so no API access at all.

-- ---------------------------------------------------------------------------
-- Functions the app calls (each checks permissions itself)
-- ---------------------------------------------------------------------------
-- Public login page: name and colours only, by slug. No counts, plans or settings.
create function public.hospital_public_profile(p_slug text)
returns table (name text, symbol text, brand_primary text, brand_accent text, brand_neutral text, greeting text)
language sql stable security definer set search_path = '' as $$
  select h.name, h.symbol, h.brand_primary, h.brand_accent, h.brand_neutral, h.greeting
  from public.hospitals h where h.slug = p_slug and h.status <> 'paused';
$$;

-- Platform console counts (founder only). Never touches patient names or records.
create function public.console_hospital_stats()
returns table (hospital_id uuid, doctors bigint, appointments_today bigint, prescriptions_today bigint)
language plpgsql stable security definer set search_path = '' as $$
begin
  if not private.is_platform_owner() then raise exception 'not allowed' using errcode = '42501'; end if;
  return query
  select h.id,
    (select count(*) from public.doctors d where d.hospital_id = h.id and d.active),
    (select count(*) from public.appointments a where a.hospital_id = h.id and a.status <> 'cancelled'
       and (a.starts_at at time zone h.timezone)::date = (now() at time zone h.timezone)::date),
    (select count(*) from public.prescriptions r where r.hospital_id = h.id and r.issued_at is not null
       and (r.issued_at at time zone h.timezone)::date = (now() at time zone h.timezone)::date)
  from public.hospitals h;
end $$;

-- Founder creates hospitals and changes status or plan.
create function public.create_hospital(p_slug text, p_name text, p_city text, p_plan public.hospital_plan, p_symbol text default 'disc')
returns uuid language plpgsql security definer set search_path = '' as $$
declare v_id uuid;
begin
  if not private.is_platform_owner() then raise exception 'not allowed' using errcode = '42501'; end if;
  insert into public.hospitals (slug, name, city, plan, symbol) values (p_slug, p_name, p_city, p_plan, p_symbol) returning id into v_id;
  perform private.record_audit(v_id, 'hospital.create', 'hospital', v_id::text);
  return v_id;
end $$;

create function public.set_hospital_status(p_hospital uuid, p_status public.hospital_status, p_plan public.hospital_plan)
returns void language plpgsql security definer set search_path = '' as $$
begin
  if not private.is_platform_owner() then raise exception 'not allowed' using errcode = '42501'; end if;
  update public.hospitals set status = p_status, plan = p_plan where id = p_hospital;
  perform private.record_audit(p_hospital, 'hospital.status', 'hospital', p_hospital::text);
end $$;

-- Founder grants the first hospital admin.
create function public.grant_hospital_admin(p_hospital uuid, p_user uuid)
returns void language plpgsql security definer set search_path = '' as $$
begin
  if not private.is_platform_owner() then raise exception 'not allowed' using errcode = '42501'; end if;
  insert into public.memberships (user_id, hospital_id, role) values (p_user, p_hospital, 'hospital_admin') on conflict do nothing;
  perform private.record_audit(p_hospital, 'membership.grant_admin', 'user', p_user::text);
end $$;

-- Hospital admin changes branding and pharmacy settings only (spec 4, 8, 9).
create function public.update_hospital_settings(p_hospital uuid, p_primary text, p_accent text, p_neutral text,
  p_greeting text, p_logo_path text, p_subsidy numeric, p_tax numeric, p_rx_validity int)
returns void language plpgsql security definer set search_path = '' as $$
begin
  if not private.has_role(p_hospital, '{hospital_admin}') then raise exception 'not allowed' using errcode = '42501'; end if;
  update public.hospitals set brand_primary = p_primary, brand_accent = p_accent, brand_neutral = p_neutral,
    greeting = p_greeting, logo_path = p_logo_path, subsidy_percent = p_subsidy, sales_tax_percent = p_tax,
    rx_validity_days = p_rx_validity
  where id = p_hospital;
  perform private.record_audit(p_hospital, 'hospital.settings', 'hospital', p_hospital::text);
end $$;

-- Doctor issues their own draft (must have at least one item). Validity starts now.
create function public.issue_prescription(p_prescription uuid)
returns text language plpgsql security definer set search_path = '' as $$
declare r public.prescriptions;
begin
  select * into r from public.prescriptions where id = p_prescription for update;
  if not found or r.doctor_id not in (select private.my_doctor_ids()) then raise exception 'not allowed' using errcode = '42501'; end if;
  if r.status <> 'draft' then raise exception 'prescription is not a draft'; end if;
  if not exists (select 1 from public.prescription_items where prescription_id = r.id) then raise exception 'prescription has no items'; end if;
  -- Doctors may only shorten validity: cap at the hospital setting at the moment of issue.
  update public.prescriptions set status = 'issued', issued_at = now(),
    validity_days = least(r.validity_days, (select h.rx_validity_days from public.hospitals h where h.id = r.hospital_id)),
    valid_until = now() + make_interval(days => least(r.validity_days, (select h.rx_validity_days from public.hospitals h where h.id = r.hospital_id)))
  where id = r.id;
  perform private.record_audit(r.hospital_id, 'prescription.issue', 'prescription', r.id::text);
  return r.code;
end $$;

-- Pharmacist looks up an issued prescription by code (spec 9). Logged for the audit trail.
create function public.find_prescription_by_code(p_code text)
returns uuid language plpgsql security definer set search_path = '' as $$
declare v_id uuid; v_hospital uuid;
begin
  select id, hospital_id into v_id, v_hospital from public.prescriptions
  where code = upper(trim(p_code)) and status in ('issued', 'ready_for_pickup', 'partly_dispensed');
  if v_id is null or not private.has_role(v_hospital, '{pharmacist}') then return null; end if;
  perform private.record_audit(v_hospital, 'prescription.lookup', 'prescription', v_id::text);
  return v_id;
end $$;

-- Pharmacist dispenses all remaining lines (spec 8). Server checks expiry and stock, computes
-- every price and total, decrements stock atomically, and blocks reuse. The patient OTP must be
-- verified by the OTP service before this is called (pending: real OTP provider).
-- Returns {"dispensing_id": ...} on success, or {"blocked": "expired_batch"} so the blocked
-- attempt stays in the audit log for the daily report (raising an error would roll it back).
create function public.dispense_prescription(p_prescription uuid)
returns jsonb language plpgsql security definer set search_path = '' as $$
declare
  r public.prescriptions; h public.hospitals; it record;
  v_today date; v_sub numeric(12,2) := 0; v_dispensing uuid; v_line numeric(12,2);
begin
  select * into r from public.prescriptions where id = p_prescription for update;
  if not found or not private.has_role(r.hospital_id, '{pharmacist}') then raise exception 'not allowed' using errcode = '42501'; end if;
  select * into h from public.hospitals where id = r.hospital_id;
  v_today := (now() at time zone h.timezone)::date;
  if r.status not in ('issued', 'ready_for_pickup', 'partly_dispensed') then raise exception 'prescription cannot be dispensed (status %)', r.status; end if;
  if r.valid_until < now() then
    update public.prescriptions set status = 'expired' where id = r.id;
    raise exception 'prescription has expired';
  end if;

  -- Every remaining line needs a batch of the right medicine that is not expired and has enough stock.
  for it in
    select i.id, i.quantity - i.dispensed_qty as qty, i.unit_price_pkr, b.id as batch_id, b.expiry_month, b.qty_on_hand
    from public.prescription_items i
    left join public.stock_batches b on b.id = i.batch_id and b.medicine_id = i.medicine_id and b.hospital_id = i.hospital_id
    where i.prescription_id = r.id and i.quantity > i.dispensed_qty
  loop
    if it.batch_id is null then raise exception 'a line has no valid batch'; end if;
    if (it.expiry_month + interval '1 month' - interval '1 day')::date < v_today then
      perform private.record_audit(r.hospital_id, 'dispense.blocked_expired', 'prescription', r.id::text);
      return jsonb_build_object('blocked', 'expired_batch');
    end if;
    if it.qty_on_hand < it.qty then raise exception 'not enough stock for a line'; end if;
  end loop;

  insert into public.dispensings (hospital_id, prescription_id, pharmacist_id, subtotal_pkr, subsidy_pkr, tax_pkr, net_total_pkr)
  values (r.hospital_id, r.id, auth.uid(), 0, 0, 0, 0) returning id into v_dispensing;

  perform set_config('caresync.dispensing', 'on', true);
  for it in
    select i.id, i.quantity - i.dispensed_qty as qty, i.unit_price_pkr, i.batch_id
    from public.prescription_items i where i.prescription_id = r.id and i.quantity > i.dispensed_qty
  loop
    v_line := round(it.unit_price_pkr * it.qty, 2);
    v_sub := v_sub + v_line;
    update public.stock_batches set qty_on_hand = qty_on_hand - it.qty where id = it.batch_id;
    update public.prescription_items set dispensed_qty = quantity where id = it.id;
    insert into public.dispensing_items (dispensing_id, prescription_item_id, batch_id, quantity, line_total_pkr)
    values (v_dispensing, it.id, it.batch_id, it.qty, v_line);
  end loop;
  perform set_config('caresync.dispensing', 'off', true);

  if v_sub = 0 then raise exception 'nothing left to dispense'; end if;
  update public.dispensings set subtotal_pkr = v_sub,
    subsidy_pkr = round(v_sub * h.subsidy_percent / 100, 2),
    tax_pkr = round(v_sub * h.sales_tax_percent / 100, 2),
    net_total_pkr = v_sub - round(v_sub * h.subsidy_percent / 100, 2) + round(v_sub * h.sales_tax_percent / 100, 2)
  where id = v_dispensing;
  update public.prescriptions set status = 'dispensed' where id = r.id;
  perform private.record_audit(r.hospital_id, 'prescription.dispense', 'prescription', r.id::text);
  return jsonb_build_object('dispensing_id', v_dispensing);
end $$;

-- Screens call this when a patient record is viewed or changed (spec 11).
create function public.log_audit(p_hospital uuid, p_action text, p_record_type text, p_record_id text)
returns void language plpgsql security definer set search_path = '' as $$
begin
  if not private.is_member(p_hospital) then raise exception 'not allowed' using errcode = '42501'; end if;
  perform private.record_audit(p_hospital, p_action, p_record_type, p_record_id);
end $$;

revoke all on function public.hospital_public_profile(text), public.console_hospital_stats(),
  public.create_hospital(text, text, text, public.hospital_plan, text),
  public.set_hospital_status(uuid, public.hospital_status, public.hospital_plan),
  public.grant_hospital_admin(uuid, uuid),
  public.update_hospital_settings(uuid, text, text, text, text, text, numeric, numeric, int),
  public.issue_prescription(uuid), public.find_prescription_by_code(text),
  public.dispense_prescription(uuid), public.log_audit(uuid, text, text, text) from public;
grant execute on function public.hospital_public_profile(text) to anon, authenticated;
grant execute on function public.console_hospital_stats(),
  public.create_hospital(text, text, text, public.hospital_plan, text),
  public.set_hospital_status(uuid, public.hospital_status, public.hospital_plan),
  public.grant_hospital_admin(uuid, uuid),
  public.update_hospital_settings(uuid, text, text, text, text, text, numeric, numeric, int),
  public.issue_prescription(uuid), public.find_prescription_by_code(text),
  public.dispense_prescription(uuid), public.log_audit(uuid, text, text, text) to authenticated;
