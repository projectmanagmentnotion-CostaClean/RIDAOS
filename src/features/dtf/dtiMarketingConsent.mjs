export const DTI_MARKETING_NOTICE_VERSION = 'ridaos-dti-marketing-draft-2026-12-07'
export const DTI_MARKETING_NOTICE_TEXT = 'Quiero recibir por email novedades, ofertas y contenidos de Ridaos Print. Es opcional, no afecta a mi pedido y puedo darme de baja cuando quiera.'
export const DTI_MARKETING_PURPOSE = 'ridaos_print_updates'
// The legal notice approval has not been evidenced in the repository or account yet.
export const DTI_MARKETING_NOTICE_APPROVAL_EVIDENCED = false

const env = import.meta.env ?? {}

export function isDtiMarketingConsentCaptureEnabled(value = env.VITE_DTI_MARKETING_CONSENT_ENABLED) {
  return DTI_MARKETING_NOTICE_APPROVAL_EVIDENCED && value === 'true'
}
