# RIDAOS — handoff for ChatGPT app restoration

**Recorded:** 2026-12-10
**Purpose:** Resume this active Ridaos delivery after reinstalling or restoring the ChatGPT desktop app.

## Canonical project state

- Repository: `C:\Users\USUARIO\Documents\ChatGPT\Ridaos\RIDAOS`
- Branch: `feat/ridaos-cinematic-commerce-phase-01`
- Current source HEAD: `cc5d70a0b2ab8b0eb19e3ddaa91195448340a9af` (`motion: settle service concept imagery`), branch `feat/ridaos-cinematic-commerce-phase-01`.
- Upstream: `origin/feat/ridaos-cinematic-commerce-phase-01`; the local remote-tracking ref matched this HEAD at the last check, and the preceding session reported the push succeeded. A fresh `git ls-remote` check on 2026-12-10 could not resolve `github.com`; verify remote equality after network/DNS returns.
- Current tracked source changes are committed. The source change passed `npm test` (162/162), `npm run lint`, `npm run build`, and `git diff --check`; the existing retrospective records the scope. Browser profile/QA material remains untracked and untouched.
- Private protected Preview: `https://ridaos-git-f-5942cd-projectmanagmentnotion-costacleans-projects.vercel.app/#/`
- Production, merge to `main`, and deployment to Production remain unauthorized and untouched.

## Resume safely

1. Reopen this ChatGPT chat if it remains in account history. If the chat is unavailable, open the repository path above and read this handoff, `docs/ridaos-cinematic-commerce/phase-08-continuation-checkpoint.md`, and `docs/lessons/2026-12-10-recovery-final-delivery-retrospective.md`.
2. Check `git status --short --branch` before making changes. Preserve the local untracked QA material listed below; do not clean/reset it or add it wholesale to Git. If local artifacts are absent after restoring Windows, use the local archives beside the repository described below.
3. Use the protected Preview link above for review. The Preview alias is SSO protected. Reopen Home and DTI routes after app restoration if browser tabs were not retained.
4. Continue only the unresolved owner gates and useful visual integration. Do not repeat completed broad audits or DTI certification absent a relevant code/config change.

## Delivery state and open gates

- Home hero and service concept camera settles are implemented in CSS, gated by `prefers-reduced-motion: no-preference`; reduced-motion behavior and the 760 ms service settle are documented in the phase-08 checkpoint and retrospective. Current code commit: `cc5d70a0b2ab8b0eb19e3ddaa91195448340a9af`.
- Existing motion, concept image inventory, 16 van configurations, and QA evidence are documented in the phase-08 checkpoint and existing visual/motion documents.
- DTI QA certification and scoped synthetic cleanup are recorded in the existing checkpoint. DTI-only remains active; no Production changes.
- Brevo integration remains fail-closed. No API key was created or placed in Preview, no real email was sent, and quote requests remain local drafts until the owner privacy and activation gates are resolved.
- Legal draft is internal and unapproved for publication. The four unresolved legal/privacy/Brevo decisions are recorded in the numbered questionnaire in `docs/ridaos-cinematic-commerce/legal-review-draft-2026-12-09.md`. The owner has already approved use of clearly labeled conceptual visuals; original photos are optional and are not a current blocker. Do not ask again for facts or approvals already confirmed in project records.
- `RC_STATUS=NOT_READY` until legal/privacy and Brevo activation gates are resolved and final delivery acceptance is approved. The owner-approved conceptual assets do not block delivery; original photography is optional replacement work.

## Local-only material preserved

The following paths are intentionally untracked and were left untouched because QA/profile/backup material may contain private or synthetic test data. They are present in the local repository and should not be pushed without reviewing and redacting them:

- `.codex/` — local browser/profile and design/QA files; includes temporary browser session data. Keep it local and do not upload it.
- `qa-artifacts/` — screenshots and test output.
- `qa-backups/` — one local backup file, about 64 KB.
- `docs/dti-qa-brevo-readiness-2026-12-04.md` and `docs/lessons/2026-12-07-dti-checkout-id-reconciliation.md` — untracked local notes; review before sharing.
- `scripts/INICIAR-restablecimiento-qa.cmd` and `scripts/reset-dti-qa-staff-password.mjs` — local QA helpers; do not run without the matching QA authorization and environment verification.
- The current untracked set at this refresh contains 1,025 files (about 128.29 MiB). The primary archive contains byte-for-byte SHA-256 matches for 1,021 current files. The four untracked notes/helpers listed above are in the separate addendum archive.

Local preservation archives are stored beside the repository: `RIDAOS-local-untracked-backup-2026-12-10.zip` and `RIDAOS-local-untracked-addendum-2026-12-10.zip`. The primary archive was SHA-256 checked against the current files it contains. The archives preserve private QA/browser material, are not Git deliverables, and must not be uploaded to a public or Production service.

## Browser review tabs left open

- Protected Ridaos Preview: `https://ridaos-git-f-5942cd-projectmanagmentnotion-costacleans-projects.vercel.app/`
- Vercel Preview environment settings.
- Supabase **Ridaos DTI QA** Edge Function secrets (not SARIBA or another project).
- Stripe TEST dashboard.
- Brevo API keys and Brevo DPA pages.

## Verification scope

At this handoff, the last material code change passed `npm test` 162/162, lint, build and diff checks; see the retrospective. Vercel CLI verification of a new deployment for this SHA could not complete because the host/network lookup failed (`fetch failed` / `Could not resolve host: github.com`), so the current Preview deployment SHA is not newly certified here. The protected stable Preview remains available at the URL above; verify the new deployment after connectivity returns. No full audit, email, payment, remote QA mutation, merge, or Production change was run for this save operation.
