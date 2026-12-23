# Simulación comparativa de modelos de pedido — V0.1

**Fecha:** 22 de diciembre de 2026  
**Estado:** simulación matemática; no aprobada ni implementada.  
**Rama:** `docs/catalogo-recetas-ficticias-v0-1`  
**Fuente de datos:** costeo interno preliminar V0.1 y catálogo maestro V0.1.

## 1. Pregunta que resuelve

¿Qué ocurre con la economía si el pedido consume un lote completo, una fracción proporcional del lote o una sola unidad?

Se comparan tres modelos usando los costos, precios de prueba y rendimientos actuales. Todas las cifras son monedas ficticias del juego. No son COP ni valores aprobados.

## 2. Datos de partida

Los lotes tienen rendimientos diferentes: 12, 16, 20 o 92 unidades. El neto preliminar por lote está entre 7,00 y 7,90 monedas. El límite hipotético del tablero sigue siendo seis pedidos globales disponibles, con reposición de uno cada cuatro horas. Para simplificar, se modelan seis pedidos completados al día del mismo producto y se supone que hay inventario suficiente.

Este supuesto sirve para comparar; no predice la demanda real ni garantiza que seis pedidos estén disponibles cada día.

## 3. Escenario A — pedido por lote completo

Cada pedido consume el lote entero y paga el precio de pedido preliminar.

| Producto | Unidades por pedido | Neto por pedido | Neto con 6 pedidos |
|---|---:|---:|---:|
| Pan de la casa | 20 | 7,09 | 42,54 |
| Galletas caseras | 20 | 7,12 | 42,72 |
| Pan agridulce | 20 | 7,42 | 44,52 |
| Pan calentano | 16 | 7,57 | 45,42 |
| Churros | 20 | 7,45 | 44,70 |
| Pan de queso | 16 | 7,44 | 44,64 |
| Mantecada | 92 | 7,00 | 42,00 |
| Brazo de reina | 12 | 7,83 | 46,98 |
| Torta sencilla | 12 | 7,90 | 47,40 |
| Vasitos de crema | 12 | 7,34 | 44,04 |

**Lectura:** es el modelo más sencillo de controlar: cada pedido retira una producción completa y el neto diario se mantiene relativamente cerca entre productos. La desventaja es que un pedido de mantecada entrega 92 porciones, mucho más que los demás pedidos.

## 4. Escenario B — pedido de un cuarto de lote

Cada producto define su pedido como el 25 % de su rendimiento. Así se mantiene la misma cantidad de pedidos por lote: cuatro.

| Producto | Unidades por pedido (¼ lote) | Neto por pedido | Neto con 6 pedidos |
|---|---:|---:|---:|
| Pan de la casa | 5 | 1,773 | 10,64 |
| Galletas caseras | 5 | 1,780 | 10,68 |
| Pan agridulce | 5 | 1,855 | 11,13 |
| Pan calentano | 4 | 1,893 | 11,36 |
| Churros | 5 | 1,863 | 11,18 |
| Pan de queso | 4 | 1,860 | 11,16 |
| Mantecada | 23 | 1,750 | 10,50 |
| Brazo de reina | 3 | 1,958 | 11,75 |
| Torta sencilla | 3 | 1,975 | 11,85 |
| Vasitos de crema | 3 | 1,835 | 11,01 |

**Lectura:** equilibra mejor el número de pedidos que puede atender cada lote y el neto por pedido. En particular, el pedido de mantecada contiene 23 porciones, no cuatro. Requiere permitir inventario parcial y asegurar que cuatro pedidos retiren exactamente el lote sin dejar sobrantes.

Los importes son divisiones proporcionales. Si el juego solo permite monedas enteras, habrá que definir redondeo y distribuir los ajustes sin alterar el neto total del lote.

## 5. Escenario C — pedido de una sola unidad

Cada pedido consume una unidad y paga una fracción proporcional del precio preliminar del lote.

| Producto | Neto por unidad | Neto con 6 pedidos |
|---|---:|---:|
| Pan de la casa | 0,3545 | 2,13 |
| Galletas caseras | 0,3560 | 2,14 |
| Pan agridulce | 0,3710 | 2,23 |
| Pan calentano | 0,4731 | 2,84 |
| Churros | 0,3725 | 2,24 |
| Pan de queso | 0,4650 | 2,79 |
| Mantecada | 0,0761 | 0,46 |
| Brazo de reina | 0,6525 | 3,92 |
| Torta sencilla | 0,6583 | 3,95 |
| Vasitos de crema | 0,6117 | 3,67 |

**Lectura:** permite vender exactamente lo que se produce, pero el margen por pedido cae mucho y varía por producto. En mantecada el neto matemático por porción es especialmente pequeño. El sistema de moneda entera no podría pagar estos valores tal cual sin acumular fracciones o rediseñar precios.

## 6. Prueba de alerta — paquete fijo de cuatro unidades

Un paquete fijo de cuatro unidades no es equivalente a un cuarto de lote. En un lote de 92 porciones genera 23 paquetes, mientras que en un lote de 12 porciones genera tres paquetes y queda un problema de divisibilidad si no se permite una cantidad distinta.

Con los valores actuales, seis pedidos diarios de cuatro unidades dejarían aproximadamente:

| Producto | Neto con 6 paquetes de 4 |
|---|---:|
| Pan de la casa | 8,51 |
| Galletas caseras | 8,54 |
| Pan agridulce | 8,90 |
| Pan calentano | 11,36 |
| Churros | 8,94 |
| Pan de queso | 11,16 |
| Mantecada | 1,83 |
| Brazo de reina | 15,66 |
| Torta sencilla | 15,80 |
| Vasitos de crema | 14,68 |

**Conclusión:** no usar un tamaño fijo de paquete para todos los productos. Favorecería o perjudicaría productos solo por el rendimiento de su lote.

## 7. Comparación general

| Modelo | Simplicidad | Equidad entre lotes | Venta parcial | Riesgo principal |
|---|---|---|---|---|
| A. Lote completo | Alta | Alta en neto por pedido; baja en unidades entregadas | No | Pedidos de tamaños físicos muy distintos |
| B. Cuarto de lote | Media | Mejor entre productos | Sí | Redondeo, sobrantes y control de inventario parcial |
| C. Unidad individual | Media | No con los precios actuales | Sí | Margen pequeño, muchas operaciones y fracciones de moneda |
| Paquete fijo de 4 | Media | Baja | Sí | 92 porciones generan muchos más paquetes que 12 |

## 8. Recomendación de diseño

- **MVP conservador:** mantener el pedido por lote completo mientras se valida producción, inventario, cancelación y pago atómico.
- **Modelo candidato para la siguiente etapa:** probar pedidos proporcionales a un cuarto de lote. Es el que mejor mantiene una relación comparable entre pedidos por lote y neto por pedido, sin obligar a que todos los productos entreguen cuatro unidades.
- No aprobar aún la venta individual ni paquetes fijos.
- Antes de escoger el modelo B, simular una mezcla de productos en el tablero global, no solo seis pedidos del mismo producto.
- Definir redondeo de monedas, cantidades enteras, frecuencia de aparición, inventario máximo, tiempos de producción y comportamiento cuando hay inventario parcial.
- Recalcular después de resolver las discrepancias entre las fichas físicas de Pan de la casa/Galletas y sus simulaciones anteriores.

## 9. Límites y próximos controles

Esta comparación no contempla aún diferencias de empaque por pedido, costos adicionales por fraccionar, caducidad, almacenamiento, desperdicio, demanda ponderada ni tiempos de preparación por fracción. Por eso no basta para aprobar precios.

No se modifica código, interfaz, economía activa, partida, visuales aprobados, integración PAN, Supabase remoto ni despliegue. No se aprueban recetas, precios o tamaños comerciales. El documento queda como insumo para revisión.
