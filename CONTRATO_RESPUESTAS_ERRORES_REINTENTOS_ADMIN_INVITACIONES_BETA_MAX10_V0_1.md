# Contrato de respuestas, errores y reintentos — administración de invitaciones beta máximo 10

**Fecha:** 26 de diciembre de 2026  
**Proyecto:** Bakery Dulce Linaje M&R  
**Rama:** docs/catalogo-recetas-ficticias-v0-1  
**Estado:** propuesta documental; no aprobada ni implementada.

## 1. Objetivo

Definir respuestas estables y seguras para el panel mínimo de invitaciones: consultar cupo, crear, activar y revocar. Evitar filtraciones de identidad, reintentos inseguros y confusión entre conflictos de estado y fallos transitorios.

## 2. Sobre común de respuesta

Toda respuesta incluye solo:
- código estable allowlisted;
- mensaje breve y genérico orientado a la acción;
- correlation/request ID aleatorio;
- resultado mínimo autorizado, solo en éxito.

No incluir:
- Telegram ID, username, correo, nombre o datos de otros participantes;
- clave idempotente original, digest, fingerprint o secretos HMAC;
- JWT, cookies, initData, MFA claims, códigos TOTP o credenciales;
- SQL, nombres de tablas/columnas internas, stack traces, mensajes del proveedor o payloads;
- estado de otra identidad o detalle que permita enumerar invitados.

El cliente no decide si repetir la operación basándose en texto libre; interpreta códigos cerrados.

## 3. Catálogo propuesto

| Código | HTTP orientativo | Significado | Comportamiento cliente |
|---|---:|---|---|
| AUTH_REQUIRED | 401 | No existe sesión administrativa válida | Volver a autenticación; no repetir automáticamente |
| AUTH_STEP_UP_REQUIRED | 403 | MFA/frescura requerida o insuficiente | Completar paso de autenticación; no crear nueva operación |
| PERMISSION_DENIED | 403 | Actor autenticado sin capacidad vigente | Detener; no revelar permiso interno ni objetivo |
| REQUEST_INVALID | 400 | Formato/campos inválidos | Corregir solicitud; no reintentar igual |
| INVITATION_UNAVAILABLE | 404 | Objetivo no disponible para esa operación o no visible | No revelar si existe otra identidad; verificar por flujo autorizado |
| INVITATION_STATE_CONFLICT | 409 | Estado actual no permite la transición solicitada | Actualizar estado mediante consulta autorizada; no reintentar automáticamente |
| GENERATION_CONFLICT | 409 | La generación esperada ya no coincide | Actualizar vista; no aplicar la acción sobre otra generación |
| IDEMPOTENCY_KEY_CONFLICT | 409 | Misma clave usada con fingerprint diferente | No reutilizar la clave; investigar solicitud original; no mostrar su objetivo |
| BETA_CAPACITY_REACHED | 409 | No hay plaza disponible para crear/reinvitar | No reintentar automáticamente; consultar cupo |
| RATE_LIMITED | 429 | Límite temporal alcanzado | Respetar Retry-After; conservar misma clave para la misma operación |
| TEMPORARY_FAILURE | 503 | Fallo transitorio sin resultado confirmado disponible | Reintentar la misma operación con la misma clave |
| AUDIT_UNAVAILABLE | 503 | No se pudo completar el evento obligatorio | Mutación revertida; reintentar misma operación y misma clave |
| INTERNAL_ERROR | 500 | Fallo inesperado | Mensaje genérico; misma clave solo si el servidor no confirmó resultado |

Los códigos HTTP son orientativos y deben confirmarse al implementar la API. El cuerpo no debe distinguir causas internas sensibles.

## 4. Reintento idempotente exacto

Si el actor sigue autenticado, MFA reciente y permiso vigente, y el servidor encuentra el mismo actor + tipo de operación + digest con fingerprint idéntico:
- devolver el resultado mínimo de la operación previamente confirmada;
- indicar opcionalmente `replayed: true`;
- no ejecutar la mutación otra vez;
- no crear otro evento;
- no volver a exigir que el estado actual siga igual al estado anterior de la operación;
- no exponer información de identidad adicional.

El resultado repetido debe ser equivalente en contenido seguro al resultado original. El status HTTP puede normalizarse a 200 en replay, sin alterar el resultado lógico.

## 5. Clave reutilizada con otra huella

Si el mismo actor + operación + digest aparece con otro fingerprint:
- devolver `IDEMPOTENCY_KEY_CONFLICT`;
- no ejecutar ni revertir ninguna transición existente;
- no revelar objetivo, generación ni fingerprint originales;
- registrar únicamente un diagnóstico redactado si el canal separado está disponible.

El cliente no debe generar automáticamente una nueva clave para “arreglar” el conflicto: podría convertir un reintento ambiguo en una segunda operación. Se requiere reconciliar el resultado mediante consulta administrativa autorizada.

## 6. Conflictos de estado y generación

Si no existe resultado idempotente previo:
- comprobar estado y generación esperados bajo los locks de la operación;
- si el estado no permite transición, devolver `INVITATION_STATE_CONFLICT`;
- si la generación cambió, devolver `GENERATION_CONFLICT`;
- no mutar ni registrar un evento de éxito;
- no devolver identificadores Telegram, datos personales ni valores internos innecesarios.

Un conflicto no se soluciona repitiendo la misma operación con una clave nueva sin revisar el estado. Para una operación lógica nueva después de una transición real, se usa una clave nueva solo después de consultar y confirmar el estado autorizado.

## 7. Fallos transitorios, rollback y reintentos

- Fallo antes del commit: no hay mutación, evento de éxito ni resultado idempotente confirmado.
- Fallo de auditoría obligatoria o invalidación de sesiones: rollback total.
- Deadlock/serialization failure: el servidor puede reintentar internamente un número acotado de veces, siempre dentro de la misma solicitud idempotente y transacción nueva; si se agota, devolver fallo transitorio.
- Timeout ambiguo para el cliente: conservar la misma clave y repetir la misma operación; el servidor busca primero el resultado confirmado.
- No cambiar clave ante timeout, error 5xx o respuesta perdida.
- Una clave nueva representa una operación lógica nueva, no un reintento.

No devolver mensajes de base de datos ni afirmar que hubo rollback si no se sabe que la transacción no confirmó. Si el resultado es ambiguo, el cliente reintenta con la misma clave y el servidor reconcilia mediante el registro idempotente.

## 8. Autorización y privacidad

Autenticar actor, comprobar sesión vigente, MFA y permiso actual antes de devolver cualquier resultado idempotente. Conocer una clave no otorga acceso al resultado. Los errores de autorización son genéricos y no confirman existencia de una invitación.

La consulta de cupo y estado también requiere permiso vigente. El panel no debe ofrecer búsqueda abierta por Telegram ID ni enumeración de identidades. La operación de invitación debe trabajar con una referencia validada por un flujo de asociación independiente.

## 9. Telemetría y auditoría

Los errores no se agregan a la tabla transaccional de eventos de éxito si la mutación revierte. Si se habilita un canal de seguridad separado, solo registra:
- correlation_id;
- código allowlisted;
- entorno y hora UTC;
- actor interno solo si se resolvió con seguridad;
- categoría de operación, sin objetivo personal cuando no sea necesario.

Nunca registrar request body completo, clave original, digest/fingerprint, tokens, initData, claims, datos personales ni mensajes del proveedor.

## 10. Casos de aceptación futuros

Todos NOT RUN:
- exact replay devuelve resultado previo y un solo evento;
- clave reutilizada con otra huella devuelve conflicto sin revelar el objetivo original;
- conflicto de estado no muta ni crea evento;
- conflicto de generación no aplica la acción al ciclo actual;
- timeout seguido de mismo request key no duplica efecto;
- 5xx ambiguo se reconcilia con misma clave;
- fallo de auditoría devuelve error genérico y rollback completo;
- actor sin permiso no puede consultar resultado idempotente;
- errores no contienen identidad, secretos, SQL ni payload;
- rate limit conserva el mismo identificador de operación;
- no se crea automáticamente una clave nueva ante un conflicto.

## 11. Decisiones pendientes

- Confirmar códigos y status HTTP al diseñar la API.
- Definir si el flujo de asociación de identidad usa referencia opaca o token de un solo uso.
- Confirmar la vía separada de telemetría y su retención.
- Probar timeout ambiguo, deadlocks, concurrencia, rollback y respuesta repetida.
- Definir procedimiento administrativo de reconciliación de una clave conflictiva.

## 12. Estado operativo

Solo documentación en rama aislada. No se modificó código, SQL, migraciones, UI, Edge Functions, Auth, Supabase remoto, Telegram, preview ni deployment. No se ejecutaron pruebas. No se crearon cuentas, invitaciones, claves ni secretos. La beta familiar continúa cerrada.
