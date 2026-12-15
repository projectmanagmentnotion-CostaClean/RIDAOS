# Brevo QA certification checkpoint

Worker remains v10 ACTIVE in Supabase QA. Transport was previously verified disabled. No commercial worker or outbox was invoked during this attempt.

The temporary certification function was deployed with a fixed payload and private authorization. Its invocation was rejected by automatic approval review because contractual evidence remains pending. No OAuth or Sandbox request was executed. The function was replaced with an inert HTTP 410 handler, verified by reading its source. Its permanent deletion remains pending.

Brevo support request 5732540 was submitted on 15 December 2026 for the contracting entity, applicable DPA version, acceptance date and annexes. No contractual response has been verified. See https://help.brevo.com/hc/requests/5732540 (account access required).

The sandbox probe no longer includes a reply-to address. It uses a fixed .invalid recipient and X-Sib-Sandbox in the JSON headers object. Five local probe tests passed. No provider request was made.

Status: OAuth PENDING, Sandbox PENDING, DPA REQUESTED. Outbox was not accessed. Keep transport disabled.
