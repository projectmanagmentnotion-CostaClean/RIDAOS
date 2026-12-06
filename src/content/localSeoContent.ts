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
        'Rotulación para furgonetas y vehículos de empresa con alcance, materiales y condiciones pendientes de confirmar en una propuesta.',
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
          'La cobertura geográfica y la disponibilidad de instalación deben confirmarse para el vehículo y el alcance solicitados.',
      },
      {
        question: '¿La zona de trabajo está confirmada?',
        answer:
          'La zona de trabajo debe confirmarse antes de preparar una propuesta; no hay cobertura publicable verificada en esta versión.',
      },
      {
        question: '¿Tambien hacéis rotulación de flotas comerciales?',
        answer:
          'La viabilidad de flotas, wrapping y cada tipo de cobertura se revisa según los vehículos y el alcance del proyecto.',
      },
      {
        question: '¿Puedo pedir rotulación comercial aunque no tenga el diseño final?',
        answer:
          'Puedes preparar un borrador local con las opciones del vehículo. El canal de envío comercial sigue pendiente de confirmación.',
      },
    ],
    breadcrumbs: [
      { name: 'Home', path: '/' },
      { name: 'Rotulacion', path: '/servicios/rotulacion' },
    ],
  },
} as const
