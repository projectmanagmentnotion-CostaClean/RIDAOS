import assert from 'node:assert/strict'
import { execFileSync, spawn } from 'node:child_process'
import { createServer } from 'node:https'
import { mkdtemp, readFile, rm } from 'node:fs/promises'
import os from 'node:os'
import path from 'node:path'

// Run after VITE_PHASE11B_REVIEW=1 npm run build. Serve only the build and
// the explicitly permitted review derivatives on loopback.
const profile = await mkdtemp(path.join(os.tmpdir(), 'ridaos-preview-review-'))
const host = 'ridaos-review.vercel.app'
// .app is HSTS-preloaded in Chromium, so use a disposable loopback certificate.
const certScript = `$rsa=[System.Security.Cryptography.RSA]::Create(2048); $req=[System.Security.Cryptography.X509Certificates.CertificateRequest]::new('CN=${host}',$rsa,[System.Security.Cryptography.HashAlgorithmName]::SHA256,[System.Security.Cryptography.RSASignaturePadding]::Pkcs1); $cert=$req.CreateSelfSigned([DateTimeOffset]::UtcNow.AddMinutes(-5),[DateTimeOffset]::UtcNow.AddDays(1)); [Convert]::ToBase64String($cert.Export([System.Security.Cryptography.X509Certificates.X509ContentType]::Pfx,''))`
const pfx = Buffer.from(execFileSync('powershell.exe', ['-NoProfile', '-NonInteractive', '-Command', certScript], { encoding: 'utf8' }).trim(), 'base64')
const mime = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.svg': 'image/svg+xml', '.webp': 'image/webp', '.png': 'image/png', '.woff2': 'font/woff2', '.jpg': 'image/jpeg', '.json': 'application/json' }
const server = createServer({ pfx }, async (req, res) => {
  try {
    const url = new URL(req.url, `http://${host}`)
    const asset = /^\/phase11b-review\/(vehicle-(?:0[1-9]|1[0-2])-(?:desktop|mobile)\.webp)$/.exec(url.pathname)
    const base = path.resolve(asset ? 'review-assets/automotive' : 'dist')
    const file = path.resolve(base, asset ? asset[1] : `.${decodeURIComponent(url.pathname === '/' ? '/index.html' : url.pathname)}`)
    if (!file.startsWith(base + path.sep)) throw new Error('Invalid path')
    const body = await readFile(file)
    res.writeHead(200, { 'Content-Type': mime[path.extname(file)] || 'application/octet-stream' }).end(body)
  } catch { res.writeHead(404).end() }
})
await new Promise(resolve => server.listen(0, '127.0.0.1', resolve))
const port = server.address().port
const sleep = ms => new Promise(resolve => setTimeout(resolve, ms))
let browser, socket
try {
  browser = spawn(process.env.CHROME_PATH || String.raw`C:\Program Files (x86)\Microsoft\Edge\Application\msedge.exe`, [
    '--headless=new', '--disable-gpu', '--no-first-run', '--no-default-browser-check', '--no-proxy-server', '--ignore-certificate-errors',
    `--host-resolver-rules=MAP ${host} 127.0.0.1`, '--remote-debugging-port=0', `--user-data-dir=${profile}`, 'about:blank',
  ], { stdio: 'ignore', windowsHide: true })
  let debugPort
  for (let i = 0; i < 150; i++) { try { debugPort = Number((await readFile(path.join(profile, 'DevToolsActivePort'), 'utf8')).split('\n')[0]); break } catch { await sleep(100) } }
  assert.ok(debugPort, 'Chromium did not start')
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
  const evaluate = async expression => {
    const result = await send('Runtime.evaluate', { expression, returnByValue: true, awaitPromise: true })
    if (result.exceptionDetails) throw new Error(result.exceptionDetails.text)
    return result.result.value
  }
  const waitFor = async expression => {
    for (let i = 0; i < 200; i++) { if (await evaluate(expression)) return; await sleep(100) }
    throw new Error(`Timed out: ${expression}`)
  }
  await send('Page.enable')
  const url = `https://${host}:${port}/#/portafolio`
  await send('Page.navigate', { url })
  await waitFor(`!!document.querySelector('#vehicle-review-title')`)
  const buttons = '.portfolio-filters button'
  assert.equal(await evaluate(`document.querySelectorAll('${buttons}').length`), 12)
  for (const width of [1440, 390]) {
    await send('Emulation.setDeviceMetricsOverride', { width, height: 900, deviceScaleFactor: 1, mobile: width === 390 })
    for (let i = 0; i < 12; i++) {
      await evaluate(`document.querySelectorAll('${buttons}')[${i}].click()`)
      await waitFor(`document.querySelectorAll('${buttons}')[${i}].getAttribute('aria-pressed') === 'true'`)
      assert.ok(await evaluate(`document.querySelector('section[aria-labelledby="vehicle-review-title"] img').decode().then(()=>true).catch(()=>false)`))
      assert.ok(await evaluate(`document.querySelector('section[aria-labelledby="vehicle-review-title"] img').currentSrc.includes('-${width === 390 ? 'mobile' : 'desktop'}.webp')`))
    }
    assert.ok(await evaluate(`document.documentElement.scrollWidth <= innerWidth`))
  }
  await evaluate(`(() => { const el=document.querySelector('fieldset select'); Object.getOwnPropertyDescriptor(HTMLSelectElement.prototype,'value').set.call(el,'accept'); el.dispatchEvent(new Event('change',{bubbles:true})); })()`)
  await waitFor(`document.querySelector('fieldset select').value === 'accept'`)
  await send('Page.navigate', { url: url.replace('/#', '/?reload=1#') })
  await waitFor(`!!document.querySelector('#vehicle-review-title')`)
  await evaluate(`document.querySelectorAll('${buttons}')[11].click()`)
  await waitFor(`document.querySelector('fieldset select').value === 'accept'`)
  await evaluate(`(() => { const create=URL.createObjectURL; URL.createObjectURL=blob=>{window.__reviewBlob=blob; return create.call(URL,blob)}; document.querySelector('fieldset button').click(); })()`)
  const exported = await evaluate(`window.__reviewBlob.text().then(JSON.parse)`)
  assert.equal(exported.scope, 'protected-preview-privacy-review')
  assert.match(exported.revision, /^[a-f0-9]{64}$/)
  assert.equal(exported.entries['vehicle-12'].visual, 'accept')
  console.log('PREVIEW_REVIEW_QA=PASS designs=12 viewports=2 persistence=PASS export=PASS')
} finally {
  socket?.close(); browser?.kill(); server.close()
  await sleep(300)
  await rm(profile, { recursive: true, force: true, maxRetries: 5, retryDelay: 200 })
}
