# Addendum — inventario de callers de helpers privilegiados beta máximo 10

**Proyecto:** Bakery Dulce Linaje M&R  
**Fecha:** 24 de diciembre de 2026  
**Rama de código inspeccionada:** `fix/telegram-resource-feedback-visual-v2`  
**Commit de referencia:** `42a03ef8e2af8bf67fdafe22ec04995008ff2abc`  
**Alcance:** búsqueda estática en los 86 archivos JS/TS/SQL del árbol Git de referencia, con lectura de las rutas Edge, migraciones y prueba SQL de privilegios relevantes.  
**Estado:** inventario del código versionado; no demuestra llamadas dinámicas externas ni privilegios efectivos de una base desplegada.

## 1. Mapa de callers encontrados

| Función / helper | Caller versionado encontrado | Observación |
|---|---|---|
| `initialize_player_wallet` | Edge Function `player-session/handler.js` | Se invoca tras upsert de `players`; RPC separada |
| `initialize_player_inventory` | Edge Function `player-session/handler.js` | RPC separada |
| `initialize_player_orders` | Edge Function `player-session/handler.js` | RPC separada; internamente vuelve a bloquear jugador |
| `create_player_session` | Edge Function `player-session/handler.js` | RPC separada después de inicializadores |
| `refresh_bakery_state` | Edge Function `get-bakery-state/handler.js`; también `enqueue_production` | El refresh tiene efectos laterales; producción lo invoca internamente |
| `refresh_customer_orders` | Edge Function `get-bakery-state/handler.js` | RPC separada |
| `purchase_flour` | Edge Function `buy-flour/handler.js` | Mutación de compra al sistema |
| `enqueue_production` | Edge Function `enqueue-production/handler.js` | RPC de producción; ejecuta refresh internamente |
| `fulfill_customer_order` | Edge Function `fulfill-order/handler.js` | Fulfillment, ledger y trigger XP |
| `apply_coin_transaction_internal` | Funciones SQL: inicialización de wallet, producción, compra de harina y fulfillment | No se encontró llamada directa desde handlers JS/TS |
| `apply_coin_transaction` (wrapper público para service_role) | **No se encontró caller en los archivos versionados inspeccionados** | La prueba de privilegios confirma EXECUTE para service_role, no para anon/authenticated |
| `consume_ton_proof_challenge` | **No se encontró caller versionado** | Función/tabla de challenge existe, pero no se halló ruta Edge activa de consumo |
| `marketplace_*` | Edge Function `marketplace/handler.js` | P2P aplazado de beta; no se incluye en ciclo P0 de beta |

## 2. Interpretación de permisos

La prueba SQL `economic_marketplace_function_privileges.test.sql` declara explícitamente que:
- `anon` y `authenticated` no pueden ejecutar `apply_coin_transaction`;
- `service_role` sí puede ejecutarlo;
- `initialize_player_wallet`, `fulfill_customer_order`, `enqueue_production` y `refresh_bakery_state` siguen un patrón de permiso equivalente en esa prueba;
- `apply_coin_transaction_internal` se mantiene revocado para roles cliente y service_role en la definición de migración.

Por tanto, el riesgo de `apply_coin_transaction` no debe describirse como exposición directa a clientes autenticados: el permiso declarado es exclusivo de `service_role`. El riesgo es de **superficie privilegiada del backend**: cualquier Edge Function u otro proceso con credencial service_role que lo invoque podría mutar saldo sin que el wrapper obligue a bloquear jugador o validar allowlist. En el árbol versionado inspeccionado no se encontró caller del wrapper, así que debe conservarse como función sin caller conocido y no como ruta actualmente usada.

La credencial `service_role` no debe estar disponible en navegador/Mini App ni en código cliente. Los permisos efectivos de un entorno desplegado no se han inspeccionado.

## 3. Callers transitivos de ledger

Se localizaron llamadas SQL directas a `apply_coin_transaction_internal` desde:
- `initialize_player_wallet` (grant inicial);
- `enqueue_production` (coste/recurso asociado a producción);
- `purchase_flour` (compra al sistema);
- `fulfill_customer_order` (recompensa de pedido).

La función interna protege la operación de wallet/ledger y su idempotencia, pero no sustituye la puerta de invitación ni el lock común del jugador. Cada función caller debe validar invitación y tomar el lock de jugador en la misma transacción antes de alcanzar el helper. La inicialización de wallet debe quedar encapsulada en bootstrap y no ser una RPC de inicialización independiente.

## 4. Rutas no RPC relevantes

- `player-session/handler.js`: upsert directo de jugador y llamadas separadas de inicialización y sesión.
- `update-player-profile/handler.js`: UPDATE REST directo sobre `players`; debe migrarse a RPC transaccional con autorización de invitación.
- `logout-player/handler.js`: UPDATE de la sesión presentada; no es revocación administrativa global.
- `get-bakery-state/handler.js`: invoca RPC de refresh con efectos laterales.
- `marketplace/handler.js`: hace consulta de jugadores y RPC de marketplace; P2P aplazado, mantener denegado en beta si se autoriza implementación.

## 5. Qué falta para afirmar cierre exhaustivo

1. Confirmar que no existen procesos/Edge Functions desplegados fuera del árbol Git o consumidores externos.
2. Revisar todos los archivos y llamadas dinámicas después de cualquier cambio; esta búsqueda estática es un snapshot del commit indicado.
3. Inspeccionar propietarios, EXECUTE efectivo, RLS y grants en PostgreSQL local aislado después de reconstruir todas las migraciones.
4. Confirmar que solo las Edge Functions previstas poseen service_role y que ningún secreto se filtra al cliente.
5. Resolver el wrapper `apply_coin_transaction`: dado que no tiene caller encontrado, preferir eliminar/revocar en una migración aditiva futura salvo que aparezca un uso legítimo documentado.
6. Mantener `consume_ton_proof_challenge` fuera del flujo beta hasta que exista un diseño explícito de wallet; no habilitar TON/PAN para la beta familiar.

## 6. Estado operativo

Solo lectura y documentación. No se modificó código, SQL, migraciones, UI, Edge Functions, Supabase remoto, bot, PAN, wallets, rama preview ni deployment. No se ejecutaron pruebas, no se crearon administradores/invitaciones y no hubo merge.

**Conclusión:** el inventario reduce la incertidumbre sobre los callers conocidos. Los principales bloqueos siguen siendo bootstrap atómico, puerta de invitación dentro de cada mutación, perfil transaccional, revocación total y verificación local de permisos efectivos. La beta permanece cerrada.
