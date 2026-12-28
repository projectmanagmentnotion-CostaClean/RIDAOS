import type { CheckoutAddressDraft } from './CheckoutBillingFields'

type CheckoutShippingAddressFieldsProps = {
  value: CheckoutAddressDraft
  error?: string
  onChange: <K extends keyof CheckoutAddressDraft>(key: K, nextValue: CheckoutAddressDraft[K]) => void
}

function CheckoutShippingAddressFields({ value, error, onChange }: CheckoutShippingAddressFieldsProps) {
  return (
    <section aria-describedby={error ? 'checkout-shipping-address-error' : undefined} aria-labelledby="checkout-shipping-address-title" className="checkout-shipping-address">
      <p className="section-label" id="checkout-shipping-address-title">Dirección de envío · vista de demostración</p>
      <label className="field-group" htmlFor="checkout-shipping-address"><span className="field-label">Dirección</span><input autoComplete="shipping street-address" className="form-input" id="checkout-shipping-address" onChange={(event) => onChange('line1', event.target.value)} value={value.line1} /></label>
      <label className="field-group" htmlFor="checkout-shipping-city"><span className="field-label">Municipio</span><input autoComplete="shipping address-level2" className="form-input" id="checkout-shipping-city" onChange={(event) => onChange('city', event.target.value)} value={value.city} /></label>
      <label className="field-group" htmlFor="checkout-shipping-province"><span className="field-label">Provincia / región</span><input autoComplete="shipping address-level1" className="form-input" id="checkout-shipping-province" onChange={(event) => onChange('province', event.target.value)} value={value.province} /></label>
      <label className="field-group" htmlFor="checkout-shipping-postal"><span className="field-label">Código postal</span><input autoComplete="shipping postal-code" className="form-input" id="checkout-shipping-postal" onChange={(event) => onChange('postalCode', event.target.value)} value={value.postalCode} /></label>
      <label className="field-group" htmlFor="checkout-shipping-country"><span className="field-label">País</span><input autoComplete="shipping country-name" className="form-input" id="checkout-shipping-country" onChange={(event) => onChange('country', event.target.value)} value={value.country} /></label>
      {error ? <p className="field-error" id="checkout-shipping-address-error" role="alert">{error}</p> : null}
      <p className="inline-notice">Prototipo local: esta dirección no se guarda ni se transmite.</p>
    </section>
  )
}

export default CheckoutShippingAddressFields
