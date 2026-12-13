# CareSync backend code — independent review package

This contains modular TypeScript backend source, Next.js route adapters, SQL migration candidates, tests and documentation.
It does **not** contain or replace the latest GitHub frontend, and is **not ready for production deployment**.
The current Git checkout and npm registry were inaccessible; no outdated frontend ZIP was used. No Git branch/commit,
Supabase migration, remote change or push was performed. No dependency lockfile was fabricated.

## Layout

- `src/server/`: separate auth, platform, admin, branding, appointments, patients, prescriptions, pharmacy, reports,
  video, config, Supabase and shared modules.
- `src/app/api/v1/`: individual Next Route Handler files; 58 candidate method implementations across 53 files.
- `supabase/migrations/`: 7 independent ordered SQL files; `seed.sql`: mandatory reference rules only.
- `tests/backend/`: local business-rule tests and a database compatibility test requiring PGlite.
- `src/contracts/backend-client.ts`: same-origin browser HTTP helper; not connected to current UI.
- `docs/`: dependencies, setup, security, migration rollback, route inventory and integration checklist.

## Verify the isolated rules (Node 22)

```cmd
cd frontend
node --experimental-strip-types --test tests/backend/rules.test.mjs
node scripts/verify-backend-overlay.mjs
```

See `PACKAGE-REPORT.txt` at the archive root for actual test results and outstanding features. Read the founder setup
and integration checklist before copying anything into the real repository. The code intentionally refuses production
backend execution until integration and security review have passed. Do not disable that guard merely to deploy.
