# Matriz comparativa única de las nueve recetas ficticias — V0.1

**Fecha:** 23 de diciembre de 2026  
**Estado:** consolidación documental para decisión; ninguna ficha, cifra, estación, precio o regla está aprobada ni activa.  
**Alcance:** juego web YESMAN BAKERY / Telegram Mini App.  
**Separación:** la mantecada es la única receta real y queda fuera de esta matriz.

## 1. Cómo leer esta matriz

- Todas las monedas son unidades ficticias internas del juego (🪙), nunca COP ni PAN.
- Los costos usan los parámetros de `COSTEO_CONSOLIDADO_RECETAS_V0_2.md`; no son precios reales de Colombia.
- «Precio comparador» es únicamente `techo(costo total + 7)`. No es un precio aprobado, una recompensa activa ni una recomendación definitiva.
- El neto es una resta matemática del precio comparador menos costo total. El neto por unidad divide ese resultado entre el rendimiento del lote; el neto/min divide entre los minutos de juego propuestos.
- Los tiempos son parámetros de juego, no tiempos culinarios reales.
- Estaciones indicadas como propuestas de diseño, no existentes/habilitadas.

## 2. Matriz económica consolidada

| Producto | Rendimiento | Tiempo | Ingredientes y consumible | Operación | Costo total | Precio comparador | Neto/lote | Neto/unidad | Neto/min |
|---|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| Pan de la casa | 20 panes | 5 min | 7,905 | 8,000 | 15,905 | 23 | 7,095 | 0,3548 | 1,4190 |
| Galletas caseras | 20 galletas | 6 min | 11,881 | 8,000 | 19,881 | 27 | 7,119 | 0,3560 | 1,1865 |
| Pan agridulce | 20 panes | 7 min | 9,578 | 8,000 | 17,578 | 25 | 7,422 | 0,3711 | 1,0603 |
| Pan calentano | 16 piezas | 8 min | 13,434 | 9,000 | 22,434 | 30 | 7,566 | 0,4729 | 0,9458 |
| Churros | 20 churros | 8 min | 7,548 | 9,000 | 16,548 | 24 | 7,452 | 0,3726 | 0,9315 |
| Pan de queso | 16 piezas | 8 min | 10,5625 | 9,000 | 19,5625 | 27 | 7,4375 | 0,4648 | 0,9297 |
| Brazo de reina | 12 porciones | 12 min | 15,170 | 10,000 | 25,170 | 33 | 7,830 | 0,6525 | 0,6525 |
| Torta sencilla | 12 porciones | 15 min | 26,100 | 12,000 | 38,100 | 46 | 7,900 | 0,6583 | 0,5267 |
| Vasitos de crema | 12 vasitos | 10 min | 20,660* | 10,000 | 30,660 | 38 | 7,340 | 0,6117 | 0,7340 |

* En vasitos, los 20,660 incluyen 6,000 de 12 juegos de vaso+tapa. En churros, los 7,548 incluyen 4,000 de aceite imputado por lote. En pan de queso, se conserva la precisión de 10,5625 + 9 = 19,5625; los resúmenes anteriores redondean a tres decimales.

## 3. Estación y abastecimiento: propuestas y bloqueos

| Producto | Estación sugerida | Bloqueos o datos que faltan antes de activar |
|---|---|---|
| Pan de la casa | Horno | Aprobar ficha, 20 unidades y 5 min; usar receta/código nuevos, sin reutilizar el contrato histórico `BREAD_HOUSE`; corregir referencia textual al «kit» y no duplicar ingredientes; incorporar `ml`. |
| Galletas caseras | Horno | Aprobar ficha detallada de 500 g harina; no sumar el kit histórico; confirmar costo de vainilla; incorporar `ml`. |
| Pan agridulce | Horno | Aprobar cantidades, rendimiento y 7 min; confirmar catálogo de levadura/sal y abastecimiento; incorporar `ml`. |
| Pan calentano | Horno | Aprobar ficha y rendimiento; crear/reconciliar harina de maíz precocida y queso rallado; confirmar unidades y abastecimiento de leche; incorporar `ml`. |
| Churros | Freidora | Definir aceite como consumible imputado o inventario medido, nunca ambos; mantener operación excluyendo aceite si se cobra aparte; aprobar azúcar de cobertura separada en ficha; incorporar `ml`. |
| Pan de queso | Horno | Aprobar ficha; crear/reconciliar SKU de almidón de yuca y queso rallado; cerrar abastecimiento; incorporar `ml`. |
| Brazo de reina | Horno + porcionado | Confirmar salida de lote como 12 porciones inventariables; aprobar cantidades, mermelada, vainilla y tiempo; definir unidades de venta/inventario y abastecimiento. |
| Torta sencilla | Horno + porcionado | Confirmar salida de lote como 12 porciones inventariables; aprobar cantidades y tiempo; definir empaque/merma si aplica, sin inventarlos en el costo actual; incorporar `ml`. |
| Vasitos de crema | Estufa + enfriado | Descontar 12 juegos de vaso+tapa por lote; decidir si galleta triturada se compra lista o se fabrica como producto intermedio; confirmar estación de enfriado, esencia y unidades `ml`. |

## 4. Lectura de equilibrio: lo que los números sí y no dicen

### Lo que sí muestran

1. El neto por lote queda entre 7,095 y 7,900 🪙 porque el precio comparador se construyó precisamente como costo total + 7, redondeado hacia arriba. La similitud es consecuencia de la fórmula, no evidencia independiente de equilibrio.
2. El rendimiento cambia la recompensa por unidad: los lotes de 12 porciones muestran netos unitarios mayores que los lotes de 20 unidades, sin que eso signifique que cada porción sea más fácil o más valiosa para el jugador.
3. El neto/min varía mucho: de 0,5267 (torta) a 1,4190 (pan de la casa), una diferencia aproximada de 2,69 veces. Con los supuestos actuales, pan de la casa y galletas parecen más atractivos por minuto; torta y brazo de reina, menos.
4. Operación por minuto tampoco es uniforme: la auditoría documenta desde 0,80 hasta 1,60 🪙/min. No hay desglose por equipo/energía que justifique aún las diferencias.

### Lo que no demuestran

- No prueban rentabilidad real, demanda, precios de mercado, velocidad real de preparación ni preferencia de jugadores.
- No prueban que el producto con más neto/min deba recibir más pedidos.
- No contemplan aún de forma completa merma, empaque de todos los productos, capacidad por estación, colas, escasez de insumos ni comportamiento del marketplace.
- El costo de esencia (10 🪙/10 ml) es una hipótesis sensible, especialmente para galletas, brazo, torta y vasitos. En mantecada la esencia aproximada de 60 ml domina el escenario, pero esa receta real no se incorpora aquí.
- No es correcto convertir las monedas ficticias a COP ni usar estas tablas como costos de una panadería real.

## 5. Riesgo de especialización y reglas de equidad

Con la tabla actual, si los pedidos se asignaran libremente y los jugadores eligieran solo por neto/min, podría aparecer una preferencia por pan de la casa, galletas y pan agridulce. Eso podría concentrar producción, agotar ciertos insumos y hacer que los productos lentos parezcan castigos.

Recomendaciones de diseño (no aprobadas):
- Mantener el tablero global de máximo seis pedidos abiertos y el reloj global existente; más recetas deben diversificar opciones, no aumentar automáticamente la demanda.
- No asignar pedidos exclusivamente por neto/min ni obligar a especializarse en una receta.
- Probar rotación/mezcla de pedidos con límites transparentes y sin penalizar días de inactividad.
- Medir resultados por perfil casual, frecuente e intensivo, incluyendo días sin conexión, tiempos de espera, falta de insumos y valor neto acumulado.
- Separar el subsidio inicial gratuito de la rentabilidad recurrente después de comprar ingredientes.
- No convertir el +7 por lote en regla fija ni usar un tope temporal sin simulación y decisión explícita.

## 6. Decisiones pendientes agrupadas

**A. Fichas y unidades**
- Aprobar o corregir las nueve fórmulas ficticias, rendimientos y duraciones.
- Incorporar `ml` de forma aditiva y probar unidades sin convertir ml a gramos.
- Confirmar si brazo y torta generan 12 porciones inventariables por lote.

**B. Costos y consumibles**
- Revisar precio ficticio de vainilla/esencia y probar sensibilidad.
- Desglosar/justificar operación por estación y excluir doble conteo.
- Resolver aceite de churros.
- Confirmar empaque de vasitos y tratamiento de galleta triturada.
- Definir si habrá merma y cómo se mide.
- Confirmar precisión decimal compatible con wallet/ledger antes de usar fracciones.

**C. Abastecimiento y pedidos**
- Canonizar SKUs de harina de maíz, almidón de yuca, queso rallado, mermelada, fécula, galleta triturada y empaques.
- Definir paquetes de compra y unidades de inventario.
- Simular pedidos mixtos, rotación y escasez sin aumentar el tablero.
- Definir cómo impedir concentración injusta en los productos de mayor neto/min.

**D. Economía**
- Sustituir la fórmula comparadora costo + 7 por un modelo que evalúe conjuntamente esfuerzo, tiempo, dificultad, insumos, rendimiento y demanda.
- Simular presupuesto/emisión con perfiles distintos y escenarios de uso máximo.
- Medir fuentes y sumideros reales del juego antes de aprobar recompensas.

## 7. Recomendación de avance

No pedir todavía al usuario que elija precios o recompensas. Primero conviene cerrar los bloqueos que son decisiones de estructura, no de balance fino:

1. Mantener las nueve fichas como candidatas, sin activarlas.
2. Adoptar provisionalmente la convención de lote completo y, para brazo/torta, salida de 12 porciones por lote, sujeto a aprobación.
3. Resolver aceite, empaque y galleta triturada; canonizar los ingredientes faltantes.
4. Diseñar la unidad `ml` y la precisión decimal en una especificación técnica aislada, sin migrar ni tocar Supabase remoto.
5. Después construir una simulación comparativa de pedidos mixtos con recompensas variables, no un margen universal +7.

La mantecada permanece bloqueada y separada hasta confirmar sin inferencias la variante leche/agua, la identidad/cantidad de esencia y la presentación del lote.

## 8. Límites

Este documento es una consolidación de cálculos y propuestas existentes. No aprueba recetas, costos, precios, estaciones, recompensas ni cambios técnicos. No modifica el juego activo, la rama de preview, partida, economía, pedidos, marketplace, PAN, Supabase remoto ni despliegue. No se ejecutaron pruebas ni migraciones.
