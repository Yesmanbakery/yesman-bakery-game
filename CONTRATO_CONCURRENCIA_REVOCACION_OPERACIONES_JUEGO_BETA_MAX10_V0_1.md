# Contrato de concurrencia entre revocación y operaciones de juego — beta privada máximo 10 — V0.1

**Fecha:** 23 de diciembre de 2026  
**Rama:** `docs/catalogo-recetas-ficticias-v0-1`  
**Tipo:** especificación documental; no es implementación ni evidencia de pruebas.

## 1. Propósito

Cerrar el caso que no queda resuelto con invalidar tokens: una solicitud protegida puede haber validado su sesión y seguir ejecutándose cuando el operador revoca al participante.

La regla de seguridad debe expresarse sobre el estado confirmado en base de datos, no solo sobre el momento en que el handler HTTP leyó la sesión.

## 2. Semántica de revocación

Se propone la siguiente semántica estricta:

- Una operación protegida que ya obtuvo autorización y el bloqueo transaccional acordado puede terminar antes de que la revocación confirme; la revocación espera su finalización.
- La revocación solo se considera completada cuando la invitación queda `revoked` y todas las sesiones de ese jugador quedan invalidadas en la misma transacción.
- Después del commit de revocación, ninguna operación protegida nueva puede confirmar cambios para ese jugador.
- Una solicitud que solo validó el token en el handler, pero todavía no obtuvo autorización transaccional, debe fallar si la revocación ganó la carrera.
- Si falla cualquier paso de revocación, se revierte todo y no se informa que la revocación se completó.
- Los errores o estados desconocidos al comprobar autorización deniegan por defecto.

Esto evita prometer que una solicitud HTTP ya recibida se cancela mágicamente. La garantía verificable es que ninguna mutación protegida pueda confirmarse después del commit de revocación.

## 3. Punto de serialización por jugador

Todas las operaciones que puedan crear una sesión, revocar acceso o mutar datos de juego deben coordinarse mediante un mecanismo común de serialización por jugador.

El mecanismo concreto queda pendiente de revisión de las funciones SQL existentes. Puede ser un bloqueo de fila estable del jugador o un bloqueo transaccional equivalente, siempre que todas las rutas relevantes lo adquieran en el mismo orden y dentro de la transacción que realiza la mutación.

No basta con:
- validar sesión en Edge Function y después llamar una RPC independiente sin revalidación;
- consultar invitación sin bloquearla y mutar datos más tarde;
- revocar tokens en una transacción separada de la actualización de invitación;
- confiar en que el cliente refresque o cierre la Mini App.

## 4. Orden de bloqueos propuesto

Para evitar interbloqueos, el diseño debe fijar un orden único y documentarlo en cada RPC. Como punto de partida sujeto a revisión del esquema real:

1. Bloqueo global de cupo beta, solo en operaciones que crean, activan o liberan plazas.
2. Fila de invitación del participante.
3. Fila del jugador.
4. Filas de sesiones del jugador, en orden estable.
5. Filas específicas de la operación de juego, siguiendo el orden ya establecido por cada función transaccional.

Las operaciones de juego ordinarias no necesitan tomar el bloqueo global de cupo si no cambian plazas; sí deben sincronizarse con la autorización individual. La revocación debe adquirir los bloqueos compatibles con el flujo de juego antes de invalidar las sesiones.

**Importante:** este orden es una propuesta, no una afirmación sobre el orden actual del código. Antes de implementarlo hay que inspeccionar todas las funciones SQL y construir un grafo de adquisición de bloqueos. Si una función existente bloquea primero una fila de pedido o inventario y después al jugador, no se debe introducir el orden anterior a ciegas: hay que reconciliarlo para evitar deadlocks.

## 5. Requisitos para cada tipo de operación

### Bootstrap / inicio de sesión

- Validar criptográficamente initData en servidor antes de usar la identidad.
- En una única transacción, comprobar invitación activa, serializar con revocación, crear/recuperar jugador, inicializar recursos idempotentes y crear sesión.
- Si la invitación no está activa o no puede leerse, no crear jugador, wallet, inventario, pedidos ni sesión.
- Devolver el token al cliente solo después del commit completo.

### Resolver de sesión

- Validar hash del token, expiración, revocación y estado del jugador.
- Comprobar invitación activa; error, ausencia o estado desconocido implica rechazo.
- Para operaciones que mutan datos, esta comprobación del handler es una defensa inicial, no sustituye la comprobación transaccional dentro de la RPC que efectúa la mutación.
- No permitir rutas protegidas que acepten un `player_id` o token sin resolver y autorización.

### Mutaciones de juego

Cada RPC que cambie wallet, ledger, inventario, producción, pedidos, perfil o marketplace debe validar autorización vigente dentro de su propia transacción y sincronizarse con el mismo punto de serialización por jugador.

Esto es necesario porque una comprobación en Edge Function puede quedar obsoleta entre la validación y la escritura. No debe asumirse que el resolver compartido por sí solo elimina esa carrera.

### Revocación

En una transacción:

1. Adquirir los bloqueos en el orden aprobado.
2. Comprobar que la invitación existe y que la transición está permitida.
3. Cambiar el estado a `revoked`.
4. Invalidar todas las sesiones del jugador, no solo el token presentado.
5. Registrar actor, fecha, motivo categorizado y resultado sin guardar tokens ni secretos.
6. Confirmar todo junto.

La plaza solo se libera al confirmar la transacción completa. La operación debe ser idempotente: repetir una revocación ya completada no reactiva ni altera la cuenta.

### Lecturas

Las lecturas protegidas también deben comprobar autorización vigente. Se debe definir si una lectura que ya empezó antes de la revocación puede terminar de responder. Propuesta: puede terminar si obtuvo autorización antes del punto de serialización de la revocación; toda lectura iniciada después del commit debe rechazarse. Las lecturas no deben provocar efectos laterales.

## 6. Matriz de carreras y resultados

| Carrera | Resultado obligatorio |
|---|---|
| Bootstrap gana el bloqueo antes de revocar | Bootstrap termina o revierte; la revocación espera y después invalida la sesión creada. |
| Revocación gana el bloqueo antes del bootstrap | Bootstrap rechaza; no crea recursos ni sesión. |
| Mutación de juego gana el bloqueo antes de revocar | La mutación puede confirmar primero; la revocación espera y luego confirma. |
| Revocación gana antes de una mutación | La mutación rechaza y no cambia saldo, inventario, pedidos ni mercado. |
| Dos mutaciones del mismo jugador compiten | Se conserva la consistencia de las reglas existentes y ambas validan autorización en su transacción. |
| Error al invalidar una de varias sesiones | Rollback total; no liberar plaza ni declarar revocación completada. |
| Timeout o error al consultar invitación | Rechazo sin mutación. |
| Reintento de revocación tras respuesta perdida | Resultado idempotente; el estado final sigue siendo revoked y no quedan sesiones válidas. |
| Una sesión antigua se presenta tras revocar | Rechazo en todas las rutas protegidas. |

## 7. Pruebas concurrentes exigidas

En un PostgreSQL local desechable, con dos o más conexiones independientes y datos sintéticos:

1. Pausar bootstrap después de adquirir su bloqueo; lanzar revocación; comprobar que la revocación espera y que, al terminar, no queda sesión válida.
2. Pausar revocación después de adquirir su bloqueo; lanzar bootstrap; comprobar que bootstrap espera y luego rechaza.
3. Repetir la misma pareja de pruebas con una mutación económica real del conjunto de RPC revisadas.
4. Forzar error al invalidar sesiones; comprobar rollback de estado de invitación y cupo.
5. Lanzar múltiples mutaciones y revocación en órdenes variados; verificar invariantes del ledger e inventario.
6. Repetir con una respuesta de red perdida y reintentos idempotentes.
7. Confirmar que ninguna operación de una identidad revocada puede confirmar cambios después del commit de revocación.

Las pruebas deben comprobar filas y balances antes/después, no limitarse al código HTTP.

## 8. Criterios para cerrar el diseño

- Inventario completo de RPC y rutas protegidas que mutan datos.
- Orden real de bloqueos revisado por función y ausencia de ciclos conocidos.
- Punto de serialización compartido por bootstrap, revocación y mutaciones.
- Todas las escrituras vuelven a validar autorización dentro de su transacción.
- Pruebas con conexiones PostgreSQL independientes reproducibles.
- Pruebas de rollback, reintentos e invariantes económicas.
- Evidencia inequívoca de que el entorno es local/desechable y no producción.

Si alguna mutación no puede integrarse con el punto de serialización, debe permanecer deshabilitada para la beta hasta resolverlo.

## 9. Estado y límites

Este documento no modifica código, SQL, migraciones, UI, base de datos, configuración de Telegram, token, partida, preview ni deployment. No ejecuta pruebas ni consulta Supabase remoto. No contiene IDs reales de familiares.

**Estado:** propuesta de contrato pendiente de revisión contra todas las RPC existentes. No demuestra que la revocación actual satisfaga estas garantías. La beta permanece cerrada; el máximo de 10 plazas todavía no está implementado ni verificado.
