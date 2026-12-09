export const businessContact: Readonly<{
  email: string
  phone: string
  phoneUri: string
  whatsappNumber: string
  address: string
  googleMapsPlaceUrl: string
  hours: string
  appointmentOnly: true
  graphicDesignRate: string
}>

export function getWhatsAppHref(message?: string): string
export function getQuoteMailtoHref(input?: { service?: string; details?: string; width?: string; height?: string; fileName?: string }): string
export function getQuoteWhatsAppHref(input?: { service?: string; details?: string; width?: string; height?: string; fileName?: string }): string
