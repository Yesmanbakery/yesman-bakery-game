# YESMAN BAKERY — economía base del primer prototipo

**Versión:** MVP 0.1  
**Estado:** parámetros implementados en la rama de backend y pendientes de validación mediante juego real.  
**Importante:** todas las cantidades de este documento son monedas y recursos ficticios del juego. No representan dinero, valor de mercado ni recompensas retirables.

## 1. Recursos iniciales por jugador

| Recurso | Cantidad inicial |
| --- | ---: |
| Monedas | 120 |
| Harina de trigo | 12.000 g (12 kg) |
| Pedidos iniciales | 6 |
| Recompensa por pedido inicial | 25 monedas |

La entrega inicial de monedas se registra una sola vez en el libro contable con la clave `starter-grant-v1`. La harina inicial también se registra una sola vez con `starter-flour-v1`. Volver a abrir Telegram no debe conceder recursos iniciales adicionales.

## 2. Receta inicial: pan de la casa

| Parámetro | Valor |
| --- | ---: |
| Harina consumida | 2.000 g |
| Costo operativo | 8 monedas |
| Tiempo de producción | 300 segundos (5 minutos) |
| Producto terminado | 1 pan |

La cola admite hasta 6 lotes activos y procesa uno a la vez. El servidor calcula el avance usando marcas de tiempo; cerrar Telegram no detiene la producción.

## 3. Abastecimiento y ventas

- Comprar harina cuesta 5 monedas por kilogramo.
- Una compra permite adquirir entre 1 y 10 kg.
- Cada pedido inicial solicita 1 pan y paga 25 monedas al entregarlo.
- El tablero comienza con 6 pedidos abiertos y conserva un máximo de 6.
- Cuando hay espacio, se puede generar un pedido de reemplazo cada 4 horas.
- La entrega debe consumir el producto terminado y acreditar la recompensa en una sola transacción. La operación usa una clave de idempotencia para impedir cobros duplicados.

## 4. Lectura económica del ciclo inicial

Con los 12 kg de harina iniciales se pueden preparar 6 panes:

| Concepto | Cálculo | Resultado |
| --- | --- | ---: |
| Costo operativo | 6 × 8 | 48 monedas |
| Ingreso por pedidos | 6 × 25 | 150 monedas |
| Cambio neto de monedas | 150 − 48 | +102 monedas |
| Harina inicial consumida | 6 × 2 kg | 12 kg |

Este resultado incluye harina inicial gratuita y **no debe confundirse con la rentabilidad recurrente**.

Cuando el jugador compra la harina que utiliza para un pan, el costo directo de ingredientes y operación es:

- Harina: 2 kg × 5 = 10 monedas.
- Operación: 8 monedas.
- Costo directo total: 18 monedas.
- Venta: 25 monedas.
- Contribución antes de otros costos: 7 monedas por pan (28% del ingreso).

El prototipo todavía no incorpora salarios, energía detallada, mantenimiento, alquiler, empaques ni transporte. Esos costos deberán incorporarse antes de afirmar que el modelo económico está equilibrado.

## 5. Reglas de integridad económica

1. El servidor es la única autoridad sobre monedas, inventario, producción y pedidos.
2. El cliente nunca envía el ID de jugador para decidir a quién se acredita una operación; se obtiene de la sesión validada.
3. Cada compra, lote y entrega usa idempotencia para que los reintentos de red no dupliquen efectos.
4. No se permiten saldos negativos ni consumo de inventario inexistente.
5. El libro económico es append-only: los errores se corrigen con movimientos compensatorios, no editando el historial.
6. Los valores iniciales se conceden una sola vez.
7. No se integra $PAN, wallets, depósitos, retiros ni pagos reales en esta etapa.

## 6. Qué debe observarse en la prueba

- Que un jugador nuevo reciba exactamente 120 monedas, 12 kg de harina y 6 pedidos.
- Que volver a abrir la Mini App no vuelva a entregar el paquete inicial.
- Que cada lote consuma 2 kg y 8 monedas, y entregue 1 pan al completarse.
- Que la producción continúe correctamente mientras la Mini App está cerrada.
- Que un pedido entregue 25 monedas una sola vez y consuma el pan correspondiente.
- Que los pedidos nuevos respeten el límite y el intervalo configurados.
- Que el saldo y el inventario coincidan con el libro contable después de cada operación.

**Decisión pendiente:** los parámetros son una base funcional de prueba, no un balance definitivo. Se ajustarán sólo después de observar el ritmo real de juego y revisar el efecto sobre la progresión.
