# Revisión técnica de idempotencia, concurrencia y permisos del marketplace P2P — v0.3

**Estado:** migraciones, 43 comprobaciones pgTAP, rollback inducido y seis escenarios concurrentes aprobados por CI en Supabase local desechable. Revisión estática de permisos e invocación completada. Las seis comprobaciones semánticas nuevas para los predicados marketplace de las secciones 9–11 también pasaron. El diagnóstico SQL completo sigue ejecutándose después del rollback de fixtures y devuelve cero filas; por tanto, su salida integral con fixtures persistentes aún no está validada. No aprobado para activación remota ni producción.
**Rama:** `fix/telegram-resource-feedback-visual-v2`
**Commit validado:** `1f381b43bdfa89b00fa8e15726849e1b662e7cd6`
**CI:** [ejecución 50432465140](https://github.com/Yesmanbakery/yesman-bakery-game/actions/runs/50432465140)
**Alcance:** pruebas automatizadas en una base Supabase local desechable de CI y revisión estática del código. No se conectó ni se ejecutó SQL contra Supabase remoto.

## 1. Hallazgo y corrección de idempotencia de cancelación

La primera versión de `marketplace_cancel(p_seller_player_id, p_listing_id, p_idempotency_key)` validaba la longitud de la clave, pero no la persistía ni la comparaba con una operación anterior. Si la publicación ya estaba cancelada, devolvía su estado sin comprobar que la clave correspondiera a la cancelación original.

La migración `20261218000200_marketplace_cancel_idempotency.sql`:
- añade `cancel_idempotency_key` a la publicación;
- crea un índice único parcial por vendedor y clave;
- exige que los reintentos usen la clave original;
- rechaza reutilizar una clave para cancelar otra publicación del mismo vendedor;
- persiste la clave junto con el cambio de estado;
- mantiene la devolución de inventario y el asiento del ledger en la misma transacción.

Las publicaciones canceladas antes de esta migración no tienen una clave histórica recuperable. Un reintento con clave desconocida se rechaza en lugar de fingir que puede verificarse.

## 2. Pruebas automatizadas aprobadas

La suite `supabase/tests/database/marketplace_transactions.test.sql` declara 43 comprobaciones pgTAP. Incluye:
- publicación, reserva de inventario, allowlist de artículos y límite de cinco publicaciones;
- compra, débito/crédito, transferencia de inventario, reintento y fondos insuficientes;
- cancelación, devolución única de inventario, persistencia y validación de clave;
- fallo forzado al insertar el ledger durante una compra, verificando rollback de billeteras, compra, publicación e inventario.

El CI del commit anterior ejecutó la suite completa y reportó `All tests successful`. En el conjunto de base de datos pasaron **359 comprobaciones en 15 archivos**.

También pasaron seis escenarios concurrentes mediante procesos PostgreSQL independientes:
1. compra de harina duplicada con la misma clave;
2. producción concurrente compitiendo por harina;
3. doble cumplimiento de pedido;
4. doble cancelación concurrente con la misma clave;
5. dos compradores compitiendo por una publicación;
6. dos vendedores/publicaciones concurrentes compitiendo por el quinto cupo de un vendedor.

El resultado de CI fue `success`. Las migraciones se aplicaron únicamente al Supabase local desechable del workflow.

## 3. Revisión estática de permisos e invocación

- Las tres tablas del marketplace tienen RLS habilitado.
- Los privilegios directos de las tablas se revocan a `public`, `anon`, `authenticated` y `service_role`; `service_role` recibe solo `SELECT` para las lecturas que necesita el handler.
- Las funciones `marketplace_publish`, `marketplace_cancel` y `marketplace_buy` son `SECURITY DEFINER`, fijan `search_path = ''`, revocan ejecución a los roles públicos/cliente y conceden `EXECUTE` únicamente a `service_role`.
- `supabase/config.toml` define `verify_jwt = false` para la función Edge `marketplace`, porque usa el token opaco propio del juego; el handler exige un Bearer de 64 caracteres hexadecimales, resuelve la sesión almacenada y deriva el jugador desde esa sesión. No confía en un ID de jugador enviado por el cliente.
- El handler aplica límites por jugador y acción: lectura 30/min, publicar 10/min, cancelar 20/min y comprar 20/min.
- El cliente mantiene el token de sesión solo en memoria, y llama a `/functions/v1/marketplace`; no lo persiste en almacenamiento web.
- El panel `MarketplacePanel` sí está incluido en `TelegramGame` en esta rama y llama al handler. Por tanto, no es correcto describir la interfaz como ausente. La presencia del panel en el código/preview no significa que el backend esté desplegado o que las migraciones estén aplicadas remotamente.

Esta revisión es estática. No se consultaron permisos efectivos en una instancia remota ni se probó una invocación real contra un backend desplegado.

## 4. Conciliación pendiente

Existe `supabase/diagnostics/economy_read_only_audit.sql`, un diagnóstico de solo lectura que compara:
- saldos de billeteras con movimientos monetarios del ledger;
- inventario con deltas de cantidades del ledger;
- artículos con movimientos pero sin fila de inventario;
- pedidos cumplidos con ingresos;
- trabajos de producción con costos e ingredientes reservados;
- claves de idempotencia duplicadas.
- reservas/devoluciones de publicaciones del marketplace y su correspondencia con el estado de cada anuncio;
- débito del comprador, crédito del vendedor y transferencia de inventario de cada compra P2P.

El diagnóstico se ejecutó en CI sobre Supabase local desechable y completó sin errores. Sin embargo, devolvió cero filas porque los fixtures de `supabase test db` se revierten al finalizar y el diagnóstico corre después. Por tanto, todavía no hay una prueba semántica con publicaciones/compras sintéticas presentes ni resultados que permitan afirmar conciliación.

## 5. Ampliación del diagnóstico de solo lectura

Se añadieron tres consultas para comprobar las reservas y devoluciones de artículos publicados, la liquidación monetaria de cada compra P2P y los movimientos de inventario de comprador/vendedor. El archivo continúa siendo SELECT-only y usa una transacción read-only. Esta ampliación ya se ejecutó como smoke test SQL en CI local desechable, sin errores de sintaxis ni columnas inexistentes. Como la base estaba vacía, falta validarla con fixtures sintéticos persistentes durante la ejecución del diagnóstico antes de confiar en que detecte correctamente anomalías.

## 6. Condiciones antes de activar

1. Ejecutar y revisar el diagnóstico de conciliación únicamente en una base local desechable con datos sintéticos.
2. Añadir pruebas explícitas de privilegios efectivos si la revisión de despliegue lo requiere.
3. Verificar configuración y despliegue de Edge Functions solo cuando exista una autorización separada para conectar el entorno remoto.
4. Mantener el marketplace sin activación remota hasta completar revisión técnica, operativa y aprobación expresa.

## 7. Límites

No se aplicó ninguna migración a Supabase remoto ni se desplegó una Edge Function en este trabajo. No se habilitó PAN, wallet, retiros, comisiones ni conversión a dinero real. El marketplace usa exclusivamente monedas internas del juego. El PR permanece como borrador y no se fusiona ni se despliega a producción.


## Ajuste del diagnóstico de transferencia
- La sección 11 del diagnóstico read-only ahora exige también las claves de idempotencia exactas `marketplace:purchase:<id>:buyer-stock` y `marketplace:purchase:<id>:seller-stock`, tanto en los conteos como en los filtros de anomalías.
- Esto evita que movimientos de inventario ajenos a la compra oculten una transferencia faltante. El diagnóstico sigue sin ejecutarse y debe validarse con datos sintéticos en una base local desechable.


## 8. Ejecución smoke test del diagnóstico (19 dic 2026)
- CI run [50451121736](https://github.com/Yesmanbakery/yesman-bakery-game/actions/runs/50451121736), commit `b3dd532de8123cd8901a9c38f3a777636d629be2`, terminó `success`.
- El paso `Run read-only reconciliation diagnostic against local database` ejecutó `psql ... -f supabase/diagnostics/economy_read_only_audit.sql` sobre `127.0.0.1` del Supabase local del workflow y completó con `ROLLBACK`, sin errores.
- Las once consultas devolvieron cero filas; la base estaba vacía porque las pruebas pgTAP anteriores habían revertido sus fixtures. Esto es solo smoke test de ejecución. No equivale a una conciliación de datos ni valida detección de anomalías.
- Próximo paso técnico: ejecutar el diagnóstico con publicaciones y compras sintéticas presentes, y verificar tanto el caso consistente (cero anomalías) como casos deliberadamente inconsistentes (deben aparecer en las consultas correspondientes). Solo en base local desechable.

## 9. Prueba semántica de conciliación aprobada por CI
- Se amplió `marketplace_transactions.test.sql` de 37 a 43 comprobaciones pgTAP en el commit `883210e96845cd6406f756facd71ccb215b2d837`.
- Las seis comprobaciones nuevas reutilizan los predicados de las secciones 9–11 del diagnóstico: tres validan que fixtures correctos no generan anomalías y tres comprueban que una publicación sin reserva y una compra sin liquidación/marcadores de inventario sí aparecen como anomalías.
- Los registros deliberadamente inconsistentes usan IDs sintéticos y quedan dentro de la transacción de prueba, que termina en `ROLLBACK`; no son datos de jugadores reales.
- La ejecución posterior `50451726160` terminó `success` e incluyó el paso `Run database tests`, confirmando que las 43 comprobaciones pasaron en Supabase local desechable.
- El mismo run completó con éxito el build del cliente, las pruebas de Telegram, el chequeo de tipos de Edge Functions, migraciones locales, diagnóstico SQL y seis comprobaciones concurrentes.
- Alcance exacto: queda validada la lógica de detección equivalente de las tres consultas marketplace. El archivo diagnóstico completo todavía corre después del rollback de fixtures y no ha sido ejecutado con fixtures persistentes vivos; su salida integral sigue pendiente. Solo Supabase local desechable; remoto y producción siguen intactos.

## 10. Diagnóstico integral con fixtures persistentes en CI (19 dic 2026)
- Se añadió `scripts/test-marketplace-reconciliation.sh` al workflow para ejecutar las once consultas del diagnóstico read-only con fixtures sintéticos persistentes en la base Supabase local desechable.
- En el caso consistente, el flujo de publicación, compra y cancelación terminó sin anomalías para los dos jugadores sintéticos. En el caso deliberadamente inconsistente, el diagnóstico detectó la publicación sin reserva y la compra sin liquidación/marcadores. El paso `Validate reconciliation diagnostic with consistent and inconsistent synthetic fixtures` terminó `success` en CI run [50453206964](https://github.com/Yesmanbakery/yesman-bakery-game/actions/runs/50453206964).
- En esa misma ejecución pasaron el build, las pruebas Telegram, el chequeo de tipos, las migraciones locales y las 365 comprobaciones pgTAP de los 15 archivos. Las tres comprobaciones de concurrencia de economía también pasaron.
- La ejecución completa terminó `failure` porque el script nuevo usaba el mismo ID sintético de vendedor que el bloque posterior de concurrencia del marketplace. La segunda inserción chocó con la clave primaria `players_pkey`; no fue un fallo de las operaciones transaccionales probadas.
- Se corrigió el aislamiento de fixtures cambiando los IDs de los jugadores del diagnóstico de `99000000-...` a `99500000-...` en el commit `3a721a8d7fae04981573665447583f2edc840f31`. Esta corrección todavía requiere una nueva ejecución CI completa.
- Alcance: queda comprobada la detección positiva y negativa del diagnóstico con datos sintéticos vivos; el workflow global aún no está aprobado hasta que pase la ejecución completa posterior a la corrección. Todo se ejecuta en Supabase local desechable; no se conectó Supabase remoto ni se activó el marketplace.

## 11. Confirmación de CI integral con fixtures aislados (19 dic 2026)
- La rama quedó en el commit `5f6121f409931a2f00b70ce753ae278f07ee0867`. El CI run [50453536803](https://github.com/Yesmanbakery/yesman-bakery-game/actions/runs/50453536803) terminó `success`.
- El workflow confirmó: pruebas Telegram, build, chequeo Deno, migraciones locales, 365 comprobaciones pgTAP en 15 archivos, diagnóstico read-only con fixtures consistentes e inconsistentes y seis escenarios concurrentes (tres de economía y tres del marketplace).
- El diagnóstico aceptó el ciclo sintético correcto de publicación/compra/cancelación sin anomalías y detectó los dos casos deliberadamente corruptos: publicación activa sin reserva y compra sin liquidación/marcadores de inventario.
- La colisión de IDs sintéticos detectada en el run anterior quedó corregida aislando los IDs del diagnóstico. Todo ocurrió en Supabase local desechable de CI.

## 12. Revisión estática de constraints, ledger e invocación
- `player_inventory` tiene clave primaria por jugador/artículo, cantidad no negativa y unidad restringida. `player_wallets` tiene saldo no negativo y versión no negativa. `economy_ledger` impone clave única por jugador y clave de idempotencia.
- Las tablas marketplace usan cantidades y precios positivos, claves idempotentes únicas por vendedor/publicación o comprador/compra, referencias foráneas con `ON DELETE RESTRICT` y estados de publicación limitados mediante `CHECK`.
- Las RPC actualizan reserva/devolución de inventario, compra, billeteras, ledger y estado de publicación dentro de una sola transacción PostgreSQL. Los tests cubren rollback inducido de compra, reintentos de compra/cancelación y los tres escenarios concurrentes del marketplace: doble cancelación, dos compradores por una publicación y competencia por el quinto cupo.
- Las funciones RPC usan `SECURITY DEFINER`, `search_path = ''`, y ejecución concedida solo a `service_role`. El handler de Edge Function exige sesión opaca, deriva el ID del jugador desde la sesión autenticada, aplica límites por acción y no confía en IDs enviados por el cliente. La lectura de listados devuelve solo los campos públicos previstos y omite identificadores internos del vendedor.
- Límite de la revisión: la integridad entre tablas depende de que las mutaciones pasen por las RPC autorizadas; la revisión estática no sustituye una prueba de permisos efectivos en un proyecto remoto. Tampoco valida un despliegue real ni el comportamiento operativo con jugadores.
- Resultado: no se encontró en esta pasada un motivo para modificar código. Se mantiene el marketplace en estado no activado; no aplicar migraciones ni desplegar funciones remotas como parte de esta revisión.
