# Decisions

- 2026-12-13 — Built in the isolated workspace and packaged as `caresync-frontend`; the founder's Desktop is not accessible from this environment.
- 2026-12-13 — Retained the original specification, reference images and both HTML demos; PDF text takes precedence over generated mockup errors.
- 2026-12-13 — Implemented a pitch-demo role switcher to make all roles accessible with fictional data; real auth and server-side authorization are not implemented.
- 2026-12-13 — The owner Open action shows only aggregate information rather than the pharmacy detail; avoids revealing patient records, resolving the conflicting owner-view instructions conservatively.
- 2026-12-13 — Clinical demo data is restricted to Meher Medical Centre; other tenants have onboarding and aggregate records only, preventing cross-tenant mock data exposure.
- 2026-12-13 — Used native React state and forms plus typed mock service contracts for the first working pass; TanStack Query, Zustand, Radix and react-hook-form/Zod are declared dependencies but not wired, Tailwind utilities are not integrated, and message file extraction remains incomplete. CSS tokens and responsive custom styles are implemented.
- 2026-12-13 — Used a Next catch-all App Router entry and client route guards; separate per-role route files, backend authorization/cookie sessions, console import boundary lint enforcement, comprehensive server validation, and complete security testing are pending. The root demo currently loads the fictional dataset in client memory even on console views.
- 2026-12-13 — Dependency installation blocked by network/DNS; provided an offline single-file preview using the locally available React 16 UMD, QRCode MIT implementation and thin SVG icon fallback; the Next source uses lucide-react and qrcode. Preview uses system font fallback and is not a production runtime.
- 2026-12-13 — Used a lightweight A4 PDF writer behind ReportService rather than an external PDF library to enable offline downloads. Complex pagination, QR inclusion in the PDF, and complete scheduled report integration are pending.
- 2026-12-13 — Booking uses the supplied demo week and deterministic mock slots; actual scheduling constraints, appointment join-window validation, clinician locations and live conflict checks require further refinement.
- 2026-12-13 — Pharmacy supports the seeded Zainab workflow and known replacement batch; additional queue records are previews. Full stock accounting, partial dispensing, all stock scan cases, clinical interaction database, and multiple prescription history remain pending.
- 2026-12-13 — Video uses neutral avatar tiles and simulated controls/chat, with a typed Jitsi provider placeholder; no live call or actual report upload is performed.
- 2026-12-13 — Branding files are rasterised after SVG sanitisation; preview colours are derived from the PDF algorithm; persistence is mock in-memory only. Per-user persisted settings and complete branding acceptance remain pending.
- 2026-12-13 — The phase-based release checklist is not signed off: offline browser smoke tests and strict business-logic checks passed, but full Next dependency installation, format/lint/typecheck/Vitest/build and Playwright suite are not verified. Local commits group related screens; no release tag was created.
- 2026-12-13 — Remote reachability and repository privacy could not be verified; origin set to the supplied project URL, not the secondary profile URL. No remote change made.

## Push pending

Run `git remote -v`, `git fetch origin`, and `git branch -r` with the founder's existing GitHub credentials. For an empty remote run `git push -u origin main`. If existing content differs, use an unused `frontend-v1` branch without rewriting history. Verify privacy and acceptance before tagging or merging. Never force push.

## Packaging audit — 2026-12-13

- Missing root HTML and startup guide in the full working tree → recovered them from the prior code-only archive.
- Preview builder depended on machine-specific vendor paths and had no package command → included the existing licensed runtimes and QR source, added preview:build, generated standalone and split-file previews.
- Duplicate Hospital import (icon and data type) → aliased the type to HospitalRecord, preserving the icon.
- Booking state inferred the slot as permanently null → declared its nullable object type explicitly.
- Missing full-resolution uploaded reference set and original logo mockup → copied all 12 JPEGs into design/original-references without replacing existing references.
- Empty public directory would not survive Git → added public/.gitkeep.
- Incomplete ignore rules → added OS/editor/log/cache exclusions.
- No repeatable file URL check → added scripts/verify-preview.cjs and preview:test.
- Startup and Git instructions were incomplete for a clean archive → updated README, CLAUDE, START-HERE and added PUSH-TO-GITHUB.txt.
- Missing audit status and full file inventory → updated TESTING.md and added PROJECT-STRUCTURE.txt.
- Genuine package-lock.json could not be recovered/generated because npm DNS/cache access failed → dependency versions left unchanged; no fabricated lockfile.
- Administrator policy rejected file:// navigation → tested exact HTML content in offline Chromium instead; direct file verification remains failed/blocked.
- Original repository and archive were not accessible on the user's computer → kept the backup in the workspace, prepared downloadable ZIP and parent copy, and attempted a non-force main push.

## Build lint fix — 2026-12-13

- src/features/app.tsx line 96: unused setState updater argument `s` failed @typescript-eslint/no-unused-vars during `next build` → renamed to `_s`; no behaviour change.
- src/features/clinical.tsx line 61 (col 1617): unused map index `i` in the dispensing queue `.map((q, i) => …)` failed the same rule → renamed to `_i`; the separate `i` used inside the preceding `.filter` callback is untouched; no behaviour change.
- src-backup/ (new): safety copy of src was requested before changes → restored the unmodified src from the initial commit (71a80f4), since the two renames were already committed; added `src-backup/` to .gitignore so it is never committed or packaged (it is already outside tsconfig, ESLint and Next lint scope).
- next.config.mjs: Next warned about multiple lockfiles when parent folders hold a package-lock.json → set `outputFileTracingRoot` to the project folder via `dirname(fileURLToPath(import.meta.url))` (ESM form); existing security headers unchanged.
- next.config.mjs: on Vercel every page returned "Application error: a server-side exception" (500) because webpack module concatenation left src/features/app.tsx out of the React Client Manifest ("Could not find the module …app.tsx#default"); bug predates this session and was hidden by the earlier lint failure → disabled `optimization.concatenateModules` for the client (browser) bundle only; verified clean build, 10 routes return 200, pages render and role switching works in Chromium with no console errors.

## Backend overlay imported to branch backend-v1 — 2026-12-13

- Added the backend package (CareSync-Backend-Code.zip) unchanged except the fixes below: src/app/api/v1 (53 routes), src/server, src/contracts, supabase/migrations 001–007, supabase/seed.sql (6 reference rules, no fictional records), tests/backend, scripts/verify-backend-overlay.mjs, docs (setup, security, rollback, checklists), .env.backend.example, README-BACKEND.md; zip-root PACKAGE-REPORT.txt saved as docs/BACKEND-PACKAGE-REPORT.txt.
- supabase/migrations/002_security.sql: migration failed on Postgres ("syntax error at end of input") because PL/pgSQL ends an IF condition at the first THEN, including one inside CASE → wrapped the CASE expression in brackets.
- src/server/config/environment.ts: TS2367 broke `next build` (NODE_ENV narrowed by the earlier guard) → read NODE_ENV once into a `string` const used by both checks; production guard unchanged and still blocks deployment.
- next.config.mjs: build crashed collecting /api/v1/reports/generate because webpack bundled pdfkit and broke its font file loading → added serverExternalPackages: ['pdfkit']; earlier tracing-root and client concatenation fixes kept.
- tests/backend/database.test.mjs: PGlite lacked pgcrypto so the test never reached the SQL → load @electric-sql/pglite/contrib/pgcrypto via PGlite extensions.
- package.json / package-lock.json: added @supabase/ssr, @supabase/supabase-js, server-only, pdfkit, @types/pdfkit (dev), @electric-sql/pglite (dev), scripts test:backend and test:backend:db, engines node >=22; no existing package upgraded or removed.
- Verified: lint, typecheck, 5 frontend unit tests, 18 backend rule tests, database test (migrations + forced RLS + tenant scope), production build (53 API routes), pages load with no browser console errors; API refuses requests by design (production guard).
- Not done: screens still use mock data; missing features listed in docs/BACKEND-PACKAGE-REPORT.txt; nothing applied to Supabase; main unchanged.

## End-to-end verification on local Supabase — 2026-12-13

- supabase/migrations/002_security.sql: on real Supabase every booking, prescription and pharmacy RPC failed ("permission denied for schema auth") because app.audit() (security invoker) called auth.uid() as caresync_runtime, and Supabase silently ignores granting auth schema USAGE to it → added definer helper app.uid() and used it in app.audit().
- supabase/migrations/006_admin_reports.sql: every staff invite failed ("permission denied for schema app") because care_invite took an app.role parameter that PostgREST cannot cast for authenticated users → parameter is now text, cast to app.role inside after the existing validation; grants updated.
- docs/VERIFICATION-REPORT.md (new): results of the end-to-end run (177/177 checks, 58/58 routes, 0 server errors) and what remains unverified.

## Live frontend integration — 2026-12-13

- src/live/api.ts, common.tsx, live-app.tsx, live-care.tsx, live-pharmacy.tsx, live-ops.tsx (new): live-mode screens for all five roles using only same-origin /api/v1 (CSRF, cookies; no Supabase keys in the browser), existing UI components and CSS, real data, loading/error/empty states. No fictional content in live mode.
- src/app/[[...path]]/page.tsx: renders LiveApp when NEXT_PUBLIC_DATA_MODE=live, otherwise the original demo App (kept unchanged for local/offline use).
- supabase/migrations/008_medicine_catalogue.sql (new): care_medicines (doctor/pharmacist, own hospital, names only); care_call ownership + hospital check (previously any appointment id returned a room token); medicine names on prescription items via runtime-only helper app.medicine_label; care_report_data "result" ambiguity fix (pharmacy daily report always failed).
- src/app/api/v1/medicines and appointments/[id]/call (new routes), handlers in server/pharmacy and server/appointments.
- src/server/config/environment.ts: removed the pre-integration production guard after all gates passed; secret, live-mode, HTTPS-origin and DEV_ checks unchanged.
- docs/GO-LIVE.md (new) and docs/VERIFICATION-REPORT.md (updated).

## Separate backend/ folder — 2026-12-13

- Moved (git mv, history kept) src/server, src/contracts, supabase/, tests/backend, scripts/verify-backend-overlay.mjs, README-BACKEND.md and backend docs to the repository-root backend/ folder; added backend/.env.example (variable names only; previously never committed because .env* is git-ignored) and backend/eslint.config.mjs (reuses frontend rules).
- frontend/src/app/api/v1/**/route.ts: the 55 URL entry points stay (Next.js serves routes only from its app folder) and now re-export from `@backend/server/...`.
- tsconfig.json: `@backend/*` path, backend sources included, the six backend packages mapped to frontend/node_modules.
- next.config.mjs: experimental.externalDir; `@backend` alias; frontend/node_modules resolution; server build only: `server-only` imported from backend/src resolves to its server build (Next.js does not assign server layers to files outside the app folder, so the client guard threw), and pdfkit stays external (serverExternalPackages does not apply outside the app folder). The client build keeps the server-only guard.
- package.json: lint also lints backend/; backend test scripts point to ../backend/tests.
- Verified on the new layout: lint, typecheck, unit 5/5, backend rules 18/18, DB 1/1, static check, production build (55 API routes); against local Supabase with the production server: browser 35/35, API 35/35, 70/70, 14/14, sweep 60/60.
