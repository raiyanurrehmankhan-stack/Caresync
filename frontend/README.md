# CareSync frontend

CareSync is a fictional multi-hospital SaaS frontend demo based on the supplied [frontend specification v1.3](docs/CareSync_Frontend_Spec.pdf), the twelve design references and the two reference HTML demos. It supports the platform console, hospital onboarding, patient journey, doctor prescription workflow, pharmacist dispensing, reports and hospital branding. It is a **mock-data implementation, not a production clinical or authentication system**.

## Open the preview (no installation)

Double-click `OPEN-WEB-APP.html` in Chrome, Edge or Firefox. Alternatively open `preview/index.html`, keeping its adjacent CSS, scripts and vendor files together. Use the demo role switcher to inspect each portal, or choose a login screen. Demo sign-in: any valid-format email, password `demo1234`, and any six-digit verification code. All changes are in memory and reset on reload; only the colour theme preference is saved locally. Clinical data is available only for fictional Meher Medical Centre. Never enter real patient data.

## Run the Next.js project

Requirements: Node.js 20.9+ (22 recommended), npm, network access to the npm registry.

```sh
npm install --package-lock-only  # only when the lockfile is absent
npm ci
npm run dev
```

Visit http://localhost:3000. To verify the production project, run `npm run format`, `npm run lint`, `npm run typecheck`, `npm test`, and `npm run build`; run `npx playwright install chromium`, `npm run preview:test` (offline file URLs), and `npm run test:e2e` for browser tests. Full dependency installation and Next production build were unavailable in the creation environment; see DECISIONS.md and TESTING.md. The offline preview is generated from the React source using an older bundled React runtime, not a Next production build.

## Structure

- `src/app/` — Next.js App Router, shared styles, catch-all route entry
- `src/features/` — console, branding, patient, clinical, login, reports and video screens
- `src/components/` — common UI and CareSync brand component
- `src/services/` — typed service contracts
- `src/mock/` — fictional seed records and in-memory service implementations
- `src/lib/brand/` — logo detection, sanitisation/rasterisation, theme derivation
- `src/lib/pharmacy/` — expiry, totals and cryptographic prescription IDs
- `src/middleware.ts` — nonce-based CSP for the Next server (unverified until dependencies can be installed)
- `tests/` — Vitest and Playwright test sources
- `design/`, `docs/`, `reference/` — original supplied materials
- `preview/` — standalone browser demo
- `public/` — static asset directory (currently empty except its tracking marker; application icon is in `src/app/`)
- `OPEN-WEB-APP.html` — self-contained generated HTML preview
- `scripts/build-preview.cjs` — offline preview generator: `npm run preview:build` after dependency installation; local React and QR runtime files are included
- `scripts/verify-preview.cjs` — file URL browser verification: `npm run preview:test`
- `design/original-references/` — all 12 original uploaded JPEGs, including the original logo mockup (outdated according to CLAUDE.md)

## Screens and routes

| Screen | Route | Demo role |
| --- | --- | --- |
| S1 Platform console | `/console` | Platform owner |
| S2 Add hospital | `/console/hospitals/new` | Platform owner |
| S3 Patient / staff sign-in | `/h/meher-medical/login`, `/h/meher-medical/staff-login` | Public |
| S4 Patient home | `/h/meher-medical/home` | Patient |
| S5 Booking | `/h/meher-medical/book` | Patient |
| S6 Consultation | `/h/meher-medical/consult/appt-demo` | Doctor |
| S7 Prescription detail | `/h/meher-medical/prescriptions/rx-demo` | Patient, doctor, pharmacist |
| S8 Video consultation | `/h/meher-medical/appointments/appt-demo/call` | Patient, doctor |
| S9 Dispensing | `/h/meher-medical/pharmacy` | Pharmacist |
| S10 Reports | `/h/meher-medical/reports` | Doctor, pharmacist, hospital admin |
| S11 Branding | `/h/meher-medical/settings/branding` | Hospital admin |
| S12 Mobile | Patient home, prescription and booking routes | Patient |

The role switcher is deliberately included for the pitch demo. It is not authentication. A real backend must enforce authorization and tenant scoping, supply secure cookies, implement storage and replace the mock service contracts. Other queue entries and out-of-scope sections are preview placeholders. No live media, payments, OTPs or SMS are transmitted.

## GitHub

Origin: https://github.com/raiyanurrehmankhan-stack/Caresync

The release ZIP excludes Git history; the original workspace preserves it. The remote was not reachable and no push was performed. See `PUSH-TO-GITHUB.txt`. First sign in to GitHub on your own device (never put credentials in project files), and inspect the remote before pushing:

```sh
git remote -v
git fetch origin
git branch -r
```

If the repository is empty, `git push -u origin main`. If it already contains work, preserve that work, review differences and push a new unused branch, e.g. `git switch -c frontend-v1` then `git push -u origin frontend-v1`. Do not force push. Full acceptance and tag v0.1.0 are pending verified Next build and remaining requirements.

## Audit status (13 December 2026)

Original UI and framework retained. Two source-level TypeScript defects fixed; standalone preview rebuilt and tested through browser HTML injection with zero errors. Direct file URL access is blocked by the audit environment. No package lockfile was available and registry/DNS access prevented generating a genuine one. Do not treat the package as a verified Next.js build until all checks in TESTING.md pass.
