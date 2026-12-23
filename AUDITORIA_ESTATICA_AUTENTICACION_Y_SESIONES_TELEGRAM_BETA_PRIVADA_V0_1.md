# Auditoría estática de autenticación y sesiones Telegram — Bakery Dulce Linaje M&R — V0.1

**Fecha:** 23 de diciembre de 2026  
**Rama inspeccionada:** `fix/telegram-resource-feedback-visual-v2`  
**Commit de referencia:** `42a03ef8e2af8bf67fdafe22ec04995008ff2abc`  
**Alcance:** lectura estática de cliente, Edge Functions y módulos compartidos. No es una prueba de penetración ni una validación del entorno desplegado.

## 1. Hallazgos confirmados

### Validación de identidad Telegram
- `supabase/functions/player-session/index.ts` conecta la función con el validador de Telegram y el secreto del bot en el servidor.
- `supabase/functions/_shared/telegram-init-data.js` valida la firma HMAC-SHA-256 de `initData`, rechaza campos duplicados, exige hash/auth_date/user, comprueba una antigüedad máxima predeterminada de 300 segundos y tolerancia futura de 30 segundos.
- La identidad se extrae del campo `user` solo después de validar la firma. El código no confía en `initDataUnsafe` ni en datos de identidad reconstruidos por el navegador.

### Creación y duración de sesión
- `supabase/functions/player-session/handler.js` aplica límite de 5 solicitudes por jugador en 600 segundos después de validar Telegram.
- La sesión usa token opaco aleatorio de 32 bytes; el servidor almacena su hash SHA-256, no el token en claro.
- La expiración que solicita el handler es de 24 horas.
- `supabase/functions/_shared/player-session.js` resuelve sesiones solo si el hash coincide, no están revocadas, no han expirado y el jugador sigue activo.
- `supabase/functions/logout-player/handler.js` revoca la sesión actual de forma idempotente.
- `src/lib/api.ts` conserva el token solo en memoria del módulo; el comentario y la implementación indican que no se escribe en localStorage, sessionStorage ni parámetros URL. Un refresco completo de la página requiere crear una sesión nuevamente.

### Origen del navegador
- `supabase/config.toml` desactiva la verificación JWT de Supabase para estas funciones porque autentican con su propio mecanismo de sesión.
- `player-session/index.ts` y `logout-player/index.ts` requieren un origen de CORS configurado; `_shared/cors.js` rechaza comodín y exige origen HTTPS exacto (o localhost en desarrollo).
- CORS no sustituye autenticación ni autorización: no debe tratarse como control de acceso a la beta.

## 2. Hallazgo crítico para beta familiar

En `player-session/handler.js`, después de validar Telegram, el servidor hace `upsert` del jugador usando `telegram_user_id` y luego comprueba `player.status !== "active"`. En el código inspeccionado no aparece una consulta explícita a una lista de invitados ni una comprobación de invitación antes de crear/recuperar al jugador.

Esto **no demuestra por sí solo** que cualquier cuenta nueva pueda entrar: el resultado depende también del valor por defecto de `players.status`, triggers, políticas y esquema desplegado. Sin embargo, tampoco demuestra que exista una allowlist. Para beta privada, la autorización de invitado debe comprobarse explícitamente en el servidor antes de inicializar billetera, inventario, pedidos o crear sesión.

**Conclusión operativa:** el acceso privado familiar NO está verificado y no debe considerarse seguro todavía. No compartir el enlace ni invitar familiares hasta cerrar esta puerta con pruebas negativas.

## 3. Verificaciones pendientes

1. Revisar la migración que define `players.status`, su valor por defecto y cualquier trigger de creación.
2. Revisar todas las rutas de sesión y confirmar que ninguna Edge Function omite `resolvePlayerSession` o la comprobación de estado.
3. Definir el mecanismo de allowlist más pequeño y auditable (por ejemplo, tabla de invitaciones administrada en servidor); decidir cómo se añade y retira una cuenta sin exponer identificadores a otros participantes.
4. Comprobar que una cuenta no invitada es rechazada antes de cualquier inicialización de recursos o sesión.
5. Comprobar que revocar a un participante invalida sus sesiones activas en todas las rutas.
6. Probar en entorno local desechable o preview aislado autorizado: cuenta invitada, no invitada, invitación retirada, initData caducado/falsificado, sesión expirada y sesión revocada.
7. Confirmar que el origen CORS de la futura beta corresponde al dominio exacto aislado, sin comodines.
8. Verificar comportamiento de cierre/reapertura de Telegram y renovación de sesión.

## 4. Limitaciones de esta revisión

- No se consultó Supabase remoto ni se inspeccionaron datos de usuarios.
- No se ejecutaron pruebas automatizadas, SQL, migraciones ni pruebas de carga.
- No se inspeccionó la configuración real de BotFather, el bot publicado, secretos desplegados, dominio o allowlist del entorno.
- No se hicieron cambios de código, base de datos, UI, partida, token, bot, preview ni rama estable.
- La revisión de archivos es estática y se limita al commit indicado; no certifica el comportamiento actual de servicios desplegados.

## 5. Puerta de cierre para beta privada

No invitar familiares hasta que:
- exista una allowlist verificada por servidor;
- una cuenta ajena sea rechazada sin crear recursos ni sesión;
- retirar una invitación invalide sesiones existentes;
- el resto de las funciones rechace tokens inválidos, expirados o revocados;
- se complete el recorrido funcional y las pruebas de regresión en un entorno aislado.

**Estado:** autenticación Telegram y sesiones opacas existentes; autorización privada por lista de invitados pendiente de confirmar e implementar. No hay autorización para despliegue, configuración del bot, Supabase remoto ni invitaciones.
