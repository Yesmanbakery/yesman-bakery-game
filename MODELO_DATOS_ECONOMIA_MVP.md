# Modelo de datos y operaciones — economía del MVP

**Versión:** 0.1  
**Estado:** modelo de referencia; el esquema, las funciones SQL de billetera/ledger/entrega y sus pruebas están en desarrollo en la rama `backend/schema-foundation`. No hay Supabase remoto conectado ni integración con el juego.

## 1. Propósito

Definir cómo guardar de forma confiable el progreso individual, la producción y los pedidos de YESMAN BAKERY. La interfaz React nunca será la autoridad sobre monedas, ingredientes, tiempos ni ventas.

## 2. Identidad del jugador

Tabla propuesta: `players`.

Campos principales:
- `id`: UUID interno.
- `telegram_user_id`: obligatorio, único y almacenado como texto para evitar pérdida de precisión numérica; la migración exige solo dígitos positivos.
- `telegram_username`: opcional, sincronizado desde los datos verificados de Telegram; puede cambiar o no existir y no se usa como clave de cuenta.
- `display_name`: apodo visible opcional elegido por el jugador, independiente del nombre de usuario de Telegram.
- `created_at`, `updated_at`.
- `status`: activo o bloqueado.

Reglas:
- El servidor valida el `initData` firmado de Telegram antes de crear o recuperar el perfil. No acepta como identidad confiable un nombre, apodo, ID o dato enviado libremente por el cliente.
- El ID de Telegram es la identidad estable de vinculación; el nombre de usuario es un dato público opcional y cambiante.
- El jugador puede cambiar su apodo sin crear otra cuenta ni perder su progreso.
- La interfaz muestra el apodo elegido; si no existe, utiliza el nombre de usuario de Telegram cuando esté disponible y, como último recurso, un nombre genérico.
- La restricción única impide dos perfiles con el mismo ID. La tabla no demuestra por sí sola que el ID fue verificado: esa garantía depende de la operación de autenticación segura que aún debe implementarse.

## 3. Estado económico

### `player_wallets`
- `player_id` (PK/FK).
- `coins`: entero no negativo.
- `version`: entero para control de concurrencia.
- `updated_at`.

### `player_inventory`
- `player_id`.
- `item_code`: por ejemplo `WHEAT_FLOUR` o `BREAD_HOUSE`.
- `quantity`: entero no negativo.
- `unit`: gramos o unidades.
- Clave única compuesta por jugador e item.

Un lote de pan se representa como una unidad. La harina se almacena en gramos para evitar decimales flotantes: 2 kg = 2.000 g.

## 4. Recetas versionadas

Tabla propuesta: `recipe_versions`.

Campos:
- `recipe_code`.
- `version`.
- `output_item_code`.
- `output_quantity`.
- `flour_grams`: 2.000 en la receta inicial.
- `operating_cost_coins`: 8 en el balance de prueba.
- `duration_seconds`: 300 en la hipótesis de cinco minutos.
- `active_from`, `active_until`.

Los trabajos guardan una copia de los costos, ingredientes y duración usados al comenzar. Cambiar una receta no altera trabajos que ya están en cola.

## 5. Producción

Tabla propuesta: `production_jobs`.

Campos:
- `id`: UUID.
- `player_id`.
- `recipe_code` y `recipe_version`.
- `status`: queued, processing, completed o cancelled.
- `queue_position`.
- `started_at`, `ready_at`, `completed_at`.
- `reserved_flour_grams`.
- `reserved_operating_cost_coins`.
- `idempotency_key`: único por jugador y operación.

Reglas:
1. La solicitud para iniciar un lote se procesa en una transacción de base de datos.
2. Se comprueba saldo, harina y capacidad de cola antes de reservar.
3. Se descuentan/reservan los recursos una sola vez al aceptar el trabajo.
4. Los trabajos se programan secuencialmente; el siguiente comienza cuando corresponde según el fin previsto del anterior.
5. El servidor calcula `ready_at`; el reloj del navegador solo muestra una cuenta regresiva informativa.
6. Un trabajo terminado solo se acredita una vez. La finalización puede calcularse al consultar el estado o mediante un proceso programado; ambas rutas deben ser idempotentes.
7. No se devuelve el costo automáticamente por cerrar la aplicación ni por repetir la solicitud.

La regla exacta para cancelar un lote en cola queda fuera de la primera implementación y no debe ofrecerse en la interfaz hasta que se diseñe.

## 6. Pedidos

Tabla propuesta: `bakery_order_state` y `customer_orders`.

Estado del tablero por jugador:
- `player_id`.
- `next_order_at` como referencia temporal para la reposición global.
- `updated_at`.

Pedidos:
- `id`.
- `player_id`.
- `product_code`.
- `quantity` (1 lote en la primera prueba).
- `reward_coins` (25 en la primera prueba).
- `status`: open o fulfilled.
- `fulfilled_job_id`: trabajo completado que entrega el producto; único para impedir que un lote complete dos pedidos.
- `fulfillment_idempotency_key`: clave única por jugador para repetir una solicitud sin pagar dos veces.
- `created_at`, `fulfilled_at`.

La función transaccional de entrega comprueba que el pedido pertenece al jugador, que el trabajo está completado y que el producto/cantidad de la receta coincide con el pedido. Vincula el trabajo y el pedido y acredita la recompensa en una sola transacción. No se permite modificar directamente el estado del pedido con el rol de servicio.

Regla de recuperación propuesta:
- Capacidad máxima: seis pedidos abiertos.
- Si el tablero está lleno, no se acumulan pedidos invisibles.
- Cuando hay un espacio libre, se programa el siguiente pedido para cuatro horas después.
- Si hay más espacios libres y el tiempo sigue avanzando, puede aparecer un pedido por cada intervalo completo de cuatro horas, sin superar seis.
- Al volver a llenarse el tablero, se detiene la regeneración.
- Los pedidos abiertos no caducan en esta primera versión.

Esta regla debe implementarse usando hora del servidor y actualizarse de manera transaccional al consultar o entregar pedidos.

## 7. Historial contable

Tabla propuesta: `economy_ledger`.

Cada movimiento registra:
- `id`.
- `player_id`.
- `operation_type`: starter_grant, ingredient_reservation, operating_cost, sale_revenue, purchase, reward o adjustment.
- `amount_coins`: entero con signo.
- `item_code`, `quantity_delta` cuando aplique.
- `reference_id`: ID del trabajo, pedido u operación.
- `idempotency_key`.
- `created_at`.

La restricción de idempotencia es única por jugador y clave. La tabla es append-only: no se permiten actualizaciones ni eliminaciones; las correcciones se registran como movimientos compensatorios con motivo. Las funciones de servidor bloquean la fila de la billetera, validan la clave y el saldo disponible y actualizan billetera y ledger dentro de la misma transacción. Una repetición idéntica devuelve el resultado existente; reutilizar la clave con datos distintos se rechaza. Las ventas solo se registran mediante la función de entrega de pedidos. El saldo inicial también se acredita mediante una entrada `starter_grant` idempotente; la billetera comienza en cero.

## 8. Operaciones transaccionales del servidor

Funciones SQL creadas en la rama de trabajo:
1. `initialize_player_wallet`: crea la billetera en cero y acredita el saldo inicial de 120 monedas con una entrada de ledger idempotente.
2. `apply_coin_transaction`: registra débitos/créditos permitidos y actualiza el saldo dentro de la misma transacción. No acepta ventas directas.
3. `fulfill_customer_order`: valida pedido, jugador, trabajo completado y producto de receta; enlaza pedido y trabajo y acredita la venta una sola vez.
4. `apply_coin_transaction_internal`: helper interno sin permiso de ejecución para roles cliente/servicio; serializa movimientos mediante bloqueo de billetera.

Estas funciones existen solo en la rama `backend/schema-foundation`; no están conectadas a Supabase remoto ni al frontend. Siguen pendientes `refresh_bakery_state`, `enqueue_production`, `claim_completed_production`, `get_bakery_snapshot` y la autenticación verificada de Telegram.

## 9. Seguridad y concurrencia

- Activar Row Level Security en tablas expuestas.
- El jugador solo puede leer sus propios datos.
- El cliente no puede escribir directamente saldos, inventarios, estados de producción ni pedidos.
- Las escrituras económicas se ejecutan mediante funciones controladas en servidor.
- Usar claves de idempotencia y restricciones únicas para evitar dobles cobros y dobles ventas.
- Bloquear o serializar filas de estado del jugador durante cambios económicos.
- No confiar en totales calculados por React.
- No guardar claves privadas, service-role keys ni secretos en frontend o repositorio.
- Registrar errores sin exponer tokens de autenticación.

## 10. Pruebas obligatorias antes de la prueba móvil

1. Dos solicitudes simultáneas para iniciar el último lote permitido: solo una debe prosperar.
2. Dos solicitudes iguales con la misma clave idempotente: una sola reserva.
3. Intento de vender antes de que termine el lote: rechazado.
4. Dos entregas simultáneas del mismo pedido: una sola venta.
5. Recarga y reapertura después de cinco minutos: el estado debe ser correcto.
6. Cambio manual de reloj o zona horaria del teléfono: no altera el resultado.
7. Cierre de Telegram durante la producción: el trabajo continúa.
8. Harina o monedas insuficientes: no hay saldo ni inventario negativo.
9. Fallo a mitad de una operación: la transacción completa se revierte.
10. Un usuario no puede consultar ni modificar datos de otro jugador.

## 11. Decisiones que siguen abiertas

- Configuración real del proyecto Supabase y sus cuotas/costos.
- Diseño definitivo del inicio de sesión Telegram y vinculación de cuentas.
- Política de cancelación de lotes.
- Si la finalización se actualiza al consultar o mediante tarea programada.
- Tratamiento de mantenimiento o indisponibilidad del backend.
- Migración o reinicio del progreso local de prueba.

## 12. Criterio para iniciar implementación

El esquema inicial y las nuevas funciones SQL se aplican en una base Supabase local desechable dentro de GitHub Actions; siguen aislados en una rama de trabajo y no están fusionados ni desplegados. La autenticación de Telegram y las operaciones de producción/reposición aún no existen. Cada migración y función debe superar las pruebas automatizadas antes de conectar la interfaz.

No se debe pedir al usuario que comparta contraseñas, claves privadas, semillas de recuperación ni tokens secretos en el chat.


## 10. Sesiones autenticadas del juego

La migración `20261211000400_player_sessions.sql` agrega la tabla `player_sessions`:

- Cada sesión pertenece a un perfil interno `player_id`.
- El cliente recibe un token opaco aleatorio de 256 bits con vigencia inicial de 24 horas.
- La base de datos guarda únicamente el SHA-256 del token, nunca el token en claro.
- La tabla tiene RLS y no concede permisos a `anon` ni `authenticated`; solo el backend confiable puede consultarla o modificarla.
- `resolvePlayerSession` permite que futuras Edge Functions resuelvan el jugador a partir del token, comprobando hash, revocación y vencimiento.

El endpoint `player-session` valida primero el `initData` firmado de Telegram, recupera el perfil por el ID verificado, rechaza perfiles bloqueados, inicializa la billetera y emite la sesión opaca.

**Límites actuales:** todavía no hay endpoint de revocación/cierre de sesión, renovación, rate limiting, limpieza programada de sesiones expiradas ni endpoints económicos que consuman este token. No conectar el frontend a la economía hasta completar y probar esos controles y operaciones.


El endpoint `update-player-profile` permite cambiar el apodo usando la sesión opaca vigente. Valida entre 2 y 32 caracteres, normaliza espacios y caracteres Unicode, y modifica el perfil identificado por la sesión; el navegador no puede indicar el ID de otro jugador. El nombre de usuario de Telegram permanece como dato opcional e independiente. La unicidad de apodos no se exige en el MVP.


## 11. Inventario inicial del jugador

La migración `20261211000500_starter_inventory.sql` incorpora `initialize_player_inventory`, una operación idempotente y exclusiva del backend:

- Al crear el perfil por primera vez, entrega 12.000 gramos (12 kg) de `WHEAT_FLOUR`.
- Registra el movimiento inicial en el ledger con una clave fija `starter-flour-v1`.
- Si el jugador ya consumió harina, volver a inicializar no repone ni sobrescribe su cantidad.
- El rol `service_role` no puede insertar, modificar ni borrar inventario directamente; las operaciones económicas deberán pasar por funciones SQL controladas.

El inicio de sesión ahora inicializa billetera e inventario mediante funciones independientes. La producción todavía no está implementada en el servidor.


## 12. Producción transaccional — implementación inicial en rama

La migración `20261211000600_production_pipeline.sql` agrega:

- Receta de referencia `BREAD_HOUSE` versión 1: 2.000 g de harina, 8 monedas de costo operativo y 300 segundos.
- `enqueue_production`: bloquea el jugador, valida receta, capacidad, harina y saldo; reserva ingredientes, registra el costo y crea el trabajo en una transacción.
- `refresh_bakery_state`: completa trabajos vencidos según la hora del servidor, acredita producto terminado una sola vez y hace avanzar la cola aunque el jugador haya cerrado Telegram.
- Restricción de escrituras directas del rol de servicio sobre tablas económicas; lectura permitida para construir respuestas del servidor.

La Edge Function `enqueue-production` obtiene el jugador desde el token opaco y nunca confía en un `player_id` enviado por el navegador.

**Estado:** código y pruebas añadidos a la rama de desarrollo; pendientes de ejecución satisfactoria en CI. No están desplegados en Supabase remoto ni conectados al frontend.
