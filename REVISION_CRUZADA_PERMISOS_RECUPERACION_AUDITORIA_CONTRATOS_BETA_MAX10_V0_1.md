# Revisión cruzada — permisos, recuperación, auditoría y contrato de invitaciones

**Fecha:** 25 de diciembre de 2026  
**Proyecto:** Bakery Dulce Linaje M&R  
**Rama documental:** docs/catalogo-recetas-ficticias-v0-1  
**Estado:** revisión estática de documentos; sin implementación ni pruebas.

## 1. Documentos contrastados

- CONTRATO_OPERATIVO_ADMINISTRACION_INVITACIONES_BETA_MAX10_V0_1.md
- CONTRATO_CONSOLIDADO_ADMISION_AUTORIZACION_LOCKS_REVOCACION_BETA_MAX10_V0_2.md
- ADDENDUM_ADMINISTRACION_MINIMA_INVITACIONES_BETA_FAMILIAR_V0_1.md
- PROPUESTA_PROCEDIMIENTO_RECUPERACION_ADMINISTRATIVA_BETA_MAX10_V0_1.md
- MATRIZ_PROPUESTA_PERMISOS_ADMINISTRATIVOS_GRANULARES_BETA_MAX10_V0_1.md
- MATRIZ_DECISIONES_OPERATIVAS_ADMIN_AUTH_MFA_RECUPERACION_V0_1.md
- MATRIZ_PRUEBAS_ADMIN_AUTH_MFA_VINCULACION_RECUPERACION_V0_1.md
- TABLA_DECISIONES_BLOQUEOS_CATALOGO_ABASTECIMIENTO_V0_1.md

## 2. Coherencias confirmadas

1. **Identidad separada:** todos mantienen administración separada de Telegram/jugador; la autoridad procede de sesión administrativa verificada y autorización vigente en servidor.
2. **Acceso por invitación:** crear invitación deja estado invited; solo activación administrativa explícita permite bootstrap. Bootstrap no activa ni crea acceso por sí mismo.
3. **Cupo y revocación:** prevalece el contrato consolidado: invited + active <= 10; la plaza se reserva al crear y se libera solo al confirmar revocación e invalidación de sesiones.
4. **Reinvitación:** es un nuevo ciclo/generación y no revive sesiones anteriores.
5. **Fail closed:** fallos de autenticación, permiso, MFA, sesión, entorno o auditoría deniegan la operación.
6. **Recuperación:** restaurar identidad no restaura automáticamente permisos; la recuperación no puede activar invitaciones ni ampliar privilegios por sí misma.
7. **Auditoría:** los contratos ya exigen evento con actor, acción, fecha y resultado dentro del flujo transaccional; la propuesta amplía campos y controles sin sustituir esa exigencia.

## 3. Ajuste de alcance necesario

El contrato operativo de invitaciones propone para la primera beta un único rol operativo restringido y cuatro permisos separados:
- consultar cupo;
- crear invitación;
- activar invitación;
- revocar invitación.

La matriz granular incluye capacidades adicionales para principales administrativos, recuperación, auditoría y exportación. Para evitar que la propuesta se convierta en una expansión innecesaria del MVP:

- Mantener las cuatro capacidades de invitación como alcance funcional inicial.
- Tratar suspensión/revocación/restauración de principales y cambios de permisos como controles del plano administrativo, no como funciones del panel de invitaciones.
- Mantener lectura y exportación de auditoría fuera del rol operativo ordinario; no habilitar exportación por defecto.
- No introducir roles múltiples, delegación compleja ni permisos temporales en la primera beta.
- La propuesta de dos principales es una decisión de continuidad/recuperación todavía abierta; no implica conceder a ambos todos los permisos operativos.

## 4. Doble aprobación: frontera correcta

La doble aprobación se propone para crear/restaurar principales, conceder o ampliar permisos y reincorporar a un principal tras compromiso. No se debe exigir automáticamente para cada operación rutinaria de invitación, porque el contrato mínimo no la requiere y la beta es pequeña.

La revocación urgente de un principal comprometido puede ser ejecutada por el principal independiente con permiso explícito, dado que solo reduce acceso. La revocación de invitación de jugador sigue su propio permiso y su transacción atómica, sin confundirse con la revocación de un administrador.

## 5. Auditoría: complementar, no contradecir

El contrato de invitaciones exige registrar actor, objetivo interno, clave idempotente y resultado en la misma transacción. La propuesta de auditoría añade correlación, hora UTC, capacidad evaluada, ciclo/generación, entorno y versión de política.

Reglas consolidadas:
- evento obligatorio dentro de la misma transacción lógica de la mutación;
- fallo de auditoría implica rollback;
- no registrar tokens, initData completo, TOTP, secretos ni claves;
- lectura y exportación son capacidades distintas;
- exportación, si algún día se habilita, genera evento propio;
- retención, eliminación, respaldo y base legal siguen abiertas.

## 6. Decisiones y bloqueos que permanecen abiertos

- Proveedor Auth, principals y cantidad de operadores.
- Distribución concreta de las cuatro capacidades operativas.
- Método de aprobación para cambios del plano administrativo.
- Canales y verificadores de recuperación.
- Claims, sesión y frescura MFA comprobables en el proveedor elegido.
- Esquema de auditoría, acceso, retención, eliminación y respaldos.
- Entorno local desechable y pruebas de atomicidad/concurrencia.

La revisión documental no cierra ADM-01..ADM-09 ni ADM-B01..ADM-B10. Los 32 escenarios P0 y los 25 ADM siguen NOT RUN.

## 7. Resultado

No se encontró contradicción en los estados de invitación, cupo, bootstrap, reinvitación o revocación. Se detectó un riesgo de expansión de alcance en la matriz de permisos; queda acotado por la regla de que el MVP conserva solo las cuatro capacidades de invitación del contrato operativo y mantiene las capacidades administrativas avanzadas como controles separados y pendientes.

## 8. Estado operativo

Revisión documental únicamente. No se modificó código, SQL, RLS, GRANT, Auth, Supabase remoto, bot, preview o deployment. No se crearon cuentas, principales, invitaciones ni secretos. No se ejecutaron pruebas. La beta familiar permanece cerrada.


## 9. Política de ciclo de vida de auditoría — 25 de diciembre de 2026

Se creó `POLITICA_PROPUESTA_MINIMIZACION_RETENCION_ELIMINACION_AUDITORIA_BETA_MAX10_V0_1.md` para detallar minimización, clases de registros, retención, purga, backups y privacidad.

La política evita fijar días arbitrarios: cada clase requiere finalidad, necesidad, máximo justificado y responsable. La ventana de beta de 30 días no define la retención de logs. La purga debe alcanzar primario, réplicas y exportaciones; backups siguen ciclo separado y las purgas deben reaplicarse tras restauración. Append-only no significa conservación eterna. Exportación no forma parte del MVP.

Quedan pendientes aviso de privacidad, revisión jurídica, plazos por clase, arquitectura de backups, responsables y pruebas. ADM-B07 y ADM-B10 siguen ABIERTO.
