import test from 'node:test'
import assert from 'node:assert/strict'
import { resolveHomeServicesPreview } from '../src/features/home/resolveHomeServicesPreview.mjs'

const base = {
  eyebrow: 'Eyebrow',
  title: 'Título',
  description: 'Descripción',
  collections: [{ title: 'Familia', description: 'Detalle' }],
  services: [{ number: '01', name: 'DTI', description: 'Producto', href: '#/producto/dti', mode: 'Compra directa' }],
}

test('Home services draft changes copy while keeping the route and commercial label', () => {
  const resolved = resolveHomeServicesPreview(base, {
    title: 'Portada editada',
    collections: [{ title: 'Colección editada', description: 'Copy editado' }],
    services: [{ number: '01', name: 'Producto renombrado', description: 'Descripción editada', href: 'javascript:alert(1)', mode: 'Compra gratis' }],
  })

  assert.equal(resolved.title, 'Portada editada')
  assert.equal(resolved.collections[0].title, 'Colección editada')
  assert.equal(resolved.services[0].name, 'Producto renombrado')
  assert.equal(resolved.services[0].href, '#/producto/dti')
  assert.equal(resolved.services[0].mode, 'Compra directa')
})

test('Home services preview falls back for malformed or oversized copy', () => {
  const resolved = resolveHomeServicesPreview(base, {
    title: 'x'.repeat(601),
    services: [null],
    collections: [null],
  })

  assert.equal(resolved.title, base.title)
  assert.deepEqual(resolved.services, base.services)
  assert.deepEqual(resolved.collections, base.collections)
})

test('Home services preview ignores absent drafts', () => {
  assert.equal(resolveHomeServicesPreview(base, undefined), base)
})
