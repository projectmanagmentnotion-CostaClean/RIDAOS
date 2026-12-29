export function createCommerceArtworkAccessClient(config: {
  supabaseUrl: string
  anonKey: string
  fetchImpl?: typeof fetch
}): {
  downloadFile(input: {
    orderId: string
    versionId: string
    guestAccessToken?: string
    authorization?: string
  }): Promise<{ blob: Blob; downloadName: string }>
}
