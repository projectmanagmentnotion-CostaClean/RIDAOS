const baseAreas = [
  {
    title: 'Proyecto de datos QA',
    status: 'Aislado · Free',
    detail: 'Ridaos Web QA está provisionado en París; el esquema, las reglas RLS y los índices están preparados. La Preview aún no conecta con este proyecto: faltan variables exclusivas para una rama protegida y cuentas de prueba autorizadas.',
    href: '#/admin/content',
    action: 'Continuar edición local',
    kind: 'notice',
  },
  {
    title: 'Ecommerce',
    status: 'Borrador local · DTI-only',
    detail: 'La compra directa sigue reservada a DTI. Los presupuestos de otros servicios se guardan en este navegador; no se transmiten ni crean pedidos.',
    href: '#/solicitar-presupuesto',
    action: 'Abrir borrador de presupuesto',
    kind: 'notice',
  },
  {
    title: 'Contenidos',
    status: 'Borradores locales',
    detail: 'El editor compartido y los permisos están implementados. Hasta configurar la Preview QA, los borradores siguen guardándose en este navegador y no se publican ni sincronizan.',
    href: '#/admin/content',
    action: 'Abrir editor de contenido',
    kind: 'ready',
  },
  {
    title: 'Área del cliente',
    status: 'QA preparado · sin usuarios',
    detail: 'El perfil y las referencias de pedidos ya están conectados al esquema aislado. Falta configurar la Preview QA y provisionar cuentas de prueba autorizadas; no se muestran datos de pedidos ni se crean pedidos desde aquí.',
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

export function getAdminControlAreas({ sharedWebQaConfigured = false } = {}) {
  if (!sharedWebQaConfigured) return baseAreas

  return baseAreas.map((area) => {
    if (area.title === 'Proyecto de datos QA') {
      return {
        ...area,
        status: 'Preview configurada · Free',
        detail: 'Ridaos Web QA está provisionado en París; el esquema y los índices están aplicados. La Preview tiene URL y clave pública para el alias QA, pero falta verificar una sesión autenticada y RLS con cuentas de prueba.',
        action: 'Abrir CMS compartido',
      }
    }
    if (area.title === 'Contenidos') {
      return {
        ...area,
        status: 'CMS compartido configurado',
        detail: 'Esta Preview usa la conexión compartida de Ridaos Web QA. Inicia sesión con un rol editorial para probar lectura y borradores; la publicación todavía no se ha verificado en red.',
      }
    }
    if (area.title === 'Área del cliente') {
      return {
        ...area,
        status: 'Preview configurada · sin usuarios',
        detail: 'El perfil y las referencias DTI están preparados en el esquema QA. Aún faltan cuentas de prueba autorizadas y una verificación de propiedad de datos con sesión real.',
      }
    }
    return area
  })
}

export const adminControlAreas = getAdminControlAreas()
