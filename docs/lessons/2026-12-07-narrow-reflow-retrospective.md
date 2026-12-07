# Retrospective — narrow hero reflow

## Outcome

Fixed the Pegatinas H1 extending beyond its card at a narrow viewport. The document itself had no horizontal scroll, so checking only `scrollWidth` missed the visual clipping.

## Evidence and lesson

The browser report exposed the distinction: the hero card was 226 px wide, its copy column 180 px, while the H1 retained a 234 px box. The cause was an implicit grid track sized from min-content. Explicitly constraining the responsive copy grid to `minmax(0, 1fr)` let the heading reflow. The full 22-family Chromium run then reported no overflow or heading-boundary failures.

For future responsive audits, measure key content bounds as well as document scroll width. Treat small-viewport tests as a proxy for zoom reflow, and keep that evidence separate from a real browser zoom check.

## Verification

Commit `8b25775`; 147/147 tests pass; lint, build, diff check, and route runner syntax check pass. Production and remote services were not changed.
