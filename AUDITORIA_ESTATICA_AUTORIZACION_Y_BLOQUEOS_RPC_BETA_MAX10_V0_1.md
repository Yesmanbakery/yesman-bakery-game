# AUDITORÍA ESTÁTICA DE AUTORIZACIÓN Y BLOQUEOS EN RPC SQL — BETA PRIVADA MÁXIMO 10

**Fecha:** 2026-12-23  
**Rama inspeccionada:** `fix/telegram-resource-feedback-visual-v2`  
**Commit inspeccionado:** `42a03ef8e2af8bf67fdafe22ec04995008ff2abc`  
**Alcance:** lectura de las migraciones SQL versionadas y las RPC invocadas por las Edge Functions. No se ejecutó SQL, no se consultó Supabase remoto y no se modificó código.

## 1. Conclusión ejecutiva

La mayoría de las RPC que realizan operaciones de juego ya bloquean la fila de `players` del participante con `FOR UPDATE` y comprueban `status = 'active'`. Ese patrón proporciona una base útil para serializar operaciones de un jugador con una futura revocación que bloquee la misma fila.

Sin embargo, el sistema actual solo conoce `players.status = active | blocked`; no existe en estas migraciones un estado de invitación ni una relación de allowlist. Por tanto, las comprobaciones actuales no autorizan la beta privada de diez personas.

Se detectan además excepciones importantes: `initialize_player_wallet` y `initialize_player_inventory` no adquieren el bloqueo común del jugador; `apply_coin_transaction` también delega en un helper que bloquea solo la billetera; y `marketplace_buy` bloquea al comprador pero no la fila del vendedor. Estas rutas requieren tratamiento explícito antes de que la revocación administrativa pueda garantizarse frente a operaciones concurrentes.

## 2. RPC examinadas

| RPC | Bloqueo del jugador | Comprobación actual | Resultado para futura revocación |
|---|---|---|---|
| `refresh_bakery_state` | Sí, fila de jugador `FOR UPDATE` | `players.status = active` | Buen punto común para serializar; deberá comprobar invitación activa en la misma transacción. |
| `enqueue_production` | Llama primero a refresh y vuelve a bloquear jugador `FOR UPDATE` | Estado active | Patrón favorable. La reserva de ingredientes y el coste quedan en la misma transacción SQL de la RPC. |
| `purchase_flour` | Sí, jugador `FOR UPDATE` antes de wallet/inventario | Estado active | Patrón favorable; añadir comprobación de invitación dentro de esta transacción. |
| `fulfill_customer_order` (versión final) | Sí, jugador `FOR UPDATE` antes de pedido, inventario y wallet | Estado active | Patrón favorable; añadir invitación en el mismo punto. |
| `refresh_customer_orders` | Sí, jugador `FOR UPDATE`; llama a inicialización que también bloquea jugador | Estado active | Patrón favorable; es una RPC con efectos, no una lectura. |
| `initialize_player_orders` | Sí, jugador `FOR UPDATE` | Estado active | Patrón favorable, pero debe quedar subordinado al bootstrap autorizado. |
| `marketplace_publish` | Sí, vendedor `FOR UPDATE` | Estado active | Patrón favorable; añadir invitación activa. |
| `marketplace_cancel` (versión final con idempotencia) | Sí, vendedor `FOR UPDATE` | Estado active | Patrón favorable; añadir invitación activa y conservar semántica idempotente. |
| `marketplace_buy` | Comprador `FOR UPDATE`; vendedor se consulta sin bloqueo | Comprueba active para ambos, pero el estado del vendedor puede quedar obsoleto | No garantiza serialización con revocación del vendedor. Debe bloquear ambos jugadores en orden UUID y revalidarlos. |
| `create_player_session` | Sí, bloqueo advisory por jugador y fila `players FOR UPDATE` | Estado active | Serializa creación de sesiones, pero no comprueba invitación ni cupo global de diez. |
| `initialize_player_wallet` | No bloquea fila `players` | No comprueba estado del jugador; inserta wallet y emite grant idempotente | Excepción crítica del bootstrap; debe integrarse en bootstrap transaccional autorizado. |
| `initialize_player_inventory` | Consulta jugador active sin `FOR UPDATE` | Estado active, pero lectura no serializada | Excepción crítica; puede leer estado anterior a una revocación y crear inventario después. |
| `apply_coin_transaction_internal` | Bloquea wallet `FOR UPDATE`, no fila `players` | No comprueba estado/invitación | Helper interno; cada llamador debe adquirir primero el bloqueo común del jugador. |
| `apply_coin_transaction` | No bloquea jugador; delega al helper de wallet | Rechaza `sale_revenue`, pero no valida jugador/invitación | RPC service_role que no sigue el contrato común. No aparece llamada desde las ocho Edge Functions revisadas; mantener restringida y revisar si se conserva. |
| `reserve_recipe_inputs_internal` | No bloquea jugador por sí misma | No comprueba estado/invitación | Helper interno sin EXECUTE concedido a roles externos; su caller `enqueue_production` bloquea jugador antes de llamarlo. Mantener como helper subordinado, no endpoint independiente. |
| `consume_rate_limit` | Bloqueo advisory por ámbito hash, no por jugador | No comprueba invitación | Control de frecuencia, no autorización. Debe seguir separado conceptualmente del control de acceso. |

## 3. Hallazgos específicos

### SQL-01 — El patrón de bloqueo común ya existe en varias RPC de juego
**Estado: parcialmente favorable.** `purchase_flour`, `enqueue_production`, `refresh_bakery_state`, `refresh_customer_orders`, `initialize_player_orders`, la versión final de `fulfill_customer_order`, `marketplace_publish` y `marketplace_cancel` adquieren bloqueo de la fila del jugador y comprueban estado active. Una futura revocación que bloquee la misma fila podrá serializarse con estas operaciones, siempre que la comprobación de invitación se haga dentro de la misma transacción y antes de mutar.

### SQL-02 — Inicialización de wallet no bloquea ni valida al jugador
**Severidad: alta.** `initialize_player_wallet` inserta la billetera si falta y llama a `apply_coin_transaction_internal`, que bloquea la wallet, pero no la fila de `players`. No comprueba siquiera `players.status`. La función está concedida a `service_role` y la invoca el bootstrap HTTP después del upsert. Debe dejar de ser una operación de bootstrap independiente o exigir el bloqueo y autorización del bootstrap único.

### SQL-03 — Inicialización de inventario tiene carrera con revocación
**Severidad: alta.** `initialize_player_inventory` hace una consulta `exists` de jugador active sin `FOR UPDATE`, luego crea inventario y ledger inicial. La comprobación puede quedar desactualizada si una revocación se confirma entre la lectura y la escritura. Debe bloquear la fila del jugador y comprobar invitación dentro de la transacción; preferiblemente solo debe ser invocada por el bootstrap atómico.

### SQL-04 — Helper de ledger confía en el llamador
**Severidad: alta por contrato.** `apply_coin_transaction_internal` serializa la billetera y comprueba saldo/idempotencia, pero no jugador ni invitación. Es correcto solo si todos los llamadores ya tienen el bloqueo del jugador y han autorizado la operación en esa transacción. `enqueue_production` y la versión final de `fulfill_customer_order` sí bloquean jugador antes de invocarlo. `initialize_player_wallet` y `apply_coin_transaction` no ofrecen esa garantía.

### SQL-05 — Compra P2P no bloquea la fila del vendedor
**Severidad: alta.** `marketplace_buy` bloquea al comprador y al anuncio, después lee el estado del vendedor sin `FOR UPDATE`; bloquea luego ambas billeteras en orden UUID. Una revocación del vendedor no comparte un bloqueo común con la compra. Debe adquirir ambos bloqueos de jugador en orden UUID antes del anuncio/wallets y volver a validar ambos estados e invitaciones bajo esos bloqueos.

### SQL-06 — Sesiones activas limitadas por jugador, no por beta
**Severidad: crítica para el requisito de diez.** `create_player_session` limita a cinco sesiones activas por jugador y serializa inicios de sesión de esa persona. No cuenta invitaciones ni participantes globales. No impide crear una undécima cuenta.

### SQL-07 — Estado active no equivale a invitación
**Severidad: crítica para beta privada.** La tabla `players` se define con `status` por defecto `active` y valores permitidos `active/blocked`. No se observa estado `invited`, tabla allowlist ni contador global en las migraciones inspeccionadas. La comprobación `active` actual no restringe el alta a familiares autorizados.

## 4. Contrato de bloqueo recomendado

Para implementar posteriormente y probar en un entorno local desechable:

1. Toda operación de un jugador debe bloquear su fila `players` primero y comprobar `status` más invitación activa dentro de la misma transacción.
2. El bootstrap debe bloquear un registro global de cupo y crear/activar la invitación, jugador, recursos iniciales y primera sesión en una sola transacción. Invitadas + activas nunca puede superar diez.
3. La revocación administrativa debe bloquear el mismo registro global de cupo y la fila del jugador, marcar la invitación revoked e invalidar todas sus sesiones dentro de una transacción.
4. Operaciones de un solo jugador deben usar siempre el mismo orden: jugador → recursos/órdenes/trabajos → billetera/ledger, adaptado a las dependencias reales sin introducir ciclos.
5. Operaciones entre dos jugadores deben bloquear ambas filas de `players` en orden UUID ascendente antes de bloquear anuncio y billeteras; después deben revalidar invitación/estado de ambos.
6. Los helpers internos no deben ser invocables directamente por el cliente ni usarse como sustituto de la autorización del caller. El acceso EXECUTE debe seguir limitado a `service_role` o revocado cuando sea helper privado.
7. Las operaciones GET con refresh que escriben datos deben cumplir el mismo contrato que una mutación.

## 5. Matriz mínima de pruebas que falta

- Revocación contra `purchase_flour`, `enqueue_production`, `fulfill_customer_order`, refresh de estado y refresh de pedidos: el resultado debe ser serializable; ninguna mutación puede confirmarse después de que la revocación haya ganado el bloqueo.
- Revocación del vendedor contra `marketplace_buy`: compra aborta si revocación se confirma primero; si compra obtiene ambos bloqueos primero, revocación espera y luego invalida todo.
- Revocación del comprador contra `marketplace_buy`: mismo criterio.
- Revocación contra inicialización de wallet e inventario: no se crean recursos tras revocación.
- Reintento concurrente de bootstrap: un solo jugador, un solo grant inicial, un solo inventario inicial y una sola reserva de cupo.
- Dos altas concurrentes cuando queda una sola plaza: solo una puede reservarla; nunca debe existir participante número once.
- Revocación repetida: no libera dos plazas ni deja sesiones utilizables.
- Fallo de cualquier paso del bootstrap/revocación: rollback completo.
- Ausencia/error al consultar invitación: denegación por defecto.

## 6. Permisos y límites de la evidencia

Las migraciones inspeccionadas revocan EXECUTE a `PUBLIC`, `anon`, `authenticated` y, para helpers internos, también a `service_role` cuando no deben exponerse; las RPC de juego se conceden a `service_role`. Esto reduce exposición desde clientes directos, pero no sustituye autorización dentro de las funciones privilegiadas.

No se consultaron ACL efectivas en Supabase remoto. No se ejecutaron funciones, SQL, pruebas unitarias, pruebas de integración ni concurrencia real. La conclusión describe exclusivamente el código SQL versionado en el commit indicado.

**Conclusión:** existe una base parcial de serialización por fila de jugador, pero faltan autorización por invitación, cupo global atómico, revocación total y corrección de excepciones de bloqueo. La beta privada máximo diez sigue bloqueada; no invitar familiares ni abrir el acceso todavía.
