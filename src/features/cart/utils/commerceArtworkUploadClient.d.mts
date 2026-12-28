export type CommerceArtworkUploadResponse = {
  versionId: string
  version: number
  validation: 'passed' | 'manual_review'
  reviewRequired: boolean
}

export function createCommerceArtworkUploadClient(config: {
  supabaseUrl: string
  anonKey: string
  fetchImpl?: typeof fetch
}): {
  uploadArtwork(input: {
    orderId: string
    lineKey: string
    file: File
    idempotencyKey: string
    guestAccessToken?: string
    authorization?: string
  }): Promise<CommerceArtworkUploadResponse>
}
