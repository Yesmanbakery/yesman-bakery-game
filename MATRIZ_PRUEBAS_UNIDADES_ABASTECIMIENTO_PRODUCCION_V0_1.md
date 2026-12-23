# Matriz de pruebas para unidades, abastecimiento y producción genérica — V0.1

**Fecha:** 22 de diciembre de 2026  
**Estado:** plan de pruebas; no ejecutado.  
**Rama documental:** docs/catalogo-recetas-ficticias-v0-1.  
**Alcance:** preparación aislada de YESMAN BAKERY Telegram Mini App.

## 1. Objetivo

Convertir las brechas técnicas identificadas en casos verificables antes de habilitar recetas nuevas. Cada caso debe ejecutarse en una base local desechable o proyecto de pruebas aislado, con jugadores, inventario y monedas sintéticos.

No ejecutar estos casos en Supabase remoto ni sobre partidas reales.

## 2. Cobertura existente localizada

| Archivo de prueba | Cobertura localizada | Límite de la cobertura |
|---|---|---|
| generic_recipe_production_fulfillment.test.sql | receta sintética de dos ingredientes en gramos, reserva, costo operativo, finalización, salida, entrega, recompensa, XP e idempotencia | no cubre ml, compra genérica, falta de un ingrediente no harina ni concurrencia de reserva |
| production_pipeline.test.sql | cola, máximo de seis trabajos, harina insuficiente, saldo insuficiente y receta desconocida | revisar si los casos de ingredientes genéricos están cubiertos antes de duplicarlos |
| atomic_orders_and_ledger.test.sql | idempotencia de débito/entrega, saldo negativo, doble uso de lote, producto incompatible y ledger inmutable | productos terminados probados como units; no cubre nuevos SKU reales |
| customer_order_board.test.sql | inicialización y reposición del tablero actual | no cubre mezcla de recetas |

Las pruebas existen en el repositorio. No se ejecutaron en esta revisión y su presencia no demuestra que CI esté verde.

## 3. Convenciones del entorno sintético

- Crear un jugador aislado por escenario o usar IDs fijos únicos dentro de una transacción con rollback.
- Crear códigos de insumo de prueba que no coincidan con productos reales.
- Crear una receta sintética por caso con versión explícita.
- No usar recetas ni precios reales del catálogo para probar reglas estructurales.
- El reloj de producción se simula ajustando timestamps únicamente dentro de la transacción de prueba; no se actualiza manualmente el estado del trabajo.
- Cada caso verifica billetera, inventario, trabajo, inputs reservados, pedido y ledger según corresponda.
- Terminar cada escenario con rollback.

## 4. Matriz priorizada

### P0 — integridad de datos y economía

| ID | Escenario | Preparación y acción | Resultado obligatorio |
|---|---|---|---|
| U-01 | unidad grams | inventario 500 grams; receta requiere 200 grams; iniciar | reserva 200; quedan 300; unidad no cambia |
| U-02 | unidad ml | inventario 500 ml; receta requiere 200 ml; iniciar | reserva 200; quedan 300; unidad ml se conserva |
| U-03 | unidad units | inventario 6 units; receta requiere 2 units; iniciar | reserva 2; quedan 4 |
| U-04 | unidad incompatible | receta declara ml e inventario del SKU está en grams | activación o producción rechazada; ningún débito ni reserva |
| U-05 | stock insuficiente en segundo ingrediente | dos insumos disponibles; el segundo tiene menos cantidad que la requerida | rollback total; primer insumo intacto; no trabajo ni ledger residual |
| U-06 | saldo operativo insuficiente | todos los ingredientes existen, billetera no cubre costo operativo | no se reserva ningún ingrediente ni se crea trabajo |
| U-07 | reintento producción idéntico | repetir código, versión y clave | mismo trabajo; no duplicar reservas ni costo |
| U-08 | clave producción con payload distinto | repetir clave con receta/versión diferente | rechazo; estado económico sin cambios |
| U-09 | compra válida | paquete activo y saldo suficiente | un débito, cantidad exacta añadida y una entrada de ledger |
| U-10 | compra sin saldo | paquete activo y saldo insuficiente | billetera, inventario y ledger sin cambios |
| U-11 | compra reintentada | repetir paquete y clave | resultado original; no duplicar saldo ni inventario |
| U-12 | clave compra con paquete diferente | repetir clave con paquete o cantidad distintos | rechazo; no movimiento adicional |
| U-13 | entrega de producto | lote terminado y pedido compatible | inventario disminuye por cantidad exacta; recompensa una vez; pedido cerrado |
| U-14 | lote usado dos veces | intentar entregar otro pedido con el mismo lote | segundo pedido sigue abierto; no segundo pago ni descuento |
| U-15 | rollback de ledger | inducir fallo controlado en registro ledger dentro de fixture | toda la operación revierte, sin saldo o inventario parcial |

### P1 — concurrencia y regresión

| ID | Escenario | Preparación y acción | Resultado obligatorio |
|---|---|---|---|
| C-01 | dos producciones compiten por stock | dos transacciones intentan reservar la última cantidad del mismo insumo | como máximo una reserva tiene éxito; inventario nunca negativo |
| C-02 | dos compras compiten por saldo | dos compras cuyo costo conjunto supera el saldo | no hay saldo negativo; una puede fallar completamente |
| C-03 | dos compras al mismo insumo | ambas suman inventario simultáneamente | suma final exacta; no se pierde una actualización |
| C-04 | misma clave simultánea | dos solicitudes concurrentes con misma clave y payload | una operación lógica; ambas respuestas coherentes |
| C-05 | cola con distintas duraciones | receta A procesa y receta B queda en cola | B inicia según reglas existentes y usa su propia duración |
| C-06 | receta sin harina | receta solo usa leche y huevos | puede reservarse sin fila WHEAT_FLOUR ni dependencia del alias flourGrams |
| R-01 | BREAD_HOUSE histórico | repetir producción y entrega con sus datos actuales | 2.000 g, 8 monedas, 300 s y 1 unidad sin cambios |
| R-02 | compra de harina histórica | comprar 1 y 10 kg | mantiene precio 5 monedas/kg y límite actual |
| R-03 | estado dinámico | consultar get-bakery-state con varios SKU | items contiene cantidades y unidades; alias antiguos siguen disponibles |
| R-04 | pedido histórico | entregar un pedido BREAD_HOUSE | recompensa e inventario idénticos al comportamiento aprobado |
| R-05 | marketplace | consultar y completar fixture de transferencia de pan | el SKU histórico y las reglas existentes no cambian |

## 5. Criterios de aceptación

Una prueba se considera aprobada solo si:
- la operación devuelve el resultado esperado;
- la billetera coincide exactamente con el débito o crédito esperado;
- cada inventario coincide con la cantidad esperada y su unidad;
- no existen reservas ni entradas de ledger huérfanas;
- el trabajo y pedido quedan en el estado correcto;
- el reintento no duplica efectos;
- el rollback restaura todos los datos;
- la regresión histórica conserva valores previos.

No basta con verificar el código de respuesta HTTP. Se deben consultar los registros transaccionales del entorno de prueba.

## 6. Condiciones para comenzar ejecución

Antes de ejecutar:
1. disponer de PostgreSQL/Supabase local compatible con las extensiones y pgTAP del proyecto;
2. confirmar que el esquema se crea desde cero con las migraciones del branch aislado;
3. confirmar que los fixtures usan solo datos sintéticos;
4. revisar los tests existentes para evitar duplicados o supuestos contradictorios;
5. registrar versión de PostgreSQL, Supabase CLI y resultado completo de cada suite.

Si el entorno local no está disponible, dejar la suite como pendiente. No instalar herramientas ni conectar servicios remotos solo para superar esta limitación sin aprobación.

## 7. Estado de ejecución

- Inspección estática de archivos y contratos: realizada.
- Pruebas existentes localizadas: sí.
- Nuevos casos diseñados: sí, en esta matriz.
- Ejecución SQL/pgTAP de esta matriz: no realizada.
- CI confirmado en esta etapa: no.
- Supabase remoto consultado o modificado: no.

## 8. Protecciones

No se modifica código activo, UI, partida, inventario, monedas, pedidos, marketplace, PAN ni deployment. No se integra PR #59. No se habilitan las recetas ni se sustituyen los contratos históricos.

**Conclusión:** la siguiente implementación solo debería comenzar cuando las fichas y unidades estén cerradas, y pueda ejecutarse esta matriz en un entorno aislado. La prioridad es demostrar rollback, idempotencia y concurrencia antes de exponer compras y recetas nuevas a jugadores.
