# Evaluación técnica de señales de IP en Supabase Edge Functions

**Versión:** 0.1  
**Fecha:** 18 de diciembre de 2026  
**Estado:** investigación documental; no autoriza ni implementa recopilación de IP.

## 1. Conclusión ejecutiva

Por ahora **no se debe añadir rate limiting por IP ni almacenar IP de jugadores** en las Edge Functions del juego.

La documentación pública consultada describe cómo ciertos componentes de Supabase y Cloudflare exponen o utilizan encabezados de IP, pero no encontramos un contrato oficial suficientemente preciso que garantice, para todas las rutas y configuraciones alojadas de Edge Functions, cuál encabezado llega saneado por un proxy confiable y qué ocurre con encabezados duplicados o suministrados por el cliente.

No basta con que un encabezado se llame `cf-connecting-ip`, `x-real-ip` o `x-forwarded-for`: antes de usarlo como señal de seguridad hay que demostrar la frontera de confianza de toda la ruta de entrada.

## 2. Hallazgos documentales

### Supabase

- La guía de seguridad de la API de Supabase muestra cómo leer `X-Forwarded-For` desde `request.headers` en contexto de Postgres/PostgREST. Esto no constituye por sí solo una garantía de confianza para leer ese encabezado dentro de una Edge Function: https://supabase.com/docs/guides/api/securing-your-api
- La guía de Edge Functions describe el gateway y el runtime, pero la información consultada no establece un contrato completo de saneamiento de encabezados de IP para cada configuración de Edge Functions: https://supabase.com/docs/guides/functions/architecture
- El reenvío de IP documentado para Supabase Auth es una función específica de Auth, requiere habilitación y una clave secreta compatible. No debe confundirse con una fuente automáticamente confiable para las funciones personalizadas del juego: https://supabase.com/docs/guides/auth/rate-limits/ip-forwarding

### Cloudflare

- Cloudflare define `CF-Connecting-IP` como la IP del cliente que se conecta a Cloudflare en su propia arquitectura.
- Cloudflare advierte que los encabezados de IP no son credenciales de autenticación y que, antes de utilizarlos para restricciones o rate limiting, debe autenticarse la conexión entre Cloudflare y el origen. También documenta excepciones para subrequests de Workers: https://developers.cloudflare.com/fundamentals/reference/http-headers/

La documentación de Cloudflare explica el significado del encabezado dentro de su infraestructura, pero no demuestra por sí sola qué garantías ofrece la ruta gestionada concreta entre el gateway de Supabase y cada Edge Function del proyecto.

## 3. Decisión técnica provisional

1. Mantener los límites existentes por jugador y acción.
2. No aceptar una IP enviada en el cuerpo, query string o encabezado arbitrario del cliente como identidad confiable.
3. No elegir automáticamente el primer o último elemento de `X-Forwarded-For` sin contrato documentado de proxies confiables.
4. No usar `cf-connecting-ip` ni `x-real-ip` como señal de sanción o bloqueo hasta obtener confirmación técnica oficial y validar la ruta de despliegue concreta.
5. Si la señal falta, es inválida o ambigua, no convertirla en motivo de sanción. La operación debe seguir protegida por límites por jugador y límites de infraestructura.
6. Si en el futuro se aprueba una señal de IP confiable, usarla solo como capa auxiliar y con caducidad, minimización, control de acceso y pruebas de redes compartidas.
7. Nunca bloquear, suspender o descalificar cuentas solo por compartir IP.

## 4. Pruebas necesarias antes de cualquier implementación

- Confirmar con documentación oficial o soporte técnico de Supabase cuál encabezado se sobrescribe en el borde gestionado y cuál llega a Edge Functions.
- Confirmar el comportamiento con encabezados duplicados, valores múltiples, encabezados ausentes, IPv4, IPv6, dominios personalizados y rutas que puedan evitar el proxy esperado.
- Verificar que un cliente no pueda falsificar la señal mediante encabezados de entrada.
- Probar dos o más cuentas legítimas desde una misma red: ninguna debe ser sancionada por coincidencia de IP.
- Probar redes móviles, NAT de operador, VPN y cambios de IP.
- Revisar privacidad y retención antes de guardar cualquier identificador derivado de IP.

## 5. Separación entre protección y sanción

La protección de infraestructura puede limitar temporalmente el volumen de solicitudes para preservar la disponibilidad del servicio. Eso no equivale a declarar fraudulentas a las cuentas que comparten una red. Las sanciones individuales deben basarse en evidencia independiente de comportamiento y contar con revisión.

## 6. Alcance

Este documento es una evaluación de diseño. No añade encabezados, recopilación de IP, hashes de IP, tablas, migraciones, límites nuevos ni cambios en el comportamiento del juego. No requiere configuración del usuario ni cambios en Supabase remoto.
