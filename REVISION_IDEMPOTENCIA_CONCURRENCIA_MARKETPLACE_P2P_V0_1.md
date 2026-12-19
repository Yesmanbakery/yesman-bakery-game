# Revisión técnica de idempotencia y concurrencia del marketplace P2P — v0.2

**Estado:** corrección de cancelación validada por CI en base Supabase local desechable; pendientes pruebas concurrentes específicas del marketplace, revisión final y aprobación. No aprobada para activación ni producción.  
**Rama:** `fix/telegram-resource-feedback-visual-v2`  
**Alcance:** revisión estática de migraciones de economía, inventario y marketplace, más la suite pgTAP. No se ejecutó SQL ni se conectó a Supabase remoto.

## 1. Hallazgo y corrección de idempotencia de cancelación

La versión original de `marketplace_cancel(p_seller_player_id, p_listing_id, p_idempotency_key)` validaba la longitud de la clave, pero no la persistía ni la comparaba con una operación anterior. Si la publicación ya estaba cancelada, devolvía su estado sin comprobar que la clave correspondiera a la cancelación original.

Se añadió `20261218000200_marketplace_cancel_idempotency.sql` con estos cambios:
- columna `cancel_idempotency_key` en la publicación;
- índice único parcial por vendedor y clave de cancelación;
- comprobación de que un reintento use la clave original;
- rechazo de una clave ya usada para cancelar otra publicación del mismo vendedor;
- persistencia de la clave junto con el cambio de estado;
- conservación de la devolución de inventario y del asiento contable en la misma transacción.

La función bloquea primero la fila del vendedor y después la publicación. El bloqueo del vendedor serializa las cancelaciones de esa cuenta; el índice único aporta una defensa adicional de integridad.

Las publicaciones ya canceladas antes de esta migración no tienen una clave histórica recuperable. Si alguna existiera en un entorno, el reintento con clave desconocida se rechazaría en lugar de fingir que puede verificarse. No se ha aplicado esta migración en ningún Supabase remoto.

## 2. Cobertura de pruebas

La suite `supabase/tests/database/marketplace_transactions.test.sql` se amplió de 22 a 29 comprobaciones. Añade:
- reintento de cancelación con la misma clave;
- verificación de que el inventario no se devuelve dos veces;
- verificación de un único asiento de devolución en el ledger;
- persistencia de la clave original;
- rechazo de otra clave para la misma publicación cancelada;
- rechazo de reutilizar la misma clave para otra publicación;
- verificación de que la segunda publicación permanece activa tras el rechazo.

CI completado con éxito para el commit `c04438b1cff6393a0327ca62ef7091fc28714401`: Supabase local se inició, `supabase db reset` aplicó las migraciones, `supabase test db` pasó y las 29 comprobaciones pgTAP finalizaron correctamente. También pasaron compilación frontend, validación Telegram initData y type-check de Edge Functions. Esto valida la migración y la suite en el entorno local desechable de CI; no equivale a aplicar cambios en Supabase remoto.

El workflow ejecuta además `scripts/test-concurrent-economy.sh`, que pasó sus tres escenarios concurrentes: compra de harina duplicada con la misma clave, dos solicitudes de producción compitiendo por la misma harina y doble cumplimiento de un pedido. Ninguno de esos escenarios ejercita funciones del marketplace. La suite pgTAP del marketplace tampoco crea sesiones PostgreSQL simultáneas; por tanto, aún no acredita concurrencia real entre sesiones para doble cancelación, compradores simultáneos sobre una publicación ni el límite de publicaciones.

## 3. Restricciones de inventario y ledger revisadas

- `player_inventory` tiene clave primaria `(player_id, item_code)`, cantidades no negativas y unidad restringida a `grams` o `units`.
- Las reservas de producción bloquean las filas de inventario y descuentan con condición de cantidad suficiente.
- `economy_ledger` tiene unicidad por `(player_id, idempotency_key)`.
- El ledger es append-only: un trigger rechaza UPDATE/DELETE y los permisos directos de escritura están revocados.
- La publicación reserva stock dentro de la misma transacción en la que crea la publicación y el asiento de reserva.
- La cancelación devuelve stock, cambia el estado, persiste la clave y crea el asiento de devolución dentro de una misma transacción.
- La compra bloquea la publicación y ambas billeteras en orden UUID determinista; sus cambios de billetera, inventario, estado y ledger forman una sola transacción.

Estos puntos son revisión estática del SQL, no sustituyen las pruebas de ejecución.

## 4. Trabajo pendiente antes de activar

1. CI ya completó correctamente para el SHA `c04438b1cff6393a0327ca62ef7091fc28714401`; migraciones y las 29 pruebas pgTAP pasaron en la base local desechable de CI.
2. Añadir pruebas concurrentes reales con dos sesiones PostgreSQL para doble cancelación, compra simultánea por dos compradores y límite de publicaciones.
3. Añadir pruebas de rollback inducido y conciliación de billeteras, ledger e inventario.
4. Revisar permisos efectivos y ruta de invocación desde Edge Functions.
5. Mantener el marketplace fuera de la interfaz y sin acceso de jugadores hasta que la revisión sea aprobada.

## 5. Límites

Esta corrección solo está preparada en la rama de trabajo. No se ha aplicado a Supabase remoto, no activa el marketplace, no crea comisiones, no conecta wallets, no habilita PAN ni retiros y no autoriza despliegue de producción.
