# Contrato operativo de administración de invitaciones — beta privada máximo 10

**Fecha:** 24 de diciembre de 2026  
**Repositorio:** `Yesmanbakery/yesman-bakery-game`  
**Rama de código auditada (solo lectura):** `fix/telegram-resource-feedback-visual-v2`  
**Commit de referencia:** `42a03ef8e2af8bf67fdafe22ec04995008ff2abc`  
**Rama documental:** `docs/catalogo-recetas-ficticias-v0-1`  
**Estado:** contrato de diseño; pendiente de decisión final, implementación y pruebas. No crea administradores ni endpoints.

## 1. Propósito

Definir el comportamiento mínimo de las operaciones administrativas necesarias para gestionar una beta familiar cerrada de máximo diez plazas, sin construir un panel complejo ni reutilizar credenciales de jugador.

Este documento complementa:
- `COMPARACION_AUTENTICACION_ADMINISTRATIVA_BETA_PRIVADA_MAX10_V0_1.md`;
- `DISENO_FISICO_INVITACIONES_CUPO_RLS_GRANTS_BETA_MAX10_V0_1.md`;
- `CONTRATO_CONSOLIDADO_ADMISION_AUTORIZACION_LOCKS_REVOCACION_BETA_MAX10_V0_2.md`;
- `ESPECIFICACION_ATOMICA_CUPO_10_INVITACIONES_BETA_V0_1.md`;
- `DECISION_APLAZAR_MARKETPLACE_P2P_BETA_FAMILIAR_V0_1.md`.

El contrato consolidado de admisión prevalece en la semántica de estados y cupo. Este documento no cambia esas reglas.

## 2. Separación de identidades y autorización

1. La identidad de administrador es independiente de Telegram y de la identidad del jugador.
2. La opción provisional preferida sigue siendo Supabase Auth separado, con MFA, pero no se ha elegido proveedor, cuenta, operador ni método MFA.
3. La identidad autenticada no concede privilegios por sí sola. El servidor debe consultar el estado y rol administrativo vigente en una fuente privada controlada por servidor.
4. No confiar en `user_metadata`, claims antiguos, email sin verificación, username, ID enviado por el cliente, CORS, URL oculta, secreto compartido o sesión de jugador.
5. Cada operación administrativa vuelve a validar en servidor sesión vigente, usuario no revocado, rol y permiso específico.
6. Las acciones sensibles requieren autenticación reciente/MFA reciente; el vencimiento exacto se fijará antes de implementar. Si el proveedor no permite acreditar el nivel requerido, se deniega.
7. El navegador nunca recibe `service_role`, claves privilegiadas, secretos ni acceso SQL directo.
8. No habrá autoasignación de rol ni operación de invitaciones que pueda crear o promover administradores.

## 3. Permisos mínimos

Para la primera beta se propone un único rol operativo restringido con cuatro permisos separados:

| Acción | Permiso requerido | Efecto |
|---|---|---|
| Consultar cupo | `beta.capacity.read` | Devuelve solo plazas ocupadas/reservadas y libres, sin revelar identidades ajenas. |
| Crear invitación | `beta.invitation.create` | Crea estado `invited` y reserva una plaza. |
| Activar invitación | `beta.invitation.activate` | Cambia `invited → active`; habilita el primer acceso, no aumenta cupo. |
| Revocar invitación | `beta.invitation.revoke` | Cambia a `revoked`, invalida todas las sesiones y libera plaza solo al commit. |

La re-invitación no es una transición automática: se registra como un nuevo ciclo explícito, sujeto a cupo y permiso de creación. El actor no puede concederse a sí mismo permisos ni modificar la lista de administradores mediante estas cuatro operaciones.

Para diez personas no se recomienda añadir roles complejos, delegación, invitaciones por enlace público, panel administrativo dentro de la Mini App ni edición manual libre de tablas.

## 4. Contrato común de solicitud

Cada operación mutante debe recibir conceptualmente:
- identidad del objetivo, validada y normalizada en servidor;
- clave de idempotencia única para el actor y tipo de operación;
- motivo breve opcional y no sensible, cuando sea útil;
- token de protección CSRF/origen de sesión, si la interfaz usa cookies;
- contexto de autenticación verificado por servidor, nunca reconstruido desde campos de cliente.

El actor se deriva exclusivamente de la sesión administrativa verificada. El servidor no acepta un `actor_id` arbitrario como autoridad.

Las claves de idempotencia deben:
- estar vinculadas a actor, acción y objetivo;
- devolver el resultado original ante un reintento idéntico;
- rechazar reutilización para otra acción/objetivo;
- persistirse dentro de la misma transacción que el cambio y el evento de auditoría.

No devolver tokens, initData, credenciales ni información sobre otras identidades.

## 5. Semántica por operación

### 5.1 Crear invitación

Precondiciones:
- administrador autenticado y autorizado;
- MFA/nivel de autenticación vigente;
- identidad objetivo validada en servidor por un procedimiento que no dependa de username;
- no existe una invitación vigente incompatible;
- cupo disponible.

Transacción:
1. adquirir el lock global de capacidad;
2. comprobar que `invited + active < 10`;
3. bloquear/consultar la identidad de invitación;
4. crear nuevo ciclo `invited`;
5. guardar evento de auditoría con actor, objetivo interno, clave idempotente y resultado;
6. commit.

El estado `invited` reserva plaza pero no permite login, bootstrap ni creación de recursos. No emitir un enlace público que por sí solo conceda acceso.

### 5.2 Activar invitación

Precondiciones:
- invitación existente en estado `invited`;
- administrador autorizado con autenticación reciente.

Transacción:
1. bloquear la fila de invitación;
2. verificar estado y asociación de identidad;
3. cambiar a `active`;
4. registrar evento de auditoría;
5. commit.

La activación no crea jugador, wallet, inventario, pedidos ni sesión. El bootstrap del jugador ocurre después, y solo acepta estado `active`.

### 5.3 Revocar invitación

Precondiciones:
- invitación `invited` o `active`;
- confirmación explícita de la acción;
- administrador autorizado con MFA/nivel de autenticación reciente.

Transacción:
1. adquirir lock global de capacidad;
2. bloquear invitación;
3. localizar jugador asociado, si existe;
4. tomar advisory lock de sesiones según el orden canónico;
5. invalidar todas las sesiones activas;
6. marcar invitación `revoked`;
7. registrar evento de auditoría;
8. commit y solo entonces considerar libre la plaza.

Si falla la invalidación de una sesión, falla la actualización de estado, falla la auditoría o hay timeout, se revierte todo. No puede liberarse cupo dejando sesiones anteriores válidas.

### 5.4 Re-invitar

La re-invitación crea un ciclo nuevo explícito para una identidad revocada. Requiere permiso de creación, cupo disponible, nueva clave idempotente y un evento que relacione el ciclo nuevo con el anterior sin reactivar sesiones antiguas. El historial no se borra ni se reutiliza como si fuera una invitación nueva.

## 6. Protección web y contra repetición

Si se crea una interfaz administrativa web:
- HTTPS obligatorio;
- cookies de sesión `HttpOnly`, `Secure`, `SameSite` apropiado si se usan cookies;
- protección CSRF en toda mutación;
- comprobación de Origin como defensa adicional, nunca como autenticación;
- no incluir credenciales en URL, query string, localStorage ni logs;
- protección contra replay mediante nonce/CSRF y clave idempotente;
- rate limit por actor y operación;
- reautenticación para revocación y cambios de privilegio;
- respuestas genéricas para identidades que no pertenecen a la beta;
- evitar que errores revelen si una cuenta concreta existe o fue invitada.

Si se opta por bearer token en lugar de cookie, deberá documentarse almacenamiento, expiración, revocación y protección contra XSS antes de implementarlo. No mezclar mecanismos parcialmente.

## 7. Auditoría y privacidad

Cada evento administrativo debe registrar dentro de la misma transacción:
- identificador interno del actor;
- acción;
- identificador interno del objetivo;
- ciclo de invitación afectado;
- resultado;
- clave idempotente (o hash seguro si la política lo exige);
- timestamp de servidor;
- motivo normalizado, si se utiliza;
- identificador de correlación.

No registrar:
- initData Telegram;
- token de jugador o de administrador;
- cookies, JWT completos, códigos MFA o secretos;
- números de teléfono, correos u otros datos que no sean necesarios;
- payloads completos de autenticación.

El historial es append-only para el rol operativo. La consulta administrativa muestra solo lo necesario para operar; no muestra wallet, inventario, ledger, pedidos privados ni datos de otros familiares.

## 8. Fallos, reintentos y carreras

La política es denegar por defecto. Error de proveedor de identidad, timeout, autorización no verificable, MFA ausente/vencido, auditoría fallida, conflicto de estado o error de DB significa no ejecutar la mutación.

Pruebas requeridas antes de beta:
- administrador sin MFA no puede crear, activar ni revocar;
- jugador autenticado no puede invocar operaciones administrativas;
- administrador revocado no puede seguir operando con JWT/claims antiguos;
- rol eliminado mientras existe sesión administrativa impide la siguiente operación;
- reintento idéntico devuelve el resultado sin duplicar evento ni invitación;
- clave idempotente reutilizada con otro objetivo se rechaza;
- dos creaciones simultáneas para la última plaza no pueden producir una undécima reserva;
- activación concurrente con revocación tiene resultado serializable;
- revocación concurrente con bootstrap/login no deja sesión utilizable;
- fallo forzado al escribir auditoría revierte el cambio;
- error al invalidar cualquier sesión revierte revocación y no libera cupo;
- re-invitación después de revocación no revive sesiones antiguas.

Las pruebas deben ejecutarse en PostgreSQL local desechable con dos sesiones reales y datos sintéticos. No se han ejecutado.

## 9. Decisiones aún abiertas

No se decide en este documento:
- quién será administrador ni cuántos administradores existirán;
- cuenta, correo o identidad concreta;
- proveedor y política exacta de MFA;
- dominio/interfaz de administración;
- periodo exacto de sesión y frescura de MFA;
- procedimiento de recuperación de acceso;
- proceso de verificación de la identidad Telegram objetivo durante el alta;
- política de retención del log administrativo.

No pedir ni pegar esos datos por chat. No crear cuentas ni configurar MFA todavía.

## 10. Puertas de implementación

1. Resolver las decisiones abiertas sin compartir secretos.
2. Revisar el contrato físico de tablas/RLS/GRANT frente a este flujo.
3. Cerrar el orden real de locks, incluyendo advisory locks, triggers y operaciones de jugador.
4. Preparar pruebas unitarias del handler y pruebas SQL concurrentes/rollback.
5. Implementar solo en rama aislada y entorno local desechable, después de autorización específica.
6. Verificar rechazo por defecto, idempotencia, auditoría y revocación.
7. Mantener beta cerrada hasta completar P0 y recorrer la Mini App real en Telegram.

## 11. Estado operativo

Solo documentación. No se modificó código, SQL, migraciones, UI, Supabase remoto, configuración del bot, preview ni deployment. No se crearon administradores ni invitaciones, no se ejecutaron pruebas ni migraciones, no se hizo merge ni despliegue.


## Addendum de coherencia con el diseño físico — 24 de diciembre de 2026

La re-invitación debe respetar el modelo físico que propone una sola fila vigente por identidad Telegram:

- No crear una segunda fila concurrente para la misma identidad.
- Re-invitar significa abrir un **nuevo ciclo lógico** sobre la fila existente: bloquearla, exigir estado `revoked`, comprobar cupo, cambiar a `invited`, limpiar únicamente los campos operativos del ciclo anterior y aumentar un número/generación de ciclo.
- El historial anterior nunca se borra: `beta_invitation_events` conserva los eventos de creación, activación, revocación y re-invitación, asociados a su generación.
- La nueva invitación vuelve a reservar una plaza; no habilita login hasta una activación administrativa explícita.
- La identidad administrativa que ejecuta cada evento se conserva como actor interno; el modelo exacto de referencia a principal queda pendiente de decidir.
- La clave de idempotencia debe ser única dentro de su ámbito (actor + operación + objetivo + ciclo) y persistirse con el evento/cambio en la misma transacción. Reintentos idénticos devuelven el resultado anterior; reutilización con distinto objetivo se rechaza.

Este addendum aclara la semántica sin decidir todavía nombres definitivos de columnas, restricciones o índices. El diseño físico y este contrato deberán actualizarse juntos al preparar una futura migración local.


## 12. Revisión complementaria de permisos y auditoría — 25 de diciembre de 2026

Se contrastó este contrato con `MATRIZ_PROPUESTA_PERMISOS_ADMINISTRATIVOS_GRANULARES_BETA_MAX10_V0_1.md` y `REVISION_CRUZADA_PERMISOS_RECUPERACION_AUDITORIA_CONTRATOS_BETA_MAX10_V0_1.md`.

Se mantiene el alcance mínimo ya definido: consultar cupo, crear invitación, activar invitación y revocar invitación, con permisos separados. Las capacidades de administrar principales, cambiar privilegios, recuperar cuentas y exportar auditoría son controles del plano administrativo, no funciones adicionales del flujo de invitaciones. No se añaden roles múltiples ni delegación al MVP.

La auditoría continúa siendo obligatoria dentro de la transacción de cada mutación, con actor, objetivo interno, clave idempotente y resultado. La propuesta ampliada no cambia estados, cupo, bootstrap ni orden de locks del contrato consolidado.


## 13. Matriz de campos de auditoría por evento — 25 de diciembre de 2026

Se creó `MATRIZ_CAMPOS_EVENTOS_AUDITORIA_INVITACIONES_BETA_MAX10_V0_1.md` para concretar el sobre común y los eventos de creación, activación, revocación y reinvitación.

La matriz preserva los requisitos del contrato: actor derivado de sesión administrativa verificada, objetivo interno opaco, generación, resultado y huella de idempotencia; la mutación y su evento de éxito se confirman en una sola transacción lógica. No se incluyen Telegram ID, nombres, tokens, initData completo ni payloads.

**Precisión de rollback:** un evento insertado dentro de la transacción revertida también desaparece. Los rechazos/fallos pueden generar diagnóstico redactado por una vía separada de seguridad/telemetría, sin modificar el estado y sin sustituir la auditoría transaccional. Si el registro obligatorio de éxito falla, la mutación se revierte.

La matriz es documental; no se crearon tablas ni eventos. Los campos definitivos, la retención y la vía de diagnóstico siguen pendientes.


## 14. Armonización final propuesta de idempotencia — 26 de diciembre de 2026

Se creó `REVISION_COHERENCIA_IDEMPOTENCIA_GENERACIONES_AUDITORIA_BETA_MAX10_V0_1.md`.

Para eliminar la ambigüedad del ámbito:
- clave única por actor + operación + digest de clave;
- fingerprint ligado a objetivo normalizado, invitación, generación/estado esperado y parámetros;
- misma clave/fingerprint devuelve el resultado confirmado sin repetir efecto/evento;
- misma clave con fingerprint distinto se rechaza, aunque cambie el objetivo o la generación;
- cada operación nueva, incluida reinvitación, exige clave nueva;
- rollback no deja resultado idempotente confirmado y permite reintento.

No persistir la clave original: usar digest HMAC y fingerprint canónico separados. Los cuatro eventos de mutación requieren actor Auth verificado y no nulo. La generación se valida bajo lock y se registra en el evento; idempotencia no sustituye la máquina de estados ni los locks.

Esta armonización es propuesta documental y prevalecerá al preparar una futura especificación física/migración, una vez revisada. No se implementó ni probó.


## 15. Transiciones por generación y reintentos tras cambios posteriores — 26 de diciembre de 2026

Se creó `MATRIZ_TRANSICIONES_GENERACIONES_Y_REINTENTOS_INVITACIONES_BETA_MAX10_V0_1.md`.

La matriz define las transiciones válidas, la pertenencia de cada evento a su generación y los casos de reintento después de que el estado haya cambiado. Un reintento exacto y autorizado devuelve el resultado confirmado anterior sin repetir mutación/evento; una clave reutilizada con otra huella se rechaza. La validación actual de Auth/MFA/permisos precede a devolver resultados anteriores.

Se propone evaluar unicidad por invitación + generación + tipo de evento, pendiente de prototipo. Las claves concurrentes usadas en objetivos distintos y el orden de locks no se consideran resueltos hasta prueba local. No se implementó ni ejecutó.


## 16. Contrato de errores y respuestas seguras — 26 de diciembre de 2026

Se creó `CONTRATO_RESPUESTAS_ERRORES_REINTENTOS_ADMIN_INVITACIONES_BETA_MAX10_V0_1.md`.

Se separan reintento idéntico, clave reutilizada con otra huella, conflicto de estado, conflicto de generación, falta de cupo, rate limit y fallo transitorio. Ante timeout o 5xx ambiguo, el cliente conserva la misma clave; una clave nueva significa una operación lógica nueva. La autorización actual se verifica antes de devolver un resultado idempotente.

Los errores no revelan identidades, claves, fingerprints, tokens, initData, SQL ni detalles del proveedor. Fallo de auditoría o invalidación de sesiones implica rollback; no se declara rollback si el resultado de commit es ambiguo. Códigos/HTTP son propuestas pendientes de diseño API y pruebas.
