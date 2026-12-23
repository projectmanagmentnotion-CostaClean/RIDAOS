import type { ConfigState } from '../../lib/configuratorState'
import type { CatalogEntry } from '../../types/product'
import type { QuoteCartDraft } from '../../features/cart/types/cart.types'

export function createQuoteCartDraft(
  entry: CatalogEntry,
  config: ConfigState,
  options?: { id?: string; addedAt?: string },
): QuoteCartDraft

export function buildQuotePrefill(
  entry: CatalogEntry,
  config: ConfigState,
): Pick<QuoteCartDraft, 'productName' | 'serviceKey' | 'selectedOptions'>
