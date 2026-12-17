import assert from 'node:assert/strict'
import { spawn, spawnSync } from 'node:child_process'
import { mkdir, mkdtemp, readFile, rm, writeFile } from 'node:fs/promises'
import os from 'node:os'
import path from 'node:path'

// Build with VITE_PHASE11B_AUTOMOTIVE=1 before running this local-only check.
// Set CHROME_PATH for another Chromium binary. --record also saves transition frames.
const sleep = ms => new Promise(resolve => setTimeout(resolve, ms))
const stopChild = child => new Promise(resolve => {
  if (!child || child.exitCode !== null) { resolve(); return }
  const timeout = setTimeout(resolve, 5000)
  child.once('exit', () => { clearTimeout(timeout); resolve() })
  child.kill()
})
const origin = 'http://127.0.0.1:5198'
const out = path.resolve('dist-review/phase-12b-qa-2026-12-17')
const record = process.argv.includes('--record')
const profile = await mkdtemp(path.join(os.tmpdir(), 'ridaos-carousel-qa-'))
await mkdir(out, { recursive: true })
const server = spawn(process.execPath, ['node_modules/vite/bin/vite.js', 'preview', '--host', '127.0.0.1', '--port', '5198', '--strictPort'], {
  env: { ...process.env, RIDAOS_PRIVATE_ASSET_REVIEW: '1' }, stdio: 'ignore', windowsHide: true,
})
let browser, socket, closeBrowser
try {
  let ready = false
  for (let i = 0; i < 150; i++) {
    try { if ((await fetch(origin)).ok) { ready = true; break } } catch { /* starting */ }
    if (server.exitCode !== null) break
    await sleep(100)
  }
  assert.ok(ready, 'Local preview did not start')
  assert.equal((await fetch(origin + '/__private-review-original/vehicle-01-mobile.webp')).status, 200)
  browser = spawn(process.env.CHROME_PATH || String.raw`C:\Program Files (x86)\Microsoft\Edge\Application\msedge.exe`, [
    '--headless=new', '--disable-gpu', '--no-first-run', '--no-default-browser-check',
    '--no-proxy-server', '--remote-debugging-port=0', `--user-data-dir=${profile}`, 'about:blank',
  ], { stdio: 'ignore', windowsHide: true })
  let debugPort
  for (let i = 0; i < 150; i++) {
    try { debugPort = Number((await readFile(path.join(profile, 'DevToolsActivePort'), 'utf8')).split('\n')[0]); break }
    catch { await sleep(100) }
  }
  assert.ok(debugPort, 'Chromium debugging endpoint unavailable')
  closeBrowser = async () => {
    const version = await (await fetch(`http://127.0.0.1:${debugPort}/json/version`)).json()
    const control = new WebSocket(version.webSocketDebuggerUrl)
    await new Promise((resolve, reject) => {
      control.addEventListener('open', resolve, { once: true })
      control.addEventListener('error', reject, { once: true })
    })
    control.send(JSON.stringify({ id: 1, method: 'Browser.close' }))
    await sleep(250)
    control.close()
  }
  const targets = await (await fetch(`http://127.0.0.1:${debugPort}/json`)).json()
  socket = new WebSocket(targets.find(target => target.type === 'page').webSocketDebuggerUrl)
  await new Promise((resolve, reject) => {
    socket.addEventListener('open', resolve, { once: true })
    socket.addEventListener('error', reject, { once: true })
  })
  let id = 0
  const pending = new Map()
  const errors = []
  const failedRequests = []
  socket.addEventListener('message', event => {
    const msg = JSON.parse(event.data)
    if (msg.method === 'Runtime.exceptionThrown') errors.push(msg.params.exceptionDetails.exception?.description || msg.params.exceptionDetails.text)
    if (msg.method === 'Runtime.consoleAPICalled' && msg.params.type === 'error') errors.push(msg.params.args.map(arg => arg.value ?? arg.description).join(' '))
    if (msg.method === 'Network.loadingFailed' && !msg.params.canceled) failedRequests.push(msg.params.errorText)
    const task = pending.get(msg.id)
    if (task) {
      pending.delete(msg.id)
      msg.error ? task.reject(msg.error) : task.resolve(msg.result)
    }
  })
  const send = (method, params = {}) => new Promise((resolve, reject) => {
    const key = ++id
    const timeout = setTimeout(() => { pending.delete(key); reject(new Error(`CDP timeout: ${method}`)) }, 30000)
    pending.set(key, {
      resolve: value => { clearTimeout(timeout); resolve(value) },
      reject: error => { clearTimeout(timeout); reject(error) },
    })
    socket.send(JSON.stringify({ id: key, method, params }))
  })
  const evaluate = async expression => {
    const result = await send('Runtime.evaluate', { expression, returnByValue: true, awaitPromise: true })
    if (result.exceptionDetails) throw new Error(result.exceptionDetails.exception?.description || result.exceptionDetails.text)
    return result.result.value
  }
  const wait = async expression => {
    for (let i = 0; i < 200; i++) { if (await evaluate(expression)) return; await sleep(100) }
    throw new Error(`Timeout: ${expression}`)
  }
  const root = '[data-automotive-carousel]'
  const stage = '[data-carousel-stage]'
  const title = '[data-carousel-title]'
  const next = '[data-carousel-next]'
  const prev = '[data-carousel-prev]'
  const vehicle = '[data-carousel-vehicle]'
  const click = selector => evaluate(`document.querySelector(${JSON.stringify(selector)}).click()`)
  const selected = () => evaluate(`document.querySelector(${JSON.stringify(title)}).textContent.trim()`)
  const key = async value => {
    const codes = { ArrowLeft: 37, ArrowRight: 39, Tab: 9, Enter: 13, Space: 32 }
    const code = value === 'Space' ? 'Space' : value
    const keyValue = value === 'Space' ? ' ' : value
    const windowsVirtualKeyCode = codes[value]
    await send('Input.dispatchKeyEvent', { type: 'keyDown', key: keyValue, code, windowsVirtualKeyCode })
    await send('Input.dispatchKeyEvent', { type: 'keyUp', key: keyValue, code, windowsVirtualKeyCode })
  }
  await send('Page.enable')
  await send('Runtime.enable')
  await send('Network.enable')
  if (process.argv.includes('--motion')) {
    await send('Page.navigate', { url: `${origin}/#/` })
    await wait('!!document.querySelector("main h1")')
    const nativeViewTransition = await evaluate('typeof document.startViewTransition === "function"')
    await evaluate(`(()=>{const original=document.startViewTransition?.bind(document);window.__ridaosMotion={calls:0};if(original){Object.defineProperty(document,'startViewTransition',{configurable:true,value:update=>{window.__ridaosMotion.calls++;return original(update)}})}})()`)
    const title = () => evaluate('document.querySelector("main h1")?.textContent.trim() || ""')
    const go = async route => {
      const before = await title()
      await evaluate(`location.hash=${JSON.stringify('#' + route)}`)
      await wait(`location.hash===${JSON.stringify('#' + route)}&&!!document.querySelector('main h1')&&document.querySelector('main h1').textContent.trim()!==${JSON.stringify(before)}`)
    }
    await go('/producto/rotulacion-furgonetas')
    assert.ok(await evaluate('!!document.querySelector(".route-transition-content--signature")'), 'Editorial entry reveal missing')
    assert.ok(await evaluate('document.querySelector(".site-header .ridaos-nav__logo img")?.src.endsWith("ridaos-logo-white.svg")'), 'Original SVG wordmark missing')
    await go('/servicios/ppf')
    const callsAfterCommercial = await evaluate('window.__ridaosMotion.calls')
    assert.ok(nativeViewTransition ? callsAfterCommercial >= 1 : callsAfterCommercial === 0, 'Unexpected native view transition count')
    await evaluate('history.back()')
    await wait('location.hash==="#/producto/rotulacion-furgonetas"')
    await wait('document.querySelector("main h1")?.textContent.trim().length>0')
    await evaluate('history.forward()')
    await wait('location.hash==="#/servicios/ppf"')
    await wait('document.querySelector("main h1")?.textContent.trim().length>0')
    const beforeCheckoutCalls = await evaluate('window.__ridaosMotion.calls')
    await go('/checkout')
    assert.equal(await evaluate('window.__ridaosMotion.calls'), beforeCheckoutCalls, 'Checkout was included in the branded transition')
    await send('Emulation.setEmulatedMedia', { features: [{ name: 'prefers-reduced-motion', value: 'reduce' }] })
    await go('/')
    assert.equal(await evaluate('window.__ridaosMotion.calls'), beforeCheckoutCalls, 'Reduced motion did not bypass the branded transition')
    await send('Emulation.setEmulatedMedia', { features: [{ name: 'prefers-reduced-motion', value: 'no-preference' }] })
    await writeFile(path.join(out, 'signature-motion.json'), JSON.stringify({ status: 'PASS', nativeViewTransition, transitionCalls: callsAfterCommercial, browserBackForward: 'PASS', checkoutExcluded: 'PASS', reducedMotion: 'PASS', logo: 'original SVG preserved' }, null, 2))
    assert.deepEqual(errors, [], 'Browser console errors')
    assert.deepEqual(failedRequests, [], 'Failed browser requests')
    console.log(JSON.stringify({ status: 'PASS', nativeViewTransition, transitionCalls: callsAfterCommercial, browserBackForward: 'PASS', checkoutExcluded: 'PASS', reducedMotion: 'PASS' }))
  } else if (process.argv.includes('--visual-captures')) {
    const routes = [
      '/', '/catalogo', '/portafolio',
      '/producto/dti-por-metro', '/producto/rotulacion-furgonetas', '/producto/pegatinas-personalizadas',
      '/producto/tarjetas-visita', '/producto/flyers-personalizados', '/producto/vinilo-impreso',
      '/producto/textil-personalizado', '/catalogo/textil', '/catalogo/tarjetas', '/catalogo/flyers',
      '/catalogo/dti', '/catalogo/vinilo-impreso', '/catalogo/pegatinas', '/catalogo/rotulacion',
      '/servicios/carteleria', '/servicios/neones', '/servicios/wrapping', '/servicios/ppf',
      '/servicios/rotulacion-comercial', '/servicios/escaparates', '/servicios/lonas-carteleria',
      '/servicios/diseno-grafico', '/presupuesto', '/guia', '/upload', '/carrito', '/checkout',
      '/mi-cuenta', '/mi-cuenta/pedidos', '/mi-cuenta/pedidos/demo', '/mi-cuenta/archivos',
      '/contacto', '/ayuda', '/legal',
    ]
    const widths = [390, 1440]
    const audit = []
    await send('Page.navigate', { url: `${origin}/#/ayuda` })
    await wait('!!document.querySelector("main h1")')
    await send('Emulation.setEmulatedMedia', { features: [{ name: 'prefers-reduced-motion', value: 'reduce' }] })
    for (const width of widths) {
      await send('Emulation.setDeviceMetricsOverride', { width, height: 900, deviceScaleFactor: 1, mobile: width < 700 })
      for (const route of routes) {
        await evaluate('Boolean(window.__ridaosPreviousCaptureHeading = document.querySelector("main h1"))')
        await evaluate('window.__ridaosPreviousCaptureText = document.querySelector("main h1")?.textContent.trim() || ""')
        await evaluate(`location.hash = ${JSON.stringify('#' + route)}`)
        const headingChanged = route === '/upload'
          ? `!!document.querySelector('main h1')`
          : `(document.querySelector('main h1') !== window.__ridaosPreviousCaptureHeading || document.querySelector('main h1')?.textContent.trim() !== window.__ridaosPreviousCaptureText)`
        await wait(`location.hash === ${JSON.stringify('#' + route)} && !!document.querySelector('main h1') && ${headingChanged}`)
        if (route === '/producto/rotulacion-furgonetas') {
          await wait(`(()=>{const image=document.querySelector('[data-carousel-vehicle][data-active="true"] img');return Boolean(image?.complete&&image.naturalWidth>0)})()`)
        }
        await wait('document.fonts.status === "loaded"')
        if (route.startsWith('/catalogo/')) {
          const brokenHeroWords = await evaluate(`(()=>{const title=document.querySelector('.storefront-category-hero__header .section-title');if(!title)return ['missing category hero: '+(document.querySelector('main h1')?.textContent.trim()||'no h1')];const bounds=title.getBoundingClientRect();const lineHeight=parseFloat(getComputedStyle(title).lineHeight);return [...title.querySelectorAll('.text-word')].filter(word=>{const rect=word.getBoundingClientRect();return rect.height>lineHeight*1.25||rect.left<bounds.left-1||rect.right>bounds.right+1}).map(word=>word.textContent.trim())})()`)
          assert.deepEqual(brokenHeroWords, [], `Category hero words must stay intact within the title at ${width}px: ${JSON.stringify(brokenHeroWords)}`)
        }
        if (route.startsWith('/producto/')) {
          const falseConfirmationToast = await evaluate(`Array.from(document.querySelectorAll('.live-toast')).some(toast => toast.querySelector('strong')?.textContent.trim() === 'Archivo confirmado' && !document.querySelector('input[type="file"]')?.files?.length)`)
          assert.equal(falseConfirmationToast, false, `An empty artwork field must not announce confirmation on ${route}`)
        }
        const geometry = await evaluate('(()=>({title:document.querySelector("main h1")?.textContent.trim(),overflow:document.documentElement.scrollWidth>document.documentElement.clientWidth,scrollWidth:document.documentElement.scrollWidth,clientWidth:document.documentElement.clientWidth,height:document.documentElement.scrollHeight,images:document.querySelectorAll("main img").length,brokenImages:Array.from(document.querySelectorAll("main img")).filter(image=>image.getAttribute("src")&&image.complete&&image.naturalWidth===0).map(image=>image.currentSrc||image.src)}))()')
        const metrics = await send('Page.getLayoutMetrics')
        const screenshot = await send('Page.captureScreenshot', { format: 'png', captureBeyondViewport: true, clip: { x: 0, y: 0, width: metrics.cssContentSize.width, height: metrics.cssContentSize.height, scale: 1 } })
        const slug = route === '/' ? 'home' : route.slice(1).replaceAll('/', '-')
        const filename = `${slug}-${width}.png`
        await writeFile(path.join(out, filename), Buffer.from(screenshot.data, 'base64'))
        assert.ok(geometry.title && !geometry.overflow, `Invalid visual layout ${route} at ${width}: ${JSON.stringify(geometry)}`)
        audit.push({ route, width, ...geometry, axe: 'not run in capture pass', screenshot: filename })
        console.log(`Captured ${route} at ${width}px`)
      }
    }
    await writeFile(path.join(out, 'visual-captures.json'), JSON.stringify({ status: 'PASS', audit, errors, failedRequests }, null, 2))
    assert.deepEqual(errors, [], 'Browser console errors')
    assert.deepEqual(failedRequests, [], 'Failed browser requests')
    console.log(JSON.stringify({ status: 'PASS', captures: audit.length }))
  } else if (process.argv.includes('--commercial')) {
    const routes = [
      '/', '/catalogo', '/portafolio',
      '/producto/dti-por-metro', '/producto/rotulacion-furgonetas', '/producto/pegatinas-personalizadas',
      '/producto/tarjetas-visita', '/producto/flyers-personalizados', '/producto/vinilo-impreso',
      '/producto/textil-personalizado', '/catalogo/textil', '/catalogo/tarjetas', '/catalogo/flyers',
      '/catalogo/dti', '/catalogo/vinilo-impreso', '/catalogo/pegatinas', '/catalogo/rotulacion',
      '/servicios/carteleria', '/servicios/neones', '/servicios/wrapping', '/servicios/ppf',
      '/servicios/rotulacion-comercial', '/servicios/escaparates', '/servicios/lonas-carteleria',
      '/servicios/diseno-grafico', '/presupuesto', '/guia', '/upload', '/carrito', '/checkout',
      '/mi-cuenta', '/mi-cuenta/pedidos', '/mi-cuenta/pedidos/demo', '/mi-cuenta/archivos',
      '/contacto', '/ayuda', '/legal',
    ]
    const routeArgument = process.argv.indexOf('--route')
    const widthArgument = process.argv.indexOf('--width')
    const selectedRoutes = routeArgument >= 0 ? routes.filter(route => route === process.argv[routeArgument + 1]) : routes
    const selectedWidths = widthArgument >= 0 ? [Number(process.argv[widthArgument + 1])] : [320, 375, 390, 768, 1024, 1440, 1920]
    const audit = []
    const axeFindings = []
    const axeSource = await readFile('node_modules/axe-core/axe.min.js', 'utf8')
    await send('Page.navigate', { url: `${origin}/#/ayuda` })
    await wait('!!document.querySelector("main h1")')
    await send('Emulation.setEmulatedMedia', { features: [{ name: 'prefers-reduced-motion', value: 'reduce' }] })
    for (const width of selectedWidths) {
      await send('Emulation.setDeviceMetricsOverride', { width, height: 900, deviceScaleFactor: 1, mobile: width < 700 })
      for (const route of selectedRoutes) {
        await evaluate('Boolean(window.__ridaosPreviousHeading = document.querySelector("main h1"))')
        await evaluate('window.__ridaosPreviousHeadingText = document.querySelector("main h1")?.textContent.trim() || ""')
        await evaluate(`location.hash = ${JSON.stringify('#' + route)}`)
        const headingChanged = route === '/upload'
          ? `!!document.querySelector('main h1')`
          : `(document.querySelector('main h1') !== window.__ridaosPreviousHeading || document.querySelector('main h1')?.textContent.trim() !== window.__ridaosPreviousHeadingText)`
        await wait(`location.hash === ${JSON.stringify('#' + route)} && !!document.querySelector('main h1') && (${headingChanged})`)
        const result = await evaluate(`(()=>{const main=document.querySelector('main');const h=main.querySelector('h1');return {title:h.textContent.trim(),overflow:document.documentElement.scrollWidth>document.documentElement.clientWidth,details:main.querySelectorAll('.commercial-disclosure').length,links:main.querySelectorAll('a[href*="presupuesto"]').length,height:Math.round(main.getBoundingClientRect().height)}})()`)
        assert.ok(result.title && !result.overflow, `Invalid commercial layout ${route} at ${width}: ${JSON.stringify(result)}`)
        if (route.startsWith('/catalogo/')) {
          const brokenHeroWords = await evaluate(`(()=>{const title=document.querySelector('.storefront-category-hero__header .section-title');if(!title)return ['missing category hero'];const bounds=title.getBoundingClientRect();const lineHeight=parseFloat(getComputedStyle(title).lineHeight);return [...title.querySelectorAll('.text-word')].filter(word=>{const rect=word.getBoundingClientRect();return rect.height>lineHeight*1.25||rect.left<bounds.left-1||rect.right>bounds.right+1}).map(word=>word.textContent.trim())})()`)
          assert.deepEqual(brokenHeroWords, [], `Category hero words must stay intact within the title at ${width}px: ${JSON.stringify(brokenHeroWords)}`)
          result.categoryHeroWords = 'PASS'
        }
        if (route === '/catalogo') {
          const catalogDisclosure = await evaluate(`(()=>{const all=[...document.querySelectorAll('.catalog-category-disclosure')];const first=all.find(item=>!item.open&&item.querySelectorAll('.catalog-product-card').length>0);if(!first)return {count:all.length,opened:false,items:0};first.querySelector('summary').click();return {count:all.length,opened:first.open,items:first.querySelectorAll('.catalog-product-card').length}})()`)
          assert.ok(catalogDisclosure.count === 3 && catalogDisclosure.opened && catalogDisclosure.items > 0, `Catalog family disclosure failed at ${width}: ${JSON.stringify(catalogDisclosure)}`)
          assert.equal(await evaluate('Array.from(document.querySelectorAll(".catalog-category-disclosure__count")).some(item=>item.textContent.includes("0 opciones"))'), false, 'Empty catalog group should not be shown')
          await evaluate(`document.querySelector('.catalog-category-disclosure[open] summary').click()`)
          result.catalogGroups = catalogDisclosure.count
          result.catalogItemsInDisclosure = catalogDisclosure.items
        }
        if (route === '/presupuesto' && width >= 360 && width <= 760) {
          const columns = await evaluate(`getComputedStyle(document.querySelector('.service-selector-grid')).gridTemplateColumns.split(' ').length`)
          assert.equal(columns, 2, `Quote selector should use two compact columns at ${width}px`)
        }
        if (route === '/producto/pegatinas-personalizadas' && width === 390) {
          const shape = `Array.from(document.querySelectorAll('[data-product-option-section]')).find(item=>item.querySelector('.product-option-section__heading')?.textContent.includes('Forma y corte'))`
          assert.equal(await evaluate(`(${shape})?.open`), false, 'Secondary option panels should start collapsed')
          await evaluate(`(${shape})?.querySelector('summary')?.click()`)
          await wait(`(${shape})?.open===true`)
          await evaluate(`Array.from((${shape})?.querySelectorAll('[role="radio"]')??[]).find(option=>option.textContent.includes('Rectangular'))?.click()`)
          await wait(`(${shape})?.querySelector('[role="radio"][aria-checked="true"]')?.textContent.includes('Rectangular')`)
          assert.equal(await evaluate(`(${shape})?.open`), true, 'An option selection should not collapse its panel')
          await evaluate(`(${shape})?.querySelector('summary')?.click()`)
          await wait(`(${shape})?.open===false`)
          const template = 'document.querySelector(".template-download-disclosure")'
          assert.equal(await evaluate(`${template}?.open`), false, 'Template details should start collapsed')
          await evaluate(`${template}?.querySelector('summary')?.click()`)
          await wait(`${template}?.open===true`)
          assert.ok(await evaluate(`${template}?.querySelector('.template-guide-panel')!==null`), 'Expanded template details should retain the full guide')
          await evaluate(`${template}?.querySelector('summary')?.click()`)
          await wait(`${template}?.open===false`)
          result.configDisclosure = 'PASS'
          result.templateDisclosure = 'PASS'
        }
        if (route === '/' && width <= 700) {
          const homeGroups = await evaluate(`(()=>{const s=document.querySelectorAll('.home-services__collection--disclosure');const cards=document.querySelectorAll('.home-service-card');const summaries=[...s].map(x=>x.querySelector('summary'));return {groups:s.length,closed:[...s].filter(x=>!x.open).length,cards:cards.length,summaries:summaries.every(Boolean)}})()`)
          assert.deepEqual(homeGroups, { groups: 2, closed: 2, cards: 11, summaries: true }, 'Home should retain all services while grouping secondary families into accessible disclosures')
          await evaluate(`document.querySelector('.home-services__collection--disclosure summary').focus()`)
          await key('Space')
          assert.equal(await evaluate(`document.querySelector('.home-services__collection--disclosure').open`), true, 'Home disclosures should expand with keyboard Space')
          await key('Space')
          assert.equal(await evaluate(`document.querySelector('.home-services__collection--disclosure').open`), false, 'Home disclosures should collapse with keyboard Space')
          const expandedServices = await evaluate(`(()=>{document.querySelectorAll('.home-services__collection--disclosure').forEach(x=>x.open=true);return {groups:[...document.querySelectorAll('.home-services__collection--disclosure')].filter(x=>x.open).length,cards:document.querySelectorAll('.home-service-card').length}})()`)
          assert.deepEqual(expandedServices, { groups: 2, cards: 11 }, 'All home service cards should remain available when panels expand')
          await evaluate(`document.querySelectorAll('.home-services__collection--disclosure').forEach(x=>x.open=false)`)
          if (width === 390) {
            const pageHeight = await evaluate('document.documentElement.scrollHeight')
            assert.ok(pageHeight < 4200, `Home mobile page should avoid excessive stacking after grouping (${pageHeight}px)`)
          }
        }
        if (result.details) {
          const opened = await evaluate(`(()=>{const d=document.querySelector('.commercial-disclosure');d.querySelector('summary').click();return d.open})()`)
          assert.ok(opened, `Disclosure failed ${route}`)
        }
        if (width === 390 || width === 1440) {
          if (!await evaluate('typeof axe !== "undefined"')) await evaluate(axeSource)
          const axe = await evaluate(`axe.run(document,{runOnly:{type:'tag',values:['wcag2a','wcag2aa','wcag21a','wcag21aa']}}).then(result=>({violations:result.violations.map(item=>({id:item.id,impact:item.impact,nodes:item.nodes.length})),incomplete:result.incomplete.map(item=>({id:item.id,impact:item.impact,nodes:item.nodes.length,sample:item.nodes.slice(0,2).map(node=>({target:node.target,html:node.html.slice(0,180)}))}))}))`)
          axeFindings.push({ route, width, ...axe })
          assert.deepEqual(axe.violations, [], `Axe violations at ${route} / ${width}px: ${JSON.stringify(axe.violations)}`)
        }
        audit.push({ route, width, ...result })
      }
    }
    await writeFile(path.join(out, 'commercial-audit.json'), JSON.stringify({ status: 'PASS', audit, axeFindings, errors, failedRequests }, null, 2))
    assert.deepEqual(errors, [], 'Browser console errors')
    assert.deepEqual(failedRequests, [], 'Failed browser requests')
    console.log(JSON.stringify({ status: 'PASS', checks: audit.length }))
  } else {
  const results = []
  let laboratory
  await send('Page.navigate', { url: `${origin}/#/producto/rotulacion-furgonetas` })
  await wait(`!!document.querySelector(${JSON.stringify(root)})`)
  if (!process.argv.includes('--compact')) {
  for (const width of [320, 375, 390, 768, 1024, 1440, 1920]) {
    await send('Emulation.setDeviceMetricsOverride', { width, height: 900, deviceScaleFactor: 1, mobile: width < 600 })
    await send('Emulation.setEmulatedMedia', { features: [{ name: 'prefers-reduced-motion', value: 'no-preference' }] })
    await evaluate('window.scrollTo(0,0)')
    await sleep(250)
    await wait(`!!document.querySelector(${JSON.stringify(root)})`)
    await wait(`Array.from(document.querySelectorAll(${JSON.stringify(stage + ' img')})).some(i=>i.complete && i.naturalWidth>0)`)
    assert.ok(await evaluate('document.documentElement.scrollWidth <= innerWidth'), `Horizontal overflow at ${width}`)
    if (width === 390) {
      await evaluate(`document.querySelector(${JSON.stringify(stage)}).scrollIntoView({block:'center',behavior:'instant'})`)
      const mobileRect = await evaluate(`(()=>{const r=document.querySelector(${JSON.stringify(stage)}).getBoundingClientRect();return {x:r.x+scrollX,y:r.y+scrollY,width:r.width,height:r.height,scale:1}})()`)
      const mobileShot = await send('Page.captureScreenshot', { format: 'png', clip: mobileRect, captureBeyondViewport: true })
      await writeFile(path.join(out, 'mobile-stage.png'), Buffer.from(mobileShot.data, 'base64'))
    }
    if (width === 1440) {
      laboratory = await evaluate(`(()=>{const r=performance.getEntriesByType('resource');const n=performance.getEntriesByType('navigation')[0];return {navigationMs:Math.round(n.duration),resources:r.length,transferBytes:r.reduce((s,e)=>s+e.transferSize,0),imageBytes:r.filter(e=>/\\.webp/.test(e.name)).reduce((s,e)=>s+e.transferSize,0),javascriptBytes:r.filter(e=>/\\.js(?:\\?|$)/.test(e.name)).reduce((s,e)=>s+e.transferSize,0)}})()`)
    }
    assert.ok(await evaluate(`!!document.querySelector('.vehicle-matrix')`), 'Independent configurator missing')
    assert.equal(await evaluate("document.querySelectorAll('.vehicle-matrix__cell').length"), 16)
    const names = [await selected()]
    for (let i = 0; i < 12; i++) {
      await click(next)
      await sleep(90)
      const current = await selected()
      if (i < 11) names.push(current)
    }
    assert.equal(new Set(names).size, 12, `Expected 12 unique designs at ${width}`)
    assert.equal(await selected(), names[0], 'Forward wrap failed')
    await click(prev)
    assert.equal(await selected(), names[11], 'Reverse wrap failed')
    if (width > 700) {
      await evaluate(`document.querySelector(${JSON.stringify(next)}).focus()`)
      await key('ArrowRight')
      assert.equal(await selected(), names[0], 'Keyboard forward failed')
      await key('ArrowLeft')
      assert.equal(await selected(), names[11], 'Keyboard reverse failed')
    } else {
      assert.ok(await evaluate(`getComputedStyle(document.querySelector('.automotive-hero__mobile-select')).display !== 'none'`), 'Mobile selector missing')
      assert.ok(await evaluate(`getComputedStyle(document.querySelector(${JSON.stringify(next)})).display === 'none'`), 'Mobile arrows should be hidden')
    }
    const geometry = await evaluate(`(()=>{const r=document.querySelector(${JSON.stringify(stage)}).getBoundingClientRect();const probe=document.createElement('div');probe.style.cssText='position:fixed;height:100dvh;pointer-events:none';document.body.append(probe);const viewportHeight=probe.getBoundingClientRect().height;probe.remove();return {width:r.width,height:r.height,viewportWidth:document.documentElement.clientWidth,viewportHeight}})()`)
    assert.ok(Math.abs(geometry.width - geometry.viewportWidth) <= 1 && Math.abs(geometry.height - geometry.viewportHeight) <= 1, `Hero does not fill viewport: ${JSON.stringify(geometry)}`)
    await sleep(950)
    const decoded = await evaluate(`Promise.all(Array.from(document.querySelectorAll(${JSON.stringify(stage + ' img')})).map(i=>i.decode().then(()=>true).catch(()=>false)))`)
    assert.ok(decoded.length && decoded.every(Boolean), `Image decode failure at ${width}`)
    const nodes = await evaluate(`document.querySelectorAll(${JSON.stringify(vehicle)}).length`)
    assert.ok(nodes <= 5, `Too many vehicle nodes: ${nodes}`)
    results.push({ width, uniqueDesigns: names.length, decoded: decoded.length, nodes, overflow: false })
  }
  }
  const compactViewports = [
    { width: 1440, height: 500, mobile: false, output: 'automotive-short-desktop-1440x500.png' },
    { width: 667, height: 375, mobile: true, output: 'automotive-mobile-landscape-667x375.png' },
  ]
  for (const viewport of compactViewports) {
    await send('Emulation.setDeviceMetricsOverride', { width: viewport.width, height: viewport.height, deviceScaleFactor: 1, mobile: viewport.mobile })
    await wait(`!!document.querySelector(${JSON.stringify(root)}) && Math.abs(innerWidth-${viewport.width})<1`)
    await wait(`Math.abs(parseFloat(getComputedStyle(document.querySelector(${JSON.stringify(root)})).getPropertyValue('--auto-viewport-width'))-document.documentElement.clientWidth)<1`)
    const geometry = await evaluate(`(()=>{const stage=document.querySelector(${JSON.stringify(stage)}).getBoundingClientRect();return {width:stage.width,height:stage.height,viewportWidth:document.documentElement.clientWidth,viewportHeight:innerHeight,overflow:document.documentElement.scrollWidth>document.documentElement.clientWidth,intro:document.querySelector('.automotive-hero__intro').getBoundingClientRect().toJSON(),bar:document.querySelector('.automotive-hero__bar').getBoundingClientRect().toJSON()}})()`)
    assert.ok(Math.abs(geometry.width - geometry.viewportWidth) <= 1 && Math.abs(geometry.height - geometry.viewportHeight) <= 1, `Compact automotive hero does not fill viewport: ${JSON.stringify(geometry)}`)
    assert.equal(geometry.overflow, false, `Compact automotive hero overflows: ${JSON.stringify(geometry)}`)
    const screenshot = await send('Page.captureScreenshot', { format: 'png', captureBeyondViewport: true })
    await writeFile(path.join(out, viewport.output), Buffer.from(screenshot.data, 'base64'))
    results.push({ width: viewport.width, height: viewport.height, viewport: 'compact', overflow: geometry.overflow })
  }
  await send('Emulation.setDeviceMetricsOverride', { width: 1440, height: 900, deviceScaleFactor: 1, mobile: false })
  const activeTransform = () => evaluate(`getComputedStyle(document.querySelector(${JSON.stringify(vehicle + '[data-active="true"]')})).transform`)
  const before = await activeTransform()
  await click(next)
  await sleep(220)
  const mid = await activeTransform()
  assert.notEqual(mid, before, 'Vehicle did not travel during transition')
  const visible = await evaluate(`Array.from(document.querySelectorAll(${JSON.stringify(vehicle)})).filter(el=>getComputedStyle(el).visibility==='visible').length`)
  assert.equal(visible, 1, 'More than one vehicle is visible')
  await sleep(850)
  await send('Emulation.setTouchEmulationEnabled', { enabled: true, maxTouchPoints: 1 })
  await evaluate(`document.querySelector(${JSON.stringify(stage)}).scrollIntoView({block:'center',behavior:'instant'})`)
  const touchBox = await evaluate(`(()=>{const r=document.querySelector(${JSON.stringify(stage)}).getBoundingClientRect();return {x:r.x+r.width*.65,y:r.y+r.height*.5}})()`)
  const beforeSwipe = await selected()
  await send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [{ ...touchBox }] })
  await send('Input.dispatchTouchEvent', { type: 'touchMove', touchPoints: [{ x: touchBox.x - 110, y: touchBox.y }] })
  await send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] })
  await wait(`document.querySelector(${JSON.stringify(title)}).textContent.trim() !== ${JSON.stringify(beforeSwipe)}`)
  await send('Emulation.setTouchEmulationEnabled', { enabled: false })
  await sleep(850)
  await send('Emulation.setEmulatedMedia', { features: [{ name: 'prefers-reduced-motion', value: 'reduce' }] })
  await click(next)
  const reducedTitle = await selected()
  await sleep(900)
  assert.equal(await selected(), reducedTitle, 'Reduced-motion state unstable')
  await send('Emulation.setEmulatedMedia', { features: [{ name: 'prefers-reduced-motion', value: 'no-preference' }] })
  const axe = await readFile('node_modules/axe-core/axe.min.js', 'utf8')
  await evaluate(axe)
  const accessibility = await evaluate(`axe.run(document.querySelector(${JSON.stringify(root)}),{runOnly:{type:'tag',values:['wcag2a','wcag2aa','wcag21a','wcag21aa']}}).then(r=>r.violations.map(v=>({id:v.id,impact:v.impact,count:v.nodes.length})))`)
  assert.deepEqual(accessibility, [], 'Carousel accessibility violations')
  await evaluate(`document.querySelector(${JSON.stringify(stage)}).scrollIntoView({block:'center',behavior:'instant'})`)
  await sleep(200)
  const rect = await evaluate(`(()=>{const r=document.querySelector(${JSON.stringify(stage)}).getBoundingClientRect();return {x:r.x+scrollX,y:r.y+scrollY,width:r.width,height:r.height,scale:1}})()`)
  const capture = async (filename, format = 'png') => {
    const shot = await send('Page.captureScreenshot', { format, ...(format === 'jpeg' ? { quality: 75 } : {}), clip: rect, captureBeyondViewport: true })
    await writeFile(path.join(out, filename), Buffer.from(shot.data, 'base64'))
  }
  await capture('desktop-stage.png')
  if (record) {
    const frames = []
    for (const direction of ['next', 'prev']) {
      for (let i = 0; i < 3; i++) {
        await capture(`frame-${String(frames.length).padStart(3, '0')}.jpg`, 'jpeg')
        frames.push({ direction, elapsed: Date.now() })
      }
      await click(direction === 'next' ? next : prev)
      const start = Date.now()
      while (Date.now() - start < 1000) {
        await capture(`frame-${String(frames.length).padStart(3, '0')}.jpg`, 'jpeg')
        frames.push({ direction, elapsed: Date.now() })
        await sleep(40)
      }
    }
    await writeFile(path.join(out, 'frames.json'), JSON.stringify(frames, null, 2))
  }
  assert.deepEqual(errors, [], 'Browser console errors')
  assert.deepEqual(failedRequests, [], 'Failed browser requests')
  let recording = null
  if (record) {
    // Pillow is optional. The timestamped frames remain available without it.
    const python = [
      'from PIL import Image',
      'from pathlib import Path',
      'import json, sys',
      'p=Path(sys.argv[1])',
      'meta=json.loads((p/"frames.json").read_text())',
      'frames=[Image.open(p/("frame-%03d.jpg"%i)).convert("RGB") for i in range(len(meta))]',
      'frames=[im.resize((min(960,im.width),round(im.height*min(960,im.width)/im.width))) for im in frames]',
      'dur=[max(40, min(500,meta[i+1]["elapsed"]-meta[i]["elapsed"])) for i in range(len(meta)-1)]+[500]',
      'frames[0].save(p/"carousel-forward-reverse.gif",save_all=True,append_images=frames[1:],duration=dur,loop=0,optimize=False)',
    ].join('\n')
    const conversion = spawnSync(process.env.PYTHON || 'python', ['-c', python, out], { encoding: 'utf8', windowsHide: true })
    recording = conversion.status === 0 ? 'carousel-forward-reverse.gif' : 'frames only (Pillow unavailable)'
  }
  const report = { status: 'PASS', results, reducedMotion: 'PASS', accessibility, errors, failedRequests, laboratory, recording }
  await writeFile(path.join(out, 'results.json'), JSON.stringify(report, null, 2))
  console.log(JSON.stringify(report))
  }
} finally {
  try { await closeBrowser?.() } catch { /* browser may already have exited */ }
  socket?.close()
  await stopChild(browser)
  await stopChild(server)
  await rm(profile, { recursive: true, force: true, maxRetries: 20, retryDelay: 500 })
}
