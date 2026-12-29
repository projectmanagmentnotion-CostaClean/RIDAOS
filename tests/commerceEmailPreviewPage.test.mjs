import assert from 'node:assert/strict'
import { readFile } from 'node:fs/promises'
import test from 'node:test'

const app = await readFile(new URL('../src/App.tsx', import.meta.url), 'utf8')
const page = await readFile(new URL('../src/pages/CommerceEmailPreviews.tsx', import.meta.url), 'utf8')
const styles = await readFile(new URL('../src/pages/CommerceEmailPreviews.css', import.meta.url), 'utf8')
const privatePreviewTools = await import('../src/config/privatePreviewTools.mjs')

test('transaction email preview route is private to the protected branch alias and development', () => {
  assert.match(app, /commercePreviewToolsEnabled\s*\?\s*\{\s*'#\/dev\/email-previews': 'emailPreviews'/)
  assert.match(app, /const CommerceEmailPreviews: ComponentType = commercePreviewToolsEnabled\s*\?\s*lazy\(\(\) => import\('\.\/pages\/CommerceEmailPreviews'\)\)\s*:\s*NotFoundPage/)
  assert.equal(privatePreviewTools.canAccessCommercePreviewTools('ridaos-git-f-4b8126-projectmanagmentnotion-costacleans-projects.vercel.app'), true)
  assert.equal(privatePreviewTools.canAccessCommercePreviewTools('ridaos-git-f-4b8126-projectmanagmentnotion-costacleans-projects.vercel.app.', { development: false }), true)
  assert.equal(privatePreviewTools.canAccessCommercePreviewTools('ridaos.vercel.app'), false)
  assert.equal(privatePreviewTools.canAccessCommercePreviewTools('dti.ridaosprint.com'), false)
  assert.equal(privatePreviewTools.canAccessCommercePreviewTools('anything.vercel.app', { development: true }), true)
})

test('transaction email previews stay inert and fit mobile or desktop review widths', () => {
  assert.match(page, /sandbox=""/)
  assert.match(page, /Ancho de vista previa/)
  assert.match(page, /Móvil · 390 px/)
  assert.match(page, /Escritorio · 600 px/)
  assert.match(page, /commerce-email-preview-frame-wrap is-\$\{previewWidth\}/)
  assert.match(styles, /\.commerce-email-preview-frame-wrap\.is-mobile[\s\S]*?width:\s*390px;\s*max-width:\s*100%/)
  assert.match(styles, /\.commerce-email-preview-frame-wrap\.is-desktop[\s\S]*?width:\s*600px/)
  assert.match(page, /son ficticios/)
  assert.match(page, /no envía ni guarda mensajes/)
  assert.doesNotMatch(page, /fetch\(|sendEmail|sendTransactional|brevo|stripe/i)
})
