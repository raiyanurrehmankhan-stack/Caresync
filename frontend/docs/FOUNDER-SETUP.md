# Founder setup — after integration and database verification

**Do not deploy or apply this independent overlay to live patient data.** It is not the complete integrated application.

1. Clone `https://github.com/raiyanurrehmankhan-stack/Caresync.git` in a local Windows Command Prompt, switch to main,
   and confirm the exact commit. Make a sibling backup excluding `.git`, `node_modules` and `.next` before changes.
2. Create `backend-v1` locally, preserving the existing repository history. Never merge `claude/supabase-setup`.
3. Compare every file before copying. The ZIP contains paths relative to the repository's `frontend/` folder.
   Do not overwrite any existing files blindly. Merge package scripts and actual dependency installation separately.
4. Use a disposable Supabase project for integration, separate from the production project. Enable email sign-in,
   confirmation, TOTP and correctly configured email templates, site URL and allowlisted redirects.
5. Test migrations in order, with backups. Confirm dedicated runtime role ownership and forced RLS. Configure a
   random server-only `AUTH_GATEWAY_SECRET` of at least 32 bytes and its SHA-256 hex digest in `app.gateway_config`
   using a private local SQL session. Never put the secret or its digest into committed files. The same secret value
   must be available only to the server. Review database parameter logging and restrict PostgREST function access.
6. Bootstrap the founder by creating their actual confirmed Auth user privately in the Supabase dashboard, then insert
   exactly one corresponding platform_owner profile with `hospital_id=NULL` and their real display name. No default
   password, fictional user, seed account or automatic login. Enrol TOTP through the application after integration.
7. Set the environment variable names listed in `.env.backend.example` in private Vercel settings. Use the founder's
   Supabase URL; never send keys in chat. Configure a verified mail sender/domain and the mail API key. Production
   must use live mode and Node.js 22+. The service role must be server-only. Review report/logo bucket policies later.
8. Implement and verify the remaining integrations listed in PACKAGE-REPORT.txt. The environment guard intentionally
   refuses production execution in this independent package. Remove it only in a reviewed commit after every gate
   passes on the actual checkout and a clean extracted delivery. Do not remove it to bypass tests.
9. Only the founder can authorise applying migrations to the live Supabase project. No live database changes were made.
