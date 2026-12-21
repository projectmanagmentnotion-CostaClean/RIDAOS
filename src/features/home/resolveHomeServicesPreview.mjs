const MAX_COPY_LENGTH = 600

function safeText(value, fallback) {
  return typeof value === 'string' && value.length <= MAX_COPY_LENGTH ? value : fallback
}

/** Merge only editorial labels into the existing Home services and collections. */
export function resolveHomeServicesPreview(fallback, draft) {
  if (!draft || typeof draft !== 'object' || Array.isArray(draft)) return fallback

  const draftServices = Array.isArray(draft.services) ? draft.services : []
  const draftByNumber = new Map(
    draftServices
      .filter((service) => service && typeof service.number === 'string')
      .map((service) => [service.number, service]),
  )

  return {
    ...fallback,
    eyebrow: safeText(draft.eyebrow, fallback.eyebrow),
    title: safeText(draft.title, fallback.title),
    description: safeText(draft.description, fallback.description),
    collections: fallback.collections.map((collection, index) => {
      const copy = Array.isArray(draft.collections) ? draft.collections[index] : null
      if (!copy || typeof copy !== 'object' || Array.isArray(copy)) return collection
      return {
        ...collection,
        title: safeText(copy.title, collection.title),
        description: safeText(copy.description, collection.description),
      }
    }),
    services: fallback.services.map((service) => {
      const copy = draftByNumber.get(service.number)
      if (!copy) return service
      return {
        ...service,
        name: safeText(copy.name, service.name),
        description: safeText(copy.description, service.description),
      }
    }),
  }
}
