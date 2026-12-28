import type { CartRecommendation } from '../types/cart.types'
import type { CartItem } from '../../../types/ecommerce'

export function getVisibleCartRecommendations(
  recommendations: readonly CartRecommendation[],
  publicationPolicy: { isPublicLaunch: boolean; dtiOnlyMode: boolean; publishedProductCodes: readonly string[] },
  cartItems?: readonly Pick<CartItem, 'catalogEntryId'>[],
): CartRecommendation[]
