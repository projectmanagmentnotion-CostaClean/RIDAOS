export function focusMainContent(event, mainContent) {
  event.preventDefault()

  if (!mainContent) return

  mainContent.focus({ preventScroll: true })
  mainContent.scrollIntoView({ block: 'start' })
}
