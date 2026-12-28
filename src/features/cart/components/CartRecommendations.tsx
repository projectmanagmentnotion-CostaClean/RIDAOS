import { cartRecommendations } from '../data/cartRecommendations'
import { RecommendedProductCard } from '../../products/recommendations/RecommendedProductCard'
import { usePublicationPolicy } from '../../../config/publicationContext'
import { useCartStore } from '../../../store/useCartStore'
import { getVisibleCartRecommendations } from '../utils/cartRecommendationVisibility.mjs'

export function CartRecommendations() {
  const publicationPolicy = usePublicationPolicy()
  const items = useCartStore((state) => state.items)
  const visibleRecommendations = getVisibleCartRecommendations(cartRecommendations, publicationPolicy, items)

  if (!visibleRecommendations.length) return null

  return (
    <section className="commerce-recommendations">
      <div className="commerce-recommendations__header">
        <p className="section-label">Siguiente paso sugerido</p>
        <h2>Amplia el pedido sin romper el flujo.</h2>
      </div>
      <div className="commerce-recommendations__grid">
        {visibleRecommendations.map((recommendation) => (
          <RecommendedProductCard
            description={recommendation.description}
            href={recommendation.href}
            key={recommendation.id}
            priceLabel={recommendation.priceLabel}
            tag={recommendation.tag}
            title={recommendation.title}
          />
        ))}
      </div>
    </section>
  )
}
