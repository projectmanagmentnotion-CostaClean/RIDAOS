# Motion Asset Production List

**Status:** owner/producer request list. No pending image is approved for publication until source, rights, accuracy, and intended use are recorded.

## Delivery rules for every asset

Provide an original master plus a web rendition; identify filename, subject, service/option, creator/source, capture date where relevant, licensing/consent, and allowed channels. Include useful clean crops for desktop and mobile, but do not stretch, generate, or retouch a real customer/project image in a way that changes the work. Keep a stable aspect ratio and subject safe area. Supply captions/alt-text facts verified by the owner. Never include a customer's name, plate, address, face, logo, or private file without appropriate approval.

**Suggested production formats:** still masters as high-quality JPG/PNG/TIFF; transparent graphics as SVG or PNG; web stills as AVIF/WebP with JPG fallback when needed; video masters separately from web encodes. Exact resolution and compression are to be derived from approved frames and measured delivery needs during implementation, not guessed as a publishing requirement here.

## Exact requested asset groups

| ID / use | Requested source assets | Minimum metadata / acceptance |
| --- | --- | --- |
| `HOME-01` home hero | 1 wide, 1 portrait-safe crop, and 2–4 supporting stills across print, vehicle, studio, and products | Actual Ridaos work or explicitly licensed product imagery; identify each subject/permission; no montage that implies unrelated work is Ridaos work |
| `DTI-01` Innuro | Film/transfer macro, press/application process, finished garment or material sample; one static hero poster | Exact product, process step, material/finish truth, source, permission, crop; retain the verified DTI facts and technical context |
| `STICKER-01` stickers | Circle, square, and die-cut sample; clean cut edge and each confirmed finish/material example | Match actual available stock and finishes; scale/lighting and source; no unsupported durability claim |
| `TEXTILE-01` apparel | Garment editorial front/back, print close-up, fabric/texture, fit/model views only with consent | Garment type, available sizes/colors, print method, consent, crop, usage rights; model releases if faces/bodies identify people |
| `VAN-01` vehicle configurator | 16 matched images: S/M/L/XL × Básica/Parcial/Semi-integral/Integral; preferred common model family and camera angle | Owner/installer-approved category boundaries; vehicle model/size mapping; design/coverage truth; neutral background; same perspective, lighting, position, scale, and rights; conceptual renders clearly labeled |
| `VEHICLE-02` private vehicle / wrap | Authorized untreated/finished matched pairs for each confirmed finish or color actually offered | Vehicle and finish facts, pair identity, consent/permission, crop, usage; do not imply scope beyond photographed work |
| `PPF-01` protection | Installer-approved silhouette/zone diagram; real installed detail images only if available and authorized | Written confirmation of zone names and what each selection includes; source and claim review; no unsupported performance/coverage promise |
| `SIGN-01` business signage | Real sign/lightbox/banner/wayfinding/window applications; matched day/night pairs for illuminated signs | Service category, installation permission, lighting conditions, location consent, source, crop; conceptual examples labeled as such |
| `BANNER-01` banners | Actual available formats and approved use examples, including material/cut edge if useful | Confirmed sizes, substrates, finishing, and actual service availability; no invented specifications |
| `STORE-01` storefronts | Authorized before/after pair at a fixed camera position, plus a clean signage detail | Written installation/photo permission, location consent, same perspective, crop, factual project caption |
| `GRAPHIC-01` design portfolio | Authorized case images/process artifacts, original/approved deliverables, and output close-ups | Client permission, deliverable type, process stage, designer/credit, source, and approval to publish; no anonymous generated case presented as Ridaos work |
| `CONTACT-01` map | Owner-confirmed Google Maps place/share URL or embed details and a fallback directions link | Confirmed pickup-only vs customer visit, current address, official listing/access, checked date, appropriate consent/cookie behavior. No API key or account secret in the asset package. |
| `REVIEWS-01` trust | Authorized official source/integration method and approved review samples | Source/access permission, exact wording, author attribution, score, date, permalink, display permission, and approved aggregation rule. No scraping or reconstructed quotes. |
| `BRAND-01` graphic overlays | Current logo variants, approved brand colors/type use, optional safe-area/placement guidance | Owner master files, version/date, light/dark variant, usage rules; preserve SVG geometry and proportions |
| `MOTION-01` optional video | Only if a still cannot explain the real process better; concise silent process clips and posters | Source footage, permission, duration, crop, captions, poster, size/encode, no autoplay sound, and static fallback |

## Van set manifest

Required filenames must identify both axes so pair errors are detectable: `van-{size}-{coverage}-{angle}-{view}-{revision}`. For the 16 key combinations, owner/producer should provide:

```text
van-s-basic-3q-desktop-r01
van-s-partial-3q-desktop-r01
van-s-semi-integral-3q-desktop-r01
van-s-full-3q-desktop-r01
van-m-basic-3q-desktop-r01
van-m-partial-3q-desktop-r01
van-m-semi-integral-3q-desktop-r01
van-m-full-3q-desktop-r01
van-l-basic-3q-desktop-r01
van-l-partial-3q-desktop-r01
van-l-semi-integral-3q-desktop-r01
van-l-full-3q-desktop-r01
van-xl-basic-3q-desktop-r01
van-xl-partial-3q-desktop-r01
van-xl-semi-integral-3q-desktop-r01
van-xl-full-3q-desktop-r01
```

The responsive mobile version can use the same source with a crop manifest only if vehicle panels, windows, and graphic coverage remain visible; otherwise supply portrait-safe crops. Do not ask for a different van family at each size unless the owner confirms the mapping is representative.

## Concept and placeholder handling

- Until approved assets arrive, Figma may use neutral labeled placeholders such as `CONCEPT — asset pending`. Keep them visually distinct from real customer work.
- If generated concept art is ever separately requested, label every asset as a concept and do not infer that the shop can produce its depicted material/fit. Do not place it in a real-portfolio slot.
- Stock or reference media needs an explicit license record and must not imply Ridaos authorship.
- Maintain a manifest linking each delivered asset ID to its source, permission, allowed use, crop, and actual screen/component placements.

## Outstanding owner facts (not media)

Owner-confirmed email, phone/WhatsApp, address, appointment-only attention/pickup, and hours (09:30–18:30 with no weekdays implied) are implemented locally. Review source/display permission and precise vehicle/PPF coverage terminology remain pending; do not infer them from the visuals or motion system.
