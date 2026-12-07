import { neonesEntries } from '../../services/neones'
import type { CatalogSeoContent } from '../types'

function createNeonContent(entry: (typeof neonesEntries)[number]): CatalogSeoContent {
  return {
    entryId: entry.id,
    slug: entry.slug,
    seoTitle: `${entry.name} | RidaosPrint`,
    metaDescription: `${entry.name} con lectura comercial orientativa y foco en forma, color y complejidad.`,
    h1: entry.name,
    eyebrow: 'Neones y piezas luminosas',
    intro: `${entry.name} pensado para proyectos decorativos o de marca donde la forma y la complejidad mandan el presupuesto final.`,
    benefits: [
      'Lectura comercial seria antes de entrar en fabricacion.',
      'Espacio para archivo, medidas y contexto visual.',
      'Proceso claro para piezas especiales que no deben entrar en compra directa.',
    ],
    useCases: [
      'Interiores comerciales, escaparates y piezas de marca.',
      'Senales decorativas con forma o color personalizado.',
      'Proyectos que necesitan una comprobacion tecnica antes de fabricarse.',
    ],
    uploadGuidance: [
      'Adjunta referencia si ya existe boceto, logo o arte final.',
      'Si el proyecto depende de forma o varios colores, detalla esa parte en el resumen.',
      'La fabricacion final siempre se confirma con una comprobacion tecnica.',
    ],
    faq: [
      {
        question: '¿El precio es cerrado?',
        answer: 'No hay una tarifa cerrada publicada. El precio y el alcance se concretan en una propuesta tras revisar medidas, forma y materiales.',
      },
      {
        question: '¿Incluye instalación?',
        answer: 'La instalación y su coste quedan por confirmar para cada proyecto.',
      },
    ],
    objectionHandlers: [
      {
        title: 'Mi idea todavia no esta definida',
        response: 'La pagina esta preparada para recoger una referencia y convertirla en propuesta comercial.',
      },
      {
        title: 'No sé qué información enviar',
        response: 'El borrador local permite reunir medidas, forma y referencias. Después puedes continuar por correo o WhatsApp y confirmar el envío desde la aplicación que elijas.',
      },
    ],
    primaryCta: {
      label: 'Solicitar presupuesto',
      href: '#/presupuesto?service=neones',
    },
    secondaryCta: {
      label: 'Ir al formulario',
      href: '#/presupuesto?service=neones',
    },
  }
}

export const neonesSeoContent: CatalogSeoContent[] = neonesEntries.map(createNeonContent)
