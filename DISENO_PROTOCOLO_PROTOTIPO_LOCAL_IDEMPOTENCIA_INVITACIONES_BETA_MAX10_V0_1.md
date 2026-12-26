# Diseño del protocolo de prototipo local — idempotencia de invitaciones beta máximo 10

**Fecha:** 26 de diciembre de 2026  
**Proyecto:** Bakery Dulce Linaje M&R  
**Rama:** docs/catalogo-recetas-ficticias-v0-1  
**Estado:** plan de diseño; no autorizado para ejecución y no implementado.

## 1. Objetivo

Preparar un experimento transaccional mínimo para resolver los riesgos abiertos de ADM-B12 antes de diseñar migraciones reales:
- misma clave concurrente usada contra objetivos distintos;
- replay exacto después de transiciones posteriores;
- serialización de transiciones por generación;
- coordinación de locks de idempotencia, cupo e invitación;
- rollback por fallo de auditoría y timeout/commit ambiguo.

El prototipo no debe conectarse a Supabase remoto, al repositorio de producción, a Telegram, Auth real, Vercel ni servicios externos. Su única finalidad será evaluar semántica PostgreSQL con fixtures sintéticos.

**No ejecutar hasta recibir autorización específica.** Este documento no crea base local, archivos de migración ni pruebas.

## 2. Alcance mínimo del modelo sintético

Tablas de laboratorio propuestas:
- `lab_beta_capacity`: una sola fila con capacidad 10;
- `lab_beta_invitations`: UUID interno, identidad sintética no derivada de Telegram, estado, generación y timestamps;
- `lab_idempotency_requests`: actor sintético, operación, digest HMAC ficticio/determinista de test, fingerprint, resultado, event_id y timestamps;
- `lab_invitation_events`: invitación, generación, tipo, actor, referencia a solicitud idempotente y resultado;
- `lab_sessions`: sesiones sintéticas revocables para verificar revocación atómica.

No copiar tablas reales, dumps, usuarios, identidades, wallets, inventarios ni datos de familiares. No incluir secretos reales; la clave HMAC de prueba será efímera y generada solo dentro del entorno desechable.

## 3. Dos estrategias que debe comparar el prototipo

### A. Evento como registro de idempotencia

La fila de evento de éxito conserva digest y fingerprint. Se prueba:
- lookup inicial;
- locks de capacidad/invitación;
- transición;
- inserción de evento con índice único;
- manejo de conflicto de unicidad para revertir completamente la transición perdedora.

Ventaja: menos entidades. Riesgo: una solicitud concurrente con la misma clave contra otra invitación puede llegar a competir por la unicidad después de haber tomado locks distintos; el tratamiento del error y rollback debe ser explícito.

### B. Registro/claim idempotente dentro de la transacción

Una tabla separada de solicitudes usa índice único por actor + operación + digest. La solicitud se reclama dentro de la misma transacción antes de locks de cupo/invitación:
1. Insertar claim con fingerprint canónico.
2. Si el índice único detecta claim existente, esperar la transacción concurrente y leer el resultado comprometido.
3. Fingerprint igual: devolver resultado previo sin mutación/evento.
4. Fingerprint distinto: conflicto genérico, sin revelar objetivo.
5. Si el claim es nuevo, continuar a locks y transición.
6. Guardar resultado mínimo y referencia del evento en el mismo commit que mutación y auditoría.

Ventaja: serializa solicitudes con la misma clave antes de que puedan tomar locks de objetivos distintos. Si la transacción propietaria revierte, el claim también desaparece y el reintento puede reclamar la clave. Coste: tabla y ciclo de vida adicional; la fila completada debe ser inmutable tras commit y retenerse el tiempo necesario para idempotencia.

**Hipótesis preferida para el prototipo:** probar B primero y A como comparación. No se selecciona arquitectura definitiva por adelantado.

## 4. Orden candidato de locks a medir

Para la estrategia B:
1. autenticación/permiso sintéticos (fuera de locks de negocio);
2. claim idempotente único;
3. lock singleton de cupo cuando la operación reserva/libera plaza;
4. lock de fila de invitación;
5. lock de sesiones/advisory y jugador sintético cuando se prueba revocación;
6. cambios de estado, sesiones, evento y resultado idempotente;
7. commit.

Activación puede omitir cupo porque no cambia plazas, pero conserva claim idempotente antes del lock de invitación.

Este orden es **hipótesis de laboratorio**, no orden aprobado. Debe contrastarse con el grafo de locks del ciclo principal sin marketplace, triggers y helpers. No agregarlo al diseño productivo hasta verificar que todos los callers siguen el mismo orden.

## 5. Semántica de claim y resultados

Campos sintéticos mínimos:
- actor_id no nulo;
- operation_code cerrado;
- key_digest de prueba;
- request_fingerprint;
- outcome_code cerrado;
- event_id nullable;
- created_at/completed_at.

El claim se inserta y completa dentro de una sola transacción. No debe existir un estado pendiente comprometido visible para otras sesiones. El valor original de la clave nunca se almacena.

Resultados:
- éxito: resultado y event_id comprometidos junto a transición;
- replay exacto: devuelve resultado comprometido anterior;
- misma clave/fingerprint diferente: conflicto, sin mutación;
- conflicto determinista de estado/generación/cupo: evaluar si se almacena como resultado terminal de idempotencia o si la transacción revierte. La elección debe ser consistente y probada; si se guarda, no se crea evento de éxito;
- fallo transitorio, auditoría, sesión o DB: rollback completo del claim y de toda mutación; misma clave reintentable;
- actor no autorizado: denegación antes de reclamar clave, sin revelar resultado.

No cachear en claim mensajes de error internos ni datos personales. No registrar intentos fallidos con el mismo mecanismo transaccional de éxito; diagnósticos pertenecen al canal separado.

## 6. Matriz experimental

| Caso | Concurrencia | Resultado esperado |
|---|---|---|
| Misma clave y fingerprint, mismo objetivo | 2 sesiones | Una mutación/evento; segundo obtiene replay |
| Misma clave, distinto objetivo | 2 sesiones | Una operación puede confirmar; la otra recibe conflicto sin mutar |
| Misma clave, distinta generación | 2 sesiones | Conflicto; nunca opera sobre ciclo nuevo |
| Claves distintas, misma activación | 2 sesiones | Una transición; la otra conflicto de estado |
| Claves distintas, reinvitación simultánea | 2 sesiones | Un incremento y una reserva como máximo |
| Reintento de activación tras revocación | Secuencial | Devuelve resultado histórico; no reactiva |
| Reintento de revocación tras reinvitación | Secuencial | Devuelve resultado de generación anterior; no libera plaza nueva |
| Fallo de auditoría | Inyectado | Rollback de transición, claim, sesiones y cupo |
| Fallo de invalidación de sesión | Inyectado | Revocación no confirma ni libera plaza |
| Deadlock/serialization | Inducido | Reintento interno acotado o error transitorio; misma clave |
| Commit confirmado, respuesta perdida | Simulado | Replay devuelve resultado confirmado |
| Actor revocado repite clave | Secuencial | Denegación antes de consultar resultado |
| Clave HMAC de prueba rota | Secuencial | Lookup compatible durante ventana definida, sin duplicado |
| Restauración/purga | Secuencial | No resucitar claims/eventos vencidos si se incluye prueba de retención |

## 7. Evidencia requerida

Para cada caso:
- SQL exacto del fixture;
- número de sesiones concurrentes y barreras de sincronización;
- resultado de cada transacción;
- filas finales de invitaciones, cupo, sesiones, claims y eventos;
- evidencia de que no hubo más de una mutación/evento;
- locks/errores SQL pertinentes redactados;
- confirmación de que el entorno no tuvo conexión externa.

Los estados de aceptación serán PASS, FAIL, BLOCKED o NOT RUN. No inferir PASS de una inspección estática.

## 8. Puertas de seguridad antes de ejecución

No iniciar hasta que se autorice expresamente y se verifique:
- runtime/base de datos PostgreSQL desechable;
- URL y credenciales remotas ausentes, no solo “no usadas”;
- red externa bloqueada para el proceso;
- fixtures completamente sintéticos;
- ausencia de secretos reales;
- script de recreación/destrucción del entorno;
- límites de recursos y tiempo;
- ninguna ruta de ejecución en CI ni GitHub Actions;
- no tocar rama preview, Supabase remoto, bot, PAN ni producción.

Si no puede demostrarse el aislamiento, el prototipo no se ejecuta.

## 9. Fuera de alcance

No implementar tablas reales, migraciones, Edge Functions, RPC, RLS/GRANT, panel admin, Auth/MFA, bot, invitaciones reales, cambios a jugadores, cambios económicos ni marketplace. No merge, preview, deployment o pruebas remotas.

## 10. Decisiones pendientes

- Seleccionar A o B después de medir y revisar el grafo de locks.
- Decidir si conflictos deterministas se almacenan como resultado terminal idempotente.
- Definir retención del registro idempotente y compatibilidad de rotación HMAC.
- Confirmar constraint única adicional por invitación/generación/event_type.
- Definir límites de reintento interno y errores HTTP finales.
- Obtener autorización específica antes de ejecutar el laboratorio.

## 11. Estado operativo

Solo diseño documental. No se creó entorno, base, código, SQL, migración ni test. No se accedió a Supabase remoto, Auth, Telegram, Vercel, CI o producción. No se generaron claves reales ni invitaciones. La beta familiar permanece cerrada.
