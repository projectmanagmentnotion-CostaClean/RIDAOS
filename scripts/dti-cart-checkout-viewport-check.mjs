import assert from 'node:assert/strict'
import { spawn } from 'node:child_process'
import { mkdir, mkdtemp, readFile, rm, writeFile } from 'node:fs/promises'
import os from 'node:os'
import path from 'node:path'
import { createServer } from 'vite'

const root = process.cwd()
const qaHost = 'ridaos-git-f-2c0516-projectmanagmentnotion-costacleans-projects.vercel.app'
const origin = 'http://127.0.0.1:5173'
const chromePath = process.env.CHROME_PATH || String.raw`C:\Program Files\Google\Chrome\Application\chrome.exe`
const profile = await mkdtemp(path.join(os.tmpdir(), 'ridaos-dti-cart-checkout-'))
const screenshotRoot = await mkdtemp(path.join(os.tmpdir(), 'ridaos-dti-checkout-artifacts-'))
const fixturePath = path.join(profile, 'local-review-art.svg')
let dtiDecisionCalls = 0
let dtiFixtureOrderTokenSeen = false
const vite = await createServer({
  configFile: path.join(root, 'vite.config.ts'),
  server: { host: '0.0.0.0', port: 5173, strictPort: true },
  plugins: [{
    name: 'dti-qa-host-policy-fixture',
    enforce: 'pre',
    transform(code, id) {
      if (id.endsWith('/src/App.tsx')) return code.replace('useResolvedPublicationPolicy(window.location.hostname)', `useResolvedPublicationPolicy('${qaHost}')`)
      if (id.endsWith('/src/features/dtf/dtiCheckout.ts')) {
        return code.replace(
          /const env = import\.meta\.env as ImportMetaEnv[^\r\n]+/,
          `const env = { VITE_DTI_SUPABASE_URL: '${origin}/__dti_local_fixture', VITE_DTI_SUPABASE_ANON_KEY: 'fixture-only-key', VITE_DTI_STRIPE_PUBLISHABLE_KEY: '' }`,
        )
      }
      return null
    },
    configureServer(server) {
      server.middlewares.use('/__dti_local_fixture/functions/v1/dti-adaptation-quotes', (request, response, next) => {
        if (request.method !== 'POST') return next()
        dtiDecisionCalls += 1
        dtiFixtureOrderTokenSeen ||= request.headers['x-dti-order-token'] === 'local-synthetic-order-token-for-fixture'
        response.statusCode = 200
        response.setHeader('Content-Type', 'application/json; charset=utf-8')
        response.setHeader('Cache-Control', 'no-store')
        response.end(JSON.stringify({ quoteId: 'local-synthetic-quote-fixture', decision: 'approved', approvedBeforePayment: true }))
      })
    },
  }],
})
await vite.listen()
const chrome = spawn(chromePath, [
  '--headless=new', '--disable-gpu', '--no-first-run', '--no-default-browser-check',
  '--remote-debugging-port=0', `--user-data-dir=${profile}`, '--window-size=390,844',
  `${origin}/#/producto/dti-por-metro`,
], { stdio: 'ignore', windowsHide: true })
let socket

try {
  const health = await fetch('http://127.0.0.1:5173', { signal: AbortSignal.timeout(3000) }).catch(() => null)
  assert.ok(health?.ok, `Inicia Vite antes: ${origin}`)
  const portPath = path.join(profile, 'DevToolsActivePort')
  let port
  for (let index = 0; index < 100; index += 1) {
    try { port = Number((await readFile(portPath, 'utf8')).split(/\s+/)[0]); break }
    catch { await new Promise((resolve) => setTimeout(resolve, 100)) }
  }
  assert.ok(port, 'Chrome no abrió DevTools')
  let targets
  for (let index = 0; index < 50; index += 1) {
    try { targets = await (await fetch(`http://127.0.0.1:${port}/json`)).json(); break }
    catch { await new Promise((resolve) => setTimeout(resolve, 100)) }
  }
  const target = targets?.find((entry) => entry.type === 'page')
  assert.ok(target?.webSocketDebuggerUrl, 'No se encontró la pestaña de QA local')
  socket = new WebSocket(target.webSocketDebuggerUrl)
  await new Promise((resolve, reject) => {
    socket.addEventListener('open', resolve, { once: true })
    socket.addEventListener('error', reject, { once: true })
  })
  let nextId = 0
  const pending = new Map()
  socket.addEventListener('message', ({ data }) => {
    const message = JSON.parse(data)
    const request = pending.get(message.id)
    if (!request) return
    pending.delete(message.id)
    if (message.error) request.reject(new Error(message.error.message))
    else request.resolve(message.result)
  })
  const send = (method, params = {}) => new Promise((resolve, reject) => {
    const id = ++nextId
    pending.set(id, { resolve, reject })
    socket.send(JSON.stringify({ id, method, params }))
  })
  const evaluate = async (expression, awaitPromise = false) => {
    const result = await send('Runtime.evaluate', { expression, awaitPromise, returnByValue: true })
    if (result.exceptionDetails) throw new Error(result.exceptionDetails.text || 'Error en QA de navegador')
    return result.result.value
  }
  await send('Page.enable')
  await send('Runtime.enable')
  await send('Network.enable')
  await send('Network.setBlockedURLs', { urls: ['*supabase.co/*', '*stripe.com/*'] })
  const waitFor = async (expression, timeout = 12000) => {
    const deadline = Date.now() + timeout
    while (Date.now() < deadline) {
      if (await evaluate(expression)) return
      await new Promise((resolve) => setTimeout(resolve, 100))
    }
    assert.fail(`Timeout esperando: ${expression}; URL=${await evaluate('location.href')}; título=${await evaluate('document.title')}; body=${(await evaluate('document.body?.innerText ?? ""')).slice(0, 350)}`)
  }
  const dismissToasts = async () => {
    await evaluate(`document.querySelectorAll('.live-toast__dismiss').forEach((button) => button.click())`)
    await new Promise((resolve) => setTimeout(resolve, 250))
  }
  await waitFor(`Boolean(document.querySelector('#dti-meters'))`)
  await evaluate(`document.querySelector('#dti-meters').value = '1'; document.querySelector('#dti-meters').dispatchEvent(new Event('input', { bubbles: true })); document.querySelector('#dti-meters').dispatchEvent(new Event('change', { bubbles: true }))`)
  await evaluate(`document.querySelector('.dti-adaptation-toggle input').click()`)
  await waitFor(`Boolean(document.querySelector('.dti-adaptation-request-info'))`)
  const adaptationRequestViewports = []
  for (const width of [375, 390, 393, 430]) {
    await send('Emulation.setDeviceMetricsOverride', { width, height: 844, deviceScaleFactor: 1, mobile: true })
    const metrics = await evaluate(`(() => { const card = document.querySelector('.dti-adaptation-request-info'); const toggle = document.querySelector('.dti-adaptation-toggle'); return { viewport: innerWidth, documentWidth: document.documentElement.scrollWidth, cardWidth: card?.getBoundingClientRect().width, toggleHeight: toggle?.getBoundingClientRect().height, text: card?.innerText ?? '' } })()`)
    assert.equal(metrics.viewport, width)
    assert.ok(metrics.documentWidth <= width, `La solicitud de adaptación desborda en ${width}px`)
    assert.ok(metrics.toggleHeight >= 48, `El selector de adaptación no alcanza el área táctil en ${width}px`)
    assert.match(metrics.text, /Descripción del ajuste/)
    assert.match(metrics.text, /archivo principal que ya has subido/)
    assert.match(metrics.text, /Autorizo a Ridaos Print/)
    adaptationRequestViewports.push({ width, documentWidth: metrics.documentWidth, toggleHeight: metrics.toggleHeight })
  }
  await send('Emulation.setDeviceMetricsOverride', { width: 390, height: 844, deviceScaleFactor: 1, mobile: true })
  await evaluate(`(() => { const input = document.querySelector('#dti-adaptation-brief'); const setter = Object.getOwnPropertyDescriptor(HTMLTextAreaElement.prototype, 'value').set; setter.call(input, 'Preparar el arte y limpiar el fondo.'); input.dispatchEvent(new Event('input', { bubbles: true })); document.querySelector('.dti-adaptation-consent input').click() })()`)
  await waitFor(`document.querySelector('.dti-adaptation-consent input')?.checked === true`)
  await evaluate(`(() => { const input = document.querySelector('#dti-adaptation-brief'); const setter = Object.getOwnPropertyDescriptor(HTMLTextAreaElement.prototype, 'value').set; setter.call(input, 'Preparar el arte, limpiar el fondo y separar elementos.'); input.dispatchEvent(new Event('input', { bubbles: true })) })()`)
  await waitFor(`document.querySelector('.dti-adaptation-consent input')?.checked === false`)
  await evaluate(`document.querySelector('.dti-adaptation-consent input').click()`)
  await writeFile(fixturePath, '<svg xmlns="http://www.w3.org/2000/svg" width="100" height="100"><rect width="100" height="100" fill="#d9ff00"/></svg>')
  await send('DOM.enable')
  let documentTree = await send('DOM.getDocument', { depth: -1 })
  let fileNode = await send('DOM.querySelector', { nodeId: documentTree.root.nodeId, selector: '#artwork-upload-dtf_meter' })
  assert.ok(fileNode.nodeId, 'Se muestra el selector de archivo DTI')
  await send('DOM.setFileInputFiles', { files: [fixturePath], nodeId: fileNode.nodeId })
  await waitFor(`Boolean(document.querySelector('.dti-upload-guidance__state')?.innerText.includes('Revisión profesional pendiente'))`)
  await evaluate(`[...document.querySelectorAll('button')].find((button) => button.textContent.includes('Solicitar ayuda de diseno Ridaos'))?.click()`)
  await waitFor(`Boolean(document.body.innerText.includes('Ayuda de diseno solicitada'))`)
  await evaluate(`[...document.querySelectorAll('button')].find((button) => button.textContent.includes('Añadir al carrito'))?.click()`)
  await waitFor(`Boolean(document.querySelector('.dti-order-card__submit')?.textContent.includes('Ver carrito'))`)
  await dismissToasts()
  await send('Page.navigate', { url: `${origin}/#/carrito` })
  await waitFor(`Boolean(document.querySelector('.dti-cart-page .dti-cart-item'))`)
  await evaluate(`[...document.querySelectorAll('.dti-cart-summary .shipping-option')].find((button) => button.innerText.includes('Envio peninsula'))?.click()`)
  await waitFor(`Boolean(document.querySelector('.dti-commerce-mobile-bar')?.innerText.includes('20,00'))`)
  const viewportResults = []
  for (const width of [375, 390, 393, 430]) {
    await send('Emulation.setDeviceMetricsOverride', { width, height: 844, deviceScaleFactor: 1, mobile: true })
    const metrics = await evaluate(`(() => {
      const page = document.querySelector('.dti-cart-page');
      const bar = document.querySelector('.dti-commerce-mobile-bar');
      const action = bar?.querySelector('a');
      const text = page?.innerText ?? '';
      return { viewport: innerWidth, documentWidth: document.documentElement.scrollWidth, pageWidth: page?.scrollWidth, stickyBar: getComputedStyle(bar).display, actionHeight: action?.getBoundingClientRect().height, text, reduced: getComputedStyle(page.querySelector('.dti-cart-item')).transitionDuration };
    })()`)
    assert.equal(metrics.viewport, width)
    assert.ok(metrics.documentWidth <= width, `Carrito desborda en ${width}px (${metrics.documentWidth}px)`)
    assert.equal(metrics.stickyBar, 'grid', `El CTA táctil móvil no aparece en ${width}px`)
    assert.ok(metrics.actionHeight >= 48, `El CTA no alcanza 48px en ${width}px`)
    assert.match(metrics.text, /1 m/)
    assert.match(metrics.text, /15,00\s*€/)
    assert.match(metrics.text, /20,00\s*€/)
    assert.match(metrics.text, /55 cm/)
    viewportResults.push({ width, documentWidth: metrics.documentWidth, actionHeight: metrics.actionHeight })
  }
  await send('Emulation.setDeviceMetricsOverride', { width: 390, height: 844, deviceScaleFactor: 1, mobile: true })
  await send('Emulation.setEmulatedMedia', { features: [{ name: 'prefers-reduced-motion', value: 'reduce' }] })
  const motionDuration = await evaluate(`parseFloat(getComputedStyle(document.querySelector('.dti-cart-item')).transitionDuration)`)
  assert.ok(motionDuration <= 0.0001, `Movimiento reducido no aplicado: ${motionDuration}`)
  const safeAreaRule = await evaluate(`Array.from(document.styleSheets).flatMap((sheet) => { try { return Array.from(sheet.cssRules).map((rule) => rule.cssText) } catch { return [] } }).join(' ')`)
  assert.match(safeAreaRule, /safe-area-inset-bottom/, 'La barra móvil debe respetar el área segura inferior de iOS')
  await send('Emulation.setEmulatedMedia', { features: [] })
  await send('Emulation.setDeviceMetricsOverride', { width: 390, height: 844, deviceScaleFactor: 1, mobile: true })
  await evaluate(`document.querySelector('.dti-cart-item').scrollIntoView({ behavior: 'instant', block: 'start' })`)
  await new Promise((resolve) => setTimeout(resolve, 300))
  await mkdir(screenshotRoot, { recursive: true })
  const cartShot = await send('Page.captureScreenshot', { format: 'png', fromSurface: true })
  await writeFile(path.join(screenshotRoot, 'dti-cart-390.png'), Buffer.from(cartShot.data, 'base64'))
  const desktopResults = []
  for (const width of [768, 1024, 1440]) {
    await send('Emulation.setDeviceMetricsOverride', { width, height: 900, deviceScaleFactor: 1, mobile: false })
    const metrics = await evaluate(`({ viewport: innerWidth, width: document.documentElement.scrollWidth, barDisplay: getComputedStyle(document.querySelector('.dti-commerce-mobile-bar')).display })`)
    assert.ok(metrics.width <= width, `Carrito desborda en escritorio a ${width}px`)
    assert.equal(metrics.barDisplay, 'none', `El sticky mobile no debe quedar en escritorio (${width}px)`)
    desktopResults.push({ width, documentWidth: metrics.width })
  }
  await send('Emulation.setDeviceMetricsOverride', { width: 390, height: 844, deviceScaleFactor: 1, mobile: true })
  await send('Page.navigate', { url: `${origin}/#/checkout` })
  await waitFor(`Boolean(document.querySelector('.dti-checkout-page .dti-checkout-summary-strip'))`)
  await evaluate(`[...document.querySelectorAll('button')].find((button) => button.textContent.includes('Continuar a entrega'))?.click()`)
  await waitFor(`Boolean(document.querySelector('#checkout-email'))`)
  assert.equal(await evaluate(`document.querySelector('[aria-current="step"] .checkout-step__label')?.innerText`), 'Entrega', 'El paso actual se comunica de forma accesible')
  const fields = await evaluate(`Array.from(document.querySelectorAll('.dti-checkout-page input')).map((input) => ({ id: input.id, mode: input.inputMode, autocomplete: input.autocomplete, height: input.getBoundingClientRect().height }))`)
  for (const id of ['checkout-email', 'checkout-phone', 'dti-postal']) assert.ok(fields.find((field) => field.id === id), `Campo accesible ausente: ${id}`)
  assert.equal(fields.find((field) => field.id === 'checkout-email').mode, 'email')
  assert.equal(fields.find((field) => field.id === 'checkout-phone').mode, 'tel')
  assert.equal(fields.find((field) => field.id === 'dti-postal').mode, 'numeric')
  assert.ok(fields.every((field) => field.height >= 48), 'Los campos de checkout deben tener altura táctil suficiente')
  await evaluate(`[...document.querySelectorAll('button')].find((button) => button.textContent.includes('Continuar a confirmacion'))?.click()`)
  await waitFor(`Boolean(document.querySelector('#checkout-name[aria-invalid="true"]'))`)
  await dismissToasts()
  await evaluate(`document.querySelector('#checkout-name').scrollIntoView({ behavior: 'instant', block: 'center' })`)
  await new Promise((resolve) => setTimeout(resolve, 300))
  const checkout = await evaluate(`(() => { const email = document.querySelector('#checkout-email'); return { width: document.documentElement.scrollWidth, viewport: innerWidth, emailInvalid: email?.getAttribute('aria-invalid'), emailErrorConnected: Boolean(email?.getAttribute('aria-describedby') && document.getElementById(email.getAttribute('aria-describedby'))), facts: document.querySelector('.dti-checkout-facts')?.innerText, paymentsMounted: Boolean(document.querySelector('.dti-stripe-payment')) } })()`)
  assert.ok(checkout.width <= checkout.viewport, `Checkout desborda el viewport: ${checkout.width}px`)
  assert.equal(checkout.emailInvalid, 'true')
  assert.equal(checkout.emailErrorConnected, true)
  assert.match(checkout.facts, /validación técnica/i)
  assert.match(checkout.facts, /revisión profesional/i)
  assert.equal(checkout.paymentsMounted, false, 'Payment Element no debe montarse sin un pedido/intent QA')
  assert.equal(await evaluate(`Boolean(document.querySelector('.dti-checkout-page') && document.querySelector('.dti-checkout-summary-strip'))`), true)
  const checkoutShot = await send('Page.captureScreenshot', { format: 'png', fromSurface: true })
  await writeFile(path.join(screenshotRoot, 'dti-checkout-error-390.png'), Buffer.from(checkoutShot.data, 'base64'))

  await send('Page.navigate', { url: `${origin}/tests/fixtures/dti-adaptation-quote-responsive.html` })
  await waitFor(`Boolean(document.querySelector('.dti-adaptation-quote'))`)
  const quoteStates = []
  for (const state of ['awaiting_customer_approval', 'approved', 'rejected', 'pending-valuation', 'not-requested']) {
    await send('Page.navigate', { url: `${origin}/tests/fixtures/dti-adaptation-quote-responsive.html?state=${state}` })
    await waitFor(`document.querySelector('.dti-adaptation-quote') !== null || new URLSearchParams(location.search).get('state') === 'not-requested'`)
    if (state === 'not-requested') {
      assert.equal(await evaluate(`Boolean(document.querySelector('.dti-adaptation-quote'))`), false, 'No se muestra una cotización si no se pidió adaptación')
      continue
    }
    const metrics = await evaluate(`(() => { const card = document.querySelector('.dti-adaptation-quote'); const buttons = [...(card?.querySelectorAll('button') ?? [])]; return { width: document.documentElement.scrollWidth, viewport: innerWidth, text: card?.innerText ?? '', actions: buttons.map((button) => ({ text: button.innerText, height: button.getBoundingClientRect().height, disabled: button.disabled })) } })()`)
    assert.ok(metrics.width <= metrics.viewport, `Tarjeta de presupuesto desborda en ${metrics.viewport}px (${metrics.width}px)`)
    if (state === 'awaiting_customer_approval') {
      assert.match(metrics.text, /Pendiente de aprobación del cliente/)
      assert.match(metrics.text, /70,00\s*€/)
      assert.match(metrics.text, /14,70\s*€/)
      assert.match(metrics.text, /84,70\s*€/)
      assert.equal(metrics.actions.length, 2, 'Solo la cotización pendiente ofrece aprobar/rechazar')
      assert.ok(metrics.actions.every((button) => button.height >= 48), 'Acciones de presupuesto con área táctil de 48px')
      const quoteWidths = []
      for (const width of [375, 390, 393, 430]) {
        await send('Emulation.setDeviceMetricsOverride', { width, height: 844, deviceScaleFactor: 1, mobile: true })
        const layout = await evaluate(`({ viewport: innerWidth, documentWidth: document.documentElement.scrollWidth, actionHeight: document.querySelector('.dti-adaptation-quote__actions button')?.getBoundingClientRect().height })`)
        assert.equal(layout.viewport, width)
        assert.ok(layout.documentWidth <= width, `Presupuesto desborda en ${width}px`)
        assert.ok(layout.actionHeight >= 48, `Acción de presupuesto demasiado pequeña en ${width}px`)
        quoteWidths.push({ width, documentWidth: layout.documentWidth, actionHeight: layout.actionHeight })
      }
      quoteStates.push({ state, widths: quoteWidths, actionCount: metrics.actions.length })
      await send('Emulation.setDeviceMetricsOverride', { width: 390, height: 844, deviceScaleFactor: 1, mobile: true })
      await evaluate(`(() => { const button = [...document.querySelectorAll('.dti-adaptation-quote__actions button')].find((item) => item.textContent.includes('Aprobar')); button.click(); button.click(); return true })()`)
      await waitFor(`Boolean(document.querySelector('.dti-adaptation-quote__feedback')?.innerText.includes('Presupuesto aprobado'))`)
      assert.equal(dtiDecisionCalls, 1, 'El doble clic no duplica la decisión')
      assert.equal(dtiFixtureOrderTokenSeen, true, 'La petición conserva el token de invitado del pedido')
    } else if (state === 'approved') {
      assert.match(metrics.text, /Aprobado/)
      assert.match(metrics.text, /El presupuesto está aprobado/)
      assert.equal(metrics.actions.length, 0)
    } else if (state === 'rejected') {
      assert.match(metrics.text, /Rechazado/)
      assert.match(metrics.text, /No se iniciará un pago/)
      assert.equal(metrics.actions.length, 0)
    } else {
      assert.match(metrics.text, /Pendiente de valoración/)
      assert.equal(metrics.actions.length, 0)
    }
    if (state !== 'awaiting_customer_approval') quoteStates.push({ state, width: metrics.width, actionCount: metrics.actions.length })
  }
  console.log(JSON.stringify({ status: 'PASS', isolatedBrowser: true, supabaseAndStripeRequestsBlocked: true, adaptationApiLocalFixtureOnly: true, ordersCreated: false, paymentsCreated: false, cartViewports: viewportResults, adaptationRequestViewports, desktopViewports: desktopResults, checkout: { viewport: 390, documentWidth: checkout.width, contactErrorAccessible: checkout.emailErrorConnected, paymentElementNotMounted: !checkout.paymentsMounted }, quoteStates, quoteDecisionRequests: dtiDecisionCalls, guestOrderTokenForwarded: dtiFixtureOrderTokenSeen, reducedMotion: 'PASS', screenshots: 'ephemeral temp directory; tracked evidence preserved' }, null, 2))
} finally {
  if (socket?.readyState === WebSocket.OPEN) socket.close()
  chrome.kill()
  await new Promise((resolve) => setTimeout(resolve, 150))
  const tempRoot = path.resolve(os.tmpdir())
  if (path.resolve(profile).startsWith(`${tempRoot}${path.sep}`)) await rm(profile, { recursive: true, force: true })
  if (path.resolve(screenshotRoot).startsWith(`${tempRoot}${path.sep}`)) await rm(screenshotRoot, { recursive: true, force: true })
  await vite.close()
}
