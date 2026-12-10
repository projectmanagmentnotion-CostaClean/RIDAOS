# Performance budget and acceptance

These are goals for future implementation and release acceptance, not measured current results.

| Metric/check | Acceptance target | Evidence type |
| --- | --- | --- |
| LCP | ≤ 2.5 seconds | Report lab runs and field 75th-percentile separately |
| INP | ≤ 200 ms | Report field 75th-percentile separately; lab interaction checks are diagnostic |
| CLS | ≤ 0.1 | Lab trace plus field 75th-percentile separately |
| Images/modules | Responsive images; defer below-fold images and secondary modules | Network/DOM evidence and asset sizes |
| Layout | No unintended horizontal scroll at required widths | Browser geometry checks |
| Runtime | No critical JS errors or commerce regressions | Console + journey evidence |
| Motion | Selective on mobile and reduced-motion compliant | Device and preference variants |

## Required viewports

320, 375, 390, 768, 1024, 1440, and 1920 CSS px; add 200% zoom and long-content cases. Keep product hero/media and real project imagery within an explicitly agreed transfer budget. Record actual asset weights and loading behavior after assets exist; this phase does not invent byte limits without inventory.

## Current evidence and gaps

The app lazy-loads pages and animation helpers; GSAP and Lenis are already dependencies; reduced-motion support exists in shared and DTI styles. No project-level Playwright, Lighthouse, or web-vitals dependency was found in the package audit. No LCP/INP/CLS baseline was measured. Establish reproducible local lab runs and field collection before claiming compliance. Do not deploy or alter production as part of this phase.
