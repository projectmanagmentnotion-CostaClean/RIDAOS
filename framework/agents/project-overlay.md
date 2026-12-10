# Bloque reutilizable para AGENTS.md de proyectos existentes

Integra este bloque al AGENTS.md del proyecto sin reemplazar instrucciones existentes. Comprueba primero que no contradiga reglas propias; las instrucciones específicas del proyecto prevalecen y el framework se adopta de forma aditiva.

```md
## Framework de desarrollo
Este proyecto usa Digital Development Framework <VERSIÓN> como referencia adicional. Lee `framework/FEEDBACK.md` y compara la versión adoptada en `framework/VERSION` con `framework/CHANGELOG.md` antes de incorporar cambios. Conserva las instrucciones, decisiones y controles específicos de este proyecto; no los sustituyas por plantillas del framework. No cambies la versión adoptada sin revisión explícita.

Al terminar cada desarrollo, registra una retrospectiva local con `python scripts/lesson.py <slug> --phase "<fase>"`, aunque no exista aprendizaje transferible. Si el script no está instalado en este proyecto, usa la estructura de `framework/FEEDBACK.md` y conserva la ficha en `docs/lessons/`. Antes de proponer una lección al repositorio maestro, elimina secretos, datos personales, código cliente e identificadores; confirma que hay evidencia y que no existe ya una entrada equivalente. Propón los cambios mediante una PR revisable. No sincronices datos automáticamente. Sin acceso remoto, conserva la ficha local y deja anotada la propuesta pendiente.
```

Sustituye `<VERSIÓN>` por la versión realmente adoptada y asegúrate de que el proyecto dispone de los documentos locales referenciados. No apliques el bloque a proyectos existentes durante una actualización del framework; cada proyecto requiere una adopción deliberada.
