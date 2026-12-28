export type CustomerWelcomeDraft = Readonly<{
  category: 'transactional'
  requiresMarketingConsent: false
  sendable: false
  templateKey: 'customer_welcome'
  subject: string
  text: string
  html: string
}>

export function renderCustomerWelcomeDraft(input?: { displayName?: string }): CustomerWelcomeDraft
