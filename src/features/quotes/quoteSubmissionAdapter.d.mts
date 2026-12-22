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

export type SavedLocalQuoteDraft = Readonly<QuoteSubmissionPayload & { savedAt: string }>
export function readLocalQuoteDraft(storage?: Pick<Storage, 'getItem' | 'removeItem'>): SavedLocalQuoteDraft | null
export function saveLocalQuoteDraft(draft: QuoteSubmissionPayload, storage?: Pick<Storage, 'setItem'>): SavedLocalQuoteDraft
export function clearLocalQuoteDraft(storage?: Pick<Storage, 'removeItem'>): boolean
