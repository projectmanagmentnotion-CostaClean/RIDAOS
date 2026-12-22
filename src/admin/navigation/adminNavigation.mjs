export const ADMIN_NAVIGATION = [
  {
    id: 'commerce',
    label: 'Ecommerce',
    openByDefault: true,
    items: [
      { label: 'Productos', href: '#/admin/content?zone=CATALOG_PRODUCTS', status: 'local' },
      { label: 'Servicios', href: '#/admin/content?zone=SERVICE_EDITORIALS', status: 'local' },
      { label: 'Pedidos online', href: '#/admin/orders', status: 'demo' },
      { label: 'Solicitudes de presupuesto', status: 'planned' },
    ],
  },
  {
    id: 'content',
    label: 'Contenido',
    openByDefault: true,
    items: [
      { label: 'Contenidos', href: '#/admin/content', status: 'local' },
      { label: 'Medios', status: 'planned' },
      { label: 'SEO y analítica', href: '#/admin/content?zone=SEO_META', status: 'local' },
    ],
  },
  {
    id: 'control-center',
    label: 'Control Center',
    openByDefault: true,
    items: [
      { label: 'Usuarios y permisos', href: '#/admin/accounts', status: 'demo' },
      { label: 'Configuración e integraciones', status: 'planned' },
    ],
  },
  {
    id: 'existing-demos',
    label: 'Otras muestras existentes',
    openByDefault: false,
    items: [
      { label: 'Dashboard de operaciones', href: '#/admin/operations', status: 'demo' },
      { label: 'Atención al cliente', href: '#/admin/service', status: 'demo' },
      { label: 'Revisión de archivos', href: '#/admin/uploads', status: 'demo' },
      { label: 'Clientes de muestra', href: '#/admin/customers', status: 'demo' },
      { label: 'Flujo de producción de muestra', href: '#/admin/production', status: 'demo' },
    ],
  },
]

export const ADMIN_HOME = { label: 'Inicio', href: '#/admin', status: 'demo' }

export function isAdminNavigationItemActive(href, currentHash) {
  const [targetRoute, targetQuery = ''] = String(href ?? '').split('?')
  const [route, currentQuery = ''] = String(currentHash ?? '').split('?')

  if (href === '#/admin') return route === href

  const routeMatches = route === targetRoute || route.startsWith(`${targetRoute}/`)
  if (!routeMatches) return false

  const targetParams = new URLSearchParams(targetQuery)
  const currentParams = new URLSearchParams(currentQuery)

  if (targetParams.size > 0) {
    return [...targetParams].every(([key, value]) => currentParams.get(key) === value)
  }

  // The unfiltered Content Studio destination is active only when no specific zone is selected.
  if (targetRoute === '#/admin/content' && currentParams.has('zone')) return false

  return true
}
