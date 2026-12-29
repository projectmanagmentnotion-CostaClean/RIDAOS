import assert from 'node:assert/strict'
import { readFile } from 'node:fs/promises'
import test from 'node:test'

const panel = await readFile(new URL('../src/features/account/components/AuthAccessPanel.tsx', import.meta.url), 'utf8')
const repository = await readFile(new URL('../src/infrastructure/supabase/auth.supabaseRepository.ts', import.meta.url), 'utf8')

test('account recovery UI opens password update only on the Supabase recovery event', () => {
  assert.match(panel, /event === 'PASSWORD_RECOVERY'/)
  assert.match(panel, /setFlow\('set-password'\)/)
  assert.match(panel, /flow === 'set-password'/)
  const recoveryButton = panel.indexOf('¿Olvidaste la contraseña?')
  const qaGate = panel.lastIndexOf("runtimeConfig.customerAuthMethodsMode === 'qa'", recoveryButton)
  assert.ok(recoveryButton > -1 && qaGate > -1 && qaGate < recoveryButton)
})

test('account recovery uses the official Auth APIs and the QA redirect guard', () => {
  assert.match(repository, /resetPasswordForEmail\(email, \{\s*redirectTo: getCustomerAuthRedirectUrl\(\)/)
  assert.match(repository, /auth\.updateUser\(\{ password: input\.password \}\)/)
  assert.match(repository, /buildCustomerAuthRedirectUrl/)
  assert.match(repository, /onAuthStateChange\(\(event, session\)/)
})
