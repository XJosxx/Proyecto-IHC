# Entregable 14 — Índice de la entrega (Semana 14)

> Curso IHC 202W0606 · Semana 14 · Equipo D · Actualizado: 4 de diciembre de 2026.
> Este archivo reúne los nueve entregables de la especificación (`26.11.27.W14.T14.v2P_Spec_Trabajo_Grupal_W14_Investing_AI_Modelo_Conceptual_y_Web.pdf`) y la ubicación exacta de cada evidencia.

## 1. Estado de los nueve entregables (`G.7`)

| N.º | Entregable de la spec | Archivo o evidencia en el repositorio | Estado |
|---|---|---|---|
| 1 | Repositorio propio y sitio publicado, con commit de partida declarado | Repo: <https://github.com/XJosxx/Proyecto-IHC> · Commit de partida W14: `26d3d60` · Sitio: <https://proyecto-final-de-ihc.vercel.app/> (redeploy verificado: `recomendaciones.html`, `js/router.js`, `manifest.webmanifest`, `sw.js`) | Listo |
| 2 | Documento final del proyecto con modelo conceptual, glosario y capturas antes/después (`.docx` y `.pdf`) | `docs/informe_final.docx`, `docs/informe_final.pdf`, `docs/informe_final.html` (fuente `docs/informe_final.md`, Cap. 11) | Listo (completar nombres del equipo en portada) |
| 3 | Tabla de mediciones antes/después (CLS, LCP, desborde, rutas probadas) (`.csv`) | `docs/mediciones_w14/comparativo_antes_despues.csv` (30 filas: CLS y LCP antes/después + desborde en 360/768/1366 px) · `resumen_por_pagina.csv` (peor caso por página) · `rutas.csv` (22 rutas y comportamientos de historial) · `antes_web_vitals.csv` y `despues_web_vitals.csv` (crudos: 84 y 90 repeticiones válidas) · `causas_cls.csv` (evidencia de las fuentes del `layout-shift`) | Listo |
| 4 | Pruebas con personas (si se hicieron) anonimizadas, o declaración de que no se hicieron (`.csv` o `.md`) | `docs/mediciones_w14/pruebas_personas_w14.md` (declara `sin evidencia` para el modelo mental de Norman) | Listo |
| 5 | Notebook de análisis ejecutado (`.ipynb`) | `docs/mediciones_w14/analisis_w14.ipynb` (44 celdas ejecutadas sin errores, 25 de texto y 19 de código, 20 imágenes embebidas y `figuras/` con fig01–fig11, 5 UML y 4 parejas de capturas; se regenera con `_build_analisis_w14.py`) | Listo |
| 6 | Diagramas UML: clases, componentes, secuencia, actividades, casos de uso (`.puml` y `.png`) | `docs/diagramas_w14/` (5 `.puml` y 5 `.png` con cuerpos blancos) | Listo |
| 7 | Checklist de ajuste final llenada (`.docx` o `.pdf` / `.md`) | `docs/lista_revision.md` (sección `R.7`, ítems 28–33) | Listo |
| 8 | Video de 3 minutos con demostración de URL, Atrás, móvil, RTL y un acelerador | Guion listo: [`docs/guion_video_w14.md`](guion_video_w14.md) · Enlace del video: _pegar aquí tras grabar_ | Pendiente de grabación |
| 9 | Bitácora de prompts y declaración de uso de IA (`.md`) | `PROMPTS_USADOS.md` (anexo Semana 14 y declaración de uso de IA) | Listo |

## 2. Cobertura de la rúbrica (`G.9`, 20 puntos + bonificación PWA)

| Criterio | Puntos | Dónde está la evidencia |
|---|---|---|
| Completitud y realismo | 5 | 15 páginas completas (`recomendaciones.html` añadida), estados carga/vacío/error, ficha de modelo y `tests/check_w14.py` (84/84 OK) |
| Modelo conceptual | 4 | `docs/diagramas_w14/clases_modelo_conceptual.puml`/`.png`, tabla de objetos, glosario (`30 sesiones`) y matriz de Norman (Cap. 11) |
| Comportamiento web | 4 | `js/router.js` (`pushState`/`replaceState`, `title` único, migas, Atrás/Adelante, recuperación de rutas inválidas) y 0 px desborde en `360`/`768`/`1366` px |
| Mejora medida | 3 | `docs/mediciones_w14/comparativo_antes_despues.csv` y `analisis_w14.ipynb`: 30/30 filas página×ancho cumplen `CLS ≤ 0,10` (mediana `0,5527 → 0,0144`; máximo final `0,0995` en `optimizador.html` 390 px), LCP mediano `204 → 126 ms` y 0 px de desborde en 360/768/1366 px |
| Accesibilidad e internacionalización | 2 | 6 locales, RTL sin desborde, aceleradores inclusivos (`Ctrl+Z` + botón Deshacer, `?`/`S`/`Esc`, menú contextual + `⋯`) en `js/ui.js` y `js/common.js` |
| Veracidad, integridad y documentación | 2 | Declaración real vs sintético, `pruebas_personas_w14.md` (`sin evidencia`), `PROMPTS_USADOS.md` y commit de partida `26d3d60` |
| Bonificación PWA | +1 | `manifest.webmanifest`, `icons/`, `sw.js` (cascarón offline y aviso de datos desactualizados con fecha de corte) |

## 3. Nota de integridad (`G.10`)

- Los datos históricos, 18 clasificadores, 18 regresores, frentes, portafolios y backtesting son **simulados**.
- Las pruebas automatizadas (`tests/check_w14.py`, `tests/measure_vitals.py`) corresponden a verificación técnica (`PRUEBA_TECNICA_BOT`), no a participantes humanos.
- No se publican claves ni tokens personales.

## 4. Antes de subir al aula virtual

1. Confirmar en el sitio publicado: `/`, `/recomendaciones.html`, `/js/router.js`, `/manifest.webmanifest`.
2. Completar integrantes en `README.md` y portada de `docs/informe_final.md` (y regenerar DOCX/PDF si hace falta).
3. Grabar el video con [`docs/guion_video_w14.md`](guion_video_w14.md) y pegar el enlace en la fila 8 de esta tabla.
4. Adjuntar: informe `.docx`/`.pdf`, CSV de mediciones, notebook, UML, checklist, video/enlace y URL del sitio.
