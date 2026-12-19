# Auditoría de protección global y economía interna — v0.1

**Estado:** análisis estático y recomendaciones; no aprobado para activación ni producción.  
**Rama revisada:** `fix/telegram-resource-feedback-visual-v2`  
**Commit de referencia revisado:** `10e42529abf91ccce805c7d57994d42f752b92fc`  
**Alcance:** lectura de handlers, helpers, migraciones, pruebas y documentos existentes. No se conectó a Supabase remoto, no se consultaron datos de jugadores y no se ejecutaron operaciones económicas.

## 1. Resultado ejecutivo

La protección actual aplica límites por jugador y acción. No se encontró un límite global por endpoint, presupuesto compartido de solicitudes ni mecanismo de circuit breaker que reduzca temporalmente la carga cuando el backend o la base de datos se degradan.

La economía activa sigue siendo pequeña: saldo inicial, compra de harina, coste de producción y entrega de pedidos. El marketplace P2P tiene una base transaccional en código, pero no debe considerarse validado para lanzamiento por esta revisión estática.

**Conclusión:** no añadir límites por IP ni sanciones por red compartida. La siguiente mejora de diseño debe ser una protección global por tipo de operación, acompañada de degradación controlada y observabilidad. Los umbrales deben calibrarse con métricas reales de un entorno de pruebas, no inventarse ahora.

## 2. Protecciones existentes

- `consumeRateLimit` genera un hash SHA-256 del ámbito y llama al RPC transaccional `consume_rate_limit`.
- Los ámbitos revisados se construyen con identificador de jugador y acción.
- Marketplace: lista 30, publicar 10, cancelar 20 y comprar 20 solicitudes por jugador en 60 segundos.
- Lectura de estado: 60 solicitudes por jugador en 60 segundos.
- Entrega de pedido: 20 solicitudes por jugador en 60 segundos.
- La sesión opaca identifica al jugador; las funciones verifican que la sesión no esté revocada ni expirada y que el jugador esté activo.
- La auditoría previa de fuente IP concluyó que no existe una señal de IP confiable y suficientemente documentada para estas Edge Functions. No se recomienda incorporar IP como clave de sanción ni como límite principal.

## 3. Cargas que merecen protección global

| Operación | Carga o efecto | Protección recomendada |
|---|---|---|
| Lectura/actualización del estado | Además de varias lecturas, ejecuta `refresh_bakery_state` y `refresh_customer_orders`; por tanto, el GET no es puramente de lectura | Presupuesto global propio y modo degradado que evite refrescos no esenciales |
| Marketplace: listar | Consulta publicaciones activas y perfiles de vendedores; devuelve hasta 50 | Límite global de lectura y paginación/caché si el volumen crece |
| Marketplace: publicar/cancelar/comprar | Transacciones sobre inventario, publicaciones, billeteras y ledger | Presupuesto global separado para escrituras, con prioridad a consistencia |
| Producción y entrega | Operaciones transaccionales con inventario, monedas, XP y pedidos | Límite global de escrituras y protección de concurrencia |
| Login/creación de sesión | Validación de identidad y escritura de sesión | Presupuesto global independiente para evitar saturación del servicio de autenticación |

Los límites globales deben proteger infraestructura y no convertirse en sanciones individuales. Si se alcanza un límite de capacidad, la respuesta debe ser temporal y recuperable.

## 4. Diseño recomendado: tres capas

### A. Límites por jugador (mantener)

Conservar los límites actuales por jugador y acción. Son la primera defensa contra repetición excesiva y no deben sustituirse por controles globales.

### B. Presupuesto global por operación

Diseñar presupuestos independientes para familias de endpoints, por ejemplo:
- lecturas de estado;
- lectura de marketplace;
- escrituras económicas (producción, pedidos y mercado);
- autenticación/sesiones.

No usar un único contador global para todas las acciones: una ráfaga de lecturas no debería bloquear automáticamente la entrega de pedidos, ni una operación económica debería consumir el presupuesto de autenticación.

El RPC actual de ventanas fijas demuestra que existe una base técnica para contadores atómicos, pero un contador global muy caliente puede convertirse en un cuello de botella. Antes de implementarlo hay que medir contención, latencia, limpieza de buckets y comportamiento cuando el RPC de límites falla.

### C. Circuit breaker y degradación controlada

El circuit breaker debe responder a fallos o saturación del servicio, no a la identidad de los jugadores. Diseñar estados:
- **Normal:** operaciones permitidas bajo sus límites.
- **Degradado:** pausar temporalmente funciones no esenciales (por ejemplo, refrescos automáticos repetidos o listado no prioritario); conservar lecturas mínimas y proteger la integridad de operaciones ya iniciadas.
- **Recuperación:** reabrir gradualmente después de que las señales de salud se mantengan estables.
- **Intervención:** permitir desactivar temporalmente una familia de operaciones ante un incidente confirmado, con registro y procedimiento de reversión.

No cancelar a mitad de una transacción económica ni responder éxito si el resultado es incierto. Las operaciones transaccionales deben seguir siendo atómicas e idempotentes; si el backend no puede confirmar el resultado, el cliente debe poder consultar el estado usando la misma clave de idempotencia.

## 5. Señales y métricas necesarias antes de fijar umbrales

Medir por función y por ventana:
- solicitudes recibidas, aceptadas, limitadas y fallidas;
- latencia p50/p95/p99;
- errores del RPC de rate limit y de las funciones económicas;
- tiempo de respuesta y errores de PostgreSQL/Supabase;
- concurrencia de operaciones de escritura;
- número de sesiones activas y trabajos de producción;
- duración y frecuencia de estados degradados.

No registrar tokens de sesión, secretos ni datos personales innecesarios. No recopilar IP para resolver esta necesidad.

## 6. Economía interna: comprobaciones y límites

La auditoría estática existente identifica:
- grant inicial de 120 monedas, protegido por clave única;
- entrega de pedido: +25 monedas;
- coste operativo del lote inicial: −8 monedas;
- compra de harina: 5 monedas/kg; el lote inicial consume 2 kg;
- inventario inicial de 12 kg de harina;
- XP activa provisional: 10 XP por pedido entregado.

Los márgenes teóricos de +17 monedas usando harina inicial y +7 monedas cuando se compra harina son cálculos del ciclo simplificado, no beneficios garantizados ni balance final. No incluyen mejoras, cosméticos, misiones, comisiones ni otros sumideros futuros. Los premios XP v0.3 y los 2.100 monedas de hitos siguen siendo propuestas documentales, no recompensas activas.

El diagnóstico SQL de conciliación es de solo lectura y está explícitamente destinado a una base local desechable. No se ejecutó contra ninguna base de datos.

## 7. Marketplace P2P: estado y observaciones

La migración revisada establece:
- solo `BREAD_HOUSE` como artículo comerciable habilitado;
- máximo de cinco publicaciones activas por vendedor;
- reserva del inventario al publicar;
- cancelación que devuelve el inventario;
- compra con bloqueo de la publicación y de ambas billeteras en orden UUID determinista;
- débito al comprador, crédito al vendedor, transferencia de inventario y asientos de ledger dentro de una transacción;
- claves únicas de idempotencia para publicaciones y compras;
- ninguna integración con PAN, wallet externa o retiro.

Observaciones pendientes antes de activar el mercado:
1. No se encontró un presupuesto global de solicitudes para marketplace.
2. El listado devuelve como máximo 50 publicaciones, pero no tiene paginación; habrá que definirla si crece el mercado.
3. La cancelación valida una clave de idempotencia, pero no la persiste ni la compara. La repetición de una cancelación ya completada devuelve el estado cancelado, por lo que el efecto es repetible; aun así, conviene normalizar el contrato de idempotencia antes de ampliar acciones.
4. No se encontró expiración automática de publicaciones ni venta parcial. Deben seguir fuera del alcance hasta diseñarlas y probarlas.
5. La compra transfiere el precio completo al vendedor; no existe comisión. No introducir comisiones sin una decisión económica y reglas visibles.
6. La migración y las pruebas locales no demuestran por sí solas comportamiento seguro bajo carga real ni autorización para aplicar la migración en remoto.

## 8. Próximos pasos técnicos, en orden

1. Definir métricas y escenarios de carga en un entorno local/desarrollo desechable.
2. Diseñar presupuestos globales separados por familia de operación, sin establecer números arbitrarios.
3. Especificar estados y respuestas del circuit breaker, incluyendo reintentos seguros e idempotencia.
4. Añadir pruebas de concurrencia, recuperación y fallos del propio servicio de rate limit.
5. Revisar el contrato de idempotencia de cancelación del marketplace y completar pruebas de compra/cancelación concurrentes.
6. Simular economía con días activos variables, escasez de harina, demanda limitada y futuros sumideros antes de aprobar recompensas o marketplace abierto.

## 9. Límites de esta revisión

Este documento no implementa límites globales, circuit breaker, cambios de economía ni cambios en el marketplace. No activa funciones, no programa tareas, no ejecuta migraciones, no modifica datos, no cambia PAN y no autoriza despliegues o integración con Supabase remoto.


## 10. Seguimiento y correcciones posteriores — 19 de diciembre de 2026

Esta sección actualiza observaciones que quedaron superadas después del commit de referencia de esta auditoría:

- **Idempotencia de cancelación P2P:** la observación 3 de la sección 7 es histórica y ya no describe la rama actual. La migración `20261218000200_marketplace_cancel_idempotency.sql` persiste `cancel_idempotency_key` en la publicación, exige la misma clave en un reintento exacto y rechaza claves distintas o reutilizadas en otra publicación del mismo vendedor. La prueba de base de datos cubre reintentos exactos, ausencia de devolución/ledger duplicados, clave distinta y reutilización cruzada. La validación CI reportada en el PR #56 incluye esta corrección. Sigue siendo validación local sintética; no autoriza activación remota.
- **Especificación de protección global:** se añadió `docs/ESPECIFICACION_TECNICA_PROTECCION_GLOBAL_CIRCUIT_BREAKER_V0_1.md`. Detalla familias de operación, métricas, estados de degradación, integridad transaccional y pruebas obligatorias. Es diseño solamente; no implementa límites globales ni circuit breaker.
- **Estado de implementación:** no hay aún presupuesto global por familia ni circuit breaker activo. No se fijaron umbrales porque todavía no existe una línea base de tráfico/latencia de un entorno aislado.
- **Próxima validación segura:** medir el rate limiter actual y escenarios de carga en una base local desechable; documentar contención, latencia y recuperación antes de elegir algoritmo o valores. No usar Supabase remoto ni datos reales de jugadores.


## 11. Resultado de la prueba concurrente del rate limiter — 19 de diciembre de 2026

- GitHub Actions run [50505017318](https://github.com/Yesmanbakery/yesman-bakery-game/actions/runs/50505017318) terminó correctamente; el job `Migration and database security tests` y el paso `Run concurrent rate-limit integration checks` figuran como `success`.
- El script ejecutó 32 llamadas simultáneas sobre un ámbito sintético con presupuesto fijo de 5 y verificó un segundo ámbito independiente. Ambos controles terminaron correctamente.
- La evidencia confirma la atomicidad concurrente de los contadores en la base PostgreSQL local de CI para este escenario acotado.
- No mide carga sostenida, latencia/contención a escala, circuit breaker ni capacidad de producción. Por ello, la recomendación de medir antes de diseñar presupuestos globales y umbrales permanece vigente.
- No se usó Supabase remoto ni datos reales de jugadores; no se implementó ni activó protección global.


## 12. Medición local acotada de latencia y validación concurrente — 19 de diciembre de 2026

La prueba de latencia del rate limiter se corrigió después de descartar la ejecución inicial, cuyas duraciones negativas no eran válidas. La ejecución válida fue GitHub Actions [50527527027](https://github.com/Yesmanbakery/yesman-bakery-game/actions/runs/50527527027), commit `3aea6fe9a4c6dcdfc05da7d7e9be0694a03c708a`, con resultado `success`.

Medición en Supabase/PostgreSQL local desechable, dos rondas y 122 muestras:

| Concurrencia | Media (ms) | p50 (ms) | p95 (ms) | p99 (ms) | Máximo (ms) |
|---:|---:|---:|---:|---:|---:|
| 1 | 1.488 | 1.474 | 1.502 | 1.502 | 1.502 |
| 4 | 2.490 | 1.969 | 3.938 | 3.938 | 3.938 |
| 8 | 1.793 | 1.698 | 2.970 | 2.970 | 2.970 |
| 16 | 3.532 | 2.868 | 7.100 | 8.435 | 8.435 |
| 32 | 10.554 | 6.135 | 23.739 | 24.950 | 24.950 |

La espera aumenta en la muestra de concurrencia 32; esto orienta a investigar contención, pero no demuestra capacidad o límite seguro de producción. La prueba concurrente separada validó 32 solicitudes al mismo ámbito (5 permitidas, 27 rechazadas) y aislamiento de un segundo ámbito. El mismo workflow completó 379 pruebas de base de datos y comprobaciones sintéticas de reconciliación y concurrencia económica/marketplace.

Se descartan explícitamente las cifras negativas de la ejecución anterior. Las cifras anteriores a esta sección no deben confundirse con la medición válida actual. El script limpia los buckets sintéticos al terminar. Todo se ejecutó en CI/Supabase local; no hubo datos de jugadores, Supabase remoto ni activación de controles globales.

Decisión: mantener pendientes la definición numérica de presupuestos globales y la activación del circuit breaker. La siguiente evidencia necesaria es una línea base representativa y pruebas aisladas de carga sostenida, contención y recuperación; esta prueba breve no justifica umbrales.
