# Auditoría estática de helpers privilegiados y EXECUTE — beta máximo 10

**Proyecto:** Bakery Dulce Linaje M&R  
**Fecha:** 24 de diciembre de 2026  
**Rama de código inspeccionada:** `fix/telegram-resource-feedback-visual-v2`  
**Commit de referencia:** `42a03ef8e2af8bf67fdafe22ec04995008ff2abc`  
**Rama documental:** `docs/catalogo-recetas-ficticias-v0-1`  
**Estado:** lectura estática de migraciones y Edge Functions; no se ejecutó SQL ni se consultó Supabase remoto.

## 1. Alcance

Se inspeccionaron las definiciones/grants de:
- `initialize_player_wallet`;
- `initialize_player_inventory`;
- `initialize_player_orders`;
- `apply_coin_transaction` y `apply_coin_transaction_internal`;
- `create_player_session`;
- `refresh_bakery_state`, `refresh_customer_orders`, `enqueue_production` y `fulfill_customer_order`;
- handlers de player-session, get-bakery-state, update-player-profile y logout-player;
- resolver compartido de sesiones.

## 2. Hallazgos

### H-01 — `initialize_player_wallet` es una frontera privilegiada sin lock de jugador

La función crea wallet si falta y emite el grant inicial mediante `apply_coin_transaction_internal`, pero no bloquea la fila `players` ni verifica invitación. Su EXECUTE se concede a `service_role`. El handler `player-session` la invoca después del upsert del jugador y como llamada separada.

**Riesgo:** puede ejecutarse fuera del bootstrap atómico y no está subordinada a una validación transaccional de invitación/jugador.

### H-02 — `initialize_player_inventory` valida estado, pero no serializa sobre jugador

La función comprueba que el jugador exista con `status = 'active'`, inserta harina inicial idempotentemente y registra ledger; no toma `FOR UPDATE` sobre `players`. EXECUTE se concede a `service_role`. El handler de sesión la invoca como RPC separada.

**Riesgo:** comprobar status sin lock común no cierra carreras con revocación/allowlist; debe convertirse en helper interno del bootstrap atómico.

### H-03 — `initialize_player_orders` sí bloquea jugador

La función toma `players ... FOR UPDATE` y es idempotente para el estado inicial de pedidos. EXECUTE se concede a `service_role`. El handler de sesión la llama después de wallet e inventario, en una transacción HTTP/RPC distinta.

**Riesgo:** el lock local de esta función no vuelve atómico el conjunto wallet + inventario + pedidos + sesión.

### H-04 — `apply_coin_transaction` genérica puede ser invocada por service_role sin lock de jugador

La función wrapper `SECURITY DEFINER` rechaza `sale_revenue`, pero delega otros tipos de operación a `apply_coin_transaction_internal`. EXECUTE se concede a `service_role`. La función interna bloquea la fila wallet y protege ledger/idempotencia, pero no bloquea `players` ni consulta invitación. La función interna tiene EXECUTE revocado de roles cliente y service_role.

**Riesgo:** cualquier caller privilegiado que use el wrapper puede mutar saldo/ledger fuera de la serialización común del jugador. No se debe considerar una frontera de autorización. Antes de implementar allowlist se debe inventariar cada caller real y decidir si el wrapper se elimina, se restringe a un caso justificado o se sustituye por operaciones internas subordinadas al lock del jugador.

**Límite de evidencia:** esta revisión confirma la definición y los grants en migraciones. No afirma que la función tenga o no tenga callers externos al código inspeccionado; esa búsqueda exhaustiva y el inventario de dependencias deben cerrarse antes de cambiar permisos.

### H-05 — `create_player_session` toma advisory lock antes de la fila player

La función adquiere `pg_advisory_xact_lock(hashtextextended(player_id,...))`, después bloquea `players` con `FOR UPDATE`, limpia sesiones expiradas, conserva un máximo de cinco y crea la sesión. EXECUTE se concede a `service_role`.

**Riesgo/condición:** el diseño de invitaciones debe bloquear `beta_invitations` antes de entrar a esta función. Bootstrap y revocación deben compartir orden invitación → advisory sesión → jugador. No se debe añadir una llamada previa a jugador y después intentar tomar el advisory lock.

### H-06 — Refresh y producción

`enqueue_production` llama `refresh_bakery_state` antes de su propio `FOR UPDATE` explícito sobre jugador. Ambos son SECURITY DEFINER y EXECUTE se concede a `service_role`. `refresh_customer_orders` bloquea jugador y luego estado de pedidos; `fulfill_customer_order` integra pedido, trabajo, inventario, ledger y triggers de XP.

**Riesgo:** la validación de invitación debe preceder cualquier lock/mutación dentro de la transacción de refresh; no basta con validar en el handler HTTP antes de la llamada. La ruta de producción no debe ejecutar refresh antes de validar invitación.

### H-07 — Sesión, perfil y logout

- `player-session` valida initData Telegram, hace upsert del jugador, comprueba `players.status`, inicializa wallet, inventario y pedidos mediante RPC separadas y finalmente crea sesión. No existe una única transacción de bootstrap ni comprobación de invitación.
- `resolvePlayerSession` valida hash, expiración, revocación y `players.status = active`; no consulta invitación.
- `update-player-profile` resuelve sesión y luego ejecuta UPDATE directo a `players` por REST, fuera de una RPC transaccional que valide invitación.
- `logout-player` revoca únicamente el token presentado; no implementa revocación total por jugador.

## 3. Matriz de EXECUTE observada en migraciones

| Función | EXECUTE observado | Observación |
|---|---|---|
| `initialize_player_wallet(uuid)` | `service_role` | No bloquea player; llama helper interno |
| `initialize_player_inventory(uuid)` | `service_role` | Comprueba active, no bloquea player |
| `initialize_player_orders(uuid)` | `service_role` | Bloquea player |
| `apply_coin_transaction(...)` | `service_role` | Wrapper genérico; no bloquea player |
| `apply_coin_transaction_internal(...)` | Revocado a roles cliente y `service_role` | Bloquea wallet, no player |
| `create_player_session(...)` | `service_role` | Advisory lock y luego player |
| `refresh_bakery_state(uuid)` | `service_role` | Mutación/refresh |
| `refresh_customer_orders(uuid)` | `service_role` | Mutación/refresh |
| `enqueue_production(...)` | `service_role` | Llama refresh antes de su lock explícito |
| `fulfill_customer_order(...)` | `service_role` | Incluye triggers de XP/ledger |

Esta matriz refleja GRANT declarados en las migraciones de referencia, no una lectura de privilegios efectivos del proyecto remoto. Los privilegios efectivos solo se pueden confirmar en PostgreSQL local aislado o en un entorno expresamente autorizado.

## 4. Cambios de diseño exigidos antes de implementar

1. Bootstrap único: validar initData → bloquear invitación activa → advisory sesión → bloquear jugador → inicializar wallet/inventario/pedidos mediante helpers no ejecutables directamente por cliente → crear sesión → commit.
2. Retirar EXECUTE independiente de helpers de inicialización cuando se conviertan en helpers internos; conceder únicamente la RPC de bootstrap a la frontera server-side necesaria.
3. Revisar todos los callers de `apply_coin_transaction`; si no existe uso legítimo, revocar/eliminar en migración aditiva. Si existe, reemplazar por RPC específica que bloquee jugador y valide invitación dentro de la misma transacción.
4. Asegurar que `apply_coin_transaction_internal` solo sea llamado desde funciones controladas que ya tomaron lock de jugador y autorización; no conceder EXECUTE directo.
5. Integrar invitación en refresh/producción/pedidos/fulfillment/perfil dentro de la misma transacción, respetando el orden real de locks.
6. Cambiar perfil a RPC transaccional.
7. Implementar revocación total que invalide todas las sesiones antes de liberar plaza, bajo orden invitación → advisory → jugador.
8. Auditar privilegios efectivos, propietarios, `SECURITY DEFINER`, `search_path` y grants después de la futura migración, no solo los archivos fuente.

## 5. Pruebas P0 relacionadas

- Intentar llamar cada helper con `anon`, `authenticated` y `service_role` según matriz de permisos esperada.
- Verificar que ningún helper de wallet/inventario pueda mutar recursos si la invitación está `invited` o `revoked`.
- Correr dos sesiones concurrentes para bootstrap contra revocación.
- Correr compra de harina, producción, fulfillment, refresh y perfil contra revocación.
- Verificar que helper de ledger no pueda acreditar/debitar sin lock y autorización de jugador.
- Verificar rollback completo si falla wallet, inventario, pedidos, sesión, ledger, trigger o evento de auditoría.
- Confirmar que logout voluntario revoca solo token actual y que revocación administrativa invalida todas las sesiones.

## 6. Estado operativo

Solo lectura y documentación. No se modificó código, SQL, migraciones, UI, Edge Functions, rama preview, Supabase remoto, bot, PAN, wallets ni deployment. No se ejecutaron pruebas, no se crearon administradores ni invitaciones y no hubo merge.

**Conclusión:** los helpers privilegiados son un punto de control central para la futura allowlist. La beta no debe abrirse hasta que bootstrap, permisos y revocación queden transaccionalmente cerrados y las pruebas locales demuestren denegación y rollback.

## Addendum de precisión — inventario de callers
La búsqueda posterior de callers en el árbol versionado del commit de referencia no encontró invocaciones JS/TS a `apply_coin_transaction` (wrapper). Por tanto, el wrapper tiene EXECUTE declarado para `service_role`, pero no tiene caller conocido en el código versionado inspeccionado. No debe describirse como una ruta actualmente utilizada ni como exposición directa a `authenticated`; el riesgo es superficie privilegiada disponible para procesos backend con service_role. Se recomienda eliminar/revocar de forma aditiva si el inventario posterior confirma que no hay consumidor externo legítimo.

Se localizaron callers transitivos SQL de `apply_coin_transaction_internal` desde inicialización de wallet, producción, compra de harina y fulfillment. No se encontró caller versionado de `consume_ton_proof_challenge`.

Ver: `ADDENDUM_INVENTARIO_CALLERS_HELPERS_PRIVILEGIADOS_BETA_MAX10_V0_1.md`. El inventario cubre los archivos versionados inspeccionados, no procesos externos ni privilegios efectivos desplegados.
