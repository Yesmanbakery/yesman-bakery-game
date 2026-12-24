# Diseño físico propuesto de invitaciones y cupo — beta privada máximo 10

**Fecha:** 24 de diciembre de 2026  
**Repositorio:** `Yesmanbakery/yesman-bakery-game`  
**Base de código inspeccionada:** `fix/telegram-resource-feedback-visual-v2`, commit `42a03ef8e2af8bf67fdafe22ec04995008ff2abc`  
**Rama documental:** `docs/catalogo-recetas-ficticias-v0-1`  
**Estado:** propuesta técnica para revisión; no es una migración aprobada ni una implementación.

## 1. Decisiones ya fijadas

- Máximo técnico: diez plazas simultáneas.
- `invited` reserva plaza, pero no permite login ni bootstrap.
- Solo una acción administrativa autenticada puede cambiar `invited` a `active`.
- `active` es el único estado que permite bootstrap y juego.
- `revoked` deniega acceso; la plaza solo se libera cuando la revocación de todas las sesiones y el cambio de estado se confirman en la misma transacción.
- Reinvitar una identidad revocada requiere una nueva acción administrativa explícita.
- La identidad de la invitación se basa en el identificador numérico de Telegram validado en servidor, no en username, nombre visible ni enlace secreto.

## 2. Compatibilidad con el esquema existente

La migración inicial define:

- `players.telegram_user_id` como texto obligatorio, con formato numérico y restricción UNIQUE;
- `players.status` con valores `active` y `blocked`, y DEFAULT `active`;
- `player_sessions.player_id` como FK con `ON DELETE RESTRICT`;
- RLS habilitado en las tablas principales y sin acceso directo para `public`, `anon` y `authenticated`;
- funciones privilegiadas invocables por `service_role`.

La tabla `players` no debe convertirse en la lista de invitaciones. El default `active` es incompatible con la beta cerrada si se permite insertar un jugador antes de validar invitación. El bootstrap futuro debe validar una invitación `active` antes de insertar o modificar `players` y antes de crear wallet, inventario, pedidos o sesión.

No se recomienda borrar filas de `players` para liberar cupo: varias tablas usan FKs `ON DELETE RESTRICT` y conservan historial económico.

## 3. Esquema físico recomendado

### 3.1 `beta_capacity`: fila única de serialización

Tabla con una sola fila:

- `id` pequeño, PK y CHECK `id = 1`;
- `max_slots` entero NOT NULL y CHECK `max_slots = 10`;
- `updated_at` timestamptz.

La fila no mantiene un contador mutable de plazas ocupadas. Se usa como mutex transaccional común: las operaciones que crean una invitación o liberan una plaza adquieren `SELECT ... FOR UPDATE` sobre esa fila y calculan la ocupación desde las invitaciones. Evitar un contador reduce el riesgo de desincronización entre contador y estados.

El valor 10 queda fijado por constraint en esta beta. Cambiar el límite después requeriría una decisión y migración deliberadas.

### 3.2 `beta_invitations`: registro de admisión

Columnas propuestas:

- `id` UUID PK;
- `telegram_user_id` texto NOT NULL UNIQUE, con el mismo CHECK de formato que `players.telegram_user_id`;
- `status` texto NOT NULL con CHECK en `invited`, `active`, `revoked`;
- `player_id` UUID NULL UNIQUE, FK a `players(id)` con `ON DELETE RESTRICT`;
- `created_at`, `updated_at` timestamptz;
- `activated_at` timestamptz NULL;
- `revoked_at` timestamptz NULL;
- `version` bigint NOT NULL DEFAULT 0, CHECK positivo o cero, para control optimista/auditoría si se necesita.

Reglas adicionales que deben imponerse con CHECK/funciones:

- `invited`: `activated_at` y `revoked_at` nulos; puede no tener `player_id`.
- `active`: `activated_at` no nulo y `revoked_at` nulo; `player_id` puede ser nulo hasta el primer bootstrap correcto.
- `revoked`: `revoked_at` no nulo; no puede autorizar sesión ni mutación.
- Una identidad Telegram solo puede tener una fila actual. Reinvitar no inserta una segunda fila: bloquea la existente y registra el nuevo evento administrativo, cambiando `revoked` a `invited` solo si el cupo se puede reservar de nuevo.
- El username no es clave de identidad y no debe usarse para admitir o revocar.

La relación `player_id` se completa dentro del bootstrap transaccional, después de validar la identidad Telegram y el estado `active`. Si existe un jugador con ese `telegram_user_id` pero está vinculado a otra invitación o la relación no coincide, el bootstrap debe fallar de forma cerrada y dejar la transacción sin cambios.

### 3.3 `beta_invitation_events`: historial administrativo

Tabla de eventos append-only propuesta:

- `id` UUID PK;
- `invitation_id` UUID FK;
- `event_type` CHECK: `created`, `activated`, `revoked`, `reinvited`;
- `actor_id` referencia al principal administrativo autenticado, cuyo modelo queda pendiente;
- `request_id` o clave de idempotencia UNIQUE para evitar repetir acciones administrativas;
- `created_at` timestamptz;
- `metadata` JSONB limitada a datos operativos no secretos y sin duplicar datos personales innecesarios.

No almacenar tokens de Telegram, tokens de sesión, initData, secretos, claves, direcciones IP completas ni credenciales en este historial. La tabla debe impedir UPDATE/DELETE por los roles de aplicación.

## 4. Transacciones y orden de locks

### Crear invitación o reinvitar

1. validar la autenticación administrativa;
2. bloquear `beta_capacity(id=1)`;
3. bloquear la fila de invitación si ya existe;
4. contar `invited + active` bajo el lock de capacidad;
5. rechazar si la nueva reserva excede 10;
6. insertar o reactivar como `invited`;
7. insertar evento administrativo;
8. commit.

La restricción UNIQUE de Telegram evita duplicados, pero no reemplaza el lock global de capacidad: la decisión de cupo debe estar serializada antes de insertar.

### Activar invitación

1. validar autenticación administrativa;
2. bloquear la invitación;
3. exigir estado `invited`;
4. cambiar a `active`, registrar actor y evento;
5. commit.

La activación no cambia la ocupación y no necesita consumir una segunda plaza.

### Bootstrap de jugador

1. validar Telegram initData criptográficamente en Edge;
2. pasar el identificador Telegram validado a una única RPC transaccional;
3. bloquear invitación y exigir `active`;
4. adquirir advisory lock de sesión conforme al orden canónico;
5. crear o vincular jugador sin permitir DEFAULT `active` como vía de admisión;
6. bloquear/revalidar jugador e invitación;
7. inicializar wallet, inventario y pedidos de forma idempotente;
8. crear sesión dentro de la misma transacción;
9. commit y solo entonces devolver token de sesión.

Una invitación `invited` o `revoked` no puede crear fila en `players`, wallet, inventario, pedidos ni sesión.

### Revocar y liberar plaza

1. validar autenticación administrativa;
2. bloquear `beta_capacity(id=1)`;
3. bloquear invitación;
4. adquirir advisory lock de sesión con el mismo orden que creación de sesión;
5. bloquear jugador vinculado;
6. marcar todas las sesiones activas como revocadas;
7. cambiar invitación a `revoked` y registrar evento;
8. commit.

La plaza se considera libre solo después del commit completo. Si falla cualquier paso, la revocación no debe quedar parcialmente aplicada ni liberar el cupo.

### Mutaciones del juego

Cada RPC mutadora debe validar `beta_invitations.status = 'active'` dentro de su transacción y bloquear/serializar invitación y jugador según el contrato consolidado. No confiar únicamente en el resolver Edge ni en una validación hecha antes de comenzar la transacción.

Para marketplace, compra debe bloquear comprador y vendedor en orden determinista por UUID antes de bloquear la publicación; la revocación y cancelación deben respetar un orden compatible.

## 5. RLS, GRANT y límites de privilegio propuestos

- Habilitar RLS en las tres tablas.
- No crear políticas para `anon` ni `authenticated`.
- Revocar permisos de tabla de `PUBLIC`, `anon`, `authenticated` y también evitar DML directo de `service_role` cuando sea posible.
- Encapsular lectura/escritura en RPC `SECURITY DEFINER` con `search_path = ''`, nombres de objetos completamente cualificados y validación estricta de parámetros.
- Conceder `EXECUTE` únicamente a `service_role` para las RPC necesarias.
- Revocar `EXECUTE` de `PUBLIC`, `anon` y `authenticated` explícitamente.
- El owner de funciones privilegiadas debe ser un rol controlado; revisar ACL efectivas y ownership en el entorno local antes de aceptar.
- Ninguna credencial `service_role` debe salir del servidor o aparecer en el cliente.
- No permitir que una Edge Function actualice directamente el estado de invitación mediante REST; debe invocar la RPC transaccional.

RLS y GRANT limitan acceso directo, pero no sustituyen validaciones de autorización dentro de las RPC. El rol `service_role` puede ejecutar las funciones concedidas y debe tratarse como privilegiado.

## 6. Administración: decisiones todavía abiertas

Este diseño no elige quién administra ni cómo se autentica. Antes de implementar las RPC administrativas deben decidirse:

- principal o principales administrativos;
- mecanismo de autenticación independiente del acceso de jugador;
- protección contra CSRF/replay cuando corresponda;
- rotación y recuperación de credenciales;
- registro de actor y auditoría;
- procedimiento de emergencia para revocar o recuperar acceso.

No se recomienda usar un simple header secreto enviado desde el navegador, CORS, un enlace privado o un username Telegram como autenticación administrativa. CORS no autentica al usuario. No crear un panel de administración dentro de la Mini App hasta definir este límite de confianza.

## 7. Pruebas de aceptación obligatorias

En PostgreSQL local desechable y con conexiones independientes:

1. once intentos concurrentes de crear invitaciones: exactamente diez reservas como máximo;
2. dos altas simultáneas para el mismo Telegram ID: una sola invitación;
3. bootstrap de `invited`: cero jugador y cero recursos creados;
4. bootstrap de `revoked`: cero jugador/recursos/sesión;
5. bootstrap `active` concurrente: un solo jugador y recursos idempotentes;
6. revocación contra bootstrap: al commit de revocación no queda sesión utilizable ni mutación posterior aceptada;
7. revocación con fallo inducido: rollback completo y cupo sin liberar;
8. reinvitación después de revocación: requiere reserva disponible y evento administrativo;
9. ausencia de acceso directo desde `anon`/`authenticated` y de DML directo no previsto;
10. marketplace compra/cancelación/revocación concurrentes: sin deadlock ni acreditación a jugador revocado.

Las pruebas de handlers con mocks no sustituyen estas pruebas de base de datos.

## 8. Decisiones que no se deben asumir

- No fijar un email, Telegram ID, cuenta o persona como administrador sin confirmación expresa.
- No crear invitaciones reales ni cargar identidades familiares.
- No cambiar el límite de diez.
- No desplegar ni aplicar migraciones remotas.
- No conectar Supabase remoto.
- No cambiar `players.status DEFAULT 'active'` en una migración real sin tener lista la RPC de bootstrap y su estrategia de compatibilidad.
- No ejecutar esta propuesta en la rama de preview ni en producción.

## 9. Estado y siguiente paso

El esquema propuesto cubre la estructura lógica de invitaciones, cupo y auditoría, pero la autenticación administrativa sigue siendo un bloqueo de diseño. El próximo paso documental es comparar mecanismos administrativos seguros y elegir sus criterios sin asignar una identidad concreta. Después se podrá cerrar el contrato de RPC y preparar una migración local aislada, únicamente con autorización específica.

**No se implementó código ni SQL, no se ejecutaron pruebas ni migraciones, no se consultó Supabase remoto, no se modificó la rama preview ni la configuración del bot, y no se invitó a familiares.**
