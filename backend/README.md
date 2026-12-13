# CareSync backend

Lives in this `backend/` folder; it runs inside the Next.js app in `../frontend` (same domain, cookies and security
headers). The 55 URL entry points stay in `frontend/src/app/api/v1/**/route.ts` because Next.js only serves routes
from its own app folder; each is a one-line re-export of a handler from `backend/src/server` via the `@backend/*`
alias. Packages are installed once, in `frontend/node_modules`.

| Path | Contents |
| --- | --- |
| `src/server/` | route handlers, business rules, auth, Supabase clients, config |
| `src/contracts/` | API client contract |
| `supabase/migrations/` | database schema, RLS, functions (001–008); `supabase/seed.sql` reference rules |
| `tests/` | rule tests and PGlite database test (`npm run test:backend`, `npm run test:backend:db` from `frontend/`) |
| `scripts/` | static route/migration consistency check |
| `docs/` | go-live checklist, verification report, security, setup, rollback, backend plan |
| `.env.example` | names of environment variables to set in Vercel (no values) |

# CareSync backend code — independent review package

This contains modular TypeScript backend source, Next.js route adapters, SQL migration candidates, tests and documentation.
It does **not** contain or replace the latest GitHub frontend, and is **not ready for production deployment**.
The current Git checkout and npm registry were inaccessible; no outdated frontend ZIP was used. No Git branch/commit,
Supabase migration, remote change or push was performed. No dependency lockfile was fabricated.

## Layout

- `src/server/`: separate auth, platform, admin, branding, appointments, patients, prescriptions, pharmacy, reports,
  video, config, Supabase and shared modules.
- `src/app/api/v1/`: individual Next Route Handler files; 58 candidate method implementations across 53 files.
- `supabase/migrations/`: 8 ordered SQL files; `seed.sql`: mandatory reference rules only.
- `tests/`: local business-rule tests and a database compatibility test requiring PGlite.
- `src/contracts/backend-client.ts`: same-origin browser HTTP helper; not connected to current UI.
- `docs/`: dependencies, setup, security, migration rollback, route inventory and integration checklist.

## Verify the isolated rules (Node 22)

```cmd
cd frontend
node --experimental-strip-types --test tests/rules.test.mjs   (or from frontend/: npm run test:backend)
node scripts/verify-backend-overlay.mjs
```

See `PACKAGE-REPORT.txt` at the archive root for actual test results and outstanding features. Read the founder setup
and integration checklist before copying anything into the real repository. The code intentionally refuses production
backend execution until integration and security review have passed. Do not disable that guard merely to deploy.
