export const siteUrl = 'https://ridaos.vercel.app'

export const localSeoContent = {
  organization: {
    name: 'RidaosPrint',
    legalName: 'RidaosPrint',
    description:
      'Impresion personalizada, DTI por metro y proyectos de rotulacion sujetos a propuesta.',
  },
  rotulacion: {
    hero: {
      title: 'Convierte cada trayecto en publicidad.',
      description:
        'Rotulación para furgonetas y vehículos de empresa exclusivamente bajo presupuesto; instalación y desplazamiento se valoran según el proyecto.',
      alternateTitle: 'Tu vehiculo puede trabajar incluso cuando esta aparcado.',
      alternateDescription:
        'Define el vehículo y la cobertura para revisar si el proyecto encaja antes de preparar una propuesta.',
    },
    subcategories: [
      'Rotulacion de furgonetas',
      'Rotulacion comercial',
      'Rotulacion de vehiculos particulares',
      'Rotulacion integral',
      'Media rotulacion',
      'Escaparates',
      'Señaletica',
      'Vehiculos de empresa',
      'Flotas comerciales',
    ],
    faq: [
      {
        question: '¿En qué zona está disponible la rotulación?',
        answer:
          'La instalación y el desplazamiento se coordinan según el proyecto y se concretan en el presupuesto.',
      },
      {
        question: '¿La zona de trabajo está confirmada?',
        answer:
          'La atención y recogida se coordinan con cita previa en Carrer d’Aragó 423, 08013 Barcelona. El horario es 09:30–18:30; confirma la cita antes de desplazarte.',
      },
      {
        question: '¿Tambien hacéis rotulación de flotas comerciales?',
        answer:
          'La viabilidad de flotas, wrapping y cada tipo de cobertura se revisa según los vehículos y el alcance del proyecto.',
      },
      {
        question: '¿Puedo pedir rotulación comercial aunque no tenga el diseño final?',
        answer:
          'Sí. Puedes preparar el alcance y contactar por correo o WhatsApp desde la web. El modelo, la cobertura y el precio se confirman en el presupuesto.',
      },
    ],
    breadcrumbs: [
      { name: 'Home', path: '/' },
      { name: 'Rotulacion', path: '/servicios/rotulacion' },
    ],
  },
} as const
