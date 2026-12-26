# Revisión cruzada final — idempotencia, transiciones y errores de invitaciones

**Fecha:** 26 de diciembre de 2026  
**Proyecto:** Bakery Dulce Linaje M&R  
**Rama:** docs/catalogo-recetas-ficticias-v0-1  
**Estado:** revisión documental completada; prototipo y aceptación técnica pendientes.

## 1. Documentos contrastados

- `REVISION_COHERENCIA_IDEMPOTENCIA_GENERACIONES_AUDITORIA_BETA_MAX10_V0_1.md`
- `MATRIZ_TRANSICIONES_GENERACIONES_Y_REINTENTOS_INVITACIONES_BETA_MAX10_V0_1.md`
- `CONTRATO_RESPUESTAS_ERRORES_REINTENTOS_ADMIN_INVITACIONES_BETA_MAX10_V0_1.md`
- `ESPECIFICACION_FISICA_INVITACIONES_Y_ADMIN_BETA_MAX10_V0_2.md`
- `CONTRATO_OPERATIVO_ADMINISTRACION_INVITACIONES_BETA_MAX10_V0_1.md`
- `MATRIZ_CAMPOS_EVENTOS_AUDITORIA_INVITACIONES_BETA_MAX10_V0_1.md`
- `POLITICA_PROPUESTA_MINIMIZACION_RETENCION_ELIMINACION_AUDITORIA_BETA_MAX10_V0_1.md`

## 2. Coherencia confirmada a nivel documental

1. Una sola fila operacional por identidad Telegram; reinvitación incrementa generación sobre esa fila.
2. Generación 1 empieza con `created`; las siguientes empiezan con `reinvited`; `activated` y `revoked` pertenecen a la generación vigente.
3. Reinvitar requiere estado `revoked`, cupo y nueva clave; no revive sesiones.
4. La clave de idempotencia se liga a actor y operación; el fingerprint liga objetivo, invitación, generación/estado esperado y parámetros.
5. La misma clave con fingerprint distinto se rechaza, incluso si cambia objetivo o generación.
6. Toda operación lógica nueva usa clave nueva; ante timeout ambiguo se conserva la misma.
7. La autorización actual del actor se comprueba antes de devolver un resultado previo.
8. Mutación, resultado idempotente y evento de éxito pertenecen a una transacción; fallo de auditoría o invalidación revierte.
9. Los errores no revelan identidad Telegram, claves, fingerprints, tokens, initData, SQL ni payloads.
10. La política de auditoría separa eventos transaccionales de diagnósticos de fallos y no interpreta append-only como conservación eterna.

## 3. Armonización del esquema físico

Se actualizó la sección original de `beta_invitation_events` en la especificación física para que ya no contradiga el addendum:
- actor Auth NOT NULL para las cuatro mutaciones;
- `request_key_digest` HMAC en lugar de clave original;
- `request_fingerprint` separado;
- unicidad propuesta actor + tipo de evento + digest.

La política de rotación/versionado HMAC sigue pendiente y debe mantener la capacidad de reconocer reintentos durante el periodo de idempotencia. No se aprobó un mecanismo concreto ni se creó una clave.

## 4. Riesgos técnicos aún no resueltos

La coherencia documental no demuestra que el diseño sea seguro bajo concurrencia. Antes de cualquier implementación deben resolverse y probarse:

- **Misma clave, distintos objetivos, concurrencia:** dos transacciones podrían pasar una consulta inicial vacía y bloquear invitaciones diferentes antes de competir por el índice único. El diseño debe garantizar que solo una mutación/evento confirme y que la perdedora se revierta por completo, sin filtrar el objetivo original.
- **Orden de locks:** coordinar idempotencia, singleton de cupo e invitación sin ciclos de espera. No añadir un lock advisory nuevo sin revisar todo el grafo.
- **Replay tras cambio posterior:** la búsqueda del resultado confirmado debe ocurrir después de validar autorización actual, pero antes de rechazar por estado/generación que cambió después de la operación original. Debe cerrarse la carrera con una segunda comprobación transaccional.
- **Unicidad por transición:** `UNIQUE(invitation_id, generation, event_type)` sigue siendo candidata; verificar que no bloquee transiciones válidas.
- **Rotación HMAC:** definir lookup compatible, convivencia de versiones y retiro seguro de claves antiguas sin permitir duplicados.
- **Timeout/commit ambiguo:** verificar que el mismo request key reconcilie un commit exitoso cuya respuesta se perdió.
- **Canal de diagnóstico:** si se implementa, separar los errores de la auditoría transaccional, con minimización y retención propia.

## 5. Matriz de aceptación consolidada

| Escenario | Estado |
|---|---|
| Replay exacto y autorizado | NOT RUN |
| Misma clave con otro objetivo/generación | NOT RUN |
| Dos solicitudes concurrentes con misma clave y distinto objetivo | NOT RUN |
| Dos claves distintas compitiendo por misma transición | NOT RUN |
| Reintento de activación después de revocación | NOT RUN |
| Reintento de revocación después de reinvitación | NOT RUN |
| Dos reinvitaciones concurrentes | NOT RUN |
| Timeout con commit confirmado y respuesta perdida | NOT RUN |
| Fallo de auditoría/invalidación y rollback | NOT RUN |
| Actor sin permiso intentando recuperar resultado | NOT RUN |
| HMAC rotado durante ventana de reintento | NOT RUN |
| Constraint de evento por generación sin falsos conflictos | NOT RUN |

## 6. Conclusión y puerta siguiente

No se encontró contradicción conceptual restante entre los documentos después de armonizar el esquema físico. Permanecen riesgos de implementación importantes, sobre todo la concurrencia de una misma clave contra objetivos distintos, el orden de locks y la rotación HMAC.

**No se recomienda todavía iniciar migración, código ni pruebas.** La siguiente puerta es diseñar un prototipo transaccional local desechable para el algoritmo idempotente y el orden de locks, con fixtures sintéticos, sin conexión remota. Ese prototipo y la ejecución de pruebas requieren autorización específica del usuario; esta revisión no la concede.

## 7. Estado operativo

Solo documentación en la rama aislada. No se modificó código, SQL, migraciones, UI, Edge Functions, Auth, Supabase remoto, Telegram, preview ni deployment. No se ejecutaron pruebas. No se crearon administradores, invitaciones, claves ni secretos. La beta familiar continúa cerrada.


## 8. Diseño de laboratorio local preparado — 26 de diciembre de 2026

Se creó `DISENO_PROTOCOLO_PROTOTIPO_LOCAL_IDEMPOTENCIA_INVITACIONES_BETA_MAX10_V0_1.md`.

El plan compara evento como registro idempotente frente a claim separado dentro de la transacción. La hipótesis preferida para experimentar es el claim separado, porque una clave única se coordina antes de tomar locks de objetivos distintos; no es una decisión de arquitectura. Se definió un orden candidato para medir, matriz de concurrencia/rollback y puertas estrictas de aislamiento. No se creó ni ejecutó el laboratorio. La ejecución requiere autorización específica y evidencia de que no hay conexión remota.
