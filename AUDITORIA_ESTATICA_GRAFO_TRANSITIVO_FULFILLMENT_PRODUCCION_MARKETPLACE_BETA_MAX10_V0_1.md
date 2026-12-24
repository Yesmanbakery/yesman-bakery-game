# Auditoría estática del grafo transitivo de locks: fulfillment, producción y marketplace — beta privada máximo 10

**Fecha:** 24 de diciembre de 2026  
**Repositorio:** `Yesmanbakery/yesman-bakery-game`  
**Rama de código inspeccionada:** `fix/telegram-resource-feedback-visual-v2`  
**Commit de referencia:** `42a03ef8e2af8bf67fdafe22ec04995008ff2abc`  
**Rama de este documento:** `docs/catalogo-recetas-ficticias-v0-1`  
**Tipo:** auditoría estática de archivos versionados; no es validación de PostgreSQL ni de Supabase remoto.

## 1. Alcance

Se revisaron las migraciones y funciones SQL relacionadas con:

- entrega de pedidos y el trigger de XP;
- producción, reserva de ingredientes y captura heredada de harina;
- publicación, cancelación y compra del marketplace;
- interacción de esas operaciones con el contrato futuro de admisión, autorización y revocación de la beta privada con máximo diez familiares.

Se revisaron especialmente:

- `20261211000600_production_pipeline.sql`;
- `20261212001200_player_progression_xp.sql`;
- `20261216000100_recipe_ingredient_reservations.sql`;
- `20261216000200_generic_recipe_input_reservation.sql`;
- `20261217000100_generic_order_fulfillment_contract.sql`;
- `20261218000100_player_marketplace_foundation.sql`;
- `20261211000400_player_sessions.sql`.

No se ejecutaron SQL, pruebas, migraciones ni consultas a una base de datos remota. Las observaciones describen el código de la rama indicada.

## 2. Fulfillment y XP: grafo transitivo

La función `fulfill_customer_order` sigue, de forma resumida, esta secuencia:

1. bloquea la fila del jugador y exige estado `active`;
2. bloquea el pedido del jugador;
3. bloquea el trabajo de producción completado;
4. descuenta el producto del inventario;
5. registra el ajuste de inventario;
6. llama a `apply_coin_transaction_internal`, que actualiza la billetera y el ledger;
7. marca el pedido como `fulfilled`;
8. el trigger `customer_order_awards_xp` inserta el evento XP único y actualiza `player_progress`.

El trigger XP se ejecuta dentro de la misma transacción que la entrega. Si falla la inserción del evento, la actualización de progreso o cualquier paso anterior, la transacción de fulfillment debe revertirse completa. La unicidad `(player_id, source_type, source_id)` evita duplicar el evento de XP por el mismo pedido; el upsert de `player_progress` serializa las actualizaciones concurrentes de esa fila.

**Resultado estático:** no se identificó en los callers revisados una ruta alternativa que bloquee `player_progress` y luego intente bloquear al jugador, por lo que no aparece un ciclo de deadlock adicional demostrado entre fulfillment y el trigger XP. Esto no sustituye una prueba concurrente. El trigger sí amplía el conjunto de locks y efectos que deben incluirse en pruebas de rollback y revocación.

**Requisito para beta:** la futura comprobación de invitación debe ocurrir dentro de la misma transacción de fulfillment, antes de mutar pedido, inventario, billetera o XP. La validación previa del Edge Function no basta.

## 3. Producción y reservas multiingrediente

La función actualizada `enqueue_production`:

1. llama a `refresh_bakery_state`, que bloquea al jugador y procesa trabajos vencidos;
2. vuelve a comprobar/bloquear la fila del jugador;
3. revisa idempotencia y receta;
4. inserta el trabajo de producción;
5. el trigger `production_jobs_capture_legacy_flour` inserta una fila heredada de harina en `production_job_inputs` cuando `reserved_flour_grams > 0`;
6. llama a `reserve_recipe_inputs_internal`;
7. el helper recorre `recipe_ingredients` en orden `item_code`, bloquea y descuenta cada fila de inventario, registra cada input y su ledger;
8. finalmente llama a `apply_coin_transaction_internal` para el costo operativo.

El helper genérico actualiza mediante `ON CONFLICT (job_id, item_code) DO UPDATE` la fila de harina que pudo haber insertado el trigger heredado. Por tanto, en el flujo esperado no se observa una segunda fila de harina: hay una fila por trabajo e ingrediente. Sin embargo, la captura heredada y la reserva genérica mantienen dos representaciones del consumo de harina: `production_jobs.reserved_flour_grams` y `recipe_ingredients`/`production_job_inputs`.

**Invariante de compatibilidad pendiente de probar:** para toda receta activa con harina, `recipe_versions.flour_grams` debe coincidir con la cantidad de `WHEAT_FLOUR` declarada en `recipe_ingredients`. Si difieren, el trigger captura primero el valor heredado y el helper lo sobrescribe con el valor genérico; el consumo real y el ledger seguirían el valor genérico, pero el campo heredado del trabajo conservaría otro valor. Esto puede romper conciliación, reportes o compatibilidad con consumidores que aún lean el campo antiguo.

El helper bloquea filas de inventario en orden alfabético por `item_code`, lo cual es una buena propiedad determinista para la reserva multiingrediente. El jugador se bloquea antes de entrar en el helper, y los callers económicos revisados también usan la fila del jugador como punto de serialización. Aun así, las pruebas locales deben verificar que ningún otro caller futuro modifique inventario sin respetar ese punto de serialización.

**Resultado estático:** el flujo de producción no demuestra por sí mismo un ciclo de deadlock nuevo entre los callers revisados, pero sí exige probar concurrencia entre enqueue, refresh, fulfillment, marketplace y revocación. El trigger heredado debe conservarse solo mientras exista compatibilidad real con consumidores del campo antiguo; no se recomienda retirarlo ni modificarlo en esta auditoría.

**Requisito para beta:** autorización de invitación dentro de la transacción que ejecuta enqueue/refresh y antes de cualquier salida de producción, consumo de ingredientes o costo operativo.

## 4. Marketplace: ciclo de bloqueo confirmado por orden actual

### 4.1 Compra actual

La función `marketplace_buy`:

1. bloquea la fila del comprador;
2. consulta idempotencia;
3. bloquea la publicación;
4. consulta el estado del vendedor **sin bloquear su fila en `players`**;
5. bloquea ambas billeteras en orden determinista de UUID;
6. registra compra, débitos/créditos, ledger, inventario y estado final de publicación.

La lectura del vendedor sin `FOR UPDATE` deja una ventana en la que una revocación del vendedor puede competir con una compra y no quedar serializada por su fila de jugador. Este riesgo ya estaba identificado y sigue vigente en el código de referencia.

### 4.2 Por qué no basta con añadir el lock del vendedor después de la publicación

La cancelación actual bloquea primero la fila del vendedor y luego la publicación. Si la compra mantiene el orden comprador → publicación y después añade vendedor, puede formarse el ciclo:

- cancelación: mantiene jugador vendedor y espera la publicación;
- compra: mantiene la publicación y espera jugador vendedor.

Por ello, no se debe insertar simplemente un `FOR UPDATE` del vendedor después del lock de la publicación.

### 4.3 Orden de adquisición requerido para el rediseño

Antes de bloquear la publicación, compra y revocación deben adquirir los locks de todas las filas de jugador implicadas en orden determinista por UUID. La propuesta para compra es:

1. bloquear jugador comprador y jugador vendedor en el mismo orden determinista;
2. comprobar que ambos siguen autorizados y activos;
3. bloquear la publicación;
4. bloquear billeteras en orden determinista;
5. procesar inventario y ledger;
6. cerrar la publicación.

Cancelación y revocación deben respetar el mismo prefijo de orden. La cancelación debe bloquear jugador vendedor antes de publicación; la revocación debe coordinar invitación, sesiones y jugador sin invertir ese orden. La secuencia final debe integrarse con el orden canónico del contrato consolidado y verificarse con dos o más sesiones PostgreSQL reales.

**Resultado estático:** el marketplace conserva un bloqueo P0. La compra no bloquea la fila del vendedor y la reparación incorrecta —bloquearlo después de la publicación— puede crear un deadlock con cancelación. No se debe implementar hasta cerrar y probar el grafo completo.

## 5. Sesiones, revocación y operaciones de juego

La migración de sesiones almacena hashes de tokens y restringe el acceso de tabla a `service_role`. La auditoría previa observó que `create_player_session` usa un advisory lock por jugador antes de bloquear la fila de jugador, y que el límite de cinco sesiones depende de ese mecanismo.

Para el nuevo control de beta, el orden debe ser único y compartido por creación de sesión y revocación: capacidad/invitación → advisory lock de sesión cuando corresponda → jugador → recursos de negocio. La revocación debe invalidar todas las sesiones activas de esa identidad dentro de la transacción que cambia el estado de la invitación a `revoked`; la plaza solo queda libre al commit completo.

El resolver Edge puede hacer una comprobación previa de sesión, pero no puede ser la autoridad final para una mutación: cada RPC que cambie estado debe volver a comprobar invitación y jugador dentro de su propia transacción. Esto aplica también a refresh de estado si produce efectos, actualización de perfil, compra de harina, producción, entrega, marketplace y cualquier inicialización.

## 6. Matriz de riesgos y pruebas necesarias

| Área | Observación estática | Prueba necesaria |
|---|---|---|
| Fulfillment + XP | Trigger agrega evento único y actualización de progreso en la misma transacción | Dos entregas concurrentes del mismo pedido; dos pedidos distintos del mismo jugador; fallo inducido en XP y rollback completo |
| Producción + inputs | Locks de inventario ordenados por `item_code`; trigger heredado y helper genérico comparten fila de harina | Dos enqueue concurrentes; recetas con varios ingredientes en orden inverso de solicitud; fallo a mitad de reserva; reconciliar harina heredada/genérica |
| Marketplace buy/cancel | Compra no bloquea jugador vendedor; lock tardío podría invertir orden con cancelación | Compra contra cancelación; compra contra revocación del vendedor; dos compras sobre una publicación; verificar ausencia de deadlock y de crédito posterior a revocación |
| Sesiones | Advisory lock de creación precede al lock de jugador | Creación de sesión contra revocación; varias creaciones simultáneas; verificar cap y que no se emita sesión tras revocación |
| Revocación + mutaciones | No existe aún allowlist que se compruebe en cada transacción | Revocación simultánea contra cada RPC mutadora; tras commit no debe quedar mutación aceptada ni sesión válida |

Todas estas pruebas deben ejecutarse en una base PostgreSQL local desechable con al menos dos conexiones independientes y datos sintéticos. Las pruebas unitarias de handlers con mocks no demuestran estos comportamientos.

## 7. Conclusión y bloqueos

1. **P0 — marketplace:** falta lock del vendedor y un orden global de locks compatible con compra, cancelación y revocación.
2. **P0 — beta:** no hay allowlist, cupo 10 ni revocación total implementados; cada mutación debe comprobar autorización dentro de su transacción.
3. **P1 — producción:** debe imponerse y probarse la igualdad entre harina heredada y harina declarada en ingredientes mientras coexistan ambos modelos.
4. **P1 — pruebas:** falta ejecutar pruebas reales de concurrencia y rollback en PostgreSQL local desechable.
5. **Fulfillment/XP:** el trigger es transaccional e idempotente por pedido según el código, pero sus locks y rollback deben formar parte de la suite de aceptación.

**No se modificó código, SQL, pruebas, UI, base de datos, rama preview, configuración del bot ni partida. No se consultó Supabase remoto, no se ejecutaron pruebas ni migraciones, no hubo merge ni despliegue. No se tocó PAN, wallets ni servicios on-chain. La beta familiar sigue cerrada.**

## 8. Próximo paso seguro

Continuar la auditoría documental del esquema físico de invitaciones y su compatibilidad con constraints, índices, RLS/GRANT y el orden de locks ya identificado. No implementar hasta cerrar autenticación administrativa y obtener autorización específica para una fase local aislada.
