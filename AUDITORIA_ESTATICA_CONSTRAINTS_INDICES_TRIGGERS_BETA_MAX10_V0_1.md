# Auditoría estática de constraints, índices, triggers y efectos transitivos — beta privada máximo 10
**Versión:** 0.1  
**Fecha:** 24 de diciembre de 2026  
**Rama de código auditada (solo lectura):** `fix/telegram-resource-feedback-visual-v2`  
**Commit de referencia:** `42a03ef8e2af8bf67fdafe22ec04995008ff2abc`  
**Rama documental:** `docs/catalogo-recetas-ficticias-v0-1`

## 1. Alcance y límites

Se revisaron las migraciones SQL versionadas del commit indicado para inventariar constraints, índices, claves foráneas, triggers y escrituras transitivas que afectan a admisión, sesiones, inventario, producción, pedidos, wallets, ledger, marketplace y pruebas TON.

La revisión es estática. No se consultó Supabase remoto, no se inspeccionaron catálogos de una base desplegada, no se ejecutó SQL ni se probaron locks. No se modificó código, esquema, configuración ni preview.

## 2. Constraints e índices únicos observados

| Tabla | Constraint/índice | Garantía que aporta | Lo que NO garantiza |
|---|---|---|---|
| `players` | PK `id`; UNIQUE `telegram_user_id`; CHECK formato y `status in (active, blocked)` | Un jugador por identidad Telegram en la tabla actual | No existe vínculo con invitación ni control de cupo 10; el default actual es `active`. |
| `player_wallets` | PK `player_id`, FK a jugador | Una wallet por jugador | No autoriza al jugador ni hace atómico el bootstrap completo. |
| `player_inventory` | PK compuesta `(player_id,item_code)`, FK a jugador | Una fila por artículo y jugador | No serializa todas las operaciones multirrecurso ni valida invitación. |
| `production_jobs` | UNIQUE `(player_id,idempotency_key)`; índices únicos parciales para posición activa y un trabajo processing por jugador | Idempotencia de encolado y límites de cola/processing | No sustituye autorización; las restricciones parciales deben seguir conciliadas con transiciones concurrentes. |
| `customer_orders` | Índice `(player_id,status,created_at)`; FK a jugador y posteriormente FK a trabajo entregado | Consulta por jugador/estado y vínculo de entrega | No hay unicidad general que limite pedidos abiertos; la serialización actual depende del lock de jugador y de `bakery_order_state`. |
| `economy_ledger` | UNIQUE `(player_id,idempotency_key)`; índice por jugador/fecha; trigger append-only | Evita duplicar clave por jugador y bloquea UPDATE/DELETE | No valida que el actor tenga invitación activa; no sustituye transacción que coordine wallet e inventario. |
| `player_sessions` | PK `id`; UNIQUE `token_hash`; índice parcial por jugador/expiración con `revoked_at IS NULL` | Token hash único y consulta de sesiones activas | No hay límite único de cinco en constraint; el cap depende del advisory lock y de la RPC. No hay revocación total automática. |
| `player_progress` | PK `player_id`, FK a jugador | Una fila de progreso por jugador | No autoriza mutaciones ni protege invitación. |
| `player_xp_events` | UNIQUE `(player_id,source_type,source_id)` | Un evento XP por pedido y jugador | No impide otros tipos de mutación no autorizada. |
| `marketplace_listings` | UNIQUE `(seller_player_id,idempotency_key)`; CHECK de estado; índice parcial cancel key | Idempotencia de publicación/cancelación y coherencia de estado | No impide que el vendedor sea revocado concurrentemente durante una compra. |
| `marketplace_purchases` | UNIQUE `(buyer_player_id,idempotency_key)`; FK a listing y jugadores | Idempotencia de compra por comprador | No asegura lock/autoridad del vendedor. |
| `rate_limit_buckets` | PK `(scope_hash,window_start)` | Un contador por scope/ventana | No es cupo de beta ni autorización de invitación. |
| `ton_proof_challenges` | PK `payload_hash`, FK a player y session con CASCADE | Hash de reto único y consumo de un solo uso | No representa wallet conectada ni validación criptográfica de TON; no sustituye allowlist. |

## 3. Triggers y efectos transitivos

### T1 — `production_jobs_capture_legacy_flour`

- AFTER INSERT en `production_jobs`.
- Ejecuta `capture_legacy_flour_reservation`, que inserta `production_job_inputs` para harina cuando `reserved_flour_grams > 0`.
- Se ejecuta dentro de la misma transacción que crea el trabajo.
- Debe incluirse en el grafo de `enqueue_production`; la inserción del trabajo no termina sus efectos al retornar de la sentencia INSERT.
- La clave primaria `(job_id,item_code)` impide duplicar el input para el mismo trabajo/artículo.

### T2 — `customer_order_awards_xp`

- AFTER UPDATE OF status en `customer_orders`, solo cuando cambia `open → fulfilled`.
- Inserta `player_xp_events` con clave única `(player_id,source_type,source_id)`.
- Si el evento es nuevo, inserta/actualiza `player_progress`, incrementando XP.
- La función de fulfillment actual actualiza el pedido después de procesar inventario y recompensa; por tanto, la transacción incluye también el evento XP y la fila de progreso.
- El grafo de locks debe incluir `customer_orders → player_xp_events → player_progress` como efecto transitivo de la entrega. No hay una RPC de escritura de XP identificada en estas migraciones, pero cualquier función futura que toque esas tablas deberá respetar el orden.
- La unicidad de evento hace idempotente la concesión XP por pedido, pero no compensa una entrega que eluda autorización.

### T3 — `economy_ledger_no_update_delete`

- BEFORE UPDATE OR DELETE en `economy_ledger`.
- Rechaza mutaciones y exige entradas compensatorias.
- No agrega locks de negocio por sí mismo, pero cualquier intento de “limpieza” o corrección mediante UPDATE/DELETE fallará; las pruebas de rollback deben verificar inserciones completas y no intentar revertir ledger fuera de la transacción.

En el conjunto de migraciones inspeccionado, estos son los triggers de negocio explícitos identificados. Esto no certifica el catálogo de triggers remoto.

## 4. Claves foráneas y consecuencias de borrado

- Las tablas económicas principales referencian `players` con `ON DELETE RESTRICT`; la arquitectura evita borrar jugadores como mecanismo normal de revocación.
- `player_sessions` también referencia jugador con `ON DELETE RESTRICT`.
- `ton_proof_challenges` referencia jugador y sesión con `ON DELETE CASCADE`; un borrado de jugador/sesión puede eliminar retos pendientes, pero no es el mecanismo de revocación de acceso.
- Marketplace purchases/listings y producción/pedidos usan `RESTRICT`; revocar debe cambiar estados e invalidar sesiones, no borrar historial económico.
- La futura tabla de invitaciones debe definir explícitamente su FK/relación con `players` y su política de borrado. Recomendación: preservar historial y usar estados; no cascada destructiva sobre auditoría.

## 5. Implicaciones para el contrato de locks

1. Las claves únicas son última defensa de integridad, no mecanismo suficiente de serialización de autorización.
2. El límite de cinco sesiones no está codificado como constraint única; depende del advisory lock de `create_player_session`. Revocación total debe compartir exactamente el mismo advisory key y orden, o rediseñar ambos procedimientos juntos.
3. El trigger de XP agrega dos tablas más al camino de fulfillment. La entrega debe conservar el orden de locks y probar el rollback incluyendo XP/progreso.
4. El trigger de inputs agrega `production_job_inputs` al camino de encolado y debe incluirse en las pruebas de idempotencia/rollback.
5. La creación de invitaciones requiere una unicidad de identidad que coordine con `players.telegram_user_id UNIQUE`; no se debe permitir que una identidad tenga dos invitaciones activas/reservadas o dos asociaciones a jugadores.
6. Las futuras restricciones para invitaciones/cupo deberán cubrir: identidad normalizada única, relación única invitación-jugador, estados válidos, y un único punto transaccional para contar/reservar/liberar plazas.
7. No se observó un índice único que garantice directamente `invited + active <= 10`; ese invariante requiere bloqueo global y comprobación transaccional o diseño equivalente.
8. Las lecturas de estado que disparan refresh deben seguir tratándose como mutaciones protegidas.

## 6. Riesgos y cuestiones pendientes

- El default de `players.status` sigue siendo `active` en la migración inicial. No existe en las migraciones revisadas una tabla de invitaciones ni un trigger que deniegue inserción sin invitación.
- `players.telegram_user_id UNIQUE` puede reutilizarse para vincular identidad, pero no reemplaza una tabla de invitaciones con estados y auditoría.
- No existe constraint de sesiones activas por jugador; el cap actual depende de la RPC y advisory lock.
- `consume_ton_proof_challenge` verifica sesión vigente y jugador active, pero no consulta invitación. No se identificó un handler Edge de wallet/proof en el inventario revisado; si esa RPC llegara a exponerse en una ruta futura, deberá incorporar autorización vigente y no interpretarse como habilitación de TON.
- La revocación debe preservar ledger, compras, pedidos, XP e historial. No usar borrado de jugador para liberar cupo.
- Las constraints/indexes efectivas del entorno remoto no se verificaron.

## 7. Pruebas que se agregan a la matriz P0

1. Fulfillment exitoso crea exactamente un evento XP y actualiza progreso una vez; reintento no duplica XP.
2. Fallo inducido después de actualizar pedido revierte evento XP y progreso junto con inventario, wallet y ledger.
3. Enqueue con trigger de inputs registra exactamente los inputs esperados; reintento no duplica filas ni descuenta insumos dos veces.
4. Dos logins concurrentes no superan cinco sesiones; revocación total simultánea deja cero sesiones válidas al commit.
5. Identidad Telegram duplicada no puede obtener dos invitaciones ni dos jugadores.
6. Revocación conserva marketplace purchases, listings históricos, ledger, pedidos y XP; no depende de DELETE.
7. Cualquier fallo de consulta de invitación o control de cupo deniega; no puede aprovechar el default `players.status='active'`.
8. Si se expone una ruta de TON proof en el futuro, sesión e invitación activa se comprueban en el mismo contrato de autorización.

## 8. Próximo paso seguro

Actualizar el contrato consolidado con estos efectos transitivos y completar el grafo de cada RPC frente a triggers/constraints. Después, diseñar el esquema físico de invitaciones y el mecanismo administrativo sin implementar todavía. No ejecutar migraciones ni pruebas remotas; no invitar familiares.
