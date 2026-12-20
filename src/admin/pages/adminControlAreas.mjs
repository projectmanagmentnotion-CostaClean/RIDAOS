export const adminControlAreas = [
  {
    title: 'Ecommerce',
    status: 'Alcance limitado',
    detail: 'La compra directa sigue reservada a DTI. Los demás servicios mantienen el flujo de presupuesto.',
    href: '#/admin/orders',
    action: 'Ver pedidos de muestra',
    kind: 'notice',
  },
  {
    title: 'Contenidos',
    status: 'Borradores locales',
    detail: 'El editor permite revisar contenido y guardar borradores en este navegador. No publica cambios.',
    href: '#/admin/content',
    action: 'Abrir editor de contenido',
    kind: 'ready',
  },
  {
    title: 'Área del cliente',
    status: 'Conexión pendiente',
    detail: 'La autenticación, los pedidos y los presupuestos todavía no comparten una cuenta de cliente.',
    kind: 'pending',
  },
  {
    title: 'Usuarios e integraciones',
    status: 'Muestras locales',
    detail: 'Las pantallas existentes no administran permisos ni credenciales reales.',
    href: '#/admin/accounts',
    action: 'Revisar la muestra',
    kind: 'notice',
  },
]
