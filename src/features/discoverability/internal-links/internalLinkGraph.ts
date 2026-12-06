import { getCanonicalProductHref, getPublicHref } from '../../../lib/navigation'
import type { DiscoverabilityLink } from '../types/discoverability'

export const internalLinkGraph: Record<string, DiscoverabilityLink[]> = {
  rotulacion: [
    { id: 'il-rot-contact', title: 'Solicitar propuesta de rotulacion', description: 'Entrada comercial directa para proyectos con medicion o instalacion.', href: '#/contacto' },
    { id: 'il-rot-design', title: 'Explorar diseño gráfico', description: 'Prepara identidad, materiales y artes para producir.', href: getPublicHref('disenoGrafico') },
    { id: 'il-rot-carteleria', title: 'Explorar carteleria y escaparates', description: 'Conecta vehiculo y punto de venta.', href: getPublicHref('carteleria') },
    { id: 'il-rot-materials', title: 'Ver materiales y soportes', description: 'Puente a vinilo, laminado y acabados.', href: getCanonicalProductHref('vinilo') },
  ],
  dtf: [
    { id: 'il-dtf-guide', title: 'Preparar archivo DTF', description: 'Checklist previo a imprimir.', href: '#/guia' },
    { id: 'il-dtf-textil', title: 'Explorar textil personalizado', description: 'Soportes finales para aplicar DTF.', href: getCanonicalProductHref('textil') },
    { id: 'il-dtf-contact', title: 'Pedir ayuda con el archivo', description: 'Consulta tecnica o comercial antes de producir.', href: '#/contacto' },
  ],
  catalogo: [
    { id: 'il-cat-rot', title: 'Ir a rotulacion', description: 'Hub principal de vehiculos y branding visible.', href: getPublicHref('rotulacion') },
    { id: 'il-cat-dtf', title: 'Ir a DTF por metro', description: 'Configuracion directa para impresion textil.', href: getCanonicalProductHref('dtf') },
    { id: 'il-cat-guide', title: 'Abrir guia de archivos', description: 'Ayuda tecnica antes de configurar o pedir.', href: '#/guia' },
  ],
}
