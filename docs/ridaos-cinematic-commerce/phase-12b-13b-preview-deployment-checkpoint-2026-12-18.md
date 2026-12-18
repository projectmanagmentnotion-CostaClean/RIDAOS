# Phase 12B Preview deployment + Phase 13B checkpoint

Date: 2026-12-18

Branch: `feat/ridaos-phase-12b-automotive-carousel`

Code source: `e167af2ef77fa10c9f3e9b595bc739161a012a89`

Documentation HEAD at deployment: `c8aa1905b6fc9258f23bdd7e92b874be6e1ec31a`

## Protected Preview

- Project: existing Vercel project `ridaos` (`prj_BomiTcU0J0KRZFXIcHvbMnsSPCPU`).
- Deployment: `dpl_ETGLv7QuHvYvbDzkby5QCzkHFLSZ`; state `READY`; target `preview`; `productionUrl=null`.
- URL: https://ridaos-89msf3doi-projectmanagmentnotion-costacleans-projects.vercel.app/
- Method: Vercel CLI `deploy --archive=tgz --environment preview`; Vercel performed the Vite build remotely. No `--prod`, promotion, push, merge, or DNS edit.
- Protection evidence: deployment metadata reports `vercel_authentication`; an anonymous HTTP request returned `302` to Vercel SSO. Authenticated Chrome rendered Home, vans, DTI and the admin dashboard. All four Preview routes were left open for review. The dashboard identifies itself as demo data, shows React Aria tabs, and states it does not connect to real orders or Supabase.
- Provenance: direct archive deployments do not have `gitSource` metadata or a server-side commit SHA. The submitted local code corresponds to the source commit above; record this limitation rather than presenting it as a Vercel Git SHA.
- Preflight: `vercel deploy --dry --archive=tgz --environment preview --project prj_BomiTcU0J0KRZFXIcHvbMnsSPCPU --yes --json` succeeded before upload. It reported one archive upload chunk of 25,168,233 bytes and 332 ignored paths. `.vercelignore` excludes environment files, `.git`, browser profiles, private QA/backups, screenshots, docs, tests, and scripts.

## Review and QA evidence

- Home title and purchase/quote CTAs rendered in authenticated Chrome.
- Vans route rendered its single-van concept experience, configurator, 12 original concepts and all 16 independent size/coverage options; quote request remains available.
- DTI product/configurator rendered with its expected local-test state and disabled checkout because this deployment did not receive QA client settings.
- Public response to `/` without a session: HTTP 302 to Vercel SSO; no public access observed.
- Existing source verification remains 189/189 tests; lint, TypeScript, build and `git diff --check` passed after source commit `e167af2`. No code changed in this deployment turn, so those suites were not repeated.
- Existing Lighthouse values are laboratory results only: Home, vans and DTI baselines exist; vans recorded Performance 84, LCP 4.5 s, CLS 0 and TBT 90 ms. No field metrics are claimed.

## DTI and environment gate

The three DTI public client settings are configured only for Vercel Preview, but their branch bindings point to `feat/ridaos-cinematic-commerce-phase-01` and `feat/dti-performance-lab-v1-6`. The direct archive deployment has no Git branch metadata; the settings therefore were not applied to it. The page remains fail-closed. No scope was changed, and no Stripe/Supabase call or synthetic transaction was run.

Owner action to enable DTI QA on this branch: explicitly authorize adding this branch to the Preview-only scope for the existing three DTI public client settings, then redeploy the same source archive and run the already-isolated test workflow. No Production scope is needed or authorized.

## Phase 13B dashboard design-system foundation

Use the existing design surface rather than rebuilding the administrative app:

- Existing `.admin-shell` tokens in `src/App.css` separate the business dashboard from the commercial Industrial Cinema design.
- `react-aria-components` 1.23.0 supplies the accessible view tabs in `src/admin/pages/DashboardPage.tsx`.
- `@tanstack/react-table` 9.3.1 powers the sortable five-row demo list in `src/features/operations/orders/OperationsOrderTable.tsx`.
- Do not add virtualization for five simulated rows; reconsider only when the real dataset and measured interaction performance justify it.
- Keep the dashboard explicitly simulated. No live operational/customer data, Auth/RLS, new Supabase objects or remote configuration were added.

## Next checkpoint

1. Owner authorizes the precise Preview-only DTI branch binding, or accepts the DTI demo state for visual-only review.
2. Keep the current protected Preview as the vehicle for visual review; keep the no-Git-SHA provenance caveat visible.
3. Resume existing accessibility and performance gates only where remaining evidence requires it; do not rerun the 189-test suite absent code change.
4. Phase 13B can continue with local demo-only component tokens and pattern polish; choosing an operational workflow, data owners, permissions and QA mutation authority remains a separate gate.
5. RC remains **NO-GO**. Production, `main`, DNS, Stripe LIVE, Supabase Production and Brevo remain unchanged.
