# Matriz de datos y decisiones — recetas YESMAN BAKERY Telegram

**Versión:** 0.1 · **Fecha:** 22 de diciembre de 2026  
**Estado:** matriz de preparación; no habilita recetas ni modifica el juego.  
**Base:** catálogo maestro V0.1 y auditoría de la rama `fix/telegram-resource-feedback-visual-v2`.

## Convenciones

- Los códigos indicados son **propuestas**, no códigos ya registrados en la base de datos.
- Los costos marcados «pendiente» no deben convertirse en precios, recompensas ni costos de producción.
- Las unidades de inventario deben resolverse antes de sembrar recetas.
- Los tiempos son minutos del juego, no tiempos culinarios reales.
- Las nueve recetas ficticias son contenido inventado para el juego; la mantecada es la única receta real confirmada.

## Matriz de recetas

| # | Producto | Código propuesto | Ingredientes y cantidades de la ficha | Rendimiento declarado | Tiempo de juego | Naturaleza / costo |
|---|---|---|---|---|---:|---|
| 1 | Pan de la casa | `BREAD_HOUSE_V2` (provisional) | Harina 1.000 g; agua 560 ml; azúcar 60 g; margarina 50 g; levadura seca 12 g; sal 18 g | 20 panes pequeños | 5 min | Ficticia; costo pendiente. Colisión importante con el `BREAD_HOUSE` actual. |
| 2 | Galletas caseras | `COOKIES_HOME` (provisional) | Harina 500 g; azúcar 180 g; margarina 180 g; huevo 1 unidad; vainilla 5 ml; polvo de hornear 5 g; sal 2 g | 20 galletas | 6 min | Ficticia; costo pendiente. No coincide con el modelo de kit y 1 kg usado en la demo. |
| 3 | Pan agridulce | `SWEET_BREAD` (provisional) | Harina 1.000 g; agua 500 ml; azúcar 140 g; margarina 80 g; levadura seca 12 g; sal 15 g; huevo 1 unidad | 20 unidades | 7 min | Ficticia; costo pendiente. |
| 4 | Pan calentano | `PAN_CALENTANO` (provisional) | Harina de maíz precocida 700 g; harina de trigo 300 g; queso rallado 350 g; leche 450 ml; margarina 80 g; huevos 2; azúcar 30 g; polvo de hornear 12 g; sal 8 g | 16 unidades | 8 min | Ficticia; costo pendiente. |
| 5 | Churros | `CHURROS` (provisional) | Harina 500 g; agua 650 ml; margarina 40 g; azúcar 25 g; sal 6 g; aceite de fritura 1 lote imputado; azúcar de cobertura 100 g | 20 churros | 8 min | Ficticia; costo de aceite y operación pendiente. Requiere modelar fritura. |
| 6 | Pan de queso | `CHEESE_BREAD` (provisional) | Almidón de yuca 600 g; queso rallado 350 g; leche 180 ml; huevos 2; margarina 60 g; polvo de hornear 8 g; sal 5 g | 16 unidades | 8 min | Ficticia; costo pendiente. |
| 7 | Mantecada | `MANTECADA` (provisional) | Harina 2 kg; azúcar 2 kg; margarina 2 kg; huevos 40; polvo de hornear 40 g; esencia aprox. 60 ml; leche/agua 1 litro | 92 porciones | 10 min | **Única receta real**. No decidir leche o agua ni convertir esencia aproximada en exacta. |
| 8 | Brazo de reina | `BRAZO_REINA` (provisional) | Harina 180 g; azúcar 180 g; huevos 6; polvo de hornear 4 g; vainilla 5 ml; mermelada 250 g; azúcar pulverizada 30 g | 1 rollo / 12 porciones | 12 min | Ficticia; costo pendiente. Definir si se inventaría el rollo o cada porción. |
| 9 | Torta sencilla | `TORTA_SENCILLA` (provisional) | Harina 500 g; azúcar 400 g; margarina 300 g; huevos 6; leche 300 ml; polvo de hornear 15 g; vainilla 10 ml | 1 torta / 12 porciones | 15 min | Ficticia; costo pendiente. Definir si se inventaría la torta o cada porción. |
| 10 | Vasitos de crema | `POSTRE_VASITO` (provisional) | Leche 1.500 ml; azúcar 180 g; fécula de maíz 120 g; vainilla 8 ml; galleta triturada 180 g; vasos y tapas 12 juegos | 12 vasitos | 10 min | Ficticia; costo pendiente. |

## Propuesta de códigos de insumo (pendiente de aprobación técnica)

| Insumo | Código propuesto | Unidad de almacenamiento que necesita |
|---|---|---|
| Harina de trigo | `WHEAT_FLOUR` | gramos (ya existe) |
| Agua | `WATER` | ml |
| Azúcar | `SUGAR` | gramos |
| Margarina | `MARGARINE` | gramos |
| Levadura seca | `DRY_YEAST` | gramos |
| Sal | `SALT` | gramos |
| Harina de maíz precocida | `PRECOOKED_CORN_FLOUR` | gramos |
| Queso rallado | `GRATED_CHEESE` | gramos |
| Leche | `MILK` | ml |
| Huevo | `EGG` | unidades |
| Polvo de hornear | `BAKING_POWDER` | gramos |
| Aceite de fritura | `FRYING_OIL` | lote imputado o ml; decidir |
| Almidón de yuca | `CASSAVA_STARCH` | gramos |
| Esencia de vainilla | `VANILLA` | ml |
| Mermelada | `JAM` | gramos |
| Azúcar pulverizada | `POWDERED_SUGAR` | gramos |
| Fécula de maíz | `CORN_STARCH` | gramos |
| Galleta triturada | `CRUSHED_COOKIE` | gramos |
| Vasos y tapas | `DESSERT_CUP_LID_SET` | juegos/unidades |

La tabla es un vocabulario propuesto. No significa que estos insumos ya existan en inventario, tienda o base de datos.

## Decisiones bloqueantes y tratamiento recomendado

### 1. Colisión de Pan de la casa con el producto activo

El backend actual ya usa `BREAD_HOUSE` como producto de salida: 1 unidad por lote, 2 kg de harina y 8 monedas de operación. El catálogo V0.1 propone 20 panes pequeños por lote con 1 kg de harina y kit básico. No se debe cambiar el significado del código existente porque puede haber inventario, pedidos y publicaciones de mercado de jugadores.

**Tratamiento:** mantener intacto el SKU y la receta actuales; diseñar un nuevo SKU/receta versionada para la ficha de 20 panes, o confirmar explícitamente que el catálogo se refería a la unidad actual. No hacer una migración que reinterprete inventario histórico.

### 2. Galletas

La ficha física (500 g harina y materias primas individuales) contradice el flujo local de demo (1 kg de harina y un kit agrupado). La demo no es fuente autoritativa para el backend.

**Tratamiento:** usar una sola ficha aprobada y costearla de nuevo. No trasladar los 5 monedas del kit de demo al servidor sin revisión.

### 3. Unidades de medida

El esquema actual de ingredientes genéricos permite `grams` y `units`, no ml. Varias recetas requieren líquidos medidos en ml.

**Tratamiento:** diseñar una ampliación aditiva para `ml` o una normalización aprobada. No convertir automáticamente ml a gramos ni asumir densidades.

### 4. Mantecada

La ficha confirmada mantiene «leche/agua» y esencia aproximada de 60 ml.

**Tratamiento:** conservar la alternativa sin resolver en la documentación. No activar una reserva exacta de ingrediente hasta que exista una regla de elección que no invente el dato.

### 5. Productos vendidos por porción

Brazo de reina y torta tienen una salida de una pieza que se divide en 12 porciones. Mantecada produce 92 porciones. Los vasitos ya son unidades individuales.

**Tratamiento:** definir SKU y unidad comercial por separado de la unidad de lote. La producción puede crear una pieza/lote y una operación posterior de porcionado puede generar unidades vendibles; no asumir que se puede entregar un lote entero cuando un pedido pide una porción.

### 6. Churros y aceite

El aceite fue descrito como consumo imputado por lote, no como inventario reutilizable.

**Tratamiento:** registrar un costo consumible por lote o definir un insumo medido; no contar el mismo aceite como inventario reutilizable y costo consumido simultáneamente.

## Contratos mínimos para la futura implementación

Cada receta activable deberá tener:
- código de receta y versión inmutables;
- SKU de salida y cantidad/unidad;
- lista completa de insumos, cantidades y unidades compatibles;
- duración de juego y costo operativo;
- costo total recurrente y recompensa de pedido aprobados;
- estado de disponibilidad/desbloqueo;
- pruebas de inventario insuficiente, concurrencia, idempotencia, rollback y entrega.

Cada pedido deberá tener SKU, cantidad, unidad, recompensa y una regla de generación explícita. La mezcla de recetas no podrá aumentar el máximo actual de seis pedidos abiertos ni acelerar el reloj global de cuatro horas sin aprobación y simulación de balance.

## Estado

Esta matriz es material de preparación, no un conjunto de recetas habilitadas. No modifica la rama del juego, las tablas, el inventario, la partida, la economía, los pedidos ni el despliegue.
