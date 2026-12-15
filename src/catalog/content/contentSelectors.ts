import { catalogEntries } from '../registry/catalogRegistry'
import { catalogContentEntries } from './contentRegistry'
import type { FaqItem, ObjectionHandler } from './types'

function normalizeHash(hash: string) {
  if (!hash || hash === '#') {
    return '#/'
  }

  return hash
}

export function getContentByEntryId(entryId: string) {
  const content = catalogContentEntries.find((entry) => entry.entryId === entryId)
  if (!content) return null
  const entry = catalogEntries.find((item) => item.id === entryId)
  if (!entry || entry.category === 'dtf') return content

  // Non-DTI proposals are reviewed manually. Avoid legacy copy that promises
  // checkout, fixed prices or unverified production conditions.
  return {
    ...content,
    metaDescription: `${entry.name} para proyectos a medida. Consulta opciones y prepara una solicitud de presupuesto.`,
    intro: `Explora las opciones de ${entry.name} y prepara los detalles de tu proyecto para solicitar una propuesta.`,
    benefits: ['Configura las opciones que necesitas.', 'Describe el soporte, las medidas y el acabado.', 'El alcance, precio y plazo se confirman en la propuesta.'],
    useCases: ['Proyectos personalizados para marcas, espacios y eventos.'],
    uploadGuidance: ['Prepara una referencia de diseño si la tienes.', 'Los archivos del borrador no se envían automáticamente.'],
    faq: [{ question: '¿Cuándo se confirma el precio?', answer: 'Ridaos confirmará el alcance y el precio en la propuesta.' }],
    objectionHandlers: [],
    primaryCta: { label: 'Solicitar presupuesto', href: entry.cta.type === 'request_quote' ? entry.cta.href : '#/presupuesto' },
  }
}

export function getContentBySlug(slug: string) {
  return catalogContentEntries.find((entry) => entry.slug === slug) ?? null
}

export function getSeoForRoute(routeHash: string) {
  const normalizedHash = normalizeHash(routeHash)
  const [pathOnly] = normalizedHash.split('?')

  const exactEntry = catalogEntries.find((entry) => entry.route === normalizedHash)
  if (exactEntry) {
    return getContentByEntryId(exactEntry.id)
  }

  const pathEntry = catalogEntries.find((entry) => entry.route.split('?')[0] === pathOnly)
  if (pathEntry) {
    return getContentByEntryId(pathEntry.id)
  }

  const query = normalizedHash.includes('?') ? normalizedHash.slice(normalizedHash.indexOf('?') + 1) : ''
  if (pathOnly === '#/presupuesto' && query) {
    const params = new URLSearchParams(query)
    const service = params.get('service')

    if (service) {
      const fromCategory = catalogEntries.find((entry) => entry.category === service)
      if (fromCategory) {
        return getContentByEntryId(fromCategory.id)
      }

      const fromServiceKey = catalogEntries.find((entry) => {
        if (entry.cta.type !== 'request_quote') {
          return false
        }

        return entry.cta.serviceKey === service
      })

      if (fromServiceKey) {
        return getContentByEntryId(fromServiceKey.id)
      }
    }
  }

  return null
}

export function getFaqForEntry(entryId: string): FaqItem[] {
  return getContentByEntryId(entryId)?.faq ?? []
}

export function getUploadGuidanceForEntry(entryId: string): string[] {
  return getContentByEntryId(entryId)?.uploadGuidance ?? []
}

export function getObjectionHandlersForEntry(entryId: string): ObjectionHandler[] {
  return getContentByEntryId(entryId)?.objectionHandlers ?? []
}
