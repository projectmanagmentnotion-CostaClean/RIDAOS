import { createCommerceCartPricingHandler } from '../_shared/commerceCartPricingHandler.mjs'
import { dtiCorsOriginsForProject } from '../_shared/dtiCommerce.mjs'

const allowedOrigins = dtiCorsOriginsForProject(
  Deno.env.get('COMMERCE_ALLOWED_ORIGINS') ?? '',
  Deno.env.get('SUPABASE_URL') ?? '',
  Deno.env.get('COMMERCE_ALLOWED_ORIGINS_EXTRA') ?? '',
)

Deno.serve(createCommerceCartPricingHandler(allowedOrigins))
