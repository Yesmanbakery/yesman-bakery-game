# Auditoría estática de locks del ciclo principal sin marketplace — beta máximo 10

**Proyecto:** Bakery Dulce Linaje M&R  
**Fecha:** 24 de diciembre de 2026  
**Rama de código inspeccionada:** `fix/telegram-resource-feedback-visual-v2`  
**Commit de referencia:** `42a03ef8e2af8bf67fdafe22ec04995008ff2abc`  
**Rama documental:** `docs/catalogo-recetas-ficticias-v0-1`  
**Estado:** lectura estática de código versionado; no se ejecutaron pruebas ni SQL.

## 1. Alcance

Esta auditoría revisa solo el ciclo principal que se pretende conservar en la beta familiar:
- autenticación/bootstrap Telegram;
- lectura/refresh de estado;
- compra de harina/recursos al sistema;
- producción y reserva de ingredientes;
- pedidos, entrega y recompensas;
- actualización del perfil;
- wallet, inventario, ledger y sesiones.

El marketplace P2P queda expresamente fuera de la beta y de este grafo de locks. Sus archivos/migraciones históricos no se borran en esta etapa.

## 2. Archivos inspeccionados

Migraciones:
- `20261211000300_atomic_orders_and_ledger.sql`
- `20261211000500_starter_inventory.sql`
- `20261211000600_production_pipeline.sql`
- `20261211000700_customer_order_board.sql`
- `20261211000800_flour_purchase.sql`
- `20261211001000_active_session_cap.sql`
- `20261216000200_generic_recipe_input_reservation.sql`
- `20261217000100_generic_order_fulfillment_contract.sql`

Edge Functions:
- `player-session/handler.js`
- `get-bakery-state/handler.js`
- `buy-flour/handler.js`
- `enqueue-production/handler.js`
- `fulfill-order/handler.js`
- `update-player-profile/handler.js`

No se inspeccionó el estado efectivo de PostgreSQL remoto.

## 3. Grafo observado por operación

| Operación | Orden de bloqueo/efectos observado | Hallazgo para beta privada |
|---|---|---|
| `refresh_bakery_state` | bloquea `players FOR UPDATE`; después bloquea/actualiza trabajos de producción | Debe bloquear y validar invitación antes de bloquear jugador. Es mutación aunque se invoque desde GET. |
| `enqueue_production` | primero llama a `refresh_bakery_state`; después bloquea jugador; luego trabajo/idempotencia, reserva inventario y finalmente wallet/ledger | Añadir autorización de invitación antes del primer refresh; no basta comprobar después del refresh. |
| `purchase_flour` | jugador → wallet → inventario de harina → ledger | Patrón serializado por jugador. Debe bloquear invitación antes de jugador. |
| `refresh_customer_orders` | jugador → inicialización de pedidos → estado de pedidos → conteo/creación de pedidos | Debe bloquear invitación antes del jugador; incluir toda escritura de pedidos dentro de esa transacción. |
| `initialize_player_orders` | jugador → creación idempotente de pedidos iniciales | Debe ser helper subordinado al bootstrap/refresh autorizado, no endpoint administrativo/jugador independiente. |
| `fulfill_customer_order` | jugador → pedido → trabajo de producción → inventario terminado → ledger de ajuste/recompensa → wallet; actualización de pedido dispara trigger de XP/progreso | Debe bloquear invitación antes de jugador. El trigger XP forma parte del efecto transaccional y de la revisión de locks. |
| `reserve_recipe_inputs_internal` | bloquea filas de inventario por ingrediente, según recorrido ordenado; no valida jugador/invitación | Helper interno: solo puede ejecutarse después de que el caller haya bloqueado invitación y jugador. No exponer EXECUTE. |
| `apply_coin_transaction_internal` | bloquea wallet, valida saldo e idempotencia y escribe ledger; no valida jugador/invitación | Helper interno: caller debe haber bloqueado invitación y jugador. No es frontera de autorización. |
| `initialize_player_wallet` | inicializa wallet y grant llamando helper de ledger; no bloquea ni valida jugador | Excepción crítica: debe integrarse solo dentro del bootstrap atómico después de autorización y lock del jugador. |
| `initialize_player_inventory` | consulta jugador active sin `FOR UPDATE`, luego inserta inventario/grant | Excepción crítica: carrera con revocación; reemplazar como paso interno del bootstrap atómico. |
| `create_player_session` | advisory lock de sesiones por jugador → fila `players FOR UPDATE` → revoca sesiones expiradas/excedentes → inserta nueva sesión | Para beta debe tomar invitación antes del advisory lock y jugador. Revocación total debe usar el mismo orden. |
| `update-player-profile` | resolver de sesión → UPDATE directo REST sobre `players` filtrando `status=active`; no comparte transacción de autorización | Debe reemplazarse por RPC que bloquee invitación y jugador y actualice perfil en la misma transacción. |
| `get-bakery-state` | resolver → RPC de refresh de producción → RPC de refresh de pedidos → lecturas | GET tiene efectos laterales; cada RPC de refresh debe validar invitación transaccionalmente. |
| `player-session` | valida initData → upsert de `players` → RPC wallet → RPC inventario → RPC pedidos → lectura wallet → RPC sesión | Bootstrap fragmentado y crea/modifica jugador antes de consultar invitación; debe sustituirse por una sola RPC autorizada. |

## 4. Hallazgos críticos y altos

### P0-LOCK-01 — No existe una puerta de invitación antes del primer lock de jugador

Las RPC actuales comprueban principalmente `players.status = 'active'`. La tabla de invitaciones aún no existe en el esquema inspeccionado. Al incorporar allowlist, el orden correcto es invitación → jugador, no jugador → invitación.

Esto afecta especialmente a `refresh_bakery_state`, que se ejecuta al comienzo de `enqueue_production` y desde el GET de estado. La futura comprobación de invitación debe ocurrir antes de que refresh bloquee y modifique trabajos.

### P0-LOCK-02 — Bootstrap fragmentado deja efectos parciales y no valida admisión

El handler valida Telegram initData, hace upsert de jugador y después llama por separado a inicialización de wallet, inventario, pedidos y sesión. No consulta invitación. Si una llamada intermedia falla, las operaciones anteriores ya pudieron confirmar.

Requisito: una RPC transaccional única, con invitación activa bloqueada antes de upsert/vinculación, jugador, recursos iniciales y sesión.

### P0-LOCK-03 — Wallet e inventario inicial no comparten lock de jugador

`initialize_player_wallet` bloquea wallet mediante helper, pero no fila de jugador ni invitación. `initialize_player_inventory` lee jugador active sin `FOR UPDATE`. Si se dejan invocables como operaciones separadas, pueden competir con revocación o bootstrap.

Requisito: no permitir invocación independiente; integrarlas como helpers internos del bootstrap autorizado, después de bloquear invitación y jugador. Revocar EXECUTE de `service_role` si no hay caller legítimo independiente.

### P0-LOCK-04 — Helper genérico de ledger no es una frontera autorizadora

`apply_coin_transaction_internal` bloquea wallet, pero confía en que el caller ya autorizó y bloqueó al jugador. `apply_coin_transaction` está concedida a `service_role` y no adquiere el lock del jugador ni valida invitación. La revisión anterior no identificó caller desde las ocho Edge Functions, pero el privilegio existe en la base versionada.

Requisito: confirmar todos sus callers; eliminar o restringir la RPC genérica no necesaria y mantener el helper solo para callers que hayan adquirido los locks de autorización.

### P0-LOCK-05 — Perfil usa UPDATE directo fuera de transacción de autorización

`update-player-profile` resuelve sesión y luego actualiza `players` vía REST con filtro de estado active. La revocación podría serializarse entre ambas operaciones. Requisito: RPC que compruebe invitación y jugador bajo locks compartidos.

### P0-LOCK-06 — Refresh por GET es mutación

`get-bakery-state` llama refresh de producción y pedidos. No debe tratarse como lectura pura ni depender solo del resolver. Cada refresh debe validar invitación dentro de la misma transacción.

### P1-LOCK-07 — Orden de wallet/inventario no es uniforme entre RPC

`purchase_flour` bloquea jugador → wallet → inventario. `enqueue_production` bloquea jugador → trabajo → inventario → wallet/ledger. No se debe imponer una regla global simplista “inventario siempre antes que wallet”. En el diseño actual, el lock común de la fila de jugador serializa operaciones de una misma persona antes de llegar a esos recursos. Esta seguridad depende de que **ningún helper económico/inventario pueda mutar por una ruta que omita el lock del jugador**.

Para operaciones multi-jugador futuras, definir orden determinista por UUID antes de adquirir wallets u otros recursos; no se necesita para el alcance actual sin marketplace.

### P1-LOCK-08 — Efectos de triggers forman parte del grafo

- La inserción de producción puede capturar inputs heredados de harina en `production_job_inputs`.
- El fulfillment de pedidos genera eventos de XP y actualiza progreso.
- Los triggers y constraints únicos deben incluirse en la prueba transaccional, aunque no aparezcan como llamadas explícitas del handler.

## 5. Orden de autorización y locks corregido para el alcance beta

Orden recomendado:
1. `beta_capacity` solo al crear/re-invitar/revocar plaza.
2. fila `beta_invitations`.
3. advisory lock de sesiones, solo en bootstrap/creación/revocación de sesiones.
4. fila `players`.
5. recursos de negocio propios del flujo (trabajo, pedido, estado de panadería).
6. inventario y wallet en el orden específico de cada RPC; no fijar un orden común entre ambos mientras todas las operaciones de un jugador bloqueen primero su fila.
7. ledger, eventos XP y demás efectos derivados.

Reglas esenciales:
- Todo helper que pueda mutar debe ejecutarse solo después de autorización y lock del jugador.
- La revocación total usa invitación → advisory sesión → jugador → sesiones.
- Bootstrap usa invitación → advisory sesión → jugador → recursos iniciales → sesión.
- Operaciones ordinarias usan invitación → jugador → recursos.
- No adquirir invitación después de jugador.
- La operación debe conservar locks hasta commit.
- Los helpers no se exponen a roles que puedan omitir el wrapper.
- La revocación no libera plaza si falla invalidar una sesión o escribir auditoría.
- Marketplace P2P no forma parte de este orden ni de la beta.

## 6. Cambios de diseño requeridos antes de implementar

1. Crear RPC de autorización común o patrón interno que bloquee invitación y valide `active` antes del jugador.
2. Reescribir bootstrap como una única RPC; mover inicializaciones wallet/inventario/pedidos a helpers internos.
3. Reordenar `refresh_bakery_state` y `refresh_customer_orders` para validar invitación antes de jugador.
4. Asegurar que `enqueue_production` no pueda ejecutar refresh antes de la autorización.
5. Cambiar actualización de perfil a RPC transaccional.
6. Restringir o eliminar `apply_coin_transaction` genérica si no tiene caller legítimo.
7. Revisar grants efectivos y propiedad de funciones privilegiadas.
8. Incluir triggers XP/inputs y todas las constraints únicas en el grafo final.
9. Crear pruebas PostgreSQL locales con dos sesiones para revocación contra bootstrap, refresh, compra de harina, producción, fulfillment y perfil.
10. Probar rollback si falla cualquier inicialización, ledger, trigger o invalidación de sesión.

## 7. Estado de pruebas y límites

La auditoría fue estática sobre el commit indicado. No se ejecutó PostgreSQL, pgTAP, Node tests, scripts concurrentes ni migraciones. No se inspeccionó Supabase remoto. No se cambió código, SQL, UI, rama preview, bot ni deployment.

**Conclusión:** al aplazar el marketplace, el alcance P0 se simplifica, pero permanecen bloqueos importantes del ciclo principal: bootstrap atómico, autorización de invitación antes de cualquier mutación, helpers de wallet/inventario, refresh GET y perfil. La beta no debe abrirse hasta corregirlos y probarlos.
