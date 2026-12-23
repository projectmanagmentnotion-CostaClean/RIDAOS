import test from 'node:test'
import assert from 'node:assert/strict'
import { getRepeatableDtiMeters } from '../src/features/dtf/repeatDtiConfig.mjs'

test('repeat configuration copies only a valid DTI meter value', () => {
  assert.equal(getRepeatableDtiMeters({ meters: 3.5 }), 3.5)
  assert.equal(getRepeatableDtiMeters({ meters: '2' }), 2)
  assert.equal(getRepeatableDtiMeters(null), null)
  assert.equal(getRepeatableDtiMeters({ meters: 0 }), null)
  assert.equal(getRepeatableDtiMeters({ meters: '2m' }), null)
})
