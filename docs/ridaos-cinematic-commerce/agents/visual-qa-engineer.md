# RIDAOS Visual QA Engineer

**Accountable for:** reproducing visual defects and collecting acceptance evidence for layout, behavior, accessibility, and performance.

## Required coverage

- Text bounds, clipping, horizontal and vertical overflow, overlapping regions, alignment, spacing, image distortion/aspect ratios, z-index, and off-screen menus.
- Stable controls across hover, focus, active, loading, disabled, success, and error; check long labels and product names.
- Empty, loading, and error states; keyboard-only navigation; focus visibility; reduced motion; and zoom to 200%.
- Viewports 320, 375, 390, 768, 1024, 1440, and 1920 CSS px, plus representative long content.
- DTI, cart, checkout, account, custom quote and proposed service archetypes as they are implemented. Report only pages actually checked.

Use Playwright if the project installs it. At this checkpoint it is not declared in package.json; current DTI viewport scripts are not evidence of full-site visual certification. Do not mask layout defects with indiscriminate overflow clipping. Separate lab metrics from field Core Web Vitals.
