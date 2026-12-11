# Especificaciones — Prototipo IHC internacionalizado y completo (Semana 13)

> Fuente: `26.11.20.v2P.Spec_Trabajo_Grupal_W13_Investing_AI_Internacionalizado.docx` (no modificar el .docx).
> Esta spec **prevalece** sobre la bonificación opcional de Semana 12: i18n es obligatoria.

## 1. Qué se pide

1. Completar el sistema: los cinco módulos pendientes más las pantallas de soporte (perfil, configuración, ayuda, acerca de).
2. Interfaz simulada con aspecto ultra-realista.
3. Internacionalizar con `locales/*.json`: `es-PE`, `en-US` y `ar-EG` obligatorios; `ja-JP` y `qu-PE` como bonificación con aviso “borrador”.
4. Medir truncados y desbordes antes y después (pseudolocalización).
5. Traer el avance y la lista de revisión llenada.

## 2. Qué NO se pide

- No APIs de pago ni dinero real: todo simulado.
- No prometer rentabilidad ni dar asesoría.
- No convertir divisas al cambiar de idioma: la cantidad y la divisa se conservan (USD).

## 3. Pantallas y módulos obligatorios

| Bloque | Pantalla / módulo | Criterio de realismo |
|---|---|---|
| Mercado | Dashboard, detalle de activo, comparador | Velas, volumen, rangos, estados de carga |
| Vigilancia | Watchlist, alertas, historial de órdenes | Alertas con plural y hora local |
| Modelos | Clasificación (SUBE/BAJA), regresión a 30 sesiones | Probabilidad e intervalo visibles |
| Cartera | Optimizador, portafolios en 3 niveles, backtesting | Frontera, pesos, comparación con SPY, QQQ, EPU, 1/N |
| Operación | Orden simulada, confirmación, ranking | Validaciones y mensajes de error claros |
| Cuenta | Perfil, configuración (idioma, zona horaria, tema), ayuda, acerca de | Selector de idioma por endónimo |
| Transversal | Navegación común, tema claro/oscuro, móvil 375 px | Sin desborde horizontal |

## 4. Requisitos de internacionalización

1. Cadenas en `locales/*.json`; claves por función; **sin concatenar** frases.
2. `lang` y `dir` correctos por locale; **CSS lógico**; anchos flexibles.
3. Fechas, números, moneda y porcentajes con `Intl`; plurales con `Intl.PluralRules`; orden con `Intl.Collator`.
4. Zona horaria elegida por la persona; la hora de cierre se muestra en su zona.
5. Pseudolocalización disponible y medición de truncados y desbordes (antes y después).
6. Selector de idioma por **endónimo**, no con banderas.
7. Traducciones a árabe, japonés y quechua **marcadas como borrador**.

## 5. Criterios IHC

- **Incertidumbre de la IA:** toda predicción muestra rango o probabilidad, no una cifra única.
- **Color:** nunca como único indicador (▲/▼ y signo).
- **Accesibilidad:** etiquetas, foco visible y contraste (≥ 4,5:1).
- **Veracidad:** lo real y lo sintético se declaran; la IA no inventa resultados.

## 6. Entregables

| N.º | Entregable | Formato |
|---|---|---|
| 1 | Repositorio propio y sitio publicado | URL |
| 2 | Documento del proyecto (10 capítulos) con capturas antes/después | .docx / .pdf |
| 3 | CSV de mediciones i18n y del experimento de formatos | .csv |
| 4 | Notebook de análisis ejecutado | .ipynb |
| 5 | Video de 3 minutos mostrando es-PE, en-US y ar-EG | .mp4 o enlace |
| 6 | Lista de revisión de avances llenada | .docx / .pdf |

## 7. Rúbrica (20 puntos)

| Criterio | Puntos |
|---|---|
| Módulos completos y navegación coherente | 4 |
| Realismo de la interfaz (estados, tema, móvil, incertidumbre) | 3 |
| Internacionalización técnica (recursos, Intl, plurales, RTL) | 5 |
| Medición con evidencia (truncados, desbordes, formatos) | 3 |
| Documentación y capturas | 2 |
| Veracidad e integridad (real frente a sintético, IA declarada) | 2 |
| Avance presentado hoy | 1 |
| **Total** | **20** |

## 8. Reglas de integridad

1. Los precios son sintéticos; solo volatilidad, beta y correlación se anclan a datos reales.
2. Los CSV de pruebas automáticas se rotulan `PRUEBA_TECNICA_BOT` y no son datos de personas.
3. El uso de IA se declara; todo código se ejecuta y se verifica.
4. Las traducciones sin revisión de hablantes competentes se marcan como borrador.

## 9. Locales y endónimos

| Locale | Endónimo | Dirección | Estado |
|---|---|---|---|
| `es-PE` | Español (Perú) | LTR | Completo |
| `en-US` | English (US) | LTR | Completo |
| `ar-EG` | العربية (مصر) | RTL | Borrador |
| `ja-JP` | 日本語 | LTR | Borrador |
| `qu-PE` | Runasimi | LTR | Borrador |
| `pseudo` | Pseudo | LTR | Solo medición |

## 10. Estados de interfaz

Cada módulo debe mostrar visualmente:
- **Carga** (skeleton o spinner).
- **Vacío** (sin resultados tras un filtro).
- **Error** (fallo de `fetch` o dato faltante), con reintento.
