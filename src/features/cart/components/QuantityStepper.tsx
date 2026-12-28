type QuantityStepperProps = {
  value: number
  min?: number
  onChange: (value: number) => void
}

export function QuantityStepper({ value, min = 1, onChange }: QuantityStepperProps) {
  return (
    <div aria-label="Cantidad de unidades" className="quantity-stepper" data-cursor="interactive" role="group">
      <button
        aria-label={`Reducir cantidad${value <= min ? ', mínimo alcanzado' : ''}`}
        className="quantity-stepper__button"
        disabled={value <= min}
        onClick={() => onChange(Math.max(min, value - 1))}
        type="button"
      >
        -
      </button>
      <span aria-atomic="true" aria-live="polite" className="quantity-stepper__value">{value}</span>
      <button
        aria-label="Aumentar cantidad"
        className="quantity-stepper__button"
        onClick={() => onChange(value + 1)}
        type="button"
      >
        +
      </button>
    </div>
  )
}
