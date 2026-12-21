# Revisión de preparación para Telegram Mini App

**Fecha:** 19 de diciembre de 2026  
**Rama revisada:** `fix/telegram-resource-feedback-visual-v2`  
**Commit revisado:** `abc95c90b11b5dad9d5539cf67071b1681b00bd3`  
**Estado:** auditoría estática; no se conectaron servicios remotos ni se modificaron datos.

## 1. Estado comprobado

- La aplicación carga `telegram-web-app.js` desde el CDN oficial de Telegram.
- `src/main.tsx` selecciona `TelegramGame` cuando existe `initData`; en navegador carga la demo `App`.
- `src/lib/telegram.ts` llama a `ready()` y `expand()`, y entrega el `initData` firmado sin confiar en `initDataUnsafe` para autenticar.
- `TelegramGame` inicia sesión contra la Edge Function `player-session` y luego obtiene el estado persistente desde el servidor.
- `src/lib/api.ts` requiere las variables de compilación `VITE_SUPABASE_URL` y `VITE_SUPABASE_ANON_KEY`. Sin ellas, muestra que el servidor no está configurado.
- El token opaco de sesión se mantiene en memoria del módulo y no se escribe en localStorage, sessionStorage ni en la URL.
- `player-session` valida `initData` en el servidor con el token del bot y crea una sesión opaca. El secreto del bot no se expone al cliente.
- Las Edge Functions exigen un origen exacto mediante `GAME_CORS_ORIGIN`; no aceptan comodín `*` en el entorno desplegado.
- La rama contiene las funciones de sesión, estado, compras, producción, pedidos, perfil, salida y marketplace.

## 2. Configuración necesaria cuando se autorice el entorno remoto

### Variables públicas de compilación del frontend

- `VITE_SUPABASE_URL`: URL del proyecto Supabase elegido.
- `VITE_SUPABASE_ANON_KEY`: clave pública anon/publishable de ese proyecto.

Estas variables se incorporan al bundle del navegador; nunca deben contener la clave service-role ni el token del bot.

### Secretos y variables de Edge Functions

- `SUPABASE_URL`.
- `SUPABASE_SERVICE_ROLE_KEY` — secreto exclusivo del servidor.
- `TELEGRAM_BOT_TOKEN` — secreto exclusivo del servidor.
- `GAME_CORS_ORIGIN` — origen HTTPS exacto del frontend, sin ruta ni barra final.

El origen definitivo debe elegirse antes de configurar CORS y BotFather. No conviene fijar el dominio de una vista previa temporal como dominio definitivo sin decidirlo expresamente.

### Telegram

- Crear o seleccionar el bot mediante BotFather.
- Configurar el dominio HTTPS y la URL de lanzamiento de la Mini App.
- Comprobar que la URL abre la rama/versión aprobada y no una demo antigua.
- La configuración de BotFather no está almacenada en el repositorio y no se ha realizado en esta auditoría.

## 3. Pruebas todavía pendientes

1. Elegir el proyecto Supabase remoto y verificar su región, plan, límites y configuración.
2. Revisar todas las migraciones en orden y preparar una copia de seguridad/plan de recuperación antes de cualquier aplicación remota.
3. Configurar secretos de servidor y variables públicas en sus paneles correspondientes, sin compartirlos por chat ni subirlos al repositorio.
4. Desplegar primero las Edge Functions y migraciones en un entorno de prueba aislado, nunca directamente en producción.
5. Configurar BotFather con un dominio estable y probar el lanzamiento desde Telegram móvil.
6. Verificar autenticación real, sesión, persistencia al cerrar/reabrir, compras, producción, pedidos y marketplace con cuentas de prueba.
7. Revisar límites globales, monitoreo, retención y procedimiento de soporte antes de invitar usuarios externos.

## 4. Estado de CI y vista previa

- La punta actual de la rama/PR revisada es `abc95c90b11b5dad9d5539cf67071b1681b00bd3`.
- El workflow de base de datos asociado a ese commit terminó correctamente en CI.
- Vercel muestra una vista previa `READY` para ese mismo commit.
- CI local y vista previa de Vercel no demuestran que Supabase remoto esté configurado ni que Telegram haya lanzado la Mini App.
- La descripción del PR contiene referencias a otras ejecuciones/commits; para el estado vigente se debe tomar como referencia el SHA real de la punta del PR y su ejecución asociada.

## 5. Decisión

**Todavía no iniciar la configuración remota ni anunciar una prueba privada en Telegram.** La base de código está preparada para conectar el flujo, pero faltan la selección del entorno Supabase, la configuración segura de variables, la URL definitiva, BotFather y las pruebas de extremo a extremo.

Esta auditoría no autoriza merge, despliegue de producción, migraciones remotas, conexión de wallets, transacciones PAN ni gastos de servicios.
