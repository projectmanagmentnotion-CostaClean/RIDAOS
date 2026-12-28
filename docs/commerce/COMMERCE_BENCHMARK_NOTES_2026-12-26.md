# RIDAOS Commerce V2 — benchmark notes

Status: research reference only. No competitor copy, assets, terms, prices or loyalty economics are adopted.

## Sources reviewed

- D.Franklin Spanish product page: https://www.dfranklincreation.com/products/jiggy-black-black
- D.Franklin Spain shipping and delivery: https://www.dfranklincreation.com/pages/shipping?pb=0
- adidas Spain adiClub: https://www.adidas.es/adiclub
- adidas Spain redeemable-points help: https://www.adidas.es/ayuda/adiClub-suscripciones/que-necesito-saber-sobre-los-puntos-canjeables-en-el-adiClub

## Observations and Ridaos application

### Product decision support

D.Franklin's product page puts the product name, tax-inclusive price, purchase action and supporting product facts in the same decision area. It exposes accessory add-ons separately, with their own price and action. Its product information and delivery/returns/payment details remain reachable below the primary purchase decision.

For Ridaos, keep the configured product price and primary action close to the choices that determine price. Show any add-on as a separate line with its own price and opt-in. Do not copy fashion variants or imply stock for made-to-order print work. DTI's file validation, adaptation quote and production status remain distinct from the direct purchase controls.

### Fulfilment clarity

D.Franklin presents preparation and carrier transit as different time concepts, gives destination-specific delivery methods, and points customers to order tracking after dispatch. Ridaos already models preparation separately from transport; keep those labels distinct and make each line's estimate explicit when a future mixed order has multiple production schedules. Do not infer one schedule or shipping price for mixed products without an approved policy.

### Club/account structure

adiClub exposes points and level in the account area. Its help distinguishes redeemable points from level points and describes expiry rules. This is an architectural pattern only: if Ridaos Club is approved later, model redeemable balance and progress separately in an auditable ledger. Do not adopt adidas earn rates, expiry, rewards, levels or redemption rules.

## Limits

This was a read-only content review of official public pages, not an instrumented mobile usability study or a complete funnel conversion audit. It provides no evidence about Ridaos customer preferences or business economics. No third-party visual, text, policy, promotion or code was copied into the product.

## Owner-approved Ridaos fulfilment rule — 2026-12-28

The owner approved one €5 VAT-inclusive peninsular shipment for a mixed DTI + Sticker Lab basket. Dispatch waits until every line is ready; preparation remains tracked per line and carrier transit is additional. Pickup remains free. This is now reflected in the local cart estimate and read-only server pricing preflight. It does not create an operational multi-line order or payment contract; that server-side transaction remains pending.
