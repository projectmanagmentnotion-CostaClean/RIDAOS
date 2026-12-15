import assert from 'node:assert/strict'
import { spawn } from 'node:child_process'
import { createServer } from 'node:http'
import { createReadStream } from 'node:fs'
import { mkdir, mkdtemp, readFile, rm, stat, writeFile } from 'node:fs/promises'
import os from 'node:os'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

const root = process.cwd()
const distRoot = path.resolve(root, 'dist')
const chromePath = process.env.CHROME_PATH || String.raw`C:\Program Files\Google\Chrome\Application\chrome.exe`
const widths = [320, 375, 390, 768, 1024, 1440, 1920]
const height = 900
const phase11 = process.argv.includes('--phase-11')
const phase10 = phase11 || process.argv.includes('--phase-10')
const allRoutes = [
  { id: 'home', label: 'Home', hash: '#/', expectedHeading: 'Ideas que toman forma.\nMarcas que se hacen ver.' },
  { id: 'catalog', label: 'Catalog', hash: '#/catalogo', expectedHeading: 'DTI\nPARAPRODUCIR\nROTULACION\nPARAHACERSEVER' },
  { id: 'dti', label: 'DTI Innuro', hash: '#/producto/dti-por-metro', expectedHeading: 'RIDAOS\nPRINT' },
  { id: 'stickers', label: 'Pegatinas', hash: '#/producto/pegatinas-personalizadas', expectedHeading: 'PEGATINAS QUE PARECEN PARTE DE TU MARCA, NO UN ANADIDO.' },
  { id: 'textile', label: 'Textil', hash: '#/producto/textil-personalizado', expectedHeading: 'TEXTIL QUE ENTRA EN EL PEDIDO CON LA MISMA CLARIDAD CON LA QUE SALE A LA CALLE.' },
  { id: 'vans', label: 'Rotulación de vehículos', hash: '#/producto/rotulacion-furgonetas', expectedHeading: 'CONVIERTE CADA TRAYECTO EN PRESENCIA DE MARCA.' },
  { id: 'wrapping', label: 'Wrapping', hash: '#/servicios/wrapping', expectedHeading: 'Un acabado nuevo para tu vehículo.' },
  { id: 'ppf', label: 'PPF', hash: '#/servicios/ppf', expectedHeading: 'Protección PPF, definida para tu proyecto.' },
  { id: 'commercial-lettering', label: 'Rotulación comercial', hash: '#/servicios/rotulacion-comercial', expectedHeading: 'Tu espacio también habla de tu marca.' },
  { id: 'neon', label: 'Rótulos luminosos', hash: '#/servicios/neones', expectedHeading: 'CARTELDECORATIVONEON' },
  { id: 'banners', label: 'Lonas y cartelería', hash: '#/servicios/lonas-carteleria', expectedHeading: 'Un mensaje claro, en el formato que necesita.' },
  { id: 'storefronts', label: 'Escaparates', hash: '#/servicios/escaparates', expectedHeading: 'Haz sitio a una nueva idea en tu escaparate.' },
  { id: 'graphic-design', label: 'Diseño gráfico', hash: '#/servicios/diseno-grafico', expectedHeading: 'Demos forma a la idea antes de producirla.' },
  { id: 'file-guide', label: 'Guía de archivos', hash: '#/guia', expectedHeading: 'ARTELISTOPARAFABRICARSINFRICCIONINNECESARIA.' },
  { id: 'quote', label: 'Solicitud de presupuesto', hash: '#/presupuesto', expectedHeading: 'PREPARAUNBORRADORDEPROYECTO.' },
  { id: 'cart', label: 'Carrito', hash: '#/carrito', expectedHeading: 'Carrito premium listo para confirmar.' },
  { id: 'checkout', label: 'Checkout', hash: '#/checkout', expectedHeading: 'Revision final del pedido en un solo paso.' },
  { id: 'order-demo', label: 'Confirmación y seguimiento (demo)', hash: '#/mi-cuenta/pedidos/demo', expectedHeading: 'Vista completa del pedido y su estado actual.' },
  { id: 'account', label: 'Mi cuenta (demo)', hash: '#/mi-cuenta', expectedHeading: 'TUAREACLIENTEENUNSOLOLUGAR.' },
  { id: 'orders', label: 'Pedidos y seguimiento (demo)', hash: '#/mi-cuenta/pedidos', expectedHeading: 'Seguimiento del trabajo en curso y del historico reciente.' },
  { id: 'contact', label: 'Contacto y recogida', hash: '#/contacto', expectedHeading: 'Información confirmada para continuar tu pedido.' },
  { id: 'help', label: 'Ayuda y FAQ', hash: '#/ayuda', expectedHeading: 'Respuestas claras antes de preparar tu pedido.' },
  ...(phase10 ? [
    { id: 'portfolio', label: 'Portfolio', hash: '#/portafolio' },
    { id: 'legal', label: 'Legal', hash: '#/legal' },
    { id: 'files', label: 'Historial de archivos', hash: '#/mi-cuenta/archivos' },
    { id: 'category-dti', label: 'Categoría DTI', hash: '#/catalogo/dti' },
    { id: 'category-textile', label: 'Categoría textil', hash: '#/catalogo/textil' },
    { id: 'category-stickers', label: 'Categoría pegatinas', hash: '#/catalogo/pegatinas' },
    { id: 'category-cards', label: 'Categoría tarjetas', hash: '#/catalogo/tarjetas' },
    { id: 'category-flyers', label: 'Categoría flyers', hash: '#/catalogo/flyers' },
    { id: 'category-vinyl', label: 'Categoría vinilo', hash: '#/catalogo/vinilo-impreso' },
    { id: 'category-vehicles', label: 'Categoría rotulación', hash: '#/catalogo/rotulacion' },
    { id: 'product-cards', label: 'Tarjetas', hash: '#/producto/tarjetas-visita' },
    { id: 'product-flyers', label: 'Flyers', hash: '#/producto/flyers-personalizados' },
    { id: 'product-vinyl', label: 'Vinilo', hash: '#/producto/vinilo-impreso' },
    { id: 'signage', label: 'Cartelería', hash: '#/servicios/carteleria' },
    { id: 'admin', label: 'Operaciones internas', hash: '#/admin' },
    { id: 'admin-content', label: 'Contenido interno', hash: '#/admin/content' },
    { id: 'admin-service', label: 'Atención interna', hash: '#/admin/service' },
    { id: 'admin-accounts', label: 'Cuentas internas', hash: '#/admin/accounts' },
    { id: 'admin-reporting', label: 'Informes internos', hash: '#/admin/reporting' },
    { id: 'admin-orders', label: 'Pedidos internos', hash: '#/admin/orders' },
    { id: 'admin-order-detail', label: 'Detalle interno', hash: '#/admin/orders/demo' },
    { id: 'admin-uploads', label: 'Archivos internos', hash: '#/admin/uploads' },
    { id: 'admin-customers', label: 'Clientes internos', hash: '#/admin/customers' },
    { id: 'admin-production', label: 'Producción interna', hash: '#/admin/production' },
  ] : []),
]
const shardArg = process.argv.find(arg => arg.startsWith('--phase-10-shard='))
const shardIndex = shardArg ? Number(shardArg.split('=')[1]) : null
const shardSize = 5
if (shardIndex !== null && (!Number.isInteger(shardIndex) || shardIndex < 0 || shardIndex * shardSize >= allRoutes.length)) throw new Error('Índice de lote inválido')
const routeFilter = process.argv.find(arg => arg.startsWith('--route-filter='))?.split('=')[1].split(',')
if (routeFilter?.some(id => !allRoutes.some(route => route.id === id))) throw new Error('Ruta de QA desconocida')
const selectedRoutes = routeFilter ? allRoutes.filter(route => routeFilter.includes(route.id)) : allRoutes
const routes = shardIndex === null ? selectedRoutes : selectedRoutes.slice(shardIndex * shardSize, (shardIndex + 1) * shardSize)

const now = new Date()
const timestamp = now.toISOString().replaceAll(':', '-').replaceAll('.', '-')
const navigationLoopOnly = process.argv.includes('--navigation-loop-only')
const skipLinkOnly = process.argv.includes('--skip-link-only')
const narrowReflowOnly = process.argv.includes('--narrow-reflow-only')
const artifactsRoot = path.join(root, 'qa-artifacts')
const artifactDir = path.join(artifactsRoot, `${phase11 ? 'phase-11' : phase10 ? 'phase-10' : 'phase-07a'}-${timestamp}`)
const profileRoot = await mkdtemp(path.join(os.tmpdir(), 'ridaos-phase-07a-chrome-'))
const mimeTypes = new Map([
  ['.html', 'text/html; charset=utf-8'], ['.js', 'text/javascript; charset=utf-8'], ['.mjs', 'text/javascript; charset=utf-8'],
  ['.css', 'text/css; charset=utf-8'], ['.json', 'application/json; charset=utf-8'], ['.svg', 'image/svg+xml'],
  ['.png', 'image/png'], ['.jpg', 'image/jpeg'], ['.jpeg', 'image/jpeg'], ['.webp', 'image/webp'], ['.avif', 'image/avif'],
  ['.woff2', 'font/woff2'], ['.woff', 'font/woff'], ['.ttf', 'font/ttf'], ['.ico', 'image/x-icon'], ['.txt', 'text/plain; charset=utf-8'],
])

assert.ok((await stat(path.join(distRoot, 'index.html'))).isFile(), `No existe ${path.join(distRoot, 'index.html')}; primero compila el build local.`)
await mkdir(artifactsRoot, { recursive: true })
await mkdir(artifactDir, { recursive: false })

const server = createServer(async (request, response) => {
  if (!['GET', 'HEAD'].includes(request.method ?? '')) {
    response.writeHead(405, { Allow: 'GET, HEAD' }).end()
    return
  }

  let pathname
  try {
    pathname = decodeURIComponent(new URL(request.url ?? '/', 'http://127.0.0.1').pathname)
  } catch {
    response.writeHead(400).end()
    return
  }

  const requested = path.resolve(distRoot, `.${pathname}`)
  if (requested !== distRoot && !requested.startsWith(`${distRoot}${path.sep}`)) {
    response.writeHead(403).end()
    return
  }

  let filePath = requested
  try {
    if (!(await stat(filePath)).isFile()) filePath = path.join(distRoot, 'index.html')
  } catch {
    filePath = path.join(distRoot, 'index.html')
  }

  try {
    const fileInfo = await stat(filePath)
    response.writeHead(200, {
      'Content-Type': mimeTypes.get(path.extname(filePath).toLowerCase()) ?? 'application/octet-stream',
      'Content-Length': fileInfo.size,
      'Cache-Control': 'no-store',
      'X-Content-Type-Options': 'nosniff',
    })
    if (request.method === 'HEAD') response.end()
    else createReadStream(filePath).pipe(response)
  } catch {
    response.writeHead(500).end()
  }
})

let chrome
let socket
let origin
let activeCapture
let requestId = 0
const pendingCommands = new Map()

function safeLocalUrl(rawUrl) {
  try {
    const parsed = new URL(rawUrl)
    return parsed.origin === origin ? `${parsed.pathname}${parsed.hash}` : `${parsed.protocol}//${parsed.hostname}`
  } catch {
    return '[unparseable URL]'
  }
}

function classifyResource(resourceType, mimeType = '') {
  const type = String(resourceType ?? '').toLowerCase()
  const mime = String(mimeType ?? '').toLowerCase()
  if (type === 'document') return 'document'
  if (type === 'script' || mime.includes('javascript')) return 'javascript'
  if (type === 'stylesheet' || mime.includes('text/css')) return 'stylesheet'
  if (type === 'image' || mime.startsWith('image/')) return 'image'
  if (type === 'font' || mime.includes('font') || mime.includes('woff')) return 'font'
  if (type === 'xhr' || type === 'fetch') return 'xhr-fetch'
  return 'other'
}

function ensureCapture() {
  activeCapture ??= {
    localRequests: new Map(),
    inFlightLocal: new Set(),
    failures: [],
    httpErrors: [],
    consoleErrors: [],
    exceptions: [],
    externalBlockedCount: 0,
    externalBlockedHosts: {},
    externalApiRequestCount: 0,
    resourceBytes: {},
    resourceCounts: {},
  }
  return activeCapture
}

function onCdpMessage(event) {
  let message
  try {
    message = JSON.parse(event.data)
  } catch {
    return
  }

  if (message.id) {
    const pending = pendingCommands.get(message.id)
    if (!pending) return
    pendingCommands.delete(message.id)
    if (message.error) pending.reject(new Error(message.error.message))
    else pending.resolve(message.result ?? {})
    return
  }

  const params = message.params ?? {}
  const capture = ensureCapture()
  if (message.method === 'Fetch.requestPaused') {
    const requestUrl = params.request?.url ?? ''
    if (origin && requestUrl.startsWith(`${origin}/`)) {
      void send('Fetch.continueRequest', { requestId: params.requestId }).catch(() => {})
    } else {
      capture.externalBlockedCount += 1
      if (String(params.request?.method ?? '').toUpperCase() !== 'GET' || ['XHR', 'Fetch', 'EventSource', 'WebSocket'].includes(params.resourceType)) {
        capture.externalApiRequestCount += 1
      }
      try {
        const host = new URL(requestUrl).hostname
        capture.externalBlockedHosts[host] = (capture.externalBlockedHosts[host] ?? 0) + 1
      } catch {
        capture.externalBlockedHosts.unknown = (capture.externalBlockedHosts.unknown ?? 0) + 1
      }
      void send('Fetch.failRequest', { requestId: params.requestId, errorReason: 'BlockedByClient' }).catch(() => {})
    }
    return
  }

  if (message.method === 'Network.requestWillBeSent') {
    const url = params.request?.url ?? ''
    if (!origin || !url.startsWith(`${origin}/`)) return
    const entry = {
      url: safeLocalUrl(url),
      resourceType: params.type ?? 'Other',
      mimeType: '',
      status: null,
      encodedBytes: 0,
    }
    capture.localRequests.set(params.requestId, entry)
    capture.inFlightLocal.add(params.requestId)
    return
  }

  if (message.method === 'Network.responseReceived') {
    const entry = capture.localRequests.get(params.requestId)
    if (!entry) return
    entry.status = params.response?.status ?? null
    entry.mimeType = params.response?.mimeType ?? ''
    entry.resourceType = params.type ?? entry.resourceType
    if (entry.status >= 400) capture.httpErrors.push({ url: entry.url, status: entry.status, type: entry.resourceType })
    return
  }

  if (message.method === 'Network.loadingFinished') {
    const entry = capture.localRequests.get(params.requestId)
    if (!entry) return
    entry.encodedBytes = Math.max(0, Math.round(params.encodedDataLength ?? 0))
    const category = classifyResource(entry.resourceType, entry.mimeType)
    capture.resourceBytes[category] = (capture.resourceBytes[category] ?? 0) + entry.encodedBytes
    capture.resourceCounts[category] = (capture.resourceCounts[category] ?? 0) + 1
    capture.inFlightLocal.delete(params.requestId)
    return
  }

  if (message.method === 'Network.loadingFailed') {
    const entry = capture.localRequests.get(params.requestId)
    if (!entry) return
    capture.inFlightLocal.delete(params.requestId)
    capture.failures.push({ url: entry.url, type: entry.resourceType, error: String(params.errorText ?? 'failed').slice(0, 160) })
    return
  }

  if (message.method === 'Runtime.exceptionThrown') {
    const details = params.exceptionDetails ?? {}
    capture.exceptions.push({
      text: String(details.text ?? details.exception?.description ?? 'JavaScript exception').slice(0, 240),
      url: safeLocalUrl(details.url ?? ''),
      line: details.lineNumber == null ? null : details.lineNumber + 1,
    })
    return
  }

  if (message.method === 'Log.entryAdded') {
    const entry = params.entry ?? {}
    if (entry.level === 'error') {
      capture.consoleErrors.push({
        text: String(entry.text ?? 'Console error').slice(0, 240),
        url: safeLocalUrl(entry.url ?? ''),
        line: entry.lineNumber ?? null,
      })
    }
  }
}

function send(method, params = {}) {
  assert.ok(socket?.readyState === WebSocket.OPEN, `CDP no está conectado al enviar ${method}`)
  return new Promise((resolve, reject) => {
    const id = ++requestId
    pendingCommands.set(id, { resolve, reject })
    socket.send(JSON.stringify({ id, method, params }))
    setTimeout(() => {
      const pending = pendingCommands.get(id)
      if (!pending) return
      pendingCommands.delete(id)
      pending.reject(new Error(`Timeout CDP: ${method}`))
    }, 30_000).unref?.()
  })
}

async function evaluate(expression, awaitPromise = false) {
  const response = await send('Runtime.evaluate', {
    expression,
    awaitPromise,
    returnByValue: true,
    userGesture: false,
  })
  if (response.exceptionDetails) throw new Error(response.exceptionDetails.text || 'Runtime.evaluate falló')
  return response.result?.value
}

async function waitForPageRoute(route, timeoutMs = 18_000) {
  const deadline = Date.now() + timeoutMs
  let previousHeading = ''
  let stableHeadingReads = 0
  let lastSnapshot = null

  while (Date.now() < deadline) {
    try {
      lastSnapshot = await evaluate(`(() => {
        const heading = document.querySelector('main h1, #main-content h1, h1');
        return { ready: document.readyState, text: heading?.innerText?.trim() ?? '', loading: document.body?.innerText?.includes('CARGANDO SECCION') ?? false, hash: location.hash };
      })()`)
      if (lastSnapshot?.ready === 'complete' && lastSnapshot.text && !lastSnapshot.loading && lastSnapshot.hash.split('?')[0] === route.hash.split('?')[0]) {
        stableHeadingReads = lastSnapshot.text === previousHeading ? stableHeadingReads + 1 : 0
        previousHeading = lastSnapshot.text
        if (stableHeadingReads >= 2) return lastSnapshot
      }
    } catch {
      // The document may still be navigating; retry until the bounded deadline.
    }
    await new Promise((resolve) => setTimeout(resolve, 120))
  }
  const title = await evaluate('document.title').catch(() => '[no document]')
  const body = await evaluate('(document.body?.innerText ?? "").slice(0,260)').catch(() => '[no body]')
  throw new Error(`La ruta ${route.hash} no alcanzó un H1 estable; title=${title}; body=${body}`)
}

async function waitForLocalNetworkQuiet(timeoutMs = 2500) {
  const capture = ensureCapture()
  let quietSince = Date.now()
  const deadline = Date.now() + timeoutMs
  while (Date.now() < deadline) {
    if (capture.inFlightLocal.size === 0) {
      if (Date.now() - quietSince > 180) return
    } else {
      quietSince = Date.now()
    }
    await new Promise((resolve) => setTimeout(resolve, 50))
  }
}

async function navigate(route, width, runId) {
  await send('Emulation.setDeviceMetricsOverride', {
    width,
    height,
    deviceScaleFactor: 1,
    mobile: width <= 390,
    screenWidth: width,
    screenHeight: height,
  })
  activeCapture = {
    localRequests: new Map(),
    inFlightLocal: new Set(),
    failures: [],
    httpErrors: [],
    consoleErrors: [],
    exceptions: [],
    externalBlockedCount: 0,
    externalBlockedHosts: {},
    externalApiRequestCount: 0,
    resourceBytes: {},
    resourceCounts: {},
  }
  const url = `${origin}/?__qa_run=${runId}${route.hash}`
  await send('Page.navigate', { url })
  const loaded = await waitForPageRoute(route)
  await evaluate('document.fonts?.ready ? document.fonts.ready.then(() => true) : Promise.resolve(true)', true).catch(() => false)
  if (phase10) {
    // Load lazy images before full-page capture, including those below the fold.
    await evaluate(`Promise.all([...document.images].map(img => {
      img.loading = 'eager';
      return img.decode ? Promise.race([img.decode().catch(() => false), new Promise(resolve => setTimeout(resolve, 3000))]) : Promise.resolve();
    }))`, true)
  }
  await evaluate('new Promise(resolve => requestAnimationFrame(() => requestAnimationFrame(resolve)))', true)
  await waitForLocalNetworkQuiet()
  return loaded
}

const vitalsObserverSource = `(() => {
  window.__ridaosQaVitals = { lcp: null, cls: 0, longTaskBlockingMs: 0, longTaskCount: 0 };
  try {
    new PerformanceObserver(list => { for (const entry of list.getEntries()) window.__ridaosQaVitals.lcp = { startTimeMs: entry.startTime, size: entry.size, tag: entry.element?.tagName ?? null, id: entry.element?.id ?? null, url: entry.url ?? null }; }).observe({ type: 'largest-contentful-paint', buffered: true });
  } catch {}
  try {
    new PerformanceObserver(list => { for (const entry of list.getEntries()) if (!entry.hadRecentInput) {
      window.__ridaosQaVitals.cls += entry.value;
      (window.__ridaosQaVitals.shifts ??= []).push({ value: entry.value, sources: entry.sources?.map(source => source.node?.nodeName + (source.node?.className ? '.' + String(source.node.className).slice(0, 100) : '')) });
    } }).observe({ type: 'layout-shift', buffered: true });
  } catch {}
  try {
    new PerformanceObserver(list => { for (const entry of list.getEntries()) { if (entry.duration > 50) { window.__ridaosQaVitals.longTaskCount += 1; window.__ridaosQaVitals.longTaskBlockingMs += Math.max(0, entry.duration - 50); } } }).observe({ type: 'longtask', buffered: true });
  } catch {}
})();`

function bytesOf(value) {
  return Buffer.byteLength(JSON.stringify(value), 'utf8')
}

async function captureFullPageJpeg(filePath) {
  const layout = await send('Page.getLayoutMetrics')
  const content = layout.cssContentSize ?? layout.contentSize
  const width = Math.max(1, Math.ceil(content.width))
  const pageHeight = Math.max(1, Math.ceil(content.height))
  // Chromium cannot encode arbitrarily tall full-page screenshots.
  const scale = Math.min(1, 12000 / pageHeight, 12000 / width)
  const captured = await send('Page.captureScreenshot', {
    format: 'jpeg',
    quality: 50,
    fromSurface: true,
    captureBeyondViewport: true,
    clip: { x: 0, y: 0, width, height: pageHeight, scale },
  })
  const image = Buffer.from(captured.data, 'base64')
  await writeFile(filePath, image, { flag: 'wx' })
  return { path: path.relative(root, filePath).replaceAll(path.sep, '/'), width, height: pageHeight, scale, bytes: image.byteLength, format: 'jpeg', quality: 50 }
}

async function inspectRenderedPage(viewportWidth) {
  return await evaluate(`(() => {
    const h1 = document.querySelector('main h1, #main-content h1, h1');
    const rect = h1?.getBoundingClientRect();
    const h1Style = h1 ? getComputedStyle(h1) : null;
    const interactive = [...document.querySelectorAll('a,button,input,select,textarea,[role="button"],[tabindex]:not([tabindex="-1"])')];
    const accessibleName = el => (el.getAttribute('aria-label') || el.getAttribute('aria-labelledby') || el.innerText || el.labels?.[0]?.innerText || el.value || el.getAttribute('title') || '').trim();
    const unnamedControls = interactive.filter(el => !accessibleName(el) && !el.closest('[aria-hidden="true"]')).slice(0, 30).map(el => ({ tag: el.tagName, type: el.getAttribute('type'), id: el.id || null }));
    const imagesMissingAlt = [...document.images].filter(img => !img.hasAttribute('alt')).length;
    const brokenImages = [...document.images].filter(img => img.complete && img.naturalWidth === 0 && (img.currentSrc || img.getAttribute('src'))).map(img => img.getAttribute('src'));
    const clippedControls = interactive.filter(el => {
      const box = el.getBoundingClientRect();
      return box.width > 0 && box.height > 0 && !el.closest('[aria-hidden="true"]') && el.scrollWidth > el.clientWidth + 2 && getComputedStyle(el).overflowX === 'hidden';
    }).slice(0, 20).map(el => ({ tag: el.tagName, text: (el.innerText || el.getAttribute('aria-label') || '').slice(0, 80) }));
    const rootWidth = document.documentElement.scrollWidth;
    const bodyWidth = document.body?.scrollWidth ?? 0;
    return {
      title: document.title,
      viewportWidth: innerWidth,
      documentWidth: rootWidth,
      bodyWidth,
      overflow: rootWidth > ${viewportWidth} || bodyWidth > ${viewportWidth},
      headingCount: document.querySelectorAll('h1').length,
      h1: h1?.innerText?.trim() ?? null,
      h1Class: h1?.className ?? null,
      h1ParentClass: h1?.parentElement?.className ?? null,
      h1Ancestors: h1 ? [h1.parentElement, h1.parentElement?.parentElement, h1.parentElement?.parentElement?.parentElement].filter(Boolean).map(el => ({ tag: el.tagName, className: typeof el.className === 'string' ? el.className : '', box: (() => { const r = el.getBoundingClientRect(); return { left: Math.round(r.left), right: Math.round(r.right), width: Math.round(r.width) } })() })) : [],
      h1Box: rect ? { left: Math.round(rect.left), right: Math.round(rect.right), top: Math.round(rect.top), bottom: Math.round(rect.bottom), width: Math.round(rect.width), height: Math.round(rect.height) } : null,
      h1FontSize: h1Style?.fontSize ?? null,
      h1CssWidth: h1Style?.width ?? null,
      h1CssMaxWidth: h1Style?.maxWidth ?? null,
      h1CssMinWidth: h1Style?.minWidth ?? null,
      h1CssDisplay: h1Style?.display ?? null,
      h1CssMargin: h1Style ? h1Style.marginLeft + ' ' + h1Style.marginRight : null,
      h1ParentTransform: h1?.parentElement ? getComputedStyle(h1.parentElement).transform : null,
      h1Transform: h1Style?.transform ?? null,
      h1ParentWidth: h1?.parentElement ? Math.round(h1.parentElement.getBoundingClientRect().width) : null,
      h1OutsideViewport: !rect || rect.left < -1 || rect.right > ${viewportWidth} + 1,
      isLoadingPlaceholder: document.body?.innerText?.includes('CARGANDO SECCION') ?? false,
      reducedMotionMatches: matchMedia('(prefers-reduced-motion: reduce)').matches,
      imageCount: document.images.length,
      imagesMissingAlt,
      brokenImages,
      clippedControls,
      interactiveCount: interactive.length,
      unnamedControls,
    };
  })()`)
}

async function exerciseKeyboard() {
  const records = []
  const route = routes.find(item => item.id === 'home')
  await navigate(route, 390, `keyboard-${Date.now()}`)
  await send('Input.dispatchKeyEvent', { type: 'keyDown', key: 'Tab', code: 'Tab', windowsVirtualKeyCode: 9 })
  await send('Input.dispatchKeyEvent', { type: 'keyUp', key: 'Tab', code: 'Tab', windowsVirtualKeyCode: 9 })
  const skipFocus = await evaluate(`(() => { const el=document.activeElement; const style=getComputedStyle(el); return { text:el?.innerText?.trim()??'', focusVisible:el?.matches(':focus-visible')??false, outline:style.outlineStyle, outlineWidth:style.outlineWidth }; })()`)
  for (let index = 0; index < 8; index += 1) {
    await send('Input.dispatchKeyEvent', { type: 'keyDown', key: 'Tab', code: 'Tab', windowsVirtualKeyCode: 9 })
    await send('Input.dispatchKeyEvent', { type: 'keyUp', key: 'Tab', code: 'Tab', windowsVirtualKeyCode: 9 })
    const focus = await evaluate(`(() => { const el=document.activeElement; const style=getComputedStyle(el); return { tag:el?.tagName??null, text:(el?.innerText??el?.getAttribute('aria-label')??'').trim().slice(0,80), focusVisible:el?.matches(':focus-visible')??false, outline:style.outlineStyle, outlineWidth:style.outlineWidth }; })()`)
    records.push(focus)
  }

  const menu = await evaluate(`(() => { const button=document.querySelector('.ridaos-nav__mobile-toggle'); if (!button) return null; button.click(); return button.getAttribute('aria-expanded'); })()`)
  if (menu !== null) await waitForCondition('document.querySelector(".ridaos-nav__mobile-toggle")?.getAttribute("aria-expanded") === "true"', 2500)
  const menuAfterUpdate = menu === null ? null : await evaluate('document.querySelector(".ridaos-nav__mobile-toggle")?.getAttribute("aria-expanded") ?? null')
  let menuState = { available: menu !== null, opened: menuAfterUpdate === 'true', closeButtonFocused: false, escapeClosed: false, focusRestored: false }
  if (menuAfterUpdate === 'true') {
    await waitForCondition('document.querySelector(".ridaos-nav__mobile-close") && document.activeElement?.classList.contains("ridaos-nav__mobile-close")', 2500).catch(() => {})
    menuState.closeButtonFocused = await evaluate('document.activeElement?.classList.contains("ridaos-nav__mobile-close") ?? false')
    await send('Input.dispatchKeyEvent', { type: 'keyDown', key: 'Escape', code: 'Escape', windowsVirtualKeyCode: 27 })
    await send('Input.dispatchKeyEvent', { type: 'keyUp', key: 'Escape', code: 'Escape', windowsVirtualKeyCode: 27 })
    await waitForCondition('document.querySelector(".ridaos-nav__mobile-toggle")?.getAttribute("aria-expanded") === "false"', 2500).catch(() => {})
    menuState.escapeClosed = await evaluate('document.querySelector(".ridaos-nav__mobile-toggle")?.getAttribute("aria-expanded") === "false"')
    await waitForCondition('document.activeElement?.classList.contains("ridaos-nav__mobile-toggle")', 2500).catch(() => {})
    menuState.focusRestored = await evaluate('document.activeElement?.classList.contains("ridaos-nav__mobile-toggle") ?? false')
  }
  return { route: route.hash, viewport: 390, skipLinkFocus: skipFocus, tabSequence: records, menu: menuState }
}

async function exerciseSkipLinkAcrossRoutes() {
  const viewportWidths = [390, 1440]
  const results = []

  for (const width of viewportWidths) {
    for (const route of routes) {
      await navigate(route, width, `skip-link-${route.id}-${Date.now()}`)
      await send('Input.dispatchKeyEvent', { type: 'keyDown', key: 'Tab', code: 'Tab', windowsVirtualKeyCode: 9 })
      await send('Input.dispatchKeyEvent', { type: 'keyUp', key: 'Tab', code: 'Tab', windowsVirtualKeyCode: 9 })

      const skipFocus = await evaluate(`(() => {
        const el = document.activeElement;
        const style = el ? getComputedStyle(el) : null;
        return {
          isSkipLink: el?.classList.contains('skip-link') ?? false,
          focusVisible: el?.matches(':focus-visible') ?? false,
          outlineStyle: style?.outlineStyle ?? 'none',
          outlineWidth: style?.outlineWidth ?? '0px',
        };
      })()`)
      assert.equal(skipFocus.isSkipLink, true, `${route.id} @ ${width}px: Tab no enfocó el enlace de salto`)
      assert.equal(skipFocus.focusVisible, true, `${route.id} @ ${width}px: el enlace no expone :focus-visible`)
      assert.notEqual(skipFocus.outlineStyle, 'none', `${route.id} @ ${width}px: el enlace no dibuja contorno visible`)
      assert.ok(Number.parseFloat(skipFocus.outlineWidth) > 0, `${route.id} @ ${width}px: el contorno de foco no tiene grosor visible`)

      await send('Input.dispatchKeyEvent', { type: 'keyDown', key: 'Enter', code: 'Enter', windowsVirtualKeyCode: 13 })
      await send('Input.dispatchKeyEvent', { type: 'keyUp', key: 'Enter', code: 'Enter', windowsVirtualKeyCode: 13 })
      await waitForCondition('document.activeElement?.id === "main-content"', 2500)
      const result = await evaluate(`(() => ({
        hash: location.hash,
        mainFocused: document.activeElement?.id === 'main-content',
        notFound: document.body?.innerText?.includes('No hemos encontrado esta pagina') ?? false,
      }))()`)

      assert.equal(result.hash, route.hash, `${route.id} @ ${width}px: cambió la ruta al saltar al contenido`)
      assert.equal(result.mainFocused, true, `${route.id} @ ${width}px: Enter no enfocó main-content`)
      assert.equal(result.notFound, false, `${route.id} @ ${width}px: apareció NotFound`)
      results.push({ route: route.id, hash: result.hash, viewportWidth: width, skipFocus, mainFocused: result.mainFocused, notFound: result.notFound })
    }
  }

  return { routeFamilies: routes.length, viewportWidths, cases: results.length, results }
}

async function waitForCondition(expression, timeoutMs = 3000) {
  const deadline = Date.now() + timeoutMs
  while (Date.now() < deadline) {
    if (await evaluate(expression).catch(() => false)) return true
    await new Promise((resolve) => setTimeout(resolve, 60))
  }
  return false
}

async function exerciseVehicleMatrix() {
  const route = routes.find(item => item.id === 'vans')
  await navigate(route, 1440, `van-matrix-${Date.now()}`)
  await evaluate(`(() => { const details=document.querySelector('.vehicle-matrix'); if(details) details.open=true; })()`)
  const initial = await evaluate(`(() => ({ count: document.querySelectorAll('.vehicle-matrix__cell').length, disabledQuote: document.querySelector('.vehicle-experience__actions button')?.disabled ?? null }))()`)
  assert.equal(initial.count, 16, 'El selector no contiene las 16 combinaciones esperadas')

  const combinations = []
  for (let index = 0; index < initial.count; index += 1) {
    const selection = await evaluate(`(() => {
      const buttons=[...document.querySelectorAll('.vehicle-matrix__cell')];
      const button=buttons[${index}];
      button?.click();
      const parts=button?.getAttribute('aria-label')?.match(/tamaño (S|M|L|XL), cobertura (.+)$/i);
      const quote=document.querySelector('.vehicle-experience__actions a[href*="presupuesto"]');
      const params=new URLSearchParams(quote?.getAttribute('href')?.split('?')[1]??'');
      return { label:button?.getAttribute('aria-label')??null, pressed:button?.getAttribute('aria-pressed')==='true', selectedCount:buttons.filter(item=>item.getAttribute('aria-pressed')==='true').length, hash:location.hash, quoteService:params.get('service'), quoteSize:params.get('vehicleSize'), quoteCoverage:params.get('coverage'), expectedSize:parts?.[1]??null };
    })()`)
    await waitForCondition(`document.querySelectorAll('.vehicle-matrix__cell')[${index}]?.getAttribute('aria-pressed') === 'true' && document.querySelectorAll('.vehicle-matrix__cell[aria-pressed="true"]').length === 1`, 2500)
    const committed = await evaluate(`(() => { const b=document.querySelectorAll('.vehicle-matrix__cell')[${index}]; const quote=document.querySelector('.vehicle-experience__actions a[href*="presupuesto"]'); const p=new URLSearchParams(quote?.getAttribute('href')?.split('?')[1]??''); return {pressed:b?.getAttribute('aria-pressed')==='true',selectedCount:document.querySelectorAll('.vehicle-matrix__cell[aria-pressed="true"]').length,hash:location.hash,quoteService:p.get('service'),quoteSize:p.get('vehicleSize'),quoteCoverage:p.get('coverage')}; })()`)
    const expectedCoverage = committed.hash.match(/[?&]coverage=([^&]+)/)?.[1] ?? null
    const expectedSize = committed.hash.match(/[?&]vehicleSize=([^&]+)/)?.[1] ?? null
    const passed = committed.pressed && committed.selectedCount === 1 && committed.quoteService === 'rotulacion' && committed.quoteSize === expectedSize && committed.quoteCoverage === expectedCoverage
    combinations.push({ index, label: selection.label, selected: passed, quotePrefillMatchesHash: passed, hash: committed.hash })
  }
  const persistedHash = await evaluate('location.hash')
  await send('Page.reload', { ignoreCache: true })
  await waitForPageRoute(route)
  const reloadState = await evaluate(`(() => ({ hash:location.hash, selectedCount:document.querySelectorAll('.vehicle-matrix__cell[aria-pressed="true"]').length, selectedLabel:document.querySelector('.vehicle-experience__selection')?.innerText??'' }))()`)
  return { route: route.hash, viewport: 1440, total: combinations.length, selected: combinations.filter(item => item.selected).length, combinations, persistenceAcrossReload: reloadState.hash === persistedHash && reloadState.selectedCount === 1 && /XL|Integral/.test(reloadState.selectedLabel), reloadState }
}

async function exerciseLocalQuoteDraft() {
  const route = routes.find(item => item.id === 'quote')
  await navigate(route, 390, `quote-draft-${Date.now()}`)
  const before = ensureCapture()
  const requestCountBefore = before.localRequests.size
  const externalApiCountBefore = before.externalApiRequestCount
  await evaluate(`(() => [...document.querySelectorAll('button')].find(button=>button.innerText.includes('Validar borrador local'))?.click())()`)
  await waitForCondition('document.querySelector("#config-field-details-error")', 1800)
  const invalid = await evaluate(`(() => ({ error:document.querySelector('#config-field-details-error')?.innerText??null, ariaInvalid:document.querySelector('#config-field-details')?.getAttribute('aria-invalid')??null, success:Boolean(document.querySelector('.quote-success-panel')) }))()`)

  const syntheticText = 'Prueba automatizada local de validacion. No es un pedido real.'
  await evaluate(`(() => {
    const input=document.querySelector('#config-field-details');
    const setter=Object.getOwnPropertyDescriptor(HTMLTextAreaElement.prototype,'value').set;
    setter.call(input, ${JSON.stringify(syntheticText)});
    input.dispatchEvent(new Event('input',{bubbles:true}));
    input.dispatchEvent(new Event('change',{bubbles:true}));
    return true;
  })()`)
  await evaluate(`(() => [...document.querySelectorAll('button')].find(button=>button.innerText.includes('Validar borrador local'))?.click())()`)
  await waitForCondition('Boolean(document.querySelector(".quote-success-panel"))', 2500)
  const success = await evaluate(`(() => ({ success:Boolean(document.querySelector('.quote-success-panel')), status:document.querySelector('.summary-row-total strong')?.innerText??null, detail:document.querySelector('#config-field-details')?.value??null, fileSelected:Boolean(document.querySelector('#config-field-fileName')?.files?.length) }))()`)
  const localRequestsMade = before.localRequests.size - requestCountBefore
  const externalApiRequestsDuringDraft = before.externalApiRequestCount - externalApiCountBefore
  return {
    route: route.hash,
    viewport: 390,
    invalidDraft: { errorShown: Boolean(invalid.error), ariaInvalid: invalid.ariaInvalid === 'true', noSuccessState: !invalid.success },
    syntheticSuccessDraft: { shown: success.success, status: success.status, textIsSynthetic: success.detail === syntheticText, noFileSelected: !success.fileSelected },
    transmitted: false,
    persistenceClaimed: false,
    externalApiRequestsDuringDraft,
    noRemoteApiRequestMade: externalApiRequestsDuringDraft === 0,
    localRequestsMade,
    note: 'Solo se usa texto sintético en memoria; no se adjunta archivo, no se envía, y no se afirma persistencia.',
  }
}

async function exerciseRepeatedRouteNavigation() {
  const cycles = 3
  const finalRoute = routes.at(-1)
  await navigate(finalRoute, 1440, `navigation-loop-start-${Date.now()}`)

  const capture = ensureCapture()
  const consoleErrorStart = capture.consoleErrors.length
  const exceptionStart = capture.exceptions.length
  const failedRequestStart = capture.failures.length
  const httpErrorStart = capture.httpErrors.length
  const blockedRequestStart = capture.externalBlockedCount
  const transitions = []
  const documentTimeOrigin = await evaluate('performance.timeOrigin')

  for (let cycle = 1; cycle <= cycles; cycle += 1) {
    for (const route of routes) {
      await evaluate(`(() => { location.hash = ${JSON.stringify(route.hash)}; return location.hash; })()`)
      const loaded = await waitForPageRoute(route, 12_000)
      await evaluate('new Promise(resolve => requestAnimationFrame(() => requestAnimationFrame(resolve)))', true)
      const rendered = await evaluate(`(() => ({
        hash: location.hash.split('?')[0],
        heading: document.querySelector('main h1, #main-content h1, h1')?.innerText?.trim() ?? '',
        title: document.title,
        timeOrigin: performance.timeOrigin,
      }))()`)
      const normalize = value => String(value ?? '').replace(/\s+/g, ' ').trim()
      assert.equal(rendered.hash, route.hash, `Ciclo ${cycle}: hash incorrecto al navegar a ${route.id}`)
      assert.equal(normalize(rendered.heading), normalize(route.expectedHeading), `Ciclo ${cycle}: H1 incorrecto en ${route.id}`)
      assert.equal(rendered.timeOrigin, documentTimeOrigin, `Ciclo ${cycle}: se recargó el documento al navegar a ${route.id}`)
      transitions.push({ cycle, route: route.id, hash: rendered.hash, heading: loaded.text })
    }
  }

  await waitForLocalNetworkQuiet(2500)
  const result = {
    status: 'PASS',
    method: 'Same-document client-side navigation using location.hash, no page reload between route transitions.',
    cycles,
    routeTransitions: transitions.length,
    uniqueRouteFamilies: new Set(transitions.map(item => item.route)).size,
    transitions,
    consoleErrors: capture.consoleErrors.slice(consoleErrorStart),
    exceptions: capture.exceptions.slice(exceptionStart),
    failedLocalRequests: capture.failures.slice(failedRequestStart),
    localHttpErrors: capture.httpErrors.slice(httpErrorStart),
    externalRequestsBlocked: capture.externalBlockedCount - blockedRequestStart,
  }

  assert.equal(result.routeTransitions, cycles * routes.length)
  assert.equal(result.uniqueRouteFamilies, routes.length)
  assert.equal(result.consoleErrors.length, 0, 'Se detectaron errores de consola durante la navegación repetida')
  assert.equal(result.exceptions.length, 0, 'Se detectaron excepciones durante la navegación repetida')
  assert.equal(result.failedLocalRequests.length, 0, 'Fallaron solicitudes locales durante la navegación repetida')
  assert.equal(result.localHttpErrors.length, 0, 'Hubo respuestas HTTP erróneas durante la navegación repetida')
  assert.equal(result.externalRequestsBlocked, 0, 'El recorrido intentó efectuar solicitudes externas')
  return result
}

async function run() {
  const indexHtml = await readFile(path.join(distRoot, 'index.html'), 'utf8')
  assert.match(indexHtml, /<html/i, 'dist/index.html no parece un documento HTML')
  server.listen(0, '127.0.0.1')
  await new Promise((resolve, reject) => {
    server.once('listening', resolve)
    server.once('error', reject)
  })
  const address = server.address()
  assert.ok(address && typeof address === 'object', 'No se obtuvo puerto estático local')
  origin = `http://127.0.0.1:${address.port}`
  const health = await fetch(origin, { signal: AbortSignal.timeout(4000) })
  assert.ok(health.ok, `El servidor estático de dist respondió ${health.status}`)

  chrome = spawn(chromePath, [
    '--headless=new', '--disable-gpu', '--no-first-run', '--no-default-browser-check',
    '--disable-background-networking', '--disable-component-update', '--disable-default-apps', '--disable-extensions', '--disable-sync',
    '--remote-debugging-address=127.0.0.1', '--remote-debugging-port=0', `--user-data-dir=${profileRoot}`,
    '--window-size=1440,900', 'about:blank',
  ], { stdio: 'ignore', windowsHide: true })

  const activePortPath = path.join(profileRoot, 'DevToolsActivePort')
  let devtoolsPort
  for (let attempt = 0; attempt < 160; attempt += 1) {
    try {
      devtoolsPort = Number((await readFile(activePortPath, 'utf8')).split(/\s+/)[0])
      break
    } catch {
      if (chrome.exitCode !== null) throw new Error(`Chrome terminó con código ${chrome.exitCode}`)
      await new Promise((resolve) => setTimeout(resolve, 100))
    }
  }
  assert.ok(devtoolsPort, 'Chrome no expuso DevTools en el perfil temporal')

  let targets
  for (let attempt = 0; attempt < 80; attempt += 1) {
    try {
      targets = await (await fetch(`http://127.0.0.1:${devtoolsPort}/json`, { signal: AbortSignal.timeout(1500) })).json()
      break
    } catch {
      await new Promise((resolve) => setTimeout(resolve, 100))
    }
  }
  const pageTarget = targets?.find(target => target.type === 'page')
  assert.ok(pageTarget?.webSocketDebuggerUrl, 'No se encontró la pestaña CDP de Chrome headless')

  socket = new WebSocket(pageTarget.webSocketDebuggerUrl)
  await new Promise((resolve, reject) => {
    socket.addEventListener('open', resolve, { once: true })
    socket.addEventListener('error', reject, { once: true })
  })
  socket.addEventListener('message', onCdpMessage)

  await send('Page.enable')
  await send('Runtime.enable')
  await send('Log.enable')
  await send('Network.enable')
  await send('Network.setCacheDisabled', { cacheDisabled: true })
  await send('Fetch.enable', { patterns: [{ urlPattern: '*', requestStage: 'Request' }] })
  await send('Emulation.setEmulatedMedia', { features: [{ name: 'prefers-reduced-motion', value: 'reduce' }] })
  await send('Page.addScriptToEvaluateOnNewDocument', { source: vitalsObserverSource })
  const browserVersion = await send('Browser.getVersion')

  if (process.argv.includes('--interaction-only')) {
    const keyboard = await exerciseKeyboard()
    const vehicleCombinations = await exerciseVehicleMatrix()
    const quote = await exerciseLocalQuoteDraft()
    assert.equal(vehicleCombinations.selected, 16)
    assert.ok(vehicleCombinations.persistenceAcrossReload)
    assert.ok(quote.invalidDraft.errorShown && quote.syntheticSuccessDraft.shown && !quote.transmitted)
    await writeFile(path.join(artifactDir, 'interactions.json'), JSON.stringify({ keyboard, vehicleCombinations, quote }, null, 2))
    process.stdout.write('INTERACTIONS=PASS\n')
    return
  }

  if (navigationLoopOnly) {
    await send('Emulation.setEmulatedMedia', { features: [{ name: 'prefers-reduced-motion', value: 'reduce' }] })
    const navigationLoop = await exerciseRepeatedRouteNavigation()
    const reportPath = path.join(artifactDir, 'navigation-loop-report.json')
    await writeFile(reportPath, `${JSON.stringify({ generatedAt: now.toISOString(), branchCommitHint: process.env.GIT_COMMIT ?? null, base: 'Compiled local dist served by a dependency-free loopback static SPA server.', chrome: { product: browserVersion.product, protocolVersion: browserVersion.protocolVersion }, reducedMotion: true, navigationLoop }, null, 2)}\n`, { flag: 'wx' })
    process.stdout.write(`REPEATED_NAVIGATION_STATUS=PASS\nCYCLES=${navigationLoop.cycles}\nROUTE_TRANSITIONS=${navigationLoop.routeTransitions}\nROUTE_FAMILIES=${navigationLoop.uniqueRouteFamilies}\nCONSOLE_ERRORS=${navigationLoop.consoleErrors.length}\nEXCEPTIONS=${navigationLoop.exceptions.length}\nREPORT=${path.relative(root, reportPath).replaceAll(path.sep, '/') }\n`)
    return navigationLoop
  }

  if (skipLinkOnly) {
    const skipLink = await exerciseSkipLinkAcrossRoutes()
    const reportPath = path.join(artifactDir, 'skip-link-regression-report.json')
    await writeFile(reportPath, `${JSON.stringify({ generatedAt: now.toISOString(), branchCommitHint: process.env.GIT_COMMIT ?? null, base: 'Compiled local dist served by a dependency-free loopback static SPA server.', chrome: { product: browserVersion.product, protocolVersion: browserVersion.protocolVersion }, reducedMotion: true, skipLink }, null, 2)}\n`, { flag: 'wx' })
    process.stdout.write(`SKIP_LINK_REGRESSION_STATUS=PASS\nROUTE_FAMILIES=${skipLink.routeFamilies}\nVIEWPORTS=${skipLink.viewportWidths.join(',')}\nCASES=${skipLink.cases}\nFOCUS_FAILURES=0\nREPORT=${path.relative(root, reportPath).replaceAll(path.sep, '/') }\n`)
    return skipLink
  }

  if (narrowReflowOnly) {
    const viewportWidth = 262
    const results = []
    for (const route of routes) {
      const loaded = await navigate(route, viewportWidth, `narrow-reflow-${route.id}-${Date.now()}`)
      const rendering = await inspectRenderedPage(viewportWidth)
      results.push({ route: route.id, hash: route.hash, renderedHeading: loaded.text, rendering })
      process.stdout.write(`[${route.id}] ${viewportWidth}px ${rendering.overflow ? 'OVERFLOW' : 'ok'} ${rendering.h1OutsideViewport ? 'H1_OUTSIDE' : 'H1_INSIDE'}\n`)
    }
    const report = {
      generatedAt: now.toISOString(),
      branchCommitHint: process.env.GIT_COMMIT ?? null,
      base: 'Compiled local dist served by a dependency-free loopback static SPA server; non-local requests blocked.',
      chrome: { product: browserVersion.product, protocolVersion: browserVersion.protocolVersion },
      methodology: '262 CSS px reflow stress check approximates a 524 CSS px browser content area at 200% page zoom. This is a viewport proxy, not native Chrome zoom evidence.',
      routeFamilies: routes.length,
      viewportWidth,
      results,
      summary: {
        overflowCases: results.filter(result => result.rendering.overflow).map(result => ({ route: result.route, documentWidth: result.rendering.documentWidth, bodyWidth: result.rendering.bodyWidth })),
        h1BoundsFailures: results.filter(result => result.rendering.h1OutsideViewport).map(result => ({ route: result.route, h1: result.renderedHeading, h1Box: result.rendering.h1Box })),
        consoleErrors: ensureCapture().consoleErrors,
        exceptions: ensureCapture().exceptions,
        failedLocalRequests: ensureCapture().failures,
        localHttpErrors: ensureCapture().httpErrors,
      },
    }
    const reportPath = path.join(artifactDir, 'narrow-reflow-report.json')
    await writeFile(reportPath, `${JSON.stringify(report, null, 2)}\n`, { flag: 'wx' })
    process.stdout.write(`NARROW_REFLOW_STATUS=${report.summary.overflowCases.length || report.summary.h1BoundsFailures.length ? 'FAIL' : 'PASS'}\nROUTE_FAMILIES=${routes.length}\nVIEWPORT=${viewportWidth}\nOVERFLOW_CASES=${report.summary.overflowCases.length}\nH1_BOUNDS_FAILURES=${report.summary.h1BoundsFailures.length}\nREPORT=${path.relative(root, reportPath).replaceAll(path.sep, '/') }\n`)
    return report
  }

  if (process.argv.includes('--axe-audit')) {
    const axeSource = await readFile(new URL('../node_modules/axe-core/axe.min.js', import.meta.url), 'utf8')
    const results = []
    for (const width of [390, 1440]) {
      for (const route of routes) {
        await navigate(route, width, `axe-${width}-${route.id}-${Date.now()}`)
        await evaluate(axeSource)
        const result = await evaluate(`axe.run(document, {runOnly: {type:'tag',values:['wcag2a','wcag2aa','wcag21a','wcag21aa']}}).then(r => ({
          violations:r.violations.map(v=>({id:v.id,impact:v.impact,description:v.description,nodes:v.nodes.map(n=>({target:n.target,summary:n.failureSummary}))})),
          incomplete:r.incomplete.map(v=>({id:v.id,nodes:v.nodes.length})),passes:r.passes.length
        }))`, true)
        results.push({route:route.id,width,...result})
      }
    }
    await writeFile(path.join(artifactDir,'axe-audit.json'),JSON.stringify({results},null,2))
    return
  }

  if (process.argv.includes('--contrast-audit')) {
    const results = []
    for (const width of [390, 1440]) {
      for (const route of routes) {
        await navigate(route, width, `contrast-${width}-${route.id}-${Date.now()}`)
        const scan = await evaluate(`(() => {
          const rgba = value => {
            const parts = value.match(/[\\d.]+/g)?.map(Number);
            return parts && parts.length >= 3 ? [parts[0],parts[1],parts[2],parts[3] ?? 1] : null;
          };
          const over = (a,b) => [0,1,2].map(i => a[i]*a[3]+b[i]*(1-a[3])).concat(1);
          const lum = c => c.slice(0,3).map(v => { v /= 255; return v <= .04045 ? v/12.92 : ((v+.055)/1.055)**2.4 }).reduce((s,v,i) => s+v*[.2126,.7152,.0722][i],0);
          const findings = []; let measured = 0, skipped = 0;
          for (const el of document.querySelectorAll('main *')) {
            if (![...el.childNodes].some(n => n.nodeType === 3 && n.textContent.trim())) continue;
            const box = el.getBoundingClientRect(), style = getComputedStyle(el);
            if (!box.width || !box.height || style.visibility !== 'visible' || el.closest('[aria-hidden="true"]')) continue;
            const fg = rgba(style.color); let bg = [255,255,255,1], chain = [], complex = false;
            for (let node = el; node; node = node.parentElement) {
              const s = getComputedStyle(node);
              const layer = rgba(s.backgroundColor);
              if (Number(s.opacity) < 1 || s.backgroundImage !== 'none') complex = true;
              chain.push(layer);
              if (layer && layer[3] === 1) break;
            }
            if (!fg || complex) { skipped++; continue; }
            for (const layer of chain.reverse()) if (layer) bg = over(layer,bg);
            const text = over(fg,bg), a = lum(text), b = lum(bg);
            const ratio = (Math.max(a,b)+.05)/(Math.min(a,b)+.05);
            const large = parseFloat(style.fontSize) >= 24 || (parseFloat(style.fontSize) >= 18.66 && Number(style.fontWeight) >= 700);
            measured++;
            if (ratio < (large ? 3 : 4.5)) findings.push({text:el.textContent.trim().slice(0,65),className:String(el.className).slice(0,100),ratio:Math.round(ratio*100)/100,required:large?3:4.5});
          }
          return {measured,skipped,findings};
        })()`)
        results.push({route:route.id,width,...scan})
      }
    }
    await writeFile(path.join(artifactDir, 'contrast-audit.json'), JSON.stringify({method:'Solid backgrounds only; images, gradients and opacity skipped. Review complex backgrounds manually.',results},null,2))
    return
  }

  if (process.argv.includes('--performance-samples')) {
    const samples = []
    for (const width of [390, 1440]) {
      for (let iteration = 0; iteration < 3; iteration++) {
        const selected = process.argv.find(arg => arg.startsWith('--sample-routes='))?.split('=')[1].split(',')
        for (const route of routes.filter(item => (selected ?? ['home', 'dti', 'vans', 'wrapping', 'ppf', 'admin', 'admin-service']).includes(item.id))) {
          await navigate(route, width, `perf-${width}-${iteration}-${route.id}-${Date.now()}`)
          const metrics = await evaluate(`(() => { const v=window.__ridaosQaVitals??{}; return {lcpMs:v.lcp?.startTimeMs??null,cls:v.cls??null,longTaskBlockingMs:v.longTaskBlockingMs??null,shifts:v.shifts??[]} })()`)
          samples.push({ route: route.id, width, iteration: iteration + 1, ...metrics })
        }
      }
    }
    await writeFile(path.join(artifactDir, 'performance-samples.json'), JSON.stringify({ browser: browserVersion.product, cache: 'disabled', throttling: 'none', samples }, null, 2))
    return
  }
  const routeResults = []
  let navCounter = 0
  for (const route of routes) {
    for (const width of widths) {
      navCounter += 1
      const loaded = await navigate(route, width, navCounter)
      const rendering = await inspectRenderedPage(width)
      const perf = width === 1440 ? await evaluate(`(() => {
        const nav=performance.getEntriesByType('navigation')[0]; const v=window.__ridaosQaVitals??{};
        return { navigationType:nav?.type??null, domContentLoadedMs:nav?.domContentLoadedEventEnd??null, loadEventMs:nav?.loadEventEnd??null, fcpMs:performance.getEntriesByName('first-contentful-paint')[0]?.startTime??null, lcp:v.lcp??null, cls:Number(v.cls??0), longTaskTbtProxyMs:Number(v.longTaskBlockingMs??0), longTaskCount:Number(v.longTaskCount??0), methodology:'Local lab. Long-task TBT proxy sums max(duration-50ms,0) from Long Tasks after navigation; it is not Lighthouse TBT or field INP.' };
      })()`) : null

      const screenshotName = `${String(navCounter).padStart(3, '0')}-${route.id}-${width}.jpg`
      let screenshot
      let screenshotError = null
      try {
        screenshot = await captureFullPageJpeg(path.join(artifactDir, screenshotName))
      } catch (error) {
        screenshotError = String(error?.message ?? error).slice(0, 240)
      }

      const capture = ensureCapture()
      routeResults.push({
        route: route.id,
        label: route.label,
        hash: route.hash,
        viewport: { width, height, deviceScaleFactor: 1, mobileEmulation: width <= 390 },
        renderedHeading: loaded.text,
        rendering,
        screenshot: screenshot ?? null,
        screenshotError,
        performance: perf,
        requests: {
          localCount: capture.localRequests.size,
          failedLocal: capture.failures,
          httpErrorsLocal: capture.httpErrors,
          externalRequestsBlocked: capture.externalBlockedCount,
          externalBlockedHosts: capture.externalBlockedHosts,
      externalApiRequestsBlocked: capture.externalApiRequestCount,
          encodedBytesByResourceCategory: capture.resourceBytes,
          requestCountByResourceCategory: capture.resourceCounts,
        },
        consoleErrors: capture.consoleErrors,
        exceptions: capture.exceptions,
      })
      process.stdout.write(`[${route.id}] ${width}px ${rendering.overflow ? 'OVERFLOW' : 'ok'} ${screenshot ? `${screenshot.bytes}B` : `SCREENSHOT_ERROR=${screenshotError}`}\n`)
    }
  }

  const keyboard = shardIndex === null ? await exerciseKeyboard() : null

  const matrix = shardIndex === null ? await exerciseVehicleMatrix() : { total: 16, selected: 0, persistenceAcrossReload: false, skipped: true }
  if (shardIndex === null) {
    assert.equal(matrix.total, 16)
    assert.equal(matrix.selected, 16, 'No se verificaron las 16 selecciones y prefills de presupuesto')
  }

  const quote = shardIndex === null ? await exerciseLocalQuoteDraft() : { skipped: true, syntheticSuccessDraft: { shown: false } }
  if (shardIndex === null) {
    assert.ok(quote.invalidDraft.errorShown && quote.invalidDraft.ariaInvalid && quote.invalidDraft.noSuccessState, 'El formulario local no mostró error accesible para el borrador vacío')
    assert.ok(quote.syntheticSuccessDraft.shown && quote.syntheticSuccessDraft.textIsSynthetic && quote.syntheticSuccessDraft.noFileSelected, 'El borrador sintético no llegó al estado local esperado')
    assert.equal(quote.transmitted, false)
  }

  const halfWidthProxyRoutes = []
  for (const routeId of shardIndex === null ? ['home', 'dti', 'vans', 'quote'] : []) {
    const route = routes.find(item => item.id === routeId)
    const width = Math.floor(390 / 2)
    const loaded = await navigate(route, width, `zoom-proxy-${routeId}-${Date.now()}`)
    const geometry = await inspectRenderedPage(width)
    halfWidthProxyRoutes.push({ route: routeId, viewportWidth: width, h1: loaded.text, overflow: geometry.overflow, h1OutsideViewport: geometry.h1OutsideViewport })
  }

  const report = {
    status: routeResults.length === routes.length * widths.length && routeResults.every(result => result.screenshot && !result.screenshotError) && (shardIndex !== null || (matrix.selected === 16 && matrix.persistenceAcrossReload && quote.syntheticSuccessDraft.shown)) ? (shardIndex === null ? 'COMPLETE' : 'SHARD_COMPLETE') : 'INCOMPLETE',
    shardIndex,
    generatedAt: now.toISOString(),
    branchCommitHint: process.env.GIT_COMMIT ?? null,
    base: 'Compiled local dist served by a dependency-free Node HTTP static SPA server; no Vite dev transform.',
    origin: '127.0.0.1 only; Chrome Fetch interception continued same-origin requests and failed every non-local request.',
    chrome: { product: browserVersion.product, protocolVersion: browserVersion.protocolVersion, userAgent: browserVersion.userAgent },
    viewportWidths: widths,
    routes: { expectedFamilies: phase10 ? routes.length : 22, checkedFamilies: routes.length, routeViewportCases: routeResults.length, screenshotFormat: 'JPEG quality 50 full-page', results: routeResults },
    keyboard,
    reducedMotion: { cdpEmulated: true, mediaQueryMatchedInAllMatrixCases: routeResults.every(result => result.rendering.reducedMotionMatches) },
    actualBrowserZoom200Percent: { status: 'NOT_TESTED', note: 'This CDP runner does not control Chrome browser UI zoom; no browser zoom result is claimed.' },
    cssWidthHalfProxy: { status: 'PROXY_ONLY', note: 'A half-width CSS viewport is not real browser zoom and does not establish 200% zoom conformance.', routes: halfWidthProxyRoutes },
    vehicleCombinations: matrix,
    localQuoteDraft: quote,
    performanceMethodology: {
      scope: 'Local production-mode dist, desktop 1440x900, fresh document navigation, cache disabled, reduced-motion emulated; resource requests outside localhost blocked.',
      lcp: 'Largest Contentful Paint PerformanceObserver last entry at end of initial route settle, before any scroll exercise.',
      cls: 'Cumulative Layout Shift PerformanceObserver sum excluding entries with recent user input.',
      tbtProxy: 'Long Tasks PerformanceObserver sum of max(task.duration - 50 ms, 0). Diagnostic lab proxy only; not Lighthouse TBT, INP, or field Core Web Vitals.',
      bytes: 'CDP Network.loadingFinished encodedDataLength grouped by Network resource type/MIME. Browser cache disabled; local server sends uncompressed dist bytes.',
      caveat: 'No Lighthouse run; no field data; all final owner-provided images are absent, so current bytes/LCP describe provisional artwork.',
    },
    localArtifacts: { directory: path.relative(root, artifactDir).replaceAll(path.sep, '/'), screenshotCount: routeResults.filter(item => item.screenshot).length, screenshotErrors: routeResults.filter(item => item.screenshotError).map(item => ({ route: item.route, width: item.viewport.width, error: item.screenshotError })) },
    aggregate: {
      overflowCases: routeResults.filter(item => item.rendering.overflow).map(item => ({ route: item.route, width: item.viewport.width, documentWidth: item.rendering.documentWidth, bodyWidth: item.rendering.bodyWidth })),
      h1BoundsFailures: routeResults.filter(item => item.rendering.h1OutsideViewport).map(item => ({ route: item.route, width: item.viewport.width, h1Box: item.rendering.h1Box })),
      missingH1: routeResults.filter(item => !item.rendering.h1).map(item => ({ route: item.route, width: item.viewport.width })),
      imageMissingAltCases: routeResults.filter(item => item.rendering.imagesMissingAlt > 0).map(item => ({ route: item.route, width: item.viewport.width, count: item.rendering.imagesMissingAlt })),
      brokenImageCases: routeResults.filter(item => item.rendering.brokenImages.length).map(item => ({ route: item.route, width: item.viewport.width, images: item.rendering.brokenImages })),
      clippedControlCases: routeResults.filter(item => item.rendering.clippedControls.length).map(item => ({ route: item.route, width: item.viewport.width, controls: item.rendering.clippedControls })),
      unnamedControlCases: routeResults.filter(item => item.rendering.unnamedControls.length > 0).map(item => ({ route: item.route, width: item.viewport.width, controls: item.rendering.unnamedControls })),
      consoleErrorCount: routeResults.reduce((sum, item) => sum + item.consoleErrors.length, 0),
      exceptionCount: routeResults.reduce((sum, item) => sum + item.exceptions.length, 0),
      failedLocalRequestCount: routeResults.reduce((sum, item) => sum + item.requests.failedLocal.length, 0),
      localHttpErrorCount: routeResults.reduce((sum, item) => sum + item.requests.httpErrorsLocal.length, 0),
      blockedExternalRequestCount: routeResults.reduce((sum, item) => sum + item.requests.externalRequestsBlocked, 0),
      blockedExternalApiRequestCount: routeResults.reduce((sum, item) => sum + item.requests.externalApiRequestsBlocked, 0),
    },
    limits: [
      'Programmatic semantic heuristics do not substitute for WCAG/axe or assistive-technology certification.',
      'Computed-color contrast is not evaluated against complex backgrounds in this report.',
      'The half-width CSS proxy is not browser zoom.',
      'The local long-task TBT proxy is not Lighthouse TBT or field INP.',
      'No network request leaves the loopback origin; any remote font, map, analytics, Supabase or Stripe request is blocked.',
    ],
  }

  const reportPath = path.join(artifactDir, 'report.json')
  await writeFile(reportPath, `${JSON.stringify(report, null, 2)}\n`, { flag: 'wx' })
  process.stdout.write(`\nQA_STATUS=${report.status}\nROUTE_VIEWPORT_CASES=${routeResults.length}\nSCREENSHOTS=${report.localArtifacts.screenshotCount}\nVAN_COMBINATIONS=${matrix.selected}/16\nVAN_PERSISTENCE=${matrix.persistenceAcrossReload ? 'PASS' : 'FAIL'}\nQUOTE_LOCAL_VALIDATION=${quote.syntheticSuccessDraft.shown ? 'PASS' : 'FAIL'}\nREPORT=${path.relative(root, reportPath).replaceAll(path.sep, '/')}\nREPORT_BYTES=${bytesOf(report)}\n`)
  if (report.status === 'INCOMPLETE') process.exitCode = 1
  return report
}

let runError
try {
  await run()
} catch (error) {
  runError = error
  process.stderr.write(`${error?.stack ?? String(error)}\n`)
} finally {
  try { socket?.close() } catch {}
  try {
    if (chrome && chrome.exitCode === null) {
      chrome.kill()
      await Promise.race([
        new Promise(resolve => chrome.once('exit', resolve)),
        new Promise(resolve => setTimeout(resolve, 2500)),
      ])
    }
  } catch {}
  try { await new Promise(resolve => server.close(() => resolve())) } catch {}
  const tempRoot = path.resolve(os.tmpdir())
  const resolvedProfile = path.resolve(profileRoot)
  if (resolvedProfile.startsWith(`${tempRoot}${path.sep}`)) await rm(resolvedProfile, { recursive: true, force: true })
}

if (runError) process.exitCode = 1
