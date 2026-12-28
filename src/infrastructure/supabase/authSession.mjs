export function toCustomerAuthSession(user) {
  if (!user || typeof user.id !== 'string' || !user.id || typeof user.email !== 'string' || !user.email) {
    return { status: 'anonymous', user: null }
  }
  return {
    status: 'authenticated',
    user: { id: user.id, email: user.email, role: 'guest' },
  }
}
