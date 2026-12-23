# Propuesta de pruebas locales de conciliación económica — V0.1

**Fecha:** 23 de diciembre de 2026  
**Estado:** propuesta técnica documental; no ejecutada.  
**Commit de referencia inspeccionado:** `42a03ef8e2af8bf67fdafe22ec04995008ff2abc`.  
**Rama de trabajo documental:** `docs/catalogo-recetas-ficticias-v0-1`.

## 1. Objetivo y límites

Convertir F-01 a F-06 de `FIXTURES_SINTETICOS_CONCILIACION_ECONOMIA_V0_1.md` en una suite reproducible con datos sintéticos, capaz de comprobar saldos, inventario, reservas, transferencias P2P, idempotencia y separación de XP.

Esta propuesta no aprueba precios, recompensas, recetas, grants ni reglas del modelo harina + kits. No cambia la economía activa.

**Límites obligatorios:** ejecutar únicamente en PostgreSQL/Supabase local y desechable; nunca usar credenciales, URLs, datos o proyectos remotos. No aplicar migraciones remotas, no desplegar, no modificar la rama preview, no tocar partidas reales ni PR #59. Antes de ejecutar cualquier suite debe verificarse explícitamente que el destino es local y que la base está vacía/desechable.

## 2. Hallazgos estáticos del contrato actual

| Área | Código/contrato confirmado | Consecuencia para las pruebas |
|---|---|---|
| Wallet y ledger | `apply_coin_transaction_internal` serializa la billetera, comprueba idempotencia y evita saldo negativo; ledger append-only y clave única por jugador. | Probar saldos y ledger en transacciones aisladas; no editar ledger para preparar escenarios. |
| Grant inicial | `initialize_player_wallet` y `initialize_player_inventory` son operaciones separadas e idempotentes; la dotación de harina inicial es 12.000 g. | F-01 debe verificar grant y harina gratuita por separado; no imputar compra. |
| Compra de harina | `purchase_flour` cobra 5 monedas/kg, acepta 1–10 kg y usa clave idempotente. El handler valida sesión y cantidad antes del RPC. | Parte de F-02 puede adaptarse para harina: 1 kg equivale a 5 monedas en el contrato histórico; no asumir que esto aprueba el precio futuro. |
| Producción | `enqueue_production` actualmente consulta `recipe_versions`, reserva `flour_grams`, registra coste operativo y crea trabajo. La receta histórica es `BREAD_HOUSE`; cola máxima seis, un trabajo procesando. | No usar esta función como si ya admitiera kits. Una prueba de producción actual debe usar únicamente BREAD_HOUSE histórico y ser regresión separada. |
| Reservas genéricas | Existen `recipe_ingredients` y `production_job_inputs`, con unidades `grams` o `units`; un trigger refleja la reserva histórica de harina. | La existencia de tablas genéricas no prueba que el RPC activo consuma kits. El esquema V0.2 harina + kit aún no está implementado. |
| Entrega y recompensa | `fulfill_customer_order` exige pedido abierto del jugador, lote completado del mismo jugador y salida compatible; actualiza pedido y acredita recompensa dentro del flujo transaccional. Hay claves únicas para evitar reutilizar lote/clave. | F-05 puede probarse sobre entrega histórica con pedido y lote sintéticos; una segunda llamada debe dejar un solo crédito y una sola entrega. |
| Marketplace | Solo `BREAD_HOUSE` está habilitado. Publicar reserva unidades; cancelar las devuelve. Comprar transfiere monedas entre comprador y vendedor, sin comisión configurada en el flujo revisado. | F-03/F-04 se pueden adaptar al producto histórico; validar por separado saldos de ambas personas, inventario y ledger de importe cero para reserva/devolución. |
| XP | `player_xp_events` tiene unicidad por jugador, fuente y evento; la XP de entrega se genera por trigger. | F-06 debe comprobar +10 XP (según el contrato histórico inspeccionado) sin movimiento adicional de monedas. |
| Tests actuales | Los handlers tienen pruebas `node:test` que sustituyen/mockean las RPC; `package.json` no declara script `test`. | Esas pruebas validan HTTP, autenticación, validación, límites y argumentos RPC, pero no ejecutan las funciones SQL ni prueban atomicidad real. |

## 3. Matriz fixture → viabilidad

| Fixture | Estado frente al código actual | Adaptación / cobertura necesaria |
|---|---|---|
| F-01 Grant + harina gratuita | **Compatible con adaptación.** | Crear jugador sintético; ejecutar inicializadores locales dos veces; verificar saldo 120, inventario 12.000 g y ausencia de compra de harina. Confirmar que los grants no se duplican. |
| F-02 Compra harina + kit + lote + recompensa | **No implementable completo con el contrato actual.** | La compra de harina sí existe; compra de kit, inventario de kit y consumo conjunto no. Mantener el caso como especificación futura. No simular un kit usando un SKU de producto ni alterar BREAD_HOUSE. Puede probarse únicamente el subcaso de compra de harina. |
| F-03 Marketplace P2P | **Compatible con adaptación.** | Usar dos jugadores sintéticos y un artículo BREAD_HOUSE. Comprobar débito/crédito exactos, total agregado constante y ausencia de comisión. |
| F-04 Reserva y cancelación | **Compatible con adaptación.** | Publicar parte del inventario BREAD_HOUSE, comprobar que baja el disponible y que cancelar lo devuelve. El estado reservado se representa mediante la publicación activa; no existe un campo independiente de inventario reservado. |
| F-05 Reintento idempotente | **Compatible con adaptación.** | Entregar un pedido con lote completado y repetir exactamente la misma solicitud/clave. Verificar una sola fila/entrada de recompensa, un solo pedido entregado y ningún segundo consumo. Repetir con clave distinta debe dar conflicto, no pagar de nuevo. |
| F-06 XP separada de monedas | **Compatible con adaptación.** | Entregar pedido sintético, verificar evento XP único y comparar el saldo/ledger antes y después: el cambio monetario corresponde solo a la recompensa de entrega. |

## 4. Capas de pruebas propuestas

### Capa A — handlers HTTP (sin base real)

- Mantener las pruebas unitarias actuales basadas en mocks RPC.
- Ejecutarlas con el runner nativo de Node (`node --test`) cuando se autorice una ejecución local.
- Añadir un script de conveniencia solo en una tarea de código autorizada; no forma parte de esta propuesta.
- No confundir respuestas simuladas de RPC con validación de SQL.

### Capa B — funciones SQL (base local desechable)

- Preparar una instancia local aislada de PostgreSQL/Supabase compatible con las migraciones del commit de referencia.
- Aplicar únicamente la cadena de migraciones local a esa instancia; no usar variables ni credenciales remotas.
- Crear jugadores, billeteras e inventarios con UUID fijos de prueba y datos sintéticos.
- Ejecutar cada fixture en transacción o esquema/base independiente; limpiar únicamente el entorno desechable.
- Verificar invariantes consultando billetera, ledger, inventario, pedidos, trabajos, marketplace y XP.
- Incluir rollback explícito ante fallos y una prueba de repetición idempotente.

### Capa C — conciliación independiente

Para cada jugador:
`saldo_esperado = saldo_inicial + SUM(ledger.amount_coins)`

Para P2P:
`delta_agregado = delta_comprador + delta_vendedor = 0`

Para inventario:
`final = inicial + entradas - consumos - unidades_en_publicaciones_activas + devoluciones`

La conciliación de recursos debe usar cantidad y unidad, no convertir XP o movimientos de importe cero en monedas. Las reservas de harina y las salidas de producción no deben contarse dos veces.

## 5. Orden de ejecución recomendado (cuando se autorice)

1. Comprobar que el entorno apunta inequívocamente a localhost y que es desechable.
2. Ejecutar migraciones en local y confirmar que el esquema queda instalado sin conexión remota.
3. Ejecutar F-01.
4. Ejecutar F-03 y F-04 con dos jugadores sintéticos.
5. Ejecutar F-05 y F-06 con un pedido y lote sintéticos.
6. Ejecutar el subcaso de compra de harina de F-02.
7. Registrar F-02 completo como **bloqueado por ausencia del contrato de kits**, no como fallo de la implementación histórica.
8. Repetir la suite desde una base limpia y comparar resultados.

No ejecutar esta secuencia hasta que exista autorización concreta para pruebas locales y se haya comprobado la disponibilidad de un entorno desechable. Esta propuesta no afirma que las herramientas locales estén instaladas.

## 6. Criterios de aceptación

- Los saldos observados coinciden exactamente con ledger y saldo inicial.
- No hay saldos negativos ni duplicación por reintentos.
- La billetera y el ledger se actualizan atómicamente.
- Grants de harina gratuita no aparecen como compras.
- Marketplace P2P conserva el total agregado de monedas.
- Publicación y cancelación reservan/devuelven cantidades sin movimiento monetario.
- Una entrega válida descuenta una sola salida y acredita una sola recompensa.
- XP queda separada del ledger monetario y no se duplica.
- F-02 completo queda bloqueado hasta diseñar e implementar explícitamente el contrato harina + kit, sin reutilizar BREAD_HOUSE.

## 7. Lo que esta propuesta no hace

No ejecuta pruebas, SQL ni migraciones; no instala dependencias; no crea datos; no modifica código, UI, backend, esquema, rama preview o partida; no consulta Supabase remoto; no despliega ni fusiona cambios; no modifica PAN ni PR #59. La revisión se limita al commit de referencia indicado y a los archivos señalados en el análisis.

**Siguiente puerta:** revisar esta propuesta y, si procede, autorizar una ejecución exclusivamente local con entorno desechable. La ampliación a kits requiere un contrato futuro separado y no debe mezclarse con la regresión histórica.
