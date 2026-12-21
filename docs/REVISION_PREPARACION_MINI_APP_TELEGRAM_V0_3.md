# Revisión de preparación para Telegram Mini App — V0.3

**Fecha:** 21 de diciembre de 2026  
**Rama revisada:** `fix/telegram-resource-feedback-visual-v2`  
**Alcance:** actualización de estado basada en consultas de solo lectura a GitHub, Vercel y el proyecto Supabase dedicado. No se aplicaron migraciones ni se cambiaron configuraciones remotas.

## 1. Estado de los entornos

### Supabase de pruebas

- Proyecto: `yesman-bakery-test`
- Referencia: `mucfykjqpokfpcivbnth`
- Región: São Paulo (`sa-east-1`)
- Plan: Free
- Estado observado: `ACTIVE_HEALTHY`
- PostgreSQL: 17.12
- Migraciones remotas registradas: ninguna.
- Edge Functions desplegadas: ninguna.
- No se han cargado datos reales de jugadores.

El proyecto existe y está saludable. No debe confundirse con el entorno local desechable de CI.

### Vercel

- El Preview de la rama principal de trabajo se encuentra en estado READY.
- El proyecto mantiene protección SSO; no se ha desactivado globalmente.
- No hay un dominio HTTPS personalizado y estable seleccionado para la Mini App.
- En la rama de trabajo no están configuradas `VITE_SUPABASE_URL` ni `VITE_SUPABASE_ANON_KEY`.
- La consulta de variables sin descifrar encontró dos variables `VITE_BAKERY_OVEN_GLB_URL`, limitadas a ramas de previews visuales diferentes; no habilitan la conexión de esta rama al backend.
- No se leyeron ni descifraron valores secretos.

### Telegram

- BotFather no está configurado para este entorno.
- No hay URL final de Mini App registrada.
- La experiencia familiar conectada todavía no está habilitada.

## 2. Hallazgo de seguridad de Supabase

La función `public.rls_auto_enable()` existe en el proyecto de pruebas. La inspección de solo lectura confirmó:

- Es `SECURITY DEFINER`, propiedad de `postgres`, con `search_path=pg_catalog`.
- El event trigger `ensure_rls` está habilitado para `ddl_command_end` y los tags `CREATE TABLE`, `CREATE TABLE AS` y `SELECT INTO`.
- Su ACL permite actualmente `EXECUTE` a `PUBLIC`, `anon`, `authenticated` y `service_role`.

El linter de Supabase advierte que los roles `anon` y `authenticated` pueden invocarla directamente. La migración que restringe esos permisos está en el PR #58, pero **no se ha aplicado al proyecto remoto**.

La nueva prueba de CI prepara un helper sintético con permisos iniciales equivalentes, ejecuta el archivo real de la migración y verifica los permisos resultantes y la continuidad del event trigger. Incluso si pasa, seguirá siendo una prueba de la migración contra una fixture local; no sustituye una verificación posterior y aprobada en el proyecto hospedado.

## 3. Recuperación y restauración

Antes de usar el backend con jugadores, debe existir un procedimiento aprobado que cubra:

1. Exportar esquema, datos y roles cuando haya datos que deban conservarse.
2. Respaldar por separado los objetos de Storage; un backup de PostgreSQL no contiene los archivos binarios de Storage.
3. Documentar por separado los ajustes de Auth, claves/API, Edge Functions, secretos, webhooks y configuración de Realtime.
4. Restaurar en un proyecto nuevo y aislado, nunca sobre el proyecto original.
5. Verificar tablas, conteos, permisos RLS, funciones, sesiones y pruebas de juego antes de considerar válida la restauración.

El proyecto actual sigue vacío de migraciones y datos de jugadores, por lo que hoy puede reconstruirse desde las migraciones revisadas. No ejecutar `supabase db reset` contra un proyecto hospedado: ese comando es solo para la base local desechable.

## 4. Bloqueos para la primera prueba real en Telegram

- Cerrar la revisión de permisos de `rls_auto_enable()` y obtener CI exitoso para la nueva prueba de migración.
- Revisar y aprobar el procedimiento de recuperación.
- Elegir un dominio HTTPS estable y el control de acceso para el entorno familiar.
- Configurar las variables públicas del frontend en Vercel usando el panel seguro.
- Configurar `TELEGRAM_BOT_TOKEN`, `GAME_CORS_ORIGIN` y `SUPABASE_SERVICE_ROLE_KEY` únicamente como secretos del proyecto Supabase.
- Aplicar migraciones al proyecto dedicado solo después de revisar el destino y obtener aprobación expresa.
- Desplegar Edge Functions y probar inicio de sesión, persistencia, producción, pedidos y cierre de sesión.
- Configurar BotFather solo cuando el origen HTTPS y el backend estén listos.

## 5. Límites de esta revisión

No se aplicaron migraciones remotas, no se desplegaron Edge Functions, no se configuraron secretos, no se cambió SSO, no se conectó una wallet, no se ejecutaron operaciones PAN/on-chain, no se fusionó ningún PR y no se desplegó producción.

**Decisión:** continuar la preparación técnica. No invitar todavía a la familia a una Mini App conectada.
