# Auditoría estática de bloqueos SQL para beta privada máximo 10 — V0.1

**Fecha:** 23 de diciembre de 2026  
**Rama de código inspeccionada:** `fix/telegram-resource-feedback-visual-v2`  
**Commit de referencia:** `42a03ef8e2af8bf67fdafe22ec04995008ff2abc`  
**Rama de documentación:** `docs/catalogo-recetas-ficticias-v0-1`  
**Alcance:** lectura estática de migraciones SQL y funciones de sesión. No es prueba de concurrencia ni certificación del entorno desplegado.

## 1. Conclusión ejecutiva

La mayoría de las operaciones de juego de un solo jugador adquieren `FOR UPDATE` sobre la fila de `players` antes de modificar recursos. Ese patrón puede servir como punto de serialización individual, pero todavía no está aplicado de forma uniforme.

**Hallazgo prioritario:** `marketplace_buy` bloquea al comprador, la publicación y ambas billeteras, pero consulta al vendedor sin bloquear su fila de `players`. Por tanto, la ruta de compra no se sincroniza con una revocación que serialice al vendedor mediante su fila de jugador. Una compra puede seguir avanzando mientras se retira el acceso del vendedor; el código inspeccionado no garantiza el orden de commit requerido por el contrato de revocación.

También se encontraron inicializadores y helpers económicos que dependen de que el llamador ya haya autorizado al jugador, en lugar de verificar todos ellos mismos el estado/invitación y el bloqueo común. El bootstrap HTTP sigue realizando alta, recursos y sesión mediante llamadas separadas.

**Resultado:** el contrato de concurrencia aún no se puede dar por satisfecho. La beta privada no debe abrirse.

## 2. Alcance y fuentes revisadas

Se leyeron, en la rama de referencia:

- `supabase/migrations/20261211000100_initial_economy_schema.sql`
- `supabase/migrations/20261211000300_atomic_orders_and_ledger.sql`
- `supabase/migrations/20261211000400_player_sessions.sql`
- `supabase/migrations/20261211000500_starter_inventory.sql`
- `supabase/migrations/20261211000600_production_pipeline.sql`
- `supabase/migrations/20261211000700_customer_order_board.sql`
- `supabase/migrations/20261211000800_flour_purchase.sql`
- `supabase/migrations/20261211000900_rate_limit_buckets.sql`
- `supabase/migrations/20261211001000_active_session_cap.sql`
- `supabase/migrations/20261216000100_recipe_ingredient_reservations.sql`
- `supabase/migrations/20261216000200_generic_recipe_input_reservation.sql`
- `supabase/migrations/20261217000100_generic_order_fulfillment_contract.sql`
- `supabase/migrations/20261218000100_player_marketplace_foundation.sql`
- `supabase/migrations/20261218000200_marketplace_cancel_idempotency.sql`
- `supabase/migrations/20261220000100_harden_security_definer_search_path.sql`
- `supabase/functions/player-session/handler.js`
- `supabase/functions/_shared/player-session.js`

No se inspeccionó ni consultó una base de datos remota. No se ejecutaron migraciones, SQL, pruebas, cargas ni transacciones.

## 3. Hallazgos

### H-01 — La compra P2P no bloquea al vendedor — ALTO

**Archivo:** `supabase/migrations/20261218000100_player_marketplace_foundation.sql`, función `marketplace_buy`.

Secuencia observada:
1. Bloquea la fila del comprador en `players` con `FOR UPDATE`.
2. Bloquea la publicación con `FOR UPDATE`.
3. Lee el estado del vendedor con un `SELECT` normal, sin `FOR UPDATE`.
4. Bloquea ambas billeteras en orden UUID.
5. Debita al comprador, acredita al vendedor y registra los movimientos del ledger.
6. Marca la publicación como vendida.

La revocación propuesta se coordina por la fila del jugador y las sesiones. Como la compra no adquiere el bloqueo de la fila del vendedor, no espera necesariamente a la revocación ni obliga a que esta espere a la compra. La comprobación simple de `status = active` tampoco evita que el estado cambie después de la lectura.

**Riesgo:** una venta puede acreditar saldo al vendedor después de que la revocación del vendedor haya confirmado, incumpliendo la garantía definida en el contrato.

**Corrección de diseño requerida:** antes de bloquear la publicación o las billeteras, bloquear las filas de ambos participantes (comprador y vendedor) en un orden determinista común, validar el estado/autorización de ambos y después continuar con los recursos. Debe revisarse el orden global con las rutas de publicación, cancelación y revocación para evitar deadlocks. No basta con añadir un `FOR UPDATE` aislado después de bloquear la publicación.

### H-02 — Helpers económicos sin punto de serialización del jugador — MEDIO/ALTO

**Archivo:** `supabase/migrations/20261211000300_atomic_orders_and_ledger.sql`.

- `apply_coin_transaction_internal` bloquea la fila de `player_wallets`, pero no la fila de `players` ni comprueba invitación.
- `initialize_player_wallet` crea la billetera y aplica el grant inicial sin comprobar el estado del jugador ni bloquear su fila.
- `apply_coin_transaction` delega en el helper y tampoco verifica estado/invitación.

Estas funciones están restringidas a uso de servidor en las concesiones revisadas, lo cual reduce la superficie pública, pero no satisface por sí mismo el contrato de autorización transaccional. Un llamador privilegiado puede invocarlas sin el punto de serialización de jugador, y el helper no protege contra una carrera con revocación.

**Corrección de diseño requerida:** definir qué funciones son internas y cuáles pueden ser invocadas desde handlers. Toda operación económica que pueda confirmar un cambio debe ejecutarse bajo una transacción que valide autorización y adquiera el bloqueo común del jugador. Mantener los permisos mínimos; no ampliar grants para resolverlo.

### H-03 — Inicialización de inventario comprueba estado sin bloquear jugador — MEDIO

**Archivo:** `supabase/migrations/20261211000500_starter_inventory.sql`, función `initialize_player_inventory`.

La función comprueba que el jugador exista y esté `active`, pero la consulta no usa `FOR UPDATE`. Después inserta inventario inicial y ledger.

**Riesgo:** la comprobación puede quedar obsoleta si una revocación cambia el estado mientras la inicialización continúa.

**Corrección de diseño requerida:** integrarla al bootstrap transaccional y al mismo punto de serialización. La comprobación aislada no es suficiente.

### H-04 — Bootstrap no atómico — ALTO (confirmación previa, reiterada)

**Archivo:** `supabase/functions/player-session/handler.js`.

El handler:
1. hace upsert del jugador;
2. comprueba `player.status`;
3. llama por separado a inicialización de wallet, inventario y pedidos;
4. lee la billetera;
5. crea la sesión mediante otra RPC.

No se observa una comprobación de invitación previa al upsert, ni una transacción única que englobe autorización, alta, recursos y sesión. La RPC `create_player_session` sí serializa la creación de sesiones con un advisory lock y bloquea después la fila del jugador, pero eso ocurre al final del flujo y no vuelve atómicos los pasos anteriores.

**Corrección de diseño requerida:** una única operación transaccional de bootstrap debe comprobar la invitación y cupo, bloquear jugador/invitación en el orden aprobado, crear o recuperar jugador, inicializar recursos idempotentes y crear sesión. El token solo se entrega tras el commit.

### H-05 — El resolver de sesión no consulta la invitación — ALTO (confirmación previa)

**Archivo:** `supabase/functions/_shared/player-session.js`.

El resolver comprueba hash del token, revocación, expiración y `players.status = active`, pero no consulta el estado de invitación. Por ello, una sesión que no haya sido invalidada explícitamente no queda ligada al estado de la allowlist.

**Corrección de diseño requerida:** cada resolución protegida debe comprobar invitación activa y denegar por defecto ante ausencia/error. Para mutaciones, la RPC debe repetir la autorización dentro de la transacción; el resolver del handler no elimina la carrera entre validación y escritura.

## 4. Mapa preliminar de bloqueos observados

| Función / ruta SQL | Bloqueos observados | Observación para revocación |
|---|---|---|
| `refresh_bakery_state` | jugador → trabajo de producción → inventario/ledger | Buen punto inicial de serialización individual; falta comprobar invitación dentro de la transacción. |
| `enqueue_production` | refresca estado y bloquea jugador; luego trabajo/insumos/billetera | La ruta usa el bloqueo de jugador antes de los recursos. |
| `initialize_player_orders` / `refresh_customer_orders` | jugador → estado de pedidos | Orden individual coherente en el código leído. |
| `fulfill_customer_order` | jugador → pedido → trabajo → inventario → billetera/ledger | Bloquea jugador primero; falta allowlist dentro de la función. |
| `purchase_flour` | jugador → billetera → inventario | Bloquea jugador primero; falta allowlist dentro de la función. |
| `marketplace_publish` | vendedor → publicaciones existentes/publicación → inventario | Bloquea vendedor primero. |
| `marketplace_cancel` | vendedor → publicación → inventario | Bloquea vendedor primero. |
| `marketplace_buy` | comprador → publicación → billeteras ordenadas; vendedor solo lectura | No sincroniza la operación con revocación del vendedor. |
| `create_player_session` | advisory lock por jugador → fila del jugador → sesiones | Serializa logins y cap de cinco sesiones, pero no consulta invitación; no hace atómico el bootstrap previo. |
| `apply_coin_transaction_internal` | billetera | No adquiere el bloqueo de jugador; depende del llamador. |
| `initialize_player_wallet` | inserción/bloqueo indirecto de billetera | No adquiere bloqueo de jugador ni comprueba invitación. |
| `initialize_player_inventory` | lectura de estado sin bloqueo → inventario | La lectura de estado puede quedar obsoleta. |

Este mapa es preliminar: no sustituye un análisis formal de todas las rutas y triggers que puedan tomar bloqueos implícitos. Antes de implementar debe completarse el grafo de bloqueos y revisar los índices/constraints implicados.

## 5. Orden de bloqueos recomendado para el diseño futuro

No implementar todavía. Como candidato para revisar:

1. Para operaciones de marketplace que involucran dos jugadores, bloquear ambas filas de `players` en orden UUID determinista.
2. Para operaciones de un solo jugador, bloquear primero su fila de `players`.
3. Validar estado de invitación y jugador mientras se mantiene el bloqueo.
4. Bloquear recursos de negocio en un orden documentado por función (publicación/pedido/trabajo, billetera, inventario, sesiones según corresponda).
5. La revocación debe usar el mismo bloqueo de jugador y un orden compatible al invalidar todas las sesiones y cambiar la invitación.
6. Operaciones que reservan/liberan cupo global deben tomar primero el bloqueo global de cupo, y después seguir el orden individual acordado. Las mutaciones normales no deben tomar el bloqueo global si no cambian plazas.

El orden definitivo depende de revisar la función administrativa de revocación que aún no existe y todas las operaciones de marketplace. No añadir bloqueos a ciegas: una ruta que adquiera publicación antes de jugador mientras otra haga jugador antes de publicación puede introducir deadlocks.

## 6. Plan mínimo de pruebas locales concurrentes

Solo cuando exista autorización concreta para ejecutar pruebas en un PostgreSQL local desechable:

- Compra P2P y revocación del vendedor, en ambas secuencias de bloqueo; ninguna compra debe confirmar después del commit de revocación.
- Compra P2P y revocación del comprador.
- Publicación/cancelación y revocación del vendedor.
- Producción, entrega de pedido y compra de harina frente a revocación.
- Bootstrap frente a revocación; confirmar que el perdedor no deja recursos parciales ni sesión.
- Fallo forzado al invalidar una sesión; confirmar rollback total de invitación, sesiones y plaza.
- Dos compras cruzadas entre los mismos jugadores para detectar deadlocks.
- Reintentos idempotentes después de timeout/respuesta perdida.
- Verificar saldos, ledger, inventario, publicaciones, invitaciones y sesiones directamente en las tablas dentro del entorno local.

No se declara ninguna prueba ejecutada ni superada.

## 7. Próxima secuencia documental

1. Incorporar H-01 a H-05 al registro de bloqueos de la beta.
2. Diseñar el orden canónico para operaciones de uno y dos jugadores, incluyendo marketplace.
3. Definir las firmas y responsabilidades del bootstrap transaccional, resolución de acceso y revocación completa.
4. Revisar permisos `EXECUTE` de cada función privilegiada y eliminar caminos alternativos que permitan mutaciones sin autorización.
5. Solo después, presentar un plan de implementación aislada para aprobación específica.

## 8. Límites y estado

- No se cambió código ni SQL.
- No se creó ni ejecutó ninguna migración.
- No se consultó Supabase remoto ni se leyó configuración/secretos.
- No se ejecutaron pruebas locales, CI ni carga.
- No se modificó UI, preview, deployment, BotFather, token, wallet ni partida.
- No se abrió la beta ni se invitó a familiares.

**Estado:** auditoría estática realizada; H-01 a H-05 pendientes de diseño/corrección y pruebas. El máximo de 10 participantes sigue siendo una especificación, no un control implementado/verificado.
