# Guion del video de 3 minutos — Entregable 14 (Semana 14)

> Objetivo: demostrar los **cambios de Semana 14** (`W14.T14.v2P`): URL con estado, Atrás/Adelante, móvil sin desborde, RTL y un acelerador inclusivo. Duración: **2:50–3:10**. El video lo graba el equipo; este documento indica qué mostrar, qué decir y qué no olvidar.

## 1. Qué debe verse sí o sí (rúbrica G.7 ítem 8)

| Requisito de la spec | Cómo se demuestra en el video |
|---|---|
| URL propia por estado | Cambiar activo/filtro y señalar la barra de direcciones (`?asset=…`, `?group=…`, etc.) |
| Botón **Atrás** del navegador | Volver al estado anterior sin romper la vista |
| Móvil | DevTools a **375 px** (o 360) sin scroll horizontal |
| RTL | Idioma `العربية (مصر)` con `dir="rtl"` |
| Un acelerador | `Ctrl+Z` / botón **Deshacer**, o menú `⋯` / clic derecho, o tecla `?` |

## 2. Preparación (antes de grabar)

1. Publicar o confirmar el sitio: <https://proyecto-final-de-ihc.vercel.app/>  
   - Debe abrir también: `/recomendaciones.html`, `/js/router.js`, `/manifest.webmanifest`.  
   - Si alguna da 404, redeployar `main` en Vercel antes de grabar.
2. Alternativa local: `python -m http.server 8000` y abrir `http://127.0.0.1:8000`.
3. Resolución **1920×1080** (o 1280×720), zoom 100 %, sin barra de marcadores.
4. Cerrar notificaciones, pestañas personales y la consola (salvo si muestran DevTools solo para el ancho móvil).
5. Idioma inicial: **Español (Perú)** · tema claro.
6. En Perfil usar un alias genérico (`Demo Equipo D`). **No** mostrar clave de Twelve Data.
7. Grabar con OBS, Xbox Game Bar o la grabadora del sistema; micrófono activo.

## 3. Resumen de cambios W14 (para narrar con seguridad)

Úsalo solo como apoyo; no leas la lista completa en voz alta.

- **Modelo conceptual** documentado (clases con cuerpos blancos, glosario «30 sesiones», matriz de Norman).
- **Comportamiento web**: `js/router.js` con `pushState`/`replaceState`, `title` único, migas y rutas inválidas.
- **Recomendaciones**: pantalla nueva `recomendaciones.html` (regla, señales en conflicto, aceptar/descartar + deshacer).
- **Rendimiento percibido**: CLS de laboratorio ≤ 0,10 en las peores páginas (CSV + notebook en `docs/mediciones_w14/`).
- **Aceleradores inclusivos**: `Ctrl+Z` + botón Deshacer; `?` / `S` / `Esc`; menú contextual + botón `⋯`.
- **Bonificación PWA**: `manifest.webmanifest`, íconos y `sw.js` (cascarón offline con aviso de fecha de corte).
- Commit de partida W14: `26d3d60`.

## 4. Tomas y texto sugerido (3:00)

| Tiempo | Pantalla y acción | Qué decir |
|---|---|---|
| **0:00–0:20** | Abrir el sitio publicado. Mostrar la URL en la barra. Señalar el aviso de datos sintéticos. | «Somos el Equipo D. Este es Ernesto Investing AI tras Semana 14: un prototipo académico simulado, no asesoría de inversión. Partimos del commit `26d3d60` y extendimos el sistema para que se comporte como web de verdad.» |
| **0:20–0:50** | Ir a **Clasificación**. Cambiar el activo (por ejemplo a `NVDA`) y un filtro de grupo/familia. **Señalar** que la URL queda como `clasificacion.html?asset=NVDA&group=…`. | «El estado vive en la URL: activo y filtros quedan en la dirección, con título único y migas. Así se puede recargar, marcar o compartir el mismo estado.» |
| **0:50–1:05** | Pulsar **Atrás** del navegador una o dos veces. Mostrar que vuelve el activo/filtro anterior. Opcional: Adelante. | «Atrás y Adelante del navegador restauran el estado anterior: no es solo un cambio visual, es historial real.» |
| **1:05–1:30** | Abrir **Recomendaciones**. Mostrar una tarjeta con regla y señales. **Aceptar** o **Descartar** una. | «Añadimos Recomendaciones: cada sugerencia declara su regla, muestra señales a favor o en conflicto, y permite aceptar o descartar.» |
| **1:30–1:50** | Pulsar el botón **Deshacer** del aviso o `Ctrl+Z`. Alternativa: abrir menú `⋯` o clic derecho y elegir una acción; o tecla `?` para ver atajos. | «Los aceleradores de escritorio no excluyen: `Ctrl+Z` tiene botón visible Deshacer, y hay menú contextual con alternativa táctil. La ayuda lista los atajos.» |
| **1:50–2:15** | Ir a **Regresión**. Señalar la banda **p10–p90** y el rótulo **30 sesiones** (no «30 días»). | «El glosario unifica la terminología: proyectamos 30 sesiones con incertidumbre visible; nunca una cifra aislada.» |
| **2:15–2:35** | Abrir DevTools → modo dispositivo **375 px** (o redimensionar). Recorrer Clasificación o Recomendaciones sin scroll horizontal. | «A 375 píxeles no hay desborde horizontal: la interfaz se adapta a móvil manteniendo la misma información.» |
| **2:35–2:55** | Selector de idioma → **العربية (مصر)**. Mostrar navegación reflejada y el aviso de traducción en borrador. | «En árabe la interfaz pasa a RTL con propiedades CSS lógicas. La traducción se declara en borrador.» |
| **2:55–3:00** | Volver a es-PE. Mostrar un segundo la URL del sitio o del repo. | «Código, mediciones CLS/LCP y diagramas están en el repositorio. Gracias.» |

### Variante corta si falta tiempo (priorizar esto)

1. URL + Atrás  
2. Deshacer / acelerador  
3. 375 px  
4. RTL  

## 5. Checklist al terminar de grabar

- [ ] Se ve la **URL cambiando** con el estado (query string).
- [ ] Se usa el botón **Atrás** del navegador y el estado vuelve.
- [ ] Se muestra **móvil** (~375 px) sin desborde horizontal.
- [ ] Se muestra **ar-EG** con dirección derecha→izquierda.
- [ ] Se demuestra **al menos un acelerador** con alternativa visible.
- [ ] Se ve el aviso de **datos sintéticos / no es asesoría**.
- [ ] No aparece clave de Twelve Data ni datos personales.
- [ ] Audio claro; duración entre **2:50 y 3:10**.

## 6. Exportación y entrega

1. Guardar como `Entregable14_EquipoD.mp4` (H.264, 1080p, audio AAC).
2. Si el aula virtual no admite el archivo, subir a YouTube como **No listado** o a Drive con enlace de lectura.
3. Pegar el enlace en:
   - `docs/entregable_14.md` (fila del video)
   - `docs/lista_revision.md` (ítem 33, si aplica)
4. Entregar junto con informe, CSV, notebook, UML y URL del sitio.

## 7. Frases de respaldo (si te trabas)

- «Todo lo numérico de modelos y carteras es simulado; las cotizaciones externas solo aparecen si el visitante pone su propia clave.»
- «No inventamos participantes: el modelo mental de Norman está declarado sin evidencia.»
- «La PWA guarda el cascarón; sin red avisa que los datos pueden estar desactualizados y muestra la fecha de corte.»
