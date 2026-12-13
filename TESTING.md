# Verification report — 13 December 2026

## Passed in the offline Chromium preview

- Console renders six hospitals, 84 doctors, 412 appointments, 267 prescriptions.
- Add hospital with manual colour selection: added a seventh hospital, visible at top of the console.
- Pharmacy: B2291 scan reports expired; blocked totals exclude Risek (PKR 1,290 subtotal / PKR 1,161 net). Replace batch unlocks the OTP field, six digits allow dispensing, and the reports screen displays the sale.
- Patient prescription renders the QR canvas; booking a free slot returns to patient home; doctor issues a new prescription and the patient sees the same record during the session.
- Prescription screen at 390px: document scroll width equals 390px; no page JavaScript errors during tested workflows.

## Passed using installed TypeScript and Node assertions

Strict compilation of colour, pharmacy rules, typed services and seed modules; month-end expiry boundaries, blocked/replaced totals, prescription identifier format, and accent contrast across 20 deterministic brand colours in both modes.

## Not verified

The npm registry and GitHub remote are unreachable in this environment. The full Next.js install, framework build, complete TypeScript check, ESLint, Prettier, Vitest and production-server Playwright suite have not been executed. The included tests are provided for a connected development machine. The offline preview browser smoke test does not establish production security, real clinical safety, or complete specification compliance.

Additional offline browser checks passed: dark mode, SVG logo colour detection and reset, mock staff sign-in and six-digit verification, video chat and call end, prescription PDF download (A4, one page).

## Packaging audit — 13 December 2026

- PASS: rebuilt both preview variants with TypeScript 5.8.3 and the bundled existing preview runtimes. Browser HTML-content tests (Chromium offline, not file URLs) passed for console, both themes, SVG colour detection, add hospital, expired-batch block and replacement, OTP dispensing, report, prescription QR/PDF, booking, consultation, and 390px mobile width; zero console/page errors.
- PASS: strict global TypeScript compilation of pure business/service modules and equivalent Node assertions for the five existing business-rule test groups. This is not a Vitest execution.
- FAIL/BLOCKED: direct file:// navigation returned ERR_BLOCKED_BY_ADMINISTRATOR. The supplied preview:test command should be run on a normal desktop browser environment.
- FAIL/BLOCKED: format (Prettier absent), lint (ESLint absent), full typecheck (dependencies and React/Next declarations absent), test (Vitest absent), build (Next absent). Fixed the duplicate Hospital import and nullable booking state that the partial compiler exposed. Full verification still required.
- FAIL/BLOCKED: package-lock.json not present in original copies or uploaded ZIP. npm install --package-lock-only could not resolve registry; offline retry returned ENOTCACHED. No dependency versions changed. npm ci requires a genuine generated lockfile.
- PASS (limited pattern scan): no real credential signatures identified in text/code or PDF text; demo-only authentication fixture and original project attribution/mock records intentionally preserved. Binary images and Git history are not covered by the pattern scan. No real .env file in package.
- No production release claim. Previous demo limitations remain.
