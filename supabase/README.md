# CareSync database (Supabase)

- `migrations/20261213120000_initial_schema.sql`: tables, Row Level Security policies and the
  functions the app calls. This is the only file that goes to your Supabase project.
- `tests/`: **test only**. `00_supabase_stub.sql` imitates Supabase on a plain local Postgres and
  `01_rls_security_test.sql` signs in as every role and checks what each can and cannot do.
  Never run these on your real project.

## Apply the schema (once)

Either paste the migration into Supabase Dashboard > SQL Editor > New query > Run, or with the
Supabase CLI from this repository's root:

    supabase link --project-ref wczzedgcyassyeecwavg
    supabase db push

## Make the founder the platform owner (once)

Sign up in the app (or Dashboard > Authentication > Add user), then in the SQL Editor:

    insert into public.platform_owners (user_id)
    select id from auth.users where email = 'FOUNDER-EMAIL-HERE';

Platform owners can only be added this way; the API cannot grant it.

## Run the security tests locally

    createdb caresync_test
    psql -d caresync_test -f supabase/tests/00_supabase_stub.sql
    psql -d caresync_test -f supabase/migrations/20261213120000_initial_schema.sql
    psql -d caresync_test -f supabase/tests/01_rls_security_test.sql
