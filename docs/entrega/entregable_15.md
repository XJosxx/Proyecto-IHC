# Revisión y plan de cierre — Semana 15

Fecha de revisión: 11 de diciembre de 2026. Esta revisión contrasta el repositorio local con la especificación y los ejercicios incluidos en `Semana_15/ihc-proyecto-final-investing-ai-lab15/`. No atribuye actividad a integrantes ni inventa evaluación humana, grabaciones, resultados de Actions o publicaciones que no estén en el repositorio.

## Qué pide la Semana 15

La especificación presenta el proyecto como cierre del sistema: tomar la versión más avanzada del equipo, desplegarla en un repositorio público con GitHub Pages y GitHub Actions, evaluar y mejorar un módulo, proponer/prototipar una extensión, entregar informe y PPT, y sustentar el sistema en video. También exige mantener licencia y atribución, no exponer secretos y distinguir lo simulado de lo real. El verificador 15.2 espera URL del sitio y del repositorio, Actions/QA, README propio, declaración de IA, PPT e informe con mediciones.

### Revisión puntual de GitHub Actions en la guía S15

La especificación v3 sí pide explícitamente desplegar el proyecto en un repositorio público con **GitHub Pages y GitHub Actions**. La receta incluida en el PDF también pide activar Actions si el fork las tiene deshabilitadas, configurar Pages y ejecutar manualmente el workflow de actualización de datos; la rúbrica exige Pages y Actions funcionando y QA en verde. En el material del curso aparece una receta de Pages “Deploy from a branch / main / root”, pero este repositorio tiene un workflow propio (`.github/workflows/pages.yml`) que publica con `actions/upload-pages-artifact` y `actions/deploy-pages`. Para este flujo, Pages debe usar como origen **GitHub Actions**; la receta de publicación por rama corresponde al flujo alternativo de la línea base.

Estado comprobado el 11-12-2026: existen `qa.yml`, `pages.yml` y `actualizar-datos-reales.yml`; QA y empaquetado se han verificado localmente, pero no hay una corrida remota asociada al HEAD revisado. El repositorio debe habilitar Actions/Pages, ejecutar los workflows y guardar sus URLs/resultados. El workflow de datos actual conserva un artefacto y no escribe en el repositorio, por lo que sus permisos se mantienen limitados y no requieren habilitar escritura general.

## Estructura solicitada frente a la actual

La estructura de carpetas que aparece en el README de `Semana_15/` organiza el material del laboratorio del docente (ejercicios, datos, UML, prompts y guías); no es una orden de mover el sitio del equipo dentro de esas carpetas. La receta P04 sí describe `pipeline/` y `docs/CONTRATO_DATOS.md` cuando se programa un módulo nuevo con datos propios. El sitio actual ya tiene módulos integrados y datos sintéticos en `data/`, protegidos por la instrucción del repositorio de no modificarlos. Se conserva por ello la estructura estática del sitio en la raíz.

```text
Proyecto-IHC/
  .github/workflows/       QA, actualización de snapshots y publicación en Pages
  css/ js/ locales/ data/  aplicación estática actual (raíz publicable)
  pipeline/ data_real/     generación separada de cotizaciones externas
  docs/                    informes, evidencia y entregables por semana
  figma-src/               recursos de prototipo; no hay enlace Figma verificable
  tests/                   comprobaciones automatizadas
  Semana_15/               material de referencia del laboratorio, no código del sitio
```

`Semana_15/` está excluida de Git y de Vercel mediante `.gitignore` y `.vercelignore`. Se añadió un pipeline pequeño de cotizaciones Binance a `data_real/`, separado de los JSON precalculados de `data/`. Su contrato está en `docs/CONTRATO_DATOS.md`, con esquema JSON, validación de respuesta y prueba sin red. El workflow conserva el snapshot como artefacto y no lo commitea; falta ejecutar esa acción en GitHub y guardar evidencia de la ejecución.

## Matriz de cumplimiento observada

| Criterio S15 | Evidencia local | Estado | Pendiente para cerrar |
|---|---|---|---|
| Sistema integrado y código propio | 15 páginas (10 módulos y 5 de soporte/medición), seis locales, README e historial documentado | Hecho localmente | Confirmar aportes individuales en la exposición |
| URL pública | Vercel <https://proyecto-final-de-ihc.vercel.app/> respondió HTTP 200 el 11-12-2026 para `index`, `trading`, `recomendaciones` y un JSON de datos | Verificado | Ninguno para Vercel; conservar captura de la comprobación |
| Repositorio público y Pages | Repositorio `XJosxx/Proyecto-IHC`; workflow `.github/workflows/pages.yml` | En preparación | Activar Pages con fuente GitHub Actions y comprobar un despliegue exitoso |
| GitHub Actions y QA | Workflows `qa.yml`, `pages.yml` y `actualizar-datos-reales.yml`; QA local con 10 scripts Node, 15 páginas y 13 JSON | Parcial | Ejecutar los tres workflows en GitHub y guardar enlaces/resultados |
| Evaluación de usabilidad/accesibilidad | `docs/evaluacion/hallazgos_s15.csv`: inspección heurística de fechas de cotización de Trading, severidad 2, con comparación A/B en navegador | Hecho en laboratorio | Falta comprobar con clave real en el sitio público; no hubo participantes |
| Mejora del módulo evaluado | Fechas con `Intl` y zona configurada; 5 defectos antes y 0 después en estado de cotización e historial | Verificado en laboratorio | Repetir con la clave personal y capturar en producción |
| Prototipo y extensión nueva | Módulo `recomendaciones.html`: regla declarada, filtros, aceptar/descartar/deshacer y estado compartido | Hecho | No hay enlace Figma verificable; se muestra el prototipo funcional y el código |
| Mediciones antes/después | Medición nueva del 11-12-2026 en Edge headless, 3 repeticiones por ancho: CLS/LCP y desborde, más A/B funcional | Hecho en laboratorio | Repetir en red real si el docente lo exige |
| Informe final | `docs/informe/informe_final.md/.pdf/.docx` con capítulo 12 de cierre S15, índice navegable y figuras 15–16 | Actualizado | Revisión final de integrantes y nombres |
| PPT | `docs/video/presentacion_s15.pptx` y `.pdf`, 11 diapositivas, sin marcadores pendientes salvo video/Figma declarados | Actualizado | Revisar con el equipo antes de exponer |
| Video de exposición | Hay guiones previos; no hay URL ni archivo de video S15 | Pendiente externo | Grabar con integrantes hablando y operando el sitio; verificar duración/resolución y añadir URL |
| Registro de equipo y autoría | README tiene seis integrantes; la autoría individual de commits no se puede inferir del repositorio local | Parcial | Confirmar nombres/alias, aportes y reuniones con el equipo |
| Uso de IA y veracidad | `PROMPTS_USADOS.md`, avisos sintéticos y anexos del informe | Parcial | Revisar y aceptar la declaración con el equipo |

## Evidencias nuevas de esta revisión

- `tests/site.test.cjs`: verifica las 15 páginas, la navegación única, el service worker, el manifiesto y la paridad de los cinco locales completos.
- `tests/medir_formato_s15.py`: comparación A/B de la fecha de cotización con la API de Twelve Data interceptada. Resultado: **5 defectos antes y 0 después**.
- `docs/evaluacion/formato_antes.csv` y `formato_despues.csv`: detalle por caso y texto observado.
- `docs/capturas/s15/trading_antes.png` y `trading_despues.png`: capturas técnicas de la página completa.
- `docs/rendimiento/s15_antes_web_vitals.csv` y `despues_web_vitals.csv`: CLS/LCP y desborde a 390 y 1366 px, tres repeticiones.
- `docs/evaluacion/resultados_mediciones_s15.md`: síntesis con medianas, lectura honesta y límites.
- `docs/video/presentacion_s15.pptx` y `presentacion_s15.pdf`: deck actualizado con enlaces, hallazgo, métricas y pendientes declarados.
- `docs/informe/informe_final.pdf` (34 páginas, 16 imágenes) y `.docx`: capítulo 12 con despliegue, evaluación, extensión, QA y limitaciones.

## Próximas evidencias necesarias

1. Habilitar GitHub Actions y Pages; confirmar QA/Pages/datos reales en verde, descargar el artefacto y copiar la URL publicada.
2. Repetir la cotización de Trading con una clave real en el sitio público y guardar captura; la evidencia actual usa una respuesta controlada.
3. Grabar y subir el video de sustentación con la duración y resolución exigidas.
4. Confirmar integrantes, autoría de commits y reparto de tareas con el equipo.
5. Si el equipo cuenta con Figma Make, enlazarlo; mientras tanto, la extensión se demuestra con el módulo funcional de Recomendaciones.

## Verificación local ejecutada

El 11-12-2026 pasaron las diez pruebas Node sin dependencias: `static-check.cjs`, `site.test.cjs`, `data-integrity.cjs`, `i18n.test.cjs`, `format.test.cjs`, `data-real-pipeline.test.cjs`, `quotes.test.cjs`, `quotes-ui.test.cjs`, `trading.test.cjs` y `ui.test.cjs`. `http-check.cjs` sirvió correctamente **15 páginas y 13 JSON (28 recursos)**.

También se ejecutó el recorrido de navegador completo: `node tests/browser-check.cjs` revisó las **15 páginas** en español y árabe a 1280 y 375 px (60 cargas), comprobó desbordes y errores de consola, y superó los recorridos de cotización controlada, orden simulada, watchlist, exportación CSV y tema oscuro. Con `TEST_LOCALES` se revisaron además las 15 páginas a 375 px en `en-US`, `ja-JP`, `qu-PE` y `pseudo`, y con `TEST_THEME=dark` las 15 páginas en español y árabe. Se ejecutó con Microsoft Edge 158.0.4370.61 mediante `playwright-core` instalado fuera del repositorio (`PLAYWRIGHT_CORE_PATH`) y `BROWSER_PATH`; el repositorio no incluye dependencias. La API de Twelve Data se interceptó con una respuesta controlada y los service workers se bloquearon solo en ese contexto de interacción.

Se replicó localmente el empaquetado de `pages.yml`: 15 HTML, 13 JSON, `css/`, `js/`, `locales/`, `manifest.webmanifest`, `sw.js` y `.nojekyll` quedan en `_site`. La comprobación confirma los archivos, pero no sustituye una ejecución real del workflow en GitHub.

Las mediciones y la comparación A/B se ejecutaron con Playwright de Python y Microsoft Edge 158.0.4370.61 headless. La consulta de red real `node pipeline/actualizar_datos_reales.mjs BTCUSDT` falló con `fetch failed` por la restricción de red local; debe ejecutarse en Actions. Tampoco se pudo verificar una publicación remota de GitHub Pages. Las mediciones automatizadas y los datos `PRUEBA_TECNICA_BOT` no se presentan como resultados de usuarios.
