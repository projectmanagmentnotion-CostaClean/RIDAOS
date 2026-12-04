import assert from 'node:assert/strict'
import { spawn, spawnSync } from 'node:child_process'
import { createServer } from 'node:net'
import { rmSync, mkdtempSync, realpathSync, existsSync, readFileSync } from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

const repoRoot = fileURLToPath(new URL('../', import.meta.url))
const pgBin = process.env.PG17_BIN ?? path.join(process.env.ProgramFiles ?? 'C:\\Program Files', 'PostgreSQL', '17', 'bin')
const initdb = path.join(pgBin, 'initdb.exe')
const pgCtl = path.join(pgBin, 'pg_ctl.exe')
const psql = path.join(pgBin, 'psql.exe')
const postgres = path.join(pgBin, 'postgres.exe')

function run(binary, args, { quiet = false, stdio = 'pipe' } = {}) {
  const result = spawnSync(binary, args, { encoding: 'utf8', windowsHide: true, stdio })
  if (result.error) throw result.error
  const stdout = result.stdout ?? ''
  const stderr = result.stderr ?? ''
  if (result.status !== 0) {
    throw new Error(`${path.basename(binary)} failed (${result.status}): ${stderr || stdout}`)
  }
  if (!quiet && stdout.trim()) process.stdout.write(stdout)
  return stdout.trim()
}

function runPsql(args) {
  return run(psql, ['-X', '-qAt', '-v', 'ON_ERROR_STOP=1', ...args], { quiet: true })
}

function spawnPsqlClaim(port) {
  const sql = 'SET ROLE service_role; BEGIN; SELECT id FROM public.dti_claim_customer_notifications(1); SELECT pg_catalog.pg_sleep(0.75); COMMIT;'
  const child = spawn(psql, ['-X', '-qAt', '-v', 'ON_ERROR_STOP=1', '-h', '127.0.0.1', '-p', String(port), '-U', 'postgres', '-d', 'postgres', '-c', sql], {
    windowsHide: true,
    stdio: ['ignore', 'pipe', 'pipe'],
  })
  let stdout = ''
  let stderr = ''
  child.stdout.setEncoding('utf8').on('data', chunk => { stdout += chunk })
  child.stderr.setEncoding('utf8').on('data', chunk => { stderr += chunk })
  return new Promise((resolve, reject) => {
    child.on('error', reject)
    child.on('close', code => code === 0 ? resolve(stdout.trim()) : reject(new Error(`concurrent psql failed (${code}): ${stderr || stdout}`)))
  })
}

async function findFreePort() {
  const server = createServer()
  await new Promise((resolve, reject) => server.once('error', reject).listen(0, '127.0.0.1', resolve))
  const { port } = server.address()
  await new Promise((resolve, reject) => server.close(error => error ? reject(error) : resolve()))
  return port
}

const version = run(postgres, ['--version'], { quiet: true })
assert.match(version, /^postgres \(PostgreSQL\) 17\./, `PostgreSQL 17 required, found: ${version}`)

const tempRoot = realpathSync(repoRoot)
const tempBase = mkdtempSync(path.join(tempRoot, '.tmp-dti-suppression-pg17-'))
const dataPath = path.join(tempBase, 'data')
const logPath = path.join(tempBase, 'postgres.log')
const port = await findFreePort()
let serverStarted = false

try {
  run(initdb, ['-D', dataPath, '-U', 'postgres', '--auth-local=trust', '--auth-host=trust', '--no-instructions'])
  // On Windows, pg_ctl's daemon child may keep inherited stdout/stderr handles
  // open; ignoring them prevents spawnSync from waiting forever for EOF.
  try {
    run(pgCtl, ['-D', dataPath, '-l', logPath, '-o', `-h 127.0.0.1 -p ${port}`, '-w', 'start'], { quiet: true, stdio: 'ignore' })
  } catch (error) {
    const startupLog = existsSync(logPath) ? readFileSync(logPath, 'utf8') : ''
    throw new Error(`${error.message}\nPostgreSQL startup log:\n${startupLog}`)
  }
  serverStarted = true

  const fixture = path.join(repoRoot, 'tests', 'fixtures', 'dti-notification-suppression-pg17.sql')
  run(psql, ['-X', '-v', 'ON_ERROR_STOP=1', '-h', '127.0.0.1', '-p', String(port), '-U', 'postgres', '-d', 'postgres', '-f', fixture])

  const claimA = spawnPsqlClaim(port)
  await new Promise(resolve => setTimeout(resolve, 100))
  const claimB = spawnPsqlClaim(port)
  const claimed = [await claimA, await claimB].flatMap(output => output.split(/\r?\n/)).filter(line => /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(line))
  assert.equal(claimed.length, 2, `two concurrent claims should return one row each, got: ${claimed.join(',')}`)
  assert.equal(new Set(claimed).size, 2, 'SKIP LOCKED claims must be distinct')
  assert.deepEqual(new Set(claimed), new Set([
    '00000000-0000-4000-8000-000000000003',
    '00000000-0000-4000-8000-000000000004',
  ]), 'concurrent claims must not return any suppressed test row')

  const counts = runPsql(['-h', '127.0.0.1', '-p', String(port), '-U', 'postgres', '-d', 'postgres', '-c', `select
    count(*) filter (where id in ('00000000-0000-4000-8000-000000000003','00000000-0000-4000-8000-000000000004') and delivery_status='processing' and attempt_count=1),
    count(*) filter (where id='00000000-0000-4000-8000-000000000001' and delivery_status='pending' and sent_at is null and send_suppressed_at is not null),
    count(*) filter (where id='00000000-0000-4000-8000-000000000005' and delivery_status='retry' and sent_at is null and send_suppressed_at is not null)
    from public.dti_notification_outbox;`])
  assert.equal(counts, '2|1|1', `unexpected final-state counts: ${counts}`)

  process.stdout.write(`PASS: ${version}\n`)
  process.stdout.write('PASS: suppression, idempotency, append-only audit, permission checks, no reactivation, normal claim, retry exclusion, concurrent SKIP LOCKED claims, unchanged suppressed delivery states.\n')
  process.stdout.write('No worker, email provider, or remote Supabase project was used.\n')
} finally {
  if (serverStarted) {
    run(pgCtl, ['-D', dataPath, '-m', 'fast', '-w', 'stop'], { quiet: true })
  } else if (existsSync(dataPath)) {
    // A failed startup may still have left a postgres process behind.
    spawnSync(pgCtl, ['-D', dataPath, '-m', 'immediate', '-w', 'stop'], { windowsHide: true, stdio: 'ignore' })
  }
  if (existsSync(tempBase)) {
    const resolvedBase = realpathSync(tempBase)
    const tempPrefix = `${tempRoot}${path.sep}`
    if (!resolvedBase.startsWith(tempPrefix) || !path.basename(resolvedBase).startsWith('.tmp-dti-suppression-pg17-')) {
      throw new Error(`Refusing to remove unexpected PostgreSQL test path: ${resolvedBase}`)
    }
    rmSync(resolvedBase, { recursive: true, force: true })
  }
}
