export type TransactionalEmail = { subject: string; text: string; html: string }

export function renderQuoteReceived(input: { requestReference: string }): TransactionalEmail
export function renderOrderCreated(input: { orderReference: string; nextStep: string }): TransactionalEmail
export function renderPaymentConfirmed(input: { orderReference: string; confirmedTotal: string }): TransactionalEmail
