# Matriz de campos por evento de auditoría de invitaciones — beta máximo 10

**Fecha:** 25 de diciembre de 2026  
**Proyecto:** Bakery Dulce Linaje M&R  
**Rama:** docs/catalogo-recetas-ficticias-v0-1  
**Estado:** diseño documental; no aprobado ni implementado.

## 1. Propósito

Convertir el contrato de auditoría de invitaciones en un catálogo mínimo por evento. Complementa POLITICA_PROPUESTA_MINIMIZACION_RETENCION_ELIMINACION_AUDITORIA_BETA_MAX10_V0_1.md; no crea esquema ni autoriza recopilar datos reales.

## 2. Sobre de evento común

| Campo | Requerido | Definición |
|---|---|---|
| event_id | Sí | UUID/ID aleatorio único |
| occurred_at | Sí | Hora UTC generada por servidor |
| event_type | Sí | Código fijo allowlisted |
| actor_principal_ref | Sí en operación autenticada | Referencia interna seudónima del principal autenticado, nunca actor_id del cliente |
| target_invitation_ref | Según evento | Referencia interna opaca de invitación; null solo cuando no aplica |
| invitation_generation | Según evento | Entero/ciclo lógico para distinguir reinvitaciones |
| action_result | Sí | Código cerrado: success; no texto libre |
| reason_code | Cuando aplique | Categoría cerrada, nunca explicación libre |
| idempotency_fingerprint | En mutaciones | HMAC/huella protegida de la clave, nunca valor original |
| correlation_id | Sí | ID aleatorio que enlaza trazas redactadas |
| policy_version | Sí | Versión del contrato/reglas aplicadas |
| environment | Sí | Etiqueta lógica no secreta del entorno |

No añadir nombre, correo, teléfono, Telegram ID, username, foto, IP completa, user-agent completo, payload, token o secreto. La referencia interna no debe ser derivable públicamente del identificador Telegram.

## 3. Catálogo de eventos

| Evento | Actor | Objetivo | Generación | Idempotencia | Resultado y datos adicionales mínimos |
|---|---|---|---|---|---|
| invitation.created | Admin autenticado | Nueva invitación interna | Inicial | Obligatoria | success; reserva de plaza confirmada |
| invitation.activated | Admin autenticado | Invitación interna | Actual | Obligatoria | success; transición invited → active |
| invitation.revoked | Admin autenticado | Invitación interna | Actual | Obligatoria | success; revocación y sesiones invalidadas confirmadas |
| invitation.reinvited | Admin autenticado | Misma fila interna | Nueva | Obligatoria | success; ciclo nuevo y sesiones anteriores no reactivadas |
| invitation.capacity.read | Admin autenticado | No aplica | No aplica | No | Resultado; registrar solo si la consulta es privilegiada/sensible, sin snapshot de identidades |
| invitation.status.read | Admin autenticado | Invitación interna | Actual | No | Resultado; evitar registrar valores de atributos personales |
| admin.auth.denied | Si existe principal resuelto, ref interno; si no, null | No aplica | No aplica | No | Código cerrado de denegación; no guardar credenciales ni tokens |
| admin.permission.denied | Principal interno | Operación/objetivo minimizado | Si aplica | No | Código de permiso ausente o política; no revelar claims/payload |
| admin.principal.suspended | Principal que ejecuta | Principal objetivo interno | No aplica | Obligatoria | Revocación/suspensión confirmada |
| admin.principal.restored | Dos principales aprobadores | Principal objetivo interno | No aplica | Obligatoria | Referencias de ambos aprobadores; aprobación independiente |
| admin.permission.changed | Dos principales aprobadores | Principal/permiso interno | No aplica | Obligatoria | Capacidad anterior/nueva como códigos; ambos actores |
| audit.read | Admin autorizado | Clase/rango consultado | No aplica | No | Motivo categorizado y resultado; no copiar contenido leído |
| audit.export | No habilitado en MVP | Alcance interno | No aplica | Si se habilita en futuro | Fuera del alcance inicial; exige aprobación, destino autorizado, expiración y evento propio |

## 4. Semántica transaccional y fallos

### 4.1 Operaciones confirmadas

La mutación de invitación, cambio de estado/cupo, invalidación de sesiones requerida, registro de idempotencia y evento de auditoría deben confirmarse en una sola transacción lógica. Si el evento obligatorio no puede escribirse, la operación se revierte.

### 4.2 Operaciones rechazadas o fallidas

Una transacción que revierte no puede conservar su fila de auditoría transaccional dentro de esa misma transacción. No afirmar que un evento rollback sobreviva al rollback.

Para diagnóstico de rechazos/fallos, usar una vía de seguridad/telemetría separada, de solo append, con:
- correlation_id aleatorio;
- event_type allowlisted;
- código de resultado/causa;
- hora UTC y entorno;
- referencia interna del actor solo si ya se resolvió de forma segura.

Esta vía no debe poder modificar el estado de invitación ni sustituir la auditoría transaccional. Debe redactar payloads y no guardar secretos. Si la vía de diagnóstico falla, la operación protegida continúa denegada; nunca se permite continuar solo para lograr un log.

### 4.3 Lecturas

No es necesario registrar cada lectura inocua de pantalla. Registrar las consultas privilegiadas de auditoría, exportaciones futuras y lecturas de estado de invitación que expongan datos sensibles. Preferir métricas agregadas para consultas de cupo.

## 5. Identificadores y datos de invitación

La relación entre Telegram identity y referencia interna se mantiene en almacenamiento operacional separado, con permisos más estrictos que la tabla de eventos. Los eventos no deben incluir Telegram ID ni hash simple de este. El evento invitation.reinvited identifica la fila opaca y la nueva generación, no duplica el identificador de plataforma.

El número de plazas ocupadas puede registrarse como métrica agregada solo cuando sea necesario; no incluir listas de invitados ni snapshots personales en auditoría.

## 6. Retención y eliminación

Los eventos heredan las clases de la política de ciclo de vida. La matriz no define plazos. Cada evento debe vincularse a una clase de retención y una regla de expiración aprobada antes de habilitar almacenamiento real. Los eventos de diagnóstico tienen retención más corta y separada de los eventos transaccionales. Las copias de seguridad tienen expiración independiente y las purgas deben reaplicarse tras restauración.

## 7. Casos de prueba futuros

- Evento de creación contiene actor, objetivo opaco, generación inicial, huella idempotente y resultado, sin Telegram ID.
- Activación no se registra como exitosa si la transición no se confirma.
- Revocación no se registra como exitosa hasta confirmar invalidación de todas las sesiones.
- Reinvitación registra nueva generación sin reactivar sesiones antiguas.
- Reintento idempotente no duplica el efecto ni produce dos eventos de éxito incompatibles.
- Fallo de escritura del evento revierte la mutación.
- Rollback deja diagnóstico redactado solo si el canal separado está disponible; nunca conserva payload sensible.
- Rechazo por MFA/permiso no revela tokens, initData o detalles secretos.
- Lectura de auditoría queda registrada; exportación se deniega en MVP.
- Logs y backups respetan reglas de expiración y purga.

Todos los casos permanecen NOT RUN.

## 8. Decisiones pendientes

- Confirmar proveedor, referencias internas y mecanismo de HMAC.
- Aprobar catálogo de event_type y reason_code.
- Definir la vía separada de diagnóstico para fallos/denegaciones.
- Aprobar clase y plazo por evento, retención de backups y proceso de purga.
- Aprobar aviso de privacidad y revisión jurídica.
- Confirmar si las consultas de estado de invitación se consideran sensibles en el modelo final.

## 9. Estado operativo

Documento de diseño solamente en rama aislada. No se crearon tablas, eventos, logs, jobs ni claves. No se modificó código, SQL, Auth, Supabase remoto, Telegram, preview o deployment. No se ejecutaron pruebas. La beta familiar sigue cerrada.


## 10. Precisión de idempotencia y actor — 26 de diciembre de 2026

La revisión `REVISION_COHERENCIA_IDEMPOTENCIA_GENERACIONES_AUDITORIA_BETA_MAX10_V0_1.md` separa dos valores:
- `request_key_digest`: HMAC determinista de la clave opaca para lookup/índice único;
- `request_fingerprint`: huella de la solicitud normalizada, vinculando objetivo, invitación, generación/estado esperado y parámetros.

La clave original no se almacena ni se registra. La unicidad se propone por actor + tipo de operación + digest; reutilizar esa clave con otro objetivo o generación se rechaza. Una operación nueva, incluida reinvitación, usa clave nueva. El actor de mutaciones debe ser Auth verificado y NOT NULL. La idempotencia no reemplaza los locks ni la validación de estado/generación.
