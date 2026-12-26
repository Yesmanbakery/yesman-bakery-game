# Especificación física consolidada de invitaciones y administración — beta máximo 10

**Proyecto:** Bakery Dulce Linaje M&R  
**Fecha:** 24 de diciembre de 2026  
**Repositorio:** `Yesmanbakery/yesman-bakery-game` (nombre técnico del repositorio, no el nombre comercial del proyecto)  
**Rama de código auditada en solo lectura:** `fix/telegram-resource-feedback-visual-v2`  
**Commit de referencia:** `42a03ef8e2af8bf67fdafe22ec04995008ff2abc`  
**Rama documental:** `docs/catalogo-recetas-ficticias-v0-1`  
**Estado:** especificación de diseño consolidada; no es migración aprobada ni implementación. No se ejecutó SQL.

## 1. Alcance y autoridad

Esta especificación consolida el diseño de invitaciones, cupo, ciclo de vida, identidad administrativa, permisos, idempotencia, auditoría, RLS/GRANT y transacciones para la beta privada familiar de Bakery Dulce Linaje M&R.

Se debe leer junto con:
- `CONTRATO_CONSOLIDADO_ADMISION_AUTORIZACION_LOCKS_REVOCACION_BETA_MAX10_V0_2.md`;
- `CONTRATO_OPERATIVO_ADMINISTRACION_INVITACIONES_BETA_MAX10_V0_1.md`;
- `REVISION_COHERENCIA_DISENO_FISICO_Y_ADMIN_INVITACIONES_BETA_MAX10_V0_1.md`;
- `AUDITORIA_ESTATICA_GRAFO_BLOQUEOS_ORDEN_LOCKS_BETA_MAX10_V0_1.md`;
- `AUDITORIA_ESTATICA_CONSTRAINTS_INDICES_TRIGGERS_BETA_MAX10_V0_1.md`.

Si un borrador anterior contradice esta especificación, prevalecen los invariantes de admisión del contrato consolidado y las aclaraciones de esta versión. Esta especificación no autoriza cambios de código, migraciones, conexión remota ni despliegues.

## 2. Invariantes obligatorios

1. La beta admite como máximo diez identidades con invitación `invited` o `active`.
2. `invited` reserva una plaza, pero no permite bootstrap ni juego.
3. Solo una acción administrativa explícita cambia `invited → active`.
4. `active` es el único estado que permite bootstrap, sesión y mutaciones del juego.
5. `revoked` no permite acceso; la plaza se libera solo al commit de la revocación completa y de la invalidación de todas las sesiones.
6. Una identidad Telegram verificada tiene una sola fila vigente de invitación.
7. Re-invitar abre una nueva generación lógica sobre la fila existente; no crea una segunda fila ni revive sesiones anteriores.
8. El bootstrap de jugador es una única transacción y no activa invitaciones.
9. La identidad del jugador procede únicamente del initData Telegram validado criptográficamente en servidor.
10. Cada mutación protegida vuelve a validar invitación y jugador dentro de su propia transacción.
11. Fallos de autenticación, autorización, auditoría, idempotencia, locks o escritura producen denegación y rollback.
12. No se almacenan initData, tokens, JWT completos, secretos ni códigos MFA en las tablas administrativas.

## 3. Modelo físico propuesto

### 3.1 `beta_capacity`

Una única fila de serialización:
- `id smallint PRIMARY KEY CHECK (id = 1)`;
- `max_slots smallint NOT NULL CHECK (max_slots = 10)`;
- `updated_at timestamptz NOT NULL`.

No se mantiene contador mutable. Para crear/re-invitar o revocar, la transacción toma `SELECT ... FOR UPDATE` de esta fila y calcula `COUNT(*)` de invitaciones con estado `invited` o `active`. La fila singleton serializa la reserva/liberación de plazas. No es necesaria en activación ni en bootstrap porque esos actos no cambian el número de plazas.

La ausencia de la fila singleton debe provocar fallo cerrado, nunca crearla automáticamente desde una solicitud de jugador.

### 3.2 `beta_invitations`

Una fila por identidad Telegram:
- `id uuid PRIMARY KEY`;
- `telegram_user_id text NOT NULL UNIQUE`, con el mismo formato validado que `players.telegram_user_id`;
- `status text NOT NULL CHECK (status IN ('invited','active','revoked'))`;
- `generation bigint NOT NULL CHECK (generation >= 1)`;
- `player_id uuid NULL UNIQUE REFERENCES players(id) ON DELETE RESTRICT`;
- `created_at timestamptz NOT NULL`;
- `updated_at timestamptz NOT NULL`;
- `activated_at timestamptz NULL`;
- `revoked_at timestamptz NULL`;
- `version bigint NOT NULL DEFAULT 0 CHECK (version >= 0)`.

Constraints de estado:
- `invited`: `activated_at IS NULL AND revoked_at IS NULL`;
- `active`: `activated_at IS NOT NULL AND revoked_at IS NULL`;
- `revoked`: `revoked_at IS NOT NULL`.

La generación se incrementa al re-invitar. Al abrir un nuevo ciclo, la fila pasa de `revoked` a `invited`, se limpia el estado operativo de timestamps de ese ciclo y se conserva `player_id` como vínculo histórico al mismo jugador si la identidad coincide. La autorización de sesiones y operaciones nunca se hereda: todo token anterior debe permanecer revocado y el jugador solo vuelve a operar después de una activación administrativa y un bootstrap autorizado. No borrar el jugador ni su historial económico.

El procedimiento de re-invitación debe verificar que `player_id`, `players.telegram_user_id` y la identidad objetivo siguen coincidiendo. Cualquier discrepancia aborta.

### 3.3 `beta_admin_principals`

Registro privado de administradores:
- `auth_user_id uuid PRIMARY KEY REFERENCES auth.users(id) ON DELETE RESTRICT`;
- `status text NOT NULL CHECK (status IN ('active','revoked'))`;
- `role text NOT NULL CHECK (role IN ('beta_operator'))`;
- `created_at timestamptz NOT NULL`;
- `created_by uuid NULL REFERENCES beta_admin_principals(auth_user_id)`;
- `revoked_at timestamptz NULL`;
- `revoked_by uuid NULL REFERENCES beta_admin_principals(auth_user_id)`.

No se admiten altas automáticas, autoasignación de rol ni invitaciones administrativas públicas. El principal se provisiona mediante procedimiento controlado fuera del juego, una vez que el operador haya sido elegido y autenticado; no se incluye correo, ID ni nombre de ninguna persona en el repositorio.

Para la beta pequeña se propone un único rol `beta_operator`; la autorización comprueba permisos específicos por acción en las funciones:
- `beta.capacity.read`;
- `beta.invitation.create`;
- `beta.invitation.activate`;
- `beta.invitation.revoke`.

No se permite administrar otros principales desde estas operaciones. Añadir o revocar administradores requiere un proceso separado y revisado.

### 3.4 `beta_invitation_events`

Historial append-only:
- `id uuid PRIMARY KEY`;
- `invitation_id uuid NOT NULL REFERENCES beta_invitations(id) ON DELETE RESTRICT`;
- `generation bigint NOT NULL CHECK (generation >= 1)`;
- `event_type text NOT NULL CHECK (event_type IN ('created','activated','revoked','reinvited'))`;
- `actor_auth_user_id uuid NOT NULL REFERENCES auth.users(id) ON DELETE RESTRICT` para los cuatro eventos administrativos de mutación;
- `request_key_digest text NOT NULL` — HMAC determinista de la clave opaca; nunca almacenar la clave original;
- `request_fingerprint text NOT NULL` — huella de la solicitud canónica, ligada al objetivo normalizado, invitación, generación/estado esperado y parámetros permitidos;
- `correlation_id uuid NOT NULL`;
- `created_at timestamptz NOT NULL`;
- `metadata jsonb NOT NULL DEFAULT '{}'::jsonb`.

Índice único recomendado: `UNIQUE(actor_auth_user_id, event_type, request_key_digest)`. La misma clave y huella devuelve el resultado confirmado anterior; la misma clave con otra huella se rechaza, incluso si cambia objetivo o generación. Cada operación lógica nueva usa una clave nueva. La rotación/versionado de la clave HMAC debe mantener lookup de reintentos vigentes y se definirá antes de implementar. Los eventos no se actualizan ni eliminan por roles de aplicación. La metadata solo contiene información operativa mínima y no secretos.

### 3.5 Idempotencia administrativa

El evento comprometido funciona como registro del resultado idempotente. Para una clave repetida:
- misma persona administradora + mismo tipo de operación + misma clave + misma huella: devolver el resultado previamente confirmado sin repetir la mutación ni el evento;
- misma clave con distinta huella: rechazar como conflicto;
- solicitud que hizo rollback: no dejó mutación ni evento y puede reintentarse.

La constraint única es la última barrera ante carreras. La comprobación previa en código no sustituye la unicidad transaccional.

## 4. Autenticación administrativa y frontera de confianza

**Recomendación de diseño:** usar Supabase Auth separado de Telegram, con MFA, y ejecutar RPC administrativas bajo el JWT del usuario autenticado con rol PostgreSQL `authenticated`, no mediante una llamada genérica privilegiada que acepte un `actor_id` arbitrario.

La función privilegiada debe derivar la identidad con `auth.uid()` del JWT verificado y consultar `beta_admin_principals` en la misma transacción para comprobar:
- principal existente y `status = 'active'`;
- rol permitido;
- permiso específico para la operación;
- nivel MFA exigido por la política aprobada, verificable en los claims de sesión del proveedor.

No confiar en un `actor_id` enviado por el cliente, `user_metadata`, nombre de usuario, email sin verificar, CORS, URL secreta, sesión Telegram ni claims de rol antiguos.

Las RPC administrativas pueden usar `SECURITY DEFINER` solo con:
- `search_path = ''`;
- nombres de tablas y funciones completamente cualificados;
- owner controlado y mínimo;
- validación estricta de parámetros;
- `EXECUTE` concedido únicamente a `authenticated` según corresponda;
- `EXECUTE` revocado explícitamente de `PUBLIC`, `anon` y `service_role` si no existe una necesidad demostrada.

No conceder DML directo sobre las tablas administrativas a `anon`, `authenticated` ni `service_role`. Las funciones administrativas no deben aceptar actor como parámetro de autoridad. Si una futura arquitectura usa Edge Function, debe preservar y verificar la identidad del usuario final y no convertir una clave `service_role` en sustituto de esa identidad.

**MFA:** exigir sesión con nivel MFA alto (por ejemplo, AAL2 si el proveedor y versión desplegados lo exponen de forma verificable). La ventana de reautenticación reciente debe fijarse antes de implementar. No asumir que un claim concreto está disponible sin verificarlo en el entorno local y la versión del proveedor. Si no se puede demostrar MFA requerido, denegar.

No elegir aún administrador, correo, proveedor MFA, dominio ni procedimiento de recuperación.

## 5. RLS y permisos

- Habilitar RLS en las cuatro tablas administrativas.
- No crear políticas de lectura/escritura para `anon`.
- No permitir DML directo desde clientes autenticados.
- Revocar privilegios de tabla de `PUBLIC`, `anon`, `authenticated` y `service_role` cuando la función pueda operar mediante RPC controlada.
- Conceder solo `EXECUTE` de las RPC necesarias al rol `authenticated`; las funciones comprueban `auth.uid()`, principal activo, rol, permiso y MFA.
- Los helpers internos no reciben `EXECUTE` de roles de cliente.
- El owner de `SECURITY DEFINER` no debe ser un rol que el cliente pueda asumir.
- El acceso de lectura de cupo debe devolver únicamente agregados (reservadas, libres); no enumerar identidades a usuarios de juego.
- Las tablas de eventos no admiten UPDATE/DELETE desde funciones operativas.

RLS/GRANT son defensa en profundidad; la autorización se vuelve a verificar dentro de cada función.

## 6. Operaciones transaccionales

### Crear invitación
1. Verificar principal administrativo, permiso, MFA y clave idempotente.
2. Bloquear `beta_capacity(id=1)`.
3. Bloquear fila de invitación existente por identidad, si existe.
4. Comprobar estado inexistente o `revoked`; no duplicar una invitación vigente.
5. Contar `invited + active`; rechazar si ya hay diez.
6. Insertar nueva fila `invited` con generación 1, o re-invitar con generación incrementada.
7. Insertar evento `created` o `reinvited` y huella de idempotencia.
8. Commit.

### Activar invitación
1. Verificar principal, permiso, MFA e idempotencia.
2. Bloquear invitación.
3. Exigir `invited`.
4. Cambiar a `active`, fijar `activated_at`, incrementar `version`.
5. Insertar evento `activated`.
6. Commit.

No crear jugador ni recursos en esta operación.

### Bootstrap
1. Edge valida firma, antigüedad y origen del initData Telegram.
2. Obtiene Telegram ID exclusivamente del initData validado.
3. Llama una RPC única de bootstrap.
4. RPC bloquea invitación, exige `active`, valida vínculo de jugador.
5. Adquiere advisory lock de sesión y bloquea jugador en orden canónico.
6. Inicializa wallet, inventario y pedidos idempotentemente.
7. Crea sesión en la misma transacción.
8. Commit; solo después devuelve el token opaco.

No se toma lock global de cupo porque la invitación activa ya reservó plaza. `invited` y `revoked` deben abortar antes de crear jugador o recursos.

### Revocar
1. Verificar principal, permiso, MFA e idempotencia.
2. Bloquear fila singleton de cupo.
3. Bloquear invitación.
4. Adquirir advisory lock de sesiones.
5. Bloquear jugador asociado, si existe.
6. Revocar todas las sesiones activas.
7. Cambiar invitación a `revoked`, fijar `revoked_at`, incrementar `version`.
8. Insertar evento `revoked`.
9. Commit.

Si falla la invalidación de cualquier sesión o la auditoría, rollback total; la plaza no se libera.

## 7. Orden de locks para el alcance de beta sin marketplace

El marketplace P2P queda aplazado y fuera del alcance funcional de esta beta. No debe añadirse complejidad de locks comprador/vendedor a la puerta P0. Si en el futuro se reactiva, tendrá un contrato independiente y una revisión nueva.

**No existe un orden universal inventariado → wallet para todas las RPC actuales.** La auditoría estática encontró secuencias distintas:
- `purchase_flour`: jugador → wallet → inventario → ledger;
- `enqueue_production`: jugador → trabajo de producción → inventario → wallet/ledger;
- `fulfill_customer_order`: jugador → pedido → trabajo → inventario → ledger/wallet y efectos de XP.
La fila de `players` es hoy el lock común que serializa las mutaciones del mismo jugador. Esa garantía solo es válida si cada caller y helper privilegiado adquiere primero ese lock y valida la invitación; un helper que lo omita rompe la serialización.

Orden de admisión y sesión propuesto:
1. `beta_capacity`, únicamente crear/re-invitar/revocar cuando cambie la reserva;
2. `beta_invitations`;
3. advisory lock de sesiones, únicamente en bootstrap/creación o revocación de sesiones;
4. fila `players`;
5. recursos de negocio y filas relacionadas según la operación;
6. inventario y wallet en el orden específico ya establecido por cada RPC, sin imponer un orden global falso;
7. ledger, triggers y eventos derivados dentro de la misma transacción.

Reglas:
- No adquirir después un lock de nivel anterior una vez tomado uno posterior.
- Operaciones del jugador validan/bloquean primero invitación y luego jugador; el orden exacto entre advisory lock y jugador debe seguir el contrato de sesión: invitación → advisory → jugador.
- Crear/re-invitar/revocar serializa primero la capacidad global; la revocación continúa con invitación → advisory → jugador y libera plaza solo al commit.
- Todas las funciones auxiliares y triggers deben respetar el grafo transitivo y no mutar wallet/inventario saltándose el lock común del jugador.
- Los refresh HTTP GET que mutan estado se consideran mutaciones y deben validar autorización en su transacción.
- Las RPC de perfil, producción, compra de recursos al sistema, pedidos y recompensas deben revalidar invitación activa.
- Compra de recursos al sistema y venta/entrega al sistema no son marketplace y se mantienen en el ciclo principal.
- Cuando una operación afecte varias filas de inventario, bloquearlas por `item_code` ascendente; si afecta varias wallets, por UUID ascendente.
- Los efectos de triggers de inputs de producción y XP/progreso de pedidos forman parte de la misma transacción y del grafo de locks.

El orden es una propuesta corregida por auditoría estática, no una garantía probada. No se debe implementar hasta revisar callers, propietarios y EXECUTE efectivo de helpers; la prueba final requiere PostgreSQL local desechable con concurrencia y rollback.

## 8. Seguridad web administrativa

Si se construye una interfaz administrativa externa:
- HTTPS;
- cookies `HttpOnly`, `Secure`, `SameSite` y CSRF si se usan cookies;
- Origin como defensa adicional, no autenticación;
- si se usa bearer token, documentar almacenamiento seguro, expiración y revocación;
- no guardar credenciales en URL ni localStorage;
- rate limit por administrador y operación;
- respuestas genéricas para no revelar si una identidad Telegram está registrada;
- reautenticación MFA para revocación y acciones sensibles;
- no incluir credenciales privilegiadas en el navegador.

No construir panel dentro de la Mini App para la beta de diez familiares.

## 9. Pruebas P0 requeridas

En PostgreSQL local desechable, con datos sintéticos y dos o más sesiones reales:
1. onceava invitación concurrente rechazada; nunca hay más de diez reservadas.
2. dos invitaciones simultáneas a la última plaza: solo una confirma.
3. identidad ya `invited` o `active` no duplica fila ni plaza.
4. re-invitación solo desde `revoked`, incrementa generación y conserva eventos anteriores.
5. re-invitación no revive sesiones ni crea recursos.
6. `invited` y `revoked` no pueden hacer bootstrap.
7. `active` puede bootstrap; repetición no duplica wallet, inventario, pedidos ni grants iniciales.
8. activación concurrente con revocación produce un estado serializable.
9. revocación concurrente con bootstrap no deja sesión utilizable después del commit de revocación.
10. revocación concurrente con cada mutación del juego: una operación que perdió la serialización no confirma después de la revocación.
11. fallo forzado al escribir evento de auditoría revierte la mutación.
12. fallo al invalidar cualquier sesión revierte la revocación y no libera plaza.
13. principal administrativo revocado no puede operar aunque presente un JWT previo; cada RPC consulta estado vigente.
14. jugador normal, `anon`, usuario sin MFA y principal no registrado no pueden ejecutar operaciones administrativas.
15. actor falsificado como parámetro no tiene efecto; actor se deriva de `auth.uid()`.
16. reuso de clave idempotente con misma huella devuelve resultado; huella diferente se rechaza.
17. errores 40P01/40001 se tratan con reintento solo en operaciones idempotentes.
18. permisos efectivos: no hay DML directo y no hay ejecución de RPC administrativa por `anon` ni `service_role`.

No se han ejecutado estas pruebas.

## 10. Decisiones pendientes antes de implementar

- operador administrativo y proceso de provisión inicial;
- verificación de identidad del familiar/Telegram ID durante la invitación;
- proveedor y versión de Supabase Auth disponibles en entorno local;
- claim/garantía verificable de MFA y ventana de frescura;
- procedimiento de recuperación y revocación de administradores;
- dominio e interfaz externa (si realmente hace falta);
- retención de eventos y política de respaldo;
- restricciones/índices exactos de ciclo e idempotencia después de prototipo local;
- revisión final del grafo transitivo de locks y triggers.

No se debe pedir ni incluir datos personales, IDs Telegram, correos, tokens o secretos en el repositorio ni en el chat.

## 11. Estado operativo y puerta de ejecución

Esta es una especificación documental. No se modificó código, UI, API, Edge Functions, SQL, migraciones, Supabase remoto, BotFather, token, wallets, preview ni deployment. No se crearon administradores ni invitaciones. No se ejecutaron pruebas ni migraciones. No hubo merge ni despliegue.

La beta permanece cerrada. No invitar familiares hasta que las pruebas P0 y el recorrido real en Telegram estén completos.

**Conclusión:** la arquitectura de invitaciones y administración queda consolidada a nivel de diseño. El siguiente paso seguro es una auditoría estática final de compatibilidad del orden de locks con cada RPC y trigger del ciclo principal, excluyendo marketplace P2P.


## Addendum de precisión del grafo de locks — 24 de diciembre de 2026

La auditoría estática posterior del ciclo principal identificó que no existe un único orden universal entre wallet e inventario:
- `purchase_flour`: jugador → wallet → inventario → ledger;
- `enqueue_production`: jugador → trabajo → inventario → wallet/ledger;
- `fulfill_customer_order`: jugador → pedido → trabajo → inventario → ledger/wallet y trigger de XP.

La fila de `players` es el lock común que serializa las operaciones de una misma persona. Por eso la especificación no debe afirmar que inventario siempre precede a wallet. Esta garantía solo se mantiene si ninguna función/helper puede mutar esos recursos sin adquirir primero el lock del jugador y validar la invitación.

También se confirma que:
- `refresh_bakery_state` bloquea jugador y trabajos; al añadir allowlist debe validar/bloquear invitación antes del jugador.
- `enqueue_production` invoca refresh antes de su propio lock explícito de jugador; por tanto la autorización debe existir dentro de refresh o en un wrapper que se ejecute antes.
- `create_player_session` usa advisory lock antes de bloquear jugador; bootstrap y revocación deben bloquear invitación antes de ese advisory lock.
- `initialize_player_wallet` y `initialize_player_inventory` no deben seguir siendo operaciones independientes; deben ser helpers internos del bootstrap atómico.
- `update-player-profile` actualiza `players` por REST después de resolver sesión; requiere RPC transaccional con invitación/jugador.
- `get-bakery-state` ejecuta refresh con efectos laterales; no es una lectura pura.
- `apply_coin_transaction` genérica tiene EXECUTE para `service_role` y no bloquea jugador; se debe confirmar callers y restringir/eliminar si no hay uso legítimo.

La auditoría detallada está en `AUDITORIA_ESTATICA_LOCKS_CICLO_PRINCIPAL_SIN_MARKETPLACE_BETA_MAX10_V0_1.md`. No se ejecutaron pruebas ni SQL. El orden de locks sigue pendiente de validación concurrente local.


## 14. Addendum de coherencia de idempotencia, actor y generaciones — 26 de diciembre de 2026

La revisión `REVISION_COHERENCIA_IDEMPOTENCIA_GENERACIONES_AUDITORIA_BETA_MAX10_V0_1.md` detectó diferencias de precisión entre el campo `request_key`, el ámbito descrito en el contrato y la minimización de datos.

**Regla propuesta que prevalece para el futuro diseño físico:**
- El ámbito único de idempotencia es principal administrativo + tipo de evento/operación + digest de clave.
- La huella de solicitud liga ese digest al objetivo normalizado, invitación interna, generación/estado esperado y parámetros permitidos.
- Misma clave y misma huella devuelve el resultado confirmado anterior sin repetir mutación/evento.
- Misma clave con otra huella —incluido otro objetivo o generación— se rechaza.
- Toda operación nueva, incluida reinvitación, usa clave nueva.
- Rollback no deja evento ni resultado idempotente confirmado y permite reintento.

**Precisión de almacenamiento propuesta:** sustituir `request_key` en claro por `request_key_digest` (HMAC determinista) y mantener `request_fingerprint` para la solicitud canónica. No guardar la clave original ni su secreto HMAC. La rotación requiere versión de clave y compatibilidad de lookup durante el periodo de idempotencia.

**Actor:** los eventos de mutación `created`, `activated`, `revoked` y `reinvited` requieren actor Auth verificado NOT NULL, derivado de `auth.uid()`. Si se requieren eventos de sistema en el futuro, deben modelarse explícitamente y no como mutaciones administrativas con actor nulo.

**Generación:** el evento de reinvitación pertenece a la nueva generación; la huella incorpora estado/generación esperados y resultantes. Las sesiones antiguas no se reactivan. Los locks y la máquina de estados siguen siendo obligatorios: la idempotencia no sustituye el control de transiciones concurrentes.

Este addendum es una corrección de diseño, no una migración aprobada. El esquema anterior que muestra `request_key text` y actor nullable queda pendiente de armonización en una futura revisión física. No ejecutar ni copiar literalmente esas columnas a una migración antes de resolver el addendum.


## 15. Matriz de transiciones y reintentos por generación — 26 de diciembre de 2026

Se creó `MATRIZ_TRANSICIONES_GENERACIONES_Y_REINTENTOS_INVITACIONES_BETA_MAX10_V0_1.md`.

Se precisa el ciclo:
- generación 1: `created`, opcionalmente `activated`, opcionalmente `revoked`;
- generaciones posteriores: `reinvited`, opcionalmente `activated`, opcionalmente `revoked`;
- el evento de reinvitación pertenece a la nueva generación;
- una transición nueva requiere estado/generación esperados y clave nueva;
- un reintento idéntico debe devolver el resultado histórico confirmado antes de evaluar el estado actual, después de volver a validar actor, sesión, MFA y permiso;
- una clave antigua nunca opera sobre una generación nueva.

Se propone evaluar `UNIQUE(invitation_id, generation, event_type)` como barrera adicional contra eventos duplicados por transición, sin aprobarla aún. La coordinación de la misma clave concurrente contra objetivos distintos y el orden de locks requieren prototipo y pruebas locales; no se cambia el orden de locks con este documento.
