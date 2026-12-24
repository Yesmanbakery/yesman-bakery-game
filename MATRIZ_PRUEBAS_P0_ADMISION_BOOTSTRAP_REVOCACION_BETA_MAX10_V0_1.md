# Matriz ejecutable propuesta de pruebas P0 — admisión, bootstrap y revocación beta máximo 10

**Proyecto:** Bakery Dulce Linaje M&R  
**Fecha:** 24 de diciembre de 2026  
**Rama de código de referencia:** `fix/telegram-resource-feedback-visual-v2`  
**Commit de referencia:** `42a03ef8e2af8bf67fdafe22ec04995008ff2abc`  
**Estado:** diseño de pruebas; no ejecutadas. Requiere PostgreSQL local desechable y autorización específica antes de ejecutar.

## 1. Condiciones del banco de pruebas

- Base de datos local desechable creada desde el commit y migraciones exactas que se vayan a probar.
- Demostrar que no hay conexión a Supabase remoto, proyecto compartido, producción ni datos personales.
- Fixtures sintéticos: identidades Telegram ficticias, jugadores, invitaciones, administradores y sesiones.
- Dos o más conexiones PostgreSQL independientes para casos concurrentes.
- Reloj controlable o timestamps explícitos donde aplique.
- Capturar estado antes/después: invitaciones, sesiones, jugadores, wallet, inventario, pedidos, producción, ledger, XP y eventos de auditoría.
- Cada caso debe poder repetirse con idempotencia y dejar la base limpia/recreable.
- No usar secretos, tokens reales, IDs Telegram reales, wallets ni PAN.

## 2. Matriz de aceptación

| ID | Escenario | Acción / concurrencia | Resultado obligatorio |
|---|---|---|---|
| P0-01 | Cupo completo | Crear la invitación número 11 | Rechazo; máximo 10 entre invited + active |
| P0-02 | Última plaza concurrente | Dos admins reservan la plaza 10 simultáneamente | Una sola operación confirma; nunca 11 |
| P0-03 | Identidad duplicada | Crear invitación para identidad invited/active | No crea segunda fila ni consume otra plaza |
| P0-04 | Re-invitación | Revoked → invited | Misma fila, generación incrementada, evento nuevo; no sesión ni acceso |
| P0-05 | Sesiones antiguas | Re-invitar identidad con sesiones previamente revocadas | Ninguna sesión antigua vuelve a funcionar |
| P0-06 | Bootstrap invited | Login Telegram sintético para invitación invited | Denegación antes de upsert/recursos/sesión |
| P0-07 | Bootstrap revoked | Login para invitación revoked | Denegación; ningún recurso ni sesión |
| P0-08 | Bootstrap active | Login autorizado | Jugador, wallet, inventario, pedidos y sesión se crean en una transacción |
| P0-09 | Bootstrap repetido | Repetir login válido | No duplica grant, inventario inicial ni pedidos iniciales |
| P0-10 | Activación concurrente | Activar mientras se revoca la misma invitación | Estado final serializable; no queda active con sesiones inválidas |
| P0-11 | Revocación vs bootstrap | Revocar mientras otra conexión intenta bootstrap | Después del commit de revocación no existe sesión utilizable |
| P0-12 | Revocación vs compra | Revocar mientras compra harina | La operación se serializa; no muta después de revocación |
| P0-13 | Revocación vs producción | Revocar mientras enqueue/refresh | No se confirma producción ni refresh protegido después de revocación |
| P0-14 | Revocación vs fulfillment | Revocar mientras entrega pedido | Pedido, inventario, wallet, ledger y XP revierten o se serializan antes de revocación |
| P0-15 | Revocación vs perfil | Revocar mientras se cambia perfil | Perfil no se actualiza tras revocación |
| P0-16 | Fallo auditoría | Forzar error al insertar evento | Rollback total; plaza sigue reservada y sesiones mantienen estado previo |
| P0-17 | Fallo invalidación | Forzar error revocando una sesión | Rollback total; no cambia invitación ni libera plaza |
| P0-18 | Admin revocado | JWT anterior de principal revocado | Todas las RPC administrativas deniegan al consultar estado vigente |
| P0-19 | Actor falsificado | Enviar actor_id distinto al JWT | Se ignora/rechaza; actor real se deriva de auth.uid() |
| P0-20 | MFA ausente o antiguo | Invocar RPC administrativa sin MFA requerido/frescura | Denegación por defecto |
| P0-21 | Idempotencia | Repetir operación con misma clave y misma huella | Devuelve resultado confirmado sin duplicar efectos |
| P0-22 | Conflicto idempotencia | Reusar clave con otro objetivo/huella | Rechazo sin mutación |
| P0-23 | Grants cliente | Intentar DML y EXECUTE desde anon/authenticated | Denegación conforme a matriz de permisos |
| P0-24 | Helper privilegiado | Intentar mutar wallet/inventario sin lock jugador/invitación | No hay vía ejecutable que omita puerta de autorización |
| P0-25 | Helpers de bootstrap | Invocar wallet/inventario/pedidos fuera del bootstrap | Helpers internos no accesibles como operaciones independientes |
| P0-26 | Ledger | Forzar fallo al escribir ledger/trigger | Transacción de compra/producción/fulfillment revierte completa |
| P0-27 | Logout voluntario | Logout de una sesión | Solo el token presentado queda revocado |
| P0-28 | Revocación administrativa | Revocar invitación con varias sesiones activas | Todas las sesiones se invalidan antes de liberar plaza |
| P0-29 | Límite sesiones | Crear seis sesiones concurrentes para mismo jugador | Nunca más de cinco sesiones activas |
| P0-30 | Lock graph | Repetir concurrencia cruzada entre compra, producción, fulfillment y revocación | Sin deadlock persistente; errores transitorios solo reintentan operaciones idempotentes |
| P0-31 | Refresh vía GET | Solicitar estado mientras invitación cambia a revoked | Refresh mutador valida invitación dentro de su transacción y no deja cambios posteriores |
| P0-32 | Trigger XP/inputs | Fallar trigger de producción o XP | Rollback del trabajo/pedido, inventario, ledger y progreso |

## 3. Reglas para clasificar resultados

- **PASS:** el resultado observado coincide con el resultado obligatorio y los invariantes de saldo, inventario, sesiones y cupo se mantienen.
- **FAIL:** cualquier estado parcial, acceso no autorizado, duplicación, saldo/inventario inconsistente, sesión superviviente o cupo superior a diez.
- **BLOCKED:** el caso no puede ejecutarse porque la implementación, entorno local, grants o fixture todavía no existe. BLOCKED no equivale a PASS.
- **NOT RUN:** no se ha ejecutado. No convertir documentación o revisión estática en resultado de prueba.

## 4. Orden recomendado de ejecución

1. Esquema, constraints, grants, owners y RLS.
2. Ciclo de invitación/cupo/idempotencia.
3. Bootstrap y creación de sesión.
4. Revocación total y carreras con bootstrap.
5. Helpers wallet/inventario/pedidos y ledger.
6. Compra de harina, producción, fulfillment y triggers.
7. Refresh GET, perfil y logout.
8. Concurrencia cruzada, deadlocks, reintentos y rollback.
9. Regresión del ciclo principal sin marketplace.
10. Recorrido real de Telegram móvil después de superar pruebas locales.

## 5. Puertas de ejecución

Esta matriz no autoriza ejecutar pruebas ni iniciar Supabase local. Antes de cualquier ejecución se requiere:
- autorización específica del usuario para la fase de pruebas locales;
- entorno local desechable accesible;
- prueba documentada de que no hay enlace remoto;
- revisión de migraciones exactas y estado limpio;
- datos sintéticos;
- procedimiento de destrucción/recreación de la base local.

No ejecutar Actions, preview, deploy, Supabase remoto, migraciones compartidas ni pruebas contra beta real.

## 6. Estado

Matriz documental preparada; los 32 casos están NOT RUN. No se modificó código, SQL, UI, Edge Functions, Supabase remoto, bot, PAN, wallets, rama preview ni deployment. No se crearon administradores/invitaciones, no hubo merge.

**Conclusión:** esta matriz define qué significa superar P0. La beta familiar sigue cerrada hasta que los casos aplicables pasen en entorno aislado y el recorrido real de Telegram esté verificado.
