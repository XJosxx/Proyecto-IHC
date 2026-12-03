# Entregable 13 — Índice de la entrega

> Curso IHC 202W0606 · Semana 13 · Equipo D · Actualizado: 3 de diciembre de 2026.
> Este archivo reúne los seis entregables de la especificación (`26.11.20.v2P.Spec_Trabajo_Grupal_W13_...docx`) y el lugar exacto donde está cada evidencia.

## 1. Estado de los seis entregables

| N.º | Entregable de la spec | Archivo o evidencia | Estado |
|---|---|---|---|
| 1 | Repositorio propio y sitio publicado (URL) | Repo: <https://github.com/XJosxx/Proyecto-IHC> · Sitio: pendiente de pegar la URL de Vercel | Repo listo; falta publicar |
| 2 | Documento del proyecto (10 capítulos) con capturas antes/después (.docx y .pdf) | `docs/informe_final.docx` (21 páginas), `docs/informe_final.pdf`, fuente `docs/informe_final.md` | Listo |
| 3 | CSV de mediciones i18n y del experimento de formatos | `docs/capturas/mediciones/*.csv` (26) y `Tarea_DOcs/*.csv` (7) | Listo |
| 4 | Notebook de análisis ejecutado (.ipynb) | `Tarea_DOcs/analisis_internacionalizacion_EquipoD.ipynb` (5 de 5 celdas de código con salidas) | Listo |
| 5 | Video de 3 minutos mostrando es-PE, en-US y ar-EG | `docs/guion_video_3min.md` (guion y tomas) | Guion listo; grabación a cargo del equipo |
| 6 | Lista de revisión de avances llenada | `docs/lista_revision.md` | Listo (ítems del equipo marcados en P/N) |

## 2. Documento del proyecto: cómo se generó

El informe se escribe una sola vez en Markdown y se convierte a DOCX y PDF con dos scripts incluidos en `docs/`:

```bash
python docs/generar_informe.py    # Markdown -> HTML (versión navegable)
python docs/generar_docx.py       # Markdown -> DOCX con imágenes y tablas
powershell -File docs/convertir_informe.ps1   # actualiza el índice y exporta el PDF
```

La conversión a PDF usa Microsoft Word: abre el DOCX, actualiza la tabla de contenido y exporta con `ExportAsFixedFormat`. Si Word no está disponible, el HTML puede imprimirse a PDF desde Chrome con el mismo resultado visual.

El informe contiene los 10 capítulos que pide la lista de revisión (resumen, arquitectura, frontend, backend, datos, pruebas, capturas y lecciones), 12 figuras, 8 tablas y tres anexos. Las capturas del cuerpo corresponden al estado final; la comparación antes/después se sustenta en los registros A/B de la auditoría (truncados 5 → 0, fechas fijas 1 → 0) y en los 26 CSV de medición.

## 3. Cobertura de la rúbrica (20 puntos)

| Criterio | Puntos | Dónde está la evidencia |
|---|---|---|
| Módulos completos y navegación coherente | 4 | 14 páginas, navegación única en `js/common.js`, capturas 1–12, `tests/browser-check.cjs` |
| Realismo de la interfaz (estados, tema, móvil, incertidumbre) | 3 | `js/ui.js`, tema claro/oscuro, 375 px sin desborde, banda p10–p90 y probabilidades |
| Internacionalización técnica (recursos, Intl, plurales, RTL) | 5 | 6 locales, `dir="rtl"`, `Intl.NumberFormat/DateTimeFormat/PluralRules/Collator`, CSS lógico |
| Medición con evidencia (truncados, desbordes, formatos) | 3 | 26 CSV, tabla A/B del capítulo 8, experimento con 5 participantes y 80 respuestas |
| Documentación y capturas | 2 | `docs/informe_final.docx/.pdf`, 28 capturas, `docs/informe.md` |
| Veracidad e integridad (real frente a sintético, IA declarada) | 2 | Aviso en todas las pantallas, Anexo C, backtesting con pérdidas publicado tal cual, `PROMPTS_USADOS.md` |
| Avance presentado | 1 | Video de 3 minutos con es-PE, en-US y ar-EG |

## 4. Antes de subir al aula virtual

1. **Publicar en Vercel** (5 minutos): importar el repositorio, preset «Other», sin comando de compilación y con la raíz como directorio de salida. Pegar la URL en la portada de `docs/informe_final.md` (sección «Sitio publicado»), en `README.md` y en esta tabla; volver a ejecutar los tres comandos de la sección 2.
2. **Completar los integrantes** en la portada del informe y en `README.md`.
3. **Grabar el video** siguiendo `docs/guion_video_3min.md` (3:00, es-PE → en-US → ar-EG) y subirlo junto con la entrega o como enlace.
4. **Revisar el PDF** una vez: que el índice tenga números de página (los tiene al generar con Word) y que las figuras se vean completas.
5. **Adjuntar** el `.docx`, el `.pdf`, el `.ipynb`, los CSV, el video y la lista de revisión.

## 5. Nota de integridad

- Los precios históricos, los 18 clasificadores, los 18 regresores, los frentes del optimizador, las carteras y el backtesting son **simulados**.
- Solo se consideran reales la fecha de ancla, la volatilidad, la beta, la correlación y las cotizaciones externas que el visitante solicita en el momento.
- Las cotizaciones externas usan planes gratuitos (Twelve Data con clave del visitante y Binance sin clave); no se opera dinero real.
- Las traducciones de árabe, japonés y quechua son borradores y así se muestran en la interfaz.
