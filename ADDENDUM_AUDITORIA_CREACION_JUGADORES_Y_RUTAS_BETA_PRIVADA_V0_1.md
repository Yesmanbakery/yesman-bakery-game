# Addendum — verificación de creación de jugadores y protección de rutas

**Fecha:** 23 de diciembre de 2026  
**Rama inspeccionada:** `fix/telegram-resource-feedback-visual-v2`  
**Commit de referencia:** `42a03ef8e2af8bf67fdafe22ec04995008ff2abc`  
**Tipo:** auditoría estática de archivos; no certifica el entorno desplegado.

## 1. Hallazgo confirmado: jugador nuevo nace activo

La migración `supabase/migrations/20261211000100_initial_economy_schema.sql` define:

- `players.status` como `NOT NULL DEFAULT 'active'`.
- Los únicos estados permitidos en esa definición son `active` y `blocked`.

No se encontró en el listado de migraciones de esta rama otra migración que cambie ese valor por defecto o incorpore una tabla de invitaciones/allowlist. Esto no descarta configuración externa ni cambios en la base desplegada; únicamente describe los archivos inspeccionados.

## 2. Secuencia actual de inicio de sesión

En `supabase/functions/player-session/handler.js` se observa este orden:

1. Valida initData de Telegram.
2. Aplica límite de solicitudes de inicio de sesión.
3. Ejecuta upsert en `players` usando `telegram_user_id`.
4. Lee `status` y rechaza únicamente si no es `active`.
5. Inicializa wallet, inventario y pedidos mediante RPC.
6. Lee el saldo y crea una sesión opaca.

Combinado con el valor por defecto `active`, esto confirma un riesgo concreto en el código: una identidad Telegram válida que no exista aún en `players` puede ser insertada como activa por el upsert y superar la comprobación de estado. No hay comprobación explícita de invitación antes del upsert ni antes de inicializar recursos.

Esto es un hallazgo de código, no una prueba de acceso en el servicio desplegado.

## 3. Rutas de juego revisadas

Se inspeccionaron los handlers de:

- `buy-flour`
- `enqueue-production`
- `fulfill-order`
- `get-bakery-state`
- `marketplace`
- `update-player-profile`

Todos importan `resolvePlayerSession` como resolver predeterminado y lo ejecutan antes de procesar la operación protegida. `logout-player` utiliza la función de hash de token para revocar la sesión, no es una ruta de juego ordinaria.

La revisión confirma un patrón común de sesión para las rutas enumeradas. No demuestra la configuración desplegada ni sustituye pruebas de autorización.

## 4. Diseño recomendado para la beta familiar

Antes de crear o recuperar el jugador, el servidor debería exigir una invitación activa vinculada al identificador Telegram ya autenticado. El control debe:

- Denegar por defecto cuando no exista invitación activa.
- No aceptar el estado `active` por sí solo como prueba de invitación.
- Comprobar invitación antes de crear el jugador o inicializar wallet, inventario, pedidos o sesión.
- Permitir revocar la invitación y bloquear también las sesiones ya emitidas.
- Mantener la lista fuera del cliente y no exponer identificadores de participantes entre familiares.
- Ser transaccional o diseñarse para evitar carreras entre revocación e inicio de sesión.

La opción más clara es un registro de invitaciones administrado exclusivamente por el servidor, con estado activo/revocado y fechas de auditoría. No se propone aún un esquema SQL definitivo ni se ha implementado.

## 5. Pruebas necesarias antes de invitar

En un entorno aislado y con datos de prueba:

1. Invitado nuevo: entra y se inicializan recursos una sola vez.
2. No invitado nuevo: rechazo antes de crear jugador, recursos o sesión.
3. Invitación revocada: rechazo de nuevos inicios.
4. Sesión emitida antes de revocar: todas las rutas protegidas la rechazan después de revocar.
5. Cuenta bloqueada: no recupera acceso aunque tenga una invitación antigua.
6. InitData inválido o caducado: no crea jugador ni sesión.
7. Reintentos y solicitudes concurrentes: no duplican recursos ni eluden la autorización.

## 6. Estado y límites

- **Confirmado en código:** `players.status` tiene default `active`; el handler hace upsert antes de comprobar estado; la comprobación de allowlist no aparece en ese flujo.
- **Confirmado en código:** las seis rutas de juego enumeradas usan `resolvePlayerSession`.
- **No confirmado:** estado real de Supabase desplegado, triggers/configuración externa, allowlist fuera del repositorio, dominio CORS efectivo, bot publicado o comportamiento end-to-end.
- **No realizado:** cambios de código, SQL, migraciones, pruebas, llamadas a Supabase remoto, configuración de Telegram/BotFather, cambios de token, UI, partida, preview o despliegue.

**Decisión operativa:** no invitar familiares todavía. El siguiente paso es presentar y aprobar un plan técnico concreto de allowlist y revocación; después se podrá valorar su implementación aislada y pruebas, sin tocar producción.


## 7. Verificación adicional de revocación y permisos

Se inspeccionaron también las migraciones de sesiones, retención y el resolver compartido:

- `player_sessions` almacena hashes de tokens, tiene RLS habilitado y revoca acceso a los roles `public`, `anon` y `authenticated`; concede operaciones a `service_role`.
- `resolvePlayerSession` exige hash coincidente, sesión no revocada, no expirada y jugador con estado `active`. No consulta una invitación ni una allowlist.
- `logout-player` revoca únicamente la sesión cuyo token se presenta; no revoca todas las sesiones de un jugador.
- La migración de retención elimina sesiones expiradas o revocadas con un periodo de gracia de 30 días; no constituye un mecanismo de revocación inmediata.

**Implicación para el diseño:** comprobar la invitación solo durante el inicio de sesión no es suficiente. La autorización de beta debe comprobarse también al resolver cada sesión protegida, o la revocación debe invalidar todas las sesiones del jugador de forma atómica y verificable. La recomendación más segura es combinar ambos controles: el resolver comprueba invitación activa y la operación de revocación invalida las sesiones existentes.

No se inspeccionaron datos remotos ni se ejecutaron consultas o pruebas.
