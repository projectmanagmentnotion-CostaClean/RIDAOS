import './CheckoutBillingFields.css'

export type CheckoutAddressDraft = {
  line1: string
  city: string
  province: string
  postalCode: string
  country: string
}

export type CheckoutBillingDraft = CheckoutAddressDraft & {
  type: 'personal' | 'business'
  personName: string
  companyName: string
  taxId: string
}

type CheckoutBillingFieldsProps = {
  value: CheckoutBillingDraft
  error?: string
  canUseShippingAddress: boolean
  useShippingAddress: boolean
  onChange: <K extends keyof CheckoutBillingDraft>(key: K, nextValue: CheckoutBillingDraft[K]) => void
  onUseShippingAddressChange: (useShippingAddress: boolean) => void
}

function CheckoutBillingFields({ value, error, canUseShippingAddress, useShippingAddress, onChange, onUseShippingAddressChange }: CheckoutBillingFieldsProps) {
  return (
    <section aria-describedby={error ? 'checkout-billing-error' : undefined} aria-labelledby="checkout-billing-title" className="checkout-billing-section">
      <p className="section-label" id="checkout-billing-title">Facturación · vista de demostración</p>
      <fieldset aria-describedby={error ? 'checkout-billing-error' : undefined} className="checkout-billing-type">
        <legend className="field-label">Tipo de facturación</legend>
        <label><input checked={value.type === 'personal'} name="billing-type" onChange={() => onChange('type', 'personal')} type="radio" value="personal" /> Particular</label>
        <label><input checked={value.type === 'business'} name="billing-type" onChange={() => onChange('type', 'business')} type="radio" value="business" /> Empresa</label>
      </fieldset>
      {value.type === 'business' ? <>
        <label className="field-group" htmlFor="billing-company"><span className="field-label">Razón social</span><input autoComplete="organization" className="form-input" id="billing-company" onChange={(event) => onChange('companyName', event.target.value)} value={value.companyName} /></label>
        <label className="field-group" htmlFor="billing-tax-id"><span className="field-label">Identificador fiscal</span><input autoComplete="off" className="form-input" id="billing-tax-id" onChange={(event) => onChange('taxId', event.target.value)} value={value.taxId} /></label>
      </> : <label className="field-group" htmlFor="billing-person-name"><span className="field-label">Nombre de facturación</span><input autoComplete="name" className="form-input" id="billing-person-name" onChange={(event) => onChange('personName', event.target.value)} value={value.personName} /></label>}
      {canUseShippingAddress ? <label className="checkout-billing-same-address"><input checked={useShippingAddress} onChange={(event) => onUseShippingAddressChange(event.target.checked)} type="checkbox" /> Usar la dirección de envío para facturación</label> : null}
      {useShippingAddress && canUseShippingAddress ? <p className="checkout-billing-same-address-note">La dirección de facturación se tomará de los datos de envío de esta pantalla.</p> : <>
        <label className="field-group" htmlFor="billing-address"><span className="field-label">Dirección de facturación</span><input autoComplete="billing street-address" className="form-input" id="billing-address" onChange={(event) => onChange('line1', event.target.value)} value={value.line1} /></label>
        <label className="field-group" htmlFor="billing-city"><span className="field-label">Municipio</span><input autoComplete="billing address-level2" className="form-input" id="billing-city" onChange={(event) => onChange('city', event.target.value)} value={value.city} /></label>
        <label className="field-group" htmlFor="billing-province"><span className="field-label">Provincia / región</span><input autoComplete="billing address-level1" className="form-input" id="billing-province" onChange={(event) => onChange('province', event.target.value)} value={value.province} /></label>
        <label className="field-group" htmlFor="billing-postal"><span className="field-label">Código postal</span><input autoComplete="billing postal-code" className="form-input" id="billing-postal" onChange={(event) => onChange('postalCode', event.target.value)} value={value.postalCode} /></label>
        <label className="field-group" htmlFor="billing-country"><span className="field-label">País</span><input autoComplete="billing country-name" className="form-input" id="billing-country" onChange={(event) => onChange('country', event.target.value)} value={value.country} /></label>
      </>}
      {error ? <p className="field-error" id="checkout-billing-error" role="alert">{error}</p> : null}
      <p className="inline-notice">Prototipo local: estos datos no se guardan ni se transmiten y no se usan para emitir facturas.</p>
    </section>
  )
}

export default CheckoutBillingFields
