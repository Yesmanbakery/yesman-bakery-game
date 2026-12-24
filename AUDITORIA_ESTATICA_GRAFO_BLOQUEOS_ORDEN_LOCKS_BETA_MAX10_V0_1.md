# Auditoría estática del grafo de bloqueos SQL — beta privada máximo 10
**Versión:** 0.1  
**Fecha:** 23-12-2026  
**Rama auditada (solo lectura):** `fix/telegram-resource-feedback-visual-v2`  
**Commit auditado:** `42a03ef8e2af8bf67fdafe22ec04995008ff2abc`  
**Rama de documentación:** `docs/catalogo-recetas-ficticias-v0-1`

## 1. Alcance y límites

Se revisaron estáticamente las migraciones SQL versionadas del commit indicado, centrando la lectura en `FOR UPDATE`, advisory locks, escrituras de inventario/billetera, triggers y secuencias entre RPC. No se ejecutó SQL, no se consultó Supabase remoto, no se hicieron pruebas concurrentes y no se modificó código, esquema ni configuración.

Este documento identifica órdenes observables y riesgos que deben probarse. No afirma que se haya reproducido un deadlock ni que el estado de una base desplegada coincida con las migraciones.

## 2. Hallazgos principales

### H1 — No existe todavía un protocolo global de locks por jugador

Varias operaciones principales siguen el patrón útil `players → recurso de negocio → wallet/inventory/ledger`:
- `refresh_bakery_state`: jugador, trabajos de producción, inventario de salida.
- `enqueue_production`: llama primero a `refresh_bakery_state`, vuelve a validar/bloquear jugador y después consulta/bloquea trabajo e inventario; la versión genérica reserva ingredientes por `item_code` ordenado.
- `purchase_flour`: jugador, wallet, inventario.
- `marketplace_publish` y `marketplace_cancel`: jugador, listing, inventario.
- `fulfill_customer_order` (contrato vigente): jugador, pedido, trabajo, inventario y wallet mediante el helper contable.

Ese patrón reduce carreras entre operaciones que lo respetan, pero no es universal ni está declarado como contrato transversal. La serialización por jugador tampoco cubre por sí sola una operación que afecte a dos jugadores.

### H2 — `marketplace_buy` no bloquea la fila del vendedor

La RPC bloquea al comprador, después la publicación y consulta el estado del vendedor sin `FOR UPDATE`. Bloquea ambas billeteras en orden UUID, lo cual evita que dos compras inversas adquieran las dos filas de wallet en orden opuesto. Sin embargo, el lock de wallet no sustituye el lock de autorización del jugador.

Riesgo: una compra puede validar al vendedor como activo y continuar mientras otra transacción lo revoca o bloquea. El crédito al vendedor podría confirmarse después de que la revocación se considere completada. Es una brecha de serialización/autorización ya observada en el código; no se ha reproducido en ejecución.

**Precaución al corregir:** añadir simplemente un lock del vendedor después de bloquear la publicación puede crear un ciclo con `marketplace_cancel`, que bloquea primero la fila del vendedor y luego la publicación. Cualquier corrección debe fijar un orden común para ambas filas de jugador y la publicación, y revisar las demás rutas que toquen esos recursos.

### H3 — Las RPC de inicialización no siguen el mismo punto de serialización

- `initialize_player_wallet` crea la wallet y llama al helper que bloquea la fila de wallet; no bloquea primero `players`.
- `initialize_player_inventory` comprueba que el jugador esté activo mediante lectura, pero no bloquea esa fila antes de insertar/consultar inventario.
- El bootstrap actual del handler invoca inicializaciones separadas, no una única transacción de autorización + creación de recursos + sesión.

Esto permite que inicialización y futura revocación/allowlist no compartan todavía una frontera transaccional común. Los `ON CONFLICT` hacen algunas escrituras repetibles, pero no prueban que la operación completa quede autorizada frente a una revocación concurrente.

### H4 — Advisory lock de sesiones ya tiene un orden concreto que debe respetarse

`create_player_session` adquiere `pg_advisory_xact_lock(hashtextextended(player_id, 918273))`, después bloquea la fila de `players`, y luego limpia/recorta/inserta sesiones.

Una futura RPC de revocación total que tome primero `players` y después el mismo advisory lock invertiría el orden y podría formar un deadlock con creación de sesión. La futura administración de invitaciones, activación y revocación debe reutilizar un orden documentado; no introducir locks adicionales en orden improvisado.

El advisory lock de rate-limit usa otra clave lógica y protege `rate_limit_buckets`; no debe confundirse con el lock de sesión ni asumirse que protege el estado del jugador.

### H5 — Orden de filas de inventario no es uniforme en todas las rutas

La reserva genérica de ingredientes recorre `recipe_ingredients` por `item_code` y bloquea una fila de inventario a la vez. Esa ordenación es positiva. Otras rutas actualizan una fila concreta, o usan upsert, sin declarar una regla común de orden para operaciones que puedan tocar varios artículos.

Si en el futuro una sola transacción combina devolución, reserva o transferencia de varios artículos, deberá bloquear todas las filas de inventario en orden estable (por ejemplo, `item_code` ascendente) antes de escribir. No se debe asumir que la orden actual del query planner equivale a un contrato de bloqueo.

### H6 — Trigger observado y alcance

La migración `20261216000100_recipe_ingredient_reservations.sql` crea un trigger `AFTER INSERT` sobre `production_jobs` que inserta en `production_job_inputs`. El trigger no adquiere explícitamente locks de jugador, wallet o inventario; hereda la transacción que inserta el trabajo. En el conjunto de migraciones inspeccionado no se identificó otro trigger de negocio que introduzca un orden adicional de locks.

Esto es una observación limitada a los archivos versionados revisados, no una consulta del catálogo de triggers de una base remota.

## 3. Grafo observado resumido

| Operación | Orden visible aproximado | Observación |
|---|---|---|
| Crear sesión | advisory jugador → fila jugador → filas sesiones | Orden de referencia para sesiones. |
| Refresh producción | fila jugador → trabajo(s) → inventario | Serializa operaciones del mismo jugador que bloqueen primero jugador. |
| Encolar producción | refresh (jugador/trabajos/inventario) → jugador → trabajo idempotente → inventario por artículo → wallet vía helper | Reentrante dentro de la misma transacción; revisar al cambiar el helper. |
| Comprar harina | jugador → wallet → inventario | Orden claro de un solo jugador. |
| Publicar/cancelar listing | jugador vendedor → listing → inventario | Cancelación actual sigue esta secuencia. |
| Comprar marketplace | jugador comprador → listing → wallet comprador/vendedor en UUID → inventario comprador; vendedor solo lectura | Falta lock de autorización del vendedor; no agregarlo después de listing sin rediseñar orden. |
| Cumplir pedido | jugador → pedido → trabajo → inventario → wallet | Secuencia por jugador. |
| Inicializar wallet | wallet → ledger | No toma primero fila de jugador. |
| Inicializar inventario | lectura jugador → inventario → ledger | No bloquea fila de jugador antes de mutar. |
| Aplicar transacción de monedas | wallet → ledger | Helper interno; su wrapper público no bloquea jugador. |

El ledger se inserta después de los recursos económicos correspondientes en las funciones revisadas. No se ha demostrado una inversión de locks del ledger que por sí sola produzca deadlock; debe incluirse en las pruebas de rollback e idempotencia.

## 4. Contrato de orden que debe diseñarse antes de implementar allowlist

No se declara aprobado un orden definitivo. La propuesta para revisión y pruebas es:

1. **Locks de coordinación por jugador/admisión**, en orden determinista de ID si hay más de un jugador. Definir explícitamente si se usa advisory lock, fila de jugador o ambos; no mezclar órdenes.
2. **Filas de jugador**, todas las implicadas, en orden UUID ascendente. Comprobar estado de invitación/estado de jugador bajo esos locks.
3. **Filas de autorización/sesión**, siguiendo un orden único y documentado. La revocación no debe liberar la plaza hasta invalidar todas las sesiones en la misma transacción.
4. **Recursos de negocio**, con orden fijo por tipo y clave: listing/pedido/trabajo, y después inventario por `item_code` ascendente.
5. **Wallets**, por `player_id` ascendente cuando haya más de una.
6. **Ledger y registros de auditoría**, dentro de la misma transacción.

Este orden es una hipótesis de diseño, no una instrucción para aplicar cambios a ciegas. Antes de adoptarlo, hay que contrastarlo con todas las RPC, triggers, constraints, índices únicos y rutas de Edge Function. Si una operación requiere otro orden, debe rediseñarse para no invertir el orden de locks compartidos.

## 5. Matriz mínima de pruebas concurrentes futuras

Todas las pruebas deben ejecutarse en una base local desechable y aislada, con dos o más conexiones PostgreSQL reales. No bastan pruebas unitarias simulando respuestas.

1. **Sesión frente a revocación:** crear sesión y revocar todas las sesiones simultáneamente; resultado permitido: o la sesión queda revocada al confirmar revocación, o la creación falla. Nunca debe sobrevivir una sesión válida de un jugador revocado.
2. **Marketplace frente a revocación del vendedor:** comprar una publicación mientras se revoca al vendedor. Resultado permitido: compra completa antes del commit de revocación, o compra denegada; nunca crédito posterior a una revocación ya confirmada.
3. **Compra frente a cancelación:** comprar y cancelar la misma publicación simultáneamente. Exactamente una operación debe ganar; inventario, wallets, listing y ledger deben conciliar.
4. **Compras cruzadas A→B y B→A:** ejecutar compras inversas en paralelo. Deben terminar sin deadlock persistente, sin doble gasto y con wallets/ledger conciliados.
5. **Dos operaciones de inventario multítem:** encolar recetas con varios ingredientes en orden de receta distinto. Deben usar orden físico estable y no producir deadlocks.
6. **Bootstrap frente a revocación:** bootstrap completo y revocación de invitación simultáneos. Si revocación confirma primero, no debe crearse wallet, inventario, pedidos ni sesión; si bootstrap confirma primero, la revocación posterior debe invalidar todas las sesiones.
7. **Inicialización duplicada:** dos bootstraps concurrentes para una identidad autorizada. Debe existir un solo jugador lógico, una sola concesión inicial y una sola inicialización de inventario/pedidos.
8. **Bloqueo del jugador frente a acciones económicas:** bloquear/revocar mientras se ejecutan compra de harina, producción, entrega y marketplace. Ninguna mutación puede confirmarse después de que el bloqueo/revocación haya confirmado.
9. **Deadlock y reintentos:** provocar las carreras anteriores de forma repetible, registrar SQLSTATE `40P01`/`40001`, reintentar solo donde la idempotencia garantice resultado seguro y comprobar ausencia de duplicados.
10. **Rollback forzado:** inducir un fallo después de cada mutación parcial (wallet, inventario, listing, pedido, ledger) y verificar que toda la transacción revierte.

## 6. Puertas de aceptación

- Existe un mapa completo de locks para todas las RPC que leen o mutan `players`, sesiones, invitaciones, wallets, inventario, pedidos, producción y marketplace.
- El orden de locks está aprobado y es coherente entre operaciones simples, operaciones entre dos jugadores y administración de invitaciones.
- Bootstrap, activación y revocación comparten una frontera transaccional que hace cumplir `invited`/ `active`/ `revoked` y el máximo de diez plazas.
- La revocación invalida todas las sesiones antes de liberar la plaza, dentro de una única transacción.
- Las pruebas de dos sesiones PostgreSQL cubren carreras, deadlocks, rollback, idempotencia y conciliación.
- Las pruebas pasan en entorno local desechable antes de cualquier consideración de staging.
- No se ejecuta migración remota ni se abre la beta familiar hasta superar las puertas P0 ya documentadas.

## 7. Próximo paso seguro

Completar el inventario de llamadas a RPC desde Edge Functions y helpers internos que puedan invocar estas funciones, para confirmar que no existe una ruta de escritura que eluda el orden propuesto. Después, consolidar un único contrato de locks para revisión. Hasta entonces no implementar advisory locks nuevos, cambios de RPC, tablas de allowlist ni revocación.

## 8. Referencias de código revisadas

- `supabase/migrations/20261211000300_atomic_orders_and_ledger.sql`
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
