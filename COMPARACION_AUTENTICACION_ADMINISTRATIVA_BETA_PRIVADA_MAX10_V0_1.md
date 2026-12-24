# Comparación de autenticación administrativa para beta privada — máximo 10 familiares

**Fecha:** 24 de diciembre de 2026  
**Repositorio:** `Yesmanbakery/yesman-bakery-game`  
**Rama de código de referencia:** `fix/telegram-resource-feedback-visual-v2`, commit `42a03ef8e2af8bf67fdafe22ec04995008ff2abc`  
**Rama documental:** `docs/catalogo-recetas-ficticias-v0-1`  
**Estado:** análisis de alternativas; no se selecciona una identidad ni se implementa autenticación.

## 1. Situación actual

La Mini App autentica jugadores mediante Telegram initData y sesiones opacas propias. La auditoría estática no encontró una identidad administrativa ni una ruta administrativa dedicada para crear, activar, revocar o reinvitar participantes.

El resolver de sesión de jugador no puede convertirse automáticamente en autenticación administrativa. Un jugador válido no es administrador. CORS, un endpoint oculto, un enlace secreto, un username de Telegram o un header secreto enviado desde el navegador tampoco constituyen autenticación administrativa suficiente.

La beta necesita una vía administrativa pequeña y separada del flujo de juego. No requiere un panel complejo, pero sí un control de identidad, privilegio, auditoría y revocación.

## 2. Criterios mínimos

Cualquier opción aceptable debe cumplir:

1. identidad administrativa separada de la identidad de jugador;
2. autenticación fuerte, preferiblemente con MFA;
3. autorización explícita por rol en servidor, no por datos editables del cliente;
4. verificación de autorización en cada operación administrativa;
5. sesiones de administración cortas y revocables;
6. protección contra repetición de solicitudes mediante idempotencia;
7. registro de actor, acción, objetivo, resultado y fecha;
8. ningún secreto privilegiado en navegador, Mini App ni repositorio;
9. denegación por defecto cuando falle autenticación, autorización, auditoría o consulta de estado;
10. posibilidad de revocar al administrador sin borrar datos de jugadores ni afectar sus historiales.

## 3. Alternativas comparadas

### A. Supabase Auth separado para administración

**Descripción:** una interfaz administrativa separada usa una identidad de Supabase Auth. El servidor valida el JWT, consulta la autorización vigente del usuario y exige MFA para acciones privilegiadas. La asignación de rol se mantiene en metadatos controlados por servidor o en una tabla privada; nunca en `user_metadata` editable por el usuario.

**Ventajas**
- Identidad separada de Telegram/jugador.
- Puede integrarse con controles de sesión y MFA del proveedor.
- No requiere confiar en el cliente para decidir el rol.
- Permite auditar y revocar el acceso administrativo sin alterar la cuenta de juego.

**Riesgos y controles**
- Un JWT puede conservar claims antiguos hasta renovarse; las acciones sensibles deben comprobar autorización vigente en servidor, no depender exclusivamente de claims potencialmente obsoletos.
- La autenticación por sí sola no concede privilegio: cada operación debe comprobar el rol administrativo y el nivel de autenticación exigido.
- Las funciones privilegiadas y `service_role` nunca deben exponerse al navegador.
- Debe probarse revocación de sesión y de rol, incluida la carrera entre una acción administrativa y la revocación.

**Complejidad:** media.  
**Adecuación:** alta si se desea una identidad administrativa independiente y mantenible.

### B. Identidad administrativa basada en Telegram

**Descripción:** una identidad Telegram previamente autorizada se verifica en servidor con initData y se compara con una lista de administradores mantenida en servidor.

**Ventajas**
- Menor fricción si la administración se realiza desde Telegram.
- Reutiliza parte de la verificación de identidad Telegram existente.

**Riesgos y controles**
- La cuenta Telegram se convierte en una llave de alto privilegio; su compromiso podría permitir administrar invitaciones.
- No debe confundirse la lista de administradores con la allowlist de jugadores.
- Username y nombre visible no son identificadores fiables; solo el ID validado por servidor.
- Debe añadirse una segunda barrera fuerte para operaciones sensibles, o aceptar expresamente el riesgo residual.
- No basta con recibir un ID declarado por el cliente: la prueba criptográfica de Telegram debe validarse en servidor y tener protección temporal/replay.
- Si se usa el mismo cliente Mini App, una vulnerabilidad del flujo de jugador no debe escalar automáticamente al rol administrativo.

**Complejidad:** baja a media.  
**Adecuación:** posible para una herramienta interna muy limitada, pero menos recomendable como única barrera de una función privilegiada.

### C. Acceso manual directo a Supabase Dashboard

**Descripción:** una persona administradora utiliza el Dashboard del proveedor para gestionar datos, sin crear una interfaz administrativa propia.

**Ventajas**
- Evita construir un panel en la Mini App.
- Puede ser suficiente para una beta muy pequeña y operaciones infrecuentes.
- La plataforma ofrece controles propios de cuenta y proyecto.

**Riesgos y controles**
- No se debe editar manualmente tablas de invitación saltándose las transacciones, locks, idempotencia o auditoría.
- Acceso al proyecto concede privilegios mucho más amplios que administrar diez invitaciones.
- Un cambio manual puede dejar sesiones activas, cupo inconsistente o historial incompleto.
- Solo sería aceptable si las operaciones se ejecutan mediante funciones controladas, con auditoría y procedimiento probado; no mediante edición libre de filas.

**Complejidad:** baja al principio, pero riesgo operativo alto.  
**Adecuación:** no recomendada como mecanismo ordinario de administración de invitaciones.

### D. Secreto compartido o enlace privado

**Descripción:** un secreto estático, URL no publicada o header compartido habilita la administración.

**Ventajas**
- Implementación aparentemente sencilla.

**Riesgos**
- No identifica individualmente al actor.
- Puede filtrarse en navegador, historial, logs, capturas o repositorio.
- Es difícil de rotar y revocar con precisión.
- No proporciona MFA ni atribución fiable.
- CORS y ocultar el endpoint no corrigen estas debilidades.

**Complejidad:** baja.  
**Adecuación:** rechazada para acciones administrativas.

## 4. Recomendación técnica provisional

La opción preferida para diseñar con más detalle es **A: Supabase Auth separado para administración**, con una pequeña interfaz externa a la Mini App de juego y una autorización administrativa comprobada en servidor para cada acción.

No se recomienda construir un panel de administración dentro de la Mini App ni usar la sesión de jugador como credencial administrativa. Para una beta familiar de diez personas, la interfaz puede limitarse a crear invitación, activar, revocar y consultar estado; no necesita exponer billeteras, inventarios ni operaciones económicas.

Esta recomendación no autoriza crear usuarios, configurar proveedores, cambiar Auth, desplegar endpoints ni tocar Supabase remoto.

## 5. Diseño de autorización que deberá acompañar la opción elegida

Independientemente del proveedor:

- Mantener administradores en una lista/tabla privada separada de `beta_invitations`.
- Usar un identificador inmutable del principal autenticado, no email/username como única clave.
- Guardar roles y estado de acceso solo en fuente controlada por servidor.
- Para cada acción, verificar sesión vigente, rol actual, MFA/nivel de autenticación y permiso específico.
- Validar que el administrador no pueda asignar privilegios a sí mismo ni crear otros administradores por una operación de invitación.
- Aplicar idempotencia por solicitud administrativa.
- Registrar actor y resultado en `beta_invitation_events`.
- Evitar que la auditoría contenga tokens, secretos, initData, credenciales o datos personales innecesarios.
- Requerir confirmación adicional para revocaciones, y no liberar cupo hasta que todas las sesiones queden invalidadas dentro de la misma transacción.
- Aplicar rate limit y respuestas genéricas que no revelen si una identidad ajena está invitada.

## 6. Decisiones que no se toman en este documento

No se elige:
- quién será el administrador;
- qué cuenta o correo se utilizará;
- si habrá uno o más administradores;
- proveedor o método MFA concreto;
- dominio o ubicación de la interfaz administrativa;
- política de recuperación de cuenta.

No se deben pedir ni pegar por chat correos privados, códigos MFA, contraseñas, tokens, IDs personales de Telegram ni secretos.

## 7. Puertas antes de implementación

1. Confirmar la opción de autenticación administrativa y sus requisitos.
2. Diseñar el flujo de alta/revocación del principal administrador sin crear identidades reales.
3. Cerrar contrato de endpoints/RPC y auditoría.
4. Preparar entorno PostgreSQL local desechable y pruebas de permisos, MFA, revocación, concurrencia y rollback.
5. Solo tras autorización específica, implementar en rama aislada y validar localmente.
6. Mantener la rama preview y Supabase remoto intactos hasta una autorización posterior independiente.

## 8. Estado operativo

**No se implementó código ni SQL. No se crearon cuentas ni administradores. No se configuró Supabase Auth, MFA, dominios ni endpoints. No se consultó Supabase remoto, no se ejecutaron pruebas ni migraciones, no se modificó la rama preview, no se abrió la beta ni se invitó a familiares.**
