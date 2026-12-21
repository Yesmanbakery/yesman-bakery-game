# Revisión técnica — protección previa a la autenticación de Telegram v0.1

**Estado:** diseño y criterios de aceptación; no implementado ni activado.  
**Rama:** `fix/telegram-resource-feedback-visual-v2`  
**Fecha:** 20 de diciembre de 2026  
**Alcance:** endpoint `player-session`; no cambia economía, cuentas, inventario, sesiones existentes ni PAN.

## 1. Hallazgo confirmado

El handler actual aplica esta secuencia:

1. valida Origin cuando está presente;
2. responde OPTIONS y rechaza métodos distintos de POST;
3. lee JSON con límite estricto de 20.000 bytes;
4. exige `initData` de tipo string y limita su longitud a 16.384 caracteres;
5. verifica la firma y vigencia de Telegram;
6. solo después consume el límite de 5 solicitudes por jugador cada 600 segundos;
7. accede al perfil e inicializa recursos y sesión.

Por tanto, solicitudes malformadas y firmas inválidas no consumen el límite por jugador. Esto es correcto para no penalizar cuentas legítimas por intentos ajenos, pero deja el trabajo criptográfico de verificación fuera de ese límite. La exposición es de capacidad del endpoint, no evidencia de que una cuenta legítima pueda ser suplantada.

La función de validación ya hace comprobaciones baratas antes de HMAC: longitud, token configurado, campos obligatorios, claves duplicadas, fecha de autenticación y estructura del hash. No se debe duplicar ni debilitar esa lógica.

## 2. Límites de lo que sabemos

- El código de la Edge Function no demuestra qué encabezados de red entrega de forma fiable el proveedor en ejecución.
- No existe un proyecto Supabase remoto de este juego para observar solicitudes reales.
- Un encabezado enviado por el cliente, como `X-Forwarded-For`, no es una fuente de identidad confiable por sí solo.
- Una dirección IP puede representar a una familia, escuela, empresa o red móvil compartida.
- Un contador en memoria de una instancia Edge no es un límite global: las instancias pueden escalar, reiniciarse o procesar solicitudes en paralelo.
- El rate limiter PostgreSQL existente sí ofrece atomicidad por ámbito, pero concentrar todas las verificaciones en un único ámbito global puede generar contención y trasladar el ataque a la base de datos.

No se debe elegir una clave, umbral ni proveedor de protección hasta verificar el contrato real de infraestructura y medir el comportamiento.

## 3. Decisión de diseño

La protección se divide en controles distintos:

### A. Validación barata en el handler

Conservar y probar:
- método y Origin;
- tipo de contenido JSON;
- límite de bytes en streaming, incluso cuando falte o sea incorrecto Content-Length;
- forma, tipo y longitud de `initData`;
- rechazo temprano de datos obviamente inválidos antes de la operación HMAC.

No ampliar el límite de cuerpo ni registrar el contenido de `initData`. No registrar firmas, tokens, datos personales ni secretos.

### B. Protección de capacidad antes de la Edge Function

Evaluar un control de capacidad gestionado en la capa de entrada del proveedor, antes de ejecutar HMAC. Debe poder limitar ráfagas y concurrencia de forma agregada sin necesitar confiar en un identificador de cliente suministrado por el navegador.

Antes de seleccionarlo se debe verificar documentalmente:
- que se aplica a la ruta exacta de la Edge Function;
- que opera antes de ejecutar el código de la función;
- cómo escala entre regiones e instancias;
- si tiene presupuesto global, por ruta o por cliente;
- cómo se configura, observa y revierte;
- límites y costes del plan;
- cómo evita afectar desproporcionadamente redes compartidas.

No configurar ni contratar nada como parte de esta revisión.

### C. Límite por jugador después de verificar Telegram

Conservar el control actual de 5 sesiones cada 600 segundos, aplicado solo después de verificar la firma y obtener un ID Telegram auténtico. No sustituirlo por una sanción por IP ni modificarlo sin pruebas de abuso y análisis de impacto.

### D. Control global interno

No añadir todavía un contador global en PostgreSQL ni un semáforo local por instancia. El primero necesita mediciones de contención y capacidad; el segundo no coordina instancias y puede rechazar usuarios legítimos durante picos. Cualquier alternativa debe demostrar eficacia y comportamiento justo bajo concurrencia y escalado.

## 4. Contrato de respuestas

- Solicitud inválida: mantener errores 400/413/401 adecuados, sin revelar detalles de validación criptográfica.
- Capacidad temporal agotada: respuesta 429 o 503 definida por la capa responsable, con señal de reintento solo si se conoce de forma fiable.
- Fallo del control de capacidad: no degradar silenciosamente a acceso ilimitado.
- No crear perfil, billetera, inventario, pedido ni sesión cuando la protección previa rechace la solicitud.
- No marcar ni suspender una cuenta a partir de un rechazo previo a la autenticación.

## 5. Pruebas obligatorias antes de implementar

1. Cuerpo JSON sobredimensionado rechazado antes de la validación HMAC.
2. Tipo de contenido inesperado rechazado con contrato explícito.
3. `initData` vacío, demasiado largo, con campos duplicados, fecha inválida o hash malformado rechazado antes de HMAC.
4. Firma inválida no crea ni modifica perfil, wallet, inventario, pedidos o sesión.
5. Firma válida puede completar inicio de sesión dentro de los límites actuales.
6. Un rechazo temporal previo a autenticación no altera datos ni consume el límite de jugador.
7. Varias solicitudes legítimas concurrentes no se bloquean por compartir red.
8. Fallo del mecanismo de protección no abre acceso ilimitado.
9. Pruebas de escalado demuestran si el mecanismo es realmente compartido entre instancias.
10. Logs y métricas no contienen IP en claro, `initData`, tokens, firmas, IDs de Telegram ni secretos.

Las pruebas unitarias locales pueden cubrir la secuencia del handler, pero no demuestran que una capa externa proteja la Edge Function antes de su ejecución. Eso requiere un entorno de prueba aislado y una verificación explícita del proveedor.

## 6. Secuencia segura

1. Mantener intacta la autenticación HMAC y los límites por jugador actuales.
2. Completar pruebas unitarias de las validaciones baratas y de ausencia de efectos laterales ante rechazos.
3. Revisar documentación oficial y contrato de la capa de entrada disponible para el proyecto.
4. Solo si existe un control pre-handler adecuado, preparar una configuración propuesta con límites conservadores derivados de mediciones.
5. Probar en entorno aislado con tráfico sintético, concurrencia, escalado y redes compartidas simuladas.
6. Revisar privacidad, observabilidad, costes, reversión y comportamiento de fallos.
7. Solicitar aprobación expresa antes de configurar cualquier servicio remoto.

## 7. Fuera de alcance

Este documento no:
- cambia el handler, la validación HMAC ni los límites de jugador;
- añade bloqueo por IP, huella de dispositivo o red compartida;
- crea tablas, migraciones, secretos, reglas WAF ni tareas programadas;
- conecta Supabase, Telegram o BotFather;
- despliega, fusiona PR #56 ni habilita jugadores externos;
- autoriza gastos ni servicios de pago.

**Criterio de salida:** no implementar un límite previo hasta identificar una fuente de control que opere antes de la Edge Function, tenga semántica compartida y reversible, y pueda probarse sin sancionar redes compartidas.

## 8. Revisión de documentación oficial del proveedor — 20 de diciembre de 2026

Se revisaron las guías oficiales de Supabase vigentes en esta fecha:

- Arquitectura de Edge Functions: la solicitud pasa por un gateway que enruta y maneja encabezados de autorización y validación JWT antes de ejecutar el runtime. La guía menciona controles de tráfico, pero no documenta una regla de rate limit de entrada configurable por ruta para Edge Functions hosted.  
  https://supabase.com/docs/guides/functions
- `verify_jwt`: es un control previo a la ejecución. Cuando está activado, exige un JWT de usuario Supabase válido en `Authorization`; si falta o es inválido, el handler no se ejecuta. El endpoint del juego valida la firma HMAC de Telegram y actualmente tiene `verify_jwt=false`; activar ese control sin rediseñar la autenticación impediría el acceso legítimo. No se debe añadir un JWT Supabase ficticio ni compartir secretos en el cliente.  
  https://supabase.com/docs/guides/functions/auth-headers
- La guía oficial de rate limiting para Edge Functions muestra Redis/Upstash como mecanismo invocado desde la propia función. Eso puede proteger operaciones posteriores, pero no evita que el gateway invoque el handler ni que se ejecute la validación HMAC. Añadir un proveedor externo también implicaría evaluar coste, disponibilidad, credenciales y dependencia adicional.  
  https://supabase.com/docs/guides/functions/examples/rate-limiting
- La función de forwarding de IP descrita por Supabase corresponde explícitamente a límites de Supabase Auth, requiere una secret API key y configura el encabezado `Sb-Forwarded-For` para solicitudes de Auth. No es una prueba de que una Edge Function personalizada reciba una IP autenticada y segura para usarla como clave de bloqueo.  
  https://supabase.com/docs/guides/auth/rate-limits/ip-forwarding
- El límite de llamadas recursivas/nested de Edge Functions se aplica a llamadas salientes de una función hacia otras funciones; la guía excluye expresamente las solicitudes entrantes. No protege este endpoint de tráfico entrante.  
  https://supabase.com/docs/guides/functions/recursive-functions

### Conclusión del proveedor

Con la documentación pública revisada no hay base suficiente para afirmar que Supabase Hosted ofrezca, en nuestro caso, un limitador de entrada por ruta configurable que opere antes del handler y comparta estado entre instancias. Tampoco se debe confundir el rate limit de Supabase Auth con el de una Edge Function personalizada.

La opción de Redis/Upstash es un control dentro del handler, no una barrera previa a HMAC. No se adopta ahora: primero habría que valorar si su protección adicional compensa coste, nueva dependencia y disponibilidad. La arquitectura se mantiene sin IP como identidad ni sanción.

## 9. Ajuste local ya incorporado

El handler `player-session` ahora exige `Content-Type: application/json` (acepta parámetros como `charset=utf-8`) antes de leer el cuerpo. Los demás tipos reciben 415 sin ejecutar la validación de Telegram. El cliente del juego ya envía `application/json`.

Se añadió una prueba que confirma que una solicitud `text/plain` se rechaza antes de validar initData y sin crear perfil. Las pruebas de cuerpo sobredimensionado e initData sobredimensionado también comprueban que la verificación de firma no se ejecuta.

Este ajuste reduce entradas inesperadas y trabajo innecesario, pero no debe presentarse como protección contra un ataque distribuido ni como rate limit previo al runtime.
