# AUDITORÍA ESTÁTICA DE RUTAS EDGE, RPC Y MUTACIONES — BETA PRIVADA MÁXIMO 10

**Fecha:** 2026-12-23  
**Rama inspeccionada:** `fix/telegram-resource-feedback-visual-v2`  
**Commit inspeccionado:** `42a03ef8e2af8bf67fdafe22ec04995008ff2abc`  
**Alcance:** lectura estática de `supabase/functions` y sus llamadas directas a Supabase. No se ejecutaron funciones, SQL, pruebas ni consultas remotas. No se modificó código.

## 1. Resultado ejecutivo

Se identifican ocho Edge Functions en la rama inspeccionada. Todas construyen un cliente Supabase con `SUPABASE_SERVICE_ROLE_KEY`. Siete rutas exigen una sesión opaca válida o una autenticación Telegram firmada; `logout-player` es una excepción deliberada que calcula el hash del bearer token y revoca únicamente la sesión coincidente.

No se encontró una ruta administrativa para gestionar invitaciones. Tampoco se encontró una comprobación de allowlist en el resolver compartido de sesiones. Por tanto, el inventario estático sigue sin acreditar una barrera de beta privada ni el límite técnico de diez participantes.

El punto más importante es que la autenticación HTTP previa no reemplaza la autorización transaccional dentro de cada RPC: la sesión puede validarse y después ser revocada antes de que la mutación económica termine. Este riesgo ya está relacionado con las brechas de concurrencia documentadas en la auditoría de bloqueos.

## 2. Inventario ruta → autenticación → RPC/lecturas → mutaciones

| Ruta | Acceso previo | RPC / lecturas | Escrituras visibles | Observación |
|---|---|---|---|---|
| `player-session` | Telegram `initData` validado en servidor; límite 5/600 s por usuario | `initialize_player_wallet`, `initialize_player_inventory`, `initialize_player_orders`, lectura de wallet, `create_player_session` | `upsert players`; inicializaciones; creación de sesión | No consulta invitación antes del upsert. Flujo de varias llamadas, no bootstrap atómico. |
| `get-bakery-state` | Bearer opaco + `resolvePlayerSession`; límite 60/60 s | `refresh_bakery_state`, `refresh_customer_orders`; lecturas de jugador, wallet, inventario, trabajos, pedidos, progreso y recetas | Las dos RPC de refresh pueden materializar progreso/órdenes | Resolver no consulta invitación. Refresco y lecturas no forman una única transacción. |
| `buy-flour` | Bearer opaco + resolver; límite 10/60 s | `purchase_flour` | Mutación económica dentro de RPC | La RPC debe revalidar jugador/invitación y serializar con revocación; la validación HTTP previa por sí sola no basta. |
| `enqueue-production` | Bearer opaco + resolver; límite 20/60 s | `enqueue_production` | Reserva/consumo de recursos y creación de trabajo dentro de RPC | Mismo requisito de autorización transaccional. |
| `fulfill-order` | Bearer opaco + resolver; límite 20/60 s | `fulfill_customer_order` | Entrega, saldo, inventario/progreso dentro de RPC | Mismo requisito de autorización transaccional. |
| `marketplace` | Bearer opaco + resolver; límites por acción | GET: lecturas de anuncios y vendedores. POST: `marketplace_publish`, `marketplace_cancel`, `marketplace_buy` | GET no escribe; POST muta dentro de RPC | Compra involucra dos jugadores; debe sincronizar comprador y vendedor con revocación. La brecha del bloqueo del vendedor ya está documentada. |
| `update-player-profile` | Bearer opaco + resolver; límite 5/3600 s | UPDATE directo de `players` filtrado por id y status active | Actualiza display_name y updated_at | La condición active reduce riesgo de jugador bloqueado, pero no sincroniza por sí sola con invitación/revocación bajo concurrencia. |
| `logout-player` | Bearer opaco en formato esperado; no llama al resolver | Calcula SHA-256 y busca sesión por token_hash | UPDATE directo de `player_sessions.revoked_at` si aún no está revocada | Revoca solo el token presentado. Respuesta 204 también para token desconocido/revocado; evita enumeración. No equivale a revocar todas las sesiones del jugador. |

## 3. RPC compartida adicional

Las rutas autenticadas consumen el límite mediante `consume_rate_limit`, que invoca la RPC SQL homónima con un hash del ámbito generado en servidor. El control de frecuencia es independiente de la autorización de beta y no debe tratarse como sustituto de allowlist.

Las funciones `index.ts` inspeccionadas crean el cliente Supabase con la clave de servicio, sin persistencia ni auto-refresh de sesión. La clave permanece en variables de entorno del servidor; no se observó que se entregue al cliente web en estos archivos.

## 4. Hallazgos

### H-01 — La superficie de servicio privilegiado depende de autorización explícita en cada handler/RPC
**Severidad: alta, por diseño.** Todas las rutas usan service role, que evita que RLS sea una barrera suficiente para sus consultas y escrituras. Las rutas protegidas sí realizan comprobaciones de sesión en el handler, pero las operaciones críticas deben comprobar también estado e invitación dentro de la transacción SQL que muta los datos.

### H-02 — Bootstrap de jugador sin invitación previa y no atómico
**Severidad: crítica para beta privada.** `player-session` valida Telegram y luego hace upsert del jugador. Después inicializa wallet, inventario y pedidos mediante llamadas separadas, lee wallet y finalmente crea sesión. No aparece consulta de invitación antes del upsert. Esto no garantiza el límite de diez ni evita creación parcial de recursos ante fallos intermedios.

### H-03 — Resolver compartido no consulta allowlist
**Severidad: crítica para beta privada.** `resolvePlayerSession` verifica hash, revocación, expiración y `players.status = active`, pero no comprueba que el jugador tenga invitación `active`. Todas las rutas de juego que lo usan heredan esa limitación.

### H-04 — Revocación desde logout limitada al token actual
**Severidad: alta.** `logout-player` actualiza solo la fila con el hash del token presentado. Es adecuado como cierre de una sesión individual, pero no implementa la revocación administrativa de un participante ni invalida automáticamente sus otras sesiones.

### H-05 — Perfil se actualiza fuera de una RPC transaccional común
**Severidad: media/alta.** `update-player-profile` hace UPDATE directo con filtros por jugador y estado active después de resolver sesión. No se observa un bloqueo compartido con la revocación. Debe incluirse en el contrato de serialización de operaciones protegidas o convertirse en operación SQL que aplique el mismo control.

### H-06 — Lecturas/refresh de estado pueden mutar datos
**Severidad: media/alta.** `get-bakery-state` es GET, pero llama a dos RPC de refresh antes de leer. No debe clasificarse como endpoint puramente de lectura. Ambas operaciones deben exigir autorización vigente y coordinarse con revocación dentro de la transacción que realiza la materialización.

### H-07 — No se observa endpoint administrativo de invitaciones
**Severidad: crítica para operación de beta.** El inventario de Edge Functions muestra ocho rutas de juego/sesión y ninguna ruta dedicada a invitar, activar, revocar o consultar el cupo. No se identificó un mecanismo administrativo autenticado reutilizable en los handlers inspeccionados.

## 5. Matriz de autorización requerida

| Operación | Debe comprobar invitación dentro de transacción | Debe sincronizar con revocación |
|---|---:|---:|
| Bootstrap / alta de jugador | Sí, antes de crear jugador o recursos | Sí |
| Resolver sesión | Sí, en cada solicitud protegida | Sí, con regla consistente |
| Refrescar estado / pedidos | Sí | Sí |
| Comprar harina / encolar / entregar | Sí | Sí |
| Marketplace publicar / cancelar | Sí | Sí |
| Marketplace comprar | Sí para comprador y vendedor | Sí, ambos jugadores con orden canónico |
| Cambiar perfil | Sí | Sí |
| Logout de una sesión | No crea acceso; solo revoca token | Debe ser idempotente |
| Revocación administrativa | Debe comprobar autorización administrativa | Debe invalidar todas las sesiones y serializar con operaciones en curso |

## 6. Puertas antes de beta

1. Implementar un bootstrap transaccional que valide invitación y cupo antes de crear cualquier jugador/recurso/sesión.
2. Hacer que el resolver de sesión consulte el estado de invitación y deniegue por defecto ante error o ausencia.
3. Establecer una operación de revocación administrativa que cambie el estado e invalide todas las sesiones de forma atómica.
4. Hacer que todas las mutaciones y los refresh con efectos participen en el mismo contrato de bloqueo/autorización.
5. Resolver la carrera P2P entre revocación y compra bloqueando a ambos participantes en orden UUID y revalidando dentro de la transacción.
6. Diseñar y autenticar una superficie administrativa mínima; no usar CORS, URL secreta ni service role expuesto como autenticación.
7. Añadir pruebas de integración y concurrencia en entorno local desechable para cada fila de la matriz; no basta con pruebas unitarias simuladas.
8. Verificar que el límite global se aplica de forma atómica: invitadas + activas nunca puede superar diez.

## 7. Límites de esta auditoría

- Lectura estática de la rama y archivos indicados.
- No se consultó Supabase remoto ni se inspeccionaron ACL efectivas del proyecto desplegado.
- No se ejecutaron SQL, Edge Functions, tests, builds ni pruebas concurrentes.
- No se inspeccionaron secretos ni valores de variables de entorno.
- La ausencia de una ruta administrativa se refiere al inventario de `supabase/functions` de este commit; no descarta controles externos no versionados.
- No se afirma que el deployment actual corresponda a este commit.

**Conclusión:** la superficie HTTP está inventariada, pero la beta familiar de máximo diez personas continúa bloqueada. No invitar participantes ni abrir el acceso familiar hasta completar las puertas anteriores y verificarlas con pruebas en un entorno aislado.
