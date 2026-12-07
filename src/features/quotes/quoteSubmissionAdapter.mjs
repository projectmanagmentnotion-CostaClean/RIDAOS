/**
 * Transport boundary for future owner-authorized quote destinations.
 * The current adapter intentionally only acknowledges local validation: it
 * does not persist, upload, or transmit the draft.
 */
export const localQuoteSubmissionAdapter = Object.freeze({
  async submit(_draft) {
    return Object.freeze({ status: 'local-only' })
  },
})
