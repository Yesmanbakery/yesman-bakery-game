# Auditoría estática de inicialización y viabilidad de autorización atómica — beta privada máximo 10 — V0.1

**Fecha:** 23 de diciembre de 2026  
**Rama documental:** `docs/catalogo-recetas-ficticias-v0-1`  
**Rama de código inspeccionada:** `fix/telegram-resource-feedback-visual-v2`  
**Commit base:** `42a03ef8e2af8bf67fdafe22ec04995008ff2abc`  
**Tipo:** auditoría estática de archivos versionados; no ejecución, no acceso remoto y no implementación.

## 1. Conclusión ejecutiva

El backend ya tiene piezas útiles para una futura beta privada: validación criptográfica de Telegram en Edge Function, cliente administrativo solo en servidor, funciones SQL transaccionales para inicializaciones individuales y creación de sesión con bloqueo por jugador.

Sin embargo, el inicio de sesión actual distribuye el alta y la inicialización en varias llamadas separadas. No hay una comprobación de invitación antes del primer `upsert` de jugador. Por tanto, añadir solo una consulta de allowlist en el handler no bastaría para garantizar que el proceso completo sea atómico ni para impedir efectos parciales ante fallos.

**Recomendación de diseño:** antes de implementar, especificar una única operación privilegiada de bootstrap en base de datos que, dentro de una transacción, compruebe la invitación activa, aplique el cupo máximo de 10, cree/recupere el jugador, inicialice recursos idempotentes y emita la sesión. La validación criptográfica de Telegram debe seguir ocurriendo primero en la Edge Function. La función SQL solo debe aceptar llamadas del servidor confiable.

Esta recomendación no autoriza a crear la función ni la migración.

## 2. Evidencia estática revisada

| Archivo | Hallazgo |
|---|---|
| `supabase/functions/player-session/handler.js` | Valida initData y límite por jugador; luego hace `upsert` de `players`; después llama por separado a wallet, inventario, pedidos y creación de sesión. No consulta invitación antes del upsert. |
| `supabase/functions/player-session/index.ts` | Crea cliente Supabase con `SUPABASE_SERVICE_ROLE_KEY` y valida Telegram en servidor. No expone la clave al cliente en este archivo. |
| `supabase/functions/_shared/player-session.js` | El resolver comprueba hash, revocación, expiración y `players.status = active`; no comprueba invitación. |
| `supabase/functions/logout-player/handler.js` | Revoca solo el token presentado; no todas las sesiones del jugador ni una invitación. |
| `20261211000100_initial_economy_schema.sql` | `players.telegram_user_id` es texto único; estado inicial `active`. Las tablas económicas tienen RLS y privilegios de servidor. |
| `20261211000300_atomic_orders_and_ledger.sql` | `initialize_player_wallet` es una función idempotente; el grant inicial usa ledger. |
| `20261211000500_starter_inventory.sql` | `initialize_player_inventory` es idempotente; otorga inventario inicial una sola vez. |
| `20261211000700_customer_order_board.sql` | `initialize_player_orders` bloquea la fila del jugador y crea los pedidos iniciales una sola vez. |
| `20261211001000_active_session_cap.sql` | `create_player_session` usa bloqueo transaccional por jugador, valida estado activo y mantiene un máximo de cinco sesiones por jugador. No comprueba invitación. |

Las funciones de inicialización individuales son transaccionales dentro de cada llamada RPC, pero las cuatro llamadas del handler no forman una única transacción conjunta.

## 3. Riesgo concreto del flujo actual

El orden observado es:

1. Validar initData.
2. Insertar o actualizar el jugador mediante `upsert`.
3. Inicializar wallet.
4. Inicializar inventario.
5. Inicializar pedidos.
6. Consultar balance.
7. Crear sesión.

Consecuencias:

- Una identidad Telegram válida sin invitación podría alcanzar el `upsert` antes de cualquier autorización de beta.
- Si se añade una comprobación de allowlist después del `upsert`, el jugador ya habría sido creado.
- Si falla una llamada intermedia, pueden quedar registros parciales; las operaciones idempotentes ayudan a reintentar, pero no hacen atómico el conjunto.
- Si la autorización se comprueba en una llamada y la sesión se crea después en otra, una revocación concurrente puede competir con el inicio de sesión.
- El resolver compartido tampoco consulta hoy una invitación activa, por lo que un token existente no queda vinculado a la vigencia de una invitación.

No se afirma que estos escenarios hayan sido reproducidos; se derivan del orden estático de las operaciones.

## 4. Arquitectura objetivo recomendada (pendiente de aprobación)

### Edge Function

1. Verificar origen, método y cuerpo.
2. Validar criptográficamente Telegram initData y antigüedad.
3. Aplicar rate limit.
4. Generar token opaco y hash en servidor.
5. Invocar una única RPC privilegiada de bootstrap con la identidad Telegram ya verificada, metadatos mínimos, hash del token y vencimiento.
6. Devolver token solo si la RPC confirma éxito completo.

La Edge Function nunca debe aceptar un Telegram ID libre del navegador como sustituto de initData validado.

### Operación transaccional de bootstrap

La operación SQL futura debería:

1. Serializar los cambios de cupo de beta mediante un bloqueo transaccional compartido.
2. Comprobar que existe una invitación `active` para la identidad verificada.
3. Aplicar el límite de 10 plazas con una reserva/contabilización segura en la misma transacción.
4. Crear o recuperar el jugador solo después de autorizarlo.
5. Inicializar wallet, inventario y pedidos de forma idempotente.
6. Crear sesión con el control de concurrencia por jugador ya existente o una variante revisada.
7. Confirmar todo junto; cualquier error revierte la operación completa.

La función debe tener `SECURITY DEFINER` solo si es necesario, `search_path` seguro y permisos de ejecución revocados para `public`, `anon` y `authenticated`; solo la identidad de servidor autorizada podrá ejecutarla. Debe revisarse el contrato exacto de roles y grants antes de escribir SQL.

### Resolver y revocación

- El resolver debe exigir invitación `active` en cada solicitud protegida, además de token válido, no expirado, no revocado y jugador activo.
- La revocación debe coordinar el estado de invitación, el bloqueo del jugador y la invalidación de todas las sesiones en una operación transaccional.
- El diseño debe fijar un orden común de bloqueos para bootstrap y revocación y probar solicitudes concurrentes.
- Debe revisarse que todas las operaciones protegidas vuelvan a validar el estado del jugador dentro de sus transacciones de escritura; el chequeo de Edge Function por sí solo no elimina carreras entre autorización y mutación económica.
- Si cualquier comprobación falla o no puede completarse, denegar por defecto.

## 5. Administración: resultado de viabilidad

En los archivos revisados no se identificó una identidad administrativa de operador reutilizable ni una función de administración de invitaciones. La clave `service_role` existe como secreto de servidor para Edge Functions; eso no equivale a un flujo de autenticación de operador humano.

Por tanto, no se recomienda crear todavía un endpoint administrativo invocable desde el navegador ni una herramienta externa que requiera copiar credenciales privilegiadas. Antes debe decidirse y diseñarse cómo se autentica el operador sin exponer secretos ni afectar producción. La administración dentro de la Mini App sigue descartada para esta beta pequeña.

## 6. Próximas decisiones técnicas antes de programar

1. Confirmar el contrato de estados `invited`, `active`, `revoked` y la regla de reserva de plaza.
2. Aprobar el patrón de bootstrap transaccional descrito aquí.
3. Definir el mecanismo administrativo y el operador autorizado, sin registrar todavía IDs reales de familiares.
4. Especificar el tratamiento de operaciones de juego que ya estaban en curso al momento de revocar.
5. Convertir la matriz de aceptación del documento `ESPECIFICACION_ATOMICA_CUPO_10_INVITACIONES_BETA_V0_1.md` en pruebas automatizadas con datos sintéticos.

## 7. Estado y límites

Solo lectura estática de la rama de código y documentación. No se cambió código, SQL, migraciones, UI, base de datos, configuración del bot, token, partida, preview ni deployment. No se consultó Supabase remoto ni se ejecutaron pruebas. No se copiaron ni mostraron secretos.

**Estado:** arquitectura recomendada para revisión; no implementada ni validada. La beta permanece cerrada y el límite de 10 no está activo en el sistema.
