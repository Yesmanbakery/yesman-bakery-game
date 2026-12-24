# Auditoría de estado de implementación P0 y puertas para jugar — V0.1

**Proyecto:** Bakery Dulce Linaje M&R  
**Fecha:** 24 de diciembre de 2026  
**Rama de código inspeccionada:** `fix/telegram-resource-feedback-visual-v2`  
**Commit de referencia:** `42a03ef8e2af8bf67fdafe22ec04995008ff2abc`  
**Rama documental:** `docs/catalogo-recetas-ficticias-v0-1`  
**Estado:** auditoría estática de archivos versionados. Sin ejecución, cambios ni conexión a servicios.

## 1. Resumen ejecutivo

La inspección directa de archivos confirma que la admisión privada todavía no está implementada en el código de referencia. No es solo un pendiente de documentación: hay rutas existentes que deben cambiar antes de abrir la beta.

**Conclusión operativa: NO LISTO para abrir la Mini App a familiares.** La beta debe seguir cerrada hasta implementar y probar las puertas P0. No se debe confundir una preview web o una demo de navegador con una partida privada de Telegram protegida.

## 2. Evidencia estática confirmada

### 2.1 Bootstrap actual no es atómico y no consulta invitación

Archivo: `supabase/functions/player-session/handler.js`.

La ruta actual:
1. valida initData de Telegram;
2. consume rate limit;
3. hace upsert del jugador en `players`;
4. comprueba `players.status`;
5. llama por separado a `initialize_player_wallet`;
6. llama por separado a `initialize_player_inventory`;
7. llama por separado a `initialize_player_orders`;
8. lee la wallet;
9. crea la sesión en una llamada RPC posterior.

No aparece consulta a una tabla de invitaciones ni una RPC única que abarque jugador, recursos y sesión. Esto confirma los hallazgos de auditoría previos: hoy puede haber escrituras parciales si una etapa posterior falla. El cambio P0 debe evitar todo upsert/creación de recursos antes de comprobar `active` dentro de la transacción de bootstrap.

### 2.2 Resolver de sesión no consulta allowlist

Archivo: `supabase/functions/_shared/player-session.js`.

El resolver verifica hash del token, `revoked_at IS NULL`, expiración y `players.status = active`. No consulta estado ni generación de invitación. Por tanto, una futura allowlist no protegerá las sesiones existentes si solo se añade una comprobación al login.

### 2.3 Perfil aún usa UPDATE directo

Archivo: `supabase/functions/update-player-profile/handler.js`.

Después de resolver la sesión y aplicar rate limit, la función ejecuta un UPDATE directo a `players`, filtrando por player_id y status. No existe en esa ruta una transacción que bloquee invitación y jugador. Debe convertirse en RPC transaccional protegida, como ya establece la especificación P0.

### 2.4 Funciones Edge usan sesión propia, no JWT Supabase del jugador

Archivo: `supabase/config.toml`.

Las funciones del juego tienen `verify_jwt = false` porque el diseño actual autentica mediante initData de Telegram o token opaco de jugador en los handlers. Esto no es por sí solo un defecto, pero significa que no se debe añadir una función administrativa copiando la configuración sin definir autenticación administrativa real. Una ruta admin debe verificar su principal Auth, permiso y MFA en servidor; no debe aceptar el token opaco de jugador.

En la configuración revisada no hay una sección de función administrativa ni una configuración explícita de Auth/MFA administrativo. El directorio versionado `supabase/functions` contiene handlers del juego, pero no se encontró una función admin de invitaciones en el árbol inspeccionado.

### 2.5 Sesiones opacas: protección existente y brecha restante

El token opaco se genera con 32 bytes aleatorios y se almacena mediante hash SHA-256; es una base positiva que debe conservarse. El resolver actual no comprueba allowlist ni generación, y la revocación total por jugador no está implementada en la ruta revisada.

### 2.6 Build y pruebas

Archivo: `package.json`.

Solo declara `dev`, `build` y `preview`; no hay script `test`. Los tests existentes usan `node:test`, pero esta inspección no los ejecutó.

Archivo: `.github/workflows/build.yml`.

El workflow mostrado compila el frontend en PR y push a main; el despliegue GitHub Pages ocurre en push a main. No debe usarse como vía para ejecutar nuevas pruebas sin autorización específica. No se activó ningún workflow.

### 2.7 Configuración Telegram

El archivo `supabase/config.toml` describe funciones y configuración local de Supabase, pero no demuestra que BotFather, URL de Mini App, dominio, secretos del bot ni variables del entorno remoto estén configurados. No se verificó ningún recorrido real en Telegram móvil.

## 3. Matriz de brechas confirmadas

| Control | Evidencia actual | Estado |
|---|---|---|
| Invitación allowlist consultada en bootstrap | No aparece en player-session handler | No implementado |
| Bootstrap en una sola transacción | Upsert y varias RPC separadas | No implementado |
| Solo invitación active | No aparece consulta de invitación | No implementado |
| Sesión ligada a estado/generación de invitación | Resolver consulta sesión y player status | No implementado |
| Revocación de todas las sesiones | Resolver reconoce revocación por token; ruta total no identificada | No implementado |
| Perfil transaccional protegido | UPDATE REST directo | No implementado |
| Admin Auth + MFA + permisos | No aparece función/admin config en árbol revisado | No implementado |
| Cupo global máximo 10 | No aparece en handlers revisados | No implementado |
| Pruebas P0 concurrentes | Matriz documentada; tests P0 no existen/ejecutados como suite completa | NOT RUN |
| End-to-end Telegram móvil | Sin evidencia de configuración/recorrido | No verificado |

## 4. Lo que sí puede conservarse

- Validación de initData en servidor antes de confiar en Telegram ID.
- Sesiones opacas con token aleatorio y hash SHA-256 almacenado.
- Rate limit en la solicitud de sesión y perfil.
- Comprobación de `players.status`.
- Respuestas de error genéricas y `Cache-Control: no-store`.

Estos controles no sustituyen allowlist, bootstrap atómico ni revocación.

## 5. Camino mínimo para llegar a una primera partida segura

No hace falta implementar marketplace P2P, PAN/TON ni funciones de economía extendida para la primera beta. El alcance mínimo sigue siendo:
1. administración segura para crear, activar y revocar invitaciones;
2. cupo global 10 y generaciones;
3. bootstrap atómico y sesión ligada a invitación activa;
4. resolver y cada mutación validan autorización;
5. perfil por RPC;
6. revocación total;
7. pruebas P0 y regresión del ciclo principal;
8. configuración y prueba end-to-end en Telegram móvil;
9. beta familiar controlada, máximo diez personas, solo tras superar las puertas anteriores.

No recortar los controles de admisión para acelerar la primera prueba. Para adelantar una experiencia visual sin tocar producción puede evaluarse una demo de navegador separada y desechable, pero no debe presentarse como la beta Telegram ni compartir datos/partidas con ella.

## 6. Bloqueos que requieren decisión o autorización

- Confirmar entorno local desechable real y autorización específica para implementaciones/pruebas locales.
- Elegir y verificar el mecanismo administrativo Auth/MFA y su recuperación.
- Aprobar el procedimiento de asociación de invitación a Telegram ID verificado.
- Confirmar consumidores externos del wrapper privilegiado de transacciones antes de cambiar grants.
- Autorizar por separado la configuración de BotFather, dominio, secretos y recorrido Telegram de prueba cuando P0 esté aprobado.

No pedir datos personales, IDs Telegram, correos, contraseñas, tokens ni códigos MFA por chat. No crear administradores ni invitaciones durante esta fase.

## 7. Estado de ejecución

- Tipo de revisión: lectura estática de GitHub en la rama indicada.
- Código, SQL, migraciones, UI y Edge Functions: sin cambios.
- Supabase remoto: no consultado ni modificado.
- Pruebas: no ejecutadas; P0-01 a P0-32 siguen NOT RUN.
- GitHub Actions: ningún workflow iniciado.
- Vercel/preview: sin cambios.
- BotFather, dominio y Telegram: sin cambios ni recorrido verificado.
- Invitaciones y administradores: ninguno creado.
- Beta familiar: cerrada.

**Conclusión final:** los archivos actuales confirman que el núcleo del juego existe, pero la puerta privada de acceso todavía no. La manera más rápida y segura de llegar a jugar es terminar primero admisión, bootstrap y revocación, y después validar Telegram real. Esta auditoría no declara la beta lista.
