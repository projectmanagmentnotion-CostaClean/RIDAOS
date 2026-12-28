type QuoteDraftField = {
  key: string
  label: string
  type: string
  options?: Array<{ value: string; label: string }>
}

export type LocalQuoteDraft = Readonly<{
  version: 1
  productId: string
  productName: string
  productHref: string
  serviceKey: string
  details: string
}>

export function createLocalQuoteDraft(input: {
  productId: string
  productName: string
  productHref?: string
  serviceKey: string
  fields?: QuoteDraftField[]
  configuration?: Record<string, string>
}): LocalQuoteDraft | null

export function saveLocalQuoteDraft(storage: Pick<Storage, 'setItem'>, input: Parameters<typeof createLocalQuoteDraft>[0]): boolean
export function readLocalQuoteDraft(storage: Pick<Storage, 'getItem'>, allowedServiceKeys?: string[]): Omit<LocalQuoteDraft, 'version'> | null
export function clearLocalQuoteDraft(storage: Pick<Storage, 'removeItem'>): void
export function consumeLocalQuoteDraft(storage: Pick<Storage, 'getItem' | 'removeItem'>, allowedServiceKeys?: string[]): Omit<LocalQuoteDraft, 'version'> | null
