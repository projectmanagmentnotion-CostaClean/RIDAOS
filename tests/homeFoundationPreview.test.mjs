import test from 'node:test'
import assert from 'node:assert/strict'
import { resolveHomeFoundationPreview } from '../src/sections/home/resolveHomeFoundationPreview.mjs'

const base = {
  panelLabel: 'Pedido claro',
  panelTitle: 'Título',
  panelDescription: 'Descripción',
  panelPrimaryCtaLabel: 'Catálogo',
  panelSecondaryCtaLabel: 'Guía',
  quickPanelTitle: 'Accesos',
  quickLinks: [
    { label: 'Ver catálogo', routeKey: 'catalogo' },
    { label: 'Guía DTI', routeKey: 'guia' },
  ],
}

test('Home foundation draft changes copy while keeping approved route keys', () => {
  const resolved = resolveHomeFoundationPreview(base, {
    panelTitle: 'Título editado',
    quickLinks: [
      { label: 'Catálogo nuevo', routeKey: 'catalogo' },
      { label: 'Ruta externa', routeKey: 'javascript:alert(1)' },
    ],
  })

  assert.equal(resolved.panelTitle, 'Título editado')
  assert.equal(resolved.quickLinks[0].label, 'Catálogo nuevo')
  assert.equal(resolved.quickLinks[0].routeKey, 'catalogo')
  assert.deepEqual(resolved.quickLinks[1], base.quickLinks[1])
})

test('Home foundation preview falls back for malformed or oversized copy', () => {
  const resolved = resolveHomeFoundationPreview(base, {
    panelTitle: 'x'.repeat(601),
    quickLinks: [null],
  })

  assert.equal(resolved.panelTitle, base.panelTitle)
  assert.deepEqual(resolved.quickLinks, base.quickLinks)
})

test('Home foundation preview ignores absent drafts', () => {
  assert.equal(resolveHomeFoundationPreview(base, undefined), base)
})
