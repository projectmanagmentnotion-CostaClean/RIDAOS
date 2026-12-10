# RIDAOS — handoff for ChatGPT app restoration

**Recorded:** 2026-12-10
**Purpose:** Resume this active Ridaos delivery after reinstalling or restoring the ChatGPT desktop app.

## Canonical project state

- Repository: `C:\Users\USUARIO\Documents\ChatGPT\Ridaos\RIDAOS`
- Branch: `feat/ridaos-cinematic-commerce-phase-01`
- HEAD at handoff: `02e5e8a7e7a279727ff58a136f367375d23b4ccf`
- Upstream: `origin/feat/ridaos-cinematic-commerce-phase-01`; verified equal to HEAD (0 commits ahead/behind).
- The tracked worktree was clean. The source and project documentation are already pushed to the authorized development branch.
- Private protected Preview: `https://ridaos-git-f-5942cd-projectmanagmentnotion-costacleans-projects.vercel.app/#/`
- Production, merge to `main`, and deployment to Production remain unauthorized and untouched.

## Resume safely

1. Reopen this ChatGPT chat if it remains in account history. If the chat is unavailable, open the repository path above and read this handoff, `docs/ridaos-cinematic-commerce/phase-08-continuation-checkpoint.md`, and `docs/lessons/2026-12-10-recovery-final-delivery-retrospective.md`.
2. Check `git status --short --branch` before making changes. Preserve the local untracked QA material listed below; do not clean/reset it or add it wholesale to Git.
3. Use the protected Preview link above for review. The Preview alias is SSO protected. Reopen Home and DTI routes after app restoration if browser tabs were not retained.
4. Continue only the unresolved owner gates and useful visual integration. Do not repeat completed broad audits or DTI certification absent a relevant code/config change.

## Delivery state and open gates

- Home hero cinematic settle is implemented in CSS, gated by `prefers-reduced-motion: no-preference`; browser verification and reduced-motion behavior are documented in the phase-08 checkpoint and retrospective.
- Existing motion, concept image inventory, 16 van configurations, and QA evidence are documented in the phase-08 checkpoint and existing visual/motion documents.
- DTI QA certification and scoped synthetic cleanup are recorded in the existing checkpoint. DTI-only remains active; no Production changes.
- Brevo integration remains fail-closed. No API key was created or placed in Preview, no real email was sent, and quote requests remain local drafts until the owner privacy and activation gates are resolved.
- Legal draft is internal and unapproved for publication. Remaining commercial, privacy/legal, Brevo, and image-rights questions are the numbered owner questionnaire already presented in the active chat; do not ask again for facts already confirmed in project records.
- `RC_STATUS=NOT_READY` until required owner gates and original visual asset rights are resolved.

## Local-only material preserved

The following paths are intentionally untracked and were left untouched because QA/profile/backup material may contain private or synthetic test data. They are present in the local repository and should not be pushed without reviewing and redacting them:

- `.codex/` — 566 files, about 16.7 MB.
- `qa-artifacts/` — 484 files, about 118.1 MB, including screenshots and test output.
- `qa-backups/` — one local backup file, about 64 KB.
- `docs/dti-qa-brevo-readiness-2026-12-04.md` and `docs/lessons/2026-12-07-dti-checkout-id-reconciliation.md` — untracked local notes; review before sharing.
- `scripts/INICIAR-restablecimiento-qa.cmd` and `scripts/reset-dti-qa-staff-password.mjs` — local QA helpers; do not run without the matching QA authorization and environment verification.

A separate local archive of these untracked paths is stored beside the repository as `RIDAOS-local-untracked-backup-2026-12-10.zip`. It is a preservation copy, not a Git deliverable. Protect it as local QA material and do not upload it to a public or production service.

## Verification scope

At this handoff, the last material code change had passed the focused build, lint, and diff checks documented in the retrospective; this handoff itself changes documentation only. Historical suite results remain recorded in the existing checkpoint. No full audit, email, payment, remote QA mutation, merge, or Production change was run for this save operation.
