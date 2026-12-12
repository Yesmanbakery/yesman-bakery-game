# YESMAN BAKERY — compra de harina (MVP)

**Estado:** implementada en la rama de backend; pendiente de validación automática. No desplegada ni conectada a la interfaz.

## Reglas

- Precio fijo inicial: **5 monedas ficticias por kilogramo**.
- Cada solicitud compra entre **1 y 10 kg**.
- La harina se almacena como gramos enteros: 1 kg = 1.000 g.
- Las monedas son exclusivamente del juego; no representan dinero real ni tienen relación con $PAN.
- La compra solo está disponible para jugadores activos con sesión válida.

## Operación segura

La Edge Function `buy-flour` autentica el token opaco de sesión y obtiene el jugador desde esa sesión. Ignora cualquier identidad enviada en el cuerpo de la solicitud.

La función SQL `purchase_flour` ejecuta en una sola transacción:

1. Bloquea la fila del jugador, la billetera y el inventario para serializar operaciones económicas.
2. Comprueba la clave de idempotencia y que su contenido coincida con la compra original.
3. Verifica saldo suficiente y existencia del inventario de harina.
4. Descuenta las monedas.
5. Acredita la harina.
6. Registra el débito y la cantidad de harina en el ledger.

Si cualquier paso falla, toda la operación se revierte. Repetir una solicitud idéntica no vuelve a cobrar ni a acreditar harina. Reutilizar la clave con otra cantidad se rechaza.

El rol de servicio no puede modificar directamente la billetera ni el inventario: solo puede ejecutar la función SQL autorizada.

## Solicitud interna

- Método: POST
- Ruta Edge Function: `/functions/v1/buy-flour`
- Autenticación: `Authorization: Bearer <player-session-token>`
- Cuerpo: `{"kilograms":2,"idempotencyKey":"unique-purchase-key"}`

La respuesta informa kilogramos comprados, costo, saldo actualizado y harina disponible.

## Pruebas previstas

- Autorización solo para el rol de servidor.
- Compra válida y precio exacto.
- Registro completo en ledger.
- Reintento idempotente sin doble cobro ni doble acreditación.
- Rechazo de clave reutilizada con cantidad distinta.
- Rechazo por saldo insuficiente, inventario no inicializado, cantidad inválida o clave mal formada.

## Pendiente

CI debe aplicar todas las migraciones desde cero, ejecutar las pruebas SQL y Node, y comprobar el tipado Deno de la nueva Edge Function. Después se revisarán los resultados antes de integrar el flujo con la interfaz. No conectar un proyecto Supabase remoto ni desplegar sin aprobación.
