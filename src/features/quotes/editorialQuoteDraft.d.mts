import type { QuoteCartDraft } from '../cart/types/cart.types'

export function createEditorialQuoteDraft(input: {
  id?: string
  service: string
  productName: string
  productHref: string
  decisionLabel: string
  selection: string | null
  choices: string[]
  addedAt?: string
}): QuoteCartDraft | null
