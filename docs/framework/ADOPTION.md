# Adopción de Digital Development Framework — RIDAOS DTI

- Fecha: 2026-12-05. Alcance: rama `feat/dti-performance-lab-v1-6`, exclusivamente instrucciones, documentos y script local; no funciones de la aplicación.
- Origen: `https://github.com/projectmanagmentnotion-CostaClean/digital-development-framework`.
- Versión declarada en `VERSION` y `README.md` del maestro: **1.1.0**, commit fijado `59d70ca3eadcbe87c5e727a6feb881f203e5ad60`.
- Evidencia de publicación: el repositorio maestro tiene una etiqueta `v1.0.0`; **no se halló tag ni release v1.1.0**. Esta adopción de la versión corriente 1.1.0 fue solicitada explícitamente por el propietario; no la describir como release etiquetada ni aprobación externa acreditada.
- Perfiles compuestos: `ecommerce`, `app`, `landing`; las decisiones previas de RIDAOS siempre prevalecen.

## Cómo funciona
1. `AGENTS.md` activa el overlay de reglas, el preflight y especialistas. Leer primero instrucciones locales y `docs/framework/STATE_AND_RELEASE.md`.
2. `framework/standards/` es una copia fijada del maestro y no se actualiza automáticamente.
3. Al concluir cada desarrollo, ejecutar `python scripts/lesson.py <slug> --phase "<fase>"` (Windows: `py -3` si procede). Si existe ya la ficha, completarla sin sobreescribirla.
4. Conservar ficha en `docs/lessons/`, hacer revisión de secretos/PII, distinguir hechos e hipótesis; no exportar por defecto.
5. Solo si hay aprendizaje generalizable y revisado, proponer una PR separada al maestro, con pruebas, riesgos y revisión independiente, sin merge automático.

## Compatibilidad y riesgos
- No se ha reemplazado ningún archivo de aplicación o decisión DTI. Los borradores legales locales no forman parte de esta operación remota; Codex deberá conservarlos al actualizar el worktree.
- No convertir los ejemplos del framework en nuevas funcionalidades ni activar servicios externos.
- Validación documental: rutas, versión y preflight de seguridad. Las pruebas runtime anteriores son evidencia histórica, no pruebas reejecutadas en esta integración.

