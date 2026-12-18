# Revisión técnica de idempotencia y concurrencia del marketplace P2P — v0.1

**Estado:** revisión estática; no aprobada para activación ni producción.  
**Rama:** `fix/telegram-resource-feedback-visual-v2`  
**Alcance:** lectura de la migración `20261218000100_player_marketplace_foundation.sql` y de `supabase/tests/database/marketplace_transactions.test.sql`. No se ejecutó SQL, no se conectó a Supabase remoto y no se consultaron datos reales.

## 1. Hallazgo principal: idempotencia de cancelación incompleta

La función `marketplace_cancel(p_seller_player_id, p_listing_id, p_idempotency_key)` valida que la clave tenga longitud válida, pero no la persiste ni la compara con una operación anterior. Si la publicación ya está cancelada, devuelve su estado actual sin verificar que la clave corresponda a la cancelación original.

La protección contra doble devolución depende del estado `cancelled` y del bloqueo de la fila de publicación. Esto reduce el riesgo de duplicar inventario en reintentos secuenciales, pero no cumple un contrato uniforme de idempotencia y no detecta la reutilización de una clave con parámetros distintos.

**Recomendación:** antes de ampliar el marketplace, definir un registro persistente de operaciones de cancelación o un identificador único de cancelación ligado al vendedor y publicación. Una repetición con la misma clave y los mismos parámetros debe devolver el resultado original; la misma clave con parámetros distintos debe rechazarse. Las cancelaciones concurrentes deben producir una sola devolución y un solo asiento de ledger.

## 2. Cobertura de pruebas observada

La prueba pgTAP declara un plan de 22 y cubre publicación, reserva de inventario, artículo no comerciable, límite de cinco publicaciones, compra, débito/crédito, transferencia de inventario, reintento de compra, fondos insuficientes y cancelación con devolución.

No se observan en ese archivo pruebas específicas para:
- reintento de cancelación con la misma clave;
- reutilización de la clave de cancelación con otra publicación;
- dos cancelaciones concurrentes de la misma publicación;
- dos compradores concurrentes intentando comprar la misma publicación;
- publicación concurrente que intente superar el límite de cinco;
- fallos inyectados entre débito, crédito, transferencia y ledger para demostrar rollback;
- colisiones/reutilización de claves de publicación y compra con parámetros diferentes;
- integridad de conciliación entre billeteras, ledger e inventario tras concurrencia.

La ausencia en este archivo no demuestra que no existan pruebas en otros lugares; indica que esta suite no las acredita.

## 3. Aspectos positivos observados en el SQL

- Publicar bloquea la fila del jugador vendedor antes de contar publicaciones activas, serializando las publicaciones de ese vendedor.
- Comprar bloquea la publicación y bloquea las dos billeteras en orden UUID determinista.
- La compra y sus cambios de billetera, inventario, estado de publicación y ledger se ejecutan en una misma función transaccional.
- Las claves únicas de publicación y compra ofrecen protección persistente para esos dos flujos.
- La allowlist inicial habilita solo `BREAD_HOUSE`.
- Las funciones son `SECURITY DEFINER`, usan `search_path = ''` y limitan ejecución a `service_role`.

Estos aspectos son señales favorables de diseño, no sustituyen la ejecución de pruebas ni la revisión integral de privilegios y llamadas.

## 4. Condiciones antes de activar

1. Completar contrato persistente de idempotencia para cancelación.
2. Añadir pruebas concurrentes con dos sesiones PostgreSQL reales en base local desechable.
3. Añadir pruebas de rollback y conciliación de billeteras, ledger e inventario.
4. Revisar permisos efectivos de tablas y funciones, incluyendo políticas RLS y ruta de invocación desde Edge Functions.
5. Ejecutar migración y suite completa solo en Supabase local desechable; conservar evidencia de CI ligada al SHA exacto.
6. Mantener el marketplace fuera de la interfaz y sin acceso de jugadores hasta que la revisión sea aprobada.

## 5. Límites

Este documento no modifica código, migraciones, pruebas, datos ni configuración. No activa el marketplace, no crea comisiones, no conecta wallets, no habilita PAN ni retiros y no autoriza despliegue remoto.
