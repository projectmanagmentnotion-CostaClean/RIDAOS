import { accesoriosEntries } from '../products/accesorios'
import { dtfEntry } from '../products/dtf'
import { materialesEntries } from '../products/materiales'
import { papeleriaEntries } from '../products/papeleria'
import { textilEntries } from '../products/textil'
import { carteleriaEntries } from '../services/carteleria'
import { neonesEntries } from '../services/neones'
import { rotulacionEntries } from '../services/rotulacion'
import type { CatalogEntry } from '../../types/product'
import type { ConversionBlock } from './conversionTypes'

function createSharedBlock(
  entry: CatalogEntry,
  overrides: Partial<ConversionBlock> = {},
): ConversionBlock {
  const quoteOnly = entry.category !== 'dtf'

  return {
    entryId: entry.id,
    trustBullets: quoteOnly
      ? [
          'Precio, alcance y plazo se confirman en la propuesta.',
          'La disponibilidad y las condiciones se revisan para cada proyecto.',
          'La necesidad de revisión técnica se confirma según el trabajo.',
        ]
      : [
          'Precios sin IVA visibles en el flujo.',
          'Comprobacion tecnica antes de fabricar cuando hace falta.',
          'Pedido, cesta y seguimiento preparados dentro del mismo flujo.',
        ],
    urgencyMessage: 'Si el proyecto tiene prioridad, deja ese contexto claro desde la configuracion.',
    riskReducer: quoteOnly
      ? 'El borrador recoge el alcance; la propuesta confirma el precio y las condiciones.'
      : 'Antes de avanzar, ves el encaje comercial del pedido con una lectura clara.',
    productionPromise: quoteOnly
      ? 'El calendario de fabricación se confirma en la propuesta tras revisar el proyecto.'
      : 'La fabricacion se confirma con archivo, medidas y condiciones claras.',
    whatsappPrompt: 'Si necesitas aclarar un caso especial, deja la referencia lista para atencion directa.',
    reviewNotice: quoteOnly
      ? 'La necesidad de revisión técnica y el archivo se confirman según el proyecto.'
      : 'Comprobamos archivo, medidas o complejidad antes de cerrar el trabajo.',
    qualityProof: quoteOnly
      ? 'Materiales y acabados se concretan en la propuesta.'
      : 'Base premium pensada para pedidos serios, no para formularios genericos.',
    socialProofHint: quoteOnly
      ? 'No se muestran trabajos de clientes hasta contar con referencias y permisos autorizados.'
      : 'Casos reales y ejemplos visuales alineados con cada servicio.',
    ...overrides,
    ...(quoteOnly ? {
      trustBullets: ['El alcance se revisa antes de preparar la propuesta.', 'Precio y plazo se confirman en el presupuesto.'],
      riskReducer: 'El borrador recoge las opciones para preparar una propuesta.',
      productionPromise: 'El calendario se confirma al valorar el proyecto.',
      reviewNotice: 'Se revisan medidas, soporte y archivo antes de cerrar la propuesta.',
    } : {}),
  }
}

export const conversionBlocks: ConversionBlock[] = [
  createSharedBlock(dtfEntry, {
    trustBullets: [
      'Precio base por metro visible antes del checkout.',
      'Preview y checklist integrados en el flujo.',
      'Pedido listo para confirmar archivo y seguir al siguiente paso.',
    ],
    urgencyMessage: 'Marca urgencia solo cuando realmente necesites acelerar la entrega.',
    riskReducer: 'No avanzas a ciegas: el total y el archivo quedan visibles antes de seguir.',
    qualityProof: 'DTI marca el nivel de control y precision esperado en toda la experiencia de compra.',
  }),
  ...textilEntries.map((entry) =>
    createSharedBlock(entry, {
      productionPromise: 'El pedido textil queda listo para confirmar stock, arte y fecha de salida.',
      qualityProof: 'Textil pensado para trabajos de serie corta, merch y reposiciones profesionales.',
    }),
  ),
  ...papeleriaEntries.map((entry) =>
    createSharedBlock(entry, {
      reviewNotice: 'La tirada y el archivo se comprueban antes de confirmar el trabajo.',
      qualityProof: 'Papeleria enfocada en tiradas con lectura clara, no en listados confusos.',
    }),
  ),
  ...materialesEntries.map((entry) =>
    createSharedBlock(entry, {
      urgencyMessage: 'Si el proyecto depende de instalacion o soporte final, usalo como punto de partida y no como cierre tecnico.',
      qualityProof: 'Materiales preparados para retail, escaparate y senaletica con lectura comercial directa.',
    }),
  ),
  ...accesoriosEntries.map((entry) =>
    createSharedBlock(entry, {
      reviewNotice: 'Las tiradas y acabados se comprueban antes de lanzar la pieza final.',
      qualityProof: 'Accesorios y stickers pensados para marca urbana y promociones con criterio.',
    }),
  ),
  ...rotulacionEntries.map((entry) =>
    createSharedBlock(entry, {
      riskReducer: 'El precio y el alcance se confirman en la propuesta tras revisar el vehículo.',
      productionPromise: 'La rotulacion del vehiculo se confirma con cobertura, medida y propuesta cerrada.',
      socialProofHint: 'No se muestran trabajos de vehículos hasta contar con referencias y permisos autorizados.',
    }),
  ),
  ...neonesEntries.map((entry) =>
    createSharedBlock(entry, {
      riskReducer: 'La complejidad formal y cromatica se recoge antes de prometer plazos o precio final.',
      productionPromise: 'Las piezas luminosas pasan a propuesta y comprobacion tecnica antes de fabricar.',
    }),
  ),
  ...carteleriaEntries.map((entry) =>
    createSharedBlock(entry, {
      riskReducer: 'La carteleria compleja entra al flujo correcto desde el principio: propuesta, no compra directa.',
      productionPromise: 'Gran formato, medidas y confeccion se comprueban antes de cerrar el pedido.',
    }),
  ),
]
