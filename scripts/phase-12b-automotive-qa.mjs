import assert from 'node:assert/strict'
import { spawn, spawnSync } from 'node:child_process'
import { mkdir, mkdtemp, readFile, rm, writeFile } from 'node:fs/promises'
import os from 'node:os'
import path from 'node:path'

// Build with VITE_PHASE11B_AUTOMOTIVE=1 before running this local-only check.
// Set CHROME_PATH for another Chromium binary. --record also saves transition frames.
const sleep = ms => new Promise(resolve => setTimeout(resolve, ms))
const origin = 'http://127.0.0.1:5198'
const out = path.resolve('dist-review/phase-12b-qa')
const record = process.argv.includes('--record')
const profile = await mkdtemp(path.join(os.tmpdir(), 'ridaos-carousel-qa-'))
await mkdir(out, { recursive: true })
const server = spawn(process.execPath, ['node_modules/vite/bin/vite.js', 'preview', '--host', '127.0.0.1', '--port', '5198', '--strictPort'], {
  env: { ...process.env, RIDAOS_PRIVATE_ASSET_REVIEW: '1' }, stdio: 'ignore', windowsHide: true,
})
let browser, socket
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
  const key = async key => {
    await send('Input.dispatchKeyEvent', { type: 'keyDown', key, code: key, windowsVirtualKeyCode: key === 'ArrowLeft' ? 37 : 39 })
    await send('Input.dispatchKeyEvent', { type: 'keyUp', key, code: key, windowsVirtualKeyCode: key === 'ArrowLeft' ? 37 : 39 })
  }
  await send('Page.enable')
  await send('Runtime.enable')
  await send('Network.enable')
  if (process.argv.includes('--commercial')) {
    const routes = [
      '/producto/dti-por-metro', '/producto/rotulacion-furgonetas', '/producto/pegatinas-personalizadas',
      '/producto/tarjetas-visita', '/producto/flyers-personalizados', '/producto/vinilo-impreso',
      '/producto/textil-personalizado', '/catalogo/textil', '/catalogo/tarjetas', '/catalogo/flyers',
      '/catalogo/vinilo-impreso', '/catalogo/pegatinas', '/catalogo/rotulacion', '/servicios/wrapping',
      '/servicios/ppf', '/servicios/rotulacion-comercial', '/servicios/escaparates',
      '/servicios/lonas-carteleria', '/servicios/diseno-grafico', '/servicios/neones',
    ]
    const audit = []
    await send('Page.navigate', { url: origin })
    await wait('!!document.querySelector("main")')
    for (const width of [390, 1440]) {
      await send('Emulation.setDeviceMetricsOverride', { width, height: 900, deviceScaleFactor: 1, mobile: width < 600 })
      for (const route of routes) {
        await evaluate(`location.hash = ${JSON.stringify('#' + route)}`)
        await sleep(500)
        await wait(`location.hash === ${JSON.stringify('#' + route)} && !!document.querySelector('main h1')`)
        const result = await evaluate(`(()=>{const main=document.querySelector('main');const h=main.querySelector('h1');return {title:h.textContent.trim(),overflow:document.documentElement.scrollWidth>document.documentElement.clientWidth,details:main.querySelectorAll('.commercial-disclosure').length,links:main.querySelectorAll('a[href*="presupuesto"]').length,height:Math.round(main.getBoundingClientRect().height)}})()`)
        assert.ok(result.title && !result.overflow, `Invalid commercial layout ${route} at ${width}`)
        if (result.details) {
          const opened = await evaluate(`(()=>{const d=document.querySelector('.commercial-disclosure');d.querySelector('summary').click();return d.open})()`)
          assert.ok(opened, `Disclosure failed ${route}`)
        }
        audit.push({ route, width, ...result })
      }
    }
    await writeFile(path.join(out, 'commercial-audit.json'), JSON.stringify({ status: 'PASS', audit, errors, failedRequests }, null, 2))
    assert.deepEqual(errors, [], 'Browser console errors')
    assert.deepEqual(failedRequests, [], 'Failed browser requests')
    console.log(JSON.stringify({ status: 'PASS', checks: audit.length }))
  } else {
  const results = []
  let laboratory
  await send('Page.navigate', { url: `${origin}/#/producto/rotulacion-furgonetas` })
  await wait(`!!document.querySelector(${JSON.stringify(root)})`)
  for (const width of [320, 390, 768, 1440, 1920]) {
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
  socket?.close()
  browser?.kill()
  server.kill()
  await sleep(300)
  await rm(profile, { recursive: true, force: true, maxRetries: 5, retryDelay: 200 })
}
