import { webQaRequest } from './webQaRestClient'

export type WebQaCustomerProfile = {
  user_id: string
  display_name: string | null
  locale: string
  created_at: string
  updated_at: string
}

export type WebQaCustomerOrderLink = {
  source_order_ref: string
  linked_at: string
}

function ownUserQuery(userId: string, select: string) {
  const params = new URLSearchParams({ select, user_id: `eq.${userId}` })
  return params.toString()
}

export const webQaCustomerRepository = {
  async getProfile(userId: string): Promise<WebQaCustomerProfile | null> {
    const rows = await webQaRequest<WebQaCustomerProfile[]>(`/rest/v1/web_customer_profiles?${ownUserQuery(userId, 'user_id,display_name,locale,created_at,updated_at')}`)
    return rows[0] ?? null
  },

  async createProfile(userId: string): Promise<WebQaCustomerProfile> {
    const rows = await webQaRequest<WebQaCustomerProfile[]>('/rest/v1/web_customer_profiles', {
      method: 'POST',
      headers: { prefer: 'return=representation' },
      body: JSON.stringify({ user_id: userId, locale: 'es-ES' }),
    })
    if (!rows[0]) throw new Error('Supabase Web QA no devolvió el perfil creado.')
    return rows[0]
  },

  async updateProfile(userId: string, displayName: string): Promise<WebQaCustomerProfile> {
    const rows = await webQaRequest<WebQaCustomerProfile[]>(`/rest/v1/web_customer_profiles?${ownUserQuery(userId, 'user_id,display_name,locale,created_at,updated_at')}`, {
      method: 'PATCH',
      headers: { prefer: 'return=representation' },
      body: JSON.stringify({ display_name: displayName.trim().slice(0, 120) || null }),
    })
    if (!rows[0]) throw new Error('No se pudo actualizar el perfil de esta cuenta en Web QA.')
    return rows[0]
  },

  async getLinkedOrders(userId: string): Promise<WebQaCustomerOrderLink[]> {
    const params = new URLSearchParams({
      select: 'source_order_ref,linked_at',
      customer_user_id: `eq.${userId}`,
      source_system: 'eq.dti',
      order: 'linked_at.desc',
    })
    return await webQaRequest<WebQaCustomerOrderLink[]>(`/rest/v1/web_customer_order_links?${params}`)
  },
}
