# Decisions

- Current GitHub checkout and npm registry are unreachable; no obsolete ZIP, fabricated Git history, or fake lockfile used.
- Backend provided as independent frontend-relative files; production execution deliberately blocked until verification.
- Data stored in integer paisa, UTC timestamps; Karachi boundaries used for calendar rules.
- Database code uses a non-login, non-bypass runtime role and fixed-search-path narrow RPCs; actual role/grant tests pending.
- Auth-only RPCs use a distinct gateway secret; OTPs use a separate keyed digest; no service role for ordinary user actions.
- Invitation binds verified email to role; no user-selectable staff role and no production demo record.
- Prescription lookup uses POST JSON rather than a clinical code in a URL (approved privacy deviation).
- Partial dispensing uses per-sale request keys and a fresh OTP for each continuation; same-request replay denied.
- Logo format sniffing alone is insufficient; unsafe upload not exposed. Video room validation alone is insufficient;
  no public room join URL is exposed. Report storage/cron and recovery integration explicitly remain incomplete.
- All module tests available without dependencies run using Node 22 built-in test runner; DB tests require real install.
