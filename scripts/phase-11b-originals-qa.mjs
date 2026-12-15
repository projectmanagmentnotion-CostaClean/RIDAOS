import assert from 'node:assert/strict'
import { spawn } from 'node:child_process'
import { mkdtemp, readFile, rm } from 'node:fs/promises'
import os from 'node:os'
import path from 'node:path'

const profile = await mkdtemp(path.join(os.tmpdir(), 'ridaos-originals-qa-'))
const sleep = ms => new Promise(resolve => setTimeout(resolve, ms))
const origin = 'http://127.0.0.1:5197'
const localReview = process.env.RIDAOS_QA_ALL_ORIGINALS === '1'
const server = spawn(process.execPath, ['node_modules/vite/bin/vite.js', 'preview', '--host', '127.0.0.1', '--port', '5197', '--strictPort'], {
  env: { ...process.env, RIDAOS_PRIVATE_ASSET_REVIEW: '1', VITE_PHASE11B_AUTOMOTIVE: '1' }, stdio: 'ignore', windowsHide: true,
})
let browser, socket
try {
  for (let i = 0; i < 150; i++) { try { if ((await fetch(origin)).ok) break } catch { /* starting */ } await sleep(100) }
  assert.equal((await fetch(`${origin}/__private-review-original/vehicle-01-desktop.webp`)).status, 200)
  assert.equal((await fetch(`${origin}/__private-review-original/vehicle-99-desktop.webp`)).status, 404)
  browser = spawn(process.env.CHROME_PATH || String.raw`C:\Program Files (x86)\Microsoft\Edge\Application\msedge.exe`, [
    '--headless=new', '--disable-gpu', '--no-first-run', '--no-default-browser-check', '--no-proxy-server', '--remote-debugging-port=0', `--user-data-dir=${profile}`, 'about:blank',
  ], { stdio: 'ignore', windowsHide: true })
  let debugPort
  for (let i = 0; i < 150; i++) { try { debugPort = Number((await readFile(path.join(profile, 'DevToolsActivePort'), 'utf8')).split('\n')[0]); break } catch { await sleep(100) } }
  assert.ok(debugPort)
  const targets = await (await fetch(`http://127.0.0.1:${debugPort}/json`)).json()
  socket = new WebSocket(targets.find(target => target.type === 'page').webSocketDebuggerUrl)
  await new Promise((resolve, reject) => { socket.addEventListener('open', resolve, { once: true }); socket.addEventListener('error', reject, { once: true }) })
  let id = 0
  const pending = new Map()
  const errors = []
  socket.addEventListener('message', event => { const msg = JSON.parse(event.data); if (msg.method === 'Runtime.exceptionThrown') errors.push(msg.params.exceptionDetails.exception?.description || msg.params.exceptionDetails.text); if (msg.method === 'Network.loadingFailed') errors.push(msg.params.errorText); if (msg.method === 'Log.entryAdded' && msg.params.entry.level === 'error') errors.push(msg.params.entry.text); const task = pending.get(msg.id); if (task) { pending.delete(msg.id); msg.error ? task.reject(msg.error) : task.resolve(msg.result) } })
  const send = (method, params = {}) => new Promise((resolve, reject) => {
    const key = ++id
    const timeout = setTimeout(() => { pending.delete(key); reject(new Error(`CDP timeout: ${method}`)) }, 30000)
    pending.set(key, { resolve: value => { clearTimeout(timeout); resolve(value) }, reject: error => { clearTimeout(timeout); reject(error) } })
    socket.send(JSON.stringify({ id: key, method, params }))
  })
  const evaluate = async expression => {
    const result = await send('Runtime.evaluate', { expression, returnByValue: true, awaitPromise: true })
    if (result.exceptionDetails) throw new Error(result.exceptionDetails.text)
    return result.result.value
  }
  const wait = async expression => {
    for (let i = 0; i < 200; i++) { if (await evaluate(expression)) return; await sleep(100) }
    throw new Error(`Timeout: ${expression}; ${JSON.stringify(await evaluate(`({url:location.href, html:document.documentElement.outerHTML.slice(0,1600), scripts:document.scripts.length})`))}; ${errors.join('; ')}`)
  }
  await send('Page.enable')
  await send('Runtime.enable')
  await send('Network.enable')
  await send('Log.enable')
  for (const width of [1440, 390]) {
    await send('Emulation.setDeviceMetricsOverride', { width, height: 900, deviceScaleFactor: 1, mobile: width === 390 })
    await send('Emulation.setEmulatedMedia', { features: [{ name: 'prefers-reduced-motion', value: width === 390 ? 'reduce' : 'no-preference' }] })
    for (const route of ['/portafolio', '/producto/rotulacion-furgonetas', '/servicios/rotulacion-comercial']) {
      await send('Page.navigate', { url: `${origin}/?width=${width}&route=${encodeURIComponent(route)}#${route}` })
      await wait(`!!document.querySelector('.automotive-concepts__stage img')`)
      const buttons = '.automotive-concepts__choices button'
      const count = localReview ? 12 : 3
      assert.equal(await evaluate(`document.querySelectorAll('${buttons}').length`), count)
      for (let i = 0; i < count; i++) {
        await evaluate(`document.querySelectorAll('${buttons}')[${i}].click()`)
        await wait(`document.querySelectorAll('${buttons}')[${i}].getAttribute('aria-pressed') === 'true'`)
        assert.ok(await evaluate(`document.querySelector('.automotive-concepts__stage picture img').decode().then(()=>true).catch(()=>false)`))
      }
      assert.ok(await evaluate(`document.documentElement.scrollWidth <= innerWidth`))
    }
  }
  await send('Page.navigate', { url: `${origin}/?matrix=1#/producto/rotulacion-furgonetas` })
  await wait(`!!document.querySelector('.vehicle-matrix')`)
  assert.equal(await evaluate(`document.querySelectorAll('.vehicle-matrix__cell').length`), 16)
  console.log(`ORIGINALS_RENDER_QA=PASS routes=3 designs-per-route=${localReview ? 12 : 3} widths=1440,390 reduced-motion=PASS`)
} finally {
  socket?.close(); browser?.kill(); server.kill(); await sleep(300)
  await rm(profile, { recursive: true, force: true, maxRetries: 5, retryDelay: 200 })
}
