# Diagramas UML — Semana 14

Esta carpeta reúne diagramas de estructura y comportamiento complementarios al [modelo conceptual](../modelo-conceptual/README.md). Cada diagrama tiene fuente PlantUML y vista PNG con el mismo nombre base.

## Diagramas

| Diagrama | Fuente editable | Imagen | Qué explica |
|---|---|---|---|
| Componentes | [`S14_UML_componentes.puml`](S14_UML_componentes.puml) | [`S14_UML_componentes.png`](S14_UML_componentes.png) | Páginas, utilidades compartidas, módulos, datos locales, cotizaciones externas y publicación. |
| Secuencia de ruta | [`S14_UML_secuencia_ruta.puml`](S14_UML_secuencia_ruta.puml) | [`S14_UML_secuencia_ruta.png`](S14_UML_secuencia_ruta.png) | Cambio de activo, URL, historial Atrás/Adelante y recuperación de parámetro inválido. |
| Secuencia de orden | [`S14_UML_secuencia_orden.puml`](S14_UML_secuencia_orden.puml) | [`S14_UML_secuencia_orden.png`](S14_UML_secuencia_orden.png) | Validar una orden simulada, mostrar cotización, confirmar o cancelar. |
| Actividades de Recomendaciones | [`S14_UML_actividades_recomendacion.puml`](S14_UML_actividades_recomendacion.puml) | [`S14_UML_actividades_recomendacion.png`](S14_UML_actividades_recomendacion.png) | Combinar señales precalculadas, exponer conflicto y guardar una decisión reversible. |
| Casos de uso | [`S14_UML_casos_de_uso.puml`](S14_UML_casos_de_uso.puml) | [`S14_UML_casos_de_uso.png`](S14_UML_casos_de_uso.png) | Actores, metas y límites de interacción descritos en la entrega. |

El diagrama de clases está separado deliberadamente en [`../modelo-conceptual/`](../modelo-conceptual/README.md), junto con `S14_objetos.csv`, el glosario y la matriz de Norman.

## Convenciones de lectura

- `.puml` es la fuente editable; PNG es la vista exportada para lectura rápida.
- Las flechas representan mensajes o relaciones según el tipo de diagrama y su leyenda.
- Los flujos reflejan el comportamiento documentado; no implican integraciones externas no verificadas.

Al actualizar un diagrama, conserva el par `.puml`/`.png`, actualiza este índice y revisa que sus nombres y pasos coincidan con el código actual. No se incluye un generador: PlantUML es la fuente editable de los dibujos.
