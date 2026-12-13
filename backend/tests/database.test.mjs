// Requires a genuine installation of @electric-sql/pglite. Does not contact hosted Supabase.
// If pgcrypto or roles are unsupported, the test fails; it is not an RLS PASS.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync,readdirSync } from 'node:fs';
// Packages are installed once, in frontend/node_modules (the app that runs this backend).
import { createRequire } from 'node:module';
const fromFrontend = createRequire(new URL('../../frontend/package.json', import.meta.url));
const { PGlite } = await import(fromFrontend.resolve('@electric-sql/pglite'));
const { pgcrypto } = await import(fromFrontend.resolve('@electric-sql/pglite/contrib/pgcrypto'));
const directory=new URL('../supabase/migrations/',import.meta.url);
test('apply migrations in disposable Postgres and inspect forced RLS',async()=>{
 const db=new PGlite({ extensions: { pgcrypto } });
 try{
  await db.exec(`create schema auth; create schema extensions;
   create role anon nologin; create role authenticated nologin; create role service_role nologin bypassrls;
   create table auth.users(id uuid primary key,email text);
   create function auth.jwt() returns jsonb language sql stable as $$
    select coalesce(nullif(current_setting('request.jwt.claims',true),''),'{}')::jsonb $$;
   create function auth.uid() returns uuid language sql stable as $$ select (auth.jwt()->>'sub')::uuid $$;
   grant usage on schema auth to anon,authenticated,service_role;
   grant execute on function auth.uid(),auth.jwt() to anon,authenticated,service_role;`);
  for(const file of readdirSync(directory).filter(n=>n.endsWith('.sql')).sort()){
   await db.exec(readFileSync(new URL(file,directory),'utf8'));
  }
  const result=await db.query(`select c.relname,c.relrowsecurity,c.relforcerowsecurity from pg_class c
   join pg_namespace n on n.oid=c.relnamespace where n.nspname in ('public','app') and c.relkind='r'`);
  assert.ok(result.rows.length>=26);assert.ok(result.rows.every(r=>r.relrowsecurity&&r.relforcerowsecurity));
  await db.exec(`insert into public.hospitals(id,slug,name,city,plan) values
    ('10000000-0000-4000-8000-000000000001','test-one','Fixture one','Karachi','test'),
    ('10000000-0000-4000-8000-000000000002','test-two','Fixture two','Karachi','test');
    insert into public.hospital_branding(hospital_id) select id from public.hospitals;
    insert into public.hospital_settings(hospital_id) select id from public.hospitals;
    insert into auth.users(id,email) values('20000000-0000-4000-8000-000000000001','fixture@example.invalid');
    insert into public.profiles(user_id,hospital_id,role,display_name) values
     ('20000000-0000-4000-8000-000000000001','10000000-0000-4000-8000-000000000001','hospital_admin','Fixture');
    insert into public.app_sessions(id,user_id,hospital_id) values
     ('30000000-0000-4000-8000-000000000001','20000000-0000-4000-8000-000000000001',
      '10000000-0000-4000-8000-000000000001');
    set role authenticated;
    select set_config('request.jwt.claims','{"sub":"20000000-0000-4000-8000-000000000001",
    "session_id":"30000000-0000-4000-8000-000000000001","aal":"aal2"}',false);`);
  await assert.rejects(db.query('select * from public.patients'));
  await assert.rejects(db.query('select public.care_platform_summary()'));
  const dashboard=await db.query('select public.care_admin_dashboard() as value');
  assert.equal(Number(dashboard.rows[0].value.patients),0);
  await db.exec('reset role; set role caresync_runtime;');
  const scope=await db.query('select id from public.hospitals');
  assert.deepEqual(scope.rows.map(r=>r.id),['10000000-0000-4000-8000-000000000001']);
 }finally{await db.close();}
});
