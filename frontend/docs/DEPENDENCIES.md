# Dependency merge (not a replacement package.json)

Use the current `main` checkout in `frontend/`. Preserve its package.json, genuine lockfile, existing scripts, tests,
configuration and all three founder-specified build fixes. Node.js 22 or newer is required.

After reviewing the overlay, install actual packages with network access from the current project folder:

```cmd
npm install @supabase/ssr @supabase/supabase-js server-only pdfkit
npm install -D @types/pdfkit @electric-sql/pglite
```

The existing project is expected to provide Zod, TypeScript and Next.js; their actual versions were not accessible.
Use the actual dependency versions resolved by npm; no offline fabricated lockfile is included. Add a script for
`node --experimental-strip-types --test tests/backend/rules.test.mjs` and a separate one for database.test.mjs.
Run the existing test commands as well. Install and test dependencies before making any deployment decision.
