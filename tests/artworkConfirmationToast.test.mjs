import assert from 'node:assert/strict'
import test from 'node:test'
import { shouldShowArtworkConfirmationToast } from '../src/features/artwork-upload/utils/artworkConfirmationToast.mjs'

test('confirmation toast waits for a selected file and explicit customer acceptance', () => {
  assert.equal(shouldShowArtworkConfirmationToast({ confirmed: true, hasFile: false, clientAccepted: false }), false)
  assert.equal(shouldShowArtworkConfirmationToast({ confirmed: true, hasFile: true, clientAccepted: false }), false)
  assert.equal(shouldShowArtworkConfirmationToast({ confirmed: false, hasFile: true, clientAccepted: true }), false)
  assert.equal(shouldShowArtworkConfirmationToast({ confirmed: true, hasFile: true, clientAccepted: true }), true)
})
