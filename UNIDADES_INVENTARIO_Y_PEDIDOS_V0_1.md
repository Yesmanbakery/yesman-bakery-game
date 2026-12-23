# Unidades de inventario y pedidos — propuesta V0.1

**Fecha:** 22 de diciembre de 2026  
**Estado:** propuesta de diseño pendiente de aprobación; no implementada.  
**Rama:** `docs/catalogo-recetas-ficticias-v0-1`  
**Alcance:** exclusivamente el juego YESMAN BAKERY / Telegram Mini App.

## 1. Objetivo

Separar tres conceptos que no deben confundirse:

1. **Lote de producción:** lo que fabrica una ejecución de la receta.
2. **Unidad de inventario:** la unidad física/jugable que se cuenta y almacena.
3. **Pedido comercial:** la cantidad exacta que un pedido retira del inventario y por la que paga una recompensa.

Esta separación es necesaria porque los lotes tienen rendimientos diferentes. La mantecada, única receta real del proyecto, produce 92 porciones confirmadas; las nueve recetas restantes son ficticias y sus rendimientos son propuestas de diseño.

## 2. Regla provisional recomendada para el MVP

**Un pedido consume exactamente un lote completo del producto solicitado.**

- La producción agrega al inventario todas las unidades del lote.
- El pedido muestra claramente cuántas unidades contiene.
- Al completar el pedido se descuentan todas esas unidades, una sola vez.
- El pago se acredita una sola vez.
- No se permiten ventas parciales, paquetes alternativos ni porciones sueltas en esta primera versión.
- Si el inventario no contiene el lote completo, el pedido no se puede completar.
- Cancelar o abandonar una revisión no consume inventario ni acredita monedas.

Esto significa que un pedido de mantecada consume las 92 porciones de un lote. No significa que 92 porciones sean una sola porción o una unidad física: el pedido representa el lote comercial completo para mantener la economía simple mientras se valida.

## 3. Tabla de unidades V0.1

| Producto | Unidad de inventario | Producción por lote | Cantidad retirada por pedido |
|---|---|---:|---:|
| Pan de la casa | pan | 20 panes | 20 panes |
| Galletas caseras | galleta | 20 galletas | 20 galletas |
| Pan agridulce | unidad | 20 unidades | 20 unidades |
| Pan calentano | unidad | 16 unidades | 16 unidades |
| Churros | churro | 20 churros | 20 churros |
| Pan de queso | unidad | 16 unidades | 16 unidades |
| Mantecada | porción | 92 porciones | 92 porciones |
| Brazo de reina | porción | 12 porciones | 12 porciones |
| Torta sencilla | porción | 12 porciones | 12 porciones |
| Vasitos de crema | vasito | 12 vasitos | 12 vasitos |

Los nombres y rendimientos de las nueve recetas ficticias son propuestas. La cantidad de 92 porciones de mantecada procede de la información confirmada para la receta real.

## 4. Consecuencia económica

Con el pedido consumiendo el lote completo, los precios de prueba del costeo preliminar siguen siendo comparables en una primera simulación por pedido:

| Producto | Costo total de lote | Precio de pedido de prueba | Neto de prueba |
|---|---:|---:|---:|
| Pan de la casa | 15,91 | 23 | +7,09 |
| Galletas caseras | 19,88 | 27 | +7,12 |
| Pan agridulce | 17,58 | 25 | +7,42 |
| Pan calentano | 22,43 | 30 | +7,57 |
| Churros | 16,55 | 24 | +7,45 |
| Pan de queso | 19,56 | 27 | +7,44 |
| Mantecada | 165,00 | 172 | +7,00 |
| Brazo de reina | 25,17 | 33 | +7,83 |
| Torta sencilla | 38,10 | 46 | +7,90 |
| Vasitos de crema | 30,66 | 38 | +7,34 |

**Estos precios siguen siendo cifras ficticias de simulación, no están aprobados y no deben copiarse al juego.** El hecho de que el neto por pedido sea parecido no demuestra que el valor por unidad sea igual. La mantecada entrega 92 porciones por pedido, por lo que su precio por porción es mucho menor. Esa diferencia puede ser intencional si se trata de un pedido de lote completo, pero debe ser visible para el jugador.

## 5. Por qué no habilitar todavía la venta fraccionada

Si un lote de mantecada se dividiera en paquetes de cuatro porciones, generaría 23 pedidos potenciales. Si cada uno dejara cerca de siete monedas netas, un solo lote podría producir aproximadamente 161 monedas de beneficio, frente a unos siete de los otros lotes bajo el modelo actual.

Por tanto, no basta con dividir el precio del lote entre 92 ni con mantener el mismo beneficio objetivo por paquete. La venta fraccionada exige recalcular en conjunto:

- tamaño del paquete y cantidad por pedido;
- precio y costo imputado por paquete;
- margen total de un lote completo;
- frecuencia y probabilidad de aparición de cada producto;
- límite global de pedidos y velocidad de reposición;
- capacidad de inventario y caducidad, si se incorpora más adelante.

No se recomienda escoger ahora un paquete de cuatro, seis, doce u otra cantidad sin una simulación completa.

## 6. Reglas de integridad que deberá cumplir la futura implementación

1. Cada lote terminado se acredita una sola vez.
2. La cantidad acreditada coincide exactamente con el rendimiento versionado de la receta.
3. Cada pedido tiene un producto y una cantidad inmutables al generarse.
4. Un pedido solo se completa si existe inventario suficiente.
5. La confirmación descuenta inventario y acredita monedas en una operación atómica.
6. Reintentos, doble toque o solicitudes simultáneas no duplican venta ni pago.
7. Cancelar una revisión no altera inventario ni saldo.
8. Un pedido completado no puede volver a completarse.
9. Los pedidos de los diez productos comparten el límite global; desbloquear recetas no aumenta la demanda.
10. Las recetas y cantidades de una producción iniciada quedan versionadas; una edición futura no cambia lotes ya producidos.
11. La interfaz debe mostrar la cantidad exacta que se entrega y el pago total antes de confirmar.
12. Los sobrantes no existen en este modelo inicial porque cada pedido retira un lote completo; si se aprueba venta parcial en el futuro, habrá que probar explícitamente los saldos fraccionados.

## 7. Evolución posterior: venta por unidades o paquetes

Después de validar el MVP, se podrá estudiar un modelo más flexible:

- El inventario conserva unidades individuales.
- Cada pedido solicita una cantidad comercial definida.
- Un lote puede atender varios pedidos.
- El balance se calcula por lote completo, no solo por pedido individual.
- La suma de los márgenes de todos los pedidos atendidos con un lote debe respetar el objetivo de emisión de monedas.
- Las porciones y paquetes deben ser múltiplos válidos y no pueden generar unidades de más.

Esta evolución requerirá una nueva simulación de perfiles casual, frecuente e intensivo, incluidos días sin actividad, y pruebas de concurrencia, cancelación y rollback antes de programarse.

## 8. Decisiones que permanecen pendientes

- Confirmar si el modelo de pedido por lote completo es aceptable para el MVP.
- Elegir la versión definitiva de Pan de la casa: la ficha ficticia actual de 1 kg de harina o la simulación antigua de 2 kg.
- Reconciliar la receta ficticia de Galletas con la simulación antigua que agrupaba ingredientes en un kit.
- Revisar los costos y precios ficticios después de fijar las fichas.
- Definir posteriormente si habrá venta parcial, paquetes y capacidad máxima de inventario.
- Definir la ciudad de referencia antes de investigar costos reales en COP; no inferirla de la ubicación del jugador.

## 9. Límites de esta propuesta

Este documento no modifica código, interfaz, visuales aprobados, economía activa, saldo, partida, despliegue, integración PAN ni Supabase remoto. No aprueba recetas ni precios y no autoriza implementación. Es una propuesta de diseño para revisión.
