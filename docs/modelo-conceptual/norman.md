# Matriz de los tres modelos de Norman

La matriz distingue el **modelo de diseño** (comportamiento previsto), la **imagen del sistema** (lo que comunica la interfaz) y el **modelo mental** de las personas usuarias. No se realizaron pruebas con participantes para esta entrega; esa columna queda como **sin evidencia** y no se infiere de pruebas automatizadas.

| Concepto | Modelo de diseño | Imagen del sistema | Modelo mental observado |
|---|---|---|---|
| Proyección a 30 sesiones | Secuencia de pasos de mercado con mediana y límites p10/p90. | Etiqueta `30 sesiones`, gráfico de historia/proyección, banda y tabla. | Sin evidencia: no hubo sesiones con participantes. |
| Clasificación | Salidas precalculadas de 18 modelos reducidas a `SUBE` o `BAJA`. | Señal con texto, símbolo y color; métricas, consenso y ficha. | Sin evidencia: las mediciones técnicas no verifican comprensión. |
| Recomendaciones | Regla explícita compara consenso direccional y signo del retorno mediano. | Estado `Alineada` o `En conflicto`, explicación y controles de decisión. | Sin evidencia: falta evaluación con personas. |
| Estado de navegación | Selección y filtros pueden representarse mediante URL e historial. | Dirección, título contextual, enlaces y respuesta a Atrás/Adelante. | Sin evidencia: no se recogieron expectativas de participantes. |
| Preferencias | Idioma, tema y zona horaria se conservan localmente. | Configuración modifica la vista; Acerca de declara persistencia local. | Sin evidencia: no se validó con participantes. |

## Interpretación

- La imagen del sistema describe lo que el producto expresa; no prueba que se haya entendido.
- Las comprobaciones automatizadas verifican rutas, formato o tamaños, no comprensión ni usabilidad.
- Para completar el modelo mental se requiere definir tareas, reclutar participantes, recoger observaciones y declarar el método.

## Referencias

- [Declaración de pruebas con personas](../pruebas-personas.md).
- [Especificaciones y guías](../contexto/README.md).
- [Descripción de objetos](objetos.md).
