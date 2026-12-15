# Design system governance

## Minimalismo funcional comercial

El hero puede ocupar el viewport completo cuando la escena lo justifique. El contenido debe reordenarse según el espacio disponible, mantener una medida de lectura clara y crecer si el texto o el zoom lo requieren. Las referencias secundarias usan paneles nativos accesibles. Los formularios y las acciones principales permanecen visibles y operativos. En carruseles táctiles se evitan flechas innecesarias. Se conserva el desplazamiento natural en todas las páginas comerciales.

## Source of truth

Phase A documents direction and page concepts. Phase B Figma variables/components become the approved design reference. Production code remains authoritative for current behavior until implementation is approved. Record divergence rather than silently treating either source as changed.

Existing styles are split across src/App.css, src/index.css, page CSS, and src/features/brand/brandTokens.ts; DTI has an additional scoped system in src/pages/DTFPage.css. The first Figma pass must inventory and map these before consolidation. Do not rewrite the DTI token system as a shortcut.

## Token contract

Define semantic tokens for:

- Color: canvas/surface/elevated surface, text/secondary text, border, brand accents, and success/warning/error/info.
- Typography: display, page heading, section heading, body, label, caption, and numeric/technical text. Fluid sizes must remain legible on small screens.
- Spacing: 4px base, with principal rhythm at 8px increments; define safe-area and content gutters separately.
- Layout: max-widths, readable text measure, responsive columns, and explicit breakpoints.
- Shape/elevation: radius, border opacity/weight, shadow, and focus ring.
- Layering: documented z-index roles for base, sticky content, menus, modal, toast, and cursor. Avoid arbitrary escalation.
- Media: supported aspect ratios, object-fit roles, and crop focal-point conventions.
- Motion: duration/easing tokens and reduced-motion behavior.
- Controls: minimum target size, height/padding, and focus/error/disabled affordances.

Do not treat guessed values as approved: token scales are proposals for Stage A/B and must be reconciled with existing code and Figma review.

## Component contract

Create variants/state specs for Button, IconButton, Link, Input, Select, Checkbox, Radio, Textarea, ProductCard, ServiceCard, ReviewCard, Navigation, Drawer, Modal, Accordion, Tabs, FileUpload, ProductConfigurator, PriceSummary, QuoteForm, VehicleShowcase, BeforeAfter, Toast, Skeleton, EmptyState, and GoogleMap.

Specify purpose, anatomy, responsive behavior, content bounds, variants, interaction states, keyboard behavior, and error/recovery behavior. Content-driven components should hug content or use min-height rather than rigid fixed height. Avoid clipping to force a layout.

## Change control

Every new shared token/component must have a named owner and at least one real consumer. Page exceptions require a rationale and review from the Design Director and UX Specialist. Visual QA signs off the implemented behavior. No design-system approval permits publication or production changes.
