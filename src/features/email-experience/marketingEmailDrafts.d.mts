export type CommerceMarketingDraftKey = 'club_news' | 'birthday'

export type CommerceMarketingEmailDraft = Readonly<{
  category: 'marketing'
  requiresConsent: true
  sendable: false
  templateKey: CommerceMarketingDraftKey
  subject: string
  text: string
  html: string
}>

export function renderCommerceMarketingEmailDraft(input: {
  templateKey: CommerceMarketingDraftKey
  unsubscribeUrl: string
  allowedOrigin: string
}): CommerceMarketingEmailDraft
