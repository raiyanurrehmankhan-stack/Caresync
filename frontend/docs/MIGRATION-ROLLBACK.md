# Migration sequence and rollback plan

These SQL files are **unexecuted candidates**, not approved production migrations. Use a disposable Supabase database
or PGlite with appropriate compatibility support first. Do not apply them to the founder's live project.

| File | Purpose | Rollback consideration |
|---|---|---|
| 001_schema.sql | Tables, constraints, indexes, forced RLS, default deny | Restore pre-migration backup. Drop only in a disposable database after dependent functions/tables. |
| 002_security.sql | Non-login runtime role, session/tenant helpers, scoped policies, audit immutability | Revoke new RPC grants before removing policies/helpers; preserve audit evidence. Restore backup if uncertain. |
| 003_auth.sql | Login counters, server-bound sessions, patient code operations | Revoke function execution; invalidate active sessions before replacing auth functions. |
| 004_booking_prescriptions.sql | Atomic booking and prescription RPCs | Revoke RPC execution; retain created clinical records; migrate forward or restore with founder approval. |
| 005_pharmacy.sql | Scan, replacement, OTP, sales and stock transactions | Stop writes; reconcile sale and stock ledgers before restore or forward fix. Never silently undo a dispensing transaction. |
| 006_admin_reports.sql | Scoped administration, invitations, aggregate queries and report data | Revoke new functions; preserve hospital and account identities. Restore only after assessing new records. |
| 007_reference_rules.sql | Mandatory reference interaction rules | Preserve existing rule records; remove only explicitly identified inserted rows in a reviewed rollback. |

No rollback SQL is automatically executed. Back up the database, Auth and Storage before a live migration. Hosted
Supabase role ownership, pgcrypto schema and grants must be tested; PGlite might not provide the required extension.
