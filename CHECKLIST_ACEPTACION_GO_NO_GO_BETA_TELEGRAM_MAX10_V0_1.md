# CHECKLIST DE ACEPTACIÓN GO / NO-GO — BETA PRIVADA TELEGRAM (MÁXIMO 10)
Versión 0.1 — 26-12-2026

## Propósito y alcance

Este documento convierte los contratos y auditorías existentes en puertas de aceptación para decidir si Bakery Dulce Linaje M&R puede iniciar una beta privada en Telegram con un máximo absoluto de diez familiares.

No declara que las funciones estén implementadas ni probadas. Todo elemento sin evidencia verificable permanece **PENDIENTE / NOT RUN**. La beta permanece cerrada hasta superar todas las puertas obligatorias.

Fuera del alcance de esta beta: marketplace P2P, PAN, wallets externas, criptomonedas, pagos reales y funciones on-chain.

## Reglas para marcar evidencia

Cada criterio debe registrar:
- Estado: PENDIENTE, PASS, FAIL o BLOQUEADO.
- Evidencia reproducible: prueba, resultado, versión/commit y fecha UTC.
- Responsable de revisión y defectos abiertos.
- Entorno exacto donde se ejecutó.

No marcar PASS por revisión de código solamente cuando el criterio exige prueba dinámica, concurrencia, integración o recorrido móvil. Una ejecución cancelada, ausente o sin evidencia equivale a NOT RUN, no a PASS.

## Puerta 0 — Entorno de validación seguro

- [ ] PostgreSQL desechable y aislado, con versión documentada.
- [ ] Sin credenciales, proyectos ni endpoints Supabase remotos.
- [ ] Bloqueo de red externa demostrado desde el propio entorno.
- [ ] Fixtures completamente sintéticos; sin datos familiares reales.
- [ ] Secretos de prueba efímeros y ficticios; ningún secreto de producción.
- [ ] Límites de recursos y tiempo definidos.
- [ ] Procedimiento de destrucción probado y evidencia de eliminación.
- [ ] No se ejecuta desde CI ni sobre producción/preview compartido.

**Criterio de salida:** todas las condiciones verificadas antes de ejecutar SQL, migraciones o pruebas del prototipo. Si el entorno no permite demostrar aislamiento, detenerse; no improvisar instalaciones ni conexiones.

## Puerta 1 — Admisión, cupo y sesiones (P0)

- [ ] El cupo global nunca supera diez invitaciones en estado invited + active.
- [ ] Crear y reinvitar serializan la reserva/liberación de plaza.
- [ ] invited reserva plaza, pero no permite bootstrap, sesión ni juego.
- [ ] Solo active permite bootstrap y operaciones de juego.
- [ ] La activación requiere acción administrativa explícita.
- [ ] revoked deniega acceso y no conserva sesiones utilizables.
- [ ] Revocar invalida todas las sesiones del jugador antes de liberar la plaza, dentro de la misma transacción.
- [ ] Reinvitar conserva la identidad/fila lógica, abre una nueva generación y no revive sesiones antiguas.
- [ ] Existe una sola invitación vigente por identidad Telegram.
- [ ] Bootstrap valida invitación activa antes de crear/actualizar jugador, wallet, inventario, pedidos o sesión; todo es atómico.
- [ ] Todas las rutas mutables revalidan autorización dentro de la transacción, incluidos refreshes que hoy puedan ocurrir desde GET y cambios de perfil.
- [ ] Fallos de Auth, base de datos o autorización deniegan por defecto.
- [ ] Logout voluntario se distingue de revocación total.

**Criterio de salida:** matriz P0 completa con evidencia para los 32 escenarios, incluidos rechazo de usuarios no invitados, límite 10 bajo concurrencia, bootstrap atómico, revocación y reinvitación.

## Puerta 2 — Administración y MFA

- [ ] Cada administrador usa una identidad individual; no hay cuentas compartidas.
- [ ] El principal y sus permisos se verifican en servidor para cada operación.
- [ ] La operación administrativa exige el nivel MFA acordado y una prueba reciente de MFA.
- [ ] No se confía en actor_id, user_metadata ni claims antiguos enviados por cliente.
- [ ] Solicitar acceso/invitación no crea automáticamente un jugador ni lo activa.
- [ ] El flujo ordinario se limita a consultar cupo, crear invitación, activar y revocar.
- [ ] Recuperación de cuenta/factor no elude MFA ni restaura privilegios automáticamente.
- [ ] Revocar principal/sesión/factor impide nuevas operaciones administrativas.
- [ ] Los permisos son mínimos, granulares y denegados por defecto.
- [ ] Los errores no revelan si una identidad Telegram existe ni exponen tokens, initData, SQL o secretos.

**Criterio de salida:** decisiones operativas ADM-01..ADM-11 cerradas o explícitamente resueltas para el MVP; matriz de 25 escenarios ADM ejecutada con evidencia. Ningún administrador ni factor se crea durante esta fase documental.

## Puerta 3 — Idempotencia, generaciones y concurrencia

- [ ] La clave idempotente se almacena como digest HMAC; la clave original no se persiste.
- [ ] El fingerprint liga operación, objetivo, generación/estado esperado y parámetros normalizados.
- [ ] Misma clave + misma huella devuelve el resultado confirmado sin repetir mutación ni evento.
- [ ] Misma clave + huella distinta se rechaza.
- [ ] Cada operación nueva, incluida reinvitación, usa clave nueva.
- [ ] Un replay histórico no muta una generación posterior.
- [ ] Reintentos tras timeout/5xx ambiguo conservan la misma clave; no se genera otra automáticamente.
- [ ] La autorización se verifica antes de revelar resultados idempotentes.
- [ ] Actor administrativo no autorizado/revocado no puede recuperar ni ejecutar una operación por replay.
- [ ] La competencia de claims con misma clave y objetivos distintos queda serializada y probada.
- [ ] El orden de locks no produce deadlocks en escenarios concurrentes.
- [ ] Fallo de auditoría o invalidación de sesiones provoca rollback completo.
- [ ] Se prueban commit confirmado con respuesta perdida, rollback y reintento.
- [ ] La rotación/versionado de HMAC tiene política definida antes de producción.

**Criterio de salida:** prototipo reproducible y resultados de los 12 intercalados I-01..I-12; ninguna carrera crítica sin resolver. La alternativa de claim separado sigue siendo hipótesis hasta que el prototipo la valide.

## Puerta 4 — Auditoría, privacidad y operación

- [ ] Cada mutación administrativa y su evento de auditoría se confirman atómicamente.
- [ ] El registro es append-only para los roles operativos.
- [ ] Se registra actor, operación, objetivo minimizado, UTC, entorno, política y correlación.
- [ ] No se registran JWT, refresh tokens, cookies, secretos MFA/TOTP, códigos de recuperación, contraseñas, claves API ni initData completo.
- [ ] Retención, acceso, respaldo y eliminación de auditoría están decididos.
- [ ] Existe manejo de errores temporal, rate limits y comportamiento fail-closed.
- [ ] Existe procedimiento para detener admisiones y revocar acceso si aparece un incidente.
- [ ] Se documentan límites conocidos y canal de reporte de fallos.

**Criterio de salida:** revisión de seguridad y privacidad aprobada; auditoría verificable sin datos secretos ni identificadores innecesarios.

## Puerta 5 — Integración y regresión de la aplicación

- [ ] CI y preview corresponden al SHA que se pretende probar.
- [ ] Build completado con evidencia actual.
- [ ] Pruebas de base de datos completadas; ejecuciones canceladas no cuentan como PASS.
- [ ] Migraciones revisadas en entorno desechable y desde estado limpio.
- [ ] Flujos principales existentes siguen funcionando: producción, compras al sistema, pedidos, entregas/recompensas y progreso.
- [ ] No se introdujo marketplace P2P en el alcance de beta.
- [ ] No se modificó la estética visual aprobada sin autorización.
- [ ] Regresión de sesión, persistencia, reconexión y errores de red.
- [ ] No existen defectos P0/P1 abiertos.

**Criterio de salida:** evidencia de build y pruebas sobre el mismo SHA; revisión independiente de los defectos abiertos. Un check Vercel exitoso por sí solo no acredita seguridad ni integración Telegram.

## Puerta 6 — Configuración Telegram y prueba móvil controlada

Solo después de superar las puertas 0–5:

- [ ] Dominio HTTPS definitivo verificado y bajo control del proyecto.
- [ ] Bot y URL de Mini App configurados conscientemente en BotFather.
- [ ] Validación server-side de Telegram initData, firma y antigüedad.
- [ ] No se acepta identidad Telegram declarada por el cliente sin validar initData.
- [ ] Flujo de invitación pendiente, activación, acceso y revocación probado de extremo a extremo.
- [ ] Prueba real en Telegram móvil: abrir, volver, cerrar, reconectar, expirar sesión y reingresar.
- [ ] Prueba con usuario no invitado, invitado sin activar, activo y revocado.
- [ ] Se verifica que una invitación revocada no puede seguir jugando desde una sesión ya abierta.
- [ ] Se verifica que una undécima plaza es imposible.
- [ ] Se confirma que el juego sigue siendo usable en la experiencia móvil prevista.

**Criterio de salida:** recorrido completo en Telegram móvil con evidencia fechada y sin bypass de admisión.

## Puerta 7 — Inicio y seguimiento de beta familiar

- [ ] Lista de hasta diez participantes aprobada por el operador fuera de este documento.
- [ ] Cada plaza se crea como invitación; nadie obtiene acceso por auto-registro.
- [ ] Activación individual explícita después de comprobar la identidad de la invitación.
- [ ] Instrucciones breves de uso, privacidad y reporte de fallos entregadas.
- [ ] Procedimiento de revocación disponible y probado.
- [ ] Registro diario de disponibilidad, bloqueos, errores y feedback sin recopilar secretos.
- [ ] Duración mínima recomendada: 30 días desde el primer recorrido funcional; extender 15–30 días si hay interrupciones, muestra insuficiente o cambios importantes.
- [ ] Criterios para pausar la beta ante abuso, pérdida de datos, bypass de acceso o incidente de seguridad.

**Criterio de salida:** decisión explícita de inicio por el responsable, con todas las puertas anteriores en PASS. El límite máximo sigue siendo diez; no se amplía por conveniencia.

## Decisión final

**GO** únicamente si todas las puertas obligatorias están en PASS, las evidencias corresponden a la misma versión candidata y no hay defectos críticos abiertos.

**NO-GO** si falta una puerta, hay escenarios NOT RUN, el aislamiento no puede demostrarse, existe bypass de invitación, no se invalida una sesión revocada, el cupo puede exceder diez o la prueba móvil Telegram no está completa.

Un PASS documental no sustituye un PASS técnico. Un preview accesible no equivale a una beta segura. Configurar BotFather o compartir el enlace antes del GO está prohibido por este plan.

## Estado inicial conocido al redactar esta versión

- Beta: CERRADA.
- Entorno local aislado: BLOQUEADO; el runtime disponible no mostró PostgreSQL, Docker ni Podman y no permitió demostrar bloqueo de red externa.
- Matrices P0 (32) y ADM (25): diseñadas documentalmente; no deben considerarse ejecutadas.
- Intercalados I-01..I-12: especificados; no ejecutados.
- Telegram/BotFather/URL Mini App: sin configuración e2e verificada en el registro de trabajo.
- Marketplace P2P: aplazado fuera de esta beta.
- No se han autorizado en este plan cambios de código, migraciones, Supabase remoto, producción, PAN ni wallets.

## Próximo paso permitido

Mantener la documentación y preparar, cuando exista un entorno desechable verificable, una revisión de sus controles antes de ejecutar cualquier prueba. Hasta entonces, no iniciar laboratorio ni beta.
