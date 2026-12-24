# Addendum — grafo de llamadas Edge Functions y RPC para beta privada máximo 10
**Versión:** 0.1  
**Fecha:** 23-12-2026  
**Rama auditada (solo lectura):** `fix/telegram-resource-feedback-visual-v2`  
**Commit auditado:** `42a03ef8e2af8bf67fdafe22ec04995008ff2abc`  
**Rama documental:** `docs/catalogo-recetas-ficticias-v0-1`

## 1. Alcance

Complementa `AUDITORIA_ESTATICA_GRAFO_BLOQUEOS_ORDEN_LOCKS_BETA_MAX10_V0_1.md`. Se inspeccionaron los handlers Edge y el helper de sesión para trazar qué rutas llegan a las RPC o mutan tablas directamente. Revisión estática únicamente: no se ejecutaron handlers, SQL ni pruebas, no se consultó Supabase remoto y no se cambió código.

## 2. Mapa de llamadas observado

| Edge Function | Validación de sesión | Llamadas/mutaciones relevantes | Observación para autorización y locks |
|---|---|---|---|
| `player-session` | Verifica Telegram initData; todavía no exige invitación | upsert `players`; RPC `initialize_player_wallet`, `initialize_player_inventory`, `initialize_player_orders`, `create_player_session`; lectura wallet | Bootstrap fragmentado en varias transacciones. Upsert y recursos ocurren antes de crear sesión; no hay comprobación de allowlist previa. |
| `get-bakery-state` | `resolvePlayerSession` | RPC `refresh_bakery_state`, luego `refresh_customer_orders`; después varias lecturas | GET tiene efectos de escritura. Cada RPC debe comprobar autorización actual dentro de su propia transacción, no depender solo de la sesión resuelta al principio. |
| `buy-flour` | `resolvePlayerSession` | RPC `purchase_flour` | Mutación económica con lock de jugador dentro de RPC. |
| `enqueue-production` | `resolvePlayerSession` | RPC `enqueue_production` | Mutación de producción; refresh y reserva de insumos dentro de la transacción SQL. |
| `fulfill-order` | `resolvePlayerSession` | RPC `fulfill_customer_order` | Mutación de inventario, pedido y wallet dentro de la RPC. |
| `marketplace` | `resolvePlayerSession` | RPC `marketplace_publish`, `marketplace_cancel`, `marketplace_buy`; lecturas directas para listar | Compra aún no bloquea la fila del vendedor; listado filtra vendedores activos solo para mostrar nombres. |
| `update-player-profile` | `resolvePlayerSession` | UPDATE directo de `players` con filtro `status=active` | No usa RPC dedicada. La actualización toma lock de fila implícito, pero no verifica una futura fila de invitación ni sigue un contrato explícito de locks. |
| `logout-player` | No resuelve sesión a jugador; calcula hash del token | UPDATE directo de `player_sessions` por `token_hash` | Revoca solo el token presentado; no bloquea jugador/advisory lock y no invalida todas las sesiones. No puede servir como RPC de revocación administrativa total. |

## 3. Hallazgos complementarios

### E1 — Resolver de sesión es una lectura previa, no una barrera transaccional

`resolvePlayerSession` consulta `player_sessions` por hash, comprueba `revoked_at IS NULL`, expiración y `players.status='active'`, y devuelve `player_id`. No bloquea la fila de jugador ni mantiene ese lock durante la operación posterior.

Por tanto, una validación satisfactoria en el Edge Function no basta para cerrar una carrera con revocación posterior. Cada RPC que muta estado debe comprobar la invitación/estado vigente dentro de su transacción y coordinarse con la misma fila/lock que usa la revocación. El resolver compartido también deberá consultar la allowlist para denegar sesiones revocadas en las nuevas solicitudes, pero esa lectura no sustituye el chequeo transaccional de cada mutación.

### E2 — Logout no equivale a revocación total

El handler de logout actual actualiza la sesión cuyo token hash coincide. No resuelve el jugador, no adquiere el advisory lock de `create_player_session` y no revoca las otras sesiones del mismo jugador.

La revocación administrativa requerida por la beta debe ser una operación distinta, atómica y de servidor: cambiar estado de invitación, invalidar todas las sesiones y liberar la plaza solo al confirmar la transacción. Debe coordinarse con la creación de sesión usando el mismo orden de locks.

### E3 — Bootstrap deja estados parciales posibles

El handler realiza en llamadas separadas el upsert del jugador, la inicialización de wallet, inventario y pedidos, y finalmente la creación de sesión. Un fallo intermedio puede dejar al jugador o parte de sus recursos creados aunque no se haya entregado sesión.

La futura puerta de invitación debe ejecutarse antes de crear o modificar el jugador y antes de conceder recursos. La solución debe ser una transacción/RPC de bootstrap con autorización y creación idempotente, o un diseño equivalente cuya atomicidad esté demostrada. No basta con añadir un chequeo en el Edge handler antes de las llamadas actuales, porque quedaría una carrera entre chequeo y mutaciones.

### E4 — `get-bakery-state` es un endpoint de escritura además de lectura

Aunque el método HTTP es GET, el handler llama a `refresh_bakery_state` y `refresh_customer_orders`, que pueden completar producción, acreditar inventario y reponer pedidos. Debe tratarse como operación protegida y mutante al revisar revocación, auditoría y reintentos.

### E5 — Perfil tiene una ruta directa de escritura

`update-player-profile` actualiza `players` directamente y filtra por `status='active'`. La actualización de fila se serializa por el lock implícito de PostgreSQL, pero el handler no verifica estado de invitación. Cuando exista allowlist, esta ruta debe rechazar invitaciones no activas/revocadas y respetar el orden de locks aprobado, o migrarse a una RPC controlada.

### E6 — Marketplace necesita separar autorización del comprador y del vendedor

El handler resuelve al comprador antes de invocar `marketplace_buy`. La RPC valida al vendedor leyendo `players.status`, sin lock de fila. El listado de ofertas también lee nombres de vendedores activos, pero esa consulta solo controla presentación, no autorización de compra ni validez de sesión.

La corrección de la compra debe coordinar ambos jugadores de manera determinista antes de bloquear listing/wallets; la cancelación y revocación deben compartir ese orden. No añadir el lock de vendedor después del lock de listing sin rediseñar el grafo, porque cancelación bloquea primero jugador vendedor y luego listing.

## 4. Contrato de autorización por ruta que falta

Antes de beta, todas las rutas que mutan datos deben quedar cubiertas:

- **Bootstrap:** invitación `active` comprobada y bloqueada antes de upsert/recursos/sesión. `invited` no inicia sesión ni crea recursos; `revoked` deniega.
- **Resolver:** toda sesión nueva se rechaza si la invitación no está activa; error de lectura de invitación significa denegación.
- **RPC de mutación:** revalida invitación dentro de la transacción y coordina lock con revocación.
- **Refresh de estado:** considerar `get-bakery-state` como mutación protegida.
- **Perfil:** comprobar invitación/estado en la transacción de escritura.
- **Marketplace:** validar y bloquear tanto comprador como vendedor; vendedor revocado no puede recibir crédito.
- **Logout normal:** puede seguir revocando solo el token actual como cierre voluntario.
- **Revocación administrativa:** función separada que invalida todas las sesiones, cambia estado y libera cupo atómicamente.

## 5. Pruebas nuevas que se añaden a la matriz

1. Resolver sesión correcto seguido inmediatamente de revocación y luego llamada a cada RPC: la mutación debe fallar si la revocación obtuvo primero el lock/commit.
2. Revocación total contra creación de sesión: no debe quedar sesión nueva activa después del commit de revocación.
3. Fallo entre inicialización de wallet, inventario, pedidos y sesión: verificar que el nuevo bootstrap transaccional no deje recursos parciales.
4. GET de estado contra revocación: si la revocación confirma primero, refresh no debe completar trabajos ni reponer pedidos.
5. Cambio de perfil contra revocación: no debe persistir modificación posterior a revocación confirmada.
6. Marketplace compra contra revocación del vendedor y contra cancelación: sin crédito después de revocación confirmada, sin deadlock y con inventario/listing/ledger conciliados.
7. Logout voluntario contra revocación administrativa: la operación administrativa debe invalidar todas las sesiones restantes aunque el logout individual se ejecute simultáneamente.

## 6. Referencias revisadas

- `supabase/functions/player-session/handler.js`
- `supabase/functions/_shared/player-session.js`
- `supabase/functions/get-bakery-state/handler.js`
- `supabase/functions/buy-flour/handler.js`
- `supabase/functions/enqueue-production/handler.js`
- `supabase/functions/fulfill-order/handler.js`
- `supabase/functions/marketplace/handler.js`
- `supabase/functions/logout-player/handler.js`
- `supabase/functions/update-player-profile/handler.js`

## 7. Decisión operativa

No se implementa nada en este addendum. Se mantiene bloqueada la invitación de familiares y la apertura de beta hasta completar el contrato transaccional de allowlist, locks y revocación, y ejecutar las pruebas concurrentes en un entorno local desechable.
