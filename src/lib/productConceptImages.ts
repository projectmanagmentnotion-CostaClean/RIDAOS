import { pilotConcepts } from './pilotConcepts'
import { responsivePilot } from './responsivePilot'

// Generic concepts only, for product hero assets still marked as mocks.
export function getProductConceptImage(path: string) {
  const image = {
    '/assets/editorial/stickers/stickers-cut-finish-concept-r01.jpg': pilotConcepts.stickers,
    '/assets/editorial/textile/textile-editorial-concept-r01.jpg': pilotConcepts.textile,
    '/assets/editorial/dti/dti-transfer-film-concept-r01.jpg': pilotConcepts.dti,
  }[path]
  return image ? { image, sources: responsivePilot(image) } : null
}
