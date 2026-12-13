# Security status — review-only backend overlay

Implemented candidates: server-only Supabase client with HTTP-only cookies, CSRF origin and token check, Zod request
validation, private JSON responses, redacted generic errors, five-role checks, server-side session assurance and idle
limits, secret-gated auth RPCs, keyed OTP digest, transactional stock/booking SQL, composite tenant references and forced
RLS declarations. No browser Supabase SDK is used by the new fetch helper. No service-role key is included.

These are code-level measures, not a verified security result. The current frontend was inaccessible. Hosted Supabase
roles, function ownership, Auth email confirmation/recovery, MFA, session refresh, database logging, provider limits,
RLS enforcement, CSRF, CSP, concurrency and audit completeness require actual integration/security tests. SQL functions
owned by the migration administrator are intentionally narrow and need independent review for privilege escalation.
The SQL runtime role has no direct login. No tenant clinical rows should be directly exposed to browser JWT roles.

Missing or incomplete: private report storage and scheduler, safe logo decoding/re-encoding and storage policies,
authorised video provider join, prescription PDF/QR and label routes, production UI integration, all frontend mock
removal and empty-state tests, email callback/recovery flow, complete OpenAPI/RBAC matrix tests, retention verification.
The existing frontend might still expose mocks if deployed separately; this package does not alter that deployment.

Do not use real patient data until independent penetration testing, Pakistani health-data legal review, backups,
restoration rehearsal, operational monitoring, clinical rule validation and key management are complete. Never log
passwords, bearer tokens, email addresses, OTPs or patient fields. Do not commit real environment files.
