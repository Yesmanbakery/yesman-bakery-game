# Simulación de compra individual frente a kits por especialización — V0.1

**Fecha:** 23 de diciembre de 2026  
**Proyecto:** YESMAN BAKERY, juego web / Telegram Mini App.  
**Rama:** `docs/catalogo-recetas-ficticias-v0-1`  
**Estado:** simulación documental de cantidades y experiencia; no aprobada ni implementada.

> Las nueve recetas son candidatas ficticias y no están activas. Los tamaños de paquetes son hipótesis. No se asignan precios nuevos, recompensas ni valor real. La mantecada queda fuera de esta simulación.

## 1. Objetivo

Comparar tres formas de abastecer a un jugador que se especializa en una receta, sin cambiar la dirección de producto acordada:

- **Compra individual:** el jugador compra paquetes de ingredientes por separado.
- **Kit completo de receta:** una compra entrega los ingredientes exactos para un lote.
- **Kit de reposición (top-up):** entrega solo las cantidades que le faltan al jugador para completar un lote, respetando el inventario que ya tiene.

La compra individual sigue siendo la vía principal. Los kits son una alternativa de comodidad, nunca un requisito ni una ruta exclusiva.

## 2. Límites y datos de entrada

- Se conserva la línea base existente: 120 monedas y 12.000 g de harina de trigo, como grants separados.
- La compra actual de harina sigue siendo la existente: 5 monedas/kg, entre 1 y 10 kg por operación. No se modifica ni se extrapola ese precio a otros ingredientes.
- Para otros insumos se usan solo tamaños candidatos de la matriz de paquetes: azúcar 500 g, margarina 500 g, huevos 6 u, polvo 50 g, sal 100 g, levadura 50 g, leche 1.000 ml, harina de maíz 1 kg, almidón de yuca 1 kg, queso 500 g, vainilla 50 ml, mermelada 250 g, fécula 500 g, galleta triturada 250 g y 12 juegos de vaso+tapa.
- Agua, aceite, esencia no identificada, azúcar pulverizada y otras identidades aún abiertas no se convierten en compras ficticias.
- Los sobrantes se conservan. No se modelan caducidad, merma, ventas, pedidos ni recompensas.
- No se asignan precios a los nuevos paquetes ni kits. Por tanto, no se puede calcular qué compra cabe dentro de las 120 monedas ni comparar saldos de forma honesta.

## 3. Escenarios de especialización

Se eligen tres casos con perfiles de abastecimiento claramente distintos. Cada escenario considera un lote por ciclo y después permite repetir la misma receta; no supone que el jugador deba fabricar otros productos.

| Especialización | Insumos principales por lote | Efecto de los 12 kg de harina iniciales |
|---|---|---|
| Pan de la casa | 1.000 g harina, 560 ml agua, 60 g azúcar, 50 g margarina, 12 g levadura, 18 g sal | Cubre hasta 12 lotes por harina; el agua y otros SKU siguen pendientes de política/alta. |
| Galletas caseras | 500 g harina, 180 g azúcar, 180 g margarina, 1 huevo, 5 ml vainilla, 5 g polvo, 2 g sal | Cubre hasta 24 lotes por harina; necesita compras de otros ingredientes. |
| Vasitos de crema | 1.500 ml leche, 180 g azúcar, 120 g fécula, 8 ml esencia no identificada, 180 g galleta triturada, 12 juegos vaso+tapa | No consume harina según la ficha; el grant de harina no ayuda a esta especialización. |

Las cantidades son las fichas candidatas documentadas, no recetas aprobadas. En vasitos, la identidad/compra de la esencia y la ruta de galleta triturada siguen bloqueadas.

## 4. Comparación funcional de los tres modelos

| Criterio | Compra individual | Kit completo | Kit de reposición |
|---|---|---|---|
| Control del jugador | Alto: elige cada SKU y paquete. | Medio: compra una receta completa. | Alto: el kit calcula solo lo faltante; el jugador decide comprarlo. |
| Uso de inventario existente | Natural: compra solo paquetes que necesita. | Riesgo de duplicar si se vende sin revisar stock. | Conserva el stock existente y cubre el déficit exacto. |
| Sobrantes | Dependen del tamaño de los paquetes; se comparten entre recetas. | Bajos para un lote si acredita cantidades exactas. | Bajos; solo acredita el déficit de ese lote. |
| Especialización | Flexible, pero puede exigir varias compras distintas al empezar. | Inicio sencillo para una receta elegida. | Inicio y reposición sencillos sin ignorar existencias. |
| Complejidad técnica | Catálogo y compra multi-SKU por paquete. | Expandir un paquete en varios SKU de forma atómica. | Además, leer/reservar stock de forma consistente y calcular déficit sin carrera. |
| Riesgo económico | Paquetes grandes pueden inmovilizar saldo. | Puede ocultar un precio agregado o convertirse en ventaja si tiene descuento. | Precio debe ser transparente y comparable con el coste de los faltantes. |

## 5. Resultado por especialización

### 5.1 Pan de la casa

- Con compra individual, el grant de harina cubre 12 lotes, pero no resuelve por sí solo el agua ni los demás ingredientes.
- Con un kit completo, el jugador recibiría los ingredientes de un lote, aunque ya tenga harina. Si el kit no descuenta el inventario existente, acumularía harina duplicada.
- Con un kit de reposición, el sistema detectaría que la harina ya está cubierta y ofrecería únicamente los ingredientes faltantes que tengan SKU, unidad y abastecimiento aprobados.
- No se puede calcular el número ni el coste de paquetes completos hasta resolver el agua y los precios de los demás insumos.

### 5.2 Galletas caseras

- El grant de harina cubre hasta 24 lotes por cantidad, mientras que la simulación anterior de nueve semanas mostró que un perfil regular de 27 lotes necesitaría 2 kg adicionales al consumir 13,5 kg.
- La compra individual permite compartir azúcar, margarina, huevos, polvo y sal con otras recetas; la vainilla solo se comparte con las recetas que realmente la declaran.
- El kit completo reduce pasos, pero podría volver a entregar harina que el jugador ya posee.
- El kit de reposición puede cubrir solo los déficits de cada ingrediente y preservar el inventario compartido.
- La cantidad exacta de paquetes por horizonte depende de la frecuencia de lotes y de los SKU/precios que se aprueben.

### 5.3 Vasitos de crema

- El grant de harina no aporta capacidad productiva a esta especialización.
- La compra individual permite adquirir leche, fécula, galleta triturada y empaques por separado, pero varios SKU aún no tienen contrato operativo.
- El kit completo simplificaría la primera compra, pero debe incluir únicamente ingredientes cuya identidad y ruta estén cerradas; no debe esconder la decisión pendiente sobre la esencia o la galleta triturada.
- El kit de reposición sería el más cuidadoso con sobrantes: descuenta del contenido anunciado lo que ya existe en inventario y acredita solo el faltante.
- No se debe asignar pedido de vasitos hasta que sus SKU, unidades, abastecimiento y producción estén funcionales.

## 6. Diseño recomendado para seguir evaluando

**Mantener los tres niveles con esta jerarquía:**

1. Compra individual como sistema base y siempre disponible.
2. Kits completos opcionales para facilitar el inicio de una receta, solo si el inventario no se duplica y el contenido se muestra claramente.
3. Kit de reposición opcional como experiencia preferible cuando el jugador ya tiene inventario parcial: acredita exactamente lo que falta, no un paquete abstracto.

Reglas comunes:

- El kit se descompone en los mismos SKU/unidades que consumiría la receta.
- El inventario resultante debe ser idéntico al que produciría una compra equivalente por ingredientes.
- El kit no crea una receta desbloqueada, no concede prioridad de pedidos y no aumenta recompensas.
- El jugador puede rechazar el kit y comprar ingredientes individualmente.
- Los sobrantes se conservan y pueden usarse en otras recetas.
- El precio, contenido y versión los determina el servidor; el cliente no puede enviar cantidades o precios arbitrarios.
- La compra debe ser atómica, idempotente y segura ante doble toque o concurrencia.
- Si se calcula un kit de reposición, el cálculo y el débito/acreditación deben protegerse frente a que otra compra o producción cambie el inventario entre lectura y confirmación.

Esta es una recomendación de diseño para la siguiente simulación, no una aprobación de implementación ni de composición o precio.

## 7. Qué falta para comparar el mismo presupuesto inicial

La condición de “mismo presupuesto” queda parcialmente preparada, pero no puede resolverse en monedas sin inventar precios. Para una comparación económica válida se necesitan:

1. SKU definitivos y unidades, incluida la decisión sobre agua, esencia, galleta triturada, azúcar pulverizada y aceite.
2. Tamaños de paquetes aprobados.
3. Precios internos de cada paquete individual.
4. Regla de precio de kit: suma de equivalentes individuales o precio agregado sin descuento; cualquier descuento requeriría una decisión explícita.
5. Confirmar si el presupuesto de comparación será únicamente la billetera inicial actual de 120 monedas o si se medirá un presupuesto adicional idéntico para pruebas. No se cambia el grant real para ejecutar esta simulación.

Cuando existan esos datos, comparar por jugador y horizonte: lotes abastecibles, gasto, saldo restante, compras, sobrantes por SKU, recetas accesibles y momentos de bloqueo por falta de stock. Mantener perfiles ocasional, regular y frecuente y especializaciones separadas, no solo un promedio general.

## 8. Consecuencias para pedidos

La compra de un kit no debe convertir automáticamente una receta en elegible. Para recibir pedidos, la receta todavía debe estar aprobada, desbloqueada, tener SKU/unidades válidos y disponer de rutas de compra y producción funcionales.

La falta temporal de stock puede resolverse comprando ingredientes o un kit; no debe confundirse con un bloqueo de receta. Si falta un SKU, una unidad o un endpoint de producción, el producto no puede entrar al conjunto de asignación.

Las reglas históricas de `BREAD_HOUSE` se mantienen intactas: seis pedidos iniciales, máximo seis abiertos, reloj global de cuatro horas y como máximo una reposición materializada por consulta.

## 9. Decisiones que siguen abiertas

- Aprobar las nueve fichas ficticias y sus rendimientos.
- Cerrar SKU/unidades y los casos especiales de agua, aceite, esencia, azúcar pulverizada, galleta triturada y empaque.
- Confirmar tamaños de paquetes.
- Definir precios internos individuales y regla de precio de kits.
- Elegir si el kit completo, el kit de reposición o ambos estarán disponibles.
- Validar las pruebas de inventario parcial, stock suficiente, stock cero, concurrencia e idempotencia.
- Aprobar por separado la política de pedidos y recompensas.

## 10. Límites y resultado

La comparación cuantitativa de cantidades muestra que un kit exacto puede evitar sobrantes de paquete, mientras que la compra individual facilita compartir ingredientes y elegir qué reponer. El kit de reposición puede combinar ambas ventajas, pero exige un contrato transaccional más cuidadoso.

No hay base suficiente para afirmar cuál modelo es más barato o cabe dentro de 120 monedas: faltan precios de los nuevos insumos y decisiones de catálogo. No se inventan cifras para llenar ese vacío.

No se modificó código, UI, rama preview, partida, base de datos, economía activa, marketplace, Supabase remoto, PAN ni PR #59. No se ejecutaron pruebas o migraciones. No hubo merge ni despliegue.
