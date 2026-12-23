# Revisión de fichas: churros y pan de queso — V0.2

**Fecha:** 23 de diciembre de 2026  
**Estado:** revisión documental preliminar; fichas, costos, SKUs, tiempos y reglas no aprobados ni implementados.  
**Alcance:** juego YESMAN BAKERY / Telegram Mini App. Las dos recetas de este documento son ficticias y exclusivas del juego.

## 1. Criterio y fuentes internas

Se contrastaron las fichas del catálogo maestro V0.1, el costeo consolidado V0.2, la matriz de datos y brechas de Telegram y la matriz de reconciliación de productos/unidades/presentaciones.

Los importes son monedas internas ficticias (🪙), no COP, no precios de mercado y no PAN. Se conservan los parámetros de costo ya documentados para no introducir una nueva tabla de precios durante esta revisión.

## 2. Churros — ficha ficticia

**Lote propuesto:** 20 churros.  
**Tiempo de juego propuesto:** 8 minutos.  
**Estación sugerida:** freidora; es una recomendación de diseño, no una estación habilitada.

| Ingrediente / consumible | Cantidad por lote | Costo interno |
|---|---:|---:|
| Harina de trigo | 500 g | 2,500 |
| Agua | 650 ml | 0,065 |
| Margarina | 40 g | 0,480 |
| Azúcar incorporada a la masa | 25 g | 0,100 |
| Sal | 6 g | 0,003 |
| Aceite de fritura imputado | 1 lote | 4,000 |
| Azúcar de cobertura | 100 g | 0,400 |
| **Ingredientes y consumible** | | **7,548** |
| Operación estimada | | **9,000** |
| **Costo total del lote** | | **16,548** |

**Precio de pedido de prueba:** 24 🪙.  
**Neto aritmético del lote:** 7,452 🪙.  
**Costo por churro:** 0,8274 🪙.  
**Ingreso por churro equivalente:** 1,2000 🪙.  
**Neto por churro equivalente:** 0,3726 🪙.  
**Neto por minuto de producción:** 0,9315 🪙.

El precio 24 es únicamente el resultado de comparar costo total + 7 y redondear hacia arriba; no es un precio aprobado ni una recompensa activa.

### Tratamiento recomendado del aceite

La ficha no especifica mililitros consumidos, porcentaje de absorción, reutilización ni descarte. Por tanto:

- No crear todavía un inventario reutilizable de aceite basado en una cantidad inventada.
- Mantener los 4 🪙 como costo consumible imputado por lote en la simulación.
- Asegurar que ese importe esté incluido una sola vez: si se incorpora a operación, se elimina de la línea separada de aceite, y viceversa.
- Antes de activar la receta, decidir si el juego lo representa como consumible imputado o si se mide una cantidad real de inventario. No mezclar ambos modelos.

El azúcar de cobertura debe seguir identificándose por separado en la ficha para que sea visible el consumo adicional, pero puede compartir el mismo SKU técnico de azúcar si se compra y almacena como el mismo insumo. No hace falta crear una presentación comercial distinta solo por usarse al final.

**Código de receta propuesto:** `CHURROS_V1`.  
**SKU de producto propuesto:** `CHURRO_PIECE`.  
Ambos son nombres de diseño, no registros existentes confirmados.

## 3. Pan de queso — ficha ficticia

**Lote propuesto:** 16 piezas.  
**Tiempo de juego propuesto:** 8 minutos.  
**Estación sugerida:** horno; recomendación de diseño, no habilitada.

| Ingrediente | Cantidad por lote | Costo interno |
|---|---:|---:|
| Almidón de yuca | 600 g | 3,000 |
| Queso rallado | 350 g | 3,500 |
| Leche | 180 ml | 0,540 |
| Huevos | 2 unidades | 2,000 |
| Margarina | 60 g | 0,720 |
| Polvo de hornear | 8 g | 0,800 |
| Sal | 5 g | 0,0025 |
| **Ingredientes** | | **10,5625** (10,563 redondeado) |
| Operación estimada | | **9,000** |
| **Costo total del lote** | | **19,5625** (19,563 redondeado) |

**Precio de pedido de prueba:** 27 🪙.  
**Neto aritmético del lote:** 7,4375 🪙 (7,44 redondeado).  
**Costo por pieza:** 1,2227 🪙.  
**Ingreso por pieza equivalente:** 1,6875 🪙.  
**Neto por pieza equivalente:** 0,4648 🪙.  
**Neto por minuto de producción:** 0,9297 🪙.

El precio 27 es una comparación matemática de costo total + 7, redondeada hacia arriba; no es un precio aprobado ni una recompensa activa.

**Códigos propuestos:**
- Receta: `CHEESE_BREAD_V1`.
- SKU de producto: `CHEESE_BREAD_PIECE`.
- SKU de insumo para almidón: `CASSAVA_STARCH`.
- Insumo de queso rallado: usar un SKU propio y coherente, por ejemplo `GRATED_CHEESE`, solo si el catálogo de abastecimiento lo distingue de otros tipos de queso.

Los nombres son propuestas y deben reconciliarse con el catálogo canónico de ingredientes antes de cualquier implementación. El almidón de yuca no debe registrarse como harina de trigo ni convertirse a otra unidad por aproximación.

## 4. Comparación de balance entre las dos fichas

| Indicador | Churros | Pan de queso |
|---|---:|---:|
| Unidades por lote | 20 | 16 |
| Tiempo de juego | 8 min | 8 min |
| Costo total | 16,548 | 19,563 |
| Precio de prueba | 24 | 27 |
| Neto por lote | 7,452 | 7,438 |
| Neto por unidad equivalente | 0,3726 | 0,4648 |
| Neto por minuto | 0,9315 | 0,9297 |

La comparación es favorable como punto de partida: los dos lotes consumen el mismo tiempo de juego y dejan un neto total y un neto por minuto prácticamente iguales. No obstante, el neto por pieza es diferente porque el rendimiento también es distinto. Esto no demuestra por sí solo que exista equidad: faltan pruebas con pedidos mixtos, abastecimiento, escasez de insumos, capacidad de estación y perfiles de actividad.

No se debe convertir el neto aproximado de 7,44 en una regla universal. Es una consecuencia de la fórmula de prueba usada en el documento de costeo, no una política de recompensas aprobada.

## 5. Unidades, inventario y abastecimiento

- Ambas recetas requieren `grams`, `ml` y `units`.
- La revisión técnica previa encontró restricciones actuales que aceptan `grams` y `units`, pero no `ml`. La expansión requiere una migración aditiva y pruebas aisladas antes de usar líquidos en producción.
- No convertir mililitros a gramos ni asumir densidades.
- El aceite de churros permanece fuera del inventario medido hasta que se defina un consumo verificable.
- El azúcar de masa y el azúcar de cobertura son dos cantidades de uso de la receta; pueden descontarse del mismo insumo de inventario, sumando 125 g en total, siempre que la ficha conserve el desglose.
- Pan de queso necesita que el catálogo de insumos tenga almidón de yuca y queso rallado con unidades de compra y consumo compatibles.
- Las presentaciones de compra, tamaños de paquetes y precios de abastecimiento siguen sin aprobarse. No inventarlos ni sembrar existencias.

## 6. Reglas de producción y pedidos sugeridas

1. Mantener el lote completo como unidad de producción inicial.
2. Registrar 20 churros y 16 piezas de pan de queso como salidas de sus respectivos lotes, sin habilitar fraccionamiento de pedidos por ahora.
3. Conservar el máximo global de seis pedidos abiertos y el reloj global de reposición existente; desbloquear más recetas debe diversificar la oferta, no multiplicar la demanda.
4. Respetar el límite actual de un trabajo procesándose a la vez y seis trabajos activos como máximo, hasta que exista una simulación y decisión explícita distinta.
5. No penalizar a jugadores por desconectarse o dejar de jugar.
6. No asignar pedidos únicamente por el mayor neto por minuto; usar rotación y mezcla controlada para evitar que todos los jugadores deban producir una sola receta.
7. Mantener separadas las recompensas de pedido, el costo de ingredientes, los consumibles y la operación para poder auditar cada flujo.

## 7. Bloqueos antes de aprobar

- Confirmar las dos fichas ficticias y sus rendimientos.
- Revisar el parámetro de aceite imputado y su tratamiento sin doble conteo.
- Cerrar el catálogo canónico de almidón de yuca y queso rallado.
- Definir paquetes de abastecimiento y precios internos de los insumos.
- Validar tiempos de juego y capacidad de horno/freidora.
- Resolver la incorporación técnica de `ml` con migración aditiva y pruebas locales.
- Simular pedidos mixtos y perfiles casual, frecuente e intensivo con días sin actividad.
- Confirmar que las recetas nuevas no cambian el máximo de pedidos ni el ritmo total de demanda.

## 8. Límites de esta revisión

Esta revisión no aprueba las fichas, costos, precios, SKUs, estaciones, presentaciones, pedidos ni recompensas. No modifica código, rama de preview, partida, economía activa, marketplace, PR #59, Supabase remoto, PAN ni despliegue. No se ejecutaron pruebas de producción ni pruebas culinarias. Las cifras son cálculos documentales con parámetros ficticios preexistentes.

**Siguiente paso documental:** revisar brazo de reina, torta sencilla y vasitos de crema con el mismo criterio, antes de presentar el bloque completo de fichas para decisiones de producto.
