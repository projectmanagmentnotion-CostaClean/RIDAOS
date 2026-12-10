# Motion design matrix

This is the Phase 03 baseline matrix and remains as its record. Phase 04 expands it to 16 page/service specifications and refines timing by interaction in [Motion Design System](motion-design-system.md) and [Page Motion Specifications](page-motion-specifications.md); use those detailed documents for future implementation. All durations remain design targets pending usability/browser review. CSS is preferred for simple feedback; existing GSAP/Lenis can support sequences where they materially help. Keep semantic content, focus, and actions available when motion is disabled.

| Surface | Motion intent | Initial timing | Input/reduced-motion fallback | Owner |
| --- | --- | --- | --- | --- |
| Buttons, links, option states | Color/border/press feedback | hover 150–200 ms; press 100–150 ms | No scaling that shifts layout; immediate state | Design Director |
| Cards and accordions | Reveal hierarchy or expanded content | 200–300 ms | Native expanded state; no hidden content dependency | UX Specialist |
| Menu/drawer/modal | Show/hide with clear focus transition | 200–250 ms | Instant open/close; preserve focus and Escape behavior | UX + QA |
| Page/section reveal | Establish cinematic rhythm on editorial pages | 400–650 ms | Content visible on first paint; skip entrance | Design Director |
| DTI product/detail | Subtle film/product reveal | 450–700 ms | Static product frame, configurator remains immediate | Design Director |
| Van coverage selector | Update selected 2D vehicle representation | 450–700 ms | Crossfade or instant swap with text selection announcement | UX + QA |
| Before/after or PPF zones | Reveal comparison/selected region | 200–650 ms | Keyboard-accessible slider/toggle or static pair | UX + QA |
| Cart, checkout, account | Small status confirmation only | 100–200 ms | No cinematic transition; keep progress/status explicit | UX Specialist |

## Technical rules

- Use ScrollTrigger only for a clear content effect; never hijack scrolling or gate a CTA behind scroll animation.
- Scope and clean GSAP timelines, listeners, and ScrollTriggers on teardown. Follow existing lazy-loading patterns.
- Respect prefers-reduced-motion; remove nonessential parallax and transform travel on coarse/touch devices.
- Avoid cursor replacement, excessive parallax, autoplay carousels, and continuously moving content. Any carousel must allow manual control and pause.
