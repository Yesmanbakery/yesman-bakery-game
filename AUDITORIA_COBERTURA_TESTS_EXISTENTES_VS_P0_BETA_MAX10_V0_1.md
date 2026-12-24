# Auditoría de cobertura de tests existentes frente a P0 — beta máximo 10

**Proyecto:** Bakery Dulce Linaje M&R  
**Fecha:** 24 de diciembre de 2026  
**Rama de código inspeccionada:** `fix/telegram-resource-feedback-visual-v2`  
**Commit de referencia:** `42a03ef8e2af8bf67fdafe22ec04995008ff2abc`  
**Estado:** inspección estática de archivos de test; no se ejecutó ningún test.

## 1. Tests existentes inspeccionados

- `active_session_cap.test.sql`
- `player_sessions.test.sql`
- `initial_economy_schema.test.sql`
- `starter_inventory.test.sql`
- `flour_purchase.test.sql`
- `production_pipeline.test.sql`
- `customer_order_board.test.sql`
- `generic_recipe_production_fulfillment.test.sql`
- `atomic_orders_and_ledger.test.sql`
- `security_definer_search_path.test.sql`
- `economic_marketplace_function_privileges.test.sql`
- Unit tests de handlers player-session, get-bakery-state, buy-flour, enqueue-production, fulfill-order, update-player-profile, logout-player y shared session.

## 2. Cobertura ya presente en el repositorio

| Área | Cobertura observada en archivos | Evaluación estática |
|---|---|---|
| Seguridad base de tablas | RLS y ausencia de DML cliente en tablas económicas | Parcialmente cubierta |
| Sesiones | Tabla, constraints, expiración, hash único, máximo cinco sesiones y rechazo de jugador bloqueado | Cubierta en casos unitarios; sin concurrencia con allowlist |
| Wallet/ledger | Débitos/créditos, idempotencia, saldo negativo, ledger inmutable y rollback de errores de operación | Cubierta en comportamiento económico básico |
| Inventario inicial | Cantidad inicial, ledger, reintento idempotente y permisos DML | Cubierta en comportamiento básico |
| Compra harina | Débito, crédito inventario, ledger, reintentos, fondos insuficientes, inventario ausente y clave malformada | Cubierta en comportamiento básico |
| Producción | Enqueue, consumo de recursos, ledger, idempotencia, finalización y salida inventario | Cubierta en comportamiento básico |
| Pedidos/fulfillment | Creación inicial idempotente, entrega, reward, inventario, ledger y reintento | Cubierta en comportamiento básico |
| SECURITY DEFINER | search_path vacío para varias funciones | Cubierta parcialmente |
| Grants | Privilegios cliente/servidor de funciones económicas seleccionadas | Parcial; no equivale a permisos efectivos remotos |
| Edge handlers | Pruebas unitarias de respuestas y llamadas RPC esperadas | Cobertura de handler, no transacciones reales PostgreSQL |

## 3. Brechas respecto a la matriz P0

No se localizaron pruebas para:
1. Cupo global de diez invitaciones con dos altas concurrentes.
2. Identidad única, estados invited/active/revoked, generación de re-invitación e historial append-only.
3. Denegación de bootstrap antes del upsert y antes de crear recursos para invitación no activa.
4. Bootstrap atómico completo de jugador + wallet + inventario + pedidos + sesión.
5. Revocación administrativa total de todas las sesiones y liberación de plaza en la misma transacción.
6. Carreras de revocación con bootstrap, compra, producción, fulfillment, refresh y perfil.
7. Autorización de invitación dentro de cada RPC mutadora.
8. Perfil por RPC transaccional y logout diferenciado de revocación administrativa.
9. Autenticación administrativa real, MFA/AAL/frescura, principal vigente y actor derivado de auth.uid().
10. Idempotencia administrativa y auditoría append-only de invitaciones.
11. Pruebas de deadlock/orden de locks y rollback de triggers/side effects bajo concurrencia.
12. Verificación integral de helpers privilegiados y sus callers después de introducir la allowlist.

## 4. Precaución importante

La presencia de tests SQL no demuestra que hayan pasado. Esta auditoría solo leyó sus definiciones. Tampoco demuestra que se ejecutaran en la base de datos de un proyecto, ni que los grants declarados sean los privilegios efectivos de un entorno remoto.

Algunos tests existentes llaman helpers con rol privilegiado para validar comportamiento. Cuando se introduzca allowlist, habrá que adaptar fixtures y expectativas para que las operaciones solo funcionen dentro de transacciones autorizadas, sin debilitar el modelo de seguridad para hacer pasar los tests.

## 5. Recomendación de secuencia

1. Conservar las pruebas económicas actuales como regresión del juego.
2. Diseñar primero el esquema/contrato de invitación y bootstrap atómico.
3. Añadir tests SQL de cupo, invitaciones, generaciones, revocación y auditoría.
4. Adaptar tests económicos para incluir invitación activa y comprobar rechazo en estados invited/revoked.
5. Añadir pruebas concurrentes usando sesiones PostgreSQL separadas.
6. Ejecutar la suite completa únicamente en PostgreSQL local desechable, tras autorización específica.
7. Registrar resultados por caso como PASS/FAIL/BLOCKED/NOT RUN; no inferir PASS desde inspección.

## 6. Estado operativo

Solo lectura y documentación. No se ejecutaron tests ni SQL, no se modificó código, migraciones, UI, Edge Functions, Supabase remoto, bot, PAN, wallets, rama preview ni deployment. La beta familiar sigue cerrada.

**Conclusión:** el juego ya tiene una base apreciable de pruebas de economía, inventario, producción y pedidos. La mayor brecha no es el ciclo económico aislado, sino la nueva capa de admisión privada: cupo máximo 10, bootstrap atómico, autorización por invitación y revocación total. Esa capa necesita su propia suite P0 antes de abrir la beta.
