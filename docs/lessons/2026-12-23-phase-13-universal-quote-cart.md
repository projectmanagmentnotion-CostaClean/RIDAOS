# Retrospective — Phase 13 quote-first cart and transactional templates

## Context and change

Configured non-DTI products can now be saved as local quote drafts beside direct-purchase lines. Email templates were added for future backend events, and the account page labels RIDAOS Club as a concept that records no activity.

The DTI guest-order view can prepare a new cart line from a previous order's validated meter count. It intentionally requests a new file and acceptance.

## Problem and cause

Product configuration previously had no shared cart destination. Sending a quote draft through the priced checkout could blur the distinction between a request and a direct purchase. No configured sender/provider/legal activation was verified for email.

## Solution and evidence

The cart stores quote draft fields separately from priced lines, excluding uploads and arbitrary free-text values. Enumerated choices must match the catalog; numeric measures must be finite and positive. Quote-only drafts have no total and do not enter the DTI payment path. Repeating a DTI configuration copies only valid meters; it never reuses a file, customer acceptance, payment, or prior order state. Templates produce HTML and plain text from backend-provided event values, escape dynamic HTML values and remain disconnected from any sender. Full tests passed 264/264, lint, TypeScript/Vite build and `git diff --check` passed.

## Applicability and risk

Keep quotes, direct purchase, payment confirmation, technical approval and production states separate. A local template does not demonstrate a provider configuration or permission to send; wire it only after legal, privacy and sender approvals.

## Transfer decision

No additional reusable framework rule was identified; existing project and framework guidance covers the boundaries above. No master-framework proposal is needed.

## Scope and data

No credentials, personal data, customer files, remote service state or production systems were changed.
