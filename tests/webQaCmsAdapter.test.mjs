import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import test from 'node:test'
import { resolveWebQaAppRole } from '../src/infrastructure/supabase/resolveWebQaAppRole.mjs'
import { isSharedCmsHostAllowed, resolveCmsMode } from '../src/config/resolveCmsMode.mjs'

const runtime = readFileSync(new URL('../src/config/runtime.ts', import.meta.url), 'utf8')
const client = readFileSync(new URL('../src/infrastructure/supabase/webQaRestClient.ts', import.meta.url), 'utf8')
const repository = readFileSync(new URL('../src/features/cms/services/futureSupabaseContentRepository.ts', import.meta.url), 'utf8')
const hook = readFileSync(new URL('../src/features/cms/hooks/useContentStudio.ts', import.meta.url), 'utf8')
const preview = readFileSync(new URL('../src/features/cms-preview/providers/CmsPreviewProvider.tsx', import.meta.url), 'utf8')
const auth = readFileSync(new URL('../src/infrastructure/supabase/auth.supabaseRepository.ts', import.meta.url), 'utf8')
const contentStudio = readFileSync(new URL('../src/admin/pages/ContentStudioPage.tsx', import.meta.url), 'utf8')
const migration = readFileSync(new URL('../supabase/migrations/20261222_web_qa_foreign_key_indexes.sql', import.meta.url), 'utf8')
const webQaSchema = readFileSync(new URL('../supabase/schema/004_web_qa_shared_cms_customer_access.sql', import.meta.url), 'utf8')
const customerRepo = readFileSync(new URL('../src/infrastructure/supabase/webQaCustomerRepository.ts', import.meta.url), 'utf8')
const accountPage = readFileSync(new URL('../src/pages/MiCuenta.tsx', import.meta.url), 'utf8')

test('shared CMS remains disabled by default and can only be enabled explicitly', () => {
  assert.match(runtime, /VITE_RIDAOS_CMS_MODE/)
  assert.match(runtime, /resolveCmsMode\(env\.VITE_RIDAOS_CMS_MODE/)
  assert.match(hook, /runtimeConfig\.cmsMode === 'shared'/)
})

test('CMS status panel identifies the shared QA repository when shared mode is active', () => {
  assert.match(contentStudio, /sharedMode \? 'Repositorio compartido' : 'Repositorio activo'/)
  assert.match(contentStudio, /sharedMode \? 'Supabase Web QA' : 'Repositorio local de contenido'/)
  assert.match(contentStudio, /sharedMode \? 'Sin Production' : 'Inactiva'/)
})

test('shared Web QA CMS is limited to the exact protected Preview alias and localhost', () => {
  assert.equal(resolveCmsMode('shared', 'ridaos-git-f-5942cd-projectmanagmentnotion-costacleans-projects.vercel.app'), 'shared')
  assert.equal(resolveCmsMode('shared', 'localhost'), 'shared')
  assert.equal(resolveCmsMode('shared', '127.0.0.1'), 'shared')
  assert.equal(resolveCmsMode('shared', 'ridaosprint.com'), 'local')
  assert.equal(resolveCmsMode('shared', 'ridaos-unknown.vercel.app'), 'local')
  assert.equal(resolveCmsMode('local', 'ridaos-git-f-5942cd-projectmanagmentnotion-costacleans-projects.vercel.app'), 'local')
  assert.equal(isSharedCmsHostAllowed('ridaosprint.com'), false)
  assert.equal(isSharedCmsHostAllowed('ridaos-git-f-5942cd-projectmanagmentnotion-costacleans-projects.vercel.app'), true)
})

test('Web QA REST adapter rejects targets outside the dedicated Ridaos Web QA project', () => {
  assert.match(client, /EXPECTED_WEB_QA_URL = 'https:\/\/hwkkuhsbizcqsakxahyk\.supabase\.co'/)
  assert.match(client, /url !== EXPECTED_WEB_QA_URL/)
  assert.match(client, /isSharedCmsHostAllowed\(currentHostname\(\)\)/)
  assert.doesNotMatch(client, /service[_-]?role|VITE_SUPABASE_URL/)
})

test('shared CMS reads through RLS and saves drafts through the guarded document table', () => {
  assert.match(repository, /web_content_documents\?/)
  assert.match(repository, /method: isNew \? 'POST' : 'PATCH'/)
  assert.match(repository, /updated_at: `eq\.\$\{expectedUpdatedAt\}`/)
  assert.match(repository, /class CmsDocumentConflictError/)
  assert.doesNotMatch(repository, /on_conflict: 'source_path'/)
  assert.match(repository, /status: 'draft'/)
  assert.match(repository, /web_content_revisions\?/)
  assert.match(repository, /async publishDocument[\s\S]*?status: 'published'/)
  assert.doesNotMatch(repository, /web_orders|stripe|service[_-]?role/i)
})

test('CMS surfaces a stale edit and refreshes the remote baseline without replacing the local draft', () => {
  assert.match(hook, /selectedDocument\.updatedAt\)/)
  assert.match(contentStudio, /refreshAfterCmsConflict/)
  assert.match(contentStudio, /Tus ediciones locales se conservaron/)
})

test('public page hydration can read published CMS content but never asks for drafts', () => {
  assert.match(preview, /status: 'eq\.published'/)
  assert.match(preview, /web_content_documents\?/)
  assert.doesNotMatch(preview, /status: 'eq\.draft'/)
})

test('CMS sign-in requires trusted app_metadata roles and never promotes user metadata', () => {
  assert.match(contentStudio, /user\.app_metadata\?\.ridaos_web_roles/)
  assert.match(contentStudio, /roles\.includes\('content_editor'\) \|\| roles\.includes\('admin'\)/)
  assert.match(contentStudio, /roles\.includes\('admin'\)/)
  assert.match(contentStudio, /Publicar en Preview/)
  assert.match(auth, /resolveWebQaAppRole\(session\.user\.app_metadata\)/)
  assert.doesNotMatch(auth, /user_metadata|VITE_WEB_QA_SUPABASE_SERVICE/i)
})

test('Web QA role resolver accepts only recognized signed app_metadata roles', () => {
  const roleResolver = readFileSync(new URL('../src/infrastructure/supabase/resolveWebQaAppRole.mjs', import.meta.url), 'utf8')
  assert.match(roleResolver, /appMetadata\.ridaos_web_roles/)
  assert.doesNotMatch(roleResolver, /user_metadata/)
  assert.equal(resolveWebQaAppRole({ ridaos_web_roles: ['customer'] }), 'customer')
  assert.equal(resolveWebQaAppRole({ ridaos_web_roles: { admin: true } }), 'admin')
  assert.equal(resolveWebQaAppRole({ ridaos_web_roles: ['customer', 'admin'] }), 'admin')
  assert.equal(resolveWebQaAppRole({ ridaos_web_roles: ['owner', 1, null] }), 'guest')
  assert.equal(resolveWebQaAppRole({ ridaos_web_roles: { customer: 'true' } }), 'guest')
  assert.equal(resolveWebQaAppRole(null), 'guest')
  assert.equal(resolveWebQaAppRole([]), 'guest')
})

test('verified Web QA schema keeps shared editorial update rules in the base schema', () => {
  assert.match(webQaSchema, /using \([\s\S]*?ridaos_web_has_staff_role\('content_editor'\)[\s\S]*?ridaos_web_has_staff_role\('admin'\)/i)
  assert.match(webQaSchema, /with check \([\s\S]*?status = 'draft' and public\.ridaos_web_has_staff_role\('content_editor'\)[\s\S]*?public\.ridaos_web_has_staff_role\('admin'\)/i)
})

test('Web QA follow-up migration adds only the five missing foreign-key indexes', () => {
  assert.match(migration, /-- add only the five missing foreign-key indexes/i)
  assert.equal((migration.match(/create index if not exists/g) ?? []).length, 5)
  assert.doesNotMatch(migration, /drop policy|create policy|grant |revoke |drop table|delete from/i)
})

test('QA customer area scopes profile and existing DTI order links to the signed-in customer', () => {
  assert.match(customerRepo, /user_id: `eq\.\$\{userId\}`/)
  assert.match(customerRepo, /customer_user_id: `eq\.\$\{userId\}`/)
  assert.match(customerRepo, /source_system: 'eq\.dti'/)
  assert.doesNotMatch(customerRepo, /web_customer_order_links[\s\S]*?method: 'POST'/)
  assert.match(accountPage, /session\.user\.role !== 'customer'/)
  assert.match(accountPage, /No se muestran estados, importes ni archivos aquí/)
  assert.match(accountPage, /!sharedQaEnabled \? \(/)
  assert.match(accountPage, /ÁREA CLIENTE · DTI/)
  assert.match(accountPage, /accountState === 'signed-out' \|\| accountState === 'denied'/)
  assert.match(accountPage, /iniciar sesión con una cuenta de cliente QA/)
})
