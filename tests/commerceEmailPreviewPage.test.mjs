import assert from 'node:assert/strict'
import { readFile } from 'node:fs/promises'
import test from 'node:test'

const app = await readFile(new URL('../src/App.tsx', import.meta.url), 'utf8')
const page = await readFile(new URL('../src/pages/CommerceEmailPreviews.tsx', import.meta.url), 'utf8')

test('transaction email preview route and page stay development-only and inert', () => {
  assert.match(app, /import\.meta\.env\.DEV\s*\?\s*\{\s*'#\/dev\/email-previews': 'emailPreviews'/)
  assert.match(app, /const CommerceEmailPreviews: ComponentType = import\.meta\.env\.DEV\s*\?\s*lazy\(\(\) => import\('\.\/pages\/CommerceEmailPreviews'\)\)\s*:\s*NotFoundPage/)
  assert.match(page, /sandbox=""/)
  assert.match(page, /son ficticios/)
  assert.match(page, /no envía ni guarda mensajes/)
  assert.doesNotMatch(page, /fetch\(|sendEmail|sendTransactional|brevo|stripe/i)
})
