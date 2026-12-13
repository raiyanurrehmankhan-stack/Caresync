# CareSync backend — verification report

Date: 13 December 2026 · Branch: `backend-v1` (local) · Not deployed, nothing applied to the live Supabase project.

## How it was tested (actually executed)

- **Real local Supabase** (Supabase CLI 3.6.0, Postgres 17, GoTrue Auth with TOTP MFA, PostgREST) in Docker.
  All 7 migrations and `seed.sql` applied from a freshly reset database with 0 errors.
- **The real backend API** (`next dev`, `NEXT_PUBLIC_DATA_MODE=live`) called over HTTP with real cookies, CSRF
  tokens, Supabase Auth sign-in, TOTP codes for staff and emailed codes for patients.
- Test-only harness: outgoing Resend emails were captured to a local file instead of being sent (the codes were read
  from there). The gateway secret and founder profile were created as described in `FOUNDER-SETUP.md`.
- Test identities only: 2 hospitals (Alpha Care / Beta Care Test Hospital), admins, doctors, a pharmacist, 3 patients.
- Production mode is still locked by design (the API refuses to run on Vercel or with NODE_ENV=production).

## Final run results (fresh database, final migration files)

| Suite | Result |
| --- | --- |
| Stage 1: access control, founder login + MFA, onboarding, staff accounts | 35/35 passed |
| Stage 2: patients, booking + race, prescriptions, pharmacy, isolation, role matrix | 70/70 passed |
| Stage 4: remaining routes (settings, branding, doctors, hold, replace batch, password reset…) | 14/14 passed |
| Signed-out sweep of every route and method | 58/58 passed |
| Route coverage: route/method pairs that returned success with the correct role | 58/58 |
| Server errors (HTTP 5xx) during the final run | 0 |
| Lint, typecheck, frontend unit tests (5), backend rule tests (18), DB test (PGlite), production build | all passed |

## Verified by test

| Requirement | What was proven |
| --- | --- |
| Five roles | platform_owner, hospital_admin, doctor, pharmacist and patient each signed in and received the right role from the database, never from user input. |
| Login per role | Staff (incl. founder): password + TOTP; data blocked until MFA (`MFA_REQUIRED`). Patients: password + emailed 6-digit code; wrong codes refused. Generic login errors; logout and password reset end sessions. |
| Role dashboards (API) | Founder summary/hospitals, admin dashboard/doctors/settings/audit, doctor dashboard/patients/appointments, pharmacist queue/inventory, patient home/prescriptions all return data. |
| Hospital onboarding | Founder created 2 hospitals with admin invites; duplicate address refused; admins registered from invite; pausing a hospital cut its staff off; reactivation works. |
| Data insertion and retrieval (API ↔ Supabase) | Staff invites, schedules, slots, bookings, drafts, issued prescriptions, medicines, stock batches, dispensing, sales, branding and settings written to and read back from Supabase. |
| No fictional data in the database | After setup the database held only the 6 reference interaction rules; no demo hospitals (`is_demo` = 0), no seed accounts. |
| Empty states (API) | Empty database: founder summary 0/0/0, empty hospital list, admin dashboard 0/0/0, doctor dashboard 0, empty patient home, empty prescriptions, inventory and queue. |
| Unauthorised access | All 53 protected route/methods return 401 when signed out; CSRF and wrong Origin rejected; 18 wrong-role calls return 403 (e.g. founder cannot read patient data; admin cannot read prescriptions). |
| Cross-hospital isolation | Admins see only their own doctors and dashboards; hospital B patient cannot book hospital A doctor; hospital B doctor cannot open A's consultation or prescription; admin A cannot edit B's schedules. |
| IDOR | A patient cannot read or cancel another patient's appointment or prescription. |
| Booking | Free slots computed from the schedule; past bookings refused; 10 simultaneous requests for one slot → exactly 1 succeeded. |
| Prescriptions | Draft → save (versioned; stale version refused) → interaction check (warfarin + aspirin flagged) → issue refused without override → issue; RX code generated; patient can read it. |
| Pharmacy | Lookup by code; expired batch detected and replaced; hold/release; collection code emailed; wrong code refused; dispense succeeded once (second attempt 409); stock reduced 100 → 70; PDF report generated. |
| Audit and logging | Audit log is append-only (UPDATE/DELETE refused); server log contained no emails, RX codes or one-time codes. |

## Bugs found and fixed during verification (local branch, not pushed)

1. `002_security.sql` — `app.audit()` read `auth.uid()` while running as `caresync_runtime`, which cannot be granted
   USAGE on Supabase's `auth` schema (the GRANT is silently ignored on Supabase). Every booking, prescription and
   pharmacy function failed. Fixed with a definer helper `app.uid()`. Invisible on plain Postgres/PGlite.
2. `006_admin_reports.sql` — `care_invite` took a `app.role` parameter; PostgREST needs schema access to cast it, so
   every staff invite failed ("permission denied for schema app"). Parameter changed to text and cast inside.
3. Earlier on this branch: CASE inside IF in `002_security.sql`, a type error blocking `next build`, the pdfkit
   bundling crash, and pgcrypto in the PGlite test.

## Frontend integration (live mode) — browser end-to-end, 13 Dec 2026

Live mode (`NEXT_PUBLIC_DATA_MODE=live`) renders `src/live/*` screens backed only by `/api/v1`; the original demo
remains for mock mode. Playwright drove the real UI against local Supabase, first on `next dev`, then on the
production build (`next start`, Secure `__Host-` cookies): **35/35 passed both times, 0 server errors, 0 browser
console errors.** Covered: founder sign-in + TOTP enrolment, empty console, add 2 hospitals, refresh persistence;
admin invite acceptance + MFA, invite doctor and pharmacist, weekly schedule, branding, PDF report, audit log, real
counts; doctor and pharmacist invite acceptance + MFA; inventory (3 medicines, valid + expired batches flagged);
patient self-registration + emailed code, empty home, booking from real slots, persistence after refresh;
consultation, warfarin + aspirin alert and override block, safe prescription issued; patient sees medicine names +
QR; pharmacist lookup, expired-batch block, replace batch, wrong code refused, emailed code dispenses, stock 100 → 70,
PDF report; patient blocked from admin page and other hospital; founder blocked from hospital pages; hospital B admin
sees 0/0/0; sign-out. API suites re-run afterwards: 35/35, 70/70, 14/14, sweep 60/60.

Fixed during integration (migration 008): doctors had no medicine list (`care_medicines`); `care_call` returned any
appointment's video room (ownership check added); prescriptions lacked medicine names; pharmacy daily report failed
("result" ambiguous). Deployment guard removed; all other production configuration checks kept.

## Not verified (implemented or missing, but not proven)

- Live Supabase project and Vercel deployment (no access from this session; see docs/GO-LIVE.md).
- Real Resend delivery; email-confirmation and password-recovery links (no recovery page yet).
- Real email delivery (Resend), email-confirmation and recovery links, invite emails to real inboxes.
- Hosted Supabase project and Vercel deployment; production guard intentionally still on.
- Logo upload/storage, prescription PDF/QR, pharmacy labels, video call endpoint, stored reports/download,
  scheduled daily reports and no-show marking, health check (missing per `BACKEND-PACKAGE-REPORT.txt`).
- Load testing, independent penetration testing.

## Conclusion

The backend API and database are verified end to end against a real local Supabase for all five roles, onboarding,
the core care and pharmacy workflows, access control and hospital isolation, after two blocking bugs were fixed.
CareSync as a product is **not complete**: the frontend still runs on demo data and the items above remain.
