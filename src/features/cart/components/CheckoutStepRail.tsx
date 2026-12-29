type CheckoutStepRailProps = {
  steps: readonly { id: string; label: string }[]
  activeStep: string
}

export function CheckoutStepRail({ steps, activeStep }: CheckoutStepRailProps) {
  const activeIndex = steps.findIndex((step) => step.id === activeStep)
  const activeLabel = steps[activeIndex]?.label ?? steps[0]?.label ?? ''

  return (
    <div className="checkout-step-rail" role="group" aria-label={`Progreso del checkout. Paso ${Math.max(activeIndex + 1, 1)} de ${steps.length}: ${activeLabel}`}>
      {steps.map((step, index) => (
        <div aria-current={step.id === activeStep ? 'step' : undefined} className={`checkout-step${index <= activeIndex ? ' is-active' : ''}${step.id === activeStep ? ' is-current' : ''}`} key={step.id}>
          <span className="checkout-step__index">{index + 1}</span>
          <span className="checkout-step__label">{step.label}</span>
        </div>
      ))}
      <span className="checkout-step-rail__current" aria-live="polite">Paso {Math.max(activeIndex + 1, 1)} de {steps.length} · {activeLabel}</span>
    </div>
  )
}
