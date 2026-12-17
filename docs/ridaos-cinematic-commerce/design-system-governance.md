# Design system governance

## Minimalismo funcional comercial

El hero puede ocupar el viewport completo cuando la escena lo justifique. El contenido debe reordenarse según el espacio disponible, mantener una medida de lectura clara y crecer si el texto o el zoom lo requieren. Las referencias secundarias usan paneles nativos accesibles. Los formularios y las acciones principales permanecen visibles y operativos. En carruseles táctiles se evitan flechas innecesarias. Se conserva el desplazamiento natural en todas las páginas comerciales.

### Prioridad de diseño y compactación

Primero fija la escena, jerarquía, narrativa y acción principal de la página; después compacta el contenido repetido. No reduzcas densidad antes de resolver el diseño. Conserva información de decisión, SEO, confianza y accesibilidad; agrupa material, proceso, acabados, garantías verificadas y FAQs en disclosures o pestañas solo si la relación entre contenidos sigue clara. No escondas un paso requerido, un precio confirmado, una limitación comercial ni una acción primaria. El contenido puede crecer con texto ampliado y zoom; ningún hero o sección debe truncarlo.

### Aplicación por plantilla

- Inicio: hero de marca y caminos de servicio claros; el resto ayuda a elegir y convertir.
- Catálogo: agrupar familias y productos, reducir repeticiones y mantener accesible el catálogo completo.
- DTI: densidad guiada por configuración, archivos, validación, carrito y compra; preservar pasos, errores y resumen.
- Servicios a medida: una narrativa visual y un CTA de presupuesto; referencias secundarias compactas, sin presentar conceptos como trabajos reales.
- Formularios, carrito y checkout: secuencia de tarea y recuperación; no aplicar compactación que debilite etiquetas, instrucciones o validación.
- Contacto y ayuda: mantener canales confirmados, ubicación con consentimiento y respuesta directa sin bloques decorativos.

### Aplicación operativa

El dashboard futuro usa una estética funcional empresarial propia: navegación persistente adaptable, lista de trabajo, búsqueda/filtros, estado explícito, edición contextual y actividad auditable. Su densidad se optimiza para completar tareas, no para exhibir animación o marca. No reutilizar el hero cinematográfico comercial. Lee la decisión y el mapa funcional en [Phase 13A](phase-13a-dashboard-architecture.md).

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
