import { createElement } from 'react'

export function DtiPaymentFeedback({ message }) {
  if (!message) return null
  return createElement('p', { className: 'inline-notice', role: 'status' }, message)
}
