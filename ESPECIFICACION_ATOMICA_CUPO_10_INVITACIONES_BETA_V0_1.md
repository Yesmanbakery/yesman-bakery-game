# Especificación de cupo atómico — beta privada de Telegram — máximo 10 familiares — V0.1

**Fecha:** 23 de diciembre de 2026  
**Rama documental:** `docs/catalogo-recetas-ficticias-v0-1`  
**Base inspeccionada:** `fix/telegram-resource-feedback-visual-v2`, commit `42a03ef8e2af8bf67fdafe22ec04995008ff2abc`.  
**Estado:** contrato de diseño y aceptación; no es implementación ni prueba.

## 1. Objetivo e invariantes obligatorios

La beta privada admite como máximo **10 cuentas Telegram verificadas con plaza reservada o activa**. El cupo se controla en el servidor y la base de datos, nunca mediante un contador del navegador.

Invariantes:

1. En todo momento, el número de invitaciones `invited` + `active` es menor o igual a 10.
2. Cada identidad Telegram verificada puede tener como máximo una invitación/plaza.
3. `invited` reserva una plaza, pero no permite jugar.
4. `active` reserva una plaza y permite jugar.
5. `revoked` no permite jugar. La plaza solo se considera liberada cuando el cambio de estado y la invalidación de todas las sesiones quedan confirmados en una misma operación atómica.
6. Un error, timeout, estado desconocido o conflicto al comprobar cupo/autorización debe denegar la operación; nunca conceder una plaza provisional.
7. No se permite auto-registro ni entrada por disponer del enlace de Telegram.

El cupo es de plazas simultáneamente reservadas/autorizadas, no de altas históricas. Las cuentas revocadas pueden permanecer en el registro de auditoría sin consumir plaza.

## 2. Máquina de estados propuesta

| Estado actual | Acción administrativa | Estado resultante | Efecto sobre cupo | Acceso |
|---|---|---|---|---|
| No existe | Crear invitación | `invited` | Reserva 1 plaza | No |
| `invited` | Activar | `active` | Conserva plaza | Sí |
| `active` | Revocar | `revoked` | Libera plaza al confirmar revocación total | No |
| `invited` | Revocar/cancelar | `revoked` | Libera plaza al confirmar operación | No |
| `revoked` | Nueva invitación explícita | `invited` | Reserva plaza si hay cupo | No |
| `revoked` | Activar directamente | Rechazado | Sin cambio | No |

La reactivación no es automática. Para reducir ambigüedades, una cuenta revocada debe pasar por una nueva invitación explícita y una activación administrativa posterior.

## 3. Reserva y concurrencia

La comprobación del cupo y la reserva deben formar una sola operación transaccional serializada en servidor/base de datos.

Contrato de la operación:

1. Validar que la identidad Telegram procede de initData con firma válida; no aceptar IDs enviados libremente por el cliente.
2. Iniciar transacción.
3. Obtener un bloqueo transaccional común para las operaciones que cambian el cupo, o utilizar otro mecanismo de serialización equivalente que haya sido probado.
4. Consultar el estado actual de la identidad y contar las plazas reservadas `invited` + `active` dentro de la misma transacción.
5. Si la identidad ya tiene una plaza válida, aplicar únicamente la transición permitida; no crear duplicados.
6. Si no tiene plaza y el total ya es 10, rechazar sin insertar ni activar nada.
7. Si el total es menor que 10, insertar o cambiar al estado permitido y confirmar.
8. Ante cualquier error, revertir la transacción completa.

No es suficiente hacer un `COUNT` seguido de un `INSERT` sin bloqueo/serialización: dos operadores concurrentes podrían observar nueve plazas y reservar ambas, creando una undécima plaza.

La misma disciplina debe aplicarse a crear, activar, revocar y volver a invitar. La revocación debe coordinarse con la creación de sesiones para que una sesión no pueda quedar válida después de completarse la revocación.

## 4. Integración con inicio y resolución de sesión

- La validación criptográfica de Telegram ocurre antes de confiar en la identidad.
- Antes de crear jugador, wallet, inventario, pedidos o sesión, el servidor exige invitación `active`.
- Una cuenta `invited`, `revoked` o sin registro no crea jugador ni recursos.
- La creación de sesión debe comprobar de nuevo la invitación dentro de la operación transaccional que emite la sesión.
- El resolver compartido comprueba autorización vigente en cada solicitud protegida; una sesión opaca válida por sí sola no basta.
- Si no puede comprobarse la invitación, la ruta deniega por defecto.
- La revocación cambia el estado e invalida todas las sesiones del jugador de forma atómica. Si no puede completar ambas cosas, la transacción no debe dejar la invitación revocada con sesiones todavía aceptables.
- Las rutas protegidas no deben tener una vía alternativa que omita el resolver.

## 5. Contrato de administración

La administración queda fuera de la Mini App. Las operaciones mínimas son:

- Crear invitación en estado `invited`.
- Activar invitación.
- Revocar invitación y todas sus sesiones.
- Consultar el estado y el cupo agregado, sin exponer la lista a participantes.

Cada operación requiere autenticación y autorización administrativa verificadas en servidor, privilegio mínimo, protección contra ejecución accidental en producción e historial de auditoría. CORS, ocultar botones, una URL difícil de adivinar o una sesión normal de jugador no son autenticación administrativa.

No se decide aquí quién será el operador ni qué mecanismo administrativo se implementará. No se guardarán IDs reales de familiares en este documento.

## 6. Matriz de aceptación obligatoria

| Escenario | Resultado exigido |
|---|---|
| Crear invitaciones hasta completar 10 plazas | Las diez reservas se aceptan. |
| Intentar crear la plaza 11 | Rechazo; el total sigue en 10. |
| Dos operadores intentan reservar simultáneamente las plazas 10 y 11 | Solo una reserva puede ocupar la última plaza; total máximo 10. |
| Varias solicitudes simultáneas para la misma identidad | Una sola plaza; sin jugadores, wallets, inventarios ni pedidos duplicados. |
| Invitación `invited` intenta iniciar sesión | Rechazo sin crear jugador ni recursos. |
| Identidad sin invitación intenta iniciar sesión | Rechazo sin crear jugador ni recursos. |
| Invitación `active` con initData inválido/caducado | Rechazo sin mutación. |
| Revocar una invitación con varias sesiones | Todas las sesiones quedan rechazadas tras confirmar la operación. |
| Revocación y solicitud protegida concurrentes | Al finalizar la revocación, ninguna sesión de esa identidad puede completar una operación autorizada posterior. |
| Error al contar cupos o consultar invitación | Rechazo; no reserva ni acceso. |
| Revocar y volver a invitar explícitamente | La nueva reserva solo se acepta si hay plaza disponible; requiere nueva activación. |
| Cuenta revocada intenta reutilizar token antiguo | Rechazo en todas las rutas protegidas. |
| Intento de administración desde sesión normal de jugador | Rechazo sin cambios. |

Las pruebas deben verificar tanto el resultado funcional como los efectos laterales en tablas: ninguna cuenta no autorizada debe recibir jugador, wallet, inventario, pedidos ni sesión.

## 7. Evidencias necesarias para cerrar esta especificación

- Revisión de la migración/operación transaccional y restricciones de unicidad.
- Pruebas automatizadas de transiciones y límite máximo.
- Prueba concurrente reproducible con datos sintéticos que demuestre que nunca existen más de 10 plazas.
- Pruebas de inicio, resolución y revocación de sesión, incluidos errores de dependencia.
- Revisión de todas las rutas protegidas y de permisos de las operaciones administrativas.
- Evidencia de ejecución en entorno aislado, identificando inequívocamente que no es producción.

No se considerará suficiente una prueba manual con una sola cuenta ni un límite visual en la interfaz.

## 8. Límites y estado

Este documento no modifica código, SQL, migraciones, UI, base de datos, configuración del bot, token, partida, preview ni deployment. No se consultó Supabase remoto ni se ejecutaron pruebas. No autoriza implementación, migración, publicación, invitación de familiares ni operaciones con wallets.

**Estado:** contrato de diseño propuesto para aprobación técnica posterior. El cupo de 10 no está implementado ni verificado; la beta permanece cerrada hasta superar todas las puertas P0 de `PUERTAS_UNICAS_PREPARACION_BETA_PRIVADA_MAX10_V0_1.md`.
