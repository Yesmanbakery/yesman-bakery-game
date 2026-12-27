# Mapa de archivos y dependencias para implementación P0 — beta máximo 10

**Proyecto:** Bakery Dulce Linaje M&R  
**Fecha:** 27 de diciembre de 2026  
**Rama documental:** `docs/catalogo-recetas-ficticias-v0-1`  
**Rama de código auditada:** `fix/telegram-resource-feedback-visual-v2`  
**SHA auditado:** `42a03ef8e2af8bf67fdafe22ec04995008ff2abc`  
**Estado:** mapa documental derivado del árbol Git y auditorías estáticas. No modifica ni implementa código.

## 1. Alcance y certeza

Se consultó el árbol Git recursivo del SHA indicado (164 archivos versionados; árbol completo, sin truncamiento) y se contrastó con las auditorías de rutas Edge, locks, helpers privilegiados y cobertura de pruebas.

Este mapa identifica las superficies conocidas. Antes de editar mañana se debe comprobar que el equipo tenga exactamente ese SHA y que la rama no haya avanzado. Si cambia el SHA, este mapa deja de ser una afirmación exacta hasta reconciliar diferencias.

No se inspeccionaron secretos, configuración local, estado remoto de Supabase, ni archivos fuera del repositorio.

## 2. Mapa de código por frontera

### A. Cliente y llamadas API

| Archivo | Responsabilidad observada | Trabajo P0 previsto |
|---|---|---|
| `src/TelegramGame.tsx` | Arranque del juego, carga de sesión/estado y mensajes de error visibles | Revisar manejo de invitación pendiente, revocada y errores administrativos; cambios solo después de cerrar contrato de respuestas. |
| `src/lib/api.ts` | Cliente HTTP de Edge Functions, token opaco en memoria, claves idempotentes | Adaptar códigos/contratos de bootstrap y sesión; no guardar credenciales en almacenamiento persistente. |
| `src/lib/telegram.ts` | Lectura de Telegram initData | Mantener initData como entrada no confiable hasta validación server-side; no tomar Telegram ID del cliente como autoridad. |
| `src/telegram-game.css` | Estilos del juego | Sin cambio previsto por P0 salvo necesidad de UX aprobada. |
| `src/MarketplacePanel.tsx` y navegación en `src/TelegramGame.tsx` | UI P2P | Marketplace aplazado fuera de beta; no borrar ni modificar en este trabajo sin autorización separada. |

### B. Edge Functions y sesión

| Archivo | Estado observado en SHA auditado | Trabajo P0 |
|---|---|---|
| `supabase/functions/player-session/handler.js` | Valida initData; hace upsert de jugador; llama wallet, inventario, pedidos y sesión en RPC separadas | Sustituir flujo fragmentado por una sola RPC de bootstrap autorizada. |
| `supabase/functions/player-session/index.ts` | Construye cliente service_role y conecta verificador Telegram | Mantener secretos solo server-side; adaptar únicamente al contrato final de bootstrap. |
| `supabase/functions/_shared/player-session.js` | Hash de token opaco y resolver de sesión que comprueba sesión y estado de jugador | Reconciliar con puerta de invitación; la autorización crítica debe ser transaccional en RPC, no solo resolver HTTP. |
| `supabase/functions/_shared/player-session.test.js` | Tests unitarios de token/resolver | Adaptar mocks/expectativas después de definir nuevo contrato; no confundir unit tests con PostgreSQL real. |
| `supabase/functions/logout-player/handler.js` | Revoca únicamente el token presentado | Mantener logout individual separado de revocación administrativa total. |
| `supabase/functions/logout-player/index.ts` | Entrada Deno para logout | Revisar solo si cambia el contrato de logout. |

### C. Mutaciones del ciclo principal

| Archivo | Operación | Trabajo P0 requerido |
|---|---|---|
| `supabase/functions/get-bakery-state/handler.js` | GET que ejecuta refresh de producción y pedidos antes de leer | Tratarlo como ruta con efectos laterales; cada refresh debe validar invitación dentro de su transacción. |
| `supabase/functions/buy-flour/handler.js` | Compra de harina al sistema | RPC SQL debe validar invitación y jugador bajo locks en su propia transacción. |
| `supabase/functions/enqueue-production/handler.js` | Encolar producción | Evitar que el refresh interno mutador ocurra antes de validar invitación; mantener idempotencia. |
| `supabase/functions/fulfill-order/handler.js` | Entrega de pedidos y recompensa | Validar invitación/jugador dentro de la transacción; incluir triggers XP y ledger. |
| `supabase/functions/update-player-profile/handler.js` | Actualización REST directa de `players` | Sustituir por RPC transaccional con invitación → jugador. |
| `supabase/functions/marketplace/handler.js` | P2P entre jugadores | Fuera del alcance beta; debe permanecer aplazado/denegado por decisión independiente. |

Las entradas `index.ts` correspondientes a estas rutas son:
- `supabase/functions/get-bakery-state/index.ts`
- `supabase/functions/buy-flour/index.ts`
- `supabase/functions/enqueue-production/index.ts`
- `supabase/functions/fulfill-order/index.ts`
- `supabase/functions/update-player-profile/index.ts`
- `supabase/functions/marketplace/index.ts`

Los módulos compartidos que deben revisarse por callers y fronteras:
- `supabase/functions/_shared/telegram-init-data.js`
- `supabase/functions/_shared/rate-limit.js`
- `supabase/functions/_shared/request-body.js`
- `supabase/functions/_shared/request-origin.js`
- `supabase/functions/_shared/cors.js`

No todos requieren cambios. Su inclusión indica revisión de compatibilidad, no permiso para modificar indiscriminadamente.

## 3. Migraciones SQL existentes que forman el contexto P0

| Migración | Área |
|---|---|
| `20261211000100_initial_economy_schema.sql` | Jugadores, economía y esquema base |
| `20261211000300_atomic_orders_and_ledger.sql` | Pedidos, ledger y transacciones económicas |
| `20261211000400_player_sessions.sql` | Almacenamiento de sesiones opacas |
| `20261211000500_starter_inventory.sql` | Inventario inicial |
| `20261211000600_production_pipeline.sql` | Producción |
| `20261211000700_customer_order_board.sql` | Tablero de pedidos |
| `20261211000800_flour_purchase.sql` | Compra de harina |
| `20261211000900_rate_limit_buckets.sql` | Límites de frecuencia |
| `20261211001000_active_session_cap.sql` | Máximo cinco sesiones activas por jugador |
| `20261211001100_security_data_retention.sql` | Seguridad y retención |
| `20261212001200_player_progression_xp.sql` | XP y progreso |
| `20261216000100_recipe_ingredient_reservations.sql` | Reservas de ingredientes |
| `20261216000200_generic_recipe_input_reservation.sql` | Reserva genérica de insumos |
| `20261217000100_generic_order_fulfillment_contract.sql` | Fulfillment genérico |
| `20261218000100_player_marketplace_foundation.sql` | Marketplace P2P, aplazado |
| `20261218000200_marketplace_cancel_idempotency.sql` | Idempotencia P2P, aplazado |
| `20261219000100_ton_proof_challenges.sql` | TON proof, fuera de beta |
| `20261220000100_harden_security_definer_search_path.sql` | Endurecimiento SECURITY DEFINER |

**Regla:** no editar migraciones históricas ni aplicarlas a una base remota. El diseño P0 debe convertirse en migración aditiva nueva solo después de reconstruir y revisar todas las migraciones en PostgreSQL local desechable.

## 4. Pruebas SQL existentes que deben conservarse como regresión

El árbol auditado contiene estas pruebas en `supabase/tests/database/`:

- `active_session_cap.test.sql`
- `atomic_orders_and_ledger.test.sql`
- `customer_order_board.test.sql`
- `economic_marketplace_function_privileges.test.sql`
- `economy_constraints_behavior.test.sql`
- `flour_purchase.test.sql`
- `generic_recipe_production_fulfillment.test.sql`
- `initial_economy_schema.test.sql`
- `marketplace_transactions.test.sql` (P2P aplazado; no es requisito P0 beta)
- `player_progression_xp.test.sql`
- `player_sessions.test.sql`
- `production_pipeline.test.sql`
- `rate_limit_buckets.test.sql`
- `recipe_ingredient_reservations.test.sql`
- `security_data_retention.test.sql`
- `security_definer_search_path.test.sql`
- `starter_inventory.test.sql`
- `ton_proof_challenges.test.sql` (fuera del alcance P0 beta)

También hay pruebas unitarias `node:test` junto a handlers y módulos compartidos. La presencia de un archivo de prueba no significa que se haya ejecutado o aprobado.

## 5. Brechas P0 que el mapa confirma

1. No hay tabla/ruta administrativa de invitaciones en el SHA de referencia auditado.
2. `player-session` crea/vincula jugador antes de verificar una invitación y reparte la inicialización en varias llamadas.
3. Resolver de sesión no consulta allowlist.
4. Logout actual revoca una sola sesión; no existe revocación administrativa global.
5. Perfil se actualiza por REST fuera de una transacción común de autorización.
6. GET de estado dispara dos RPC con efectos laterales.
7. Helpers de wallet e inventario inicial se pueden alcanzar como RPC separadas desde bootstrap actual; deben encapsularse.
8. La prueba existente de sesión capea sesiones por jugador a cinco, pero no prueba el cupo global de diez invitaciones.
9. No existen pruebas P0 de concurrencia allowlist/revocación en el árbol auditado.
10. Auth/MFA administrativa no está implementada ni configurada.

## 6. Orden de trabajo para mañana

1. Confirmar que el computador y su uso cumplen el aislamiento requerido; no suponer que un computador personal de uso diario es laboratorio aislado.
2. Identificar sistema operativo, arquitectura, RAM y espacio disponible sin instalar nada.
3. Confirmar disponibilidad de virtualización y posibilidad de bloquear la red externa. Si no se puede demostrar el bloqueo, detenerse.
4. Obtener el repositorio por un método aprobado, comparar SHA y verificar que la rama fuente sea exactamente la esperada.
5. Revisar diff y configuración local sin abrir ni copiar secretos.
6. Crear una copia desechable solo después de aceptar las puertas del laboratorio y obtener autorización específica para esa fase.
7. Reconstruir PostgreSQL local con fixtures sintéticos, sin conexión a Supabase remoto.
8. Ejecutar primero una prueba inocua de aislamiento y registrar evidencia; no ejecutar migraciones/pruebas funcionales hasta que el bloqueo de salida esté demostrado.
9. Implementar por fases, con revisión después de cada parte; nunca cambiar preview/main directamente.
10. Registrar cada prueba en la matriz central; no convertir NOT RUN en PASS sin evidencia.

## 7. Límites y estado

- Fuente: árbol completo del SHA `42a03ef8e2af8bf67fdafe22ec04995008ff2abc`.
- Auditorías usadas: rutas Edge/RPC, locks ciclo principal sin marketplace, helpers privilegiados, inventario de callers y cobertura tests.
- No se ejecutó código ni SQL.
- No se modificaron archivos de juego, migraciones, UI, Edge Functions, Supabase remoto, Telegram, Vercel ni preview.
- No se leyeron ni solicitaron secretos.
- No se contrató VPS, no se instaló software y no se creó laboratorio.
- La beta familiar sigue CERRADA / NO-GO.

**Conclusión:** el mapa permite empezar mañana por una inspección controlada del equipo y la versión exacta del repositorio. No autoriza todavía a instalar, provisionar, ejecutar migraciones ni realizar pruebas.
