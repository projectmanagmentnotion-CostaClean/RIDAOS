import assert from 'node:assert/strict'
import test from 'node:test'
import { parseUploadStorageDto } from '../src/domain/storage/validation/parseUploadDto.ts'

const validUpload = {
  id: 'upload-local-1',
  itemId: 'item-local-1',
  fileName: 'artwork.pdf',
  fileType: 'application/pdf',
  fileSize: 1024,
  formatLabel: 'PDF',
  status: 'pending_review',
  uploadedAt: '2026-12-26T11:00:00.000Z',
}

test('upload storage DTO preserves a valid record with a known status and date', () => {
  const parsed = parseUploadStorageDto(validUpload)
  assert.ok(parsed)
  for (const [key, value] of Object.entries(validUpload)) {
    assert.equal(parsed[key], value, key)
  }
})

test('upload storage DTO rejects invalid dates and unknown status values', () => {
  assert.equal(parseUploadStorageDto({ ...validUpload, uploadedAt: 'not-a-date' }), null)
  assert.equal(parseUploadStorageDto({ ...validUpload, uploadedAt: '' }), null)
  assert.equal(parseUploadStorageDto({ ...validUpload, status: 'uploaded-ish' }), null)
})

test('upload storage DTO rejects negative file sizes', () => {
  assert.equal(parseUploadStorageDto({ ...validUpload, fileSize: -1 }), null)
})
