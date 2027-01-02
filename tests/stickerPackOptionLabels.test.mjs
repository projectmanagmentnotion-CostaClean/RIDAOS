import test from 'node:test'
import assert from 'node:assert/strict'
import { STICKER_PACK_OPTIONS, STICKER_PACK_PRICES_CENTS } from '../supabase/functions/_shared/stickerLabPricing.mjs'

test('Sticker Lab pack options show the approved total and unit price with VAT included', () => {
  const expected = [
    ['100', '100 unidades · 45,00 € · 0,450 €/ud aprox. IVA incl.'],
    ['200', '200 unidades · 65,00 € · 0,325 €/ud aprox. IVA incl.'],
    ['300', '300 unidades · 80,00 € · 0,267 €/ud aprox. IVA incl.'],
    ['500', '500 unidades · 100,00 € · 0,200 €/ud aprox. IVA incl.'],
    ['1000', '1.000 unidades · 180,00 € · 0,180 €/ud aprox. IVA incl.'],
    ['1500', '1.500 unidades · 240,00 € · 0,160 €/ud aprox. IVA incl.'],
    ['2000', '2.000 unidades · 280,00 € · 0,140 €/ud aprox. IVA incl.'],
  ]

  assert.deepEqual(
    STICKER_PACK_OPTIONS.map(({ value, label }) => ({ value, label: label.replaceAll('\u00a0', ' ') })),
    expected.map(([value, label]) => ({ value, label })),
  )
  for (const [quantity, label] of expected) {
    assert.ok(STICKER_PACK_PRICES_CENTS[quantity] > 0)
    assert.match(label, /IVA incl\.$/)
  }
})
