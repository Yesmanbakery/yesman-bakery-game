# Matriz de decisiones operativas — administración, Auth/MFA, vinculación y recuperación

**Fecha:** 24 de diciembre de 2026  
**Proyecto:** Bakery Dulce Linaje M&R  
**Repositorio:** `Yesmanbakery/yesman-bakery-game`  
**Rama documental:** `docs/catalogo-recetas-ficticias-v0-1`  
**Referencia de código:** `fix/telegram-resource-feedback-visual-v2`, commit `42a03ef8e2af8bf67fdafe22ec04995008ff2abc`  
**Estado:** análisis documental; decisiones de identidad y operación abiertas. No es autorización de implementación.

## 1. Objetivo y límites

Cerrar las decisiones operativas que deben preceder a la implementación de la administración de invitaciones de la beta privada de hasta diez familiares.

Esta matriz no crea administradores, cuentas, invitaciones, códigos, secretos ni configuraciones. No solicita datos personales ni credenciales por chat. No modifica código, SQL, Supabase remoto, BotFather, Telegram, preview ni deployment.

La administración debe permanecer separada de la identidad Telegram del jugador. La sesión de jugador nunca concede privilegios administrativos.

## 2. Decisiones que siguen abiertas

| ID | Decisión | Alternativas | Criterio para cerrar | Estado |
|---|---|---|---|---|
| ADM-01 | Proveedor de identidad administrativa | Supabase Auth separado; proveedor externo equivalente; herramienta operativa controlada sin panel propio | Identidad individual, MFA verificable, revocación, auditoría y autorización vigente por operación | Abierta; Supabase Auth es la opción preferida provisional |
| ADM-02 | Cantidad y distribución de administradores | Un operador; dos operadores independientes; operador principal más recuperación separada | Equilibrar continuidad y riesgo de cuentas privilegiadas; definir quién puede recuperar y quién puede revocar | Abierta; no se crean principales |
| ADM-03 | Factor MFA | TOTP; passkey/WebAuthn si la versión/configuración lo soporta; otro factor fuerte compatible | Verificar soporte vigente, nivel de assurance expuesto al servidor, resistencia a phishing, recuperación y experiencia móvil | Abierta; no asumir que cualquier MFA produce AAL2 |
| ADM-04 | Frescura de MFA | Exigir MFA en cada operación sensible; ventana corta de autenticación reciente; reautenticación al elevar privilegio | Definir umbral verificable en servidor y probar tokens antiguos, refresh y revocación | Abierta |
| ADM-05 | Interfaz de administración | Herramienta separada y mínima; endpoint protegido operado desde entorno seguro; panel externo mínimo | No formar parte del bundle Mini App, no exponer secretos y mantener permisos mínimos | Abierta; panel dentro del juego no recomendado |
| ADM-06 | Vinculación Telegram-invitación | Identidad derivada de initData validado en servidor; código de un solo uso ligado a prueba de identidad; revisión administrativa explícita | El ID nunca se acepta como declaración del cliente; evitar enumeración, suplantación y asociación equivocada | Abierta |
| ADM-07 | Recuperación del administrador | Segundo administrador preautorizado; proceso de recuperación del proveedor con controles adicionales; procedimiento de contingencia fuera de banda | Evitar dependencia de una sola cuenta y evitar bypass de MFA o autoasignación de privilegios | Abierta |
| ADM-08 | Auditoría y retención | Eventos append-only en transacción; exportación restringida; retención definida por política | Registrar actor, acción, objetivo, ciclo, resultado y fecha sin tokens ni secretos | Diseño base documentado; retención abierta |
| ADM-09 | Entorno objetivo | Solo entorno local desechable en primera validación; staging aislado posterior | Identificador de proyecto/entorno explícito, credenciales separadas y bloqueo de producción | Abierta; no conectar entornos |

## 3. Comparación operativa de Auth/MFA

### Opción A — Supabase Auth separado para administración

**Ventajas**
- Separa la cuenta administrativa de Telegram y del jugador.
- Permite validar el JWT de usuario autenticado y consultar en servidor la autorización administrativa vigente.
- Puede integrarse con MFA y controles de sesión del proveedor.

**Condiciones no negociables**
- La autorización se deriva de `auth.uid()` y de un registro privado controlado por servidor; nunca de `user_metadata` ni de un `actor_id` enviado por el navegador.
- Cada operación vuelve a comprobar el principal, su estado, el permiso específico y el nivel/frescura de MFA.
- No confiar exclusivamente en claims antiguos: los JWT pueden conservar información obsoleta hasta renovarse.
- No exponer `service_role` ni claves secretas al navegador.
- Verificar con documentación vigente y pruebas locales qué claims de assurance se emiten, cómo se renueva la sesión y cómo se revoca.
- La RPC administrativa no debe convertir una credencial privilegiada de backend en una identidad administrativa del usuario.

**Evaluación:** opción preferida para profundizar, todavía no seleccionada ni implementada.

### Opción B — Identidad administrativa basada en Telegram

**Ventajas**
- Menor fricción si la operación se realiza desde Telegram.
- Reutiliza validación criptográfica de initData.

**Riesgos**
- Compromiso de la cuenta Telegram implica riesgo administrativo.
- No aporta por sí sola un segundo factor independiente.
- Debe separar estrictamente la lista de administradores de la allowlist de jugadores.
- Requiere protección temporal/replay y autorización de servidor por operación.

**Evaluación:** no recomendada como única barrera para acciones privilegiadas.

### Opción C — Operación manual en Dashboard

**Ventajas**
- Evita construir una interfaz propia.

**Riesgos**
- Los privilegios del proyecto suelen exceder la administración de diez invitaciones.
- Editar filas manualmente puede saltarse locks, atomicidad, idempotencia y auditoría.
- No debe convertirse en un procedimiento informal para cambiar estados directamente.

**Evaluación:** no recomendada como flujo ordinario. Solo sería reconsiderable con operaciones transaccionales controladas y procedimiento auditado.

### Opción D — Secreto compartido, enlace secreto o header fijo

**Evaluación:** descartada. No identifica al actor, no proporciona MFA fiable, es difícil de revocar con precisión y puede filtrarse en navegador, historial o logs.

## 4. Vinculación segura de identidad Telegram e invitación

El sistema debe distinguir tres hechos:
1. una persona solicita acceso;
2. el servidor valida criptográficamente la identidad Telegram presentada;
3. un administrador autorizado crea/activa explícitamente la invitación correspondiente.

Flujo candidato para validar en diseño:
- El usuario inicia un proceso de solicitud desde Telegram.
- El servidor valida initData, antigüedad y firma, y obtiene el identificador Telegram desde la prueba validada; no acepta un ID declarado libremente por el cliente.
- La solicitud queda pendiente y no crea jugador, wallet, inventario, pedidos ni sesión.
- El administrador revisa la solicitud mediante una interfaz privada y ejecuta la acción explícita de invitación/activación.
- El bootstrap de juego solo continúa cuando la invitación está `active`, dentro de una única transacción protegida.

No se decide todavía si la solicitud se almacenará como entidad separada, si se usará un código de un solo uso o cómo se resolverán solicitudes duplicadas. La elección debe preservar privacidad, evitar enumeración y no permitir que una solicitud active automáticamente el acceso.

## 5. Recuperación administrativa

No debe existir una recuperación basada en:
- enviar contraseñas, códigos MFA, tokens o enlaces de recuperación al chat;
- cambiar manualmente una fila de rol sin prueba de identidad;
- usar la cuenta de jugador o Telegram como bypass;
- compartir una cuenta administrativa entre varias personas;
- una clave maestra permanente embebida en la Mini App.

Alternativas a evaluar:
1. **Segundo principal independiente:** puede recuperar continuidad si el principal primario pierde acceso; requiere custodia separada y auditoría.
2. **Recuperación del proveedor:** viable solo después de verificar las garantías actuales, controles de correo/dispositivo y posibilidad de revocar sesiones antiguas.
3. **Contingencia fuera de banda:** procedimiento documentado, con doble comprobación de identidad, ventana de espera para acciones de alto riesgo y registro append-only.

La recuperación nunca debe activar invitaciones ni ampliar roles por sí misma. Debe restaurar una identidad administrativa verificada y mantener las autorizaciones vigentes bajo control del servidor.

## 6. Política provisional recomendada para la siguiente fase de diseño

Sin convertirla en decisión final:
- mantener Supabase Auth separado como candidato principal;
- mantener administración fuera de la Mini App;
- exigir MFA fuerte y comprobar en servidor su assurance/frescura real;
- consultar autorización vigente en cada RPC administrativa;
- separar principales administrativos de invitaciones de jugadores;
- diseñar al menos una vía de continuidad/recuperación independiente, sin crearla todavía;
- obtener la identidad Telegram exclusivamente de initData validado en servidor;
- no permitir autoactivación ni creación automática de jugador/recursos durante la solicitud;
- registrar todas las acciones administrativas de forma append-only y transaccional;
- denegar por defecto ante cualquier fallo de autenticación, autorización, MFA, auditoría o estado del entorno.

## 7. Verificaciones necesarias antes de cerrar ADM-01 a ADM-07

Antes de implementación, revisar documentación oficial vigente de Supabase Auth/MFA y confirmar en un entorno local desechable:
- métodos MFA realmente habilitados y claims emitidos;
- significado y disponibilidad del nivel de assurance;
- comportamiento de refresh, expiración, cierre de sesión y revocación;
- invalidación de sesiones tras pérdida de acceso;
- protección CSRF/replay de la interfaz elegida;
- operación administrativa bajo identidad autenticada, sin service_role en cliente;
- recuperación sin bypass de MFA;
- separación inequívoca entre proyecto local, staging y producción.

La revisión documental no sustituye las pruebas de integración. No se debe configurar Auth ni consultar el proyecto remoto como parte de esta matriz.

## 8. Puertas de autorización

Se necesitará autorización concreta antes de:
- crear o configurar una identidad administrativa;
- habilitar proveedor o método MFA;
- crear endpoint, RPC, tabla o política;
- ejecutar SQL, migraciones o pruebas contra cualquier servicio;
- conectar Supabase remoto;
- configurar dominio o desplegar una interfaz;
- crear invitaciones o activar participantes.

## 9. Estado operativo

Solo se prepara documentación. No se creó cuenta, principal administrativo, invitación, código ni secreto. No se cambió Auth/MFA, código, SQL, RLS/GRANT, Supabase remoto, BotFather, Telegram, preview o deployment. No se ejecutaron pruebas. La beta familiar continúa cerrada y limitada a diez plazas cuando el control técnico esté implementado y verificado.


## 10. Verificación documental oficial de Supabase — 24 de diciembre de 2026

Se revisó el índice vigente del changelog y la documentación oficial de MFA, TOTP, sesiones y cierre de sesión. No se identificó en el changelog consultado un cambio disruptivo reciente de Auth/MFA que altere este diseño; esto no sustituye volver a verificar antes de implementar.

Hallazgos que convierten decisiones abiertas en requisitos comprobables:

1. **AAL no equivale a MFA recién completado.** `aal2` indica que la sesión ha completado un segundo factor. Para exigir frescura, la documentación expone el claim `amr`, con método y timestamp; la política puede exigir que el evento TOTP más reciente esté dentro de una ventana definida. La duración de esa ventana sigue abierta y debe elegirse según el riesgo.
2. **La UI no protege por sí sola.** Supabase indica que MFA debe exigirse en API/servidor y/o RLS, no solo mostrar un paso MFA en pantalla. La operación administrativa debe verificar el JWT, `aal`, el evento `amr` y el rol vigente en servidor.
3. **La retirada de un factor puede reflejarse con retraso en un JWT existente.** La documentación indica que el nivel puede bajar después del intervalo de refresh; para actualización inmediata se requiere refrescar la sesión. Por ello, no basta con comprobar un claim viejo sin verificar estado vigente del factor cuando corresponda.
4. **TOTP está disponible como factor de aplicación.** La guía de proyecto documenta enrollment, challenge y verify; el segundo factor solo debe considerarse válido cuando esté verificado.
5. **Las sesiones tienen `session_id`.** La guía documenta que cada JWT contiene este identificador, correlacionable con `auth.sessions`. Para una revocación inmediata de una cuenta administrativa, invalidar refresh tokens no basta por sí solo: una operación sensible debe comprobar que la sesión continúa vigente, o aplicar un mecanismo equivalente de revocación efectiva.
6. **Sign-out global no elimina instantáneamente todos los JWT de acceso.** Los access tokens revocados pueden seguir siendo válidos hasta su expiración. La autorización por operación y la comprobación de sesión deben cubrir ese intervalo.
7. **Límites de duración/inactividad de sesión dependen del plan.** La guía indica que ciertos controles de duración máxima, inactividad y sesión única están disponibles en planes Pro o superiores. No se asume que el proyecto actual tenga ese plan ni se basa la seguridad únicamente en esos controles.

### Requisitos refinados

- Exigir `aal2` para toda mutación administrativa y para cualquier consulta que revele datos de invitaciones.
- Exigir que el `amr` más reciente incluya TOTP dentro de una ventana de frescura que se definirá antes de implementar.
- Verificar en servidor que el factor utilizado siga siendo válido/registrado y que el principal administrativo siga activo.
- Validar la sesión por `session_id` contra el estado vigente de Auth para las operaciones sensibles; denegar si no puede comprobarse.
- Mantener la autorización por `auth.uid()` y tabla privada; AAL/MFA no concede por sí mismo el rol.
- Si se retira o cambia un factor, forzar renovación/revalidación antes de permitir acciones administrativas.
- Probar revocación de rol, cierre global, token de acceso antiguo, factor retirado, AAL1, AAL2 con TOTP reciente y AAL2 con TOTP fuera de ventana.

### Fuentes oficiales revisadas

- Changelog: https://supabase.com/changelog.md
- MFA para usuarios del proyecto: https://supabase.com/docs/guides/auth/auth-mfa
- TOTP: https://supabase.com/docs/guides/auth/auth-mfa/totp
- Sesiones: https://supabase.com/docs/guides/auth/sessions
- Cierre de sesión: https://supabase.com/docs/guides/auth/signout

**Conclusión:** Supabase Auth separado sigue siendo técnicamente viable como candidato, pero la autorización administrativa debe comprobar más que `aal2`: necesita frescura MFA, rol vigente y sesión vigente. Ninguna cuenta ni configuración se creó y no se conectó el proyecto remoto.


## 11. Propuesta de procedimiento de recuperación — 24 de diciembre de 2026

Se añadió `PROPUESTA_PROCEDIMIENTO_RECUPERACION_ADMINISTRATIVA_BETA_MAX10_V0_1.md` como propuesta separada, sin cerrar ADM-02 ni ADM-07.

- Modelo a evaluar: dos principales individuales, con MFA, dispositivos y canales de recuperación independientes; sin cuentas compartidas.
- Si un principal se pierde, el alterno conserva únicamente sus permisos. La recuperación de la identidad no restaura automáticamente el rol.
- La pérdida de factor suspende privilegios; no se permite bypass por Telegram, códigos compartidos ni secreto maestro.
- La recuperación de privilegios requiere verificación fuera de banda y doble aprobación por identidades distintas; nadie aprueba su propia reincorporación.
- Si ambos principales quedan inaccesibles, se bloquean las mutaciones y se exige una contingencia externa con dos verificadores independientes. La espera propuesta de 24–48 horas está pendiente de decisión.
- Auditoría append-only, revocación de sesiones/factores y fail-closed forman parte del flujo.

**Decisiones todavía abiertas:** personas, proveedor, canales, verificadores, evidencia, periodo de espera, permisos y retención. No se crean principales ni se configura Auth.


## 12. Refinamiento de permisos granulares y auditoría — 25 de diciembre de 2026

Se añadió la referencia a `MATRIZ_PROPUESTA_PERMISOS_ADMINISTRATIVOS_GRANULARES_BETA_MAX10_V0_1.md`.

La propuesta distingue lectura, alta de invitación, activación, revocación, reinvitación, suspensión/revocación de principales, restauración, cambios de permisos y acceso/exportación de auditoría. Los cambios de privilegios y la recuperación requieren doble aprobación independiente; la contención urgente solo reduce acceso. La retención de auditoría y las asignaciones concretas permanecen abiertas. No se crean roles ni identidades.


## 13. Resultado de revisión cruzada de alcance — 25 de diciembre de 2026

Se creó `REVISION_CRUZADA_PERMISOS_RECUPERACION_AUDITORIA_CONTRATOS_BETA_MAX10_V0_1.md`. El contrato operativo de invitaciones conserva cuatro capacidades para el MVP: consultar cupo, crear, activar y revocar. Las capacidades avanzadas de administración de principales, recuperación y exportación de auditoría quedan separadas y no se habilitan por defecto. No se cerró ninguna decisión ADM.
