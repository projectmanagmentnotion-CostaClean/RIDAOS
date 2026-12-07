type SkipLinkEvent = Pick<MouseEvent, 'preventDefault'>
type FocusableMain = Pick<HTMLElement, 'focus' | 'scrollIntoView'>

export function focusMainContent(event: SkipLinkEvent, mainContent: FocusableMain | null): void
