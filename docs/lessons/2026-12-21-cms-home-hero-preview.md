# Retrospective — Phase 13C Home hero preview

## What changed

The Home hero now reads its eyebrow, two title lines, supporting description and CTA labels from the existing local CMS draft. Navigation targets and the hero visual remain part of the application shell.

## Evidence

The full project suite passed 208/208; lint and the TypeScript/Vite build passed. The commit was deployed to protected Preview `dpl_WGTnJDE1WyUxBG6t9F1BD3jekhKb`, and authenticated HTTP verification returned the compiled app shell. Rendered-browser verification remains pending because the integrated browser requires Vercel authentication. No remote service or Production setting changed.

## Learning

No framework-wide lesson is proposed. An editable CMS field only provides a useful preview when its consuming page reads the same document. CTA copy can be editable while the destination remains fixed to an approved route.

## Follow-up

Verify the hero after an authenticated browser session is available. Keep local draft behavior distinct from shared CMS publication and DDF 1.1.0 until reviewed.
