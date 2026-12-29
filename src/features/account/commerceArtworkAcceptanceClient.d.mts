export function createCommerceArtworkAcceptanceClient(config: {
  supabaseUrl: string
  anonKey: string
  fetchImpl?: typeof fetch
}): {
  acceptReference(input: {
    orderId: string
    versionId: string
    idempotencyKey: string
    guestAccessToken?: string
    authorization?: string
  }): Promise<{ versionId: string; acceptedAt: string; idempotentReplay: boolean }>
}
