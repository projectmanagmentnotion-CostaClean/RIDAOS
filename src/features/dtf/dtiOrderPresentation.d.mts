import type { DtiGuestOrder } from './useDtiGuestOrder'

export type DtiConfirmedMilestone = {
  id: string
  label: string
  date: string | null
  current: boolean
}
type DtiArtworkValidationSummary = NonNullable<DtiGuestOrder['latestArtwork']>['validationSummary']

export function getDtiConfirmedMilestones(order: DtiGuestOrder['order']): DtiConfirmedMilestone[]
export function getDtiStatusLabel(status: string): string
export function getDtiCheckoutOrderStatusLabel(status: string, artworkValidation?: string | null): string
export function getDtiArtworkValidationLabel(validation: string): string
export function getDtiArtworkValidationNotes(summary: DtiArtworkValidationSummary): string[]
export function getDtiAdaptationQuoteStatusLabel(status: string): string
export function getDtiCheckoutTotalCents(orderTotalCents: number, productTotalCents: number, shippingTotalCents: number, adaptationQuote: Record<string, unknown> | null | undefined): number | null
