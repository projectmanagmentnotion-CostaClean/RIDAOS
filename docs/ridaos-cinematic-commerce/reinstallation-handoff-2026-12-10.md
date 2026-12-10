# RIDAOS — handoff for ChatGPT app restoration

**Recorded:** 2026-12-10
**Purpose:** Resume this active Ridaos delivery after reinstalling or restoring the ChatGPT desktop app.

## Canonical project state

- Repository: `C:\Users\USUARIO\Documents\ChatGPT\Ridaos\RIDAOS`
- Branch: `feat/ridaos-cinematic-commerce-phase-01`
- The local and remote histories were reconciled with a clean merge commit after fetching `origin/feat/ridaos-cinematic-commerce-phase-01`. Merge `91944b2ce7990047e565a6cdb6ee31660bd3a272` has parents `dce83ca6abc13f2e94800108f8071ec370d2ea0e` and `cef32267635643fc08cbe931407c76604c5a71b6`; both parents had the same tree (`8724170e12f36b79c151bccc1ca17cb4d1267f7b`). This handoff and its legal-review update are saved on the authorized branch and synced with a normal push; no force-push was used. After restoration, run `git status --short --branch` to confirm the workspace is clean apart from the intentionally private untracked material below.
- Earlier cinematic source change `cc5d70a0b2ab8b0eb19e3ddaa91195448340a9af` passed `npm test` (162/162), lint, build and diff checks. Phase 09 corrected the Brevo sandbox-only probe to use the verified sender `pedidos@tx.ridaosprint.com` and added a protected Preview-only invocation page. Latest local verification: `npm test` (166/166), `npm run lint`, `npm run build`, and `git diff --check` passed. The probe remains fixed to `X-Sib-Sandbox: drop` and a non-deliverable `.invalid` recipient; no provider request was run. Vercel's deployment list is the current source for the status of the latest branch commit; the earlier verified READY Preview `dpl_Day8ErnxEbw4FTaiRe1CHay6cZaA` remains historical evidence only. No Production deployment occurred.
- The credential-containment checkpoint `6a938674ffdf6f1dd12edb826f7c8b4f38a0ed54` and follow-up Preview checkpoint `eef0c9a862c5500d37532794756e47480827f519` were committed and pushed normally to the authorized branch. The current Phase 09 correction and handoff update are also saved on that same branch. No force-push was used.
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
- Brevo sender `pedidos@tx.ridaosprint.com` and the branded mail subdomain `tx.ridaosprint.com` are verified in the Brevo account UI. Per-contact tracking consent is enabled, and contacts with unknown consent are not tracked; this setting is account-wide. Existing transactional log retention is one month for all senders and new previews are not stored; this account-wide retention setting was left unchanged. No real email was sent and quote requests remain local drafts: the UI's quote adapter is still disconnected from the server endpoint. A separate QA page at `/api/qa/brevo-sandbox-probe` is restricted in code to the exact protected Preview host and authorized branch and uses only the fixed sandbox payload; it has no visitor-data input. A Ridaos-labeled restricted API key was inadvertently surfaced in the assistant's browser-tool output during QA setup; the exact key is confirmed **Deactivated** in Brevo. It was never copied to Vercel, a file, or Git. Do not reactivate or reuse it. No active Ridaos key is configured in Preview and no sandbox probe was run. The corrected probe source and Preview gate are covered locally. To proceed, the owner must create a replacement restricted key in Brevo and enter it directly in Vercel Preview `QUOTE_EMAIL_API_KEY` for the authorized branch (never in chat); then open the QA page and activate the synthetic sandbox request after the remaining DPA/privacy checks.
- The legal draft remains internal and unapproved for publication. Project and Drive searches found no approved legal copy or current certified registry extract; the accessible Drive invoice templates are older and are not adequate evidence for publishing registered details. Its single consolidated review list now preserves already-confirmed decisions and names only remaining owner/legal actions. Do not ask again for facts or approvals already confirmed. The owner has approved clearly labeled conceptual visuals; original photos remain optional replacement work.
- `RC_STATUS=NOT_READY` until the certified legal-registration details are inserted into the private legal review copy, legal counsel completes one final review, the quote flow's consent/version contract is reconciled with the UI, and a replacement Preview-only Brevo credential plus the sandbox gate are verified. The owner-approved conceptual assets do not block delivery; original photography is optional replacement work.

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
- Brevo API keys, sender/domain configuration, and consent-tracking settings. Never reveal or paste key values.

## Verification scope

At this handoff, the last source change passed `npm test` 162/162, lint, build and diff checks; see the retrospective. The branch histories were fetched and reconciled locally with matching trees and no source-code changes in the reconciliation. Brevo sender/domain and tracking-consent status were read in the authenticated UI; account-level tracking now requires recipient consent and unknown consent is not tracked. The retention UI was inspected read-only; its current all-senders one-month retention and no-preview setting were left unchanged. No sandbox probe, email, payment, DTI transaction, remote QA mutation, merge to `main`, or Production change was run for this save operation. Local QA/browser artifacts and backup archives remain untracked and intentionally excluded from Git; use the archive hashes above to verify local preservation.

## Phase 09 save continuation — 2026-12-10

- Source and legal-page change are saved in local commit `3537dcb73be6fbd8684832ac7b7594c063d2410b` (`legal: clarify review status before publication`) on `feat/ridaos-cinematic-commerce-phase-01`.
- Source head at resume was `e3f89ccdd1bafd0d04dbb98b5ee71d771c252d2f` on the authorized feature branch. The targeted Legal route update now visibly labels legal text as under review and not approved. Verification: 166/166 tests, lint, build, and diff check passed. The main bundle measured 276.11 kB (83.82 kB gzip) in the local build.
- Updated phase checkpoint, project recovery pointer and local retrospective. No QA artifact, browser profile, backup, QA reset helper, environment file, credential, or client asset was staged. The local-only untracked content remains preserved exactly as found.
- Current Preview deployment must be checked after the normal branch push; Production, domain/DNS, `main`, DTI certification and Brevo send state remain unchanged. No Brevo key or test request/email was created or sent as part of this source change.
- Push verified: branch head `ff56041cae89b77c17d9decb9072bfd90bcd1703` matched `origin` at inspection. Vercel deployment `dpl_HmEZS6EhrTkMhHkuF9BBVF7DqZNb` is `READY`, `target=null`, has the stable feature alias, and project SSO is enabled. The Legal route was browser-verified after a hard refresh removed a stale cached entry chunk; Home, DTI, Wrapping and Contact remain open for review.

## Latest recovery checkpoint — legal drafts, 2026-12-10

- Four complete internal working drafts are in `docs/ridaos-cinematic-commerce/legal-review-draft-2026-12-09.md`. They are not approved for publication. The confirmed privacy email is used; registered identity fields require accredited documentary verification. Production providers/cookies/retention/transfers and counsel review remain gates.
- The phase checkpoint and README recovery pointer were updated. Source behavior is unchanged; the preceding source commit `3537dcb` passed 166/166 tests, lint and build. This documentation save was checked with `git diff --check`.
- DTI QA remains `PASS_AND_CLEANED`. Brevo has no active Ridaos key in Preview; the previous key remains deactivated. No sandbox probe or email was sent. The user supplied a one-time login code, which is not stored. Do not retain or reuse it. Any new key and sandbox operation remain gated by the pending action choice and DPA/privacy checks.
- Local `.codex`, QA screenshots, QA backups, and reset helpers remain intentionally untracked and preserved locally. Never stage untracked folders wholesale. The recovery archives and their SHA-256 values are listed above.
- Commit `49412781f50a8c468549f444780eff2a1782f5f0` was pushed normally and GitHub confirms the branch head. Its Vercel Preview `dpl_4RUxqmhVUPWiF63mphjDqSMABrFw` is `READY`, `target=null`, with the stable branch alias attached; project `live=false` and SSO protection enabled for non-custom domains. Verify the newest deployment again if a later checkpoint-only commit is pushed. `RC_STATUS=NOT_READY`; no `main` merge, force-push, DNS/Production change, real payment or customer email.

## Re-entry verification after ChatGPT restoration — 2026-12-10

- Revalidated the canonical branch against the authenticated GitHub ref and the local checkout: `feat/ridaos-cinematic-commerce-phase-01` is at `454a4889363c10e3117a0fddc42e62088545c0d1`. Earlier pasted hashes in this restoration log are historical; use the live repository ref and this checkpoint.
- Vercel reports the current branch deployment `dpl_DP5vRQJMC3MDphP33wPQovGkDR8x` as `READY` for commit `454a488`, URL `https://ridaos-j3cmes0gb-projectmanagmentnotion-costacleans-projects.vercel.app/`, with stable alias `https://ridaos-git-f-5942cd-projectmanagmentnotion-costacleans-projects.vercel.app/`. No Production deployment or merge to `main` occurred.
- A read-only Vercel Preview-variable listing with `decrypt=false`, filtered to this branch, contained only the existing DTI public Supabase/Stripe variable names. `QUOTE_EMAIL_API_KEY` is absent; no values were requested for decryption and no environment variable changed.
- This handoff's earlier Brevo readback records the prior QA key as deactivated. The replacement key, current account privacy review and sandbox probe remain unverified; do not reactivate/reuse the old key or send it in chat. Complete those steps only after owner-controlled login and privacy/DPA review. Quote requests remain local drafts; the QA probe is separate, host/branch gated, fixed to Brevo sandbox no-delivery mode, and does not activate real sends.
- DTI QA remains `PASS_AND_CLEANED`. The last source-code verification recorded at commit `b9fbf6e` is 168/168 tests, lint and build PASS; the commits after it are documentation-only. `git diff --check` passes for the latest documentation changes. Do not repeat DTI or broad audits absent a relevant change.
- Legal drafts remain internal for one consolidated counsel review; no approved registered extract or counsel sign-off has been established. `RC_STATUS=NOT_READY`. Production, DNS and `main` remain unchanged.
- Recovery archive path and SHA-256 are tracked in the external restore index alongside this repository; local untracked QA/profile files and private backup ZIPs remain local. Do not stage them wholesale.
