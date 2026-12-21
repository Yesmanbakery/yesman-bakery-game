# Revisión de preparación para Telegram Mini App — V0.3 (actualización)

**Fecha:** 21 de diciembre de 2026  
**Rama revisada:** `fix/telegram-resource-feedback-visual-v2`  
**Alcance:** consultas de solo lectura a GitHub, Vercel y Supabase, más documentación. No se aplicaron migraciones ni se cambiaron configuraciones remotas.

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

- El Preview anterior de la rama de trabajo continúa en estado READY.
- El proyecto mantiene protección SSO; no se ha desactivado globalmente.
- El dominio de proyecto `project-8wr0u.vercel.app` existe, pero el proyecto conserva protección SSO. No se ha seleccionado un dominio personalizado estable y accesible para Telegram. El enlace temporal de bypass compartido anteriormente no debe usarse como URL permanente de Mini App ni publicarse en BotFather: contiene un token de acceso y tiene vigencia limitada.
- En la rama de trabajo no están configuradas `VITE_SUPABASE_URL` ni `VITE_SUPABASE_ANON_KEY`.
- Las variables visuales `VITE_BAKERY_OVEN_GLB_URL` observadas pertenecen a otras ramas de Preview.
- No se leyeron ni descifraron valores secretos.
- Los commits recientes de documentación no modifican el código del Preview READY; ese Preview sigue asociado al commit `d9a5e789`.

### Telegram

- BotFather no está configurado para este entorno.
- No hay URL final de Mini App registrada.
- La experiencia familiar conectada todavía no está habilitada.

## 2. Revisión de seguridad de Supabase

La función `public.rls_auto_enable()` existe en el proyecto de pruebas:

- Es `SECURITY DEFINER`, propiedad de `postgres`, con `search_path=pg_catalog`.
- El event trigger `ensure_rls` está habilitado para `ddl_command_end` y los tags `CREATE TABLE`, `CREATE TABLE AS` y `SELECT INTO`.
- Su ACL actual permite `EXECUTE` a `PUBLIC`, `anon`, `authenticated` y `service_role`; la consulta de privilegios confirma que los tres roles nombrados pueden ejecutar la función.
- Su implementación habilita RLS para tablas nuevas en `public` y captura/loguea excepciones dentro del helper.

La migración que restringe los permisos de ejecución está en el PR #58. **No se ha aplicado al proyecto remoto.**

### Prueba CI

GitHub Actions run [50773678387](https://github.com/Yesmanbakery/yesman-bakery-game/actions/runs/50773678387) terminó correctamente:

- Pruebas de validación de Telegram.
- Type-check de Edge Functions.
- Inicio de Supabase local y aplicación de migraciones.
- Suite completa de pruebas de base de datos.
- Prueba específica que ejecuta el archivo real de la migración contra un helper sintético con permisos iniciales amplios.
- Comprobación de que `anon` y `authenticated` pierden EXECUTE, `service_role` lo conserva y el event trigger sigue habilitando RLS.
- Pruebas de concurrencia de economía.

**Límite:** la prueba usa una fixture local controlada; no demuestra por sí sola que la migración sea correcta contra la implementación hospedada ni cambia/verifica ACL remotas después de aplicar. El PR #58 sigue abierto como borrador.

## 3. Recuperación y configuración

- Existe el plan documental `docs/PLAN_RECUPERACION_SUPABASE_STAGING_V0_1.md`.
- Existe la matriz `docs/MATRIZ_CONFIGURACION_MINI_APP_STAGING_V0_1.md`, con las variables frontend y Edge Functions, clasificación de secretos y secuencia segura.
- El procedimiento todavía no se ha ensayado restaurando una copia en un proyecto nuevo.
- Antes de progreso real de jugadores, hay que respaldar por separado PostgreSQL, Storage y configuración externa; no asumir que un backup SQL contiene objetos Storage.
- Nunca ejecutar `supabase db reset` contra un proyecto hospedado: es para la base local desechable.

## 4. Bloqueos para la primera prueba real en Telegram

1. Completar la revisión de la migración de permisos y su efecto sobre el helper hospedado.
2. Revisar y aprobar el plan de recuperación; ensayar la restauración en un proyecto separado antes de datos valiosos.
3. Elegir el origen HTTPS estable del Preview y el control de acceso familiar.
4. Configurar `VITE_SUPABASE_URL` y `VITE_SUPABASE_ANON_KEY` solo en Preview, desde el panel seguro de Vercel.
5. Configurar `TELEGRAM_BOT_TOKEN`, `GAME_CORS_ORIGIN` y `SUPABASE_SERVICE_ROLE_KEY` desde los secretos del proyecto Supabase.
6. Aplicar migraciones al proyecto dedicado solo después de revisión final y aprobación expresa.
7. Desplegar Edge Functions y probar sesión, persistencia, inventario, producción, pedidos, marketplace y cierre de sesión.
8. Configurar BotFather cuando el origen HTTPS y el backend estén listos.

## 5. Límites y decisión

No se aplicaron migraciones remotas, no se desplegaron Edge Functions, no se configuraron secretos, no se cambió SSO, no se conectó una wallet, no se ejecutaron operaciones PAN/on-chain, no se fusionó ningún PR y no se desplegó producción.

**Decisión:** continuar la preparación. El CI local está verde, pero la Mini App conectada todavía no está lista para invitar a la familia.
