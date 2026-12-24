# Propuesta de contrato transaccional de bootstrap, autorización y revocación — beta privada máximo 10 — V0.1

**Fecha:** 23 de diciembre de 2026  
**Rama:** `docs/catalogo-recetas-ficticias-v0-1`  
**Estado:** diseño propuesto para revisión; no implementado.

## 1. Objetivo

Definir una frontera transaccional única para que:
- solo una identidad Telegram invitada pueda crear/activar su jugador y recibir recursos;
- el cupo de beta nunca supere diez plazas reservadas u ocupadas;
- cada operación protegida se sincronice con el estado de invitación;
- revocar a una persona invalide todas sus sesiones y cierre cualquier carrera con operaciones de juego;
- las operaciones P2P coordinen a comprador y vendedor.

Este contrato complementa:
- `ESPECIFICACION_ATOMICA_CUPO_10_INVITACIONES_BETA_V0_1.md`;
- `CONTRATO_CONCURRENCIA_REVOCACION_OPERACIONES_JUEGO_BETA_MAX10_V0_1.md`;
- `AUDITORIA_ESTATICA_BLOQUEOS_SQL_Y_CARRERAS_REVOCACION_BETA_MAX10_V0_1.md`.

## 2. Datos mínimos propuestos

Tabla lógica de invitaciones (nombre físico pendiente):
- identificador interno;
- identificador Telegram necesario para asociar la invitación, con protección de acceso y sin exponerlo a clientes;
- estado `invited | active | revoked`;
- referencia nullable al jugador;
- fecha de creación, activación y revocación;
- actor administrativo y motivo categorizado para cambios de estado.

Restricciones:
- una sola invitación por identidad Telegram;
- un jugador no puede quedar asociado a dos invitaciones;
- no almacenar initData, tokens de sesión, bot token ni secretos;
- no guardar datos familiares adicionales que no sean necesarios para acceso y soporte.

Contador de cupo: no confiar en un `COUNT(*)` sin serialización. La fuente de verdad debe ser el conjunto de invitaciones reservadas/activas y el límite de diez aplicado bajo un bloqueo global transaccional común. Una fila singleton de control de cupo o un mecanismo equivalente puede proporcionar ese punto de serialización. La forma física requiere revisar el esquema existente antes de elegir.

## 3. Semántica de estados

| Estado | Reserva plaza | Puede iniciar sesión | Puede jugar |
|---|---:|---:|---:|
| `invited` | Sí | Solo durante el bootstrap que la activa | No, hasta que la activación confirme |
| `active` | Sí | Sí | Sí |
| `revoked` | No | No | No |

- Crear invitación: reserva plaza solo si el total `invited + active` permanece por debajo de diez.
- Primer bootstrap válido: cambia `invited → active` en la misma transacción que crea/recupera jugador, recursos y sesión.
- Reintento de bootstrap `active`: idempotente; no duplica recursos ni sesiones fuera del límite vigente.
- Revocar: cambia a `revoked` e invalida todas las sesiones en una transacción.
- Reactivación: fuera de este contrato; no se permite como efecto lateral de un login ni de un reintento.
- La plaza se libera únicamente al commit de la revocación completa.

## 4. Orden canónico de bloqueos propuesto

El orden debe ser común y verificable. Propuesta:

### Operaciones que crean o liberan plazas
1. Bloqueo global de cupo.
2. Fila(s) de invitación en orden estable.
3. Fila(s) de jugador en orden UUID.
4. Filas de sesiones del jugador en orden estable.
5. Recursos específicos, siguiendo el orden por función.

### Operaciones normales de un jugador
1. Resolver la relación jugador ↔ invitación mediante lectura preliminar.
2. Bloquear fila de invitación.
3. Bloquear fila del jugador.
4. Revalidar asociación y estados bajo bloqueo.
5. Bloquear recursos específicos de la operación.

### Operaciones P2P de dos jugadores
1. Leer preliminarmente la publicación para conocer comprador y vendedor; no confiar aún en esa lectura para mutar.
2. Resolver ambas invitaciones.
3. Bloquear ambas filas de invitación en orden estable (por UUID interno).
4. Bloquear ambas filas de jugador en orden UUID.
5. Revalidar ambos estados, asociaciones, identidad de la publicación y elegibilidad.
6. Bloquear publicación.
7. Bloquear ambas billeteras en orden UUID.
8. Bloquear/actualizar inventario y ledger en el orden definido por la función.

La compra P2P debe bloquear al vendedor y al comprador; no basta con bloquear al comprador y consultar al vendedor sin bloqueo.

### Revocación
1. Bloqueo global de cupo.
2. Fila de invitación.
3. Fila del jugador asociado.
4. Todas las sesiones del jugador, en orden estable.
5. Actualización de invitación y sesiones.
6. Commit conjunto.

Las mutaciones ordinarias no toman el bloqueo global de cupo. Así se evita bloquear toda la beta en cada acción de juego. La revocación sí toma el bloqueo global porque libera una plaza.

**Advertencia sobre el esquema actual:** `create_player_session` usa un advisory lock y luego bloquea la fila del jugador. El futuro procedimiento de revocación no debe adquirir ese advisory lock después de bloquear al jugador, pues invertiría el orden y podría crear deadlock. Puede serializarse con la fila del jugador y exigir que `create_player_session` compruebe también la invitación bajo ese bloqueo. El detalle final debe validarse con el grafo de bloqueos completo.

## 5. Contratos lógicos de operaciones

Los nombres siguientes son descriptivos, no nombres aprobados de funciones SQL.

### A. `bootstrap_telegram_player`

**Entrada desde el handler de confianza:**
- identidad Telegram obtenida después de validar criptográficamente initData;
- username/display name opcionales ya normalizados;
- hash del token de sesión opaco;
- vencimiento de sesión.

**Transacción:**
1. Tomar bloqueo global de cupo.
2. Buscar y bloquear invitación por identidad Telegram.
3. Rechazar si no existe, está revocada o no puede validarse.
4. Bloquear/crear el jugador asociado y comprobar consistencia.
5. Cambiar `invited → active` cuando sea primer acceso.
6. Inicializar wallet, inventario y pedidos de forma idempotente.
7. Crear sesión y aplicar cap existente.
8. Confirmar todo junto.

**Respuesta:** devolver jugador, datos mínimos de wallet y sesión solo después del commit. Ante cualquier error, rollback completo; no dejar jugador ni recursos parciales para una identidad no autorizada.

El límite global se comprueba bajo el mismo bloqueo en la creación de invitaciones. El bootstrap de una invitación ya reservada no aumenta el total de plazas.

### B. `authorize_player_operation` (contrato interno)

No necesita ser una RPC pública independiente si cada mutación la integra directamente. Debe:
- resolver invitación asociada al jugador;
- bloquear invitación y jugador en orden canónico;
- comprobar invitación `active`, jugador `active` y asociación exacta;
- fallar cerrado si falta una fila o hay error;
- mantener los bloqueos hasta que la mutación de negocio confirme.

Una consulta del resolver HTTP es defensa temprana, no sustituto de esta autorización dentro de la transacción.

### C. `revoke_beta_invitation`

**Entrada administrativa:** invitación objetivo, actor autenticado, motivo categorizado e identificador idempotente de la operación.

**Transacción:**
1. Tomar bloqueo global de cupo.
2. Bloquear invitación.
3. Bloquear jugador asociado.
4. Bloquear todas las sesiones.
5. Marcar invitación `revoked`.
6. Invalidar todas las sesiones, no solo una.
7. Registrar auditoría mínima sin secretos.
8. Confirmar junto.

Si falla cualquier paso, rollback total y la plaza no se libera. Reintentos de la misma operación devuelven el estado ya confirmado sin reactivar nada.

La autenticación administrativa y quién podrá invocar esta operación siguen sin decidirse. No debe exponerse a la Mini App ni a un endpoint protegido solo por CORS.

### D. Mutaciones de juego

Cada función SQL que escriba wallet, ledger, inventario, producción, pedidos, perfil o marketplace debe aplicar autorización transaccional en la misma transacción. No aceptar un `player_id` como prueba de autorización.

Para P2P, autorizar ambos jugadores bajo los bloqueos coordinados. Si uno está revocado, no mutar ninguno de los dos lados.

## 6. Matriz de aceptación

| Caso | Resultado requerido |
|---|---|
| Invitación inexistente | No jugador, no wallet, no inventario, no pedidos, no sesión. |
| Invitación revocada | Denegación por defecto; ningún cambio. |
| Décima invitación reservada | Aceptar si el total final es 10. |
| Undécima invitación concurrente | Rechazar; total nunca supera 10. |
| Dos bootstraps simultáneos de la misma invitación | Un jugador lógico; recursos idempotentes; sin sesiones excedentes. |
| Bootstrap contra revocación | Gana una transacción; la otra observa estado final y no deja efectos parciales. |
| Operación de juego contra revocación | Si la operación obtuvo el bloqueo primero, confirma antes; si revocación ganó, operación rechaza. Ninguna mutación confirma después del commit de revocación. |
| Compra P2P contra revocación del vendedor | Compra espera o rechaza según el orden; nunca acredita saldo después del commit de revocación. |
| Compra P2P contra revocación del comprador | No debitar ni recibir artículo después del commit. |
| Error al invalidar sesiones | Rollback de invitación, sesiones y cupo. |
| Error/timeout al consultar invitación | Denegar sin mutación. |
| Reintento tras respuesta perdida | Idempotente; no duplicar grants, recursos, sesión lógica ni movimientos económicos. |
| Reactivación no solicitada | Imposible por bootstrap o reintento. |

## 7. Permisos y superficie administrativa

- Handlers Edge son responsables de validar initData Telegram y crear el cliente de servidor.
- Solo el rol de servidor puede ejecutar las funciones transaccionales necesarias.
- La clave privilegiada no sale del servidor.
- No otorgar ejecución a `public`, `anon` ni `authenticated`.
- Las funciones internas deben revocar ejecución directa incluso a `service_role` cuando solo deban ser invocadas por otras funciones privilegiadas.
- La operación administrativa necesita autenticación fuerte independiente; CORS no autentica.
- La beta no requiere panel administrativo en la Mini App. La interfaz/herramienta de administración queda pendiente de decisión y revisión.

## 8. Condiciones previas a implementación

1. Revisar esquema actual, constraints, triggers, índices y permisos efectivos.
2. Construir grafo de bloqueos real, incluyendo marketplace y advisory locks.
3. Acordar el método de autenticación administrativa.
4. Diseñar migración aditiva y rollback seguro.
5. Preparar PostgreSQL local desechable, sin posibilidad de apuntar a Supabase remoto.
6. Implementar solo en rama aislada después de autorización concreta.
7. Ejecutar pruebas unitarias, pgTAP y concurrencia real con múltiples conexiones.
8. No activar invitaciones ni beta familiar hasta demostrar todas las invariantes.

## 9. Estado y límites

Este documento no modifica código, SQL, migraciones, UI, base de datos, configuración de Telegram, token, wallet, partida, preview ni deployment. No ejecuta pruebas ni consulta Supabase remoto. No elige administrador ni mecanismo definitivo de autenticación administrativa.

**Estado:** propuesta de contrato transaccional para revisión. No está implementada ni validada. El cupo de diez sigue siendo un requisito documental; no abrir la beta ni invitar familiares.


## Addendum de coherencia — 23 de diciembre de 2026

**Esta sección prevalece sobre cualquier frase anterior incompatible.** La invitación `invited` reserva plaza, pero no permite bootstrap ni inicio de sesión. Solo una acción administrativa explícita puede cambiar `invited → active`. El bootstrap acepta exclusivamente una invitación `active`, nunca cambia estados administrativos y no toma el bloqueo global de cupo por el mero hecho de iniciar sesión: bloquea invitación y jugador en el orden común, revalida la asociación y crea recursos/sesión en una transacción. Si la revocación gana esos bloqueos, bootstrap rechaza; si bootstrap gana, revocación espera y luego invalida la sesión creada.

La máquina autorizada es: crear `invited`; activar administrativamente `active`; revocar a `revoked` con invalidación de todas las sesiones en el mismo commit. Re-invitar a una identidad revocada exige una acción administrativa explícita, una sola plaza vigente por identidad y cupo disponible. No existe reactivación automática.

El bloqueo global de cupo se requiere para crear/re-invitar y liberar plazas; la activación puede usarlo también por uniformidad, pero no cambia el número de plazas. El bootstrap de una invitación ya activa no necesita el lock global. El orden final de locks sigue sujeto al grafo real, advisory locks y RPC existentes; no copiar la propuesta sin revisión.

La autenticación administrativa permanece como decisión bloqueante pendiente. No se elige operador ni mecanismo en este addendum. No implementado ni probado.
