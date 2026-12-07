export type QuoteSubmissionPayload = Readonly<{
  service: string
  details: string
  width: string
  height: string
  fileName: string
}>

export type QuoteSubmissionResult = Readonly<{ status: 'local-only' }>

export type QuoteSubmissionAdapter = Readonly<{
  submit: (draft: QuoteSubmissionPayload) => Promise<QuoteSubmissionResult>
}>

export const localQuoteSubmissionAdapter: QuoteSubmissionAdapter
