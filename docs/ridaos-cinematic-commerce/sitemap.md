# Sitemap and route map

This map distinguishes the target commercial architecture from routes currently present. Target categories without a current route are concepts, not claims that a page is implemented. Existing hash routes and publication rules are in src/lib/navigation.ts, src/App.tsx, and src/config/publicationPolicy.mjs.

## Target public navigation

- **Home** — logo returns to start.
- **DTI by metre** — #/producto/dti-por-metro (existing); preserve its DTI Performance Lab path.
- **Print** — existing catalog/products: DTI Innuro, stickers, printed apparel, cards, flyers, vinyl, and other existing items.
- **Vehicles** — van lettering (#/producto/rotulacion-furgonetas exists); private vehicles, wrapping, and PPF need product/service confirmation and dedicated route design.
- **Business** — commercial lettering/catalog route exists (#/catalogo/rotulacion); signs, illuminated signs, banners, signage, storefronts, and other business graphics should be mapped to confirmed offerings before implementation.
- **Graphic design** — transversal service; no dedicated public route confirmed in the current navigation. Target entry is available from product and quote journeys.
- **Utilities** — help, contact, account/orders, and cart remain readily available.

## Current public route inventory

| Purpose | Current route(s) |
| --- | --- |
| Home/catalog/portfolio | #/, #/catalogo, #/portafolio |
| DTI | #/producto/dti-por-metro, #/catalogo/dti, legacy #/dtf |
| Print products | #/producto/pegatinas-personalizadas, #/producto/textil-personalizado, #/producto/tarjetas-visita, #/producto/flyers-personalizados, #/producto/vinilo-impreso plus category/catalog aliases |
| Vehicle lettering | #/producto/rotulacion-furgonetas, #/catalogo/rotulacion, #/servicios/rotulacion (legacy redirect) |
| Business services | #/servicios/carteleria, #/servicios/neones |
| Upload/help | #/upload, #/guia, #/ayuda |
| Quote/contact/legal | #/presupuesto, legacy #/solicitar-presupuesto, #/contacto, #/legal |
| Purchase/account | #/carrito, #/checkout, #/mi-cuenta, #/mi-cuenta/pedidos, #/mi-cuenta/pedidos/demo, #/mi-cuenta/archivos |

## Private/operational route families

App.tsx also registers admin pages (admin, content, service, accounts, reporting, orders, uploads, customers, production, and detail routes) and motion/cursor test routes. Their presence does not establish access control; this phase does not audit or alter authorization. Keep them out of public navigation and crawlable marketing sitemap.

## Publication invariant

publicationPolicy.mjs contains a fail-closed DTI-only policy for the configured public launch host. Preserve all full-catalog data/routes; hide or gate according to policy rather than delete. Verify both full-catalog preview and DTI-only behavior in QA after implementation.
