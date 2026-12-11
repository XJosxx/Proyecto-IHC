# Diseño funcional del prototipo: Recomendaciones

**Entrega:** Semana 15  
**Página implementada:** [`recomendaciones.html`](../../recomendaciones.html)  
**Lógica:** [`js/modules/recomendaciones.js`](../../js/modules/recomendaciones.js)

## Problema y propósito

La persona debe consultar por separado señales de clasificación y proyecciones de regresión para entender el resultado de un activo. Esta extensión presenta ambas salidas en un solo lugar, explica la regla que las compara y deja la decisión final a la persona.

El módulo ayuda a priorizar la revisión de señales. No produce una recomendación financiera ni ejecuta modelos.

## Usuario y tareas

| Actor | Necesidad | Tarea principal |
|---|---|---|
| Persona que explora el sistema educativo | Entender cuándo dos resultados coinciden o discrepan. | Filtrar resultados, leer las señales fuente y abrir el módulo de análisis relacionado. |
| Persona que organiza su revisión | Recordar qué activos decidió revisar. | Aceptar o descartar una fila y deshacer la acción si cambia de opinión. |

No se atribuyen estas necesidades a pruebas de participantes: la [declaración de evaluación con personas](../pruebas-personas.md) indica que no hubo sesiones humanas.

## Regla visible

1. Se obtiene el consenso binario precalculado de clasificación.
2. Se consulta el retorno mediano de regresión a 30 sesiones.
3. Si `SUBE` acompaña retorno positivo, o `BAJA` acompaña retorno negativo/cero, el resultado se etiqueta **Alineada**.
4. Si apuntan en sentidos opuestos, se etiqueta **En conflicto**.
5. La fila conserva los valores y enlaza a las vistas fuente para inspección.

Entradas actuales: `data/05_clasificadores_binarios.json`, `data/06_regresores_precio_30d.json` y `data/01_universo_tickers.json`. El navegador no recalcula ni ajusta estos modelos.

## Flujo principal

```mermaid
flowchart TD
    A[Abrir Recomendaciones] --> B[Cargar locale y resultados precalculados]
    B --> C[Ver resumen de consenso y retorno]
    C --> D{¿Coinciden las señales?}
    D -->|Sí| E[Estado Alineada]
    D -->|No| F[Estado En conflicto]
    E --> G[Filtrar y revisar activo]
    F --> G
    G --> H[Consultar Clasificación o Regresión]
    G --> I{Decisión de la persona}
    I -->|Aceptar| J[Guardar decisión local]
    I -->|Descartar| K[Guardar descarte local]
    J --> L[Deshacer disponible]
    K --> L
```

## Inventario de pantalla y estados

| Elemento/estado | Contenido esperado | Respuesta del sistema |
|---|---|---|
| Carga | Espacio de la lista y señal de progreso. | Espera locales y JSON; evita aparentar que una lista parcial está completa. |
| Resumen | Conteos y señales fuente con horizonte declarado. | Los valores derivan de los datos cargados y de la regla documentada. |
| Lista completa | Ticker, dirección, retorno, estado y acción disponible. | Cada fila enlaza o permite navegar a su análisis fuente. |
| Filtro vacío | Mensaje localizado que explica que el filtro no tiene coincidencias. | Permite retirar filtros o volver a la lista completa. |
| Error de datos | Mensaje localizado y acción de reintento. | No fabrica resultados ni los reemplaza silenciosamente. |
| Aceptada/descartada | Estado visible junto a la recomendación. | Se persiste localmente; la acción se puede deshacer mediante botón y atajo disponible. |
| Conflicto | Señales enfrentadas descritas con texto. | No oculta una de las fuentes ni comunica certeza. |

## Decisiones de interacción y accesibilidad

- Aceptar y descartar requieren acción explícita; no hay selección automática de cartera u orden.
- La acción reversible se comunica con botón visible `Deshacer`; `Ctrl+Z` funciona como acelerador adicional.
- Color no es el único indicador: el estado también se expresa en texto y símbolo.
- Los controles deben tener nombres accesibles, foco visible y funcionamiento por teclado.
- La lista/gráfica debe conservar alternativa en tabla o filas semánticas.
- Los textos proceden de `locales/*.json`; el estado árabe aplica dirección RTL y propiedades CSS lógicas.

## Persistencia, privacidad y límites

- El estado aceptar/descartar se guarda en `localStorage`; no se transmite a un servidor.
- El estado es local al navegador y puede perderse si se limpia el almacenamiento.
- No se almacenan credenciales de cotización dentro de este módulo.
- El aviso de simulación sigue visible desde la navegación común.

## Criterios de aceptación del diseño

- La persona puede explicar qué dos señales forman cada estado y llegar a sus páginas fuente.
- Los estados `Alineada` y `En conflicto` son distinguibles sin depender del color.
- Aceptar/descartar no genera una operación bursátil y se puede deshacer.
- Los estados carga, vacío y error son legibles y localizados.
- La página sigue usable con teclado, en RTL y en un viewport móvil.

## Evidencia disponible y pendiente

La página funcional y su lógica están en la raíz y en `js/modules/`. El checklist S15 registra la extensión como implementada. No hay enlace Figma verificable; no hubo pruebas con participantes y las capturas existentes cubren pantallas, no todos los estados interactivos.
