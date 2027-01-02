export function shouldShowArtworkConfirmationToast({ confirmed, hasFile, clientAccepted }) {
  return confirmed === true && hasFile === true && clientAccepted === true
}
