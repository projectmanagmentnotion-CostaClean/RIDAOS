import { MAX_ROUTE_SEO_DESCRIPTION_LENGTH, MAX_ROUTE_SEO_TITLE_LENGTH, resolveRouteSeoMeta } from './routeSeoDraft.mjs'

export type RouteSeoMeta = {
  title: string
  description: string
}

export type RouteSeoDraft = Readonly<Record<string, Partial<RouteSeoMeta>>>

export const routeSeoContent: Readonly<Record<string, RouteSeoMeta>> = {
  '#/servicios/wrapping': {
    title: 'Wrapping de vehículos | RidaosPrint',
    description: 'Explora opciones de wrapping para vehículos y prepara una solicitud de presupuesto con el alcance del proyecto.',
  },
  '#/servicios/ppf': {
    title: 'Protección PPF para vehículos | RidaosPrint',
    description: 'Conoce la protección PPF y define las zonas del vehículo para solicitar una propuesta.',
  },
  '#/servicios/rotulacion-comercial': {
    title: 'Rotulación comercial | RidaosPrint',
    description: 'Rotulación para negocios y espacios comerciales. Describe tu superficie y objetivo para preparar una propuesta.',
  },
  '#/servicios/neones': {
    title: 'Rótulos luminosos | RidaosPrint',
    description: 'Explora soluciones de rótulos luminosos y comparte los requisitos de tu espacio para una propuesta.',
  },
  '#/servicios/lonas-carteleria': {
    title: 'Lonas y cartelería | RidaosPrint',
    description: 'Opciones de lonas y cartelería para comunicación visual. Solicita una propuesta según formato y uso.',
  },
  '#/servicios/escaparates': {
    title: 'Vinilos para escaparates | RidaosPrint',
    description: 'Prepara una propuesta para vinilos y comunicación gráfica en escaparates.',
  },
}

export { MAX_ROUTE_SEO_DESCRIPTION_LENGTH, MAX_ROUTE_SEO_TITLE_LENGTH, resolveRouteSeoMeta }

