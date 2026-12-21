# Revisión actualizada de preparación para Telegram Mini App

**Fecha:** 20 de diciembre de 2026  
**Rama:** `fix/telegram-resource-feedback-visual-v2`  
**Commit base revisado:** `3840554f92f13f17f55f9719ab272e8a8e446b36`  
**Alcance:** auditoría de solo lectura y preparación. No se crearon servicios ni se cambiaron configuraciones remotas.

## 1. Hallazgo principal: el preview no es todavía un entorno jugable conectado

La aplicación selecciona `TelegramGame` cuando recibe `initData` de Telegram y, en navegador, muestra la demo `App`. El cliente real requiere las variables de compilación `VITE_SUPABASE_URL` y `VITE_SUPABASE_ANON_KEY`; si faltan, la API devuelve `game_server_not_configured`.

La consulta de variables del proyecto Vercel `project-8wr0u`, sin descifrar valores, devolvió **cero variables configuradas** tanto al filtrar la rama de desarrollo como al consultar el proyecto completo. Por tanto, el preview READY no demuestra conexión al backend ni permite iniciar una sesión persistente.

Además, la protección SSO del proyecto Vercel sigue activa y no hay dominio personalizado configurado. El preview no debe compartirse como enlace de prueba familiar.

## 2. Configuración requerida, separada por confianza

### Frontend (variables públicas de compilación)
- `VITE_SUPABASE_URL`: URL del proyecto Supabase de pruebas.
- `VITE_SUPABASE_ANON_KEY`: clave pública anon/publishable del mismo proyecto.

Estas variables quedan incorporadas al bundle del navegador. No deben contener secretos de servidor.

### Edge Functions (solo secretos del servidor)
- `SUPABASE_URL`
- `SUPABASE_SERVICE_ROLE_KEY`
- `TELEGRAM_BOT_TOKEN`
- `GAME_CORS_ORIGIN`: origen HTTPS exacto del frontend, sin ruta ni barra final.

Ningún secreto debe enviarse por chat, añadirse al repositorio ni configurarse en variables públicas del frontend.

## 3. Orden seguro de preparación

1. Elegir explícitamente un entorno Supabase **nuevo y dedicado a pruebas**, separado de cualquier futuro entorno productivo. Confirmar región, plan, límites y costes antes de crearlo.
2. Elegir un dominio HTTPS estable para el entorno de pruebas. No usar un alias temporal de preview como origen definitivo.
3. Preparar el proyecto Vercel de pruebas y su protección de acceso. No desactivar SSO del proyecto actual como atajo.
4. Revisar el plan de recuperación. Para una base nueva y desechable, documentar cómo reconstruirla desde migraciones; antes de cualquier dato real, exigir backup y restauración verificada.
5. Aplicar migraciones solo al proyecto de pruebas dedicado, después de revisar el destino y confirmar que no contiene datos ajenos.
6. Configurar las variables públicas en el frontend y los secretos exclusivamente en Supabase Edge Functions, usando los paneles seguros.
7. Desplegar Edge Functions en el entorno de pruebas y verificar origen exacto, autenticación HMAC de Telegram y sesión opaca.
8. Configurar BotFather únicamente cuando la URL HTTPS definitiva esté elegida y el backend de pruebas esté listo.
9. Probar con cuentas de prueba y moneda ficticia: lanzamiento, sesión, persistencia, compra de harina, producción, pedidos, logout y controles de acceso. Marketplace debe permanecer deshabilitado para jugadores hasta aprobar sus pruebas específicas.
10. Invitar a la familia solo después de comprobar el flujo completo y tener un procedimiento para reiniciar el entorno de pruebas sin afectar datos reales.

## 4. Estado confirmado

- CI del commit base: cuatro validaciones automatizadas aprobadas.
- Vercel: preview READY, pero con SSO y sin variables de entorno configuradas.
- Supabase remoto: no conectado ni creado en esta preparación.
- BotFather: no configurado.
- Dominio personalizado: no configurado.
- Migraciones remotas: no ejecutadas.
- Wallets, PAN y operaciones on-chain: fuera del MVP y sin conexión.

## 5. Decisión

**No abrir todavía el preview a la familia ni configurar BotFather.** El siguiente hito seguro es aprobar y preparar un entorno Supabase de pruebas dedicado, junto con un dominio HTTPS estable y un plan de recuperación. Esta revisión no autoriza crear servicios, incurrir en costes, cambiar protecciones de acceso, desplegar migraciones remotas, fusionar el PR ni publicar producción.
