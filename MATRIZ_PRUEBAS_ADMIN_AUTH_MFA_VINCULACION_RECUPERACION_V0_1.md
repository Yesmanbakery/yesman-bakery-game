# Matriz de aceptación — administración Auth/MFA, vinculación Telegram y recuperación

**Fecha:** 24 de diciembre de 2026  
**Proyecto:** Bakery Dulce Linaje M&R  
**Repositorio:** `Yesmanbakery/yesman-bakery-game`  
**Rama documental:** `docs/catalogo-recetas-ficticias-v0-1`  
**Código de referencia:** `fix/telegram-resource-feedback-visual-v2`, commit `42a03ef8e2af8bf67fdafe22ec04995008ff2abc`  
**Estado:** escenarios propuestos; no ejecutados. Requieren diseño cerrado, autorización específica y entorno local desechable.

## 1. Propósito y relación con la matriz P0 existente

Esta matriz convierte las decisiones ADM-01 a ADM-07 de `MATRIZ_DECISIONES_OPERATIVAS_ADMIN_AUTH_MFA_RECUPERACION_V0_1.md` en criterios observables de aceptación.

Complementa, no reemplaza, los 32 casos de `MATRIZ_PRUEBAS_P0_ADMISION_BOOTSTRAP_REVOCACION_BETA_MAX10_V0_1.md`. Los casos de admisión, cupo, bootstrap, mutaciones y revocación siguen siendo obligatorios.

Todos los escenarios de este documento comienzan en estado **NOT RUN**. Los resultados solo podrán marcarse PASS/FAIL/BLOCKED después de ejecutarlos y guardar evidencia técnica no sensible.

## 2. Reglas comunes del banco de pruebas

- PostgreSQL y Auth locales/desechables, sin URL, credenciales ni conectividad a proyectos remotos.
- Identidades administrativas, IDs Telegram, invitaciones y sesiones completamente sintéticos.
- Nunca usar cuentas reales, datos de familiares, teléfonos, correos personales, tokens, códigos MFA ni secretos reales.
- Reloj controlable para expiración y frescura de MFA.
- Dos sesiones administrativas sintéticas independientes para probar recuperación y revocación.
- Capturar solo IDs de fixture, códigos de caso, resultado y trazas redactadas; nunca tokens completos, códigos TOTP ni secretos.
- No ejecutar Actions, CI, preview, deployment, migraciones compartidas ni Supabase remoto.
- Los escenarios que dependan de un proveedor o claim aún no confirmado permanecen BLOCKED hasta documentar compatibilidad.

## 3. Matriz de escenarios

| ID | Escenario | Preparación y acción | Resultado exigido | Estado |
|---|---|---|---|---|
| ADM-T01 | Sin sesión Auth | Llamar operación administrativa sin JWT | Denegación; cero cambios y cero filtración de datos de invitaciones | NOT RUN |
| ADM-T02 | Sesión Auth sin principal | Usuario autenticado sin registro administrativo intenta consultar cupo | Denegación aunque JWT sea válido y AAL2 | NOT RUN |
| ADM-T03 | Principal desactivado | Principal existente marcado inactivo; usar JWT previo válido | Denegación consultando estado vigente del principal | NOT RUN |
| ADM-T04 | Rol revocado con JWT antiguo | Revocar permiso en servidor y repetir con token aún no expirado | Denegación inmediata por consulta de autorización vigente | NOT RUN |
| ADM-T05 | AAL1 | Principal activo con sesión de un solo factor | Denegación sin ejecutar mutación | NOT RUN |
| ADM-T06 | AAL2 sin TOTP reciente | AAL2 con método/fecha no aceptable para la política | Denegación por método o frescura insuficiente | NOT RUN |
| ADM-T07 | AAL2 con TOTP reciente | Principal activo y segundo factor verificado dentro de ventana configurada | Permitir solo la operación autorizada para ese principal | NOT RUN |
| ADM-T08 | Ventana de frescura vencida | Avanzar reloj más allá del umbral aprobado y repetir | Denegación y solicitud de reautenticación | NOT RUN |
| ADM-T09 | Factor retirado con JWT antiguo | Retirar factor y reutilizar JWT previo antes de expirar | Denegación; no confiar en claim obsoleto | NOT RUN |
| ADM-T10 | Sesión revocada con access token aún vigente | Revocar sesión en Auth y llamar operación antes de expirar JWT | Denegación al comprobar session_id/estado vigente | NOT RUN |
| ADM-T11 | Error consultando sesión | Simular Auth/session lookup indisponible | Fallo cerrado; ninguna operación administrativa se ejecuta | NOT RUN |
| ADM-T12 | Principal intenta permiso ajeno | Principal con permiso de lectura intenta activar/revocar | Denegación por autorización granular | NOT RUN |
| ADM-T13 | Repetición/replay | Reenviar solicitud administrativa idéntica o nonce ya usado | Resultado idempotente o rechazo explícito; no duplicar eventos ni efectos | NOT RUN |
| ADM-T14 | Vinculación con initData inválido | Solicitud con firma incorrecta, vencida o manipulada | Denegación; no crear solicitud, invitación, jugador, wallet ni sesión | NOT RUN |
| ADM-T15 | ID Telegram declarado por cliente | Enviar ID distinto al contenido en initData validado | Ignorar/rechazar ID declarado; usar solo identidad derivada de prueba validada | NOT RUN |
| ADM-T16 | Solicitud de acceso no activa | Identidad Telegram válida solicita acceso sin aprobación administrativa | Mantener pendiente; no bootstrap, jugador, recursos ni sesión | NOT RUN |
| ADM-T17 | Activación por cliente | Usuario intenta cambiar su propia invitación a active | Denegación; solo operación administrativa autorizada puede activar | NOT RUN |
| ADM-T18 | Re-invitación y sesión antigua | Revocar, re-invitar con nueva generación y reutilizar sesión anterior | Sesión anterior sigue denegada; nueva generación requiere nuevo bootstrap autorizado | NOT RUN |
| ADM-T19 | Pérdida del principal primario | Simular indisponibilidad del administrador principal y usar proceso de recuperación aprobado | Recuperación solo por vía independiente autenticada, con auditoría y sin bypass MFA | NOT RUN |
| ADM-T20 | Recuperación no autorizada | Usuario sin principal intenta autoasignarse rol o restaurar cuenta | Denegación; ningún cambio de principal/rol | NOT RUN |
| ADM-T21 | Recuperación con factor perdido | Iniciar procedimiento de pérdida de TOTP | Exigir verificación fuera de banda previamente aprobada; invalidar sesiones/factores comprometidos según política | NOT RUN |
| ADM-T22 | Auditoría atómica | Forzar fallo al escribir evento de auditoría durante activación/revocación | Rollback completo; ni cambio de estado ni sesión parcial | NOT RUN |
| ADM-T23 | Error después de revocar sesiones | Forzar fallo antes de completar evento/commit | Rollback completo; no liberar plaza parcialmente ni dejar estado inconsistente | NOT RUN |
| ADM-T24 | Entorno incorrecto | Intentar mutación con configuración/identificador de entorno no permitido | Denegación antes de cualquier escritura | NOT RUN |
| ADM-T25 | Datos sensibles en logs | Ejecutar flujos válidos e inválidos y revisar logs redactados | No aparecen JWT, refresh token, TOTP, secretos, initData completo ni códigos de recuperación | NOT RUN |

## 4. Criterios de aprobación por grupo

### Autenticación y autorización
- ADM-T01 a ADM-T04 y ADM-T12 deben denegar sin efectos secundarios.
- La identidad se obtiene de `auth.uid()`; no se acepta `actor_id` arbitrario del cliente.
- MFA no concede el rol: autenticación, factor, sesión y permiso se validan por separado.

### MFA y sesión
- ADM-T05 a ADM-T11 deben probar AAL, método, timestamp, retiro de factor, expiración y revocación.
- La ventana de frescura no se fija aquí: es una decisión abierta que debe aprobarse antes de ejecutar estos casos.
- Si el proveedor no expone de forma verificable los datos requeridos, el diseño debe revisarse; no se simulará una garantía inexistente.

### Vinculación Telegram
- ADM-T14 a ADM-T18 deben confirmar que el ID procede de initData validado por servidor.
- Solicitar acceso nunca equivale a invitación activa.
- Ninguna ruta debe crear jugador, wallet, inventario, pedidos o sesión antes de superar el control de invitación activa dentro del bootstrap atómico.

### Recuperación y auditoría
- ADM-T19 a ADM-T23 deben demostrar recuperación independiente, denegación de autoasignación y rollback completo.
- El procedimiento de recuperación debe estar aprobado antes de implementar el primer administrador.
- Si la auditoría o invalidación de sesiones falla, la mutación completa debe revertirse.

### Entorno y privacidad
- ADM-T24 y ADM-T25 deben confirmar aislamiento y ausencia de secretos en registros.
- Un error o timeout de Auth, MFA, consulta de sesión, autorización o auditoría produce denegación por defecto.

## 5. Evidencia mínima por escenario

Para cada caso se conservará:
- ID del escenario;
- hash/identificador de commit y migraciones probadas;
- identificadores sintéticos de fixtures;
- acción y resultado esperado/observado;
- resultado PASS, FAIL o BLOCKED;
- referencia a log redactado o salida de test;
- observaciones y defecto asociado, si existe.

No se conservarán secretos, tokens, códigos MFA, initData íntegro ni datos personales.

## 6. Bloqueos previos a ejecución

1. Decidir proveedor y configuración Auth/MFA sin asumir acceso a funciones dependientes del plan.
2. Verificar claims reales de AAL/AMR y comportamiento de refresh, retirada de factor y revocación.
3. Aprobar ventana de frescura MFA.
4. Aprobar el número de principales administrativos y el proceso de recuperación.
5. Cerrar el mecanismo de solicitud y asociación Telegram-invitación.
6. Preparar y demostrar aislamiento local desechable.
7. Autorizar expresamente la ejecución local.

Ningún bloqueo se resuelve creando cuentas, usando datos familiares o conectando Supabase remoto.

## 7. Estado y límites

**25 escenarios documentados; todos NOT RUN.** Esta matriz no certifica implementación ni preparación de beta.

No se modificó código, SQL, RLS, GRANT, Edge Functions, Auth, Supabase remoto, BotFather, Telegram, preview ni deployment. No se crearon identidades, administradores o invitaciones. La beta privada sigue cerrada hasta que todos los controles P0 aplicables estén implementados y probados, y se confirme el recorrido real en Telegram.


## 10. Aclaraciones de aceptación para recuperación — 24 de diciembre de 2026

Se conserva ADM-T19..ADM-T21 en **NOT RUN** y se precisa su interpretación según la propuesta `PROPUESTA_PROCEDIMIENTO_RECUPERACION_ADMINISTRATIVA_BETA_MAX10_V0_1.md`:

- **ADM-T19:** el principal alterno opera solo con sus permisos; recuperar la identidad del principal primario no restaura su rol; reincorporación requiere aprobación independiente.
- **ADM-T20:** denegar autoasignación, aprobación propia, dos sesiones de una misma identidad presentadas como doble control y recuperación sin verificadores independientes.
- **ADM-T21:** suspender privilegios tras pérdida de factor; denegar bypass; invalidar sesiones/factores anteriores y exigir MFA nuevo verificado más aprobación independiente.
- Para pérdida de ambos principales, agregar al plan de ejecución un escenario de bloqueo total hasta completar verificación fuera de banda por dos personas distintas. No se crea un nuevo ID ni se declara ejecutado.
- Cualquier fallo de auditoría o revocación mantiene la exigencia de rollback completo de ADM-T22/T23.

La propuesta de espera de 24–48 horas no es criterio aprobado; ADM-T19..ADM-T21 permanecen NOT RUN.
