# RIDAOS Phase 05C + 06A — Visual asset inventory

Updated: 2026-12-06. Inventory is based on the checked-in source tree. “Conceptual” does not mean work performed by Ridaos. The recommended limits below are production targets for future responsive assets, not measurements or claims about existing artwork.

## Existing files

| Exact file | Current use / status | Dimensions and aspect | Size | Future production guidance |
| --- | --- | --- | ---: | --- |
| `public/frames/ezgif-frame-001.jpg` | Home editorial still; conceptual source frame, not client work | 1920×1080, 16:9 | 52,409 B | Replace only with owner-authorized photo. Supply a 1920×1080 WebP/AVIF master, ≤250 KB; leave copy-safe dark negative space on left or center-left; soft, realistic industrial light, no fake Ridaos project branding. |
| `public/frames/ezgif-frame-002.jpg` … `public/frames/ezgif-frame-300.jpg` | Legacy 300-frame sequence; not referenced by current Home route | Each checked sample: 1920×1080, 16:9; 300 JPG files total 7,355,399 B (avg 24,518 B; max 91,464 B) | Sequence total 7.36 MB | Do not preload or imply the sequence is current; no more than a single still is used by Home. If a sequence is reactivated, first confirm source/license, deliver a reduced-resolution mobile sequence and retain still/reduced-motion fallback. |
| `public/assets/brand/ridaos-logo-white.svg` | Owner-provided white brand logo; dark backgrounds | SVG viewBox 21677.84×3689.53, 5.88:1 | 13,116 B | Use native SVG; do not rasterize, recolor or distort. Keep 44 px minimum clickable box where used. |
| `public/assets/brand/ridaos-logo-black.svg` | Owner-provided black brand logo; light backgrounds | SVG viewBox 21677.84×3689.53, 5.88:1 | 13,116 B | Use native SVG; do not rasterize, recolor or distort. |
| `public/assets/brand/ridaos-logo-main-optimized.png` | Brand logo raster fallback | 684×317, 2.16:1 | 59,374 B | Existing optimized raster; preserve intrinsic ratio and select background contrast. |
| `public/assets/brand/ridaos-logo-main.png` | High-resolution brand logo source | 3426×1589, 2.16:1 | 264,114 B | Source/fallback only; make responsive variants if loaded in a pixel-constrained context. |
| `public/assets/brand/ridaos-mark-square-512.png` | Existing mark and current universal Open Graph image | 512×512, 1:1 | 41,035 B | Valid existing OG fallback. Create route-specific OG images after authorized visual assets exist; 1200×630 WebP/JPEG, ≤250 KB, keep mark safe-area. |
| `src/assets/hero.png` | Legacy bundled artwork; usage should be checked before reuse | Not assigned in this inventory; likely decorative legacy | 13,057 B | Verify source, rights, dimensions and current reachability before presentation as Ridaos work. |
| `public/assets/fonts/Anybody-Italic-Latin.woff2` | Brand font resource | Font file | 62,084 B | Preserve current usage; verify intended family/weight and license before expanding use. License notice: `public/assets/fonts/OFL-Anybody.txt`. |

Current public media scan found 300 JPGs, 6 PNGs and 4 SVGs under `public`; only the five listed brand files were in `public/assets/brand`, and no `/assets/seo/*.jpg` or product-preview WebP files exist. The two other public SVGs are code/tool starter artwork, not approved Ridaos product photography. No MP4/video assets were found.

## Missing route imagery and specifications

Targets for new photos: hero/desktop 16:9, 1920×1080, ≤250 KB; mobile crop 4:5, 1080×1350, ≤180 KB; product detail 4:3, 1600×1200, ≤220 KB; detail texture crop 1:1, 1200×1200, ≤180 KB. WebP or AVIF, with JPEG fallback if required. Framing and light must preserve factual color/material texture, realistic detail and negative space; do not apply dramatic grading that misrepresents print or finish.

| Page/section | Existing asset state | Needed image/clip | Framing/light, description and useful prompt |
| --- | --- | --- | --- |
| Home hero | Conceptual frame 001 only | Authorized real work or neutral approved workshop/product still | 16:9 establishing frame with copy-safe negative space; practical directional softbox and believable material. Prompt only after owner chooses a factual scene: “Industrial print studio, documentary commercial photography, truthful material color, no logos or readable text, no finished customer work unless supplied, broad negative space for headline.” |
| DTI product / file acceptance | UI/code-built visual; no authorized process photo in public asset inventory | Film/transfer macro, verified application process, finished fabric close-up | 4:3 material detail plus process and final result, same color/finish truth, neutral light. “Photograph only the supplied DTI material and equipment; keep real texture, no invented marks or technical claims.” |
| Stickers / print | CSS/SVG conceptual panel; expected WebP preview paths absent | Cut edge, substrate, finish and real product variants | 4:3 product view and 1:1 finish macro, neutral raking light. “Show only the specified material and cut type; no fabricated assortment.” |
| Textil | CSS/editorial concept; no authorized model image | Approved garment, front/back and print-detail lookbook | 4:5 portrait and 1:1 detail, consistent wardrobe, soft studio daylight. “Use supplied blank garment and approved print sample; do not invent brand or print durability.” |
| Wrapping / PPF | CSS concept art | Owner/installer-authorized matched vehicle before/after or PPF zone illustration | Fixed vehicle and camera, matched crop/color/lighting; no performance overlays without installer approval. “Use the same supplied vehicle/photo pair; apply only confirmed film/zone and preserve original panel geometry.” |
| Commercial lettering / neon / banners / storefronts | CSS conceptual panels | Authorized installed examples; day/night matched pair for illuminated sign | 16:9 environment + 4:3 material/detail; controlled but believable real-site lighting. “Use supplied installed work and approved location, no invented storefront, claims or customer identity.” |
| Graphic design | Editorial placeholder, no authorized case work | Approved process artifacts and final applications | Pair each authorized brief/process/final, 4:3; protect client-sensitive files. “Only compose the provided approved design artifacts; do not create a fictitious client case.” |
| Contact / map | Text address only; no Google asset loaded by default | Owner-approved map listing or link | Native external map only after explicit user consent; show pickup only unless customer visits are confirmed. |

## Vehicle selector: all 16 required combinations

There are no approved photographs/templates for these combinations. Current controls change selection state but reuse one CSS/SVG concept; all visual rows below are `pending` and must not be presented as the corresponding real vehicle model. Recommended delivery: same authorized vehicle family/angle, 16:9 1920×1080 WebP ≤250 KB per desktop image, 4:5 mobile crop ≤180 KB, plus a transparent SVG zone mask (not an invented photo edit) if approved. Framing: consistent three-quarter side profile with both wheels and full panel visible, camera height/angle identical. Light: neutral softbox/studio daylight with controlled reflections that do not alter paint or vinyl color. Prompt template if owner requests concept only: “Create a clearly labeled conceptual visualization, not a Ridaos case or production promise. Use the same supplied generic vehicle model and camera for every image. Apply only the specified coverage mask; no logo, text, license plate, installation claim or extra material.”

| Exact proposed file | Combination | Status | What must change across the pair |
| --- | --- | --- | --- |
| `van-s-basica-3q-desktop-r01.webp` | S × Básica | Pending | Small vehicle; approved basic marking areas only |
| `van-s-parcial-3q-desktop-r01.webp` | S × Parcial | Pending | Small vehicle; approved partial coverage mask |
| `van-s-semi-integral-3q-desktop-r01.webp` | S × Semi-integral | Pending | Small vehicle; approved semi-integral mask |
| `van-s-integral-3q-desktop-r01.webp` | S × Integral | Pending | Small vehicle; approved integral mask |
| `van-m-basica-3q-desktop-r01.webp` | M × Básica | Pending | Medium vehicle; approved basic marking areas only |
| `van-m-parcial-3q-desktop-r01.webp` | M × Parcial | Pending | Medium vehicle; approved partial coverage mask |
| `van-m-semi-integral-3q-desktop-r01.webp` | M × Semi-integral | Pending | Medium vehicle; approved semi-integral mask |
| `van-m-integral-3q-desktop-r01.webp` | M × Integral | Pending | Medium vehicle; approved integral mask |
| `van-l-basica-3q-desktop-r01.webp` | L × Básica | Pending | Large vehicle; approved basic marking areas only |
| `van-l-parcial-3q-desktop-r01.webp` | L × Parcial | Pending | Large vehicle; approved partial coverage mask |
| `van-l-semi-integral-3q-desktop-r01.webp` | L × Semi-integral | Pending | Large vehicle; approved semi-integral mask |
| `van-l-integral-3q-desktop-r01.webp` | L × Integral | Pending | Large vehicle; approved integral mask |
| `van-xl-basica-3q-desktop-r01.webp` | XL × Básica | Pending | Extra-large vehicle; approved basic marking areas only |
| `van-xl-parcial-3q-desktop-r01.webp` | XL × Parcial | Pending | Extra-large vehicle; approved partial coverage mask |
| `van-xl-semi-integral-3q-desktop-r01.webp` | XL × Semi-integral | Pending | Extra-large vehicle; approved semi-integral mask |
| `van-xl-integral-3q-desktop-r01.webp` | XL × Integral | Pending | Extra-large vehicle; approved integral mask |

Keep the media manifest separate from product-selection logic: add a map from the existing combination ID to an approved asset URL and descriptive caption after the assets arrive. Do not bake filenames, pricing or model assumptions into the 4×4 selector component.

