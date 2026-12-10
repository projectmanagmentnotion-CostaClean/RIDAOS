# RIDAOS — handoff for ChatGPT app restoration

**Recorded:** 2026-12-10
**Purpose:** Resume this active Ridaos delivery after reinstalling or restoring the ChatGPT desktop app.

## Canonical project state

- Repository: `C:\Users\USUARIO\Documents\ChatGPT\Ridaos\RIDAOS`
- Branch: `feat/ridaos-cinematic-commerce-phase-01`
- Current local HEAD: `0023e1a28d390643b9551f92f9a61519b7dddc18` (`docs: record verified Ridaos preview`), tree `81531e8819bd3fae12c04382a2957a302c54d691`.
- Verified remote branch HEAD: `c7cab18c7713e3eaf3a0a72cda0b0360471d47d9` (`docs: record verified Ridaos preview`), with the same tree as local HEAD. This remote commit is a sibling of the local documentation commit because the GitHub connector was used while GitHub DNS was unavailable to the local Git client. The local `origin/feat/ridaos-cinematic-commerce-phase-01` tracking ref still points to `a9cbca1191277a11b4938db0df82545e2a5ffd1f`; after network access returns, fetch the branch and reconcile the identical-tree commits before the next push. Do not force-push.
- Latest code change: `cc5d70a0b2ab8b0eb19e3ddaa91195448340a9af` (`motion: settle service concept imagery`). Its source checks passed: `npm test` (162/162), `npm run lint`, `npm run build`, and `git diff --check`. Later changes are documentation only. The Vercel panel verified the earlier source deployment `a9cbca1191277a11b4938db0df82545e2a5ffd1f` as READY; do not infer that the documentation-only remote commit triggered a new deployment.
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

Local preservation archives are stored beside the repository: `RIDAOS-local-untracked-backup-2026-12-10.zip` and `RIDAOS-local-untracked-addendum-2026-12-10.zip`. The primary archive was SHA-256 checked against the current files it contains. The archives preserve private QA/browser material, are not Git deliverables, and must not be uploaded to a public or Production service. SHA-256: primary `76DE2E2D5BFEC66714E337A52BF08112D03125EA4FB1D8DB5C389C5EE09C923B`; addendum `1B21D9A541F846992B7889EA843E35268248529AF736DC758EB6C4D2760EF5F6`.

## Browser review tabs left open

- Protected Ridaos Preview: `https://ridaos-git-f-5942cd-projectmanagmentnotion-costacleans-projects.vercel.app/`
- Vercel Preview environment settings.
- Supabase **Ridaos DTI QA** Edge Function secrets (not SARIBA or another project).
- Stripe TEST dashboard.
- Brevo API keys and Brevo DPA pages.

## Verification scope

At this handoff, the code change passed `npm test` 162/162, lint, build and diff checks; see the retrospective. Vercel's deployment panel confirms commit `a9cbca1191277a11b4938db0df82545e2a5ffd1f` as READY Preview `dpl_9RjVLH65RVqyEQEmkLqqHVdtXzqS`, attached to the stable protected branch alias above. Reloading that alias rendered Wrapping and its concept disclaimer; the computed image animation was `service-concept-photo-settle`. The Preview is protected by the previously verified project SSO configuration. No full audit, email, payment, remote QA mutation, merge, or Production change was run for this save operation.

