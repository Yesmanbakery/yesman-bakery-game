# Revisión global de progresión y economía — v0.1

**Estado:** revisión analítica de propuestas; no aprobada para producción.  
**Documentos relacionados:** `PROPUESTA_PROGRESION_XP_V0_3.md` y diseños de desbloqueos 10–100.  
**Alcance:** comprobación matemática y escenarios teóricos; no modifica código, base de datos, saldos ni PAN.

## 1. Resultado ejecutivo

La estructura de hitos de XP v0.3 es coherente como base de discusión: alcanza 1.000.000 XP en nivel 100, los umbrales son estrictamente crecientes y el XP requerido por nivel crece de forma general hacia los niveles altos.

Los diez premios de monedas de los hitos suman correctamente **2.100 monedas internas**. Las estimaciones de monedas de la simulación v0.3 también coinciden con sus supuestos de producción y actividad.

La principal limitación que debe resolverse antes de implementar es que los escenarios representan días activos perfectos: no contemplan falta de recursos, pedidos insuficientes, días sin misión, errores, cambios de balance ni costos adicionales. El tiempo de calendario puede ser mucho mayor que los días activos.

## 2. Comprobación de umbrales

Se revisaron los hitos de XP:

| Nivel | XP acumulada | XP desde el hito anterior |
|---:|---:|---:|
| 10 | 10.000 | 10.000 |
| 20 | 40.000 | 30.000 |
| 30 | 100.000 | 60.000 |
| 40 | 190.000 | 90.000 |
| 50 | 310.000 | 120.000 |
| 60 | 434.000 | 124.000 |
| 70 | 565.000 | 131.000 |
| 80 | 702.000 | 137.000 |
| 90 | 848.000 | 146.000 |
| 100 | 1.000.000 | 152.000 |

La interpolación lineal entre hitos genera 100 umbrales distintos y estrictamente crecientes. El coste aproximado por nivel pasa de 1.111 XP en el primer tramo a 15.200 XP en el último. Puede aparecer una diferencia de redondeo de 1 XP entre niveles contiguos del primer tramo; no cambia materialmente el ritmo, pero la implementación deberá fijar una única regla de redondeo y probarla en servidor.

**Recomendación:** conservar los hitos como propuesta, definir la función de umbrales una sola vez y usarla tanto en backend como en pruebas. No derivar el nivel con una fórmula distinta en el cliente.

## 3. Revisión de XP por actividad

La propuesta v0.3 contempla:

- 200 XP por lote de producción completado.
- 800 XP por pedido entregado.
- 500 XP por misión diaria completada.
- 1.000 XP por ciclo estándar completo de producción y entrega.

Los perfiles simulados son:

| Perfil | Ciclos por día activo | XP por día activo |
|---|---:|---:|
| Casual | 1 | 1.500 |
| Frecuente | 3 | 3.500 |
| Intensivo | 6 | 6.500 |

Los días activos teóricos hasta nivel 100 son 667, 286 y 154, respectivamente. Estos resultados presuponen que se completa la misión diaria y todos los ciclos previstos en cada día activo.

### Efecto de días de descanso

Si el jugador mantiene el mismo rendimiento en los días que juega, pero solo está activo cinco o tres días por semana, la estimación de calendario cambia:

| Perfil | Días activos a nivel 100 | Jugando 5 días/semana | Jugando 3 días/semana |
|---|---:|---:|---:|
| Casual | 667 | 934 días de calendario | 1.557 días de calendario |
| Frecuente | 286 | 401 días de calendario | 668 días de calendario |
| Intensivo | 154 | 216 días de calendario | 360 días de calendario |

Los días de calendario se redondean hacia arriba y suponen un patrón semanal estable. No representan una predicción de comportamiento real.

**Punto pendiente:** definir si la misión diaria requiere actividad en ese mismo día, si puede completarse con cualquier actividad válida y cómo se evita que un jugador acumule o reclame varias misiones del mismo periodo. No debe concederse XP por inactividad ni por iniciar/cancelar acciones.

## 4. Revisión de monedas de hitos

Los diez premios propuestos suman:

| Niveles | Monedas |
|---|---:|
| 10, 20 | 200 |
| 30, 40 | 300 |
| 50, 60 | 400 |
| 70, 80 | 500 |
| 90, 100 | 700 |
| **Total** | **2.100** |

El total coincide con la suma de la tabla de hitos de XP v0.3. No incluye monedas de pedidos, saldo inicial ni otras fuentes del juego.

Los cosméticos propuestos son visuales, reversibles y sin ventaja mecánica. No se recomienda crear una tienda de cosméticos ni gastos obligatorios hasta tener el sistema de desbloqueos, guardado y balance completamente definidos.

## 5. Comprobación del escenario de monedas v0.3

Se verificó la aritmética del escenario simplificado:

- Saldo inicial: 120 monedas.
- Primeros seis ciclos: +17 monedas netas por ciclo.
- Ciclos siguientes: +7 monedas netas por ciclo.
- Cada ciclo equivale a un pedido entregado.
- Se suman los premios de hitos alcanzados.
- No se incluyen gastos opcionales, otras recetas, mejoras ni misiones que otorguen monedas.

Con esas hipótesis, los saldos proyectados en nivel 100 son:

| Perfil | Ciclos acumulados estimados | Monedas en nivel 100 |
|---|---:|---:|
| Casual | 667 | 6.949 |
| Frecuente | 858 | 8.286 |
| Intensivo | 924 | 8.748 |

Los importes coinciden con la tabla de la propuesta v0.3. No son saldos garantizados ni una economía final. El perfil intensivo realiza más ciclos en los días de actividad, por lo que acumula más monedas además de alcanzar el nivel en menos días.

## 6. Riesgos y preguntas que deben resolverse

1. **Demanda y recursos:** ¿el jugador puede completar siempre uno, tres o seis ciclos? La simulación supone que sí.
2. **Misión diaria:** ¿qué actividad concreta la completa y qué límite se aplica por jugador y fecha?
3. **Costos futuros:** todavía no hay presupuesto completo para decoración, mejoras, reparaciones u otros sumideros de monedas.
4. **Inflación:** 2.100 monedas por hitos deben sumarse a todas las demás fuentes y compararse con los gastos disponibles.
5. **Jugadores existentes:** falta decidir cómo convertir XP acumulado bajo la regla provisional de 10 XP por pedido y 100 XP por nivel.
6. **Idempotencia:** producción, entrega, misiones y recompensas de hitos deben usar eventos únicos en servidor.
7. **Abuso:** deben existir límites y detección de automatización, repetición, división artificial de pedidos y solicitudes simultáneas.
8. **Persistencia:** desbloqueos y cosméticos seleccionados deben guardarse en backend, no solo en el dispositivo.

## 7. Decisiones recomendadas

- Mantener v0.3 como propuesta de referencia y no cambiar el XP actual todavía.
- Mantener las recompensas de hitos 10–100 como propuesta, sin activarlas.
- No añadir PAN, wallet, compras ni conversiones al sistema de XP o monedas.
- Antes de implementar, preparar una simulación con días de actividad variables, falta de recursos, demanda limitada y gastos reales del juego.
- Diseñar una migración de jugadores existentes con escenarios de prueba y sin pérdida de progreso.
- Separar la implementación en tareas pequeñas: función de umbrales, eventos XP, recompensas idempotentes, persistencia de cosméticos y validación móvil.

## 8. Conclusión

La aritmética principal de XP y monedas de la propuesta v0.3 es consistente bajo sus supuestos. Los hitos 10–100 suman 2.100 monedas y el nivel 100 queda fijado en 1.000.000 XP.

La propuesta todavía no está lista para producción: faltan validar las restricciones reales de demanda y recursos, definir la misión diaria, cerrar los sumideros de monedas y resolver la migración del XP provisional. La siguiente tarea debe ser una simulación económica ampliada y una decisión explícita sobre el tratamiento de jugadores existentes.

Este documento no autoriza cambios en código, base de datos, saldos, recompensas activas, despliegues ni operaciones on-chain de PAN.
