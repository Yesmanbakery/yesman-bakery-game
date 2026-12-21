# Matriz de configuración de Mini App — staging

**Estado:** inventario documental; no se han creado ni modificado variables, secretos o despliegues.

## Frontend (Vercel Preview de la rama de pruebas)

| Variable | Uso | Clasificación | Destino |
|---|---|---|---|
| `VITE_SUPABASE_URL` | URL del proyecto Supabase dedicado | Pública | Preview de la rama de pruebas |
| `VITE_SUPABASE_ANON_KEY` | Clave pública anon/publishable usada como encabezado `apikey` | Pública; nunca service-role | Preview de la rama de pruebas |

El frontend consulta ambas al compilar. Si falta cualquiera, responde `game_server_not_configured`. No configurar solo una. No colocar la clave `service_role` en Vercel ni en variables `VITE_*`.

## Supabase Edge Functions

Variables personalizadas que el código lee en todas las funciones del juego:

| Variable | Uso | Clasificación |
|---|---|---|
| `GAME_CORS_ORIGIN` | Origen HTTPS exacto del frontend permitido por CORS | Configuración |
| `SUPABASE_SERVICE_ROLE_KEY` | Cliente administrativo del servidor | Secreto |
| `TELEGRAM_BOT_TOKEN` | Verificación HMAC de Telegram en `player-session` | Secreto |

`SUPABASE_URL` es la URL del proyecto y suele estar disponible en el entorno de Edge Functions de Supabase. Confirmar las variables de sistema del proyecto antes de desplegar; no duplicar ni reemplazar automáticamente valores gestionados por Supabase.

Las funciones inspeccionadas son: `player-session`, `update-player-profile`, `enqueue-production`, `get-bakery-state`, `fulfill-order`, `buy-flour`, `logout-player` y `marketplace`. Todas leen `GAME_CORS_ORIGIN` y `SUPABASE_SERVICE_ROLE_KEY`; `player-session` también lee `TELEGRAM_BOT_TOKEN`.

## Dominio y acceso del Preview

El dominio de proyecto `project-8wr0u.vercel.app` existe, pero actualmente está protegido por SSO. No se debe registrar en BotFather como URL pública mientras Telegram WebView no pueda acceder mediante un método de acceso seguro y estable. El enlace temporal de bypass compartido para revisión humana contiene un token de acceso, tiene vigencia limitada y **no debe convertirse en URL permanente ni publicarse en BotFather**. Elegir y validar el origen HTTPS final antes de configurar `GAME_CORS_ORIGIN`.

## Reglas de seguridad

- Nunca compartir `TELEGRAM_BOT_TOKEN` ni `SUPABASE_SERVICE_ROLE_KEY` por chat, Git, frontend o variables `VITE_*`.
- La clave anon/publishable es pública por diseño, pero debe limitarse al proyecto y ambiente correctos; nunca sustituirla por service-role.
- Configurar variables en los paneles seguros de Vercel/Supabase, no mediante commits.
- No usar valores de producción en Preview ni de Preview en producción.
- `GAME_CORS_ORIGIN` debe coincidir exactamente con el origen HTTPS que se usará en Telegram, sin ruta y sin comodín.
- Si cambia el dominio/origen del Preview, actualizar CORS y volver a probarlo antes de abrir la Mini App.
- Las variables de Vercel se incorporan al build: tras configurarlas, generar un nuevo Preview y comprobar el artefacto nuevo.
- Antes de registrar BotFather, decidir un origen HTTPS estable. No comprar dominios ni cambiar DNS sin aprobación explícita.

## Secuencia pendiente

1. Elegir el origen HTTPS estable del entorno de pruebas.
2. Confirmar URL Supabase y clave anon/publishable desde el panel oficial, sin copiarlas en conversaciones.
3. Configurar las dos variables públicas solo en el Preview de la rama de pruebas.
4. Configurar secretos Edge Functions desde Supabase.
5. Aplicar migraciones al proyecto dedicado solo tras aprobación expresa y revisión final.
6. Desplegar funciones y validar sesión, persistencia, economía, pedidos, marketplace y logout.
7. Configurar BotFather y probar primero con cuentas de prueba.

**Este inventario no autoriza la ejecución de ninguno de esos pasos.**
