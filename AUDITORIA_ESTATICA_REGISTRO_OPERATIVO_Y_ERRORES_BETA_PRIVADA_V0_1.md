# AUDITORIA_ESTATICA_REGISTRO_OPERATIVO_Y_ERRORES_BETA_PRIVADA_V0_1

Fecha: 2026-12-23  
Repositorio: `Yesmanbakery/yesman-bakery-game`  
Rama de código inspeccionada: `fix/telegram-resource-feedback-visual-v2`  
Alcance: lectura estática de archivos; no se ejecutaron funciones ni consultas remotas.

## 1. Archivos revisados

- `supabase/functions/player-session/handler.js`
- `supabase/functions/player-session/index.ts`
- `supabase/functions/logout-player/handler.js`
- `supabase/functions/logout-player/index.ts`
- `supabase/functions/_shared/telegram-init-data.js`
- `supabase/functions/_shared/player-session.js`
- `supabase/functions/_shared/rate-limit.js`
- `supabase/functions/_shared/request-body.js`
- `supabase/functions/_shared/request-origin.js`

## 2. Hallazgos confirmados en el código inspeccionado

1. Los handlers devuelven códigos HTTP y códigos de error estables, por ejemplo `player_profile_unavailable`, `player_session_unavailable` y `logout_unavailable`.
2. Los bloques `catch` de creación de sesión y cierre de sesión descartan el detalle de la excepción y devuelven un error genérico. No se observó registro explícito mediante `console.*`, logger o servicio de telemetría en estos archivos.
3. Los errores devueltos por Supabase se usan para decidir la respuesta, pero en los caminos inspeccionados no se registra un identificador de correlación ni un evento estructurado.
4. La función de sesión puede fallar en varias etapas distintas (límite de solicitudes, perfil, wallet, inventario, pedidos, saldo y persistencia de sesión); la respuesta pública diferencia algunas etapas, pero no aporta una referencia para que soporte localice el evento.
5. El cierre de sesión responde de forma idempotente y no revela si el token existía, expiró o ya estaba revocado. Esa conducta reduce la posibilidad de enumerar sesiones y debe conservarse.
6. El módulo de rate limit calcula hashes de alcance y propaga fallos con errores genéricos; el código revisado no demuestra la existencia de métricas operativas agregadas ni de alertas.

## 3. Lo que esta auditoría NO demuestra

- No se inspeccionaron los registros internos del proveedor Supabase ni su retención, disponibilidad o configuración de alertas.
- No se verificó si la plataforma añade automáticamente logs de invocación.
- No se midieron tasas reales de error, latencia, consumo o volumen.
- No se probó el comportamiento en el entorno desplegado.
- No se revisaron todos los handlers del proyecto; las conclusiones se limitan a los archivos enumerados.

## 4. Recomendación de diseño, sin implementar

Antes de habilitar una beta privada, diseñar una capa mínima de observabilidad del lado servidor:

- Generar un identificador de correlación por solicitud en el servidor; devolverlo en un encabezado de respuesta y registrarlo en eventos internos.
- Registrar eventos estructurados con nombre de operación, etapa, resultado, código interno, duración y fecha.
- No registrar tokens de sesión, hashes de tokens, initData, bot token, service-role key, cuerpos completos, nombres de usuario ni identificadores personales de Telegram.
- Para correlacionar problemas de una cuenta, usar un identificador interno no reversible o un ID interno de jugador con acceso restringido; no usar IP como identidad ni como criterio para bloquear familias.
- Separar el código público de error del detalle interno: respuestas genéricas para el cliente, detalle técnico redactado solo en logs protegidos.
- Definir retención limitada, acceso administrativo mínimo y revisión periódica de los registros.
- Preparar métricas agregadas de éxito/error por operación, latencia, rechazos por rate limit, sesiones activas/creadas/revocadas y fallos de dependencias; establecer umbrales y alertas antes de diseñar un circuit breaker.
- Mantener la respuesta idempotente de logout y evitar registrar el token presentado.

## 5. Puerta de aceptación propuesta

La beta no debe abrirse hasta que una revisión posterior confirme, mediante pruebas autorizadas y entorno controlado:

- Que los logs no contienen secretos ni datos personales innecesarios.
- Que una solicitud puede rastrearse de extremo a extremo mediante su identificador de correlación.
- Que los errores internos quedan registrados sin exponerlos al cliente.
- Que los eventos de autorización, denegación, invitación y revocación quedan auditables.
- Que la retención y los permisos de acceso a logs están definidos.
- Que existen métricas y alertas básicas con umbrales acordados.

## 6. Estado y límites de esta entrega

Documento de auditoría estática. No se modificó código, UI, base de datos, migraciones, configuración de Supabase, bot, token ni deployment. No se ejecutaron pruebas, no se consultó Supabase remoto, no se crearon invitaciones y no se habilitó la beta.

La observabilidad no sustituye la allowlist. Los bloqueos de autorización identificados en auditorías anteriores siguen pendientes y mantienen cerrada la puerta de beta.
