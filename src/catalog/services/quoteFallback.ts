export const quoteFallbackServices = [
  { key: 'wrapping', label: 'Wrapping de vehículo particular', route: '#/presupuesto?service=wrapping' },
  { key: 'ppf', label: 'Protección PPF', route: '#/presupuesto?service=ppf' },
  { key: 'rotulacion-comercial', label: 'Rotulación comercial', route: '#/presupuesto?service=rotulacion-comercial' },
  { key: 'escaparates', label: 'Escaparates', route: '#/presupuesto?service=escaparates' },
  {
    key: 'diseno-grafico',
    label: 'Diseno grafico',
    route: '#/presupuesto?service=diseno-grafico',
  },
  {
    key: 'otro',
    label: 'Otro',
    route: '#/presupuesto?service=otro',
  },
] as const
