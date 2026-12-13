# Dedicated integration phase (not performed)

The source checkout and npm registry could not be resolved. The old ZIP is intentionally not used. The individual
rule modules passed local tests; database-dependent code must be treated as unverified. Do not integrate it into a
production checkout until the database and API unit/integration gates are passed.

- Compare actual `main` source with the PDF. Preserve `_s`, `_i`, `outputFileTracingRoot`, and client-only
  `concatenateModules = false`; do not redesign or overwrite Next config.
- Replace live screen data with calls to the verified `/api/v1` adapters. Retain local mock implementations only.
- Use real verified profile, patient registration/invite, founder sign-in, staff/doctor management, schedule editor,
  inventory creation, appointment and prescription screens. Ensure empty states and no hard-coded statistics/IDs.
- Complete email confirmation and password recovery callback, authenticated video admission and call endpoint,
  logo processing/storage, prescription PDF/QR, labels, report generation/storage/download and scheduled job.
- Finish pagination, filtered scope handling, public health check, contract DTOs and generated OpenAPI; verify exact
  wording and frontend route shapes, same-tenant/cross-tenant 403/404 behavior and all roles for all methods.
- Validate real Postgres 10-request booking race (exactly one success), expired scan, replace, wrong OTP increments,
  correct dispense, retry 409, stock atomicity, audit immutability, two-hospital RLS and no PHI in logs or daily PDFs.
- Ensure production cannot enable mocks; no demo session or fictitious data. Use independent security review.
- Run genuine npm ci, format:check, lint, typecheck, existing unit/e2e, backend rules and database tests, production
  build/start, smoke workflow and browser console checks. Run all again in a freshly extracted final integrated ZIP.
