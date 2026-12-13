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

## Supabase integration (infrastructure only) — 2026-12-13

- package.json / package-lock.json: no Supabase SDK → added @supabase/supabase-js ^2.120.0, @supabase/ssr ^0.12.7 and server-only; added engines node >=22 (required by supabase-js 2.120); npm re-sorted keys alphabetically; no existing package upgraded or removed.
- src/lib/supabase/env.ts (new): reads NEXT_PUBLIC_SUPABASE_URL and NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY, returns null when unset so the site still works, and derives the CSP connect-src origins.
- src/lib/supabase/client.ts (new): browser client via createBrowserClient with public values only.
- src/lib/supabase/server.ts (new): per-request server client via createServerClient and next/headers cookies; guarded by `server-only`.
- src/lib/supabase/middleware.ts (new): updateSession refreshes auth cookies with auth.getClaims(), copies Supabase's no-cache headers onto responses that set cookies, keeps the existing request headers (nonce/CSP), and skips cleanly when Supabase is not configured.
- src/middleware.ts: CSP had no connect-src, so the browser would block Supabase → added connect-src 'self' plus the Supabase https/wss origin; response now comes from updateSession; nonce and every other CSP directive unchanged.
- .env.example: added the two public Supabase variable names (empty) and a commented, server-only SUPABASE_SECRET_KEY note. Values live only in the Git-ignored .env.local and in Vercel.
- Not done by design: no admin/secret-key client, no tables, no RLS policies, no screens wired to Supabase, no real login — pending schema approval.

## Database schema v1 (drafted and tested, not applied) — 2026-12-13

- supabase/migrations/20261213120000_initial_schema.sql (new, repository root): 15 tables (hospitals, profiles, platform_owners, memberships, doctors, doctor_schedules, patients, appointments, medicines, stock_batches, prescriptions, prescription_items, dispensings, dispensing_items, audit_log), RLS on every table, deny-by-default grants, and permission-checked functions for console counts, hospital creation/status, admin grants, branding/settings, issuing, lookup by code, dispensing and audit logging.
- Server-controlled values: RX codes (crypto random, spec 9), draft status, validity cap, catalogue prices, dispensed quantities, totals and stock decrements; double booking blocked by a unique index; quantities and colours validated by CHECK constraints.
- Blocked dispensing returns {"blocked":"expired_batch"} instead of raising, so the blocked attempt stays in the audit log for the daily report.
- supabase/tests/ (new, test only): Supabase stub plus 58 role-by-role security checks; all passed on local PostgreSQL 16.
- supabase/README.md (new): how to apply the migration, make the founder platform owner, and run the tests.
- Not applied to the live Supabase project; the app still uses mock data.
