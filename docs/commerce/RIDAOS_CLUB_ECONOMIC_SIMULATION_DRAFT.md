# RIDAOS Club — economic simulation contract (draft)

Status: local arithmetic tool, not a Club policy or financial recommendation. It is exposed only through a development-only calculator route and cannot issue or redeem points.

## Scenario inputs

`simulateClubScenario` requires every value explicitly:

- Eligible revenue net of VAT, discounts and refunds.
- Contribution margin rate before Club costs, supplied by the responsible finance/commercial owner.
- Points issued per eligible euro.
- Euro value per point.
- Expected redemption rate.
- Operating cost for the scenario.

No input has a default. The synthetic numbers in the unit test are only an arithmetic fixture and do not propose Ridaos economics.

## Outputs and formulas

- Issued points = eligible net revenue × points per eligible euro.
- Expected redeemed points = issued points × expected redemption rate.
- Expected reward cost = redeemed points × euro value per point.
- Program cost = reward cost + operating cost.
- Contribution before program = eligible net revenue × contribution margin rate.
- Net contribution after program = contribution before program − program cost.
- Additional contribution required to break even = program cost.

All euro outputs are rounded to cents. Point values retain the precision implied by the supplied scenario. The model does not estimate retention uplift, tax/accounting liability, expiry/breakage, fraud, acquisition, cohort timing, tier thresholds, or refund reversals; those require approved definitions and a fuller reviewed model.

## Controls before any product use

1. Commercial/finance approval of the input basis, point earn/value, redemption behavior and operating-cost method.
2. Scenario sensitivity analysis using owner-provided low/base/high values; do not copy market competitors' loyalty rates.
3. Legal and customer-terms review, including consent and expiry/refund rules.
4. An auditable server-side ledger with unique event keys and reversal entries before any balance is displayed or redeemable. A local domain primitive now prepares integer point deltas, exact retries, redemptions, and compensating reversals in `supabase/functions/_shared/clubLedgerRules.mjs`; it is not persisted, transactional, or imported by the storefront.
5. Separate approval before connecting the model or any Club feature to customer/order data.

Until these controls are met, the account Club panel remains unavailable and the marketing renderer remains preview-only.

## Local calculator route

`#/dev/club-simulation` is available only in the Vite development build. It starts with every input blank, computes only from explicit owner-supplied scenario values in browser memory, and does not read or write customer/order data, persist inputs, or expose a Club balance. The production route resolves to NotFound and the calculator page is removed from the production build.
