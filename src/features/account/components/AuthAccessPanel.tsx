import { useEffect, useMemo, useState, type FormEvent } from 'react'
import { runtimeConfig } from '../../../config/runtime'
import type { AuthSession } from '../../../domain/auth/auth.types'
import { getAuthRepository } from '../../../infrastructure/repositoryFactory'
import './AuthAccessPanel.css'

export default function AuthAccessPanel() {
  const repository = useMemo(() => getAuthRepository(), [])
  const [session, setSession] = useState<AuthSession>({ status: 'anonymous', user: null })
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [code, setCode] = useState('')
  const [codeRequested, setCodeRequested] = useState(false)
  const [method, setMethod] = useState<'password' | 'code'>('password')
  const [flow, setFlow] = useState<'sign-in' | 'recovery' | 'set-password'>('sign-in')
  const [newPassword, setNewPassword] = useState('')
  const [passwordConfirmation, setPasswordConfirmation] = useState('')
  const [message, setMessage] = useState('')
  const [busy, setBusy] = useState(false)
  const [ready, setReady] = useState(runtimeConfig.authMode !== 'supabase')

  useEffect(() => {
    if (runtimeConfig.authMode !== 'supabase') return
    let active = true
    let unsubscribe: () => void = () => undefined
    void Promise.resolve().then(() => {
      if (!active) return null
      unsubscribe = repository.onSessionChange((nextSession, event) => {
        if (active) setSession(nextSession)
        if (active && event === 'PASSWORD_RECOVERY') {
          setFlow('set-password')
          setMessage('Enlace validado. Elige una contraseña nueva para tu cuenta.')
        }
      })
      return repository.getSession()
    }).then((nextSession) => {
      if (nextSession && active) setSession(nextSession)
    }).catch(() => {
      if (active) setMessage('No se pudo consultar la sesión de acceso en este entorno.')
    }).finally(() => {
      if (active) setReady(true)
    })
    return () => {
      active = false
      unsubscribe()
    }
  }, [repository])

  async function handleSignIn(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (busy) return
    setBusy(true)
    setMessage('')
    try {
      const nextSession = await repository.signInWithPassword({ email, password })
      setSession(nextSession)
      setPassword('')
      if (nextSession.status !== 'authenticated') setMessage('No se pudo iniciar sesión. Revisa tus datos e inténtalo de nuevo.')
    } catch (error) {
      setMessage(error instanceof Error ? error.message : 'No se pudo iniciar sesión. Inténtalo de nuevo.')
    } finally {
      setBusy(false)
    }
  }

  async function handleSignOut() {
    if (busy) return
    setBusy(true)
    setMessage('')
    try {
      await repository.signOut()
      setSession({ status: 'anonymous', user: null })
    } catch {
      setMessage('No se pudo cerrar la sesión. Inténtalo de nuevo.')
    } finally {
      setBusy(false)
    }
  }

  async function handleRequestCode(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (busy) return
    setBusy(true)
    setMessage('')
    try {
      await repository.requestEmailCode({ email })
      setCodeRequested(true)
      setCode('')
      setMessage('Si el correo está autorizado y el servicio de acceso está disponible, recibirás un código temporal.')
    } catch {
      setCodeRequested(true)
      setCode('')
      setMessage('Si el correo está autorizado y el servicio de acceso está disponible, recibirás un código temporal.')
    } finally {
      setBusy(false)
    }
  }

  async function handleVerifyCode(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (busy) return
    setBusy(true)
    setMessage('')
    try {
      const nextSession = await repository.verifyEmailCode({ email, code })
      setSession(nextSession)
      setCode('')
      if (nextSession.status !== 'authenticated') setMessage('No se pudo validar el código. Solicita otro e inténtalo de nuevo.')
    } catch {
      setMessage('El código no es válido o ha caducado. Solicita otro e inténtalo de nuevo.')
    } finally {
      setBusy(false)
    }
  }

  async function handleGoogleSignIn() {
    if (busy) return
    setBusy(true)
    setMessage('')
    try {
      await repository.signInWithGoogle()
    } catch {
      setMessage('No se pudo iniciar el acceso con Google en este entorno.')
      setBusy(false)
    }
  }

  async function handlePasswordRecovery(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (busy) return
    setBusy(true)
    setMessage('')
    try {
      await repository.requestPasswordRecovery({ email })
      setFlow('sign-in')
      setMessage('Si el correo corresponde a una cuenta y el servicio está disponible, recibirás instrucciones para recuperar el acceso.')
    } catch {
      setMessage('No se pudo solicitar la recuperación. Comprueba el correo e inténtalo más tarde.')
    } finally {
      setBusy(false)
    }
  }

  async function handlePasswordUpdate(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (busy) return
    if (newPassword.length < 8) {
      setMessage('La contraseña debe tener al menos ocho caracteres.')
      return
    }
    if (newPassword !== passwordConfirmation) {
      setMessage('Las contraseñas no coinciden.')
      return
    }
    setBusy(true)
    setMessage('')
    try {
      const nextSession = await repository.updatePassword({ password: newPassword })
      setSession(nextSession)
      setNewPassword('')
      setPasswordConfirmation('')
      setFlow('sign-in')
      setMessage('Contraseña actualizada. Tu sesión se ha conservado en este dispositivo.')
    } catch {
      setMessage('No se pudo actualizar la contraseña. El enlace puede haber caducado; solicita uno nuevo.')
    } finally {
      setBusy(false)
    }
  }

  return (
    <section aria-labelledby="account-auth-title" className="auth-access-panel">
      <div>
        <p className="eyebrow">ACCESO DE CLIENTE</p>
        <h2 id="account-auth-title">Tu sesión Ridaos</h2>
        <p className="auth-access-panel__note">El acceso identifica la sesión; todavía no habilita historial, archivos ni permisos de personal.</p>
      </div>

      {runtimeConfig.authMode !== 'supabase' ? (
        <p className="inline-notice" role="status">El acceso real está desactivado en este entorno. No se ha iniciado sesión.</p>
      ) : !ready ? (
        <p aria-live="polite" className="inline-notice" role="status">Comprobando sesión…</p>
      ) : flow === 'set-password' ? (
        <form className="auth-access-panel__form" onSubmit={(event) => void handlePasswordUpdate(event)}>
          <label className="field-group" htmlFor="account-auth-new-password">
            <span className="field-label">Nueva contraseña</span>
            <input autoComplete="new-password" className="form-input" id="account-auth-new-password" minLength={8} onChange={(event) => setNewPassword(event.target.value)} required type="password" value={newPassword} />
          </label>
          <label className="field-group" htmlFor="account-auth-password-confirmation">
            <span className="field-label">Repite la contraseña</span>
            <input autoComplete="new-password" className="form-input" id="account-auth-password-confirmation" minLength={8} onChange={(event) => setPasswordConfirmation(event.target.value)} required type="password" value={passwordConfirmation} />
          </label>
          <button className="primary-button" disabled={busy || newPassword.length < 8 || !passwordConfirmation} type="submit">
            {busy ? 'Actualizando…' : 'Guardar contraseña nueva'}
          </button>
        </form>
      ) : session.status === 'authenticated' ? (
        <div className="auth-access-panel__session">
          <p>Sesión iniciada como <strong>{session.user.email}</strong>.</p>
          <button className="secondary-button" disabled={busy} onClick={() => void handleSignOut()} type="button">
            {busy ? 'Cerrando sesión…' : 'Cerrar sesión'}
          </button>
        </div>
      ) : (
        <div className="auth-access-panel__methods">
          {flow === 'recovery' ? (
            <form className="auth-access-panel__form" onSubmit={(event) => void handlePasswordRecovery(event)}>
              <p>Te enviaremos instrucciones de recuperación si el correo pertenece a una cuenta y el servicio de acceso está disponible.</p>
              <label className="field-group" htmlFor="account-auth-recovery-email">
                <span className="field-label">Correo electrónico</span>
                <input autoComplete="email" className="form-input" id="account-auth-recovery-email" onChange={(event) => setEmail(event.target.value)} required type="email" value={email} />
              </label>
              <button className="primary-button" disabled={busy || !email} type="submit">{busy ? 'Enviando…' : 'Solicitar recuperación'}</button>
              <button className="secondary-button" disabled={busy} onClick={() => { setFlow('sign-in'); setMessage('') }} type="button">Volver al acceso</button>
            </form>
          ) : (
            <>
          {runtimeConfig.customerAuthMethodsMode === 'qa' ? (
            <div aria-label="Método de acceso" className="auth-access-panel__method-switch" role="group">
              <button aria-pressed={method === 'password'} className="secondary-button" disabled={busy} onClick={() => { setMethod('password'); setCodeRequested(false); setMessage('') }} type="button">Contraseña</button>
              <button aria-pressed={method === 'code'} className="secondary-button" disabled={busy} onClick={() => { setMethod('code'); setMessage('') }} type="button">Código por correo</button>
            </div>
          ) : null}
          {method === 'password' ? (
            <form className="auth-access-panel__form" onSubmit={(event) => void handleSignIn(event)}>
              <label className="field-group" htmlFor="account-auth-email">
                <span className="field-label">Correo electrónico</span>
                <input autoComplete="username" className="form-input" id="account-auth-email" onChange={(event) => setEmail(event.target.value)} required type="email" value={email} />
              </label>
              <label className="field-group" htmlFor="account-auth-password">
                <span className="field-label">Contraseña</span>
                <input autoComplete="current-password" className="form-input" id="account-auth-password" onChange={(event) => setPassword(event.target.value)} required type="password" value={password} />
              </label>
              <button className="primary-button" disabled={busy || !email || !password} type="submit">
                {busy ? 'Accediendo…' : 'Iniciar sesión'}
              </button>
          {runtimeConfig.customerAuthMethodsMode === 'qa' ? <button className="secondary-button" disabled={busy || !email} onClick={() => { setFlow('recovery'); setMessage('') }} type="button">¿Olvidaste la contraseña?</button> : null}
            </form>
          ) : (
            <form className="auth-access-panel__form" onSubmit={(event) => void (codeRequested ? handleVerifyCode(event) : handleRequestCode(event))}>
              <label className="field-group" htmlFor="account-auth-code-email">
                <span className="field-label">Correo electrónico</span>
                <input autoComplete="email" className="form-input" id="account-auth-code-email" onChange={(event) => setEmail(event.target.value)} required type="email" value={email} />
              </label>
              {codeRequested ? (
                <label className="field-group" htmlFor="account-auth-code">
                  <span className="field-label">Código temporal de seis cifras</span>
                  <input autoComplete="one-time-code" className="form-input" id="account-auth-code" inputMode="numeric" maxLength={6} onChange={(event) => setCode(event.target.value.replace(/\D/g, '').slice(0, 6))} pattern="[0-9]{6}" required type="text" value={code} />
                </label>
              ) : null}
              <button className="primary-button" disabled={busy || !email || (codeRequested && code.length !== 6)} type="submit">
                {busy ? 'Procesando…' : codeRequested ? 'Validar código' : 'Solicitar código'}
              </button>
              {codeRequested ? <button className="secondary-button" disabled={busy} onClick={() => { setCodeRequested(false); setCode(''); setMessage('') }} type="button">Usar otro correo</button> : null}
            </form>
          )}
          {runtimeConfig.customerAuthMethodsMode === 'qa' ? (
            <button className="secondary-button auth-access-panel__google" disabled={busy} onClick={() => void handleGoogleSignIn()} type="button">Continuar con Google</button>
          ) : null}
            </>
          )}
        </div>
      )}
      {message ? <p aria-live="polite" className="auth-access-panel__message" role="status">{message}</p> : null}
    </section>
  )
}
