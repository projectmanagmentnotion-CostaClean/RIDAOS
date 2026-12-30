const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/

/** Normalize a profile draft for the local demo store only. */
export function normalizeLocalProfileDraft(input) {
  if (!input || typeof input !== 'object') return { status: 'invalid', field: 'name' }

  const name = typeof input.name === 'string' ? input.name.trim() : ''
  const email = typeof input.email === 'string' ? input.email.trim() : ''
  const phone = typeof input.phone === 'string' ? input.phone.trim() : ''
  const company = typeof input.company === 'string' ? input.company.trim() : ''

  if (!name || name.length > 120) return { status: 'invalid', field: 'name' }
  if (email.length > 254 || !EMAIL_PATTERN.test(email)) return { status: 'invalid', field: 'email' }
  if (!phone || phone.length > 40) return { status: 'invalid', field: 'phone' }
  if (company.length > 120) return { status: 'invalid', field: 'company' }

  return { status: 'valid', value: { name, email, phone, company } }
}

