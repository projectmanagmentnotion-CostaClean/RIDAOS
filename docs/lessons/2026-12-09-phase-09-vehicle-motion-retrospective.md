# Phase 09 — selector refinement retrospective (2026-12-09)

## Context
A 16-state vehicle selector had an honest conceptual SVG, but the partial coverage overlay occupied nearly the same area as semi-integral. The owner-supplied folder contained 40 customer screenshots that were references rather than cleared web assets.

## Problem and cause
The conceptual geometry made two adjacent coverage choices visually hard to distinguish. The source photos could not safely fill the gap: customer identity, phone/social details, QR marks or plate information could be visible, rights and consent were not verified, and the pairs used different views.

## Change and evidence
Kept the 4×4 interaction and quote handoff intact, reduced the partial overlay extent to create a clearer conceptual progression, and refined its selection transition while preserving the existing reduced-motion override. Added a unit assertion for four distinct ordered conceptual states. Tests: configurator + motion regression 10/10; lint, TypeScript/Vite build and diff check pass. No source image was altered.

## Applicability and risks
This is a low-risk, project-specific conceptual cue only. It must not be interpreted as a vehicle fit, area measurement or installation specification. Production imagery still needs approved, consistent models/views, masks, rights and redaction, with mobile crops.

## Transfer
No reusable framework lesson proposed: the change concerns one Ridaos-specific illustrative selector and no general DDF standard needs revision.
