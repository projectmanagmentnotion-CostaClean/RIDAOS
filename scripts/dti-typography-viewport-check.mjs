import assert from 'node:assert/strict'
import { spawn } from 'node:child_process'
import { mkdtemp, mkdir, readFile, rm, writeFile } from 'node:fs/promises'
import os from 'node:os'
import path from 'node:path'

const root = process.cwd()
const origin = process.env.DTI_PREVIEW_URL || 'http://127.0.0.1:5173'
const chromePath = process.env.CHROME_PATH || String.raw`C:\Program Files\Google\Chrome\Application\chrome.exe`
const comparisonName = `.dti-font-comparison-${process.pid}.html`
const comparisonHtml = `<!doctype html>
<html lang="es"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover"><title>Comparación tipográfica DTI</title><style>
@import url('https://fonts.googleapis.com/css2?family=Anybody:ital,wdth,wght@0,50..150,100..900;1,50..150,100..900&display=swap');
@font-face{font-family:Anybody;src:url('/assets/fonts/Anybody-Italic-Latin.woff2') format('woff2');font-style:italic;font-weight:100 900;font-stretch:50% 150%;font-display:swap}
@font-face{font-family:Saira;src:url('https://fonts.gstatic.com/s/saira/v23/memwYa2wxmKQyNknTZM.woff2') format('woff2');font-style:normal;font-weight:100 900;font-stretch:50% 125%;font-display:swap}
@font-face{font-family:Archivo Black;src:url('https://fonts.gstatic.com/s/archivoblack/v23/HTxqL289NzCGg4MzN6KJ7eW6CYyF_g.woff2') format('woff2');font-style:normal;font-weight:400;font-display:swap}
*{box-sizing:border-box}body{margin:0;padding:16px;background:#0d0e11;color:#f4f4f1;font:14px/1.4 system-ui,sans-serif}main{width:100%;max-width:520px;margin:auto}h1{margin:0 0 8px;color:#00daf3;font-size:12px;letter-spacing:.12em}figure,section{margin:0 0 12px;padding:10px 12px;border:1px solid #454934;border-radius:12px;background:#121316}figure img{display:block;width:100%;height:82px;object-fit:contain;object-position:left center}figcaption,.label{color:#c5c9ae;font:10px/1.4 ui-monospace,monospace;letter-spacing:.06em}.sample{display:grid;font-size:clamp(3rem,14.7vw,4.05rem);line-height:.88;white-space:nowrap;letter-spacing:-.06em}.sample span{display:block}.anybody{font-family:Anybody,sans-serif;font-weight:900;font-stretch:150%;font-variation-settings:'wdth' 150,'wght' 900}.anybody-normal{font-style:normal}.anybody-italic{font-style:italic}.saira{font-family:Saira,sans-serif;font-weight:900;font-stretch:125%;font-variation-settings:'wdth' 125,'wght' 900}.archivo{font-family:Archivo Black,sans-serif;font-weight:400}
</style></head><body><main><h1>REFERENCIA ORIGINAL · ANYBODY VARIABLE</h1><figure><img src="/assets/brand/ridaos-logo-main-optimized.png" alt="Logo Ridaos Print"><figcaption>Marca original Ridaos Print para comparar el gesto y las proporciones</figcaption></figure><section><div class="label">ANYBODY · 900 · WDTH 150 · RECTA</div><div class="sample anybody anybody-normal"><span>RIDAOS</span><span>PRINT</span></div></section><section><div class="label">ANYBODY · 900 · WDTH 150 · CURSIVA</div><div class="sample anybody anybody-italic"><span>RIDAOS</span><span>PRINT</span></div></section><section><div class="label">SAIRA · 900 · WDTH 125 · NORMAL</div><div class="sample saira"><span>RIDAOS</span><span>PRINT</span></div></section><section><div class="label">ARCHIVO BLACK · 400 · NORMAL</div><div class="sample archivo"><span>RIDAOS</span><span>PRINT</span></div></section></main></body></html>`

const chromeProfile = await mkdtemp(path.join(os.tmpdir(), 'ridaos-dti-type-'))
const chrome = spawn(chromePath, [
  '--headless=new', '--disable-gpu', '--no-first-run', '--no-default-browser-check',
  '--remote-debugging-port=0', `--user-data-dir=${chromeProfile}`, '--window-size=390,844',
  `${origin}/#/producto/dti-por-metro`,
], { stdio: 'ignore', windowsHide: true })
let socket
let tempComparisonPath

try {
  const health = await fetch(origin, { signal: AbortSignal.timeout(3000) }).catch(() => null)
  assert.ok(health?.ok, `Inicia Vite antes: ${origin}`)

  const activePortPath = path.join(chromeProfile, 'DevToolsActivePort')
  let devtoolsPort
  for (let attempt = 0; attempt < 100; attempt += 1) {
    try {
      devtoolsPort = Number((await readFile(activePortPath, 'utf8')).split(/\s+/)[0])
      break
    } catch {
      if (chrome.exitCode !== null) throw new Error(`Chrome terminó con código ${chrome.exitCode}`)
      await new Promise((resolve) => setTimeout(resolve, 100))
    }
  }
  assert.ok(devtoolsPort, 'Chrome no abrió el puerto DevTools')

  let targets
  for (let attempt = 0; attempt < 50; attempt += 1) {
    try {
      targets = await (await fetch(`http://127.0.0.1:${devtoolsPort}/json`)).json()
      break
    } catch {
      await new Promise((resolve) => setTimeout(resolve, 100))
    }
  }
  const page = targets?.find((target) => target.type === 'page')
  assert.ok(page?.webSocketDebuggerUrl, 'No se encontró la pestaña local de prueba')

  socket = new WebSocket(page.webSocketDebuggerUrl)
  await new Promise((resolve, reject) => {
    socket.addEventListener('open', resolve, { once: true })
    socket.addEventListener('error', reject, { once: true })
  })

  let commandId = 0
  const pending = new Map()
  socket.addEventListener('message', (event) => {
    const message = JSON.parse(event.data)
    if (!message.id) return
    const request = pending.get(message.id)
    if (!request) return
    pending.delete(message.id)
    if (message.error) request.reject(new Error(message.error.message))
    else request.resolve(message.result)
  })
  const send = (method, params = {}) => new Promise((resolve, reject) => {
    const id = ++commandId
    pending.set(id, { resolve, reject })
    socket.send(JSON.stringify({ id, method, params }))
  })
  const evaluate = async (expression, awaitPromise = false) => {
    const response = await send('Runtime.evaluate', { expression, returnByValue: true, awaitPromise })
    if (response.exceptionDetails) throw new Error(response.exceptionDetails.text || 'Error evaluando la página')
    return response.result.value
  }

  await send('Page.enable')
  await send('Runtime.enable')
  const readyDeadline = Date.now() + 15000
  while (Date.now() < readyDeadline) {
    if (await evaluate(`Boolean(document.querySelector('.dti-brand-title'))`)) break
    await new Promise((resolve) => setTimeout(resolve, 100))
  }
  assert.ok(await evaluate(`Boolean(document.querySelector('.dti-brand-title'))`), 'El hero DTI no cargó')
  await evaluate(`document.fonts.load('italic 900 60px "Ridaos Anybody"')`, true)

  const viewportResults = []
  for (const width of [375, 390, 393, 430]) {
    await send('Emulation.setDeviceMetricsOverride', { width, height: 844, deviceScaleFactor: 1, mobile: true })
    const metrics = await evaluate(`(() => {
      const title = document.querySelector('.dti-brand-title');
      const range = document.createRange(); range.selectNodeContents(title);
      const ink = range.getBoundingClientRect();
      const style = getComputedStyle(title);
      const picker = document.querySelector('.dti-artwork-picker');
      const pickerRect = picker.getBoundingClientRect();
      const uploadAction = picker.querySelector('.dti-artwork-picker__action');
      const face = [...document.fonts].find((font) => font.family.replaceAll('"', '') === 'Ridaos Anybody' && font.style === 'italic');
      const input = picker.querySelector('input[type=file]');
      return { viewport: innerWidth, documentWidth: document.documentElement.scrollWidth, text: title.getAttribute('aria-label'), inkLeft: ink.left, inkRight: ink.right, titleRight: title.getBoundingClientRect().right, fontSize: style.fontSize, weight: style.fontWeight, stretch: style.fontStretch, axes: style.fontVariationSettings, fontStatus: face?.status ?? 'missing', pickerLeft: pickerRect.left, pickerRight: pickerRect.right, pickerWidth: pickerRect.width, actionHeight: uploadAction.getBoundingClientRect().height, hasAccessibleDescription: Boolean(input.getAttribute('aria-describedby') && document.getElementById(input.getAttribute('aria-describedby'))) };
    })()`)
    assert.equal(metrics.viewport, width, `Viewport CSS incorrecto para ${width}px`)
    assert.equal(metrics.text, 'RIDAOS PRINT', `Titular incorrecto en ${width}px`)
    assert.ok(metrics.documentWidth <= width, `La página desborda ${width}px: ${metrics.documentWidth}px`)
    assert.ok(metrics.inkLeft >= 0 && metrics.inkRight <= width, `El titular se recorta en ${width}px`)
    assert.ok(metrics.inkRight <= metrics.titleRight + 0.5, `El texto supera su bloque en ${width}px`)
    assert.equal(metrics.weight, '900')
    assert.equal(metrics.stretch, '150%')
    assert.equal(metrics.fontStatus, 'loaded', `Anybody no cargó en ${width}px`)
    assert.ok(metrics.pickerWidth > 0 && metrics.pickerLeft >= 0 && metrics.pickerRight <= width, `El área de subida se desborda en ${width}px`)
    assert.ok(metrics.actionHeight >= 48, `La acción de subida no alcanza 48px en ${width}px`)
    assert.ok(metrics.hasAccessibleDescription, `Falta la descripción accesible del selector en ${width}px`)
    viewportResults.push({ requested: width, ...metrics })
  }

  const desktopResults = []
  for (const width of [681, 768, 900, 1024, 1440]) {
    await send('Emulation.setDeviceMetricsOverride', { width, height: 900, deviceScaleFactor: 1, mobile: true })
    const metrics = await evaluate(`(() => {
      const title = document.querySelector('.dti-brand-title');
      const range = document.createRange(); range.selectNodeContents(title);
      const ink = range.getBoundingClientRect();
      const style = getComputedStyle(title);
      return { viewport: innerWidth, documentWidth: document.documentElement.scrollWidth, textRight: ink.right, titleRight: title.getBoundingClientRect().right, fontSize: style.fontSize };
    })()`)
    assert.equal(metrics.viewport, width, `Viewport desktop incorrecto para ${width}px`)
    assert.ok(metrics.documentWidth <= width, `La página desktop desborda ${width}px`)
    assert.ok(metrics.textRight <= metrics.titleRight + 0.5, `El titular invade el visual en ${width}px`)
    desktopResults.push({ requested: width, ...metrics })
  }

  await send('Emulation.setDeviceMetricsOverride', { width: 390, height: 844, deviceScaleFactor: 1, mobile: true })
  await send('Emulation.setEmulatedMedia', { features: [{ name: 'prefers-reduced-motion', value: 'reduce' }] })
  const reducedMotionDuration = await evaluate(`getComputedStyle(document.querySelector('.dti-artwork-picker')).transitionDuration`)
  assert.equal(reducedMotionDuration, '0s', 'La selección de archivo debe respetar movimiento reducido')
  await send('Emulation.setEmulatedMedia', { features: [] })
  await evaluate(`document.querySelector('#dti-artwork-step').scrollIntoView({ behavior: 'instant', block: 'start' })`)
  await new Promise((resolve) => setTimeout(resolve, 350))
  const uploadScreenshot = await send('Page.captureScreenshot', { format: 'png', fromSurface: true, captureBeyondViewport: false })
  const uploadScreenshotPath = path.join(root, 'docs', 'artifacts', 'dti-artwork-upload-390.png')
  await mkdir(path.dirname(uploadScreenshotPath), { recursive: true })
  await writeFile(uploadScreenshotPath, Buffer.from(uploadScreenshot.data, 'base64'))
  await send('DOM.enable')
  const documentRoot = await send('DOM.getDocument', { depth: -1 })
  const fileInput = await send('DOM.querySelector', { nodeId: documentRoot.root.nodeId, selector: '#artwork-upload-dtf_meter' })
  assert.ok(fileInput.nodeId, 'No se encontró el selector de archivos DTI')
  await evaluate(`document.querySelector('#artwork-upload-dtf_meter').focus()`)
  const focusState = await evaluate(`(() => { const picker = document.querySelector('.dti-artwork-picker'); const style = getComputedStyle(picker); return { focusVisible: picker.matches(':focus-within'), outlineWidth: style.outlineWidth, outlineStyle: style.outlineStyle } })()`)
  assert.equal(focusState.focusVisible, true, 'El selector debe mostrar el anillo de foco del teclado')
  assert.equal(focusState.outlineWidth, '2px')
  assert.equal(focusState.outlineStyle, 'solid')
  const localReviewSvg = path.join(chromeProfile, 'local-review-example.svg')
  await writeFile(localReviewSvg, '<svg xmlns="http://www.w3.org/2000/svg" width="32" height="32"><rect width="32" height="32" fill="#d2f835"/></svg>', 'utf8')
  await send('DOM.setFileInputFiles', { files: [localReviewSvg], nodeId: fileInput.nodeId })
  const reviewDeadline = Date.now() + 5000
  let reviewState = ''
  while (Date.now() < reviewDeadline) {
    reviewState = await evaluate(`document.querySelector('.dti-upload-guidance__state')?.innerText ?? ''`)
    if (reviewState.includes('Revisión profesional pendiente')) break
    await new Promise((resolve) => setTimeout(resolve, 100))
  }
  assert.match(reviewState, /Revisión profesional pendiente/, 'SVG debe quedar como revisión profesional pendiente')
  const reviewCopy = await evaluate(`document.querySelector('.dti-upload-guidance')?.innerText ?? ''`)
  assert.match(reviewCopy, /vista previa local es orientativa/i, 'La vista previa local debe identificarse como orientativa')
  assert.match(reviewCopy, /Ningún archivo está aprobado/i, 'La interfaz no debe presentar archivos como aprobados')

  tempComparisonPath = path.join(root, 'public', comparisonName)
  await writeFile(tempComparisonPath, comparisonHtml, 'utf8')
  await send('Page.navigate', { url: `${origin}/${comparisonName}` })
  await new Promise((resolve) => setTimeout(resolve, 400))
  await evaluate(`document.fonts.load('900 60px Anybody').then(()=>document.fonts.load('italic 900 60px Anybody')).then(()=>document.fonts.load('900 60px Saira')).then(()=>document.fonts.load('400 60px "Archivo Black"'))`, true)
  const comparisonPath = path.join(root, 'docs', 'artifacts', 'dti-font-comparison-390.png')
  await mkdir(path.dirname(comparisonPath), { recursive: true })
  const comparisonImage = await send('Page.captureScreenshot', { format: 'png', fromSurface: true, captureBeyondViewport: true })
  await writeFile(comparisonPath, Buffer.from(comparisonImage.data, 'base64'))

  await send('Page.navigate', { url: `${origin}/#/producto/dti-por-metro` })
  const landingDeadline = Date.now() + 15000
  while (Date.now() < landingDeadline && !await evaluate(`Boolean(document.querySelector('.dti-brand-title'))`)) {
    await new Promise((resolve) => setTimeout(resolve, 100))
  }
  await evaluate(`document.fonts.load('italic 900 60px "Ridaos Anybody"')`, true)
  const landingImage = await send('Page.captureScreenshot', { format: 'png', fromSurface: true, captureBeyondViewport: false })
  await writeFile(path.join(root, 'docs', 'artifacts', 'dti-landing-type-390.png'), Buffer.from(landingImage.data, 'base64'))
  await send('Emulation.clearDeviceMetricsOverride')

  console.log(JSON.stringify({ status: 'PASS', viewportResults, desktopResults, artworkStates: [{ format: 'SVG', state: reviewState, serverUploadCreated: false }], reducedMotion: 'PASS', screenshots: ['docs/artifacts/dti-font-comparison-390.png', 'docs/artifacts/dti-landing-type-390.png', 'docs/artifacts/dti-artwork-upload-390.png'] }, null, 2))
} finally {
  if (tempComparisonPath) await rm(tempComparisonPath, { force: true })
  if (socket?.readyState === WebSocket.OPEN) socket.close()
  chrome.kill()
  await new Promise((resolve) => setTimeout(resolve, 150))
  const temporaryRoot = path.resolve(os.tmpdir())
  if (path.resolve(chromeProfile).startsWith(`${temporaryRoot}${path.sep}`)) {
    await rm(chromeProfile, { recursive: true, force: true })
  }
}
