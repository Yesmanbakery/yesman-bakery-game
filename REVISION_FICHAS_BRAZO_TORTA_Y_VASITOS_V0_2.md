# Revisión de fichas: brazo de reina, torta sencilla y vasitos de crema — V0.2

**Fecha:** 23 de diciembre de 2026  
**Estado:** revisión documental preliminar. No se aprueban recetas, costos, precios, SKUs, presentaciones ni recompensas.  
**Proyecto:** juego YESMAN BAKERY / Telegram Mini App. Las tres fichas son ficticias y exclusivas del juego.

## 1. Criterio

Se contrastaron el catálogo maestro V0.1, el costeo consolidado V0.2 y las matrices de unidades y reconciliación. Todos los importes son monedas internas ficticias (🪙), no COP, precios de mercado ni PAN.

Los precios de pedido que aparecen abajo son solo comparadores matemáticos del documento de costeo: redondear hacia arriba el costo total más 7 monedas. No son recompensas aprobadas ni precios activos.

## 2. Brazo de reina — ficha ficticia

**Lote culinario propuesto:** 1 rollo que se divide en 12 porciones.  
**Tiempo de juego del catálogo:** 12 minutos.  
**Estación sugerida:** horno y preparación/porcionado; la estación exacta y sus capacidades requieren validación.

| Ingrediente | Cantidad por lote | Costo interno |
|---|---:|---:|
| Harina de trigo | 180 g | 0,900 |
| Azúcar | 180 g | 0,720 |
| Huevos | 6 unidades | 6,000 |
| Polvo de hornear | 4 g | 0,400 |
| Vainilla | 5 ml | 5,000 |
| Mermelada de fruta | 250 g | 2,000 |
| Azúcar pulverizada | 30 g | 0,150 |
| **Ingredientes** | | **15,170** |
| Operación estimada | | **10,000** |
| **Costo total** | | **25,170** |

**Precio de pedido de prueba por lote:** 33 🪙.  
**Neto aritmético por lote:** 7,830 🪙.  
**Costo equivalente por porción:** 2,0975 🪙.  
**Ingreso equivalente por porción:** 2,7500 🪙.  
**Neto equivalente por porción:** 0,6525 🪙.  
**Neto por minuto de producción:** 0,6525 🪙.

**Códigos propuestos:** receta `BRAZO_REINA_V1`; producto `BRAZO_REINA_PORTION`. No se ha confirmado que existan en la base de datos.

### Unidad de salida recomendada

La ficha culinaria produce un rollo, pero el catálogo ya expresa su rendimiento como 12 porciones. Para que el jugador pueda vender y gestionar cantidades pequeñas sin partir físicamente un rollo en el sistema, la propuesta es que el lote fabrique 12 unidades de inventario tipo porción. El lote debe seguir siendo indivisible durante la producción; el resultado se registra como 12 porciones al completarse.

Esto requiere aprobación de producto y no debe confundirse con habilitar 12 pedidos automáticamente ni multiplicar la demanda. El precio comparador de 33 corresponde al lote completo; no se debe asignar 33 a cada porción.

## 3. Torta sencilla — ficha ficticia

**Lote culinario propuesto:** 1 torta que se divide en 12 porciones.  
**Tiempo de juego del catálogo:** 15 minutos.  
**Estación sugerida:** horno y preparación/porcionado; la estación exacta y sus capacidades requieren validación.

| Ingrediente | Cantidad por lote | Costo interno |
|---|---:|---:|
| Harina de trigo | 500 g | 2,500 |
| Azúcar | 400 g | 1,600 |
| Margarina | 300 g | 3,600 |
| Huevos | 6 unidades | 6,000 |
| Leche | 300 ml | 0,900 |
| Polvo de hornear | 15 g | 1,500 |
| Vainilla | 10 ml | 10,000 |
| **Ingredientes** | | **26,100** |
| Operación estimada | | **12,000** |
| **Costo total** | | **38,100** |

**Precio de pedido de prueba por lote:** 46 🪙.  
**Neto aritmético por lote:** 7,900 🪙.  
**Costo equivalente por porción:** 3,1750 🪙.  
**Ingreso equivalente por porción:** 3,8333 🪙.  
**Neto equivalente por porción:** 0,6583 🪙.  
**Neto por minuto de producción:** 0,5267 🪙.

**Códigos propuestos:** receta `TORTA_SENCILLA_V1`; producto `TORTA_PORTION`. Son propuestas, no registros confirmados.

### Unidad de salida recomendada

Aplicar el mismo criterio del brazo de reina: un trabajo produce una torta y, al completarse, registra 12 porciones en inventario. El precio comparador de 46 corresponde al lote completo y no a cada porción. No incluir decoración, cobertura ni empaque porque no están en la ficha actual; tampoco inventar sus costos.

El tiempo de 15 minutos es un parámetro del juego, no un tiempo culinario real validado.

## 4. Vasitos de crema — ficha ficticia

**Lote propuesto:** 12 vasitos.  
**Tiempo de juego del catálogo:** 10 minutos.  
**Estación sugerida:** preparación, enfriado y empaque; no se debe asumir que la receta ocupa el horno.

| Ingrediente / empaque | Cantidad por lote | Costo interno |
|---|---:|---:|
| Leche | 1.500 ml | 4,500 |
| Azúcar | 180 g | 0,720 |
| Fécula de maíz | 120 g | 0,720 |
| Esencia de vainilla | 8 ml | 8,000 |
| Galleta triturada | 180 g | 0,720 |
| Vasos y tapas | 12 juegos | 6,000 |
| **Ingredientes y empaque** | | **20,660** |
| Operación estimada | | **10,000** |
| **Costo total** | | **30,660** |

**Precio de pedido de prueba por lote:** 38 🪙.  
**Neto aritmético por lote:** 7,340 🪙.  
**Costo equivalente por vasito:** 2,5550 🪙.  
**Ingreso equivalente por vasito:** 3,1667 🪙.  
**Neto equivalente por vasito:** 0,6117 🪙.  
**Neto por minuto de producción:** 0,7340 🪙.

**Códigos propuestos:** receta `POSTRE_VASITO_V1`; producto `DESSERT_CUP`; empaque `CUP_AND_LID_SET`. Deben reconciliarse con el catálogo canónico antes de cualquier implementación.

### Tratamiento del empaque

La ficha contempla 12 juegos de vaso+tapa y su costo ya está incluido en los 20,660 🪙 de ingredientes y empaque. La propuesta es descontar un juego por cada vasito fabricado, es decir, 12 unidades de empaque por lote. El costo operativo de 10 🪙 no debe volver a incluir esos empaques.

La galleta triturada necesita una decisión de abastecimiento: confirmar si se compra como ingrediente ya triturado o si se obtiene de una receta/proceso de transformación. El costo actual de 0,720 🪙 presupone un insumo valorizado a 4 🪙/kg; no documenta todavía el proceso de trituración ni una eventual merma. No cobrar a la vez galleta comprada y proceso de trituración sin justificar ambos costos.

## 5. Comparación de balance entre las tres fichas

| Indicador | Brazo de reina | Torta sencilla | Vasitos de crema |
|---|---:|---:|---:|
| Salida por lote | 12 porciones | 12 porciones | 12 vasitos |
| Tiempo de juego | 12 min | 15 min | 10 min |
| Costo total | 25,170 | 38,100 | 30,660 |
| Precio comparador por lote | 33 | 46 | 38 |
| Neto aritmético por lote | 7,830 | 7,900 | 7,340 |
| Neto equivalente por unidad | 0,6525 | 0,6583 | 0,6117 |
| Neto por minuto | 0,6525 | 0,5267 | 0,7340 |

Los tres lotes tienen netos cercanos porque se ha aplicado la misma regla de comparación costo + 7. Pero el rendimiento no hace que sus unidades tengan el mismo valor, y el tiempo cambia mucho el resultado por minuto. Con estos parámetros, los vasitos tienen el mayor neto por minuto y la torta el menor. No significa que debamos reducir o aumentar recompensas inmediatamente: hay que validar abastecimiento, estación, trabajo efectivo, tiempos de enfriado, capacidad y demanda.

La diferencia de esencia es especialmente importante: 5 ml cuestan 5 🪙, 8 ml cuestan 8 🪙 y 10 ml cuestan 10 🪙 bajo el parámetro ficticio de 10 🪙 por 10 ml. La esencia representa una fracción alta del costo de estas fichas. No se debe presentar ese parámetro como precio real ni asumir que la esencia está validada.

## 6. Unidades, inventario y abastecimiento

- Las tres recetas requieren `grams`, `ml` y `units`; la unidad `ml` todavía necesita una ampliación técnica aditiva y pruebas locales aisladas.
- No convertir ml a gramos ni inferir densidades.
- Brazo de reina y torta: propuesta de registrar 12 porciones al terminar el lote, manteniendo un solo trabajo de producción.
- Vasitos: registrar 12 unidades y descontar 12 juegos de empaque, uno por unidad.
- La esencia debe tener un SKU y precio interno coherentes, pero el precio actual es un supuesto de simulación que necesita sensibilidad.
- Galleta triturada requiere resolver si es ingrediente comprado o producto intermedio fabricado.
- No están aprobados tamaños ni precios de paquetes de compra, ni el catálogo completo de insumos.
- No se debe añadir empaque a brazo de reina o torta sin que exista una ficha y un costo explícitos.

## 7. Reglas de pedidos y economía sugeridas

1. Mantener cada lote como un único trabajo de producción.
2. Para brazo de reina y torta, considerar que el lote terminado genera 12 porciones inventariables. Un pedido podría retirar una o varias porciones solo después de aprobar una política de pedidos y recompensas por unidad; no habilitarlo por inferencia.
3. Para vasitos, la unidad natural de inventario es un vasito terminado, con su empaque ya consumido.
4. Mantener seis pedidos abiertos como máximo y el reloj global de reposición actual; añadir productos debe diversificar los pedidos existentes, no aumentar el total de demanda.
5. No penalizar desconexión ni inactividad.
6. No elegir siempre la receta con mayor neto por minuto. Usar rotación y mezcla controlada, con límites de demanda y abastecimiento.
7. Evitar doble conteo de empaque, esencia, galleta triturada y operación.
8. Evaluar economía por lote, unidad, minuto, perfil de actividad y disponibilidad de insumos, no solo por el neto nominal del pedido.

## 8. Bloqueos antes de aprobar

- Aprobar o corregir las fichas y rendimientos.
- Confirmar si brazo de reina y torta almacenan porciones o el producto entero; se recomienda salida de 12 porciones por lote.
- Confirmar SKU y consumo de 12 juegos de vaso+tapa por lote.
- Decidir el origen y costeo de la galleta triturada.
- Revisar el precio ficticio de esencia y el costo operativo sin doble conteo.
- Definir paquetes de abastecimiento y precios internos.
- Resolver `ml` con migración aditiva y pruebas locales, sin tocar Supabase remoto.
- Simular pedidos mixtos, faltantes, perfiles casuales/frecuentes/intensivos y días de inactividad.
- Validar que el enfriado/porcionado de postres no cree una cola o capacidad irreal.

## 9. Límites de esta revisión

Esta revisión no aprueba ni activa recetas, productos, costos, precios, inventario, estaciones, pedidos o recompensas. No modifica código activo, preview, partida, economía activa, marketplace, PR #59, Supabase remoto, PAN ni despliegue. No se ejecutaron pruebas de producción ni pruebas culinarias. Las cifras son cálculos documentales con parámetros ficticios ya existentes.

**Siguiente paso:** consolidar las nueve recetas ficticias en una matriz comparativa única, marcar los bloqueos comunes y preparar una propuesta de decisiones concreta antes de cualquier especificación técnica.
