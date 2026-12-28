import { accesoriosEntries } from '../../products/accesorios'
import type { CatalogSeoContent } from '../types'

function createAccesorioContent(entry: (typeof accesoriosEntries)[number]): CatalogSeoContent {
  return {
    entryId: entry.id,
    slug: entry.slug,
    seoTitle:
      entry.id.startsWith('pegatina')
        ? 'Pegatinas personalizadas | Troquel, material y acabado | RidaosPrint'
        : `${entry.name} | RidaosPrint`,
    metaDescription:
      entry.id.startsWith('pegatina')
        ? 'Sticker Lab: packs de pegatinas individuales de vinilo blanco para interior, hasta 8 × 8 cm, mate o brillo sin laminar. Precio con IVA incluido.'
        : `${entry.name} con tirada definida, lectura practica de precio y soporte para archivo cuando aplique.`,
    ogImage: entry.id.startsWith('pegatina') ? '/assets/seo/og-pegatinas.jpg' : undefined,
    h1: entry.name,
    eyebrow: entry.id.startsWith('pegatina') ? 'Sticker Lab · pegatinas personalizadas' : 'Accesorios y pegatinas',
    intro:
      entry.id.startsWith('pegatina')
        ? 'Packs de pegatinas individuales de vinilo adhesivo blanco para interior, con el precio total y por unidad visibles antes de pedir.'
        : `${entry.name} dentro de una linea directa para series cortas, promociones o piezas de apoyo de marca.`,
    benefits: [
      entry.id.startsWith('pegatina') ? 'Packs cerrados de 100 a 2.000 unidades con IVA incluido.' : 'Tiradas claras para piezas promocionales.',
      entry.id.startsWith('pegatina') ? 'Vinilo blanco interior, hasta 8 × 8 cm, mate o brillo sin laminar.' : 'Compatibilidad con archivo cuando la pieza lo necesita.',
      'Transicion simple entre compra directa y comprobacion tecnica.',
    ],
    useCases: [
      entry.id.startsWith('pegatina') ? 'Pegatinas para branding y packaging de interior.' : 'Stickers, llaveros y piezas de apoyo para marca urbana.',
      'Lotes de merchandising para acciones locales.',
      'Accesorios que necesitan confirmacion antes de fabricar a volumen.',
    ],
    uploadGuidance: [
      entry.id.startsWith('pegatina') ? 'Sube el diseño del pack; los archivos vectoriales quedan sujetos a validación técnica.' : 'Adjunta archivo cuando la pieza dependa de forma, corte o acabado.',
      entry.id.startsWith('pegatina') ? 'Se incluye un diseño. Diseños adicionales requieren presupuesto.' : 'Las tiradas fijas se respetan segun el catalogo activo.',
      entry.id.startsWith('pegatina') ? 'Mate y brillo se entregan sin laminar y cuestan lo mismo.' : 'Usa notas para indicar acabado o referencias de producción.',
    ],
    faq: [
      {
        question: 'Hay pedido minimo',
        answer: entry.id.startsWith('pegatina') ? 'Sí. El pedido mínimo es un pack de 100 unidades.' : 'Si. Cada accesorio o pegatina parte de una tirada base definida.',
      },
      {
        question: 'Puedo enviar el arte despues',
        answer: entry.id.startsWith('pegatina') ? 'El archivo se adjunta durante la configuración y debe validarse antes de iniciar el plazo de producción.' : 'Si, pero la propuesta sera mas precisa si el archivo ya acompana el pedido.',
      },
    ],
    objectionHandlers: [
      {
        title: 'No se si me conviene carrito o presupuesto',
        response: entry.id.startsWith('pegatina') ? 'Los packs publicados se pueden añadir al carrito con un diseño. Los diseños adicionales y la adaptación gráfica requieren presupuesto.' : 'Si la tirada encaja en la tabla, el carrito funciona. Si no, la propuesta personalizada sigue disponible.',
      },
      {
        title: 'Mi pieza necesita acabado especial',
        response: entry.id.startsWith('pegatina') ? 'La adaptación gráfica cuesta 35 €/hora + IVA y requiere aceptar el presupuesto antes del pago.' : 'Usa notas o pasa a presupuesto para evitar rehacer el pedido mas adelante.',
      },
    ],
    primaryCta: {
      label: 'Anadir al carrito',
    },
    secondaryCta: {
      label: 'Solicitar presupuesto',
      href: '#/presupuesto?service=otro',
    },
  }
}

export const accesoriosSeoContent: CatalogSeoContent[] = accesoriosEntries.map(createAccesorioContent)
