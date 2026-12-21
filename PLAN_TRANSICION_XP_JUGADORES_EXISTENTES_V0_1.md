# Plan de transición XP para jugadores existentes — v0.1

**Estado:** propuesta técnica para revisión; no aprobada ni implementada.  
**Dependencias:** migración actual `20261212001200_player_progression_xp.sql`, propuesta XP v0.3 y revisión global v0.1.  
**Regla de seguridad:** no ejecutar migraciones, recalcular saldos ni modificar progreso de jugadores hasta aprobar el plan y probarlo con datos sintéticos.

## 1. Situación actual verificada en el esquema

La implementación provisional actual:

- Otorga 10 XP cuando un pedido cambia de `open` a `fulfilled`.
- Registra un evento por jugador, tipo de fuente y pedido.
- Impide duplicar el evento mediante una restricción única.
- Mantiene `total_xp` en `player_progress`.
- Deriva el nivel con la fórmula provisional `1 + floor(total_xp / 100)`.
- No limita por sí misma el nivel a 100.

La propuesta XP v0.3, en cambio:

- Define 1.000.000 XP para nivel 100.
- Propone 200 XP por lote completado y 800 XP por pedido entregado.
- Exige eventos separados, otorgados en servidor e idempotentes.
- Usa umbrales de nivel versionados y una única función para calcular el nivel.

Por tanto, no se puede cambiar la fórmula del nivel sin tratar también el XP acumulado y los eventos históricos. Aplicar directamente los nuevos umbrales al total antiguo dejaría a la mayoría de los jugadores en un nivel inferior, aunque hayan progresado con la regla anterior.

## 2. Principio de transición recomendado

**Conservar el trabajo histórico válido y convertirlo a la escala nueva sin duplicarlo.**

La conversión inicial que se propone evaluar es:

- Cada pedido histórico validado como entregado equivale a un ciclo estándar completado.
- El ciclo estándar de la propuesta v0.3 representa 1.000 XP: 200 por producción + 800 por entrega.
- La regla provisional registró 10 XP por pedido entregado.
- Por tanto, el factor matemático de conversión sería 100: cada 10 XP históricos validados equivaldrían a 1.000 XP en la nueva escala.

La fórmula provisional para la auditoría sería:

`XP_nuevo_inicial = XP_historico_validado × 100`

Esta equivalencia solo debe usarse para pedidos cuyo ciclo completo esté demostrado en los datos. No debe multiplicarse a ciegas el saldo agregado si existen diferencias entre eventos, pedidos y producción.

## 3. Reconciliación obligatoria antes de convertir

Preparar un informe de solo lectura que compare, por jugador:

1. La suma de eventos en `player_xp_events`.
2. El valor agregado de `player_progress.total_xp`.
3. Los pedidos que pasaron válidamente a `fulfilled`.
4. Los lotes de producción completados y vinculados a esos pedidos.
5. Los posibles pedidos históricos sin evento XP o eventos sin pedido válido.
6. Los intentos repetidos, pedidos reabiertos o estados anómalos.

La suma de eventos debe coincidir con el total agregado. Toda diferencia debe investigarse y resolverse antes de cualquier migración.

Un pedido solo se considera elegible para la conversión cuando se demuestra que fue entregado y que el ciclo de producción correspondiente quedó completado. Los registros incompletos deben quedar en una lista de excepciones para revisión; no se deben convertir automáticamente.

## 4. Tratamiento de jugadores según su historial

| Situación | Tratamiento propuesto |
|---|---|
| Jugador sin pedidos entregados ni XP | Comienza en 0 XP de la nueva escala y nivel 1. |
| Jugador con pedidos entregados y ciclos completos validados | Convierte cada ciclo histórico elegible a 1.000 XP. |
| Jugador con total XP que no coincide con sus eventos | No migrar automáticamente; investigar y documentar la diferencia. |
| Pedido entregado sin producción histórica verificable | Excluir temporalmente del cálculo automático y revisar el caso. |
| Jugador con XP que supera el umbral del nivel 100 | Establecer nivel máximo 100 en el nuevo sistema; conservar el excedente histórico en el registro de auditoría, sin crear niveles ni recompensas adicionales. |

La conversión debe preservar el número de ciclos válidos y no debe otorgar monedas, cosméticos ni premios de hitos durante la fase de cálculo. Las recompensas de hitos se tratarán en un proceso separado, una vez aprobado el balance.

## 5. Corte entre sistema antiguo y nuevo

La transición debe tener un instante de corte inequívoco y ejecutarse de forma atómica:

1. Generar y guardar el informe de reconciliación.
2. Determinar el conjunto exacto de pedidos históricos elegibles.
3. Registrar una versión de progresión y el factor de conversión aplicado.
4. Detener la concesión del XP antiguo para nuevos eventos.
5. Activar el sistema nuevo para producción, entrega y misiones.
6. Asegurar que cada pedido posterior al corte recibe únicamente los componentes nuevos correspondientes.
7. Verificar que no hay un periodo en el que ambos sistemas otorguen XP por el mismo pedido.

No debe existir una ventana donde el mismo ciclo genere 10 XP antiguos, 1.000 XP de conversión y, además, 200 + 800 XP nuevos.

## 6. Idempotencia y auditoría

Cada conversión debe tener una clave única que identifique jugador, versión de migración y registro histórico de origen.

Requisitos:

- Repetir la migración no vuelve a conceder XP.
- Una conversión parcial puede reanudarse sin duplicar los jugadores ya procesados.
- El total anterior queda conservado para auditoría.
- El nuevo total queda registrado junto con la fórmula y versión aplicadas.
- Los eventos originales no se borran ni se reescriben para simular que siempre tuvieron la escala nueva.
- Las excepciones quedan registradas y no se resuelven mediante ajustes silenciosos.
- El cliente nunca puede solicitar ni asignar XP arbitrariamente.

## 7. Pruebas sintéticas obligatorias

Antes de producción, crear pruebas con jugadores ficticios:

1. Jugador nuevo con 0 pedidos: 0 XP nuevo, nivel 1.
2. Un pedido completo histórico: 10 XP antiguos convertidos a 1.000 XP nuevos.
3. Diez pedidos completos: 100 XP antiguos convertidos a 10.000 XP nuevos, alcanzando el umbral propuesto del nivel 10.
4. Pedidos duplicados o reintentos: una sola conversión por pedido.
5. Pedido fulfilled sin lote de producción verificable: queda excluido y genera excepción.
6. Total agregado distinto de la suma de eventos: migración bloqueada para ese jugador.
7. Jugador por encima del nivel 100 provisional: se aplica el límite nuevo sin perder el registro histórico.
8. Corte concurrente: un pedido no puede recibir XP del sistema antiguo y del nuevo.
9. Reejecución completa de la migración: no cambia el total ya convertido.
10. Fallo a mitad del proceso: la operación puede reanudarse de forma segura.

También se deben probar los umbrales 9/10, 10/11, 99/100 y el límite de 1.000.000 XP.

## 8. Decisión que debe aprobarse antes de implementar

La propuesta recomienda convertir cada ciclo histórico completo validado a 1.000 XP nuevos, equivalente a multiplicar por 100 los 10 XP antiguos por pedido.

No se recomienda preservar literalmente el nivel numérico anterior, porque la fórmula antigua era una escala provisional y no representa los hitos de la nueva progresión. Se preserva el progreso económico real —los ciclos válidos completados— y se expresa en la escala nueva.

Esta recomendación debe aprobarse después de revisar el informe de reconciliación. Si los datos históricos no permiten demostrar los ciclos completos, se debe diseñar una regla de compensación específica antes de migrar; nunca asumir datos faltantes.

## 9. Fuera de alcance

Este plan no autoriza:

- Ejecutar migraciones ni modificar tablas actuales.
- Cambiar el XP activo o las reglas de pedidos.
- Otorgar monedas, cosméticos o recompensas de hitos.
- Cambiar saldos, inventarios o datos de jugadores.
- Conectar wallets o integrar PAN.
- Hacer cambios on-chain o despliegues de producción.

**Próximo paso técnico seguro:** construir un reporte de solo lectura que compare eventos XP, totales agregados, pedidos entregados y lotes completados. La decisión final de conversión se toma con esos resultados, no con suposiciones.
