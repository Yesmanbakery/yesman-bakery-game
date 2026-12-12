# Pedidos y ventas del MVP

**Estado:** funciones SQL, Edge Function y pruebas añadidas a `backend/schema-foundation`. Pendiente de CI; no desplegado ni conectado al frontend.

## Tablero de pedidos

- Cada jugador tiene su propio tablero y su propio reloj de reposición.
- Al inicializar su cuenta, recibe seis pedidos abiertos de Pan de la casa.
- El tablero nunca debe mostrar más de seis pedidos abiertos.
- Cuando el reloj del servidor llega a su vencimiento y hay un espacio disponible, se crea un pedido nuevo y se programa el siguiente intervalo de cuatro horas.
- Si el tablero está lleno al vencer el reloj, no se crea un pedido oculto. La primera consulta posterior en la que haya espacio crea como máximo un pedido y reinicia el intervalo.
- Los pedidos abiertos no caducan en el MVP.
- La inicialización es idempotente: volver a autenticar al jugador no duplica sus seis pedidos iniciales.

## Entrega y recompensa

La Edge Function `fulfill-order` recibe únicamente el ID del pedido, el ID del trabajo de producción y una clave de idempotencia. El jugador se obtiene de la sesión opaca autenticada, nunca del cuerpo de la solicitud.

La función SQL `fulfill_customer_order` valida dentro de una transacción:

1. El jugador existe y está activo.
2. El pedido pertenece a ese jugador y continúa abierto.
3. El trabajo pertenece al mismo jugador y está completado.
4. La receta del trabajo produce el producto y cantidad solicitados.
5. El inventario tiene unidades terminadas suficientes.
6. El producto se descuenta del inventario y se registra en el ledger.
7. La recompensa se acredita en la billetera y se registra como `sale_revenue`.
8. El pedido queda vinculado a ese trabajo y a esa clave de idempotencia.

Si una comprobación falla, la transacción completa se revierte: no se descuenta producto ni se acredita dinero.

## Protección contra duplicaciones

- Un trabajo de producción solo puede completar un pedido.
- Un pedido solo puede vincularse a una entrega.
- Repetir la misma entrega devuelve el resultado existente sin consumir inventario ni pagar otra vez.
- Reutilizar la clave de idempotencia con otros datos se rechaza.
- La tabla `economy_ledger` permanece append-only.
- Las escrituras se hacen por RPCs SQL controladas; el rol de servicio solo tiene lectura directa de las tablas económicas.

## Operaciones implementadas en esta etapa

- `initialize_player_orders`: crea el tablero inicial de seis pedidos una sola vez.
- `refresh_customer_orders`: repone un pedido por jugador cuando vence el intervalo de cuatro horas y existe espacio.
- `fulfill_customer_order`: entrega inventario y acredita la recompensa de forma atómica.
- `fulfill-order`: Edge Function que autentica sesión y llama a la operación transaccional.
- `get-bakery-state`: actualiza producción y pedidos con hora de servidor antes de devolver el estado.

## Pendiente antes de integrar la interfaz

- CI debe ejecutar las migraciones desde cero, las pruebas pgTAP y las pruebas unitarias Node.
- Añadir comprobaciones de concurrencia real para dos entregas simultáneas.
- Ejecutar revisión de tipos de las Edge Functions con Deno.
- Revisar límites de solicitudes y revocación de sesiones.
- Conectar frontend únicamente después de completar esas comprobaciones.
