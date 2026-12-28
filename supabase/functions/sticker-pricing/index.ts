import { createStickerPricingHandler } from '../_shared/stickerPricingHandler.mjs'

const allowedOrigin = Deno.env.get('STICKER_ALLOWED_ORIGIN') ?? ''
Deno.serve(createStickerPricingHandler(allowedOrigin))
