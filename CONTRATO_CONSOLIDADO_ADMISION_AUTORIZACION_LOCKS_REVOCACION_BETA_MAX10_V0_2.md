# Contrato consolidado de admisión, autorización, bloqueos y revocación — beta privada máximo 10
**Versión:** 0.2 — consolidación documental  
**Fecha:** 24 de diciembre de 2026  
**Rama de código auditada (solo lectura):** `fix/telegram-resource-feedback-visual-v2`  
**Commit de referencia:** `42a03ef8e2af8bf67fdafe22ec04995008ff2abc`  
**Rama documental:** `docs/catalogo-recetas-ficticias-v0-1`  
**Estado:** contrato de diseño consolidado; pendiente de revisión técnica e implementación. No es código ni evidencia de pruebas.

## 1. Propósito y autoridad del documento

Este documento consolida y corrige la semántica de acceso, cupo, bootstrap, sesiones, operaciones de juego, marketplace y revocación para la beta familiar de hasta diez participantes.

Prevalece sobre cualquier frase contradictoria de borradores anteriores. En particular, reemplaza la regla antigua que permitía activar una invitación `invited` durante el primer login: **el login nunca activa una invitación**. La activación es una acción administrativa explícita, anterior al primer acceso.

Documentos relacionados:
- `ESPECIFICACION_ATOMICA_CUPO_10_INVITACIONES_BETA_V0_1.md`
- `PROPUESTA_CONTRATO_RPC_BOOTSTRAP_AUTORIZACION_REVOCACION_BETA_MAX10_V0_1.md`
- `MATRIZ_CONSOLIDADA_CORRECCIONES_Y_PRUEBAS_BETA_PRIVADA_MAX10_V0_1.md`
- `AUDITORIA_ESTATICA_GRAFO_BLOQUEOS_ORDEN_LOCKS_BETA_MAX10_V0_1.md`
- `ADDENDUM_AUDITORIA_GRAFO_LLAMADAS_EDGE_RPC_BETA_MAX10_V0_1.md`
- `REVISION_COHERENCIA_CONTRATOS_BETA_PRIVADA_MAX10_V0_1.md`

## 2. Invariantes no negociables

1. El máximo son diez plazas reservadas u ocupadas en conjunto.
2. `invited + active <= 10`, aplicado en servidor/base de datos bajo serialización transaccional.
3. Una identidad Telegram verificada puede tener una sola invitación vigente.
4. `invited` reserva una plaza, pero no permite bootstrap, login ni juego.
5. `active` reserva una plaza y es el único estado que permite bootstrap, crear sesión y jugar.
6. `revoked` no permite acceso. La plaza se libera solo cuando la revocación completa y la invalidación de todas las sesiones confirman en la misma transacción.
7. No existe auto-registro. Conocer el enlace del bot o tener initData válido no concede acceso.
8. La identidad se toma únicamente del initData de Telegram validado criptográficamente en servidor; nunca de un ID enviado por el cliente.
9. Toda comprobación de invitación/autorización falla cerrada: fila ausente, timeout, error, conflicto o estado desconocido significa denegar.
10. Ninguna mutación protegida puede confirmar después del commit de una revocación que haya ganado la serialización.
11. Ningún participante recibe recursos parciales si bootstrap falla.
12. No se exponen secretos, initData, tokens de sesión ni datos de otros familiares en respuestas, registros o herramientas administrativas.

## 3. Máquina de estados autoritativa

| Estado | Reserva plaza | Login/bootstrap | Jugar | Transiciones permitidas |
|---|---:|---:|---:|---|
| No existe | No | No | No | Crear invitación → `invited`, si hay cupo |
| `invited` | Sí | No | No | Activación administrativa → `active`; revocación/cancelación → `revoked` |
| `active` | Sí | Sí | Sí | Revocación administrativa → `revoked` |
| `revoked` | No | No | No | Nueva invitación explícita → nuevo ciclo `invited`, si hay cupo |

Reglas:
- Bootstrap no cambia estados de invitación.
- Un primer login con estado `invited` se rechaza sin crear ni modificar jugador, wallet, inventario, pedidos o sesión.
- Reactivar una cuenta revocada requiere nueva invitación explícita y posterior activación administrativa; no se reactiva con login ni con reintento.
- La activación no aumenta el contador porque la plaza ya estaba reservada al crear la invitación.
- Revocar una invitación `invited` también libera la plaza al confirmar el cambio, aunque no haya jugador ni sesiones.

## 4. Operaciones administrativas y cupo

Operaciones mínimas:
- Crear invitación (`invited`).
- Activar invitación (`active`).
- Revocar/cancelar invitación (`revoked`) e invalidar todas las sesiones asociadas.
- Crear una nueva invitación explícita para una identidad previamente revocada, si existe cupo.
- Consultar solo el cupo agregado y estados operativos necesarios.

**Cupo:** usar una fila singleton de control o mecanismo equivalente con bloqueo transaccional probado. La creación de una nueva plaza y la re-invitación toman ese bloqueo antes de contar y reservar. La revocación también lo toma antes de liberar plaza, y no la libera hasta completar la invalidación de sesiones. No confiar en un `COUNT(*)` sin serialización.

La activación de `invited → active` no cambia el total de plazas y bloquea la fila de invitación; no necesita modificar el contador global si el modelo de cupo se basa en invitaciones reservadas.

**Administración no resuelta:** no se ha elegido operador, mecanismo de autenticación administrativa, almacenamiento de credenciales, interfaz ni procedimiento de recuperación. CORS, URL oculta, sesión normal de jugador o secreto incluido en la Mini App no son controles administrativos suficientes. No crear endpoint ni panel hasta aprobar ese diseño.

## 5. Contrato de bootstrap

El bootstrap debe ser una única frontera transaccional en servidor/base de datos, por RPC privilegiada invocada solo después de validar Telegram initData.

Entrada conceptual:
- identidad Telegram obtenida del initData validado;
- username/display name opcionales normalizados;
- hash del token opaco de sesión y vencimiento;
- nunca el token en claro persistido.

Orden funcional:
1. Validar que la identidad procede del verificador Telegram.
2. Localizar y bloquear la invitación de esa identidad.
3. Exigir estado `active`; si no existe o está `invited`/`revoked`, abortar sin efectos laterales.
4. Bloquear o crear el jugador asociado y comprobar que la relación identidad-invitación-jugador es única y coherente.
5. Inicializar wallet, inventario y pedidos de forma idempotente dentro de la misma transacción.
6. Crear sesión opaca y aplicar el límite existente de sesiones activas.
7. Confirmar todas las mutaciones juntas.
8. Entregar token al cliente solo después de commit.

Bootstrap repetido de identidad `active` debe ser idempotente: un jugador lógico, una sola concesión inicial, recursos no duplicados y sesiones dentro del cap. No debe tomar el lock global de cupo, porque una invitación `active` ya reservó su plaza y el bootstrap no cambia el número de plazas.

Cualquier error produce rollback completo. No se permite que el handler siga realizando upsert, inicializaciones y creación de sesión mediante llamadas separadas.

## 6. Contrato de autorización de operaciones protegidas

Cada mutación debe comprobar autorización dentro de la misma transacción que modifica el estado. El resolver HTTP es una defensa temprana, no una barrera transaccional.

Toda mutación de un jugador:
1. Bloquea la fila de invitación asociada.
2. Comprueba asociación exacta invitación ↔ Telegram ID ↔ jugador.
3. Bloquea fila de jugador.
4. Comprueba invitación `active` y jugador `active`.
5. Ejecuta la mutación sin liberar locks hasta commit.

Aplicar a:
- compra de harina;
- encolar producción y reservar ingredientes;
- refresh que completa producción o repone pedidos, aunque venga de HTTP GET;
- entrega de pedidos;
- publicación, cancelación y compra P2P;
- actualización del perfil;
- creación y renovación de sesiones;
- cualquier nueva RPC o ruta que escriba wallet, ledger, inventario, pedidos, producción, perfil o marketplace.

Las lecturas puras pueden usar el resolver compartido y deben denegar si la invitación no está activa. Las operaciones con efectos laterales deben volver a comprobarla transaccionalmente.

**Logout voluntario** puede seguir revocando el token actual. No sustituye la revocación administrativa total.

## 7. Orden canónico de locks — propuesta consolidada para revisión

El siguiente orden es la propuesta de trabajo que deberá implementarse uniformemente y someterse a pruebas PostgreSQL concurrentes. No se considera aprobado para producción ni se debe aplicar parcialmente.

### 7.1 Orden general

1. **Control global de cupo**, solo en operaciones que cambian el número de plazas: crear invitación, nueva invitación/re-invitación y revocar/liberar plaza.
2. **Filas de invitación**, ordenadas por ID estable ascendente cuando intervengan varias.
3. **Advisory locks de sesión por jugador**, ordenados por UUID ascendente, solo en operaciones que crean/revocan el conjunto de sesiones. Bootstrap/creación de sesión y revocación total deben respetar este orden.
4. **Filas de jugador**, ordenadas por UUID ascendente cuando intervengan varias.
5. **Recursos de negocio**: publicación/pedido/trabajo según el contrato específico, sin invertir el orden entre operaciones que comparten recursos.
6. **Filas de inventario**, por `item_code` ascendente cuando se bloqueen varias.
7. **Wallets**, por `player_id` ascendente cuando se bloqueen varias.
8. **Ledger y auditoría**, después de bloquear los recursos que justifican la mutación y dentro de la misma transacción.

No tomar un lock de un nivel anterior después de adquirir uno posterior. Toda función que llame a un helper debe conocer y respetar el orden transitivo de ese helper.

### 7.2 Consecuencias sobre el código actual

- `create_player_session` hoy toma advisory lock y luego fila de jugador. El futuro flujo deberá bloquear primero invitación, después el advisory lock de sesión y luego jugador; la RPC/helper actual requiere revisión y cambio para incorporar invitación y respetar el orden completo.
- Las operaciones de juego actuales suelen bloquear jugador antes de recursos; al incorporar allowlist deberán bloquear invitación antes de jugador, manteniendo el orden posterior ya verificado.
- `marketplace_buy` debe bloquear invitaciones de comprador y vendedor en orden estable, luego ambos jugadores en UUID ascendente, y después listing, inventario y wallets según el orden común. No basta con añadir lock de vendedor después del listing.
- `marketplace_cancel` debe respetar invitación → jugador vendedor → listing, sin inversión con compra.
- `update-player-profile` debe pasar a una operación que respete invitación → jugador, o demostrar un mecanismo equivalente sin ruta de bypass.
- Logout de un token no toma invitación ni jugador actualmente; debe revisarse su interacción con revocación total. La revocación total sí sigue el orden de invitación → advisory sesión → jugador → sesiones.
- Las inicializaciones de wallet/inventario no deben permanecer como RPC separadas desde Edge; se integran en bootstrap transaccional.

### 7.3 Condiciones de validación del orden

Antes de implementar:
- completar el grafo transitivo de locks de cada RPC, helper, trigger, constraint e índice único;
- revisar llamadas anidadas y orden real de bloqueos, no solo el orden textual aparente;
- verificar que ninguna función toma jugador antes de invitación después de incorporar el contrato;
- probar operaciones P2P inversas y revocación concurrente;
- documentar tratamiento de `40P01` (deadlock) y `40001` (serialization failure), con reintento solo para operaciones idempotentes;
- asegurar que rollback revierte inventario, wallet, listing, pedido, sesión y ledger.

## 8. Revocación total

La revocación administrativa es una operación distinta de logout y debe ser atómica:
1. tomar lock global de cupo;
2. bloquear invitación;
3. si hay jugador, tomar advisory lock de sesiones y después bloquear jugador, siguiendo el orden de 7;
4. bloquear todas las sesiones del jugador en orden estable;
5. marcar invitación `revoked`;
6. marcar todas las sesiones como revocadas;
7. registrar evento mínimo de auditoría sin secretos;
8. commit conjunto.

Si falla la actualización de invitación, invalidación de sesiones o auditoría obligatoria, rollback completo y la plaza no se libera. Tras commit, toda ruta debe denegar tokens anteriores. No se permite una sesión nueva concurrente que sobreviva al commit de revocación.

## 9. Marketplace P2P

Para una compra:
1. leer preliminarmente listing solo para identificar IDs; no usar esa lectura como autorización;
2. bloquear ambas invitaciones en orden estable;
3. bloquear ambos jugadores en orden UUID;
4. revalidar estados, asociaciones y listing;
5. bloquear listing;
6. bloquear wallets en orden UUID;
7. bloquear/actualizar inventario en orden de artículo;
8. insertar compra y ledger;
9. commit.

Si comprador y vendedor son la misma identidad, bloquear una sola vez. Si cualquiera está revocado/bloqueado o falla la autorización, no mutar ningún lado. Compra y cancelación deben compartir el mismo orden relativo para jugador vendedor y listing. La política de comisión y reglas económicas existentes no cambian en este contrato.

## 10. Matriz de aceptación P0

| Caso | Resultado obligatorio |
|---|---|
| Identidad sin invitación | Sin jugador, wallet, inventario, pedidos ni sesión |
| Estado `invited` intenta login | Denegación sin mutación |
| Estado `active` con initData inválido/caducado | Denegación sin mutación |
| Estado `revoked` con token antiguo | Denegación en todas las rutas |
| Crear plazas concurrentes 10 y 11 | Solo diez reservas; la undécima falla |
| Reintento de creación de misma invitación | No crea plaza duplicada |
| Activar invitación | Solo acción administrativa; no cambia cupo |
| Bootstrap concurrente mismo jugador | Una identidad/jugador y recursos idempotentes |
| Bootstrap contra revocación | Una transacción gana; no quedan efectos parciales ni sesión sobreviviente |
| Mutación contra revocación | Si revocación confirma primero, la mutación no puede confirmar después |
| Compra marketplace contra revocación vendedor | No hay crédito posterior al commit de revocación |
| Compra A→B y B→A concurrentes | Sin deadlock persistente, doble gasto ni descuadre |
| Compra contra cancelación del listing | Solo una gana; inventario, wallets y ledger concilian |
| Revocación con varias sesiones | Todas inválidas al commit; plaza liberada solo entonces |
| Fallo a mitad de bootstrap/revocación | Rollback completo |
| Error al leer invitación/cupo | Denegación por defecto |
| Ruta nueva sin autorización transaccional | Rechazada en revisión |

## 11. Plan de pruebas exigido

Ejecutar únicamente en PostgreSQL local desechable y aislado, con múltiples conexiones:
- pruebas de máquina de estados y unicidad;
- límite de diez con concurrencia real;
- bootstrap duplicado y fallo inducido en cada etapa;
- sesión nueva contra revocación total;
- cada mutación protegida contra revocación;
- compras P2P cruzadas, compra/cancelación y vendedor revocado;
- operaciones multítem de inventario en distinto orden;
- logout individual contra revocación total;
- errores de autorización y dependencias que deben fallar cerradas;
- deadlocks, serialization failures, idempotencia, rollback y conciliación completa.

Las pruebas deben comprobar ausencia de recursos para identidades no autorizadas y conciliación de balances, inventario, listing, pedidos, sesiones y ledger. Tests unitarios con mocks no sustituyen estas pruebas.

## 12. Puertas y decisiones todavía abiertas

Bloqueos P0 aún no resueltos:
1. Autenticación y autorización administrativa, actor responsable y mecanismo seguro.
2. Diseño físico de tabla de invitaciones, unicidad, control singleton de cupo, RLS y permisos efectivos.
3. Revisión completa del grafo transitivo de locks y validación del orden propuesto contra todas las RPC/helpers/triggers.
4. Implementación del bootstrap transaccional y autorización en cada mutación.
5. Revocación total atómica y resolver que consulte estado de invitación.
6. Corrección de marketplace para bloquear comprador y vendedor.
7. Pruebas locales concurrentes y de rollback.
8. Confirmación de entorno aislado y separación de cualquier proyecto/servicio remoto.

No está autorizado ni iniciado ningún cambio de código, migración, prueba en remoto, despliegue, configuración de BotFather o invitación de familiares. La beta sigue cerrada.

## 13. Regla operativa

Este contrato es una base coherente para la siguiente revisión técnica, no una aprobación de implementación. No se deben aplicar fragmentos aislados. La siguiente etapa segura es revisar constraints, índices, triggers y el grafo completo de cada RPC/helper frente al orden de 7; luego diseñar el esquema físico y la autenticación administrativa. Solo tras esa revisión podrá prepararse un plan de implementación local aislado para autorización explícita.


## 14. Addendum autoritativo — constraints, índices y triggers (24-12-2026)

Se completó una revisión estática complementaria, registrada en `AUDITORIA_ESTATICA_CONSTRAINTS_INDICES_TRIGGERS_BETA_MAX10_V0_1.md`.

Efectos transitivos que deben formar parte del grafo de locks:
- Al insertar `production_jobs`, el trigger `production_jobs_capture_legacy_flour` inserta `production_job_inputs` dentro de la misma transacción.
- Al cambiar un pedido de `open` a `fulfilled`, el trigger `customer_order_awards_xp` inserta `player_xp_events` y puede insertar/actualizar `player_progress`. El camino de fulfillment incluye, por tanto, pedido → evento XP → progreso, además de inventario, wallet y ledger.
- El trigger append-only del ledger impide UPDATE/DELETE; correcciones deben ser compensatorias y las pruebas deben comprobar rollback transaccional.

Constraints confirmadas en migraciones:
- `players.telegram_user_id` UNIQUE; `player_wallets.player_id` PK; `player_inventory(player_id,item_code)` PK.
- `production_jobs(player_id,idempotency_key)` UNIQUE y dos índices únicos parciales para cola activa/único processing.
- `economy_ledger(player_id,idempotency_key)` UNIQUE.
- `player_sessions.token_hash` UNIQUE; el máximo de cinco sesiones sigue dependiendo del advisory lock, no de una constraint única.
- `player_xp_events(player_id,source_type,source_id)` UNIQUE.
- Marketplace tiene idempotencia única para publicación, compra y clave de cancelación.

Estas constraints preservan integridad e idempotencia, pero no sustituyen allowlist, cupo máximo diez ni autorización transaccional. El esquema actual sigue teniendo `players.status DEFAULT 'active'` y no contiene tabla de invitaciones.

La revisión del orden de locks deberá incluir los efectos de triggers y mantener coherencia con la función que los dispara. No se aprueba todavía un orden final ni se ha ejecutado ninguna prueba concurrente.

**Estado:** documento de diseño consolidado actualizado; sin cambios de código/SQL ni pruebas. La beta permanece cerrada.
