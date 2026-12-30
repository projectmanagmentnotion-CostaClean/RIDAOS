import { getCommerceOrderProgress } from '../commerceOrderProgress.mjs'

type CommerceOrderProgressProps = { status: string }

export function CommerceOrderProgress({ status }: CommerceOrderProgressProps) {
  const progress = getCommerceOrderProgress(status)
  if (progress.kind !== 'active') {
    return <p className={`commerce-order-progress__terminal${progress.kind === 'cancelled' ? ' is-cancelled' : ''}`} role="status">{progress.label}</p>
  }

  return (
    <section aria-label={`Seguimiento del pedido · etapa ${progress.activeLabel}`} className="commerce-order-progress">
      <p className="commerce-order-progress__current"><span>Seguimiento</span><strong>{progress.activeLabel}</strong></p>
      <ol aria-label="Etapas del pedido">
        {progress.steps.map((label, index) => (
          <li
            aria-current={index === progress.activeIndex ? 'step' : undefined}
            className={index < progress.activeIndex ? 'is-complete' : index === progress.activeIndex ? 'is-current' : undefined}
            key={label}
          >
            <span aria-hidden="true" className="commerce-order-progress__marker" />
            <span>{label}</span>
          </li>
        ))}
      </ol>
    </section>
  )
}
