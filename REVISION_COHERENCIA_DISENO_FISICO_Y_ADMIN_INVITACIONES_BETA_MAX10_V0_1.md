# Revisión de coherencia: diseño físico y administración de invitaciones beta máximo 10

**Fecha:** 24 de diciembre de 2026  
**Rama de código auditada (solo lectura):** `fix/telegram-resource-feedback-visual-v2`  
**Commit de referencia:** `42a03ef8e2af8bf67fdafe22ec04995008ff2abc`  
**Rama documental:** `docs/catalogo-recetas-ficticias-v0-1`  
**Estado:** revisión documental; no se ejecutó SQL ni se implementaron tablas/RPC.

## 1. Documentos comparados

- `DISENO_FISICO_INVITACIONES_CUPO_RLS_GRANTS_BETA_MAX10_V0_1.md`
- `CONTRATO_CONSOLIDADO_ADMISION_AUTORIZACION_LOCKS_REVOCACION_BETA_MAX10_V0_2.md`
- `COMPARACION_AUTENTICACION_ADMINISTRATIVA_BETA_PRIVADA_MAX10_V0_1.md`
- `CONTRATO_OPERATIVO_ADMINISTRACION_INVITACIONES_BETA_MAX10_V0_1.md`

## 2. Coherencia confirmada

Los cuatro documentos coinciden en los principios centrales:
- máximo diez plazas `invited + active`;
- `invited` reserva plaza, pero no permite login/bootstrap;
- solo una acción administrativa explícita activa la invitación;
- `active` es el único estado que permite bootstrap y juego;
- `revoked` deniega acceso y la plaza solo se libera cuando se invalidan todas las sesiones dentro de la misma transacción;
- el bootstrap no activa invitaciones;
- la autenticación administrativa debe estar separada de la identidad de jugador;
- las RPC administrativas deben ser privilegiadas solo en servidor, con RLS/GRANT restrictivos y validación de autorización en cada operación;
- la beta no se abre hasta pruebas de denegación, concurrencia, rollback y revocación.

## 3. Ambigüedad encontrada y resuelta documentalmente

El diseño físico propone una sola fila vigente por identidad Telegram y re-invitación mediante transición de la fila revocada a `invited`, con historial en `beta_invitation_events`. El contrato operativo inicial describía un “nuevo ciclo explícito” sin aclarar si significaba una segunda fila física.

Para evitar dos identidades vigentes o duplicados, se aclara que:
- se conserva una sola fila de invitación vigente por identidad;
- re-invitar abre un nuevo ciclo lógico sobre esa fila, con generación/ciclo incrementado;
- eventos históricos son append-only y quedan asociados a su ciclo;
- la nueva plaza se reserva al volver a `invited`, pero requiere activación administrativa posterior;
- no se reactivan sesiones ni recursos antiguos.

Se añadió esta aclaración al final de `CONTRATO_OPERATIVO_ADMINISTRACION_INVITACIONES_BETA_MAX10_V0_1.md`. Los nombres definitivos de columnas, índices y constraints quedan pendientes de la futura revisión física conjunta.

## 4. Controles que siguen pendientes

1. **Modelo de principal administrativo:** definir referencia estable a identidad Auth, estado/rol server-side y revocación. No usar claims antiguos como única fuente de autoridad.
2. **Frescura MFA:** elegir política verificable por servidor y duración de sesión. El contrato exige MFA reciente, pero no fija intervalo ni método.
3. **Idempotencia administrativa:** concretar clave y constraint para actor + operación + objetivo + ciclo; guardar resultado y evento atómicamente.
4. **Ciclo de invitación:** añadir generación/ciclo y definir restricciones para timestamps por estado, re-invitación y unicidad.
5. **Auditoría:** definir política de retención y qué campos internos se guardan sin registrar datos sensibles.
6. **CSRF/replay:** elegir mecanismo coherente con cookies o bearer token; no mezclar los dos sin contrato.
7. **Grafo de locks:** verificar que el lock global de cupo, invitación, advisory de sesiones, jugador y efectos de triggers se toman en el mismo orden en todas las RPC.
8. **Pruebas:** dos sesiones PostgreSQL reales para última plaza, re-invitación, activar/revocar, bootstrap/revocar, fallo de auditoría e invalidación incompleta.

## 5. Decisión provisional de autenticación

Se mantiene como opción preferida para análisis Supabase Auth separado con MFA, interfaz administrativa externa a la Mini App y autorización vigente consultada por servidor en cada acción. No se ha elegido operador, correo, proveedor MFA, dominio, ni procedimiento de recuperación.

No se debe crear una cuenta administrativa ni desplegar un endpoint antes de cerrar los puntos 1–7.

## 6. Próximo paso documental

Preparar una especificación física revisada que una:
- una fila de invitación vigente por identidad;
- generación de ciclo y eventos append-only;
- principal administrativo y permisos;
- claves idempotentes por operación;
- RLS/GRANT;
- locks y transacciones;
- constraints y casos de prueba.

Después, revisar el diseño completo una vez más antes de autorizar cualquier implementación local.

## 7. Estado operativo

Solo lectura y documentación. No se modificó código, UI, SQL, migraciones, Supabase remoto, rama preview, bot ni deployment. No se crearon administradores o invitaciones, no se ejecutaron pruebas ni migraciones, no hubo merge ni despliegue. La beta continúa cerrada.
