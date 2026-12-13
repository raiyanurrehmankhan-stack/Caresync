# CareSync front end

Before doing anything else, read docs/CareSync_Frontend_Spec.pdf completely. It is the single source of truth for this project.

- Follow section 0 (build exactly what is written, do not ask questions, log choices in DECISIONS.md).
- Follow section 12A (tidy folder, Git commits, push to GitHub when the repository URL is given).
- Reference images are in /design. Reference demos are in /reference. Section 16 of the spec lists where the images are wrong.
- Work in phases 1 to 6 from section 15 and commit after each phase.
- The CareSync logo is the outlined plus mark in design/CareSync_mark_light.svg and design/CareSync_mark_dark.svg. Images that show two overlapping rings are out of date.

## Current status — 13 December 2026

- Done: existing project backed up; original assets retained/recovered; source defects fixed; local preview generator and verification script added; package structural checks and browser HTML-content smoke tests run.
- Pending: genuine npm lockfile, format/lint/full typecheck/Vitest/Next build, direct file:// tests, remote push; production backend and earlier limitations in DECISIONS.md remain.
- Continue with START-HERE.txt, TESTING.md and PUSH-TO-GITHUB.txt. Do not redesign or overwrite remote history.
