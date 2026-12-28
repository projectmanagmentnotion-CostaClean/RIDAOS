import { isPublicationNavigationItemAllowed } from '../../../config/publicationPolicy.mjs'

export function getVisibleCartRecommendations(recommendations, publicationPolicy, cartItems = []) {
  return recommendations.filter((recommendation) => {
    if (!isPublicationNavigationItemAllowed(recommendation, publicationPolicy)) return false
    if (!recommendation.catalogEntryId) return true
    return !cartItems.some((item) => item.catalogEntryId === recommendation.catalogEntryId)
  })
}
