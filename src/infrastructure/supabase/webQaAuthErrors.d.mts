export class WebQaTransportError extends Error {}
export class WebQaAuthError extends Error { readonly status: number; constructor(status: number) }
export function shouldClearWebQaSession(error: unknown): boolean
