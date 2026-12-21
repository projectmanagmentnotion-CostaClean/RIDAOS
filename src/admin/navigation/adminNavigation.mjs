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
  const route = String(currentHash ?? '').split('?')[0]
  if (href === '#/admin') return route === href
  return route === href || route.startsWith(`${href}/`)
}
