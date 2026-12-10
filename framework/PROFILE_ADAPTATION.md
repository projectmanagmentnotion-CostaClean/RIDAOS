# RIDAOS — Ecommerce profile adaptation

## Pinned baseline

- Digital Development Framework: 1.1.0
- Reference checkpoint: `59d70ca3eadcbe87c5e727a6feb881f203e5ad60` (verified through the connected GitHub repository; source checkout `.git` is not readable in this environment).
- Base profile: [`ecommerce.md`](profiles/ecommerce.md), kept verbatim.

## Product-specific application

- **Direct purchase:** DTI Innuro remains the validated configured product journey (file checks, cart, checkout and fulfillment). Preserve all DTI rules and do not modify that product logic during design-system work.
- **Custom quote:** vehicle lettering, wrapping, PPF, commercial signage, storefront work and custom graphic design remain quote-first. Do not invent public prices, material performance, turnaround, availability or business hours.
- **Catalog:** preserve the entire catalog independently of the current DTI-only publication policy.
- **Payments and data:** design can model disabled and test-only states; this adoption does not enable Stripe, production payments, remote Supabase, or real customer data.
- **Content/assets:** only sourced claims and owner-provided media can be presented as real; all missing portfolio assets, maps, reviews and technical claims stay clearly marked as pending.
- **Conversion:** keep direct-purchase and quote journeys distinct, with visible recovery and success/empty/error states. Optimize prototypes for mobile-first review; runtime performance targets require later implementation and measurement.

This file adapts the ecommerce profile without changing framework standards or Ridaos-specific project instructions.
