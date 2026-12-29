# Especificación de acceso por invitación y apertura pública — V0.1

**Proyecto:** Bakery Dulce Linaje M&R  
**Estado:** propuesta técnica para revisión; no implementada.  
**Base:** rama `fix/telegram-resource-feedback-visual-v2`.  
**Objetivo:** permitir una beta privada de hasta 10 participantes y, más adelante, abrir el registro público sin crear un segundo sistema de cuentas.

## 1. Decisión de producto

El juego utilizará un único flujo de identidad y cuentas de Telegram, con dos modos de admisión controlados exclusivamente en el servidor:

- `PRIVATE_BETA`: solo se admite una cuenta que reclame una invitación válida.
- `PUBLIC`: se admite el registro de nuevos usuarios que presenten datos de Telegram válidos.

El modo inicial será `PRIVATE_BETA`. Cambiar a `PUBLIC` requerirá una decisión y autorización explícitas; no se activará por fecha, número de usuarios ni por una variable del navegador.

## 2. Invitaciones de beta

Cada invitación deberá tener:

- Un token aleatorio criptográficamente seguro, con entropía suficiente (objetivo: al menos 256 bits).
- Un único uso.
- Fecha de creación, expiración y, si aplica, revocación.
- Estado controlado en servidor: pendiente, reclamada, expirada o revocada.
- Vinculación permanente al identificador numérico de Telegram que la reclame primero.
- Registro de la cuenta/jugador que la reclamó y fecha de reclamación.

El token en claro solo se mostrará al administrador al generarlo. En la base de datos se guardará únicamente su hash; no se registrará el token en logs ni analíticas.

### Límite inicial

- Capacidad de beta configurada inicialmente en 10 cuentas invitadas.
- La capacidad debe comprobarse de forma atómica en el servidor/base de datos para evitar que dos reclamaciones simultáneas superen el límite.
- No basta con ocultar un botón o limitar el frontend.
- Las invitaciones no utilizadas podrán revocarse. Una invitación ya reclamada no se reasignará silenciosamente a otra cuenta.

### Límite importante de los enlaces

Una invitación individual es un secreto de tipo portador: quien tenga el enlace antes de que se reclame podría intentar utilizarlo primero. El sistema puede garantizar un solo uso y vincularlo a la primera cuenta de Telegram que lo reclame, pero **no puede demostrar que esa cuenta pertenece al familiar destinatario solo por haber recibido el enlace**.

Para evitar que un enlace reenviado sea reclamado por otra persona antes que el destinatario, se necesitaría una comprobación adicional, por ejemplo un código de verificación enviado por un canal separado o una lista previa de identificadores numéricos de Telegram. Esta decisión debe resolverse antes de habilitar invitaciones reales. No se deben pedir contraseñas, códigos de inicio de sesión ni tokens de Telegram.

## 3. Flujo de inicio de sesión propuesto

1. El cliente envía el `initData` original de Telegram y, en modo beta, el token de invitación.
2. La Edge Function valida `initData` en el servidor usando el bot token, como ya hace el flujo actual.
3. La función consulta el modo de admisión en una configuración protegida del servidor.
4. En `PRIVATE_BETA`, rechaza la solicitud si no hay invitación válida.
5. La reclamación se ejecuta mediante una operación atómica en la base de datos: verifica token, expiración, estado y cupo; crea o vincula el jugador; marca la invitación como reclamada por ese Telegram user ID.
6. Repetir la misma solicitud desde la misma cuenta debe producir un resultado idempotente y seguro. Otra cuenta no podrá reutilizar esa invitación.
7. Solo después de una admisión válida se inicializan wallet, inventario, pedidos y sesión.
8. En `PUBLIC`, se mantiene la validación de Telegram y el control antiabuso, pero no se exige invitación para nuevos registros.

No se debe hacer un `upsert` que cree jugadores antes de comprobar el derecho de admisión.

## 4. Apertura pública posterior

Cuando el propietario autorice el lanzamiento:

- Cambiar el modo en configuración del servidor de `PRIVATE_BETA` a `PUBLIC`.
- Mantener la validación de autenticidad de Telegram.
- Mantener límites de frecuencia, validación de origen, controles de abuso y monitoreo.
- Permitir que el enlace público de la Mini App se comparta en YouTube y otros canales.
- Conservar las cuentas, identificadores y progresos de quienes participaron en la beta.
- No reiniciar saldos, inventarios ni progreso por el mero cambio de modo.

El enlace público será la URL estable de la Mini App, no un enlace temporal de bypass de Vercel.

## 5. Controles de seguridad requeridos

- Modo de admisión almacenado en configuración del servidor; nunca confiar en un valor enviado por el cliente.
- Token de invitación no predecible, almacenado como hash y nunca incluido en logs.
- Reclamación atómica con restricción de unicidad/operación transaccional.
- Idempotencia para reintentos y fallos de red.
- Rate limiting por identidad y controles adicionales contra abuso, sin depender exclusivamente de IP compartida.
- RLS y permisos mínimos para tablas de invitaciones; solo funciones administrativas del servidor podrán crear o revocar invitaciones.
- No exponer claves de servicio, bot token ni funciones administrativas al frontend.
- Respuestas de error que no revelen si un token específico existe o pertenece a otra cuenta.
- Auditoría de creación, reclamación y revocación sin almacenar secretos.
- Pruebas de concurrencia, rollback y recuperación.

## 6. Pruebas de aceptación obligatorias

### Beta privada

1. Sin invitación: el registro se rechaza y no se crea un perfil.
2. Invitación válida: una cuenta de Telegram puede reclamarla.
3. Repetición por la misma cuenta: resultado idempotente; no crea jugadores duplicados ni consume otro cupo.
4. Reutilización desde otra cuenta: se rechaza.
5. Token inválido, expirado o revocado: se rechaza.
6. Dos cuentas reclamando simultáneamente el mismo token: como máximo una gana.
7. Reclamaciones simultáneas en el último cupo: no se supera la capacidad.
8. Una cuenta beta admitida puede volver a iniciar sesión sin reclamar una invitación nueva.
9. Fallo al inicializar wallet/inventario/pedidos: no deja una admisión parcialmente consumida sin una regla de recuperación definida.
10. El sistema no registra datos de jugador para una solicitud no admitida.

### Modo público

1. Con modo `PUBLIC`, una cuenta nueva con `initData` válida puede registrarse sin invitación.
2. Datos de Telegram inválidos siguen siendo rechazados.
3. Los controles antiabuso y rate limiting continúan activos.
4. Las cuentas beta existentes conservan su identidad y progreso.
5. Un cambio de modo no puede realizarlo el cliente ni una persona sin autorización administrativa.

## 7. Secuencia de implementación propuesta

1. Revisar y aprobar esta especificación, especialmente el riesgo de reenvío previo de una invitación.
2. Diseñar migración, políticas RLS, funciones transaccionales y pruebas locales.
3. Revisar cambios de backend y frontend en una rama/PR independiente.
4. Ejecutar CI, pruebas de concurrencia y pruebas de regresión.
5. Revisar recuperación de Supabase y configuración segura del entorno de pruebas.
6. Solo con aprobación expresa, aplicar migraciones y desplegar funciones al proyecto de pruebas.
7. Probar invitaciones con cuentas sintéticas antes de emitir enlaces a familiares.
8. Habilitar la beta familiar únicamente después de superar los bloqueos de seguridad y configuración de Telegram/Vercel.
9. Mantener el modo público desactivado hasta una autorización futura independiente.

## 8. Fuera de alcance y prohibiciones

Esta especificación no autoriza:

- Fusionar PR, desplegar a producción ni abrir el bot al público.
- Aplicar migraciones remotas o desplegar Edge Functions.
- Configurar BotFather, dominios o protecciones de Vercel.
- Crear invitaciones reales o recopilar identificadores personales.
- Conectar wallets, PAN, pagos o funciones on-chain.
- Modificar la economía, el progreso o los elementos visuales del juego.

**Estado actual confirmado al redactar:** el handler `player-session` valida los datos de Telegram, pero actualmente hace `upsert` del jugador antes de comprobar una lista de invitaciones; no se encontró una implementación de invitaciones ni de modos `PRIVATE_BETA/PUBLIC`. Esta especificación es documental y no cambia ese comportamiento.
