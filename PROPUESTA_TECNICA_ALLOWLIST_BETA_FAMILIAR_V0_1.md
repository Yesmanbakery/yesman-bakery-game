# Propuesta técnica — allowlist familiar para beta privada

**Versión:** 0.1 — propuesta para revisión  
**Fecha:** 23 de diciembre de 2026  
**Base inspeccionada:** `fix/telegram-resource-feedback-visual-v2`, commit `42a03ef8e2af8bf67fdafe22ec04995008ff2abc`.

## Objetivo

Permitir que solo cuentas Telegram invitadas entren a la beta familiar de Bakery Dulce Linaje M&R. La comprobación debe ocurrir en servidor, después de validar criptográficamente initData y antes de crear el jugador o inicializar cualquier recurso.

## Diseño recomendado

### 1. Registro privado de invitaciones

Crear una tabla administrada únicamente por `service_role`, sin acceso de lectura/escritura para `anon` ni `authenticated`. Campos conceptuales:

- `telegram_user_id`: identificador Telegram como texto, único.
- `status`: `invited`, `active` o `revoked`.
- `created_at`, `updated_at`, `revoked_at`.
- `created_by`: referencia administrativa opcional, sin datos personales innecesarios.
- `note`: opcional y no sensible; evitar nombres completos, teléfonos o información familiar.

La tabla no debe guardar tokens de Telegram, secretos del bot ni initData.

### 2. Secuencia de inicio de sesión propuesta

1. Validar initData y obtener el identificador Telegram verificado.
2. Aplicar rate limit de inicio de sesión.
3. Consultar invitación por `telegram_user_id`.
4. Si no existe o está revocada, responder con error genérico y terminar. No crear jugador.
5. Solo con invitación activa, crear o recuperar el jugador.
6. Comprobar que el jugador no esté bloqueado.
7. Inicializar wallet, inventario y pedidos con las operaciones idempotentes existentes.
8. Crear sesión opaca con vencimiento.
9. Responder con el token de sesión.

No se debe usar `players.status = 'active'` como sustituto de la invitación: son controles distintos.

### 3. Revocación

Al revocar una invitación:

- Cambiar su estado a `revoked` y registrar fecha.
- Invalidar todas las sesiones activas del jugador asociado, dentro de la misma operación transaccional o con una secuencia que falle de forma segura.
- El resolver de sesión debe seguir comprobando que el jugador está activo y, además, que la invitación continúa activa para la beta.
- Las rutas protegidas deben fallar cerradas si no pueden verificar la autorización.

Así se evita que una sesión emitida antes de revocar siga funcionando hasta cumplir sus 24 horas.

### 4. Administración de invitaciones

Para la beta inicial de hasta 10 familiares, evitar una pantalla pública de registro o auto-invitación. El límite de 10 plazas autorizadas simultáneamente debe validarse de forma atómica en servidor; consultar `PUERTAS_UNICAS_PREPARACION_BETA_PRIVADA_MAX10_V0_1.md` para los criterios consolidados. La incorporación y revocación deben realizarse mediante una operación administrativa controlada en servidor, nunca desde el cliente del juego.

No incluir identificadores Telegram en logs de aplicación, mensajes de error visibles ni documentos compartidos con participantes. Si se necesita mostrar quién está invitado, hacerlo solo en un canal administrativo privado.

### 5. Pruebas obligatorias

- Invitación activa + jugador nuevo: acceso correcto y recursos inicializados una sola vez.
- Sin invitación + jugador nuevo: rechazo antes de insertar jugador.
- Invitación revocada: rechazo antes de inicializar recursos.
- Jugador bloqueado + invitación activa: rechazo.
- Revocar con sesión abierta: token deja de servir en todas las rutas.
- Inicio concurrente y reintentos: sin duplicar wallet, inventario, pedidos o sesiones válidas.
- InitData inválido/caducado: no altera datos.
- Error de lectura de invitaciones: denegar por defecto, no permitir acceso como fallback.

## Orden de implementación sugerido

1. Diseñar migración aditiva de la tabla privada y permisos RLS/grants.
2. Añadir comprobación previa al upsert en `player-session`.
3. Añadir verificación de invitación activa al resolver de sesión.
4. Añadir operación de revocación que invalide sesiones.
5. Añadir pruebas unitarias de handlers/resolver y pruebas de integración de base de datos.
6. Validar en entorno local desechable o proyecto Supabase de desarrollo separado.
7. Solo después de pruebas, revisar configuración del entorno beta aislado y recorrido Telegram.

## Riesgos y límites

- Esta propuesta no afirma que la base de datos desplegada coincida con las migraciones del repositorio.
- La implementación requiere revisar las funciones SQL existentes y su comportamiento transaccional.
- No se debe añadir una lista de IDs en el código fuente ni en el bundle del navegador.
- No se deben usar secretos ni credenciales en el cliente.
- La tabla y sus operaciones deben ser inaccesibles para roles públicos.
- No basta con ocultar el botón o restringir CORS; la autorización debe ejecutarse en cada punto de entrada del servidor.

## Estado

**Solo propuesta documental.** No se creó migración, no se modificó código, no se ejecutaron pruebas, no se consultó Supabase remoto y no se cambió configuración de Telegram, token, UI, partida, preview ni despliegue.

La implementación debe esperar una autorización concreta después de revisar esta propuesta.

## Addendum obligatorio de estados y bootstrap — 23 de diciembre de 2026

**Esta sección prevalece sobre cualquier frase anterior incompatible.**

- `invited` reserva una plaza, pero no permite iniciar sesión, bootstrap ni crear jugador/recursos.
- La transición `invited → active` requiere una acción administrativa explícita y autenticada fuera de la Mini App.
- El handler valida initData y rate limit; luego ejecuta bootstrap transaccional únicamente si la invitación ya está `active`. El bootstrap no activa invitaciones.
- El bootstrap bloquea invitación y jugador, revalida estado/asociación y crea/recupera jugador, recursos idempotentes y sesión en la misma transacción. Entrega el token solo después del commit.
- `revoked` bloquea todo acceso; revocar invalida todas las sesiones en el mismo commit. Re-invitar exige acción administrativa explícita y cupo libre; nunca se reactiva por login.
- El cupo global se serializa al crear/re-invitar y liberar plazas. Las operaciones normales se coordinan por invitación/jugador; el orden final debe reconciliarse con advisory locks y el grafo real de RPC.

La administración y su autenticación independiente siguen sin decidirse. No implementar hasta resolver esa decisión y validar el contrato de bloqueos. No implementado ni probado.
