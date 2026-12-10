# Retrospective — Ridaos recovery and final delivery

**Phase:** Recovery & Final Delivery<br>
**Date:** 2026-12-10<br>
**Result:** recovery checkpoint remains the source of truth; a focused Home motion polish was built and checked; external owner gates remain open.

## Context

The ChatGPT/Codex application was reinstalled while the Ridaos project remained in the user's Documents workspace. The task was to resume the active branch without restarting completed phases or losing local evidence, then ensure the recovery path survives a further app restore.

## Problem and cause

Application history, browser state, tracked source, and untracked local evidence are separate persistence layers. Reinstalling the application removed the previous browser tab set but did not remove the project workspace. Some QA screenshots, browser-profile data, backups, and helper scripts remain untracked and may contain private or test data.

## Resolution and evidence

- Verified the local branch and GitHub remote at `d4d125eb9e2e264c67030acd9604fbbefb871854`; upstream tracking is present and all untracked files remain untouched.
- Verified Vercel's deployment for that SHA is READY, has no Production target, and project SSO protection is enabled for deployment aliases; the project reports `live=false`.
- Read-only checks reconfirmed Supabase DTI QA as ACTIVE_HEALTHY. Preview environment metadata was queried without decrypting values; it contains the existing client-side QA variables and no `BREVO_*` or `QUOTE_*` variables.
- Found owner-confirmed fiscal identity/address and privacy-contact records in a separate local DTI worktree. No values were copied; the legal questionnaire was narrowed so those facts are not requested again, while unresolved legal, processing, terms, email, and image-rights decisions remain explicit.
- Earlier read-only checks recorded Brevo Free/sender state and Figma/Magnific inventory. No email, image generation, payment, remote configuration, DTI transaction, merge, or Production change was performed in this recovery continuation.
- A preserved local Brevo readiness note was checked against current code and QA data. The tracked suppression migration supersedes the note's old claim-query finding; a read-only aggregate found four historical fixture rows suppressed and none eligible, processing, or sent. Focused Brevo adapter/sandbox/outbox tests passed 13/13. No IDs, credentials, or row values were copied to Git.
- Located nine already-integrated, labeled concept images and 25 Magnific pilot items; no approval signal was recorded for the pilot outputs. No image was copied and no generation was run.
- Added a one-time 760 ms scale settle to the already visible conceptual Home hero image, gated by `prefers-reduced-motion: no-preference`. The content, disclaimer and CTAs remain available immediately. `npm run build`, `npm run lint`, and `git diff --check` passed.
- The local Vite Preview process did not accept loopback HTTP even though it printed its URL; PowerShell and Chrome timed out, so the process was stopped. The authorized push of `6ad4b8509f24bdbee3f1d814b2b747430a350d22` produced Vercel Preview `dpl_E1wp3aHEs84JvDeMvdW7X7NcDrCF` (`READY`, `target=null`, stable branch alias, project SSO enabled, `live=false`). The browser verified Home content and both CTAs on the protected alias. Reduced-motion emulation removed the image animation without hiding content or actions, and the emulation was reset. This is browser evidence for the remote Preview; local loopback remains unavailable.
- No payment, email, remote configuration, DTI transaction, merge, or Production change was made. Existing 160/160 tests and source/build checks were not repeated because this was a scoped CSS and documentation change.
- Reconciled the phase checkpoint's opening status table with its later verified records: the latest protected Preview is READY from `836728a`, DTI QA remains PASS_AND_CLEANED, and the QA quote limiter is already approved/applied. Replaced the stale E2E-blocked owner actions rather than repeating them.
- Converted the existing legal owner list into five numbered A/B choices and excluded the already-confirmed tax, contact, pickup, and privacy-channel facts. Read-only inspection of the exact Vercel Preview environment page found no quote/Brevo variables; no values were revealed. The correct page, protected Preview, Brevo API settings, Supabase QA secrets, and Stripe TEST login remain open for owner intervention.
- This checkpoint/questionnaire reconciliation is documentation-only; no test suite was rerun. Framework 1.1.0 remains unchanged and no generalizable framework lesson or master-repository PR is proposed.
- Checked current official Brevo help before asking for vendor approval: its stated database hosting is EU-based, the DPA is in its terms, Free branding and send cap are documented, and email-event retention is conditional on account volume. The owner checklist now links to these sources and distinguishes Brevo's platform event policy from Ridaos's own retention decision. No account setting, DNS, credential, or send was changed.
- Final continuity check before app restoration: commit `ef1e7de28ebe6319902d15dd57e350974f27a421` is the branch tip and matches its upstream; Vercel deployment `dpl_5qGP1w8sYAVaCTn3Qx7GYfiPGwGV` is `READY`, `target=null`, sourced from that SHA, with the stable protected branch alias. The Preview, Vercel Preview variables, Supabase QA secrets, Stripe TEST login, Brevo API keys and DPA tabs were left open. The phase checkpoint records their URLs and the workspace re-entry path. Existing untracked QA/backups/helpers remain local and unmodified; they were not pushed because they may contain private/test data.
- Updated the existing Brevo/legal draft after checking the current DPA and official tracking/retention guidance. The adapter now passes `contactPixelTrackingConsent: false` only in the quote flow; DTI calls preserve their previous request body. Preview sending remains fail-closed and no account setting or email was changed. Added a focused adapter assertion; full `npm test` passed 162/162, `npm run lint`, `npm run build`, and `git diff --check` passed. The owner must still choose account-level tracking and log retention before approving Brevo.

## Applicability, risks, and framework proposal

This evidence is project-specific. Keep browser profiles, QA artifacts, backups, credential helpers, and QA notes containing record identifiers local until their contents are reviewed; do not mistake their exclusion from Git for deletion. For owner-confirmed legal facts stored in a private local record, avoid duplicating values in checkpoints while also removing redundant questions; point the draft to that record and retain only unresolved decisions. Reconcile local readiness notes with later migrations and live QA aggregates before treating them as current. For local preview work, verify the HTTP listener from both the shell and browser; a printed development-server URL alone is not evidence that the site is reachable. This is repository-specific and no master-framework change is proposed.
