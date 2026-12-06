import { rotulacionEntries } from '../../services/rotulacion'
import { localSeoContent } from '../../../content/localSeoContent'
import { getPublicHref } from '../../../lib/navigation'
import type { CatalogSeoContent } from '../types'

function createRotulacionContent(entry: (typeof rotulacionEntries)[number]): CatalogSeoContent {
  return {
    entryId: entry.id,
    slug: entry.slug,
    seoTitle: 'Rotulación de vehículos y furgonetas | RidaosPrint',
    metaDescription:
      'Rotulación de vehículos y furgonetas. La zona de trabajo, materiales, cobertura e instalación se confirman según cada proyecto.',
    ogImage: '/assets/brand/ridaos-mark-square-512.png',
    h1: 'Rotulacion premium para vehiculos y negocios.',
    eyebrow: 'Rotulacion comercial / vehiculos / flotas',
    intro:
      'Describe el vehículo y la cobertura que te interesa. La disponibilidad, la zona de trabajo y las condiciones se confirman antes de una propuesta.',
    benefits: [
      'Rotulacion de furgonetas, vehiculos comerciales y particulares con lectura clara del alcance.',
      'Opciones para describir la cobertura que necesitas en el borrador local.',
      'Proceso pensado para negocios que necesitan visibilidad en calle sin depender de explicaciones largas.',
    ],
    useCases: [
      'Vehículos comerciales y particulares, según disponibilidad por confirmar.',
      'Cobertura parcial o integral, sujeta a revisión del vehículo.',
      'Proyectos relacionados con imagen comercial y vinilo, previa confirmación de alcance.',
    ],
    uploadGuidance: [
      'El archivo final ayuda, pero puedes pedir propuesta aunque todavia no tengas el diseño cerrado.',
      'Indica tipo de vehiculo, cobertura aproximada y zona de trabajo para orientar mejor la propuesta.',
      'La medicion final, materiales y montaje se confirman antes de fabricar e instalar.',
    ],
    faq: [...localSeoContent.rotulacion.faq],
    objectionHandlers: [
      {
        title: 'No quiero pedir presupuesto sin saber si encaja en mi presupuesto',
        response: 'El borrador recoge las opciones elegidas. El precio y el alcance solo se determinan tras confirmar disponibilidad y revisar el vehículo.',
      },
      {
        title: 'Todavia no tengo el arte final',
        response: 'Puedes avanzar igual. Primero cerramos cobertura, objetivos y soporte, y despues revisamos el diseño final.',
      },
    ],
    primaryCta: {
      label: 'Solicitar presupuesto',
      href: '#/presupuesto?service=rotulacion',
    },
    secondaryCta: {
      label: 'Explorar diseño gráfico',
      href: getPublicHref('disenoGrafico'),
    },
    localCoverage: [],
  }
}

export const rotulacionSeoContent: CatalogSeoContent[] = rotulacionEntries.map(createRotulacionContent)
