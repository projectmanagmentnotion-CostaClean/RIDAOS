# Checkpoint — diseño y compactación comercial

## Estado al pausar

Rama `feat/ridaos-phase-12b-automotive-carousel`, desde `8a80c42`. El hero utiliza una sola furgoneta, desplazamiento GSAP, sombra de contacto, taller con profundidad y superficie de viewport completo. Los controles móviles priorizan el gesto y el selector. El presupuesto permanece disponible.

Se han compactado las fichas de producto mediante paneles nativos para referencias, materiales, proceso y preguntas. Se mantienen activos los formularios y las 16 combinaciones del configurador. Se ajustaron espacios de servicios, catálogo y DTI. AGENTS, Design System, Phase 12A y Visual QA recogen el estándar.

## Verificación

Build y lint aprobados antes de la última corrección de sombra y del manifiesto. Chromium aprobó el hero en cinco anchos, teclado, gesto, movimiento reducido, Axe y 40 comprobaciones de geometría en 20 rutas comerciales. El informe está en `dist-review/phase-12b-qa/`.

La suite completa detectó dos fallos del inventario de los tres WebP del taller. Se añadieron las entradas al manifiesto y las dos pruebas del manifiesto pasaron. Queda repetir la suite completa y build sobre el commit final, revisar visualmente la sombra y el solapamiento en pantallas bajas, y completar la revisión de densidad y conversión de las demás plantillas. La auditoría de 40 rutas cubre geometría y apertura de paneles cuando existen, con alcance limitado.

La Preview remota sigue en `8a80c42`. Los cambios de este checkpoint quedan locales. Production, main, DNS y servicios externos permanecen intactos. Para continuar, revisar el diff y este checkpoint antes de actualizar la Preview protegida.
