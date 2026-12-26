# Matriz de transiciones, generaciones y reintentos — invitaciones beta máximo 10

**Fecha:** 26 de diciembre de 2026  
**Proyecto:** Bakery Dulce Linaje M&R  
**Rama:** docs/catalogo-recetas-ficticias-v0-1  
**Estado:** diseño documental; no aprobado ni implementado.

## 1. Propósito

Definir el ciclo de vida exacto por generación y la prioridad de idempotencia frente a validaciones de estado, para que los reintentos no se confundan con transiciones nuevas. Complementa la revisión de coherencia de idempotencia y generaciones.

## 2. Máquina de estados por invitación

Una fila por identidad Telegram, con generación entera creciente. Los estados operativos son `invited`, `active` y `revoked`.

| Operación | Estado requerido antes | Estado después | Generación del evento | Evento |
|---|---|---|---|---|
| Crear por primera vez | No existe fila para identidad | invited | 1 | created |
| Activar | invited | active | Actual, sin incremento | activated |
| Revocar | invited o active | revoked | Actual, sin incremento | revoked |
| ReinVitar | revoked | invited | Incrementa exactamente en 1 | reinvited |

Reglas:
- Solo la activación administrativa permite que `invited` pase a `active`.
- Activar no reserva otra plaza: la invitación ya la reservó al crearse/reinvitarse.
- Revocar libera la plaza únicamente en el commit que también invalida todas las sesiones del jugador.
- Reinvitar requiere estado `revoked`, cupo disponible, identidad verificada y una nueva generación.
- Reinvitar no crea una segunda fila para la identidad ni reactiva sesiones anteriores.
- Una identidad ya existente en estado `invited` o `active` no puede recibir otra fila por una solicitud de creación.
- Crear sobre una fila `revoked` no es una nueva creación: se usa la operación de reinvitación.
- Intentar activar una invitación ya `active`, revocar una ya `revoked` con una clave nueva o reinvitar una no revocada no produce una nueva transición ni evento de éxito; devuelve conflicto de estado o resultado de no-op definido por el contrato de API. No cambiar el estado silenciosamente.
- El actor no puede elegir ni incrementar la generación. El servidor la lee y cambia bajo bloqueo.

## 3. Generación y pertenencia de eventos

| Generación | Eventos permitidos | Orden lógico |
|---|---|---|
| 1 | created, activated?, revoked? | created → activated? → revoked? |
| 2 y siguientes | reinvited, activated?, revoked? | reinvited → activated? → revoked? |

`?` significa opcional: una invitación puede revocarse mientras aún está `invited`, sin activarse antes.

El evento `reinvited` pertenece a la generación nueva. La revocación que permitió reinvitar permanece asociada a la generación anterior. El historial nunca se reasigna ni se edita.

## 4. Unicidad candidata de eventos

Además de la idempotencia de solicitud, se propone evaluar esta restricción:

`UNIQUE(invitation_id, generation, event_type)`

Para el catálogo de cuatro eventos, la regla expresa que cada generación solo puede tener un evento de creación/reinvitación, una activación y una revocación. La restricción es candidata y requiere prototipo con el ciclo completo antes de aprobarse; no sustituye bloqueo de fila, estado esperado, unicidad de identidad ni cupo global.

La unicidad de solicitud sigue separada:
`UNIQUE(actor_auth_user_id, event_type, request_key_digest)`.

El fingerprint de la solicitud vincula el digest con invitación, identidad normalizada, generación/estado esperado y parámetros. Clave nueva para cada operación nueva. Reutilizar una clave anterior en otro objetivo o generación se rechaza.

## 5. Orden de validación para reintentos

Un reintento exacto de una operación ya confirmada puede llegar cuando el estado actual ya cambió por una operación posterior. Por ejemplo, repetir una revocación exitosa cuando la fila sigue `revoked`, o repetir una activación antigua después de una revocación.

Para no confundir reintento con nueva transición, el flujo lógico debe ser:

1. Validar identidad Auth, sesión vigente, MFA reciente y permiso actual del actor.
2. Validar formato y tamaño de la clave; calcular digest/fingerprint canónicos en servidor.
3. Buscar resultado idempotente confirmado por actor + tipo de operación + digest.
4. Si existe, comparar fingerprint:
   - igual: devolver el resultado previo permitido, sin volver a evaluar la transición actual ni escribir otro evento;
   - distinto: denegar por conflicto, sin revelar el objetivo que originó la clave.
5. Si no existe, tomar locks en el orden transaccional aprobado y volver a comprobar idempotencia dentro de la transacción para cerrar carreras.
6. Comprobar bajo lock identidad, estado y generación esperados; aplicar solo la transición permitida.
7. Insertar evento e idempotencia, invalidar sesiones/liberar cupo cuando corresponda y confirmar en una sola transacción.

La autenticación y autorización actual se validan antes de devolver un resultado anterior. Un actor revocado o sin permiso no obtiene resultados idempotentes por conocer una clave.

La forma exacta de coordinar reintentos concurrentes con claves iguales pero objetivos distintos debe resolverse en prototipo y revisión del grafo de locks. La constraint única es la última barrera, no un sustituto del manejo transaccional de conflicto.

## 6. Casos límite

- **Reintento de creación:** misma clave/fingerprint devuelve creación original; clave nueva para identidad existente da conflicto.
- **Reintento de activación después de revocación:** misma clave/fingerprint devuelve resultado histórico de activación; no reactiva la fila.
- **Nueva activación después de revocación:** clave nueva, estado actual revoked, conflicto; no genera activated en el ciclo viejo.
- **Reintento de revocación:** misma clave/fingerprint devuelve revocación confirmada; no vuelve a liberar cupo.
- **Nueva revocación estando ya revoked:** conflicto/no-op explícito; nunca evento duplicado.
- **Reintento de reinvitación:** misma clave/fingerprint devuelve generación creada originalmente; no incrementa otra vez.
- **Nueva reinvitación:** clave nueva y estado revoked en generación actual; incrementa exactamente una vez.
- **Clave antigua de generación 1 contra generación 2:** fingerprint distinto o resultado idempotente antiguo; jamás muta la generación 2.
- **Dos claves distintas compiten por la misma transición:** solo una transición válida; la otra recibe conflicto de estado.
- **Dos re-invitaciones concurrentes:** solo una reserva y un incremento; la otra no crea generación adicional.
- **Error antes del commit:** sin transición, evento ni resultado idempotente confirmado; reintento posible.
- **Fallo al escribir auditoría o invalidar sesiones:** rollback total, incluida la reserva/liberación de cupo.

## 7. Riesgos que exigen prototipo

- Coordinar una misma clave concurrente usada contra objetivos distintos sin que dos transacciones creen eventos antes de competir por la unicidad.
- Definir el orden entre coordinación idempotente, lock singleton de cupo y lock de invitación sin introducir deadlocks.
- Definir la respuesta API para conflicto de estado, reintento idéntico y clave reutilizada con fingerprint diferente.
- Confirmar que la restricción candidata por invitación/generación/event_type no bloquea ninguna transición válida.
- Asegurar que el resultado idempotente no revela datos a un actor sin autorización actual.

No se debe fijar un orden nuevo de locks ni una constraint definitiva basándose solo en esta matriz. La revisión de callers/triggers y la prueba local concurrente siguen siendo necesarias.

## 8. Pruebas futuras

Todos los casos están NOT RUN. La matriz debe incorporarse a la futura suite de aceptación P0, con evidencia individual de:
- secuencia normal;
- revocación desde invited y active;
- reinvitación desde revoked;
- reintentos después de estados posteriores;
- claves nuevas/antiguas y fingerprints distintos;
- duplicados con claves distintas;
- concurrencia de misma clave y objetivos distintos;
- concurrencia de dos reinvitaciones;
- rollback de evento, sesión y cupo;
- autorización actual antes de reproducir resultado.

## 9. Estado operativo

Solo documentación en rama aislada. No se modificó código, SQL, migraciones, UI, Edge Functions, Auth, Supabase remoto, Telegram, preview ni deployment. No se ejecutaron pruebas. No se crearon cuentas, invitaciones, claves ni secretos. La beta familiar continúa cerrada.


## 10. Contrato de errores y respuestas — 26 de diciembre de 2026

Se creó `CONTRATO_RESPUESTAS_ERRORES_REINTENTOS_ADMIN_INVITACIONES_BETA_MAX10_V0_1.md`.

La matriz se complementa con códigos separados para clave reutilizada con fingerprint distinto, conflicto de estado, conflicto de generación, falta de cupo, rate limit y fallo transitorio. Un timeout o 5xx ambiguo se reintenta con la misma clave; no se genera otra automáticamente. La autorización vigente se valida antes de reproducir un resultado previo. Los códigos y HTTP siguen siendo orientativos, no API implementada.
