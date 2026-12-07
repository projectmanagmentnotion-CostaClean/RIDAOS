import { businessContact, getWhatsAppHref } from '../config/businessContact.mjs'

type BusinessContactLinksProps = { className?: string; compact?: boolean }

export function BusinessContactLinks({ className = '', compact = false }: BusinessContactLinksProps) {
  return (
    <nav aria-label="Canales de contacto de Ridaos Print" className={`business-contact-links${className ? ` ${className}` : ''}`}>
      <a href={`tel:${businessContact.phoneUri}`}>{compact ? 'Llamar' : businessContact.phone}</a>
      <a href={`mailto:${businessContact.email}`}>{compact ? 'Correo' : businessContact.email}</a>
      <a href={getWhatsAppHref()} rel="noreferrer" target="_blank">WhatsApp</a>
    </nav>
  )
}
