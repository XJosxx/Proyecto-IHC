# Modelo conceptual — Semana 14

Esta carpeta reúne el modelo del dominio con la estructura de entrega del ejemplo: diagrama fuente y PNG, tabla de objetos, glosario y matriz de Norman. El diagrama está en PlantUML y se acompaña de una descripción para facilitar su lectura.

## Contenido

| Archivo | Para qué sirve |
|---|---|
| [`S14_UML_clases.puml`](S14_UML_clases.puml) / [`S14_UML_clases.png`](S14_UML_clases.png) | Modelo de clases y relaciones del sistema. `.puml` es la fuente editable; PNG, la vista renderizada. |
| [`objetos.md`](objetos.md) | Entidades, responsabilidades, asociaciones y límites del dominio. |
| [`S14_objetos.csv`](S14_objetos.csv) | Tabla resumida de objetos, atributos, operaciones y relaciones. |
| [`glosario.md`](glosario.md) | Términos de interfaz y dominio con etiquetas unificadas. |
| [`norman.md`](norman.md) | Modelos de diseño, imagen del sistema y modelo mental, con evidencia declarada. |

## Cómo leer el modelo

El navegador presenta resultados precalculados y estado local. El modelo no implica backend ni entrenamiento en vivo. Las entidades de cotización externa están separadas de las series y modelos sintéticos; consulta el [contrato de datos](../CONTRATO_DATOS.md).

## Relación con el resto de la documentación

- [Diagramas complementarios](../uml/README.md): componentes, secuencias, actividades y casos de uso.
- [Matriz de temas del curso](../curso/mapa_temas_T03_T14.md).
- [Informe unificado, capítulo 11](../informe/informe_final.pdf) y [fuente](../informe/informe_final.md).
- [Declaración sobre pruebas con personas](../pruebas-personas.md).

El modelo describe el sistema documentado en el repositorio. Si cambian el código o el esquema de datos, actualiza la fuente `.puml` y luego las tablas y explicaciones relacionadas.
