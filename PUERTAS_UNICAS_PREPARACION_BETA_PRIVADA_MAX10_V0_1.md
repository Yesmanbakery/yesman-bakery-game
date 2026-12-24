# Puertas únicas de preparación — beta privada de Bakery Dulce Linaje M&R — máximo 10 familiares — V0.1

**Fecha:** 23 de diciembre de 2026  
**Rama documental:** `docs/catalogo-recetas-ficticias-v0-1`  
**Base de código inspeccionada:** `fix/telegram-resource-feedback-visual-v2`, commit `42a03ef8e2af8bf67fdafe22ec04995008ff2abc`.  
**Estado:** consolidación documental; no certifica preparación ni autoriza implementación o apertura.

## 1. Decisión de alcance

La beta privada de Telegram podrá admitir **como máximo 10 familiares**. Este es el límite total de plazas autorizadas simultáneamente, no una meta de participación ni una promesa de que ya exista ese control.

- Una invitación en estado `invited` reserva una plaza.
- Una invitación en estado `active` ocupa una plaza y permite jugar.
- Una invitación en estado `revoked` no permite acceso y libera la plaza una vez completada la revocación de sus sesiones.
- El total de invitaciones en estado `invited` o `active` nunca puede superar 10.
- La reserva/activación de plaza debe ser atómica en servidor/base de datos, para que dos altas simultáneas no puedan ocupar la décima y undécima plaza.
- Cada cuenta Telegram verificada ocupa como máximo una plaza. El identificador se trata como texto y no se publica en documentos ni al resto de participantes.
- No se admiten auto-registro, invitaciones abiertas ni acceso por conocer el enlace.
- La sustitución de una plaza revocada debe ser una acción administrativa explícita y auditable; no una reactivación automática.

El límite de 10 es una regla de autorización, no una garantía de capacidad. Antes de abrir la beta también deben revisarse los límites globales, consumo y degradación segura.

## 2. Estado de partida confirmado

La auditoría estática del commit indicado encontró:
- Validación criptográfica de Telegram initData y sesiones opacas existentes.
- Creación/recuperación de jugador e inicialización de recursos en `player-session`, sin comprobación explícita de allowlist antes del upsert en el código inspeccionado.
- Estado predeterminado `players.status = active` en la migración inicial revisada.
- Resolver compartido que comprueba token, expiración, revocación y estado del jugador, pero no una invitación activa.
- Logout que revoca la sesión presentada, no todas las sesiones del jugador.
- No se identificó una función administrativa de invitaciones ni autenticación administrativa reutilizable en los archivos inspeccionados.
- Límites por jugador existentes; no se acreditó límite global agregado, alertas ni circuit breaker.
- Logs explícitos y correlación de errores no acreditados en los handlers de sesión/logout revisados.

Estos hallazgos describen el código de la rama y commit inspeccionados. No prueban el estado de Supabase remoto, BotFather ni un entorno desplegado. No se ejecutaron pruebas.

## 3. Puertas P0 — obligatorias antes de invitar a cualquier familiar

| Puerta | Criterio verificable de aceptación | Evidencia necesaria |
|---|---|---|
| P0.1 Entorno aislado | Beta separada de producción, partida estable y datos reales. | Identificación inequívoca del proyecto/entorno y deployment aislado READY; configuración revisada sin exponer secretos. |
| P0.2 Allowlist previa | Telegram initData se valida primero; después se comprueba invitación activa antes de crear jugador, wallet, inventario, pedidos o sesión. | Pruebas de cuenta activa y cuenta sin invitación; esta última no crea ningún registro ni recurso. |
| P0.3 Límite duro de 10 | La suma de estados `invited` + `active` nunca supera 10; el servidor rechaza la plaza 11. Operación atómica bajo concurrencia. | Prueba con 10 plazas ocupadas y una undécima rechazada; prueba concurrente intentando reservar las últimas plazas, con resultado máximo de 10. |
| P0.4 Sesión siempre autorizada | Cada ruta protegida comprueba token válido y autorización vigente; fallo, timeout o estado desconocido deniega por defecto. | Pruebas del resolver y revisión de todas las rutas protegidas; error de consulta de invitación no concede acceso. |
| P0.5 Revocación completa | Revocar una invitación invalida todas las sesiones existentes y bloquea nuevas sesiones; ninguna ruta acepta tokens anteriores. | Pruebas con varias sesiones simultáneas, solicitudes en curso y revocación; tras completarse, todos los tokens rechazados. |
| P0.6 Administración segura | Alta, activación, consulta y revocación solo por operador autenticado y autorizado en servidor; nunca desde el cliente del juego. | Pruebas de operador permitido/no permitido, jugador normal, credencial ausente/incorrecta y entorno objetivo. No usar CORS ni URL secreta como autenticación. |
| P0.7 Privacidad | No se filtran IDs Telegram, tokens, initData, secretos ni lista de familiares; se informa qué datos técnicos se recogen y para qué. | Revisión de logs, respuestas, permisos y aviso de participación; procedimiento de retiro. |
| P0.8 Ciclo principal íntegro | Inicio, sesión, compra, inventario, producción, pedidos, entrega y persistencia funcionan en Telegram móvil en entorno aislado. | Recorrido end-to-end repetible y pruebas de regresión con datos sintéticos; sin errores críticos/altos abiertos. |
| P0.9 Separación económica | Monedas siguen siendo ficticias; no hay depósitos, retiros, pagos ni promesas de valor real. | Revisión del alcance visible y del backend; PAN/wallet/on-chain permanecen fuera de la beta. |
| P0.10 Bot y acceso | Bot, dominio, URL Web App y origen permitido apuntan al entorno aislado correcto; una cuenta no invitada sigue bloqueada aunque tenga el enlace. | Verificación controlada desde Telegram con cuenta autorizada y cuenta no autorizada. No configurar BotFather ni publicar cambios sin autorización concreta. |

**Regla P0:** una sola puerta sin evidencia verificable mantiene la beta cerrada. No se sustituye una prueba por una nota de diseño.

## 4. Puertas P1 — estabilidad y operación durante la beta

| Puerta | Criterio de aceptación | Evidencia necesaria |
|---|---|---|
| P1.1 Observabilidad | Eventos estructurados y correlación por solicitud sin secretos ni datos personales innecesarios. | Errores internos rastreables; respuestas públicas genéricas; retención y acceso definidos. |
| P1.2 Capacidad global | Umbrales agregados por servicio/dependencia, alertas y límites de gasto/capacidad revisados. | Métricas de solicitudes, errores, latencia y fallos; alertas probadas. |
| P1.3 Degradación segura | Fallos no crean recursos ni acreditan recompensas parcialmente; operaciones económicas siguen atómicas e idempotentes. | Pruebas de dependencia caída, reintentos, concurrencia y recuperación. |
| P1.4 Limpieza | Tareas de limpieza y expiración se ejecutan de forma periódica y verificable. | Programación confirmada, resultado y errores observables. |
| P1.5 Soporte | Hay responsable, canal de incidencias y clasificación crítica/alta/media/baja. | Runbook breve y registro de incidencias sin información sensible. |
| P1.6 Feedback | Recogida voluntaria semanal y métricas agregadas, sin confundir refrescos automáticos con uso real. | Informe semanal breve y consentimiento informado. |

## 5. Puertas P2 — evaluación y cierre

- Mantener la beta al menos 30 días desde que el primer familiar complete el recorrido funcional real en Telegram.
- Revisar semanalmente participantes activos, días de uso, ciclos completos, errores, bloqueos y feedback.
- Al día 30, decidir si la muestra aporta evidencia suficiente. Si hubo poca actividad, interrupciones o cambios importantes, extender 15–30 días y separar resultados por versión.
- Documentar decisión final: corregir y repetir, extender, cerrar o preparar una fase posterior. No abrir al público automáticamente.
- No interpretar 10 familiares como muestra estadística de mercado ni como validación de sostenibilidad económica.

## 6. Secuencia de trabajo recomendada

1. Cerrar el diseño de estados y límite de 10, incluyendo reserva atómica de plazas y liberación tras revocación.
2. Elegir y documentar una administración externa al juego; no construir panel dentro de la Mini App para este piloto.
3. Revisar diseño de allowlist, transacciones de inicialización y revocación; después implementar únicamente con autorización específica.
4. Preparar pruebas unitarias, integración y concurrencia con datos sintéticos en entorno local desechable confirmado.
5. Validar P0 y P1 en un entorno beta aislado autorizado.
6. Verificar deployment READY y recorrido real en Telegram.
7. Solo entonces, con aprobación del responsable, invitar familiares de forma individual hasta un máximo de 10.

## 7. Bloqueos y límites vigentes

- No invitar familiares ni compartir enlace todavía.
- No cambiar código, SQL, migraciones, UI, bot, token, partida, rama preview ni deployment durante esta consolidación.
- No consultar Supabase remoto, ejecutar migraciones remotas, configurar BotFather, conectar wallets ni realizar operaciones on-chain.
- No crear ni guardar IDs reales de familiares en documentos.
- No ejecutar pruebas ni afirmar que pasaron sin autorización y evidencia.
- La rama documental no es una versión ejecutable de la beta.

**Conclusión:** el objetivo acordado es una beta privada de hasta 10 familiares. La autorización por allowlist, el límite atómico de 10, la revocación global de sesiones y la administración segura son puertas P0 todavía no implementadas ni probadas. La beta permanece cerrada.
