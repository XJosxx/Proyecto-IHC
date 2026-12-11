# Documentación del proyecto

Este directorio contiene guías de uso, especificaciones, evidencia y entregables académicos de Ernesto Investing AI. Para empezar, sigue la [guía de módulos](modulos/README.md) y luego abre la sección que necesites.

## Índice

| Carpeta | Para qué sirve |
|---|---|
| [`modulos/`](modulos/README.md) | Mapa funcional y técnico de las 15 páginas del sitio; punto de entrada para conocer el código. |
| [`contexto/`](contexto/README.md) | Reglas del proyecto, especificaciones y guías de laboratorio de las semanas 13–15. |
| [`curso/`](curso/README.md) | Relación entre temas del curso y decisiones/evidencias del proyecto. |
| [`entrega/`](entrega/README.md) | Índices de entregables y checklist de evaluación por semana. |
| [`informe/`](informe/README.md) | Informes DOCX semanales y documento unificado DOCX/PDF. |
| [`evidencias/`](evidencias/README.md) | Rutas a CSV organizados por semana y tema. |
| [`i18n/`](i18n/README.md) | Locales, mediciones de internacionalización y muestras semanales. |
| [`evaluacion/`](evaluacion/README.md) | Hallazgos y resultados de evaluación de Semana 15. |
| [`rendimiento/`](rendimiento/README.md) | Mediciones de rendimiento de semanas 14 y 15, con análisis y datos fuente. |
| [`uml/`](uml/README.md) | Diagramas PlantUML y sus imágenes exportadas. |
| [`modelo-conceptual/`](modelo-conceptual/README.md) | Entidades, conceptos y límites del sistema. |
| [`guia-usuario/`](guia-usuario/README.md) | Cómo ejecutar y usar el sitio desde la perspectiva de una persona visitante. |
| [`video/`](video/README.md) | Guiones y presentación final. |
| [`capturas/`](capturas/README.md) | Capturas por página, idioma, viewport y estado antes/después. |
| [`web/`](web/README.md) | Evidencias y rutas públicas del sitio. |
| [`ia/`](ia/README.md) | Declaración de uso de IA y alcance de la asistencia. |
| [`plan/`](plan/README.md) | Estado de cierre y pendientes registrados. |
| [`prototipos/`](prototipos/README.md) | Notas de diseño y explicación funcional previa a la implementación. |

## Cómo orientarse

1. Lee el [`AGENTS.md` del repositorio](../AGENTS.md) para conocer restricciones y fuente de verdad.
2. Revisa el [mapa de módulos](modulos/README.md) para localizar las páginas, scripts, datos y flujos.
3. Usa [`CONTRATO_DATOS.md`](CONTRATO_DATOS.md) para entender los snapshots externos y [`contexto/`](contexto/README.md) para consultar los requisitos del curso.
4. Consulta `entrega/`, `informe/` y `evidencias/` para verificar lo que se presentó y su respaldo.

Los JSON de `../data/` son datos base del proyecto y no deben editarse. Los módulos del sitio son estáticos: HTML, CSS y JavaScript nativo, sin backend ni paso de compilación.
