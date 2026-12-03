# Guion del video de 3 minutos — Entregable 13

> Objetivo: mostrar el sistema funcionando en **es-PE**, **en-US** y **ar-EG (RTL)**, con incertidumbre visible, tema, móvil y el aviso de simulación. Duración exacta: 3:00. El video lo graba el equipo con su voz; este guion indica qué mostrar y qué decir en cada tramo.

## Preparación (antes de grabar)

- Resolución 1920 × 1080 (o 1280 × 720), navegador a zoom 100 %, barra de marcadores oculta.
- Cerrar notificaciones, pestañas personales y la consola de desarrollo.
- Abrir el sitio publicado (o `python -m http.server 8000` en local) en `index.html`.
- Dejar el tema claro y el idioma en Español (Perú).
- En Perfil, usar un nombre genérico de demostración; no mostrar datos personales.
- En el panel de cotización, borrar la clave antes de grabar: no debe verse en pantalla.
- Grabar con OBS, Xbox Game Bar o la grabadora del sistema; audio del micrófono activado.

## Tomas y texto sugerido

| Tiempo | Pantalla y acción | Qué decir |
|---|---|---|
| 0:00–0:18 | Dashboard en es-PE, vista general. Señalar el aviso inferior. | «Este es Ernesto Investing AI, un prototipo académico de interfaz para explorar mercado, modelos y carteras. Todo lo que se ve es simulado y no es asesoría de inversión.» |
| 0:18–0:45 | Desplazar al gráfico de velas y al detalle de activo; cambiar un activo en el selector. | «El dashboard reúne 26 activos con velas, volumen y rangos. Al elegir un activo se actualiza el detalle y la comparación, sin recargar la página.» |
| 0:45–1:12 | Ir a Clasificación. Pasar el cursor por el mapa de calor y el consenso. | «En clasificación, 18 modelos emiten solo dos señales: SUBE o BAJA. El color siempre va acompañado de símbolo y signo, y la probabilidad evita leer una cifra única.» |
| 1:12–1:35 | Ir a Regresión. Mostrar la banda p10–p90 y la tabla alternativa. | «La regresión proyecta 30 sesiones, pero nunca como una línea segura: la mediana viene con una banda p10–p90 que representa la incertidumbre.» |
| 1:35–1:58 | Ir a Portafolios. Cambiar entre Conservador, Moderado y Agresivo. | «Los portafolios se comparan en tres niveles de riesgo, con pesos y una razón por activo. La elección se conserva y puede llevarse al módulo de operación.» |
| 1:58–2:20 | Ir a Backtesting. Mostrar curvas y la tabla de métricas. | «El backtesting muestra las curvas frente a SPY, QQQ, EPU y 1/N. Las carteras simuladas pierden dinero en este periodo y así se publica: no se ocultan los resultados desfavorables.» |
| 2:20–2:40 | Abrir el selector de idioma y elegir English (US). Volver al Dashboard. | «Al cambiar a inglés, los números y las fechas se reformatean con Intl, pero la cantidad y la moneda no se convierten: siguen siendo USD.» |
| 2:40–2:58 | Elegir العربية (مصر). Mostrar la navegación reflejada y desplazar a 375 px. | «En árabe, la interfaz completa pasa a dirección de derecha a izquierda con propiedades CSS lógicas, sin desbordes horizontales, y avisa que la traducción es un borrador.» |
| 2:58–3:00 | Volver a es-PE y mostrar el repositorio o la URL en pantalla. | «El código y las mediciones están en el repositorio del equipo. Gracias.» |

## Lista de verificación al terminar

- [ ] Se ven los tres idiomas obligatorios: es-PE, en-US y ar-EG.
- [ ] En árabe se observa el texto y la navegación de derecha a izquierda.
- [ ] Se ve al menos una predicción con probabilidad o banda, nunca una cifra suelta.
- [ ] Se ve el aviso «datos sintéticos / no es asesoría de inversión».
- [ ] Se muestra el backtesting con sus resultados reales (aunque sean negativos).
- [ ] No aparece la clave de Twelve Data ni datos personales.
- [ ] El audio es claro y la duración está entre 2:50 y 3:10.

## Exportación

Guardar como `Entregable13_EquipoD.mp4` (H.264, 1080p, audio AAC). Si el archivo supera el límite del aula virtual, subirlo a YouTube como «no listado» y entregar el enlace; el documento `docs/entregable_13.md` debe apuntar a ese enlace.
