# Auditoría del costeo y criterio económico ganar-ganar — V0.1

**Fecha:** 23 de diciembre de 2026  
**Estado:** auditoría documental y recomendación de diseño; no aprobada ni implementada.  
**Rama:** `docs/catalogo-recetas-ficticias-v0-1`  
**Alcance:** juego YESMAN BAKERY / Telegram Mini App. Monedas internas ficticias; no COP ni $PAN.

## 1. Principio que debe gobernar el balance

El juego debe ser un ganar-ganar sostenible:

- El jugador recibe una recompensa clara y razonable por el tiempo, los ingredientes y el esfuerzo invertidos.
- La economía del juego conserva control sobre la emisión de monedas, los costos y los saldos; no depende de inflación para aparentar progreso.
- El proyecto puede sostener mantenimiento y evolución del producto, sin prometer ingresos reales ni retiros.
- Ninguna receta debe convertirse en una estrategia dominante por pagar demasiado, consumir poco tiempo o explotar una diferencia de unidades.
- Las reglas deben ser comprensibles y medibles. Un margen matemático positivo no basta para declarar una economía equilibrada.

Este criterio no convierte monedas internas en dinero real ni autoriza tokenización, pagos o retiros.

## 2. Resultado de la comprobación aritmética

Se contrastaron las cantidades del catálogo V0.1, la tabla de precios ficticios, los costos por ingrediente, los totales y los precios de prueba del costeo consolidado V0.2.

**Resultado:** las multiplicaciones y sumas de ingredientes son coherentes con las cantidades publicadas, con diferencias de presentación debidas al redondeo a dos o tres decimales. Ejemplos:
- Pan agridulce: 9,5775 🪙 de ingredientes, mostrado como 9,578; con 8 🪙 de operación, 17,5775, mostrado como 17,578.
- Pan de queso: 10,5625 🪙 de ingredientes, mostrado como 10,563.
- Pan de la casa: 7,905 🪙 de ingredientes y 15,905 🪙 de costo total.
- Mantecada, escenario leche: 149 🪙 de ingredientes y 165 🪙 incluyendo operación.

No se detectó un error aritmético material en los diez cálculos. Esto valida la aritmética de los supuestos, no la veracidad de las recetas ficticias ni la razonabilidad de los precios.

## 3. Problemas que impiden cerrar el costeo

### 3.1 El objetivo fijo de +7 por pedido no es un balance completo

El consolidado calcula el precio de prueba como techo(costo total + 7). Así todos los lotes dejan aproximadamente 7–8 monedas netas, aunque:
- los rendimientos van de 12 a 92 unidades;
- los tiempos de producción de juego van de 5 a 15 minutos;
- la complejidad y el consumo de ingredientes son diferentes;
- no se ha validado que todos los pedidos tengan la misma demanda o dificultad.

Por tanto, +7 es solo un escenario para comparar emisión por pedido. No debe convertirse en precio definitivo ni en una recompensa automática.

### 3.2 La misma recompensa por lote no representa la misma recompensa por tiempo

Con los precios de prueba actuales y los tiempos provisionales del catálogo, el neto matemático por minuto de producción sería:

| Producto | Neto por lote | Tiempo de juego | Neto/minuto de producción |
|---|---:|---:|---:|
| Pan de la casa | 7,095 | 5 min | 1,419 |
| Galletas caseras | 7,119 | 6 min | 1,187 |
| Pan agridulce | 7,423 | 7 min | 1,060 |
| Pan calentano | 7,566 | 8 min | 0,946 |
| Churros | 7,452 | 8 min | 0,932 |
| Pan de queso | 7,438 | 8 min | 0,930 |
| Mantecada (escenario leche) | 7,000 | 10 min | 0,700 |
| Brazo de reina | 7,830 | 12 min | 0,653 |
| Torta sencilla | 7,900 | 15 min | 0,527 |
| Vasitos de crema | 7,340 | 10 min | 0,734 |

Estos cocientes son una señal de desequilibrio potencial, no una medida final de rentabilidad del jugador: el tiempo de producción es tiempo de juego y el jugador puede tener esperas, colas, pedidos disponibles y otras acciones. Aun así, demuestran que igualar el neto por lote no iguala el beneficio relativo.

### 3.3 El lote de mantecada no es comparable sin resolver sus 92 porciones

El escenario de leche da 7 monedas netas por lote, pero el lote contiene 92 porciones. Su neto imputado es aproximadamente 0,0761 por porción. El precio y la unidad de pedido deben definirse junto con el tratamiento del inventario fraccionado. La mantecada permanece bloqueada para producción digital hasta resolver leche/agua y la medición de esencia aproximada; no se debe inventar gramaje por porción ni proceso.

### 3.4 Los precios de esencia dominan varias recetas

La hipótesis de 10 🪙 por 10 ml hace que la esencia represente alrededor del 33–42 % del costo de ingredientes de algunas recetas. Es un parámetro ficticio sin validación. No debe fijarse solo porque permite cuadrar el margen. Debe quedar como variable de balance y revisarse con escenarios; tampoco se debe asumir sin más que toda esencia y vainilla son el mismo insumo.

### 3.5 Costos operativos y consumibles necesitan fronteras claras

Los costos operativos (8–16 🪙 por lote) son hipótesis agregadas, no mediciones. Antes de aprobarlos debe aclararse qué incluyen: energía, mano de obra, uso de equipo, limpieza y desperdicio.

En churros, el aceite aparece como costo imputado de 4 🪙 y la operación del lote como 9 🪙. No es necesariamente doble conteo, pero debe declararse que la operación excluye el aceite para que no se cobre dos veces. En vasitos, los vasos y tapas están separados como empaque; mantenerlos fuera de cualquier costo operativo que ya los incluyera.

### 3.6 Rendimientos, unidades y mermas aún no están validados

Los rendimientos de las nueve recetas ficticias son objetivos de diseño. Faltan reglas aprobadas para mermas, sobrantes, fracciones, empaque por unidad y consumo parcial. El aceite de churros no tiene una cantidad física medible. La mantecada conserva leche/agua y esencia aproximada. No se debe convertir una estimación en una reserva exacta de inventario.

## 4. Qué significa ganar-ganar en el modelo de monedas

El cálculo debe separar tres cosas:

1. **Recuperación de costos:** el pedido debe cubrir todos los ingredientes y consumibles efectivamente consumidos, además del costo operativo explícito.
2. **Recompensa del jugador:** debe ser razonable respecto al tiempo de juego, la dificultad, la escasez y el tamaño comercial del pedido; no fijarse por una cifra idéntica para todos los lotes.
3. **Control de economía:** el total de monedas netas emitidas debe medirse por jugador y por periodo. La cantidad de recetas no debe aumentar automáticamente el número total de pedidos ni el presupuesto global de recompensas.

El neto del pedido (recompensa menos costos cargados al jugador) es también un cambio neto en la oferta de monedas. Los costos pagados al sistema actúan como sumideros; los pagos de pedidos actúan como fuentes. Deben medirse juntos. El marketplace entre jugadores, cuando comprador y vendedor transfieren la misma cantidad y no hay comisión, redistribuye monedas pero no las elimina.

No se debe financiar una recompensa con la expectativa de que entren jugadores nuevos. Tampoco se debe prometer que las monedas internas serán canjeables por dinero o PAN.

## 5. Modelo recomendado para la siguiente simulación

No asignar todavía precios finales. Probar un modelo con estos controles:

- **Coste base versionado:** cantidades de receta × precios internos por unidad, con cada consumible y empaque identificado una sola vez.
- **Operación explícita:** una tabla separada por producto que diga qué incluye y qué excluye; no ocultar aceite, empaque o desperdicio dentro de dos conceptos.
- **Presupuesto de recompensa global:** establecer un límite de emisión neta por periodo y por jugador, en vez de permitir que cada receta nueva cree una fuente ilimitada de monedas.
- **Recompensa ponderada:** comparar tiempo de producción, unidades vendibles, dificultad, demanda y costo asumido. Usar bandas y límites para evitar que el producto más rápido o más caro sea siempre dominante.
- **Demanda compartida:** conservar un único tablero y un límite global de pedidos; desbloquear una receta cambia la variedad, no el volumen total de demanda.
- **Acceso casual y frecuente:** simular días sin actividad, actividad ocasional y frecuente; la progresión debe ser útil para quien entra poco y ofrecer ventaja razonable a quien juega más, sin multiplicar descontroladamente la emisión.
- **Transparencia:** mostrar antes de confirmar un pedido qué lote se consume, cuántas unidades entrega, qué costos se descuentan y qué recompensa neta recibe el jugador.

La fórmula de recompensa deberá elegirse después de comparar escenarios, no antes. No se recomienda compensar todo con un porcentaje fijo del costo: eso puede premiar más a quien consume insumos caros sin reflejar tiempo o demanda.

## 6. Decisiones que permanecen pendientes

- No aprobar los precios unitarios ficticios.
- No aprobar el costo operativo por producto.
- No aprobar el margen fijo de +7 por lote.
- No aprobar rendimientos ni tiempos de las nueve recetas ficticias.
- No elegir leche o agua para la mantecada.
- No fijar una cantidad exacta de esencia para la mantecada.
- No activar recetas, pedidos, precios ni cambios de inventario.
- No mezclar monedas internas con COP ni con $PAN.

La única receta real de este proyecto sigue siendo la mantecada. Los otros nueve productos continúan como candidatos ficticios.

## 7. Siguiente trabajo documental

La siguiente simulación debe comparar tres modelos de recompensa usando una demanda global constante:
1. neto fijo por pedido;
2. recompensa ajustada por tiempo de producción y tamaño comercial;
3. presupuesto global de monedas por periodo, distribuido entre pedidos según tiempo, dificultad y demanda.

Para cada uno se medirán: monedas netas por pedido, por unidad y por minuto; costo de insumos; saldo neto del sistema; pedidos completados; inventario sobrante; actividad casual/frecuente; y días de inactividad. Se incluirán límites para que ninguna receta domine sistemáticamente.

**Límite:** este documento es una auditoría y propuesta de simulación. No modifica código, UI, visuales aprobados, partida, economía activa, PAN, Supabase remoto ni despliegue. No aprueba ninguna receta, precio ni recompensa.
