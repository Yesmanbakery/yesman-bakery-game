# Especificación técnica — protección global y circuit breaker v0.1

**Estado:** diseño técnico pendiente de revisión; no implementado ni aprobado para activación.  
**Rama:** `fix/telegram-resource-feedback-visual-v2`  
**Alcance:** protección de infraestructura para Telegram Mini App y Edge Functions. No modifica reglas de cuentas, economía, saldos ni PAN.

## 1. Decisión de arquitectura

La protección debe tener tres capas independientes:

1. **Límite por jugador y acción:** conserva los límites existentes. Controla repetición de una acción de una cuenta.
2. **Presupuesto global por familia de operación:** protege la capacidad compartida de una función o grupo de funciones. No identifica ni sanciona personas.
3. **Circuit breaker:** reduce temporalmente trabajo no esencial cuando las señales del servicio muestran degradación. No debe confundirse con un rate limit ni con una sanción.

No usar IP, huella de dispositivo ni red compartida como clave de identidad o sanción. Un límite global puede devolver una respuesta temporal a todos los usuarios de una operación cuando la infraestructura está saturada, pero nunca debe marcar sus cuentas como abusivas.

## 2. Estado técnico observado

- `consumeRateLimit` calcula SHA-256 del ámbito en el servidor y llama al RPC transaccional `consume_rate_limit`.
- El RPC usa ventanas fijas, bloqueo advisory por hash y contadores persistidos en `rate_limit_buckets`.
- Los ámbitos actuales revisados son por jugador/acción; no existe un presupuesto global independiente por familia.
- El helper lanza error si el RPC falla o devuelve una respuesta inválida. Los handlers deben conservar este comportamiento explícito y no asumir que el control de límites está disponible.
- La limpieza de buckets y sesiones tiene una función acotada por lotes, pero no se encontró un programador automático configurado.
- La auditoría de preparación Telegram confirma que no hay entorno Supabase remoto configurado ni prueba de extremo a extremo con Telegram.

## 3. Familias de operación

Mantener presupuestos separados para evitar que una carga de una familia bloquee innecesariamente otra:

| Familia | Funciones / trabajo | Prioridad en degradación |
|---|---|---|
| Autenticación | `player-session` y creación/renovación de sesión | Alta; proteger contra saturación, pero mantener acceso legítimo cuando sea seguro |
| Estado de juego | `get-bakery-state`, incluyendo refrescos auxiliares | Media; evitar refrescos repetidos y permitir respuesta mínima si es posible |
| Lecturas de marketplace | `marketplace:list` | Baja/media; puede limitarse temporalmente o responder con datos cacheados si esa caché se diseña |
| Escrituras económicas | compra, producción, entrega, publicación, compra/cancelación P2P | Alta para integridad; nunca interrumpir una transacción ya iniciada |
| Perfil y tareas auxiliares | actualización de perfil y logout | Media; deben seguir siendo independientes de la carga del marketplace |

La clasificación final debe verificarse contra los handlers y las transacciones reales antes de implementar.

## 4. Presupuestos globales: requisitos

- Un presupuesto por familia, no un contador único para todo el juego.
- Las claves se generan exclusivamente en servidor y no contienen identificadores personales en claro.
- El algoritmo y la granularidad se eligen después de medir tráfico y contención. No fijar umbrales arbitrarios ni copiar límites por jugador.
- El rate limit actual usa un bloqueo advisory asociado a cada hash. Un único hash global muy concurrido podría serializar todas las solicitudes de esa familia y convertirse en cuello de botella.
- Antes de adoptar contadores globales en PostgreSQL, medir latencia, contención, coste de escritura, limpieza y comportamiento bajo concurrencia.
- Si se evalúan contadores particionados, documentar el margen de sobrepaso posible; no presentarlos como un límite global exacto.
- Respuestas temporales deben incluir una señal clara de reintento (por ejemplo, `Retry-After` cuando el reset sea conocido), sin revelar configuración interna.
- No contar como éxito una operación rechazada por capacidad. No consumir ni duplicar una clave de idempotencia por un rechazo previo a la transacción.
- Un fallo del servicio de límites no debe convertirse silenciosamente en permiso ilimitado. Definir por operación el modo seguro: escrituras económicas fail-closed; lecturas no esenciales pueden degradarse de forma controlada.

## 5. Circuit breaker: estados y comportamiento

### Normal
- Las familias operan bajo sus límites normales.
- Se recogen métricas agregadas de latencia, errores y saturación.

### Degradado
- Se reduce o pausa trabajo no esencial de la familia afectada.
- Se priorizan respuestas mínimas y operaciones necesarias para consultar el resultado de una acción previa.
- Se pueden pausar refrescos auxiliares y listados no prioritarios.
- No se deshabilitan todas las familias por un problema localizado.
- No se cancela una transacción económica ya iniciada ni se cambia su resultado.

### Recuperación
- Se reabre gradualmente la familia después de un periodo estable medido.
- Se vigilan errores y latencia durante la reapertura.
- Si reaparece la degradación, vuelve al estado degradado con registro del evento.

### Intervención operativa
- Debe existir una forma autenticada y auditada de pausar una familia concreta durante un incidente confirmado.
- Toda intervención requiere motivo, actor de servicio, hora, alcance, expiración o condición de levantamiento y registro de reversión.
- No crear un interruptor público ni permitir que una petición del cliente cambie el estado del sistema.

## 6. Métricas necesarias antes de calibrar

Recoger por función y familia, con ventanas temporales consistentes:

- solicitudes recibidas, permitidas, limitadas y fallidas;
- latencia p50, p95 y p99;
- códigos de error y fallos del RPC de rate limit;
- errores, latencia y saturación de PostgreSQL/Supabase;
- concurrencia y duración de transacciones de escritura;
- tiempo en cada estado del circuit breaker y número de aperturas;
- frecuencia de reintentos e idempotencias repetidas.

Privacidad:
- No registrar tokens de sesión, secretos ni cuerpos de solicitud completos.
- No recopilar IP para esta protección.
- Agregar métricas por función/familia y limitar retención a lo necesario.
- Evitar etiquetas de alta cardinalidad que contengan IDs de jugadores.

## 7. Reglas de integridad económica

- Las escrituras de monedas, inventario, XP, pedidos y marketplace siguen siendo transaccionales e idempotentes.
- El circuit breaker debe decidir antes de iniciar la transacción. Nunca abortar una operación a mitad de su ejecución.
- Ante timeout o respuesta incierta, el cliente conserva la misma clave de idempotencia y consulta el estado; no genera una clave nueva hasta recibir un rechazo definitivo según el contrato de la operación.
- No responder éxito si el servidor no puede confirmar el resultado.
- El control global no crea monedas, XP, artículos ni recompensas.
- PAN, wallets y operaciones on-chain quedan fuera de este diseño.

## 8. Pruebas obligatorias en entorno local desechable

1. Una familia alcanza su presupuesto y las demás siguen funcionando.
2. Varias sesiones simultáneas compiten por el mismo presupuesto.
3. El RPC de rate limit falla o expira: las escrituras económicas no continúan sin control.
4. Un rechazo temporal no crea efectos económicos ni consume indebidamente una clave de idempotencia.
5. Una transacción ya iniciada termina atómicamente aunque el circuit breaker cambie de estado.
6. Las consultas de resultado permiten resolver una respuesta incierta sin duplicar efectos.
7. El circuit breaker abre, se mantiene degradado, recupera gradualmente y vuelve a abrir si reaparecen errores.
8. Una intervención operativa queda registrada y expira o se revierte según su condición.
9. Las métricas no contienen tokens, secretos, IP ni identificadores personales en claro.
10. Hogares con varias cuentas no reciben sanciones individuales por compartir red.

## 9. Secuencia de implementación propuesta

1. Obtener una línea base de tráfico y latencia en un entorno de pruebas aislado.
2. Medir el RPC actual bajo concurrencia y revisar el coste de limpieza de buckets.
3. Elegir algoritmo y almacenamiento del presupuesto global por familia.
4. Especificar contrato HTTP de rechazo temporal y consulta de estado.
5. Implementar primero métricas sin bloquear usuarios.
6. Añadir presupuestos globales detrás de configuración de servidor con valores conservadores derivados de mediciones.
7. Añadir circuit breaker por familia y probar recuperación.
8. Ejecutar pruebas de concurrencia, fallos e idempotencia.
9. Revisar privacidad, alertas, retención y runbook de incidentes.
10. Solo después de una revisión explícita, decidir si se configura en un entorno remoto de prueba.

## 10. Fuera de alcance y bloqueos

Esta especificación no:
- implementa ni activa límites globales o circuit breaker;
- cambia los límites existentes por jugador;
- configura alertas, tareas programadas, Supabase remoto o BotFather;
- aplica migraciones ni consulta datos reales de jugadores;
- cambia la economía, el marketplace, saldos, PAN o wallets;
- autoriza merge, despliegue de producción ni gastos de servicios.

**Condición para avanzar:** completar una prueba de carga local/desarrollo desechable y disponer de métricas suficientes para seleccionar el algoritmo y los umbrales. Hasta entonces, no activar contadores globales arbitrarios ni un interruptor de emergencia sin observabilidad.


## 11. Evidencia de pruebas y detalles del código actual — 19 de diciembre de 2026

Inspección estática adicional de la rama:

- La prueba SQL `rate_limit_buckets.test.sql` cubre RLS, permisos, primera solicitud, límite alcanzado, independencia entre dos ámbitos y validación de parámetros. No contiene una prueba de concurrencia real de múltiples transacciones contra el mismo hash.
- `rate-limit.test.js` prueba el hash del ámbito, decisión permitida/rechazada, fallo cerrado y ámbito inválido mediante un RPC simulado. No mide latencia ni contención de PostgreSQL.
- El RPC actual serializa cada ámbito con `pg_advisory_xact_lock(hashtextextended(...))`. Es adecuado para la atomicidad del contador, pero un presupuesto global por familia concentraría muchas peticiones en el mismo bloqueo. Esta es una razón concreta para medir antes de adoptarlo.
- La limpieza `cleanup_security_retention()` elimina como máximo 1.000 sesiones antiguas y 1.000 buckets expirados por invocación. La prueba de retención valida el límite por lote y que una segunda invocación elimina el remanente. No se encontró un scheduler configurado que invoque periódicamente esta función; sin él, los registros antiguos pueden acumularse.
- `get-bakery-state` ejecuta `refresh_bakery_state` y `refresh_customer_orders` antes de devolver el estado, además de varias consultas. Por tanto, un refresco repetido del cliente genera trabajo de escritura/actualización y no debe agruparse sin distinción con lecturas ligeras.
- Los handlers económicos aplican límites por jugador y acción antes de llamar a sus RPC transaccionales. El helper de rate limit falla cerrado cuando el RPC falla. El rechazo por límite responde 429 con `Retry-After`; no se observó presupuesto global ni estado de circuit breaker.
- La prueba concurrente existente del juego se centra en economía y marketplace; no demuestra concurrencia del propio rate limiter ni degradación/recuperación del servicio.

## 12. Cobertura de CI para la rama del PR

Se detectó que el workflow `.github/workflows/build.yml` no incluía la rama base `fix/bakery-shelf-plant-clearance-v1` en su filtro de eventos `pull_request.branches`, aunque esa es la rama base aprobada del PR #56. Esto podía dejar sin ejecutar el build de navegador de GitHub Actions para este PR, aun cuando Vercel generara previews.

Se corrigió el filtro para incluir esa rama. El workflow de base de datos ya contempla esa rama y filtra cambios en `supabase/**`, scripts de pruebas y su propio archivo. Los cambios exclusivamente documentales no disparan el workflow de base de datos por ese filtro.

La corrección del filtro de build no publica en Pages: el job de despliegue sigue condicionado a eventos `push` y a la rama `main`. La ejecución resultante debe comprobarse en GitHub Actions antes de declarar la cobertura validada.


## 13. Prueba concurrente del rate limiter — CI aprobada

Se añadió `scripts/test-rate-limit-concurrency.sh` y se integró en el workflow local de pruebas de Supabase:

- Lanza 32 conexiones PostgreSQL simultáneas contra un mismo ámbito sintético con presupuesto de 5 solicitudes.
- Comprueba que exactamente 5 sean permitidas y 27 rechazadas.
- Comprueba que un segundo ámbito independiente conserve su propio presupuesto.
- Usa hashes sintéticos únicos y una ventana de 24 horas para evitar que una frontera de minuto divida accidentalmente el lote.
- Rechaza ejecutar si `DB_URL` no contiene un host loopback; el workflow obtiene esa URL de `supabase status` después de iniciar Supabase local.
- No crea jugadores, no cambia inventario ni saldos, no conecta con servicios remotos y no requiere secretos.

La prueba se ejecutó correctamente en GitHub Actions, run `50505017318`, job `Migration and database security tests`, step `Run concurrent rate-limit integration checks`, sobre el commit `3da4a73a3e155a8963f32bafd39cd4ee917b5100`. El log confirma ambas comprobaciones: 32 llamadas simultáneas comparten un presupuesto fijo y un ámbito independiente conserva su propio presupuesto. El script terminó con `Both rate-limit concurrency checks passed.`

Esta evidencia valida la atomicidad del contador bajo esa carga concurrente acotada en PostgreSQL local. No prueba comportamiento de circuit breaker, latencia bajo carga sostenida, límites globales por familia ni capacidad de producción.

## 14. Resultado de CI de la prueba concurrente — 19 de diciembre de 2026

- Workflow: [50505017318](https://github.com/Yesmanbakery/yesman-bakery-game/actions/runs/50505017318), completado con `success`.
- Job `Migration and database security tests`: `success`.
- El paso `Run concurrent rate-limit integration checks` terminó `success`.
- La segunda comprobación confirmó que un ámbito independiente no consume el presupuesto del primero.
- El workflow `Build and publish web prototype`, run [50505017392](https://github.com/Yesmanbakery/yesman-bakery-game/actions/runs/50505017392), también terminó `success`; el job de despliegue a Pages fue omitido según su condición, por lo que este run no publicó producción.

El resultado es exclusivamente de CI y Supabase local desechable. No se conectó Supabase remoto ni se activaron presupuestos globales o circuit breaker.


## 15. Medición acotada de latencia del rate limiter — CI local, 19 de diciembre de 2026

La medición se corrigió para capturar el instante inicial antes de invocar `consume_rate_limit` y el instante final después de su resultado. La versión anterior produjo duraciones negativas y sus cifras se descartan expresamente.

Ejecución válida:
- GitHub Actions run [50527527027](https://github.com/Yesmanbakery/yesman-bakery-game/actions/runs/50527527027), job `Migration and database security tests`, commit `3aea6fe9a4c6dcdfc05da7d7e9be0694a03c708a`; conclusión `success`.
- Script `scripts/measure-rate-limit-latency.sh`: dos rondas en concurrencias 1, 4, 8, 16 y 32; 122 muestras en total. La medición se toma dentro de PostgreSQL alrededor de la RPC.
- Resultados reportados por el script:

| Concurrencia | Muestras | Media (ms) | p50 (ms) | p95 (ms) | p99 (ms) | Máximo (ms) |
|---:|---:|---:|---:|---:|---:|---:|
| 1 | 2 | 1.488 | 1.474 | 1.502 | 1.502 | 1.502 |
| 4 | 8 | 2.490 | 1.969 | 3.938 | 3.938 | 3.938 |
| 8 | 16 | 1.793 | 1.698 | 2.970 | 2.970 | 2.970 |
| 16 | 32 | 3.532 | 2.868 | 7.100 | 8.435 | 8.435 |
| 32 | 64 | 10.554 | 6.135 | 23.739 | 24.950 | 24.950 |

Interpretación: la muestra muestra mayor espera en concurrencia 32, compatible con contención del ámbito compartido. Es una medición corta sobre PostgreSQL local desechable y runner de CI; no es un SLO, no representa latencia de red ni carga sostenida, y no permite fijar umbrales globales o dimensionar producción. Los buckets sintéticos se eliminan al finalizar el script. La prueba de concurrencia complementaria confirmó 5 permitidas y 27 rechazadas de 32 llamadas en el mismo ámbito, y presupuesto independiente en un segundo ámbito.

El workflow también completó correctamente 379 pruebas de base de datos, pruebas de initData, build frontend, type-check de Edge Functions, pruebas de reconciliación sintética y seis comprobaciones concurrentes de economía/marketplace/rate limit. Todo ocurrió en CI con Supabase local; no se conectó Supabase remoto.

Conclusión y decisión: conservar el diseño de presupuestos globales y circuit breaker como propuesta no implementada. Antes de fijar umbrales o activar controles, se necesita una línea base representativa, pruebas de carga sostenida y recuperación en un entorno aislado, además de métricas por familia de operación.
