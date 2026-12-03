const STATUS = new Set(['uncertain', 'failed'])
const DECISIONS = new Set(['confirmed_sent', 'confirmed_not_sent_retry', 'closed_no_resend'])
const EVIDENCE_SOURCES = new Set(['brevo_log', 'brevo_event', 'support_case', 'none'])

/** Validate a staff reconciliation command without accepting free-form provider data. */
export function validateDtiNotificationResolution(input, { hasPermission, currentStatus, attemptCount }) {
  if (!hasPermission) return { ok: false, code: 'insufficient_staff_permission' }
  if (!STATUS.has(currentStatus)) return { ok: false, code: 'notification_state_conflict' }
  if (!input || !DECISIONS.has(input.decision)) return { ok: false, code: 'invalid_resolution' }
  if (!/^[0-9a-f]{64}$/i.test(input.evidenceDigest ?? '')) {
    if (input.decision !== 'closed_no_resend' || input.evidenceSource !== 'none') {
      return { ok: false, code: 'evidence_required' }
    }
  }
  if (!EVIDENCE_SOURCES.has(input.evidenceSource)) return { ok: false, code: 'invalid_evidence_source' }
  if (input.decision !== 'closed_no_resend' && input.evidenceSource === 'none') {
    return { ok: false, code: 'evidence_required' }
  }
  if (input.decision === 'confirmed_not_sent_retry' && attemptCount >= 6) {
    return { ok: false, code: 'retry_limit_reached' }
  }
  if (typeof input.idempotencyKey !== 'string' || !/^[A-Za-z0-9_-]{16,100}$/.test(input.idempotencyKey)) {
    return { ok: false, code: 'idempotency_key_required' }
  }
  return { ok: true }
}

export function resolutionStatus(decision) {
  if (decision === 'confirmed_sent') return 'sent'
  if (decision === 'confirmed_not_sent_retry') return 'retry'
  if (decision === 'closed_no_resend') return 'failed'
  throw new TypeError('Invalid notification resolution')
}
