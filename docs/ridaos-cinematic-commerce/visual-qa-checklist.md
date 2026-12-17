# Visual QA checklist

No component is complete without relevant functional and visual evidence. Mark each check Pass, Fail, Not applicable, or Not tested; include viewport, route, state, and screenshot/trace reference.

## Geometry and content

- [ ] Hero y contenido principal aprovechan el viewport sin márgenes involuntarios ni texto superpuesto al producto.
- [ ] La densidad responde al propósito comercial. No hay tarjetas repetidas ni espacios verticales sin función.
- [ ] Se revisó primero la composición y el foco de conversión; la compactación posterior eliminó repeticiones sin esconder decisiones necesarias.
- [ ] La altura total es proporcional a la tarea. Cada bloque largo aporta una decisión, demostración, confianza o información útil; los paneles contraídos siguen visibles y se entienden por sus títulos.
- [ ] El catálogo conserva todas las familias y productos aunque la navegación secundaria se agrupe en disclosures accesibles.
- [ ] Los paneles secundarios conservan títulos, contenido, navegación por teclado y acceso a la acción principal.
- [ ] En móvil funcionan los gestos táctiles y no aparecen flechas innecesarias. El scroll sigue siendo natural.
- [ ] A 200 % de zoom y en orientación horizontal el contenido puede crecer sin recortes.

- [ ] No unintended horizontal/vertical overflow; inspect document and nested scroll containers.
- [ ] Text remains inside controls/cards/containers; long product names and Spanish labels wrap without clipping.
- [ ] No unintended overlap, alignment drift, inconsistent spacing, or button resizing between states.
- [ ] Menus, popovers, dialogs, and sticky elements stay in viewport and respect stacking order.
- [ ] Images preserve intended aspect ratio/crop; alt text describes informative imagery.
- [ ] No layout is “fixed” by indiscriminate clipping or hiding content.

## Responsive and zoom

- [ ] Check 320, 375, 390, 768, 1024, 1440, and 1920 CSS px for relevant templates.
- [ ] Check browser zoom at 200%; controls, text, and content reflow without loss.
- [ ] Check safe-area/mobile navigation and touch targets on touch layouts.
- [ ] Verify desktop and mobile page art direction is intentional, not only compressed.

## Interaction and accessibility

- [ ] Keyboard-only path reaches and activates all controls; focus remains visible and ordered.
- [ ] Labels, instructions, errors, success/status and required state are programmatically connected.
- [ ] Color is not the only signal for selection, error, or status.
- [ ] Drawer/modal focus, Escape behavior and return focus are correct.
- [ ] prefers-reduced-motion removes nonessential motion; content and CTA still work.
- [ ] Native disclosures/tabs work with keyboard, screen reader semantics, touch, browser zoom and direct links where appropriate; no required step is hidden by default.
- [ ] Review contrast and semantics against WCAG 2.2 AA target.

## State and commerce

- [ ] Loading, empty, error, success, disabled and validation states are checked where applicable.
- [ ] DTI artwork validation, cart, checkout, and order status regressions are checked.
- [ ] DTI-only publication policy and full-catalog mode both retain intended routes/content.
- [ ] Quote selection survives form/WhatsApp handoff; no unconfirmed prices/claims appear.

## Evidence scope

Existing DTI viewport scripts are focused checks, not full-site certification. Playwright was not present in the package at this audit. For browser automation, document the tool/version, route, viewport, state, actual results, and screenshots/trace. A screenshot alone does not certify keyboard or geometry behavior.
