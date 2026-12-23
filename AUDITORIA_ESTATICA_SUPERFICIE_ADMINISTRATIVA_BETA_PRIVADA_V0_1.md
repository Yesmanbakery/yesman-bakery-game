# Auditoría estática — superficie administrativa y capacidades reutilizables para beta privada — V0.1

**Fecha:** 23 de diciembre de 2026  
**Rama inspeccionada:** `fix/telegram-resource-feedback-visual-v2`  
**Commit base de referencia:** `42a03ef8e2af8bf67fdafe22ec04995008ff2abc`  
**Rama documental:** `docs/catalogo-recetas-ficticias-v0-1`  
**Tipo:** auditoría estática de repositorio; no implementación ni prueba de entorno.

## 1. Resultado ejecutivo

En la rama inspeccionada no se identificó una función administrativa dedicada a crear, activar, consultar o revocar invitaciones de beta. Tampoco se identificó un mecanismo de autenticación de operador administrativo reutilizable en las funciones revisadas.

Sí existe una base técnica reutilizable del lado servidor: Edge Functions crean un cliente privilegiado, verifican sesiones de jugador y llaman operaciones SQL protegidas. Sin embargo, el privilegio de servicio que permite esas operaciones no equivale a autenticación administrativa y no debe exponerse ni reutilizarse desde el cliente.

**Conclusión:** la administración de invitaciones sigue sin estar resuelta. No hay evidencia suficiente para seleccionar una herramienta administrativa existente ni para afirmar que el entorno desplegado tenga una consola/procedimiento configurado y controlado.

## 2. Superficie encontrada

### 2.1 Funciones Edge visibles

La carpeta `supabase/functions` contiene funciones de sesión, cierre de sesión y operaciones del juego (`buy-flour`, `enqueue-production`, `fulfill-order`, `get-bakery-state`, `marketplace`, `update-player-profile`). No aparece una función específica para administración de invitaciones o de operadores.

La función `player-session`:
- valida Telegram initData en servidor antes de confiar en la identidad;
- crea el cliente administrativo de Supabase;
- aplica un límite de solicitudes por jugador;
- hace upsert del jugador;
- inicializa wallet, inventario y pedidos;
- crea una sesión opaca.

No consulta una invitación/allowlist antes del upsert ni antes de inicializar recursos. El test existente confirma el flujo de creación/recuperación de perfil y recursos, pero no incluye casos de allowlist.

### 2.2 Sesiones y revocación

La función compartida `resolvePlayerSession` valida hash del token, revocación, expiración y estado `players.status = active`. No consulta una tabla o estado de invitación.

`logout-player` revoca únicamente la sesión cuyo token se presenta. No implementa revocación global de todas las sesiones de una persona.

La función SQL `create_player_session` serializa la creación por jugador y mantiene un máximo de cinco sesiones activas. Es un control de acumulación de sesiones, no un mecanismo de invitación ni de administración.

### 2.3 Permisos SQL observados

La migración inicial define `players.status` con valores `active` y `blocked`, y establece `active` como valor predeterminado. Las tablas económicas y de sesiones tienen RLS habilitado y revocan permisos a `public`, `anon` y `authenticated`; las operaciones de servidor usan `service_role`.

La migración de sesiones concede las operaciones de la tabla a `service_role`. La función `create_player_session` también queda ejecutable solo por `service_role`.

En el conjunto de migraciones listado en esta rama, la última es `20261220000100_harden_security_definer_search_path.sql`; no aparece una migración posterior de allowlist, invitaciones o roles administrativos.

### 2.4 Configuración de funciones

`supabase/config.toml` configura la autenticación de las funciones de juego mediante sus propios handlers (y `verify_jwt = false` donde corresponde a Telegram/sesiones opacas). No se encontró una configuración de función administrativa independiente.

La ausencia de una ruta administrativa en estos archivos no demuestra qué herramientas o permisos están configurados fuera del repositorio en el proyecto Supabase remoto. Ese entorno no se consultó.

## 3. Pruebas existentes: alcance y huecos

Los tests de `player-session` cubren datos Telegram ausentes/forjados, límites de cuerpo, creación de perfil, inicialización de recursos, bloqueo por estado `blocked` y errores de almacenamiento/sesión.

Los tests de `logout-player` cubren token mal formado, revocación del hash presentado, idempotencia y errores de almacenamiento.

Los tests de `resolvePlayerSession` cubren formato del token y resolución por hash. No prueban consulta de invitación, denegación por ausencia/error de allowlist, revocación masiva ni concurrencia entre revocación e inicio de sesión.

Estos archivos se inspeccionaron estáticamente; no se ejecutaron pruebas.

## 4. Capacidades que podrían reutilizarse, con límites

- **Cliente administrativo en servidor:** existe como patrón interno de las Edge Functions. No autentica a una persona operadora y no es una interfaz administrativa.
- **Funciones SQL transaccionales:** existe un patrón para serializar la creación de sesiones. Puede orientar un futuro flujo atómico, pero no debe asumirse que ya cubre invitaciones.
- **Sesiones opacas y revocación:** sirven para autenticación de jugadores. No deben convertirse en credenciales administrativas.
- **Estado `blocked`:** permite bloquear una cuenta de jugador, pero no representa los estados `invited`, `active` y `revoked` de una invitación y no resuelve el alta previa a la creación del jugador.
- **RLS y privilegios mínimos:** son una base útil, pero el acceso privilegiado actual pertenece al servidor y requiere una operación administrativa separada y explícitamente autorizada.

## 5. Riesgos confirmados en el código inspeccionado

1. El flujo de sesión puede crear o recuperar un jugador con estado predeterminado `active` sin comprobar una invitación previa.
2. La inicialización de wallet, inventario y pedidos ocurre antes de crear la sesión y también antes de cualquier control de allowlist, porque ese control no aparece en el handler.
3. Un cambio de invitación a revocada no invalidaría por sí solo sesiones existentes, ya que el resolver no consulta invitaciones.
4. El cierre de sesión individual no revoca todas las sesiones de la persona.
5. No se identificó una autenticación de operador administrativo reutilizable en el código y configuración revisados.

Estos son hallazgos de la rama inspeccionada, no una afirmación sobre el estado real del proyecto remoto o de la beta desplegada.

## 6. Decisión técnica recomendada

Mantener la decisión previa: no crear un panel administrativo dentro de la Mini App para una beta familiar pequeña.

Antes de implementar, se debe definir una sola vía administrativa externa al juego que tenga:
- autenticación fuerte del operador, independiente de la sesión del jugador;
- autorización verificada en servidor;
- permisos limitados a administrar invitaciones y revocar sesiones;
- entorno objetivo explícito para impedir operaciones accidentales en producción;
- auditoría mínima sin tokens, initData ni datos personales innecesarios;
- operaciones idempotentes y transaccionales.

Si no existe una identidad administrativa ya aprobada, no inventar usuarios, contraseñas, allowlists de operadores ni credenciales. Comparar primero una herramienta controlada fuera del juego frente a una Edge Function administrativa separada; pedir autorización concreta antes de construir cualquiera.

## 7. Próximas verificaciones seguras

1. Revisar estáticamente los patrones de creación del cliente de servicio en los entrypoints Edge, sin leer ni mostrar secretos.
2. Confirmar si hay convenciones de auditoría operativa y selección de entorno en el repositorio.
3. Preparar una matriz de decisión para herramienta externa frente a endpoint protegido, incluyendo custodia de credenciales y riesgo de producción.
4. Mantener bloqueada la invitación de familiares hasta que allowlist, administración, revocación y pruebas negativas estén implementadas y validadas en un entorno aislado.

## 8. Límites de esta auditoría

Solo lectura de archivos de la rama estable. No se consultó Supabase remoto ni se inspeccionaron secretos, usuarios, permisos de proyecto o configuración externa. No se ejecutaron pruebas. No se modificó código, SQL, migraciones, UI, bot, token, partida ni preview. No se creó ni activó ninguna invitación.


## 9. Revisión adicional de entrypoints, secretos y CORS

Se inspeccionaron los entrypoints `index.ts` de las ocho funciones Edge enumeradas en la sección 2, sin leer ni exponer valores de secretos.

- Las funciones obtienen `SUPABASE_URL` y `SUPABASE_SERVICE_ROLE_KEY` desde el entorno del servidor y construyen el cliente de Supabase allí. `player-session` también obtiene `TELEGRAM_BOT_TOKEN` desde el entorno y comprueba que las variables requeridas existan antes de iniciar el handler.
- Las funciones usan `GAME_CORS_ORIGIN` como origen exacto configurado. El helper rechaza comodín y exige HTTPS (o localhost en desarrollo).
- El helper de origen permite solicitudes sin cabecera `Origin` para clientes no navegador. La propia documentación del helper aclara que CORS es un control separado, aplicado por navegadores.
- Por tanto, CORS reduce llamadas desde otros orígenes de navegador, pero no autentica a un operador ni impide por sí solo llamadas directas no navegador. No puede servir como protección administrativa.
- No se encontró en estos entrypoints una identidad de operador, rol administrativo, validación de credencial administrativa ni selección explícita de entorno para operaciones de invitación.

Esto refuerza la conclusión: el cliente privilegiado existe únicamente como patrón de ejecución del servidor y no constituye una herramienta de administración. La autenticación administrativa deberá diseñarse por separado y no podrá basarse en CORS, una URL difícil de adivinar o el secreto del bot.

