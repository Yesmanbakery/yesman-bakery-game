# Simulación de pedidos con reglas reales del backend — V0.2

**Base técnica:** rama `fix/telegram-resource-feedback-visual-v2`, migraciones `20261211000600_production_pipeline.sql`, `20261211000700_customer_order_board.sql` y `20261212001200_player_progression_xp.sql`.  
**Estado:** simulación documental; no es una modificación ni una aprobación del balance del juego.

## 1. Reglas utilizadas

Esta simulación reemplaza los supuestos anteriores de seis pedidos diarios o temporizador individual por espacio.

- Seis pedidos iniciales por jugador.
- Cada pedido es de una unidad de pan y paga 25 monedas.
- Existe un solo reloj de reposición por jugador.
- El primer vencimiento ocurre cuatro horas después de crear el tablero.
- Si hay menos de seis pedidos abiertos y el reloj venció, el servidor crea un pedido y programa el siguiente vencimiento cuatro horas después.
- Solo se crea un pedido por consulta de estado; los intervalos perdidos no se acumulan.
- Si el tablero está lleno, no se crea un pedido y el vencimiento queda pendiente. Al liberar un espacio, una consulta posterior puede reponerlo inmediatamente.
- La producción tiene un horno por jugador: un lote cada cinco minutos, hasta seis trabajos activos en cola.
- Cada lote consume 2 kg de harina y 8 monedas operativas y produce una unidad.
- Comprar harina cuesta 5 monedas/kg.
- Cada pedido entregado concede 10 XP una sola vez.

## 2. Economía por pedido

| Concepto | Monedas |
|---|---:|
| Recompensa al entregar | +25 |
| Operación de un lote | −8 |
| Harina comprada (2 kg × 5) | −10 |
| **Resultado recurrente estimado** | **+7** |

El inventario inicial incluye 12 kg de harina sin cargo monetario en el momento de inicio. Eso permite seis primeros lotes con un resultado de caja de +17 monedas cada uno (25 − 8), antes de reponer harina. Es una ventaja inicial no recurrente.

## 3. Capacidad máxima teórica

Para alcanzar el máximo, el jugador tendría que entregar los pedidos disponibles, liberar espacio y consultar el estado cuando corresponde. El primer tablero aporta seis pedidos únicos. Después se puede reponer como máximo uno cada cuatro horas.

| Periodo desde la creación del tablero | Pedidos iniciales | Reposiciones máximas acumuladas | Total máximo acumulado |
|---|---:|---:|---:|
| Primeras 24 horas | 6 | 6 | 12 |
| 7 días | 6 | 42 | 48 |
| 30 días | 6 | 180 | 186 |

Estos son techos matemáticos, no una predicción de actividad real. Requieren que haya espacio libre en cada vencimiento y que el jugador consulte el estado para materializar la reposición.

**Importante:** los seis pedidos iniciales son una sola concesión de bienvenida, no seis pedidos nuevos cada día. Después del primer día, el techo recurrente es de seis pedidos por día (uno cada cuatro horas), si se atienden y reponen oportunamente.

## 4. Resultado máximo teórico en 30 días

Supuestos: se entregan los 186 pedidos; se consumen 186 lotes; se utiliza primero toda la harina inicial; después se compra toda la harina necesaria; no hay otras recompensas, gastos ni ventas.

**Separación del saldo inicial:** el backend también concede 120 monedas de billetera al crear al jugador. Esas 120 monedas no están incluidas en las 1.362 monedas netas de esta tabla; son una dotación inicial independiente. Tampoco se valora el XP como moneda.

| Concepto | Cálculo | Resultado |
|---|---:|---:|
| Pedidos entregados | 6 iniciales + 180 reposiciones | 186 |
| Ingresos brutos | 186 × 25 | 4.650 monedas |
| Costos operativos | 186 × 8 | −1.488 monedas |
| Harina total consumida | 186 × 2 kg | 372 kg |
| Harina inicial sin cargo | 12 kg | 12 kg |
| Harina que debe comprarse | 372 − 12 | 360 kg |
| Compra de harina | 360 × 5 | −1.800 monedas |
| **Resultado neto de caja** | 4.650 − 1.488 − 1.800 | **1.362 monedas** |
| XP obtenido | 186 × 10 | 1.860 XP |
| Tiempo de horno | 186 × 5 min | 930 min (15 h 30 min) |

El promedio de 1.362 / 30 = **45,4 monedas diarias** incluye la ventaja de la harina inicial y las seis órdenes de bienvenida. En un periodo recurrente posterior, sin nueva harina gratuita, el techo sería 6 × 7 = **42 monedas netas por día**, si se completan las seis reposiciones.

## 5. La frecuencia de conexión cambia el resultado

El backend no ejecuta una reposición automática en un cron cada cuatro horas. La función se llama cuando se consulta el estado del jugador.

Ejemplos:

- **Jugador activo:** entrega pedidos y consulta el estado con frecuencia. Puede acercarse al máximo teórico.
- **Jugador que deja el tablero lleno:** no recibe pedidos adicionales mientras siga teniendo seis abiertos.
- **Jugador que vacía el tablero y vuelve muchas horas después:** recibe como máximo un pedido al consultar; no recibe todos los intervalos que pasaron.
- **Jugador que no entra:** no materializa nuevas reposiciones mientras no consulte el estado.

Por ello, no debe proyectarse el máximo técnico como ingreso esperado de todos los jugadores. Para una estimación de uso real se necesitan datos de frecuencia de conexión y entregas, que esta auditoría estática no proporciona.

## 6. Límites de esta simulación

- Solo modela el producto que el flujo actual de Telegram permite producir: `BREAD_HOUSE`.
- No incluye las nueve recetas ficticias del catálogo, porque todavía no están habilitadas en esa interfaz.
- No incluye compras de mejoras, recompensas monetarias de misiones, marketplace ni otras fuentes o sumideros que no forman parte del ciclo analizado.
- No confirma el estado de la base Supabase remota ni los saldos de jugadores reales.
- No se ejecutaron pruebas ni se hicieron cambios en código para producir este cálculo.

## 7. Decisión pendiente

Este documento describe el techo del ciclo actual, no recomienda aumentar recompensas ni cambiar el reloj. Antes de ajustar valores, conviene medir en un entorno de pruebas cuántos pedidos se reponen y entregan con distintos patrones de conexión. Mantener intactas las reglas del juego hasta revisar esos resultados.
