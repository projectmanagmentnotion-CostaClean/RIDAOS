# Fase 02A — revisión de conceptos en Google Stitch

Fecha: 2026-12-05<br>
Estado: conceptos generados y revisados; dirección artística pendiente de aprobación del propietario.<br>
Proyecto: [RIDAOS CINEMATIC COMMERCE — Master Design](https://stitch.withgoogle.com/projects/16383278581809718716) (`projects/16383278581809718716`, privado).

## Alcance y preservación

Se creó un proyecto Stitch independiente. El proyecto anterior **RIDAOS DTI PERFORMANCE LAB V1.6** no se usó ni sobrescribió. Se generaron y revisaron seis pantallas principales: tres propuestas de escritorio y sus versiones móviles. El canvas de Stitch muestra ahora las seis pantallas, con los artboards de escritorio a 1440 px y los móviles a 390 px. Se ocultó una primera variante móvil redundante de A, sin borrarla.

No se editaron el frontend funcional, Supabase, Stripe, la política DTI-only ni Production. Figma no se utilizó; hace falta que el propietario seleccione y apruebe una dirección antes de continuar.

## Enlaces y capturas verificables

Todos los enlaces abren el proyecto privado; los identificadores permiten localizar cada pantalla. Los recursos de captura y HTML pertenecen al proyecto Stitch.

| Concepto | Artboard | Screen ID | Screenshot file ID | HTML file ID |
| --- | --- | --- | --- | --- |
| A — Industrial Cinema | Desktop 1440 px | `97c8fcc82abc4dd797469411e2203e13` | `49175245c2b1499bbfa97bb442f5115f` | `7fe6afa46a244536869dd7c818e30e24` |
| A — Industrial Cinema | Mobile 390 px | `4103eb244d144224b38c1db51c980063` | `491419a4a5d24a1b88174af12a979381` | `6a0aa12928cb4656b3c3f49aafe122d5` |
| B — Editorial Premium | Desktop 1440 px | `709b2828dda24868ba6e0782b43d0132` | `5733ada14f6d4f47b6fb7c8a9c4041b9` | `5ffc1097fca04eeabd60593daf439f08` |
| B — Editorial Premium | Mobile 390 px | `1b6ccc8490ef48fa9f655f28c86e1808` | `3f84ca5a56ad46c4830b92e5c1624a64` | `6aad5521faf34ab584f628eca9230552` |
| C — Creative Performance | Desktop 1440 px | `1be9aa96349b40828932f58a71fb89cb` | `b3b024b087ec4c5aabd6313cb2dbba66` | `73d3b60bec65470fb15b8acc8315986b` |
| C — Creative Performance | Mobile 390 px | `735b48afd25441a282b2a13979af1334` | `17f575a96cbd4fdb9341300b9a8ba533` | `af6fab8310434d34b2cc233e2ab77355` |

Variante A móvil oculta como duplicada: screen `0aa7cf78b2e449188679d928aade8b64`, screenshot `24b5c0cf2cf4404ebca81354719415c7`. Se conserva en Stitch para no perder el avance.

Las capturas originales de Stitch son PNG de 2560 px de ancho para escritorio y 780 px para móvil. Los artboards del canvas se ajustaron a 1440/390 px; el PNG de escritorio se generó antes del ajuste del artboard y no prueba por sí solo el render final a 1440 px. La captura móvil tiene el doble de los 390 px CSS. Confirmar el render responsive en navegador antes de aprobar una implementación.

La comprobación final de los seis recursos con `get_screen` mantiene los mismos IDs de captura y HTML de la tabla. La inspección del DOM del canvas también mostró que una pasada posterior de `edit_screens` no sustituyó el copy visible de A desktop: siguen apareciendo “TALLER DE PRODUCCIÓN PROPIA”, maquinaria propia y “sin intermediarios”. No se considera aplicada ni aprobada esa limpieza. En B desktop continúa “sin intermediarios” y “resistencia al lavado”; C desktop conserva copy de taller propio. La imagen editorial de B móvil también sigue visible. Por tanto, las correcciones anunciadas por la herramienta no se toman como cambios guardados; esas afirmaciones e imágenes quedan expresamente pendientes de revisión/corrección en Stitch.

## Comparativa de diseño

Puntuación profesional heurística de 1 a 5, sintetizada a partir de las revisiones independientes de Dirección de Diseño, UX/UI y Visual QA. No son resultados de conversión ni mediciones de usuarios.

| Concepto | Impacto visual | Identidad de marca | Entendimiento | Simpleza | Conversión cualitativa | Experiencia móvil | Viabilidad técnica | Escalabilidad |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| A — Industrial Cinema | 4.5 | 4.5 | 4 | 4 | 4 | 4 | 3 | 3 |
| B — Editorial Premium | 4 | 3.5 | 5 | 4 | 4 | 4 | 3 | 4 |
| C — Creative Performance | 4.5 | 4 | 4 | 4 | 5 | 4 | 4 | 4 |

### A — Industrial Cinema

Ofrece el contraste más cinematográfico y el acento lima tiene mucho peso. El tratamiento completamente oscuro tiende a hacer que la portada parezca centrada en vehículos o DTI, aunque el contenido incluye impresión, negocios y diseño gráfico. Se eligió la pantalla móvil `4103…`: expone claramente los dos CTA y conserva los servicios. La otra variante móvil queda oculta como duplicada. La pantalla desktop contiene afirmaciones específicas de producción (“controlamos impresión, corte y laminado”, “sin intermediarios” y maquinaria propia) que no están confirmadas en las fuentes revisadas; no se deben aprobar como copy final.

### B — Editorial Premium

Es la opción más clara para separar compra directa y presupuesto. DTI y pegatinas presentan **Configurar** y **Comprar**; los proyectos a medida llevan a presupuesto. La composición blanca aporta aire, pero su paleta casi monocromática se aleja de la identidad multicolor del logotipo oficial. La imagen principal de B móvil representa una maqueta editorial en un teléfono, no impresión o un producto Ridaos: hay que sustituirla por un placeholder neutro o fotografía autorizada. En desktop aparecen afirmaciones todavía no verificadas, como “sin intermediarios” y “resistencia al lavado”.

### C — Creative Performance

Es la dirección más distintiva para presentar juntos impresión, vinilo, vehículos, señalética y textil. Alterna superficies claras y oscuras y usa acentos lima, magenta y carbón de forma reconocible. Separa los caminos de compra, configuración y presupuesto. En móvil la página es larga y los CTA ocupan más espacio; simplificar secciones y ajustar el ritmo vertical en la siguiente fase. Validar todas las descripciones técnicas y los servicios de PPF/vehículo antes de convertirlos en contenido aprobado.

## Revisiones por responsabilidad

### Design Director

Impacto visual e identidad: A 4.5/4.5, B 4/3.5, C 4.5/4. C es la recomendación de dirección visual por el equilibrio entre color de marca, amplitud comercial y contraste. B aporta espacio en blanco; A, contraste cinematográfico. Las capturas usan imágenes conceptuales y wordmarks provisionales, no deben presentarse como trabajos reales.

### UX/UI Specialist

Entendimiento, simpleza, conversión cualitativa y móvil: A 4/4/4/4, B 5/4/4/4, C 4/4/5/4. B es la más fácil de recorrer; C hace más visibles los CTA primarios; A tiene menos explicación en sus tarjetas de servicio. Las rutas de servicios deben llegar a presupuesto, mientras que los productos configurables deben mantener separados configurar y comprar.

### Visual QA Engineer

Legibilidad, composición y consistencia responsive son buenas en las capturas elegidas. QA visual: A 3.5/5, B 3/5, C 4/5. No se observa texto cortado ni solapamiento manifiesto en las capturas móviles revisadas. B mobile pierde correspondencia con el producto en su imagen principal. Esto no certifica el runtime, navegación, teclado, foco, contraste calculado ni ausencia total de overflow; esas comprobaciones siguen pendientes.

## Recomendación profesional

Usar **C como dirección artística recomendada**, adoptar de B la jerarquía comercial y el espacio en blanco, y conservar de A el contraste en los bloques de producto. Esta recomendación no es una aprobación del propietario. Antes de pasar a Figma, el propietario debe seleccionar la dirección y resolver las verificaciones comerciales indicadas abajo.

## Recursos y validaciones pendientes

- Colocar el logotipo oficial exacto en las seis pantallas. El repositorio incluye `public/assets/brand/ridaos-logo-main-optimized.png`, pero Stitch no ofreció una herramienta de carga local durante esta sesión. El texto aproximado de A desktop tampoco tiene una nota visible de sustitución.
- Sustituir las imágenes conceptuales por fotografía real autorizada: DTI/film y aplicación, pegatinas y acabados, prendas, furgonetas, vehículos/PPF y señalética/negocios. Las leyendas de placeholder en las pantallas indican que esa fotografía está pendiente.
- Confirmar qué servicios de rotulación de vehículos particulares, wrapping, PPF, rótulos, luminosos y banderolas se ofrecen realmente (Q-02).
- Validar las afirmaciones de producción propia y cualquier texto sobre maquinaria, intermediarios, resistencia al lavado, materiales o prestaciones técnicas.
- Confirmar teléfono, correo, WhatsApp, horarios y el uso de la dirección como recogida o visita (Q-01).
- Conectar reseñas solo mediante una fuente autorizada. Los módulos de reseñas están vacíos; no se añadieron nombres, puntuaciones ni testimonios ficticios (Q-04).
- La tarifa/flujo de diseño gráfico requiere validación antes de mostrar precios o compromisos (Q-05).
- Revisar el artboard desktop de 1440 px en navegador y los estados de interacción, teclado, foco visible, contraste y zoom antes de implementar.
- Corregir y volver a verificar en Stitch las afirmaciones no confirmadas de producción/maquinaria/intermediarios/resistencia, y sustituir la imagen editorial de B móvil. Las ediciones solicitadas informaron éxito, pero la inspección del canvas y los IDs de archivos conservados no confirmaron su persistencia.

## Decisiones de fase

1. Se completa la generación Stage A en el nuevo proyecto privado; el Stitch lab DTI existente permanece separado.
2. Se consideran seis pantallas principales; la variante A móvil `0aa7…` queda oculta como redundante y `4103…` es la versión que se evalúa.
3. C queda como recomendación de Dirección de Diseño, no como selección final.
4. No iniciar Figma hasta que el propietario elija y apruebe una dirección artística.
