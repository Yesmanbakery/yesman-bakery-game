# Plan de línea base observacional: economía harina + kits — V0.1

**Fecha:** 23 de diciembre de 2026  
**Proyecto:** YESMAN BAKERY / Telegram Mini App.  
**Rama de código inspeccionada:** `fix/telegram-resource-feedback-visual-v2`.  
**Commit de código de referencia:** `42a03ef8e2af8bf67fdafe22ec04995008ff2abc`.  
**Rama documental:** `docs/catalogo-recetas-ficticias-v0-1`.  
**Estado:** plan documental basado en lectura estática; no se consultó la base remota, no se ejecutaron consultas SQL y no se modificó el juego.

## 1. Objetivo y límites

Determinar qué métricas de la economía simplificada (harina + kits) pueden obtenerse de los registros que ya contempla el código, cuáles requieren una consulta agregada de solo lectura y cuáles no pueden medirse sin instrumentación futura.

La revisión se limita al commit de referencia indicado y a los documentos de diseño vigentes. No certifica que ese esquema esté desplegado ni que existan filas históricas suficientes. El código inspeccionado corresponde al flujo histórico de `BREAD_HOUSE`; no implementa el catálogo nuevo de diez productos ni sus kits.

No se consultó Supabase remoto, no se leyeron datos personales ni saldos reales, no se ejecutaron pruebas, migraciones ni cambios de código. No se cambió la rama de preview, la partida, el backend, PAN ni el PR #59.

## 2. Fuentes observables identificadas

| Área | Fuente persistente | Datos que puede aportar | Límite principal |
|---|---|---|---|
| Cuentas | `players` | Alta de cuenta, estado y UUID interno | Alta no equivale a actividad |
| Billetera | `player_wallets` | Saldo actual y versión | Es una fotografía; no explica por sí sola los cambios |
| Movimientos monetarios | `economy_ledger` | Tipo, cantidad, artículo, delta de cantidad, referencia, idempotencia, motivo y fecha | Solo refleja operaciones que escriben una entrada |
| Inventario | `player_inventory` | Existencia actual por artículo y unidad | No es un historial completo de movimientos |
| Producción | `production_jobs` | Receta/versión, estado, cola, creación, inicio, hora prevista y finalización; harina y coste operativo reservados | El esquema actual refleja el producto histórico; no registra kits del nuevo modelo |
| Pedidos | `customer_orders` | Producto, cantidad, recompensa, estado, creación y entrega | Los pedidos abiertos no demuestran abandono |
| Reposición de pedidos | `bakery_order_state` | Próximo vencimiento y actualización del reloj | No registra por sí sola cada consulta ni cada intento |
| Progresión | `player_progress`, `player_xp_events` | XP acumulada y eventos XP con fuente y fecha | XP no es moneda |
| Sesiones | `player_sessions` | Creación, expiración y revocación; existe `last_used_at` en el esquema | `last_used_at` no aparece actualizado por el flujo revisado; no mide tiempo en primer plano |
| Marketplace | `marketplace_listings`, `marketplace_purchases` | Publicaciones, cantidades, precios, comprador/vendedor y fechas | Transferencia P2P, no ingreso externo ni sumidero neto |
| Cliente Mini App | `src/TelegramGame.tsx`, `src/lib/api.ts` | Llamadas a sesión, estado y acciones | No se observó un registro persistente de cada apertura, pantalla o permanencia |
| Funciones servidor | `supabase/functions/*/handler.js` | Validación, límites de frecuencia y llamadas RPC | Las respuestas HTTP no constituyen un histórico analítico persistente |

## 3. Matriz de cobertura de métricas

Estados:
- **Derivable de registros existentes:** la estructura y el flujo inspeccionados dejan datos suficientes para calcularla, sujeto a verificar esquema y calidad en un entorno autorizado.
- **Parcial:** hay una parte de la señal, pero no permite una conclusión completa.
- **No disponible actualmente:** no se encontró una fuente persistente adecuada en el alcance revisado.
- **Futuro:** solo será medible después de implementar el nuevo modelo harina + kits o instrumentación aprobada.

| Métrica propuesta | Cobertura | Fuente / cálculo previsto | Precaución |
|---|---|---|---|
| Emisión y gasto de monedas por tipo y periodo | Derivable de registros existentes | `economy_ledger.created_at`, `operation_type`, `amount_coins` | Clasificar solo tipos realmente escritos por operaciones activas |
| Saldo total, mediana y percentiles actuales | Derivable mediante consulta agregada | `player_wallets.coins` | No reconstruye saldos históricos sin reconstrucción del ledger |
| Conciliación de saldo contra ledger | Derivable, pendiente de consulta autorizada | Saldo inicial/grants + movimientos del ledger frente a saldo actual | Tratar ajustes y grants por separado; definir punto de partida |
| Gasto real en harina | Derivable de registros existentes | Compras `WHEAT_FLOUR` en `economy_ledger` y cantidad delta | El inventario inicial gratuito se registra como ajuste de inventario, no como compra |
| Consumo de harina por producción | Parcial / derivable para el flujo histórico | Reservas en `production_jobs` y movimientos de ledger asociados | Verificar la correspondencia de cada operación y evitar contar reserva y consumo dos veces |
| Compra y consumo de kits | Futuro | Nuevos códigos de kit, movimientos de compra y consumo por lote | Los kits V0.2 no están implementados en el commit revisado |
| Inventario actual de harina y productos | Derivable de registros existentes | `player_inventory` | Fotografía actual; marketplace puede reservar unidades fuera del inventario disponible |
| Inventario actual de kits | Futuro | `player_inventory` una vez exista el catálogo de kits | No asumir que los kits ya existen por estar definidos documentalmente |
| Lotes iniciados, en cola, completados y cancelados | Derivable de registros existentes | `production_jobs` y sus marcas temporales | La consulta de estado también materializa finalizaciones vencidas |
| Tiempo de producción observado | Derivable con cautela | `started_at`, `ready_at`, `completed_at` | Separar duración configurada, tiempo previsto y retraso observado |
| Pedidos creados y entregados | Derivable de registros existentes | `customer_orders.created_at`, `fulfilled_at`, estado | En el código revisado los pedidos históricos son de `BREAD_HOUSE` |
| Recompensa pagada por pedido | Derivable de registros existentes | `customer_orders.reward_coins` y ledger de entrega | Confirmar el crédito efectivo en ledger; no sumar dos veces el mismo hecho |
| Excedente neto del jugador por lote/pedido | Parcial | Ledger, reservas, recompensas y vínculo pedido-trabajo | Separar costo imputado, gasto real de billetera y uso de inventario gratuito |
| XP por actividad | Derivable de registros existentes | `player_xp_events` | No convertir XP a monedas ni mezclarla con el balance monetario |
| Compras, ventas y volumen P2P | Derivable de registros existentes | Tablas marketplace y ledger | Las monedas cambian de dueño; el total del sistema no disminuye por la operación |
| Comisión o sumidero marketplace | No observado en el flujo revisado | Revisión de movimientos marketplace | No se identificó comisión activa; no asumir una tarifa |
| DAU/WAU/MAU de actividad significativa | Parcial | Fechas de acciones persistidas en ledger, producción, pedidos y marketplace | Definir qué acciones cuentan; no contar el refresco automático de estado |
| Aperturas de la Mini App sin acción | No disponible actualmente | Requeriría evento de apertura/visibilidad persistente | No inferirlas a partir de creación de sesión |
| Duración real de sesión / tiempo en primer plano | No disponible actualmente | Requeriría eventos de inicio, pausa, retorno y cierre, con política de privacidad | La expiración del token no equivale a duración de juego |
| Retención D1/D7/D30 | Parcial | Cohortes de primera acción significativa y retorno en tablas transaccionales | Sesgo por jugadores que abren pero no realizan acciones registradas |
| Demanda y dominancia por receta nueva | Futuro | Pedidos, producción, kits consumidos por código de producto | Las diez recetas aún no están activas |
| Concentración de recompensas por cohortes | Parcial | Ledger y actividad transaccional agregada por jugador seudónimo | Definir cohortes con distribución real; no usar IP ni agrupar familias por IP compartida |
| Errores operativos, intentos fallidos y rollback | No disponible como analítica histórica completa | Respuestas de handlers, pruebas y logs operativos | No se observó una bitácora persistente de eventos de error de producto |
| Duplicados e idempotencia bloqueados | Parcial | Restricciones únicas, claves y errores de RPC | Las restricciones previenen duplicados; no equivalen a un contador histórico de intentos bloqueados |

## 4. Lo que el código confirma hoy

1. La billetera y el ledger son fuentes distintas: la primera conserva el saldo actual; el segundo conserva movimientos monetarios.
2. El ledger es append-only en la migración revisada y las operaciones económicas usan transacciones, bloqueos e idempotencia.
3. El inventario inicial contiene harina de trigo gratuita; por eso el costo imputado de un lote no siempre coincide con un débito de billetera realizado en ese momento.
4. El flujo de compra de harina registra el gasto y el aumento de inventario como una operación atómica.
5. Producción y pedidos conservan estados y marcas temporales que permiten reconstruir una parte importante del ciclo operativo.
6. La entrega relaciona pedido y trabajo de producción y acredita la recompensa dentro del flujo transaccional.
7. XP tiene eventos propios y debe analizarse separadamente de las monedas.
8. El marketplace registra publicaciones y compras P2P; el código limita el artículo comerciable a `BREAD_HOUSE` en la versión inspeccionada. No debe tratarse como ingreso externo.
9. El endpoint de estado refresca producción y pedidos antes de leer el estado. La consulta automática no debe contarse como acción significativa.
10. El modelo nuevo harina + kits no está presente en este código de referencia: no hay compras ni consumos observables de kits ni pedidos de las diez recetas ficticias.

## 5. Brechas y decisiones previas a cualquier medición

- Confirmar, con autorización expresa y consulta de solo lectura, qué migraciones están realmente aplicadas y si el esquema desplegado coincide con el commit de referencia.
- Definir una lista de operaciones del ledger que cuentan como emisión, sumidero, grant, ajuste o transferencia P2P.
- Diseñar conciliación de saldo por jugador y total del sistema, incluyendo el saldo inicial y los grants.
- Vincular cada lote con su consumo real de harina y, cuando se implemente, con un kit consumido; no duplicar cargos de reserva y consumo.
- Definir el tratamiento del inventario inicial y de los recursos sobrantes para distinguir costo imputado de gasto real.
- Separar la medición de actividad significativa de las consultas automáticas del estado.
- Definir ventanas temporales, zona horaria, retención y agregación antes de publicar métricas.
- Mantener los datos analíticos seudonimizados; no incluir identificadores de Telegram, tokens, cuerpos de petición, IP ni ubicación precisa en reportes de economía.

## 6. Secuencia recomendada para construir una línea base

**Etapa A — preparación documental (completada en esta tarea):**
- Identificar tablas, handlers y marcas temporales.
- Mapear cada métrica a una fuente y clasificar cobertura.
- Documentar brechas del modelo harina + kits y de actividad/retención.

**Etapa B — validación local con datos sintéticos (pendiente):**
- Preparar fixtures que representen grants, compra de harina, lote, entrega, compra/consumo de kit futuro y transferencia P2P.
- Probar las fórmulas de conciliación sin conectar servicios remotos.
- Verificar que las transferencias P2P no alteren el total monetario y que el inventario gratuito no se interprete como compra.
- No ejecutar esta etapa sobre datos de jugadores reales.

**Etapa C — consulta real agregada (bloqueada por autorización específica):**
- Solo después de una autorización concreta, confirmar el esquema desplegado y ejecutar consultas de solo lectura.
- No consultar ni exportar identificadores directos; usar agregaciones.
- No escribir tablas, eventos, funciones, vistas ni migraciones.

**Etapa D — instrumentación mínima futura (no aprobada):**
- Proponer eventos solo para brechas demostradas: apertura/visibilidad si realmente se necesita, acciones significativas fallidas y medición de sesiones.
- Evitar registrar cada render o cada refresco de estado.
- Presentar finalidad, campos, retención, acceso y efecto de privacidad antes de implementar.
- Mantener la analítica desacoplada de billetera, inventario, pedidos, recompensas y progresión.

## 7. Criterio para declarar una línea base fiable

No aprobar precios, recompensas, grants, presupuesto ni límites hasta que:
- los saldos concilien con el ledger;
- grants, compras, recompensas, gastos operativos y P2P estén clasificados por separado;
- los consumos de harina y kits puedan vincularse a lotes sin doble conteo;
- los resultados se puedan repetir en ventanas de 7 y 30 días y por cohortes;
- inventario actual y movimientos históricos se reporten como medidas diferentes;
- las métricas de actividad declaren explícitamente qué acciones incluyen y qué no pueden observar.

## 8. Restricciones respetadas

Esta tarea fue de lectura estática y documentación. No se modificó código, UI, partida, backend, base de datos ni economía activa. No se conectó Supabase remoto, no se ejecutaron consultas SQL, pruebas ni migraciones. No se desplegó ni mergeó, no se modificó la rama de preview, no se tocó PAN ni PR #59.

## 9. Conclusión

La economía histórica ya conserva datos útiles para analizar movimientos de monedas, harina, producción, pedidos, XP y marketplace. No hace falta instrumentar todo desde cero. La línea base del nuevo modelo no puede calcularse todavía porque faltan los kits y las diez recetas en el backend, y la actividad/retención requiere señales adicionales si se desea medir aperturas, permanencia o sesiones reales.

**Siguiente paso seguro:** diseñar fixtures y fórmulas de conciliación local con datos sintéticos; no consultar la base remota ni instrumentar el juego hasta que exista una autorización específica.
