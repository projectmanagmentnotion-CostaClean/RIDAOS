import { ppfConceptImage } from '../lib/responsivePpf'

export type EditorialServiceKey = 'wrapping' | 'ppf' | 'rotulacion-comercial' | 'escaparates' | 'lonas-carteleria' | 'diseno-grafico'
export type ServiceComposition = 'vehicle' | 'precision' | 'architecture' | 'glass' | 'large-format' | 'studio'

export type ServiceEditorial = {
  key: EditorialServiceKey
  service: string
  composition: ServiceComposition
  eyebrow: string
  title: string
  description: string
  visualTitle: string
  visualNote: string
  visualSrc?: string
  baseVisualSrc?: string
  cta: string
  detailTitle: string
  detailCopy: string
  nextSteps: string[]
  decisionLabel: string
  decisions: { label: string; detail: string }[]
}

export const serviceEditorials: Record<EditorialServiceKey, ServiceEditorial> = {
  wrapping: {
    key: 'wrapping', service: 'wrapping', composition: 'vehicle', eyebrow: 'Vehículo particular · propuesta a medida',
    title: 'Un acabado nuevo para tu vehículo.',
    description: 'Cuéntanos qué vehículo quieres transformar, qué acabado tienes en mente y qué resultado buscas. El alcance se concreta en una propuesta.',
    visualTitle: 'Cambio de acabado', visualNote: 'Concepto visual provisional; no representa un vehículo ni un trabajo realizado por Ridaos.', visualSrc: '/assets/editorial/pilot-concepts/wrapping-concept-r01.webp',
    cta: 'Pedir propuesta de wrapping', detailTitle: 'Primero, el vehículo. Después, el acabado.',
    detailCopy: 'La propuesta parte del modelo, el estado del soporte y el acabado que quieres explorar. Los materiales, la instalación y la viabilidad se confirman al revisar el proyecto.',
    nextSteps: ['Modelo y año del vehículo', 'Acabado o referencia visual', 'Zona y alcance que quieres consultar'],
    decisionLabel: 'Acabado que quieres explorar',
    decisions: [
      { label: 'Color', detail: 'Describe el tono y la combinación que tienes en mente.' },
      { label: 'Textura', detail: 'Comparte una referencia del acabado visual que buscas.' },
      { label: 'Orientación', detail: 'Podemos revisar contigo las opciones cuando conozcamos el vehículo.' },
    ],
  },
  ppf: {
    key: 'ppf', service: 'ppf', composition: 'precision', eyebrow: 'PPF · alcance por valorar',
    title: 'Protección PPF, definida para tu proyecto.',
    description: 'Indica qué zonas quieres consultar o pide orientación si todavía no lo tienes claro. La compatibilidad y el alcance exactos se revisan con el instalador.',
    visualTitle: 'Mapa conceptual de consulta', visualNote: 'Las zonas son referencias para la conversación; no constituyen una especificación técnica ni una promesa de cobertura. Imagen conceptual provisional; no es un trabajo de Ridaos.', visualSrc: ppfConceptImage,
    cta: 'Consultar PPF', detailTitle: 'Una consulta técnica antes de cerrar el alcance.',
    detailCopy: 'El vehículo, la superficie y las zonas de interés se revisan antes de proponer una solución. No se asignan materiales, prestaciones ni garantías desde esta página.',
    nextSteps: ['Modelo y año del vehículo', 'Zonas de interés', 'Fotos de referencia, si te resulta útil'],
    decisionLabel: 'Zona que quieres consultar',
    decisions: [
      { label: 'Zona frontal', detail: 'Indica qué superficies delanteras te interesa revisar.' },
      { label: 'Zona lateral', detail: 'Describe los laterales y las zonas de impacto que te preocupan.' },
      { label: 'Quiero orientación', detail: 'La cobertura se definirá después de revisar el vehículo.' },
    ],
  },
  'rotulacion-comercial': {
    key: 'rotulacion-comercial', service: 'rotulacion-comercial', composition: 'architecture', eyebrow: 'Rotulación comercial · negocios',
    title: 'Tu espacio también habla de tu marca.',
    description: 'Prepara una propuesta para rotulación de negocio, con el soporte y el alcance por concretar tras conocer el espacio.',
    visualTitle: 'Espacio comercial', visualNote: 'Concepto visual provisional; no representa un comercio ni una instalación real de Ridaos.', visualSrc: '/assets/editorial/pilot-concepts/signage-concept-r01.webp',
    cta: 'Consultar rotulación comercial', detailTitle: 'La propuesta empieza por entender el lugar.',
    detailCopy: 'Comparte el tipo de espacio, las medidas que conozcas y el objetivo de comunicación. La solución, los materiales y cualquier instalación se valoran para cada proyecto.',
    nextSteps: ['Tipo de negocio y soporte', 'Medidas aproximadas', 'Ubicación y referencias del espacio'],
    decisionLabel: 'Espacio que quieres rotular',
    decisions: [
      { label: 'Fachada', detail: 'Comparte medidas aproximadas y una vista del acceso.' },
      { label: 'Superficie interior', detail: 'Describe el soporte y el mensaje que quieres mostrar.' },
      { label: 'Otro soporte', detail: 'Indica dónde se colocaría y qué uso tendrá.' },
    ],
  },
  escaparates: {
    key: 'escaparates', service: 'escaparates', composition: 'glass', eyebrow: 'Escaparates · comunicación en cristal',
    title: 'Haz sitio a una nueva idea en tu escaparate.',
    description: 'Cuéntanos qué quieres comunicar, qué superficie tienes y si ya cuentas con diseño o necesitas prepararlo.',
    visualTitle: 'Estudio de escaparate', visualNote: 'Ilustración conceptual provisional de vinilo sobre cristal; no representa un comercio ni un trabajo terminado.', visualSrc: '/assets/editorial/storefronts/storefront-glass-concept-r01.svg',
    baseVisualSrc: '/assets/editorial/storefronts/storefront-glass-neutral-r01.svg',
    cta: 'Plantear mi escaparate', detailTitle: 'Una propuesta pensada para el espacio real.',
    detailCopy: 'La lectura del cristal, las medidas y el mensaje determinan el planteamiento. Los materiales, la colocación y el alcance se confirman después de revisar la referencia.',
    nextSteps: ['Foto o descripción del cristal', 'Ancho y alto aproximados', 'Mensaje, marca o fecha de campaña'],
    decisionLabel: 'Objetivo del escaparate',
    decisions: [
      { label: 'Comunicar una campaña', detail: 'Indica el mensaje y las fechas previstas.' },
      { label: 'Revisar el diseño', detail: 'Comparte el diseño existente y el tamaño del cristal.' },
      { label: 'Explorar una propuesta', detail: 'Describe el espacio y lo que quieres comunicar.' },
    ],
  },
  'lonas-carteleria': {
    key: 'lonas-carteleria', service: 'carteleria', composition: 'large-format', eyebrow: 'Lonas y cartelería · gran formato',
    title: 'Un mensaje claro, en el formato que necesita.',
    description: 'Lonas y cartelería se preparan como propuesta según medidas, uso y acabado. Comparte lo que ya tengas definido.',
    visualTitle: 'Composición de gran formato', visualNote: 'Ilustración conceptual de una lona; no muestra una pieza producida ni instalada por Ridaos.', visualSrc: '/assets/editorial/large-format/large-format-banner-concept-r01.svg',
    cta: 'Pedir propuesta de gran formato', detailTitle: 'Medida, soporte y contexto.',
    detailCopy: 'La propuesta se ajusta a las dimensiones, el uso previsto y la confección necesaria. El precio y los plazos se confirman después de revisar esos datos.',
    nextSteps: ['Ancho y alto aproximados', 'Interior o exterior', 'Confección o acabado, si ya lo conoces'],
    decisionLabel: 'Pieza que necesitas',
    decisions: [
      { label: 'Lona', detail: 'Indica medidas, ubicación y forma de colocación.' },
      { label: 'Cartelería', detail: 'Describe el soporte, tamaño y entorno de uso.' },
      { label: 'Necesito asesoramiento', detail: 'Comparte el mensaje y el lugar donde se verá.' },
    ],
  },
  'diseno-grafico': {
    key: 'diseno-grafico', service: 'diseno-grafico', composition: 'studio', eyebrow: 'Diseño gráfico · briefing creativo',
    title: 'Demos forma a la idea antes de producirla.',
    description: 'Comparte tu objetivo, el material que ya existe y dónde se aplicará. El alcance de diseño se define contigo en una propuesta.',
    visualTitle: 'Mesa de trabajo conceptual', visualNote: 'Ilustración conceptual de una composición gráfica; no es un portfolio de proyectos de clientes.', visualSrc: '/assets/editorial/graphic-design/graphic-design-studio-concept-r01.svg',
    cta: 'Consultar diseño gráfico', detailTitle: 'Una dirección clara para el siguiente paso.',
    detailCopy: 'La primera conversación ordena objetivo, formatos, piezas y material de partida. No mostramos casos de clientes hasta contar con trabajos y permisos autorizados.',
    nextSteps: ['Objetivo y público', 'Formatos o piezas que necesitas', 'Logo, boceto o referencias disponibles'],
    decisionLabel: 'Punto de partida creativo',
    decisions: [
      { label: 'Diseño desde cero', detail: 'Describe el objetivo, el público y las piezas necesarias.' },
      { label: 'Adaptar un diseño', detail: 'Indica qué material tienes y qué formatos necesitas.' },
      { label: 'Revisar un archivo', detail: 'Explica el soporte final y las dudas que quieres resolver.' },
    ],
  },
}

