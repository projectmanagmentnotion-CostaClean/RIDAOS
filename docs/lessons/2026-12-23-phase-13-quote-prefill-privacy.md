# Retrospective — Phase 13 quote prefill privacy

## Context and change

Product detail and service pages can prefill the local quote form from the selected configuration. Service pages now add a local quote draft before navigating, and the form resolves a draft by its local ID.

## Problem and cause

The form link was assembled from display values, which included free-text dimensions and editorial selections. URL query strings can persist in browser history and may be exposed to navigation destinations, even when the quote is still described as local.

## Solution and evidence

The quote form now resolves a local draft through an ID and reconstructs its details from stored product labels and selected site-provided options. Arbitrary URL `brief` text is ignored. Product configuration prefill contains only catalog option labels and finite positive numeric values; file names, notes, and arbitrary text are omitted. Service selections use the same local cart draft shape. Focused regression tests cover malformed text, unknown IDs, and unlisted selections. The related test set passed 10/10; ESLint and TypeScript/Vite build passed; `git diff --check` passed.

## Applicability and risk

Treat query strings as persistent destinations. Build them from validated domain fields instead of presentation text, and keep file metadata and free-text answers out of URLs unless a specific approved flow requires them.

## Transfer decision

This is covered by the project's existing privacy and quote-draft boundaries. No new framework rule or master-framework proposal is needed.

## Scope and data

No personal data, credentials, customer files, remote configuration, or production systems were changed.
