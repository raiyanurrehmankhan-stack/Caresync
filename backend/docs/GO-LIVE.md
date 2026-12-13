# CareSync go-live checklist (founder)

Live mode is built and tested against a local Supabase. These steps put it on your real Supabase + Vercel.
Never paste keys into chat or commit them; enter them only in the Supabase and Vercel dashboards.

## 1. Supabase project (wczzedgcyassyeecwavg)
1. Authentication > Sign In / Providers: Email enabled, "Confirm email" ON.
2. Authentication > Multi-Factor: TOTP enabled (enroll + verify).
3. Authentication > URL Configuration: Site URL = your Vercel URL (https://…); add it to Redirect URLs.
4. SQL Editor: run `backend/supabase/migrations/001_…` to `008_…` in order, then `backend/supabase/seed.sql` (6 drug-safety rules only).
5. Gateway secret: generate a random value of at least 32 characters (keep it private), then in the SQL Editor run
   `insert into app.gateway_config(secret_hash) values (encode(extensions.digest('<SECRET>','sha256'),'hex'));`
   Put the same secret in Vercel as AUTH_GATEWAY_SECRET.
6. Founder: Authentication > Users > Add user (your email, strong password, auto-confirm), then run
   `insert into public.profiles(user_id,hospital_id,role,display_name) select id,null,'platform_owner','<Your name>' from auth.users where email='<your email>';`

## 2. Email (Resend)
Verify your sending domain at resend.com and create an API key. Patient sign-in codes and pharmacy collection codes
are sent by email; without this, patients cannot finish signing in.

## 3. Vercel project (Production and Preview)
Settings > Git: repository raiyanurrehmankhan-stack/Caresync, Root Directory `frontend`. Node.js 22.x or newer.
Environment variables (mark the secret ones Sensitive):
- NEXT_PUBLIC_DATA_MODE=live
- NEXT_PUBLIC_SUPABASE_URL=https://wczzedgcyassyeecwavg.supabase.co
- NEXT_PUBLIC_SUPABASE_ANON_KEY=<anon / publishable key>
- SUPABASE_SERVICE_ROLE_KEY=<service role / secret key>  (Sensitive, server only)
- APP_ORIGIN=https://<your-vercel-domain>  (exact origin, no trailing slash)
- AUTH_GATEWAY_SECRET, OTP_PEPPER, CRON_SECRET=<three different random values, 32+ characters>  (Sensitive)
- MAIL_API_KEY=<Resend key> (Sensitive), MAIL_FROM=CareSync <no-reply@your-domain>
Redeploy after saving. Without NEXT_PUBLIC_DATA_MODE=live the site shows the offline demo.

## 4. First use
Open https://<domain>/login → sign in → scan the authenticator QR → Add hospital. The hospital admin then opens
https://<domain>/h/<hospital-address>/staff-login → "Invited by your hospital?" → creates the account.
