export function validateCheckoutContact(customer: { name: string; email: string; phone: string }): Partial<Record<'name' | 'email' | 'phone', string>>
export function isValidDtiDeliveryAddress(address: { line1: string; city: string; province: string; postalCode: string }): boolean
export function getDtiArtworkAcceptanceError(accepted: boolean): string
export function getUnresolvedCheckoutShippingError(shipping: { requiresQuote?: boolean } | null | undefined): string
export function getCheckoutBillingDetails<T extends { line1: string; city: string; province: string; postalCode: string; country: string }>(billingDetails: T, shippingAddress: Pick<T, 'line1' | 'city' | 'province' | 'postalCode' | 'country'>, useShippingAddress: boolean): T
export function validateCheckoutBillingDetails(details: { type: 'personal' | 'business'; personName: string; companyName: string; taxId: string; line1: string; city: string; province: string; postalCode: string; country: string }): Partial<Record<'billing', string>>
export function validateCheckoutShippingAddress(address: { line1: string; city: string; province: string; postalCode: string; country: string }): Partial<Record<'shipping', string>>
