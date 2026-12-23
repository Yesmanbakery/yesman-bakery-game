# Contrato de API y plan de migración aditiva — producción y abastecimiento V0.1

**Fecha:** 22 de diciembre de 2026  
**Estado:** especificación técnica propuesta; sin código ni migraciones.  
**Rama documental:** docs/catalogo-recetas-ficticias-v0-1.  
**Rama auditada:** fix/telegram-resource-feedback-visual-v2, commit 42a03ef8e2af8bf67fdafe22ec04995008ff2abc.

## 1. Hallazgos concretos del código actual

La revisión de los archivos actuales confirma:

- player_inventory.unit acepta grams y units.
- recipe_ingredients.unit y production_job_inputs.unit aceptan grams y units.
- recipe_ingredients y production_job_inputs guardan cantidades enteras y tienen una clave primaria por receta/versión/insumo y por trabajo/insumo.
- La reserva genérica compara item_code y unit entre receta e inventario, bloquea la fila de inventario y revierte la función si falta un insumo.
- enqueue_production ya recibe recipe_code y recipe_version. Sin embargo, su respuesta SQL conserva el campo heredado flour_after.
- La Edge Function enqueue-production expone inventory.flourGrams, incluso para recetas genéricas.
- get-bakery-state ya lee inventario de forma dinámica y devuelve inventory.items con cantidad y unidad. También conserva los alias flourGrams y breadUnits.
- La API cliente todavía fija BREAD_HOUSE versión 1 al iniciar producción.
- La compra existente purchase_flour está especializada en harina, precio de 5 monedas por kg y máximo 10 kg por solicitud.
- La entrega genérica ya devuelve product_code y quantity_after, pero valida y descuenta producto terminado con unit = units.
- La salida de producción se acredita como units. El modelo actual de pedidos usa cantidades enteras y no expresa una dimensión distinta para unidades terminadas.

La ampliación de ml requiere actualizar las tres restricciones de unidad identificadas; cambiar solo player_inventory no sería suficiente.

## 2. Estrategia de compatibilidad

### Mantener contratos históricos

No reemplazar ni reinterpretar:
- BREAD_HOUSE versión 1;
- purchase_flour;
- enqueue_production y su forma de retorno actual mientras haya consumidores;
- alias inventory.flourGrams y inventory.breadUnits;
- pedidos históricos, cantidades, recompensas e historial.

La API actual puede seguir funcionando mientras se desarrolla el contrato nuevo en paralelo.

### Incorporar contratos versionados

Propuesta:
- endpoint nuevo o versión explícita de enqueue para clientes genéricos;
- operación de compra genérica separada de buy-flour;
- respuestas nuevas con inventario dinámico y producto de salida explícito;
- get-bakery-state como lectura autoritativa posterior a cualquier mutación.

No cambiar el tipo de retorno de una función PostgreSQL existente con CREATE OR REPLACE si la firma de retorno cambia. PostgreSQL no permite reemplazar libremente el tipo de retorno de una función existente. Antes de cualquier cambio, revisar dependencias, permisos y consumidores; preferir una función V2 o una migración controlada con pruebas de compatibilidad.

## 3. Contrato propuesto para iniciar producción

Solicitud conceptual:

- recipeCode: código activo de receta;
- recipeVersion: versión inmutable;
- idempotencyKey: clave única por intento lógico.

Respuesta conceptual:
- job: id, recipeCode, recipeVersion, outputItemCode, outputQuantity, outputUnit, status, queuePosition y readyAt;
- wallet: coins;
- inventory: mapa dinámico de items con quantity y unit;
- legacy: flourGrams opcional, solo por compatibilidad temporal.

El servidor debe validar receta y versión; el cliente nunca decide ingredientes, costo, rendimiento ni duración. Esos datos salen de la versión aprobada del servidor.

La respuesta de inicio puede confirmar el trabajo y saldo, pero el estado completo posterior debe obtenerse mediante get-bakery-state. El estado GET es la fuente de verdad para inventario, cola, pedidos y progreso; no confiar en contadores locales para calcular reservas.

## 4. Contrato propuesto para abastecimiento

Solicitud conceptual:
- itemCode;
- packageCode o packageVersion;
- quantityPackages;
- idempotencyKey.

No aceptar del cliente el precio, contenido del paquete ni unidad final como datos autoritativos. El servidor obtiene esos campos de una presentación de paquete activa.

Respuesta:
- purchaseId;
- itemCode;
- packagesPurchased;
- quantityAdded;
- unit;
- costCoins;
- wallet.coins;
- inventory item actualizado.

La compra debe ser atómica e idempotente, serializada con las demás acciones económicas del jugador. La compra de harina actual puede permanecer como flujo histórico hasta que se haya demostrado equivalencia funcional y regresión.

## 5. Contrato de unidades y migración aditiva

La ampliación propuesta permite ml en:
1. player_inventory.unit;
2. recipe_ingredients.unit;
3. production_job_inputs.unit.

Mantener grams y units. No renombrar ni convertir filas existentes.

La migración futura deberá:
- verificar primero las restricciones reales y sus nombres en el esquema de prueba;
- ampliar cada restricción para permitir ml;
- mantener NOT NULL, cantidades positivas, claves primarias, índices y RLS existentes;
- no actualizar cantidades históricas;
- no cambiar unidades de inventario existente;
- comprobar que todos los registros históricos siguen siendo válidos;
- insertar solo insumos y recetas aprobados en una etapa posterior y separada.

No incluir en esta migración la siembra de recetas, precios, paquetes, pedidos ni recompensas. La ampliación de unidad debe ser un cambio estructural independiente.

## 6. Contrato de compra multiinsumo y ledger

La compra genérica debe tener un catálogo confiable de paquetes. Cada paquete versionado contiene un insumo, cantidad entera, unidad canónica y precio entero en monedas.

Reglas:
- el SKU de insumo tiene una unidad canónica;
- el paquete no puede cambiar de contenido o precio después de una compra histórica; crear versión nueva;
- el servidor determina el precio y la cantidad;
- la clave de idempotencia identifica jugador y compra;
- el jugador y la billetera se bloquean antes de validar saldo;
- el inventario se bloquea antes de sumar;
- débito, inventario y ledger se confirman juntos;
- repetir la misma clave con los mismos datos devuelve el resultado previo;
- repetirla con datos distintos se rechaza;
- falta de saldo revierte todo.

La compra de insumos registra el gasto una sola vez. La reserva de producción reduce inventario, pero no vuelve a debitar el precio de compra. El costo operativo continúa siendo un concepto separado.

## 7. Pedido y salida comercial

La función actual de entrega usa units para el producto terminado. Eso es compatible con el modelo preliminar de inventariar pan, galletas, porciones y vasitos como conteos enteros, siempre que la unidad comercial esté definida antes de activar cada receta.

No se habilita venta por fracciones de unidad. Brazo de reina y torta siguen bloqueados hasta confirmar si el SKU producido y pedido será el rollo/torta completo o las 12 porciones. La mantecada puede modelarse como 92 porciones solo después de definir el SKU de salida y resolver la selección leche/agua y la cantidad aproximada de esencia.

El pedido debe guardar una cantidad inmutable en unidades comerciales. La entrega comprueba el SKU, el trabajo terminado, la cantidad suficiente, el propietario y la clave de idempotencia; descuenta inventario y acredita recompensa en una sola transacción.

## 8. Pruebas de contrato y regresión

### Contrato de API

- receta válida y activa;
- receta inexistente o inactiva;
- versión no válida;
- payload incompleto;
- clave repetida con mismo contenido;
- clave repetida con contenido distinto;
- cliente antiguo sigue recibiendo el formato esperado;
- cliente nuevo recibe SKU y unidad explícitos;
- get-bakery-state refleja el resultado confirmado.

### Unidades

- gramos, ml y units se aceptan donde corresponda;
- una unidad incompatible se rechaza;
- cantidades cero, negativas o fraccionarias se rechazan;
- SKU conserva unidad canónica;
- receta sin harina no depende del alias flourGrams.

### Compra

- compra válida;
- saldo insuficiente;
- insumo o paquete inactivo;
- paquete cambiado de versión;
- reintento idempotente;
- dos compras concurrentes;
- rollback completo ante error de inventario o ledger.

### Regresión histórica

- compra de harina mantiene 5 monedas/kg y límite histórico de 1 a 10 kg;
- producción BREAD_HOUSE conserva 2.000 g, 8 monedas, 300 segundos y una unidad;
- inventario inicial, saldo, pedidos y marketplace permanecen intactos;
- entregas antiguas no cambian;
- no se duplican débitos, reservas, recompensas o movimientos.

## 9. Secuencia segura recomendada

1. Cerrar fichas ambiguas y códigos comerciales.
2. Acordar unidades canónicas y presentaciones de compra.
3. Preparar migración aditiva solo para permitir ml.
4. Preparar pruebas de esquema y regresión en base local desechable.
5. Implementar y probar compra genérica en rama aislada, sin sustituir purchase_flour.
6. Implementar contrato genérico de producción en paralelo, sin romper clientes actuales.
7. Probar producción, compras, entrega, rollback e idempotencia.
8. Integrar interfaz Telegram y probar dentro de Telegram Mini App.
9. Pedir autorización concreta antes de cualquier migración remota, merge o despliegue.

## 10. Bloqueos de producto que no resuelve el código

- Presentación y precio de cada paquete de insumo.
- Costos reales o ficticios aprobados de las nueve recetas.
- Pan de la casa nuevo frente al BREAD_HOUSE histórico.
- Ficha definitiva de galletas frente a la demo antigua.
- Leche o agua para mantecada.
- Cantidad exacta de esencia de mantecada.
- Aceite de churros como costo imputado o insumo inventariable.
- Unidad comercial de rollo, torta y porciones.
- Política de pedidos para nuevas recetas y recompensas.
- Recetas iniciales y reglas de desbloqueo.

## 11. Protección del proyecto

Esta especificación no modifica el código de la rama activa, la partida, inventarios, monedas, UI aprobada, Supabase remoto, marketplace, PAN ni despliegues. No integra PR #59 ni importa fórmulas del software comercial de panaderías.

**Conclusión:** la vía más segura es ampliar unidades de forma aditiva y desarrollar compra y producción genéricas en paralelo a los contratos históricos. El inventario dinámico ya existe en la lectura de estado; la mayor brecha inmediata está en la compra multiinsumo y en la respuesta de inicio de producción, que aún está orientada a harina.
