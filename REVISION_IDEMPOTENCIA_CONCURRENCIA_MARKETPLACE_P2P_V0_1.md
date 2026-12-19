# Revisión técnica de idempotencia y concurrencia del marketplace P2P — v0.2

**Estado:** corrección de cancelación y tres escenarios concurrentes específicos del marketplace validados por CI en base Supabase local desechable; pendientes rollback inducido, conciliación, revisión de permisos e invocación y aprobación. No aprobada para activación ni producción.  
**Rama:** `fix/telegram-resource-feedback-visual-v2`  
**Alcance:** revisión estática de migraciones y pruebas automatizadas en una base Supabase local desechable de CI. No se conectó ni se ejecutó SQL contra Supabase remoto.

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

Después se amplió `scripts/test-concurrent-economy.sh` con tres escenarios específicos del marketplace, ejecutados mediante procesos `psql` separados (sesiones PostgreSQL independientes). El CI del commit `7c7d38de2df9fa84ecbb35301fcc38ea4258b52f`, ejecución #385, terminó en `success`:
- Dos cancelaciones simultáneas de una publicación con la misma clave: ambas solicitudes terminan correctamente y solo se devuelve el inventario una vez, con un único asiento de ledger.
- Dos compradores simultáneos sobre la misma publicación: exactamente uno compra; se verifica una sola compra, estado `sold`, saldos y asientos de ledger.
- Dos publicaciones simultáneas cuando el vendedor ya tiene cuatro activas: exactamente una ocupa el quinto cupo; se verifica que no se supera el límite y que solo se reserva el inventario correspondiente.

Los tres escenarios anteriores, junto con los tres escenarios concurrentes de economía ya existentes (compra de harina duplicada, producción compitiendo por harina y doble cumplimiento de pedido), pasaron en el entorno local desechable de CI. No se ha conectado ni modificado Supabase remoto.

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

1. CI completado correctamente para el SHA `7c7d38de2df9fa84ecbb35301fcc38ea4258b52f`: migraciones, 29 pruebas pgTAP, tres escenarios concurrentes generales y tres escenarios concurrentes específicos del marketplace pasaron en la base local desechable de CI.
2. Añadir pruebas de rollback inducido y conciliación de billeteras, ledger e inventario.
3. Revisar permisos efectivos y ruta de invocación desde Edge Functions.
4. Mantener el marketplace fuera de la interfaz y sin acceso de jugadores hasta que la revisión sea aprobada.

## 5. Límites

Esta corrección solo está preparada en la rama de trabajo. No se ha aplicado a Supabase remoto, no activa el marketplace, no crea comisiones, no conecta wallets, no habilita PAN ni retiros y no autoriza despliegue de producción.
