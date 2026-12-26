# Revisión de coherencia — idempotencia, generaciones y auditoría de invitaciones

**Fecha:** 26 de diciembre de 2026  
**Proyecto:** Bakery Dulce Linaje M&R  
**Rama:** docs/catalogo-recetas-ficticias-v0-1  
**Estado:** revisión documental y propuesta de armonización; no aprobada ni implementada.

## 1. Alcance

Se contrastaron:
- `CONTRATO_OPERATIVO_ADMINISTRACION_INVITACIONES_BETA_MAX10_V0_1.md`;
- `ESPECIFICACION_FISICA_INVITACIONES_Y_ADMIN_BETA_MAX10_V0_2.md`;
- `MATRIZ_CAMPOS_EVENTOS_AUDITORIA_INVITACIONES_BETA_MAX10_V0_1.md`;
- `POLITICA_PROPUESTA_MINIMIZACION_RETENCION_ELIMINACION_AUDITORIA_BETA_MAX10_V0_1.md`;
- `CONTRATO_CONSOLIDADO_ADMISION_AUTORIZACION_LOCKS_REVOCACION_BETA_MAX10_V0_2.md`.

Solo lectura documental. No se inspeccionó el entorno local ni se ejecutó SQL, código o pruebas.

## 2. Hallazgos

### H-01 — El ámbito de la clave debe ser único y no ambiguo

El contrato operativo habla de actor + acción + objetivo; su addendum posterior amplía a actor + operación + objetivo + ciclo. La especificación física, en cambio, propone `UNIQUE(actor_auth_user_id, event_type, request_key)` y una huella que liga la clave a identidad, invitación, generación y parámetros.

La diferencia puede interpretarse de dos maneras. Para impedir que un reintento antiguo se confunda con una nueva generación, se recomienda la regla más estricta y simple:

- ámbito único: principal administrativo + tipo de operación + digest de clave;
- huella de solicitud: vincula de forma inequívoca el objetivo normalizado, invitación interna, generación esperada, transición/estado esperado y parámetros permitidos;
- misma clave y misma huella: devolver el resultado confirmado anterior sin mutar ni insertar otro evento;
- misma clave con huella distinta, incluso por cambiar objetivo o generación: conflicto y denegación;
- cada operación nueva, incluida una reinvitación, usa una clave nueva;
- un rollback no deja fila ni resultado confirmado; el mismo intento puede reintentarse.

Así, la clave no se vuelve reutilizable por cambiar de generación. El índice propuesto actor + tipo + digest ya expresa este ámbito; la huella aporta la comparación del contenido.

### H-02 — No guardar la clave original

La especificación física usa `request_key text`, mientras la matriz de minimización dice que no se almacene la clave original y propone una huella protegida. Armonizar el modelo usando:
- `request_key_digest`: HMAC determinista de la clave aleatoria presentada por el cliente, para lookup e índice único;
- `request_fingerprint`: huella de la solicitud canónica normalizada, para comparar objetivo, invitación, generación, transición y parámetros;
- identificador/versión de clave HMAC para permitir rotación planificada sin invalidar idempotencia vigente.

Nunca persistir ni loguear la clave original. No usar hash simple de valores predecibles. La clave HMAC se guarda fuera de la base de datos y no se incluye en trazas.

### H-03 — Actor nulo debilita atribución y unicidad

La especificación permite `actor_auth_user_id NULL`, pero las cuatro mutaciones del panel deben ejecutarse por un principal Auth verificado. En PostgreSQL, una restricción UNIQUE permite varias filas con NULL, por lo que no garantiza unicidad efectiva para eventos sin actor.

Propuesta:
- actor administrativo obligatorio y NOT NULL para `created`, `activated`, `revoked` y `reinvited`;
- derivar actor en servidor desde `auth.uid()`, nunca desde el cliente;
- si en el futuro se requieren eventos de sistema, definir un tipo de actor de sistema explícito y separado, con política propia; no representar un evento sin actor como una mutación administrativa normal.

### H-04 — La generación debe estar en la huella y en el evento

La generación afectada debe ser explícita y no ambigua:
- creación inicial: generación 1;
- activación y revocación: generación vigente;
- reinvitación: evento asociado a la nueva generación, incrementada bajo bloqueo de la fila de invitación;
- la huella de reinvitación incluye la generación esperada anterior y la generación resultante, o un identificador de transición equivalente;
- una re-invitación no reactiva sesiones anteriores ni permite que una solicitud de una generación anterior opere sobre la nueva.

El servidor compara estado y generación esperados dentro de la transacción; el cliente no decide la generación.

### H-05 — Idempotencia no reemplaza la máquina de estados

El digest único evita duplicar una misma solicitud; no evita por sí solo que dos claves distintas intenten la misma transición. Se requieren también:
- bloqueo de la fila de invitación y validación del estado/generación esperados;
- serialización del cupo global en las operaciones que reservan/liberan plaza;
- unicidad de identidad Telegram en la tabla operacional;
- una posible restricción adicional por invitación + generación + tipo de evento para impedir duplicados de transición, evaluada contra el ciclo de vida completo antes de fijarla;
- mutación, invalidación de sesiones requerida, registro de idempotencia y evento de éxito en la misma transacción.

No aprobar aún el índice adicional por evento/generación sin prototipo: debe confirmarse que no impida transiciones legítimas.

## 3. Modelo lógico recomendado

| Elemento | Regla propuesta |
|---|---|
| Actor | NOT NULL para mutaciones humanas; derivado de Auth verificado |
| event_type | Catálogo cerrado: created, activated, revoked, reinvited |
| invitation_id | Referencia interna estable |
| generation | Generación a la que pertenece el evento |
| request_key_digest | HMAC de clave opaca; nunca valor original |
| request_fingerprint | Huella de objetivo, generación/estado esperado y parámetros canónicos |
| unique scope | actor + event_type + request_key_digest |
| replay idéntico | Devolver resultado previamente confirmado, sin segundo efecto/evento |
| clave reutilizada con otra huella | Conflicto; no ejecutar |
| operación nueva/ciclo nuevo | Clave nueva |
| rollback | Sin mutación, evento ni resultado idempotente confirmado |
| auditoría | Evento de éxito en la misma transacción de la mutación |

La respuesta repetida debe ser el resultado operacional previamente confirmado, minimizado y autorizado para ese mismo actor. No devolver datos de identidad ni permitir que un actor distinto recupere resultados ajenos.

## 4. Reglas de concurrencia y secuencia

1. Verificar sesión Auth, actor, MFA reciente y permiso.
2. Validar formato/tamaño de clave y calcular digest en servidor.
3. Normalizar el objetivo y construir fingerprint canónico.
4. Consultar/insertar idempotencia de forma transaccional, respetando el índice único.
5. En caso de conflicto de unicidad, cargar el registro confirmado y comparar fingerprint: igual devuelve resultado; distinto deniega.
6. Bloquear fila singleton de cupo cuando corresponda y fila de invitación en el orden ya especificado.
7. Verificar estado y generación esperados; ejecutar transición.
8. Invalidar todas las sesiones si se revoca; la plaza solo se libera en el mismo commit.
9. Insertar evento de auditoría y resultado idempotente.
10. Confirmar todo junto. Cualquier error revierte.

La secuencia es lógica y debe armonizarse con el grafo de locks real; no constituye validación de concurrencia.

## 5. Casos de aceptación futuros

Todos permanecen NOT RUN:
- misma clave, actor, tipo y fingerprint: respuesta previa, un solo efecto y un solo evento;
- misma clave y actor/tipo con objetivo distinto: conflicto;
- misma clave y actor/tipo con generación distinta: conflicto;
- reinvitación legítima con clave nueva: nueva generación y evento, sin sesión antigua;
- dos claves distintas compitiendo por la misma transición: solo una transición válida;
- dos reinvitaciones concurrentes: una nueva generación, una plaza reservada y un evento;
- misma clave concurrente en dos solicitudes: una mutación y un evento;
- fallo de auditoría: rollback completo;
- fallo tras reservar cupo: rollback sin plaza huérfana;
- actor NULL: imposible para mutaciones administrativas;
- raw key ausente de DB, logs, metadata y errores;
- clave HMAC versionada permite verificar reintentos durante rotación sin conservar el secreto en la base.

## 6. Cambios documentales requeridos antes de diseño de migración

- Sustituir `request_key` por `request_key_digest` y definir `request_fingerprint`.
- Hacer obligatorio el actor para los cuatro eventos de mutación.
- Armonizar el ámbito como actor + tipo de operación + digest; el fingerprint vincula objetivo y ciclo.
- Exigir clave nueva para cada operación nueva/ciclo, incluso si el objetivo es el mismo.
- Mantener generación y estado esperado como controles server-side bajo lock.
- Revisar la posible unicidad por invitación/generación/evento mediante prototipo antes de aprobarla.

## 7. Estado operativo

Revisión documental solamente. No se cambió código, SQL, migraciones, UI, Edge Functions, Auth, Supabase remoto, Telegram, preview ni deployment. No se ejecutaron pruebas. No se crearon administradores, invitaciones, claves ni secretos. La beta familiar continúa cerrada.


## 8. Addendum de transiciones y reintentos después de estados posteriores — 26 de diciembre de 2026

Se creó `MATRIZ_TRANSICIONES_GENERACIONES_Y_REINTENTOS_INVITACIONES_BETA_MAX10_V0_1.md`.

La revisión complementaria define la secuencia por generación y aclara que un reintento idéntico puede llegar después de una transición posterior. Por ello, tras revalidar la autorización actual, el servidor debe resolver primero el resultado idempotente confirmado y comparar fingerprint antes de comprobar el estado/generación actual para una transición nueva. Nunca debe ejecutar una clave antigua contra una generación nueva.

Se propone `UNIQUE(invitation_id, generation, event_type)` como restricción candidata, aún sin aprobar. El orden de locks para coordinación idempotente concurrente y el conflicto de una misma clave contra objetivos distintos siguen pendientes de prototipo.
