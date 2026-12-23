# Auditoría del contrato genérico de producción y brechas de integración

**Versión:** 0.1  
**Fecha:** 22 de diciembre de 2026  
**Estado:** inspección estática; no modifica el juego ni activa recetas.  
**Rama:** `docs/catalogo-recetas-ficticias-v0-1`  
**Proyecto:** YESMAN BAKERY — juego web / Telegram Mini App.

## 1. Alcance

Se revisaron las migraciones de esquema, producción, reservas genéricas y entrega genérica; las funciones `enqueue-production`, `get-bakery-state` y `fulfill-order`; el cliente `src/lib/api.ts`; y las pruebas SQL existentes de producción y entrega. No se ejecutaron pruebas, no se conectó a Supabase remoto y no se modificó código activo.

## 2. Capacidades genéricas ya existentes

### Producción

- `enqueue-production` recibe `recipeCode`, `recipeVersion` e `idempotencyKey`; no restringe por sí misma el código a `BREAD_HOUSE`.
- `enqueue_production` busca una versión activa de la receta, conserva el límite de seis trabajos activos y cobra el costo operativo.
- La migración de reservas genéricas recorre `recipe_ingredients`, bloquea cada fila de inventario, descuenta cada ingrediente y registra la reserva en `production_job_inputs` y `economy_ledger`.
- La finalización de producción lee `output_item_code` y `output_quantity` de la versión de receta, y acredita el producto en inventario.
- `get-bakery-state` devuelve el inventario como mapa dinámico `items` y resuelve el producto de salida de cada trabajo mediante su receta y versión.

### Pedidos y entrega

- La entrega verifica que el lote completado pertenezca al jugador y que la receta produzca el SKU solicitado.
- El pedido puede consumir una cantidad menor o igual a la salida declarada del lote.
- La entrega descuenta inventario, acredita la recompensa, registra el ledger y cierra el pedido en una operación transaccional.
- La prueba integrada existente usa una receta sintética de galletas con dos ingredientes, la completa, entrega un pedido y verifica reintentos idempotentes, saldo, inventario y XP.

## 3. Brechas técnicas confirmadas

### A. Las unidades aún no admiten mililitros

El esquema de `player_inventory`, `recipe_ingredients` y `production_job_inputs` solo acepta `grams` o `units`. Las cantidades se almacenan como enteros. Por tanto, las fichas que requieren ml no se pueden representar fielmente con el esquema actual. No convertir ml a gramos ni asumir densidades.

**Trabajo futuro:** diseñar una ampliación aditiva de unidades que incluya `ml`, con validaciones coherentes en inventario, receta, reservas, compras y ledger. Mantener las filas históricas en sus unidades originales.

### B. La respuesta de producción sigue siendo heredada de harina/pan

La función SQL `enqueue_production` devuelve `flour_after` como campo heredado. La Edge Function lo expone como `inventory.flourGrams`. La API cliente fija actualmente `BREAD_HOUSE` y versión 1, y el contrato de respuesta se declara como `unknown`.

Esto no invalida la reserva genérica del servidor, pero la respuesta de la acción no informa el inventario de todos los ingredientes ni el SKU de salida. La lectura completa posterior mediante `get-bakery-state` sí ofrece el mapa dinámico de inventario.

**Trabajo futuro:** definir una respuesta versionada y genérica de producción que incluya referencia del trabajo, receta/versión, producto de salida y estado; después refrescar el estado autoritativo. No retirar el campo heredado hasta confirmar compatibilidad con clientes antiguos.

### C. Compatibilidad heredada de harina dentro del RPC

La tabla `production_jobs` conserva `reserved_flour_grams`. El RPC genérico sigue escribiendo `recipe_versions.flour_grams` en esa columna, aunque la reserva real se hace recorriendo `recipe_ingredients`. El retorno `flour_after` también consulta harina de trigo.

**Trabajo futuro:** mantener estos campos como compatibilidad histórica para `BREAD_HOUSE`; no utilizarlos como fuente de verdad para recetas nuevas. Una futura migración deberá ser aditiva y preservar los trabajos antiguos.

### D. El producto terminado se almacena como unidades discretas

La finalización acredita cualquier salida usando `unit = 'units'`; la entrega también descuenta únicamente filas con `unit = 'units'`. El contrato no representa por sí solo un rollo que luego se divide, ni convierte una pieza en 12 porciones.

**Trabajo futuro:** decidir antes de activar recetas la unidad comercial de cada salida. Para rollos y tortas, elegir explícitamente entre pieza completa o porciones; no asumir fraccionamiento automático. La mantecada conserva su rendimiento declarado de 92 porciones, pendiente de aprobar cómo se expresa ese inventario en el juego.

### E. Las reservas son genéricas, pero no todas las operaciones económicas lo son

La compra de insumos y la tienda visible actual siguen centradas en harina. El RPC de producción puede reservar insumos genéricos si ya existen en inventario, pero todavía no existe un flujo completo y aprobado para comprar/abastecer todos los ingredientes del catálogo.

**Trabajo futuro:** diseñar abastecimiento multi-insumo con precios y ledger por insumo, revisión de costo y confirmación; no reutilizar el precio actual de harina para otros materiales.

### F. Las recetas no tienen política genérica de pedidos ni de mercado

El contrato de entrega admite SKU distintos, pero el generador de pedidos y la interfaz/operación del marketplace siguen limitados al producto actual. No se debe inferir que el catálogo de recetas ya puede recibir pedidos o publicarse en el mercado.

**Trabajo futuro:** diseñar por separado la política de mezcla de pedidos, recompensas y elegibilidad del mercado, conservando inicialmente seis pedidos abiertos y el reloj global de cuatro horas. No ampliar marketplace en esta fase.

## 4. Pruebas existentes y cobertura pendiente

### Prueba existente localizada

`supabase/tests/database/generic_recipe_production_fulfillment.test.sql` contiene 25 aserciones declaradas y cubre:
- una receta sintética con dos ingredientes medidos en gramos;
- reserva de ambos insumos al iniciar;
- débito de costo operativo;
- finalización por reloj del servidor;
- acreditación del producto terminado;
- creación y entrega de pedido coincidente;
- recompensa, XP y ledger;
- reintento idempotente de entrega y ausencia de doble pago o doble XP.

También existe `production_pipeline.test.sql`, que cubre cola, límite de seis trabajos, harina insuficiente, saldo insuficiente y receta desconocida. La prueba de pedidos cubre la entrega de un lote una sola vez y el rechazo de producto incompatible.

**Estas pruebas existen en el repositorio, pero no se ejecutaron en esta revisión.**

### Casos que deben añadirse antes de habilitar recetas

1. Falta de un ingrediente distinto de harina: la operación completa debe revertirse, sin trabajo, reserva parcial, débito ni ledger residual.
2. Reintento de inicio de producción con la misma clave: debe devolver el mismo trabajo sin reservar ni cobrar otra vez.
3. Misma clave de idempotencia con receta o versión diferente: debe rechazarse.
4. Ingredientes en ml y gramos en una misma receta, una vez que ml esté soportado.
5. Dos recetas distintas en la misma cola: cada una conserva su duración, salida e insumos.
6. Receta que no usa harina: no debe depender de una fila de harina ni producir datos de inventario engañosos.
7. Salida de varias unidades y pedido parcial: validar el remanente exacto y evitar que el mismo trabajo cumpla dos pedidos.
8. Unidad incompatible entre receta, inventario y pedido: rollback completo.
9. Concurrencia de dos inicios de producción que intenten reservar el último stock del mismo ingrediente.
10. Regresión del flujo histórico `BREAD_HOUSE`: misma harina, costo, tiempo, salida, pedido, recompensa y experiencia.

## 5. Orden de implementación recomendado

1. Resolver fichas, cantidades, unidades y SKU de salida en el catálogo.
2. Aprobar el modelo de unidad comercial para pieza, porción, rollo y vasito.
3. Diseñar la ampliación aditiva para ml y abastecimiento de insumos.
4. Diseñar un contrato de respuesta genérico de producción y conservar los campos heredados.
5. Completar pruebas SQL de rollback, idempotencia, concurrencia, unidades y regresión.
6. Ejecutar pruebas únicamente en un entorno local desechable o proyecto de pruebas aislado.
7. Solo después, preparar la integración de interfaz Telegram y probar dentro de Telegram Mini App.

## 6. Protecciones

- No modificar `BREAD_HOUSE`, inventarios, pedidos ni historial existentes.
- No importar recetas del otro proyecto o del workbook comercial.
- La mantecada sigue siendo la única receta real; las otras nueve son ficticias.
- No cambiar la estética visual aprobada.
- No modificar la rama del preview, no hacer merge, no desplegar y no ejecutar migraciones remotas.
- No habilitar marketplace ni PAN en esta etapa.

**Conclusión:** el backend ya posee una base funcional para reservas multiingrediente y entrega por SKU, y hay una prueba integrada de ejemplo. Sin embargo, la integración todavía no es completa: faltan unidades ml, abastecimiento multi-insumo, contrato de respuesta genérico, semántica de porciones y cobertura de rollback/concurrencia. La próxima fase debe cerrar esos contratos y sus pruebas sin tocar la partida activa.
