export class WebQaTransportError extends Error {
  constructor() {
    super('No se pudo conectar con Supabase Web QA. Comprueba la red y vuelve a intentarlo.')
    this.name = 'WebQaTransportError'
  }
}

export class WebQaAuthError extends Error {
  constructor(status) {
    super(status === 401 || status === 403
      ? 'Supabase Web QA no autorizó la acción. Inicia sesión con una cuenta habilitada y revisa sus permisos.'
      : `Supabase Web QA respondió con un error (${status}).`)
    this.name = 'WebQaAuthError'
    this.status = status
  }
}

export function shouldClearWebQaSession(error) {
  return error instanceof WebQaAuthError && [400, 401, 403].includes(error.status)
}
