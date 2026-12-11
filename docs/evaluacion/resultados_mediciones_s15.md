# Resultado de medición antes/después — Trading (Semana 15)

Medición realizada el **11 de diciembre de 2026** con Microsoft Edge 158.0.4370.61 en modo headless, servidor HTTP local y zona `America/Lima`. Se compararon dos versiones del mismo repositorio: el commit `a34bfde` (antes, sin el ajuste de fecha) y el árbol de trabajo de la Semana 15 (después). No participaron personas: son pruebas técnicas y no sustituyen una evaluación de usabilidad.

## 1. Mejora funcional (tarea observable)

El cambio principal de la Semana 15 corrige el formato de la fecha de cotización en Trading. Antes se mostraba el texto crudo del proveedor (`2026-12-11 14:30:00`) y la zona de origen (`America/New_York`); después se aplica `Intl.DateTimeFormat` con la zona elegida en Configuración (`America/Lima`).

Para medirlo se interceptó la API de Twelve Data con una respuesta controlada y se contaron cuatro defectos por caso: fecha cruda, zona elegida ausente, fecha no localizada y, en el historial, repetición del texto crudo.

| Caso | Antes: defectos | Después: defectos | Texto antes | Texto después |
|---|---:|---:|---|---|
| Estado de la cotización | 3 | 0 | `fecha del proveedor 2026-12-11 14:30:00 (America/New_York)` | `hora de cotización 11 dic. 2026, 02:30 p. m. (America/Lima)` |
| Historial de la orden | 2 | 0 | `Twelve Data · 2026-12-11 14:30:00` | `Twelve Data · 11 dic. 2026, 02:30 p. m. · America/Lima` |
| **Total** | **5** | **0** | | |

- Evidencia por repetición: `docs/evaluacion/formato_antes.csv` y `docs/evaluacion/formato_despues.csv`.
- Capturas técnicas de la página completa: `docs/capturas/s15/trading_antes.png` y `trading_despues.png`.
- Prueba reproducible: `python tests/medir_formato_s15.py antes|despues RUTA_RAIZ SALIDA_CSV`.
- La prueba unitaria de zona de origen y cambio de horario de verano está en `tests/format.test.cjs`.

## 2. Rendimiento y desborde (sin regresión)

Tres repeticiones por ancho con `tests/measure_vitals.py`, filtrando `EIA_PAGINAS=trading.html`. Los valores completos están en `docs/rendimiento/s15_antes_web_vitals.csv` y `s15_despues_web_vitals.csv`; la síntesis, en `docs/rendimiento/mediciones_s15_trading.csv`.

| Ancho | Métrica | Antes (repeticiones) | Después (repeticiones) | Mediana antes | Mediana después |
|---:|---|---|---|---:|---:|
| 390 px | CLS | 0.04482, 0.04482, 0.04482 | 0.04482, 0.04482, 0.04482 | 0.04482 | 0.04482 |
| 390 px | LCP | 136, 112, 108 ms | 120, 116, 120 ms | 112 ms | 120 ms |
| 1366 px | CLS | 0.03799, 0.03799, 0.03799 | 0.03799, 0.03799, 0.03799 | 0.03799 | 0.03799 |
| 1366 px | LCP | 160, 108, 112 ms | 116, 96, 116 ms | 112 ms | 116 ms |

El desborde horizontal (`scrollWidth − clientWidth`) fue **0 px** en 360, 768 y 1366 px en ambas versiones. El CLS se mantiene por debajo de la meta de 0.10 en los dos anchos; el LCP se mantiene muy por debajo de 2.5 s. Las diferencias de LCP entre repeticiones son ruido de laboratorio y no se presentan como una mejora.

## 3. Lectura honesta de los resultados

- La mejora demostrada es **funcional y de internacionalización**, no de rendimiento: la fecha ya respeta idioma y zona horaria.
- Los datos de rendimiento no empeoran con el cambio, pero tampoco permiten afirmar una optimización general del módulo.
- No se midió el sitio público ni una red real; el servidor y el navegador están en el mismo equipo.
- No hay resultados de participantes ni pruebas de usuario en esta evidencia. Cualquier afirmación de ese tipo requeriría un protocolo con personas y consentimiento.
