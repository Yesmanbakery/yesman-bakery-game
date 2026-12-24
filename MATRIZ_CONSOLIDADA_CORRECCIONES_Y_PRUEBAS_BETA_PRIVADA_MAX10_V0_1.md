# Matriz consolidada de correcciones y pruebas — beta privada Telegram máximo 10 — V0.1

**Fecha:** 23 de diciembre de 2026  
**Repositorio:** `Yesmanbakery/yesman-bakery-game`  
**Rama de código auditada:** `fix/telegram-resource-feedback-visual-v2`  
**Commit de referencia:** `42a03ef8e2af8bf67fdafe22ec04995008ff2abc`  
**Rama documental:** `docs/catalogo-recetas-ficticias-v0-1`  
**Estado:** consolidación de auditorías estáticas y plan de aceptación. No implementado, no probado en PostgreSQL y no certificado en entorno desplegado.

## 1. Decisión operativa

**La beta familiar debe permanecer cerrada.** No invitar participantes ni compartir el acceso hasta cerrar todos los bloqueos P0 de esta matriz y ejecutar las pruebas en un entorno aislado desechable.

El límite de diez debe ser una invariante de servidor/base de datos, no un contador de interfaz. El cupo ocupado se define como invitaciones en estado `invited` más jugadores en estado `active`; nunca puede superar diez. Una invitación reserva plaza antes del primer acceso. La plaza solo se libera cuando la revocación y la invalidación de todas las sesiones confirman en una misma transacción.

Esta matriz ordena trabajo ya identificado. No autoriza cambios de código, SQL, migraciones, configuración de Telegram, Supabase remoto, pruebas contra servicios compartidos, despliegues ni apertura de la beta.

## 2. Escala de prioridad

- **P0 — bloqueante de beta:** fallo de control de acceso, cupo, revocación, consistencia transaccional o administración segura. Debe estar implementado y probado antes de invitar a nadie.
- **P1 — necesario para operar la prueba con seguridad:** observabilidad, recuperación, errores y controles operativos. Debe estar resuelto antes de ampliar la prueba; los controles que puedan ocultar una denegación o permitir mutaciones también son P0.
- **P2 — mejora posterior:** capacidad, métricas y endurecimiento no imprescindibles para una beta de hasta diez si los límites P0/P1 aplicables ya están demostrados.

## 3. Correcciones P0 — no abrir beta

| ID | Prioridad | Corrección requerida | Archivos/rutas identificados | Dependencias y criterio de terminado |
|---|---|---|---|---|
| C-01 | P0 | Crear un registro de invitaciones con estados inequívocos `invited`, `active`, `revoked`, identidad Telegram vinculada y restricciones de unicidad. El estado ausente/desconocido debe denegar. | Nueva migración y RPC administrativa; `players` y `player_sessions` existentes. | Aprobar el modelo y transiciones; una identidad solo puede tener una plaza; no permitir estados ambiguos ni alta abierta. |
| C-02 | P0 | Aplicar el cupo global de diez de forma atómica y concurrente. `invited + active <= 10`; invitación reserva plaza; revocación libera solo tras invalidación completa de sesiones. | Nueva tabla/contador o mecanismo transaccional equivalente; RPC de invitar/activar/revocar. | Todas las altas y liberaciones usan un punto de serialización global común. Dos o más altas simultáneas nunca consiguen la plaza once. |
| C-03 | P0 | Reemplazar el bootstrap fragmentado por una operación transaccional única: validar invitación, comprobar cupo/estado, crear o recuperar jugador, inicializar wallet/inventario/pedidos idempotentemente y crear sesión. | `supabase/functions/player-session/handler.js`; `initialize_player_wallet`; `initialize_player_inventory`; `initialize_player_orders`; `create_player_session`. | Una identidad no invitada o una invitación inválida no crea jugador, recursos ni sesión. Todo confirma junto o revierte junto. El token solo se devuelve después del commit. |
| C-04 | P0 | Vincular cada sesión a la autorización vigente. El resolver debe consultar la invitación y denegar ante ausencia, revocación, error o estado desconocido. | `supabase/functions/_shared/player-session.js` y todas las rutas protegidas. | Una sesión anterior no sirve después de revocar; las seis rutas de juego auditadas y cualquier ruta nueva aplican el mismo control. |
| C-05 | P0 | Revalidar autorización dentro de cada RPC que muta datos, bajo el mismo bloqueo transaccional que protege la mutación. El resolver HTTP por sí solo no elimina la carrera entre comprobar y escribir. | RPC de economía, inventario, producción, pedidos, perfil y marketplace. | Toda mutación toma el punto de serialización del jugador y verifica invitación/jugador antes de escribir; error de autorización produce rollback completo. |
| C-06 | P0 | Diseñar revocación transaccional completa: cambiar invitación a `revoked`, invalidar todas las sesiones del jugador y registrar el resultado sin secretos. | Nueva RPC administrativa; tabla de invitaciones; `player_sessions`; logout existente. | Estado y sesiones cambian en una transacción. Si falla cualquier invalidación, rollback total y la plaza no se libera. Reintento idempotente. |
| C-07 | P0 | Corregir la carrera de marketplace P2P: bloquear ambos jugadores en orden determinista antes de bloquear publicación/billeteras; validar autorización de comprador y vendedor bajo esos bloqueos. | `supabase/migrations/20261218000100_player_marketplace_foundation.sql`, función `marketplace_buy`. | Compra y revocación del vendedor/comprador quedan serializadas; no puede confirmarse una acreditación al vendedor después del commit de su revocación; orden sin deadlocks conocidos. |
| C-08 | P0 | Integrar inicialización de wallet e inventario al bootstrap autorizado y al bloqueo común; cerrar vías privilegiadas que permitan mutaciones económicas fuera de ese contrato. | `20261211000300_atomic_orders_and_ledger.sql`: `initialize_player_wallet`, `apply_coin_transaction_internal`, `apply_coin_transaction`; `20261211000500_starter_inventory.sql`: `initialize_player_inventory`. | Las funciones internas no quedan invocables desde rutas no previstas; cada cambio de saldo/inventario está subordinado a autorización transaccional. No ampliar grants como atajo. |
| C-09 | P0 | Crear una superficie administrativa mínima y autenticada para gestionar invitaciones; no exponer administración en la Mini App pública ni confiar en CORS como autenticación. | No se encontró endpoint administrativo dedicado en las ocho Edge Functions inspeccionadas. | Identidad/rol administrativo verificado en servidor, mínimo privilegio, auditoría de actor/acción, sin credenciales en cliente ni en logs. Las acciones administrativas no pueden ser invocadas por jugadores. |
| C-10 | P0 | Fijar y verificar el orden global de bloqueos para bootstrap, juego, marketplace, revocación y cupo; documentar el grafo de adquisición para evitar ciclos. | Todas las RPC de mutación; especialmente marketplace y nuevas RPC de beta. | Revisión de cada función y triggers relevantes; orden determinista común; pruebas de concurrencia y ausencia de deadlocks reproducibles. |
| C-11 | P0 | Cerrar la configuración de Telegram Mini App y el aislamiento de entorno para beta sin exponerla públicamente. | Configuración de BotFather, URL Web App, dominio y variables de entorno; no verificados en esta auditoría. | Confirmar URL/entorno de prueba, secretos solo en servidor, origen permitido, instancia de datos aislada y mecanismo de cierre/revocación. No compartir invitaciones antes de la puerta P0. |

### Evidencia estática que origina los P0

1. `player-session/handler.js` hace upsert del jugador antes de una comprobación de invitación y ejecuta inicializadores y creación de sesión mediante llamadas separadas.
2. El esquema inspeccionado define `players.status` como `active|blocked`, con valor predeterminado `active`; no se encontró allowlist ni cupo global en las migraciones revisadas.
3. `resolvePlayerSession` comprueba token, expiración, revocación y estado del jugador, pero no invitación.
4. El logout revoca el token presentado, no todas las sesiones del jugador.
5. `marketplace_buy` bloquea al comprador, publicación y billeteras, pero lee al vendedor sin bloquear su fila de `players`.
6. Los inicializadores de wallet/inventario y helpers económicos no aplican todos el bloqueo/autorización común por sí mismos.
7. `create_player_session` limita a cinco sesiones por jugador; esto no implementa un cupo beta de diez personas.
8. No se encontró una función administrativa dedicada para invitaciones en el inventario de ocho Edge Functions revisadas.

Estos son hallazgos del código de la rama indicada, no una afirmación sobre el estado de una base de datos remota o del deployment actual.

## 4. P1 — antes de operar y ampliar la beta

| ID | Prioridad | Mejora | Archivos/rutas | Criterio de terminado |
|---|---|---|---|---|
| O-01 | P1 | Añadir registros estructurados y un identificador de correlación para fallos de autenticación, bootstrap, autorización y operaciones administrativas. | `player-session`, `logout-player`, resolver y nuevas RPC/handlers. | Los errores permiten investigar sin guardar initData, tokens, secretos ni datos personales innecesarios. |
| O-02 | P1 | Definir respuesta operativa ante errores temporales, pérdida de conexión y reintentos. | Handlers y contratos de RPC. | Reintentos idempotentes; no duplican recursos, sesiones, plazas, movimientos ni acciones administrativas. |
| O-03 | P1 | Establecer procedimiento de pausa inmediata de beta y revocación individual/total. | Runbook operativo y superficie administrativa. | Responsable autorizado puede detener nuevas altas y revocar accesos; resultado verificable y auditado. |
| O-04 | P1 | Confirmar que errores al consultar invitación, sesión o estado de jugador siempre deniegan por defecto. | Resolver y todas las RPC protegidas. | Pruebas de fallo inducido confirman que no se ejecutan mutaciones ni se crean recursos. |
| O-05 | P1 | Revisar las mutaciones servidas por GET y las escrituras de perfil para que sigan autorización y semántica HTTP adecuadas. | `get-bakery-state` / refresh; `update-player-profile`. | No hay ruta de escritura que omita autorización transaccional; lecturas no producen efectos no documentados. |

## 5. P2 — después de asegurar la beta pequeña

- Métricas agregadas de altas, sesiones activas, errores, latencia, límites de frecuencia y uso de recursos, sin rastrear innecesariamente a familiares.
- Alertas de capacidad/coste y procedimiento de degradación segura.
- Revisión de límites globales y limpieza programada de sesiones/contadores.
- Pruebas de carga por encima de diez usuarios solo en un entorno separado y cuando exista una necesidad real.
- Revisión periódica de permisos, dependencias y superficie administrativa.

No se deben introducir mecanismos que bloqueen por IP a familiares ni que requieran compartir información sensible para participar.

## 6. Plan de pruebas de aceptación — PostgreSQL local desechable

**Condición previa:** no ejecutar hasta que el usuario autorice expresamente una fase de pruebas local y se haya demostrado que la conexión apunta a una instancia desechable, sin credenciales ni datos de producción. No usar Supabase remoto para estas pruebas.

### T-01 — Denegación antes de crear recursos

- Identidad Telegram válida pero sin invitación.
- Invitación inexistente, revocada, duplicada o en estado desconocido.
- Error/timeout al consultar invitación.
- **Esperado:** no aparece jugador nuevo, wallet, inventario, pedidos, ledger ni sesión; no se consume cupo de forma permanente.

### T-02 — Bootstrap autorizado e idempotente

- Invitación válida en estado `invited`.
- Ejecutar bootstrap una vez y repetir la solicitud con la misma identidad/reintento.
- Interrumpir cada etapa antes del commit.
- **Esperado:** una sola plaza, un solo jugador, recursos inicializados una sola vez y una sesión válida; fallo intermedio revierte todo.

### T-03 — Límite global diez bajo concurrencia

- Crear nueve plazas ocupadas y lanzar simultáneamente varias solicitudes de invitación/activación.
- Repetir desde cero con diez plazas ocupadas.
- **Esperado:** como máximo diez invitaciones más jugadores activos en el sentido definido; ninguna carrera crea la plaza once. Invitación pendiente reserva plaza.

### T-04 — Revocación e invalidación completa

- Jugador con varias sesiones activas.
- Revocar mientras se presentan todas las sesiones, una a una y en paralelo.
- Repetir la revocación y simular pérdida de respuesta.
- **Esperado:** tras commit, ninguna sesión antigua resuelve; la revocación repetida es idempotente; el cupo se libera solo tras invalidar todas las sesiones.

### T-05 — Carrera bootstrap contra revocación

- Con dos conexiones independientes, pausar bootstrap después de adquirir el bloqueo común y lanzar revocación.
- Repetir invirtiendo el orden: revocación adquiere primero y luego se lanza bootstrap.
- **Esperado:** el orden de commit queda serializado. Si revocación gana, bootstrap no crea recursos/sesión; si bootstrap gana, la revocación espera y luego invalida la sesión creada.

### T-06 — Carrera mutación contra revocación

Ejecutar para cada familia de mutaciones: compra de harina, producción, entrega de pedido, marketplace publicar/cancelar/comprar y actualización de perfil.

- Lanzar mutación y revocación en ambas secuencias.
- **Esperado:** una mutación que obtiene primero el bloqueo puede confirmar antes de revocar; si revocación confirma primero, la mutación falla sin cambios. Ninguna escritura confirma después del commit de revocación.

### T-07 — Marketplace entre dos jugadores

- Compra P2P con revocación concurrente del vendedor.
- Compra P2P con revocación concurrente del comprador.
- Dos compras concurrentes sobre una publicación; publicación/cancelación compitiendo con compra.
- Ejecutar pares de transacciones con IDs de jugador en orden inverso.
- **Esperado:** no hay saldo creado/perdido, doble venta, saldo negativo ni acreditación posterior a revocación; sin deadlocks persistentes.

### T-08 — Rollback e invariantes económicas

- Forzar fallo después de cada escritura crítica: débito, crédito, ledger, inventario, publicación, sesión e invitación.
- **Esperado:** rollback completo de la transacción; saldos, inventario, estado de publicación, sesiones y cupo conservan invariantes.

### T-09 — Permisos y superficie administrativa

- Intentar invocar cada función administrativa como jugador, usuario no autenticado y administrador autorizado.
- Revisar grants efectivos en la base local y llamadas desde Edge Functions.
- **Esperado:** solo el administrador autorizado puede gestionar invitaciones; funciones internas no son accesibles por roles públicos; no hay privilegios excesivos.

### T-10 — Regresión de operaciones existentes

- Ejecutar pruebas actuales de producción, pedidos, inventario, ledger y marketplace.
- Comparar resultados previos y posteriores con fixtures sintéticos.
- **Esperado:** los controles de beta no alteran indebidamente el flujo económico permitido; las operaciones existentes siguen siendo idempotentes y transaccionales.

### T-11 — Integración Telegram en entorno privado

Solo después de pasar T-01 a T-10 y con autorización específica para una prueba integrada:

- Android y iOS, abrir Mini App desde Telegram, iniciar sesión, refrescar, cerrar/reabrir, perder red, volver a conectar y revocar.
- **Esperado:** acceso solo a invitados, recuperación controlada, ninguna sesión revocada continúa operando, sin exposición pública ni errores visuales críticos.

## 7. Puertas de aceptación

| Puerta | Requisitos para pasar | Estado actual |
|---|---|---|
| G0 — diseño | Modelo de invitaciones, transiciones, cupo, administrador y orden de bloqueos revisados. | Parcial: hay propuestas documentales; quedan decisiones de implementación. |
| G1 — implementación | C-01 a C-11 implementados en rama aislada y revisados; ninguna apertura pública. | No iniciado / no verificado. |
| G2 — pruebas locales | T-01 a T-10 pasan en PostgreSQL desechable con evidencia reproducible. | No ejecutado. |
| G3 — integración privada | Configuración Telegram y entorno aislado confirmados; T-11 pasa. | No verificado. |
| G4 — autorización de beta | Revisión final, mecanismo de pausa/revocación probado y aprobación expresa antes de invitar. | Cerrada. |

## 8. Dependencias y orden de trabajo recomendado

1. Cerrar diseño de estados de invitación, cupo, administración y auditoría.
2. Completar el grafo real de bloqueos y fijar el orden compatible para todos los RPC.
3. Diseñar bootstrap y revocación transaccionales como contratos únicos.
4. Diseñar autorización transaccional compartida para cada mutación y resolver de sesión.
5. Corregir marketplace P2P y helpers de wallet/inventario.
6. Implementar la superficie administrativa mínima y segura.
7. Ejecutar T-01 a T-10 en entorno local desechable.
8. Solo después, revisar configuración Telegram y ejecutar T-11 con autorización expresa.
9. Mantener la beta cerrada hasta la aprobación G4.

No conviene empezar por el panel administrativo o la interfaz de invitación: primero debe existir el contrato seguro de servidor y cupo.

## 9. Límites y estado de esta matriz

- Solo consolida resultados de lectura estática y propuestas documentales.
- No se ha modificado código, SQL, migraciones, UI, configuración de bot, token, wallets ni partida.
- No se ha consultado Supabase remoto ni ejecutado pruebas.
- No se ha verificado el deployment actual ni el recorrido real de Telegram.
- No se han creado invitaciones ni añadido datos de familiares.
- Esta matriz no aprueba precios, economía, recetas ni cambios visuales.
- No se debe hacer merge, desplegar producción ni abrir la beta por el hecho de que exista este documento.

**Conclusión:** la prioridad inmediata es convertir el contrato de invitaciones/cupo y el contrato de concurrencia/autorización en una implementación verificable, pero la implementación queda fuera de esta tarea documental. La beta privada de Bakery Dulce Linaje M&R, con máximo diez familiares, permanece cerrada hasta superar G0–G4.


## Addendum de coherencia P0 — estados y bootstrap — 23 de diciembre de 2026

**Este addendum prevalece sobre cualquier frase incompatible en esta matriz.**

La máquina de estados autorizada para el diseño es:
- `invited`: reserva plaza; no puede iniciar sesión, hacer bootstrap ni crear jugador/recursos.
- `active`: única condición de invitación que permite bootstrap y juego.
- `revoked`: no permite acceso; libera plaza solo después de invalidar todas las sesiones en el mismo commit.

La transición `invited → active` requiere acción administrativa explícita autenticada. El bootstrap acepta solo `active` y nunca activa invitaciones. Por tanto, T-02 debe usar invitación ya `active`; T-01 debe añadir explícitamente que `invited` no crea jugador, wallet, inventario, pedidos, ledger ni sesión. La matriz de cupo cuenta `invited + active`, ambas reservan plaza.

El bloqueo global se usa para crear/re-invitar y liberar plazas. Bootstrap de invitación activa no necesita bloquear el contador global: debe serializarse con revocación bloqueando invitación y jugador en el orden común. Activación administrativa puede usar el lock global por uniformidad, aunque no cambia el total.

Una identidad revocada solo puede volver mediante nueva invitación administrativa explícita, una única plaza vigente y cupo libre. La autenticación administrativa independiente es una decisión P0 aún pendiente.

El orden de locks propuesto no se considera listo para implementar hasta reconciliarlo con advisory locks, triggers y todas las RPC existentes, incluyendo marketplace. No se han ejecutado pruebas ni implementado cambios.
