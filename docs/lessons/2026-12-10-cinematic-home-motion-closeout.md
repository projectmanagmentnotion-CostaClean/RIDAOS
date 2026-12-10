# Retrospectiva — cierre de movimiento cinematográfico Home

- **Fase:** Phase 09, cierre local de Cinematic Commerce.
- **Contexto:** La implementación de Home ya usaba capas de imagen y el hook de scroll existente. Solo DTI, furgonetas, wrapping, PPF y rótulos luminosos estaban incluidos en la selección explícita de parallax.
- **Problema:** Pegatinas, rotulación comercial y textil tenían fotografía conceptual en las mismas tarjetas, pero no participaban en la misma profundidad de movimiento; la experiencia se sentía desigual.
- **Causa:** La lista local de visuales animados no se había actualizado al ampliar el inventario editorial de Home.
- **Cambio:** Ampliar la lista a las ocho tarjetas de servicio que ya tienen imagen. Reutiliza el atributo `data-parallax` y la implementación GSAP existente; fuerza baja (`3`), sin nueva dependencia, sin tocar las tarjetas sin imagen y respetando el modo de movimiento reducido que ya evita el hook en ese ajuste.
- **Evidencia:** La lista queda junto al inventario de tarjetas en `HomeServicesSection.tsx`. El código anterior pasó 167/167 pruebas, lint y build; las verificaciones finales del cambio ampliado se anotan en el checkpoint de recuperación tras ejecutarse.
- **Riesgos/límites:** No afirmar que hubo una nueva auditoría de todas las rutas o una medición Lighthouse. El parallax depende del hook de scroll compartido y debe verificarse en el build final; las imágenes siguen marcadas como conceptos.
- **Hallazgo adicional durante la revisión de la ruta Legal:** la página reutilizaba condiciones genéricas heredadas (precios sin IVA, anticipo y saldo) incompatibles con el precio DTI confirmado con IVA incluido. El bloque de condiciones no aprobadas se retiró solo de Legal y se sustituyó por un aviso fiel al configurador actual y al borrador local de presupuesto. Se añadió una prueba de regresión; el render remoto debe confirmarse tras el siguiente despliegue de Preview.
- **Aprendizaje transferible:** Ninguno nuevo. Es una corrección local de cobertura visual, no se propone cambio al Digital Development Framework ni PR al repositorio maestro.
