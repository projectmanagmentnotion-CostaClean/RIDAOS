import assert from 'node:assert/strict'
import { spawn } from 'node:child_process'
import { mkdtemp, readFile, rm, mkdir, writeFile } from 'node:fs/promises'
import os from 'node:os'
import path from 'node:path'

const profile = await mkdtemp(path.join(os.tmpdir(), 'ridaos-11b-'))
const sleep = ms => new Promise(resolve => setTimeout(resolve, ms))
const port = 5193
const server = spawn(process.execPath, ['node_modules/vite/bin/vite.js', '--host', '127.0.0.1', '--port', String(port), '--strictPort'], {
  env: { ...process.env, RIDAOS_PRIVATE_ASSET_REVIEW: '1', VITE_PRIVATE_ASSET_REVIEW: '1' }, stdio: 'ignore', windowsHide: true,
})
let browser, socket
try {
  const origin = `http://127.0.0.1:${port}`
  for (let i = 0; i < 100; i++) { try { if ((await fetch(origin)).ok) break } catch { /* starting */ } await sleep(100) }
  assert.equal((await fetch(`${origin}/__private-review/vehicle-01-desktop.webp`)).status, 200)
  assert.equal((await fetch(`${origin}/__private-review/vehicle-99-desktop.webp`)).status, 404)
  for (const pair of ['04', '06', '17']) for (const view of ['lateral', 'trasera']) {
    assert.equal((await fetch(`${origin}/__private-review/pair-${pair}-${view}.webp`)).status, 200)
  }
  assert.equal((await fetch(`${origin}/__private-review/pair-14-trasera.webp`)).status, 404)
  assert.equal((await fetch(`${origin}/review-assets/historical/pair-04-lateral.webp`)).status, 404)
  browser = spawn(process.env.CHROME_PATH || String.raw`C:\Program Files (x86)\Microsoft\Edge\Application\msedge.exe`, [
    '--headless=new', '--disable-gpu', '--no-first-run', '--no-default-browser-check', '--remote-debugging-port=0', `--user-data-dir=${profile}`, 'about:blank',
  ], { stdio: 'ignore', windowsHide: true })
  let debugPort
  for (let i = 0; i < 150; i++) { try { debugPort = Number((await readFile(path.join(profile, 'DevToolsActivePort'), 'utf8')).split('\n')[0]); break } catch { await sleep(100) } }
  assert.ok(debugPort)
  const targets = await (await fetch(`http://127.0.0.1:${debugPort}/json`)).json()
  socket = new WebSocket(targets.find(target => target.type === 'page').webSocketDebuggerUrl)
  await new Promise((resolve, reject) => { socket.addEventListener('open', resolve, { once: true }); socket.addEventListener('error', reject, { once: true }) })
  let id = 0
  const pending = new Map()
  socket.addEventListener('message', event => { const msg = JSON.parse(event.data); const task = pending.get(msg.id); if (task) { pending.delete(msg.id); msg.error ? task.reject(msg.error) : task.resolve(msg.result) } })
  const send = (method, params = {}) => new Promise((resolve, reject) => {
    const key = ++id
    const timeout = setTimeout(() => { pending.delete(key); reject(new Error(`CDP timeout: ${method}`)) }, 30000)
    pending.set(key, { resolve: value => { clearTimeout(timeout); resolve(value) }, reject: error => { clearTimeout(timeout); reject(error) } })
    socket.send(JSON.stringify({ id: key, method, params }))
  })
  const evaluate = async expression => (await send('Runtime.evaluate', { expression, returnByValue: true, awaitPromise: true })).result.value
  await send('Page.enable')
  await send('Page.navigate', { url: `${origin}/#/portafolio` })
  for (let i = 0; i < 600 && !(await evaluate(`!!document.querySelector('.private-vehicle-showroom__choices')`)); i++) await sleep(150)
  if (!(await evaluate(`!!document.querySelector('.private-vehicle-showroom__choices')`))) {
    throw new Error(`Showroom not rendered: ${JSON.stringify(await evaluate(`({url:location.href, title:document.title, text:document.body.innerText.slice(0,600)})`))}`)
  }
  assert.equal(await evaluate(`document.querySelectorAll('.private-vehicle-showroom__choices button').length`), 4)
  assert.equal(await evaluate(`document.querySelectorAll('img[src^="/__private-review/pair-"]').length`), 6)
  for (let i = 0; i < 12; i++) {
    if (i > 0 && i % 4 === 0) { await evaluate(`document.querySelector('.private-vehicle-showroom__pages button:last-child').click()`); await sleep(100) }
    await evaluate(`document.querySelectorAll('.private-vehicle-showroom__choices button')[${i % 4}].click()`)
    await sleep(90)
    assert.equal(await evaluate(`document.querySelectorAll('.private-vehicle-showroom__choices button')[${i % 4}].getAttribute('aria-pressed')`), 'true')
    const loaded = await evaluate(`document.querySelector('.private-vehicle-showroom__stage picture img').decode().then(()=>true).catch(()=>false)`)
    assert.ok(loaded, `Imagen ${i + 1} sin cargar`)
    const references = await evaluate(`Array.from(document.querySelectorAll('.private-vehicle-showroom__references img[src*="vehicle-"]')).map(img=>img.getAttribute('src'))`)
    assert.equal(references.length, [7, 9].includes(i) ? 1 : 2)
    for (const reference of references) assert.equal((await fetch(origin + reference)).status, 200)
  }
  assert.equal((await fetch(`${origin}/__private-review/vehicle-08-reference-2.webp`)).status, 404)
  await send('Network.enable')
  await send('Network.setBlockedURLs', { urls: ['*vehicle-09-desktop.webp*'] })
  await evaluate(`document.querySelectorAll('.private-vehicle-showroom__choices button')[0].click()`)
  for (let i = 0; i < 50 && !(await evaluate(`!!document.querySelector('.private-vehicle-showroom__stage [role="status"]')`)); i++) await sleep(100)
  assert.ok(await evaluate(`!!document.querySelector('.private-vehicle-showroom__stage [role="status"]')`))
  await send('Network.setBlockedURLs', { urls: [] })
  await evaluate(`document.querySelector('.private-vehicle-showroom__stage [role="status"] button').click()`)
  for (let i = 0; i < 50 && !(await evaluate(`!!document.querySelector('.private-vehicle-showroom__stage picture img')?.naturalWidth`)); i++) await sleep(100)
  assert.ok(await evaluate(`!!document.querySelector('.private-vehicle-showroom__stage picture img')?.naturalWidth`))
  await send('Emulation.setEmulatedMedia', { features: [{ name: 'prefers-reduced-motion', value: 'reduce' }] })
  assert.equal(await evaluate(`matchMedia('(prefers-reduced-motion: reduce)').matches`), true)
  await send('Emulation.setDeviceMetricsOverride', { width: 390, height: 844, deviceScaleFactor: 1, mobile: true })
  assert.equal(await evaluate(`document.documentElement.scrollWidth <= innerWidth`), true)
  assert.ok(await evaluate(`document.querySelector('.private-vehicle-showroom__stage picture img').decode().then(()=>true).catch(()=>false)`))
  await send('Page.navigate', { url: `${origin}/?showroom-qa=vehicle#/producto/rotulacion-furgonetas` })
  for (let i = 0; i < 100 && !(await evaluate(`!!document.querySelector('input[name="vehicle-size"][value="S"]')`)); i++) await sleep(150)
  await evaluate(`document.querySelector('input[name="vehicle-size"][value="S"]').click()`)
  await evaluate(`document.querySelector('input[name="vehicle-coverage"][value="integral"]').click()`)
  for (let i = 0; i < 100 && !(await evaluate(`!!document.querySelector('.vehicle-concept__study-mask')`)); i++) await sleep(150)
  if (!(await evaluate(`!!document.querySelector('.vehicle-concept__study-mask')`))) {
    throw new Error(`Vehicle study missing: ${JSON.stringify(await evaluate(`({url:location.href, heading:document.querySelector('h1')?.textContent, size:document.querySelector('input[name="vehicle-size"]:checked')?.value, coverage:document.querySelector('input[name="vehicle-coverage"]:checked')?.value, concept:!!document.querySelector('.vehicle-concept')})`))}`)
  }
  assert.equal(await evaluate(`document.querySelectorAll('.vehicle-concept__study-mask path').length`), 4)
  assert.ok(await evaluate(`document.querySelector('.vehicle-concept--study img').decode().then(()=>true).catch(()=>false)`))
  const studySource = await evaluate(`document.querySelector('.vehicle-concept--study img').currentSrc`)
  await evaluate(`document.querySelector('input[name="vehicle-coverage"][value="parcial"]').click()`)
  assert.equal(await evaluate(`document.querySelectorAll('.vehicle-concept__study-mask path').length`), 1)
  assert.equal(await evaluate(`document.querySelector('.vehicle-concept--study img').currentSrc`), studySource)
  await evaluate(`document.querySelector('.vehicle-concept--study').scrollIntoView({block:'center'})`)
  await sleep(250)
  const screenshot = await send('Page.captureScreenshot', { format: 'png' })
  await mkdir('review-assets/automotive', { recursive: true })
  await writeFile('review-assets/automotive/vehicle-study-mobile.png', Buffer.from(screenshot.data, 'base64'))
  await evaluate(`document.querySelector('input[name="vehicle-size"][value="XL"]').click()`)
  assert.equal(await evaluate(`!!document.querySelector('.vehicle-concept__study-mask')`), false)
  assert.equal(await evaluate(`document.documentElement.scrollWidth <= innerWidth`), true)
  await send('Page.navigate', { url: `${origin}/#/producto/dti-por-metro` })
  for (let i = 0; i < 100 && !(await evaluate(`!!document.querySelector('.dti-hero__photo')`)); i++) await sleep(100)
  assert.ok(await evaluate(`document.querySelector('.dti-hero__photo').decode().then(()=>true).catch(()=>false)`))
  assert.ok(await evaluate(`/-480\\.webp/.test(document.querySelector('.dti-hero__photo').currentSrc)`))
  await send('Emulation.setDeviceMetricsOverride', { width: 1024, height: 900, deviceScaleFactor: 1, mobile: false })
  await send('Page.navigate', { url: `${origin}/?responsive=desktop#/producto/dti-por-metro` })
  for (let i = 0; i < 100 && !(await evaluate(`document.querySelector('.dti-hero__photo')?.currentSrc.includes('-768.webp')`)); i++) await sleep(100)
  assert.ok(await evaluate(`document.querySelector('.dti-hero__photo').decode().then(()=>true).catch(()=>false)`))
  assert.ok(await evaluate(`/-768\\.webp/.test(document.querySelector('.dti-hero__photo').currentSrc)`))
  await send('Emulation.setDeviceMetricsOverride', { width: 390, height: 844, deviceScaleFactor: 1, mobile: true })
  await send('Page.navigate', { url: `${origin}/#/servicios/wrapping` })
  for (let i = 0; i < 100 && !(await evaluate(`!!document.querySelector('.wrapping-comparison input')`)); i++) await sleep(100)
  assert.ok(await evaluate(`!!document.querySelector('.wrapping-comparison input')`))
  const control = await evaluate(`document.querySelector('.wrapping-comparison input').focus(); document.activeElement.type`)
  assert.equal(control, 'range')
  await send('Input.dispatchKeyEvent', { type: 'keyDown', key: 'ArrowRight', code: 'ArrowRight', windowsVirtualKeyCode: 39 })
  await send('Input.dispatchKeyEvent', { type: 'keyUp', key: 'ArrowRight', code: 'ArrowRight', windowsVirtualKeyCode: 39 })
  assert.ok(Number(await evaluate(`document.querySelector('.wrapping-comparison input').value`)) > 50)
  assert.ok(await evaluate(`Promise.all(Array.from(document.querySelectorAll('.wrapping-comparison img')).map(img=>img.decode())).then(()=>true).catch(()=>false)`))
  await send('Page.navigate', { url: `${origin}/#/servicios/ppf` })
  for (let i = 0; i < 100 && !(await evaluate(`!!document.querySelector('.ppf-coverage-overlay')`)); i++) await sleep(100)
  assert.ok(await evaluate(`!!document.querySelector('.ppf-coverage-overlay')`))
  assert.ok(await evaluate(`document.querySelector('.service-concept--precision img').decode().then(()=>true).catch(()=>false)`))
  await evaluate(`Array.from(document.querySelectorAll('.service-editorial-options button')).find(b=>b.textContent.includes('Zona frontal')).click()`)
  assert.equal(await evaluate(`document.querySelectorAll('.ppf-coverage-overlay .is-selected').length`), 1)
  await evaluate(`Array.from(document.querySelectorAll('.service-editorial-options button')).find(b=>b.textContent.includes('Zona lateral')).click()`)
  assert.equal(await evaluate(`document.querySelectorAll('.ppf-coverage-overlay .is-selected').length`), 1)
  await send('Page.navigate', { url: `${origin}/#/portafolio` })
  for (let i = 0; i < 100 && !(await evaluate(`!!document.querySelector('.private-vehicle-showroom__review')`)); i++) await sleep(100)
  assert.ok(await evaluate(`!!document.querySelector('.private-vehicle-showroom__review select')`))
  await evaluate(`(() => { const el=document.querySelector('.private-vehicle-showroom__review select'); Object.getOwnPropertyDescriptor(HTMLSelectElement.prototype,'value').set.call(el,'revise'); el.dispatchEvent(new Event('change', {bubbles:true})); })()`)
  for (let i = 0; i < 50 && !(await evaluate(`JSON.parse(localStorage.getItem('ridaos-phase11b-local-visual-review-v1') || '{}')['vehicle-01']?.visual === 'revise'`)); i++) await sleep(100)
  assert.equal(await evaluate(`JSON.parse(localStorage.getItem('ridaos-phase11b-local-visual-review-v1') || '{}')['vehicle-01']?.visual`), 'revise')
  await send('Page.navigate', { url: `${origin}/?review=reload#/portafolio` })
  for (let i = 0; i < 100 && !(await evaluate(`location.search === '?review=reload' && document.querySelector('.private-vehicle-showroom__review select')?.value === 'revise'`)); i++) await sleep(100)
  assert.equal(await evaluate(`document.querySelector('.private-vehicle-showroom__review select').value`), 'revise')
  await send('Page.navigate', { url: `${origin}/#/servicios/neones` })
  for (let i = 0; i < 100 && !(await evaluate(`!!document.querySelector('.neon-light-study')`)); i++) await sleep(100)
  assert.ok(await evaluate(`!!document.querySelector('.neon-light-study')`))
  await evaluate(`document.querySelector('.neon-light-study').scrollIntoView()`)
  assert.ok(await evaluate(`Promise.all(Array.from(document.querySelectorAll('.neon-light-study__photo')).map(img=>img.decode())).then(()=>true).catch(()=>false)`))
  await evaluate(`document.querySelector('.neon-light-study__controls button').click()`)
  assert.equal(await evaluate(`document.querySelector('.neon-light-study__visual').dataset.scene`), 'day')
  await evaluate(`document.querySelector('.neon-light-study__controls button:last-child').click()`)
  assert.equal(await evaluate(`document.querySelector('.neon-light-study__visual').dataset.scene`), 'night')
  await send('Page.navigate', { url: `${origin}/#/producto/pegatinas-personalizadas` })
  for (let i = 0; i < 100 && !(await evaluate(`!!document.querySelector('.material-study')`)); i++) await sleep(100)
  assert.ok(await evaluate(`document.querySelector('.product-visual-hero__image img').decode().then(()=>true).catch(()=>false)`))
  assert.ok(await evaluate(`document.querySelector('.material-study__frame img').decode().then(()=>true).catch(()=>false)`))
  await evaluate(`document.querySelector('.material-study__controls button:last-child').click()`)
  assert.equal(await evaluate(`document.querySelector('.material-study__figure').dataset.detail`), 'true')
  await send('Page.navigate', { url: `${origin}/?showroom-qa=storefront#/servicios/escaparates` })
  for (let i = 0; i < 400 && !(await evaluate(`!!document.querySelector('.storefront-comparison input')`)); i++) await sleep(150)
  assert.ok(await evaluate(`Promise.all(Array.from(document.querySelectorAll('.storefront-comparison img')).map(img=>img.decode())).then(images=>images.length===2).catch(()=>false)`))
  await evaluate(`document.querySelector('.storefront-comparison input').focus()`)
  await send('Input.dispatchKeyEvent', { type: 'keyDown', key: 'ArrowRight', code: 'ArrowRight', windowsVirtualKeyCode: 39 })
  await send('Input.dispatchKeyEvent', { type: 'keyUp', key: 'ArrowRight', code: 'ArrowRight', windowsVirtualKeyCode: 39 })
  assert.ok(await evaluate(`Number(document.querySelector('.storefront-comparison input').value) > 50`))
  assert.equal(await evaluate(`document.documentElement.scrollWidth <= innerWidth`), true)
  console.log('SHOWROOM_QA=PASS 12/12; references=PASS; retry=PASS; mobile=PASS; reduced-motion=PASS; wrapping keyboard=PASS; PPF=PASS; local review persistence=PASS')
} finally {
  socket?.close(); browser?.kill(); server.kill()
  await sleep(500)
  await rm(profile, { recursive: true, force: true, maxRetries: 5, retryDelay: 200 }).catch(() => {})
}
