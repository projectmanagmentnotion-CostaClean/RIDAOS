import type { CatalogEntry, ProductCategory } from '../../types/product'
import { catalogCategories } from '../categories/catalogCategories'
import { accesoriosEntries } from '../products/accesorios'
import { dtfEntry } from '../products/dtf'
import { materialesEntries } from '../products/materiales'
import { papeleriaEntries } from '../products/papeleria'
import { textilEntries } from '../products/textil'
import { carteleriaEntries } from '../services/carteleria'
import { neonesEntries } from '../services/neones'
import { rotulacionEntries } from '../services/rotulacion'

const rawEntries: CatalogEntry[] = [
  dtfEntry,
  ...textilEntries,
  ...papeleriaEntries,
  ...materialesEntries,
  ...accesoriosEntries,
  ...carteleriaEntries,
  ...rotulacionEntries,
  ...neonesEntries,
]

const catalogEntries: CatalogEntry[] = rawEntries.map((source) => {
  // Only DTI has an approved direct checkout. All other entries retain their
  // configuration fields and route through the manual quote journey.
  const entry: CatalogEntry = source.category === 'dtf' ? source : {
    ...source,
    purchaseMode: 'quote',
    pricingMode: 'quote',
    manualReviewRequired: true,
    legalNotes: ['production_subject_to_review'],
    cta: { type: 'request_quote', href: `#/presupuesto?service=${source.category}`, label: 'Solicitar presupuesto', serviceKey: source.category },
    catalogGroups: Array.from(new Set([...(source.catalogGroups ?? []).filter((group) => group !== 'direct'), 'quote' as const])),
    basePrice: undefined,
    tiers: undefined,
    range: undefined,
    notes: undefined,
    productionTime: undefined,
  }
  return {
    ...entry,
    configuratorFields: entry.configuratorFields.map((field) => {
      if (field.type !== 'variant') {
        return field
      }

      const options = rawEntries
        .filter((candidate) => candidate.category === entry.category)
        .map((candidate) => ({ value: candidate.id, label: candidate.name }))

      return { ...field, options }
    }),
  }
})

export { catalogEntries }
export const productCatalog = catalogEntries
export const productCategories: ProductCategory[] = catalogCategories
