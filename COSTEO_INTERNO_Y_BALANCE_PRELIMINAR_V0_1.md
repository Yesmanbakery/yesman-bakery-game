# Costeo interno y balance preliminar — catálogo YESMAN BAKERY

**Versión:** 0.1  
**Fecha:** 22 de diciembre de 2026  
**Estado:** simulación de diseño; no aprobada, no implementada.  
**Rama:** `docs/catalogo-recetas-ficticias-v0-1`

## 1. Alcance y separación

Este análisis corresponde exclusivamente al juego YESMAN BAKERY / Telegram Mini App. La mantecada es la única receta real aportada para este proyecto. Las otras nueve recetas y todos los precios unitarios de esta simulación son propuestas ficticias para el juego.

Las cifras de este documento están expresadas en **monedas internas (🪙)**. No son pesos colombianos, no son precios de mercado y no representan $PAN. No se han usado para modificar el saldo ni la economía activa.

## 2. Precios unitarios internos propuestos

Para poder comparar recetas se asigna un precio ficticio a cada insumo. La unidad base se indica para evitar confusiones.

| Insumo | Precio interno | Unidad |
|---|---:|---|
| Harina de trigo | 5 | kg |
| Agua | 0,10 | litro |
| Azúcar | 4 | kg |
| Margarina | 12 | kg |
| Levadura seca | 2 | 12 g |
| Sal | 0,50 | kg |
| Huevo | 1 | unidad |
| Vainilla/esencia | 10 | 10 ml |
| Polvo de hornear | 1 | 10 g |
| Harina de maíz precocida | 4 | kg |
| Queso rallado | 10 | kg |
| Leche | 3 | litro |
| Aceite de fritura imputado | 4 | lote |
| Almidón de yuca | 5 | kg |
| Mermelada | 8 | kg |
| Azúcar pulverizada | 5 | kg |
| Fécula de maíz | 6 | kg |
| Galleta triturada | 4 | kg |
| Vaso y tapa | 0,50 | juego |

**Advertencia:** son valores de calibración del juego, elegidos para construir una primera simulación. No derivan de cotizaciones de proveedores ni de estadísticas de Colombia. Se pueden ajustar en bloque cuando se haga la calibración económica definitiva.

## 3. Costo de ingredientes por lote

Los costos se calcularon multiplicando la cantidad de cada ingrediente de la ficha maestra por el precio interno de la tabla anterior.

| Producto | Costo ingredientes |
|---|---:|
| Pan de la casa | 7,91 🪙 |
| Galletas caseras | 11,88 🪙 |
| Pan agridulce | 9,58 🪙 |
| Pan calentano | 13,43 🪙 |
| Churros | 7,55 🪙 |
| Pan de queso | 10,56 🪙 |
| Mantecada | 149,00 🪙 |
| Brazo de reina | 15,17 🪙 |
| Torta sencilla | 26,10 🪙 |
| Vasitos de crema | 20,66 🪙 |

En churros, el aceite está imputado como un costo por lote; no se modela recuperación ni reutilización del aceite. En postres, los vasos y tapas están incluidos como material de empaque.

## 4. Costo operativo provisional

El costo operativo agrupa energía, uso de equipo, mano de obra y limpieza. Se evita cobrar esos conceptos dos veces.

| Producto | Operación por lote | Motivo de diseño |
|---|---:|---|
| Pan de la casa | 8 🪙 | Referencia base heredada |
| Galletas caseras | 8 🪙 | Referencia del diseño preliminar |
| Pan agridulce | 8 🪙 | Proceso cercano al pan básico |
| Pan calentano | 9 🪙 | Más ingredientes y formado |
| Churros | 9 🪙 | Preparación y fritura |
| Pan de queso | 9 🪙 | Mezcla y formado |
| Mantecada | 16 🪙 | Lote grande y mayor carga de preparación |
| Brazo de reina | 10 🪙 | Batido, horneado, relleno y enrollado |
| Torta sencilla | 12 🪙 | Lote de mayor tamaño y horneado |
| Vasitos de crema | 10 🪙 | Cocción, porcionado y empaque |

Estos importes son hipótesis de balance. No son mediciones de energía, salarios ni costos reales.

## 5. Simulación de precio de pedido

Para comparar las recetas se prueba una regla sencilla: el precio de pedido cubre el costo total y deja aproximadamente 7 monedas netas por lote. El precio se redondea hacia arriba a una moneda entera.

| Producto | Ingredientes | Operación | Costo total | Precio de pedido de prueba | Neto por pedido |
|---|---:|---:|---:|---:|---:|
| Pan de la casa | 7,91 | 8 | 15,91 | 23 | +7,09 |
| Galletas caseras | 11,88 | 8 | 19,88 | 27 | +7,12 |
| Pan agridulce | 9,58 | 8 | 17,58 | 25 | +7,42 |
| Pan calentano | 13,43 | 9 | 22,43 | 30 | +7,57 |
| Churros | 7,55 | 9 | 16,55 | 24 | +7,45 |
| Pan de queso | 10,56 | 9 | 19,56 | 27 | +7,44 |
| Mantecada | 149,00 | 16 | 165,00 | 172 | +7,00 |
| Brazo de reina | 15,17 | 10 | 25,17 | 33 | +7,83 |
| Torta sencilla | 26,10 | 12 | 38,10 | 46 | +7,90 |
| Vasitos de crema | 20,66 | 10 | 30,66 | 38 | +7,34 |

**No son precios aprobados.** Esta tabla solo permite observar el comportamiento matemático de una regla común. No debe copiarse todavía al juego.

## 6. Problema importante: los lotes no tienen el mismo tamaño

El neto de aproximadamente 7 monedas por pedido no basta para declarar que las recetas están equilibradas, porque los lotes tienen rendimientos muy diferentes:

- Galletas: 20 unidades por lote.
- Pan de la casa: 20 unidades.
- Pan calentano: 16 unidades.
- Churros: 20 unidades.
- Pan de queso: 16 unidades.
- Mantecada: 92 porciones confirmadas.
- Brazo de reina: 12 porciones.
- Torta sencilla: 12 porciones.
- Vasitos de crema: 12 unidades.

Si un pedido de mantecada consume un lote de 92 porciones y paga solo 172 monedas, su resultado por porción es muy distinto al de un pedido de 12 postres. Además, si el inventario permite vender o usar las porciones sobrantes en otros pedidos, podría aparecer una duplicación de valor.

**Decisión necesaria antes del balance final:** definir si los pedidos se hacen por lote completo, por unidad o por una cantidad fija de porciones. La mantecada no debe entrar al tablero de pedidos con el mismo peso que un lote pequeño hasta resolverlo.

## 7. Simulación de perfiles: límite de demanda

Se conserva solo como hipótesis el límite global del modelo anterior: máximo de seis pedidos disponibles, con reposición gradual de uno cada cuatro horas tras completar un pedido. Desbloquear productos no aumenta el número de pedidos.

Si el resultado neto de cada pedido se mantiene cerca de 7 monedas, el resultado teórico sería:

| Perfil de actividad | Pedidos diarios completados | Neto aproximado diario | Neto aproximado en 30 días |
|---|---:|---:|---:|
| Casual | 1 | 7 🪙 | 210 🪙 |
| Frecuente | 3 | 21 🪙 | 630 🪙 |
| Intensivo | 6 | 42 🪙 | 1.260 🪙 |

Esta tabla no incluye dotaciones iniciales gratuitas, misiones, compras, mejoras, días de inactividad ni falta de ingredientes. Tampoco garantiza que los pedidos estén disponibles o que el jugador pueda completarlos. Es un techo de referencia para comparar la emisión de monedas.

## 8. Diferencia frente al balance económico que ya existía

El documento previo de Pan de la casa usaba 2 kg de harina por lote, 8 monedas de operación, costo total de 18 y venta por 25, con neto de 7 monedas. La ficha física nueva del catálogo propone 1 kg de harina, por lo que el costo de ingredientes calculado aquí es distinto.

El diseño anterior de Galletas también agrupaba ingredientes complementarios en un kit de 5 monedas; esta simulación los desglosa en harina, azúcar, margarina, huevo, vainilla, polvo de hornear y sal.

Por tanto, las cifras de este documento **no reemplazan ni actualizan** las simulaciones anteriores. Hay que elegir una versión de receta y recalcular antes de aprobar el balance. No modificar el juego ni los valores activos a partir de esta simulación.

## 9. Datos COP: investigación separada pendiente

La calibración real en COP debe mantenerse separada de las monedas internas. Los documentos de diseño anteriores mencionan Pereira como referencia geográfica, mientras que una búsqueda posterior encontró referencias de mercado de Cali. No se debe elegir una ciudad por la ubicación estimada del jugador: hay que definir qué mercado representa el mundo del juego.

Cuando se resuelva esa decisión, la investigación debe documentar para cada insumo: fuente, fecha de publicación, ciudad/mercado, unidad, rango de precio y si es precio mayorista, minorista o de proveedor. No convertir COP a monedas mediante una tasa automática.

## 10. Riesgos y controles que deben probarse

1. Un lote terminado solo puede entrar al inventario una vez.
2. Cada pedido consume exactamente la cantidad definida de inventario.
3. No se puede vender el mismo lote o pedido dos veces.
4. La cantidad de porciones restantes debe actualizarse correctamente.
5. Los pedidos de todos los productos comparten el mismo máximo global.
6. El desbloqueo de una receta no crea monedas, inventario ni pedidos por sí solo.
7. Los costos se reservan una sola vez al iniciar producción.
8. Los importes y cantidades deben quedar versionados para no cambiar retroactivamente una producción iniciada.
9. La mantecada requiere una prueba específica de inventario fraccionado por porción antes de habilitarse en pedidos.
10. Las operaciones simultáneas y solicitudes repetidas no pueden duplicar consumo, producción ni venta.

## 11. Recomendación

Antes de implementar cualquier receta:

1. Definir la unidad de pedido y de venta para cada producto.
2. Resolver especialmente las 92 porciones de mantecada.
3. Elegir si se conserva la receta física nueva de Pan de la casa o la ficha anterior de 2 kg de harina.
4. Reconciliar la ficha de Galletas con su diseño anterior de kit complementario.
5. Ajustar los precios unitarios ficticios y los costos operativos como conjunto.
6. Repetir las simulaciones con perfiles de actividad e inactividad.
7. Someter la propuesta a revisión antes de cualquier cambio en código o economía activa.

**Conclusión:** el primer costeo permite comparar ingredientes y operación, pero no basta para aprobar precios. La unidad de pedido y los rendimientos deben quedar definidos primero. No se modifica código, partida, economía activa, integración PAN, Supabase remoto ni despliegue.
