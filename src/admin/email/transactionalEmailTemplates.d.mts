export type TransactionalEmailTemplateId = 'quote-received' | 'dti-order-received' | 'payment-confirmed'

export type TransactionalEmailTemplate = {
  id: TransactionalEmailTemplateId
  label: string
  subject: string
  preheader: string
  paragraphs: readonly string[]
}

export type TransactionalEmailPreviewData = {
  customerName: string
  orderReference: string
  productName: string
}

export type RenderedTransactionalEmail = {
  subject: string
  preheader: string
  paragraphs: string[]
  html: string
}

export function listTransactionalEmailTemplates(): readonly TransactionalEmailTemplate[]
export function renderTransactionalEmailTemplate(
  templateId: TransactionalEmailTemplateId,
  data: TransactionalEmailPreviewData,
): RenderedTransactionalEmail
