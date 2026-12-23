# Matriz de reconciliación de productos, unidades y presentaciones — V0.1

**Fecha:** 22 de diciembre de 2026  
**Estado:** documento de preparación; no aprobado ni implementado.  
**Rama:** `docs/catalogo-recetas-ficticias-v0-1`  
**Proyecto:** exclusivamente YESMAN BAKERY, juego web / Telegram Mini App.

## Confirmación del catálogo — 23 de diciembre de 2026

El usuario confirmó que los nueve productos ficticios se mantienen como candidatos del juego. Esta confirmación no aprueba cantidades, rendimientos, costos, precios, unidades de salida ni reglas de pedido. La mantecada continúa siendo la única receta real. Ningún producto nuevo queda habilitado en el juego activo.
## 1. Propósito y límites

Este documento reúne en una sola matriz el catálogo de diez productos, la auditoría de diferencias, las unidades de inventario y el costeo preliminar. Su finalidad es identificar qué datos son coherentes, cuáles son propuestas y cuáles bloquean una futura implementación.

- La **mantecada es la única receta real** aportada para este juego.
- Las otras nueve recetas son fórmulas ficticias de diseño. No son fórmulas comerciales ni se deben importar de otros proyectos.
- Los costos, precios, tiempos y códigos nuevos son propuestas o simulaciones, no valores aprobados.
- No se modifica el juego activo, la partida, la interfaz, Supabase, el marketplace, PAN ni el despliegue.
- Esta matriz no autoriza migraciones, siembra de datos ni activación de recetas.

## 2. Convenciones de estado

| Estado | Significado |
|---|---|
| **Confirmado** | Dato explícito ya aportado o comportamiento histórico verificado en la auditoría. |
| **Propuesta documental** | Valor de diseño presente en los documentos, aún no aprobado. |
| **Ambiguo / pendiente** | Hay más de una interpretación válida o falta un dato esencial. |
| **Bloqueado para implementación** | No debe convertirse en código o datos activos hasta resolver la decisión indicada. |

Los códigos de receta y SKU de salida que aparecen abajo son nombres de trabajo. No se afirma que existan en la base de datos.

## 3. Matriz maestra de los diez productos

Los códigos de salida propuestos son deliberadamente distintos de los códigos de receta. La unidad técnica sugerida para producto terminado es `units`; la etiqueta comercial indica qué representa cada unidad.

| # | Producto | Código de receta propuesto | SKU de salida propuesto | Lote / rendimiento | Unidad de inventario propuesta | Tiempo de juego | Costo total simulado por lote* | Estado principal |
|---|---|---|---|---|---|---:|---:|---|
| 1 | Pan de la casa | `BREAD_HOUSE_GAME_V1` | `HOUSE_BREAD_PIECE` | 20 panes | 20 panes (`units`) | 5 min | 15,905 🪙 | Bloqueado: colisión semántica con `BREAD_HOUSE` histórico |
| 2 | Galletas caseras | `COOKIES_HOME_V1` | `HOME_COOKIE` | 20 galletas | 20 galletas (`units`) | 6 min | 19,881 🪙 | Bloqueado: resolver ficha física frente a kit antiguo |
| 3 | Pan agridulce | `SWEET_BREAD_V1` | `SWEET_BREAD_PIECE` | 20 unidades | 20 unidades (`units`) | 7 min | 17,578 🪙 | Propuesta documental; costeo preliminar coherente |
| 4 | Pan calentano | `PAN_CALENTANO_V1` | `PAN_CALENTANO_PIECE` | 16 unidades | 16 unidades (`units`) | 8 min | 22,434 🪙 | Propuesta documental; costeo preliminar coherente |
| 5 | Churros | `CHURROS_V1` | `CHURRO_PIECE` | 20 churros | 20 churros (`units`) | 8 min | 16,548 🪙 | Bloqueado: confirmar tratamiento del aceite |
| 6 | Pan de queso | `CHEESE_BREAD_V1` | `CHEESE_BREAD_PIECE` | 16 unidades | 16 unidades (`units`) | 8 min | 19,563 🪙 | Propuesta documental; costeo preliminar coherente |
| 7 | Mantecada | `MANTECADA_V1` | `MANTECADA_PORTION` | 92 porciones | 92 porciones (`units`) | 10 min | 165,00 🪙 leche / 162,10 🪙 agua | Bloqueado: variante de líquido y esencia aproximada |
| 8 | Brazo de reina | `BRAZO_REINA_V1` | `BRAZO_REINA_PORTION` | 1 rollo / 12 porciones | 12 porciones (`units`) | 12 min | 25,170 🪙 | Bloqueado: rollo completo o porciones como unidad de lote |
| 9 | Torta sencilla | `TORTA_SENCILLA_V1` | `TORTA_PORTION` | 1 torta / 12 porciones | 12 porciones (`units`) | 15 min | 38,100 🪙 | Bloqueado: torta completa o porciones como unidad de lote |
| 10 | Vasitos de crema | `POSTRE_VASITO_V1` | `DESSERT_CUP` | 12 vasitos | 12 vasitos (`units`) | 10 min | 30,66 🪙 | Propuesta documental; presentación de empaque pendiente |

*Importes ficticios de la simulación V0.2, no COP ni precios reales. Para mantecada se muestran dos escenarios sin elegir entre ellos. Los costos de operación incluidos son estimaciones de juego. No aprobar ni cargar estos importes al servidor.

## 4. Reconciliación de fichas e ingredientes

Las cantidades siguientes reflejan las fichas del catálogo maestro. Son propuestas para las nueve recetas ficticias y no deben confundirse con recetas reales.

### 4.1 Productos de panadería

| Producto | Ingredientes por lote según ficha | Unidad canónica que necesitaría el inventario | Observación |
|---|---|---|---|
| Pan de la casa | Harina 1.000 g; agua 560 ml; azúcar 60 g; margarina 50 g; levadura seca 12 g; sal 18 g | `grams`, `ml` | La simulación anterior usaba 2 kg de harina y un costo más simple. No mezclar ambas fichas. |
| Galletas caseras | Harina 500 g; azúcar 180 g; margarina 180 g; huevo 1; vainilla 5 ml; polvo de hornear 5 g; sal 2 g | `grams`, `ml`, `units` | La demo antigua usaba 1 kg de harina y un kit de complementos. No sumar el kit a esta lista. |
| Pan agridulce | Harina 1.000 g; agua 500 ml; azúcar 140 g; margarina 80 g; levadura seca 12 g; sal 15 g; huevo 1 | `grams`, `ml`, `units` | Ficha ficticia; costo calculado con la tabla interna V0.2. |
| Pan calentano | Harina de maíz 700 g; harina de trigo 300 g; queso rallado 350 g; leche 450 ml; margarina 80 g; huevos 2; azúcar 30 g; polvo de hornear 12 g; sal 8 g | `grams`, `ml`, `units` | Ficha ficticia; verificar catálogo de todos los insumos antes de activar. |
| Churros | Harina 500 g; agua 650 ml; margarina 40 g; azúcar 25 g; sal 6 g; aceite imputado 1 lote; azúcar de cobertura 100 g | `grams`, `ml`; aceite aún sin unidad resuelta | El aceite se calculó como costo consumible por lote. No está definido como inventario reutilizable. |
| Pan de queso | Almidón de yuca 600 g; queso rallado 350 g; leche 180 ml; huevos 2; margarina 60 g; polvo de hornear 8 g; sal 5 g | `grams`, `ml`, `units` | Ficha ficticia; costo calculado con la tabla interna V0.2. |

### 4.2 Mantecada — única receta real

| Ingrediente | Cantidad aportada | Unidad / estado |
|---|---:|---|
| Harina | 2 kg | 2.000 g; cantidad confirmada |
| Azúcar | 2 kg | 2.000 g; cantidad confirmada |
| Margarina | 2 kg | 2.000 g; cantidad confirmada |
| Huevos | 40 | 40 unidades; cantidad confirmada |
| Polvo de hornear | 40 g | Cantidad confirmada |
| Esencia | aproximadamente 60 ml | Cantidad aproximada; no convertir en exacta |
| Leche/agua | 1 litro | Alternativa sin resolver; no escoger leche ni agua |

**Rendimiento aportado:** 92 porciones.  
**Pendiente:** tamaño/peso de porción, presentación de venta y definición de cómo se representará el líquido alternativo y la cantidad aproximada de esencia en una receta versionada. No inferir molde, proceso, temperatura ni tiempo culinario real. Los 10 minutos son solo tiempo del juego.

### 4.3 Pastelería y postres

| Producto | Ingredientes por lote según ficha | Unidad canónica que necesitaría el inventario | Observación |
|---|---|---|---|
| Brazo de reina | Harina 180 g; azúcar 180 g; huevos 6; polvo de hornear 4 g; vainilla 5 ml; mermelada 250 g; azúcar pulverizada 30 g | `grams`, `ml`, `units` | La ficha produce un rollo que se divide en 12 porciones; decidir cuál es la unidad fabricada y almacenada. |
| Torta sencilla | Harina 500 g; azúcar 400 g; margarina 300 g; huevos 6; leche 300 ml; polvo de hornear 15 g; vainilla 10 ml | `grams`, `ml`, `units` | La ficha produce una torta que se divide en 12 porciones; decidir unidad de salida. |
| Vasitos de crema | Leche 1.500 ml; azúcar 180 g; fécula de maíz 120 g; vainilla 8 ml; galleta triturada 180 g; vasos y tapas 12 juegos | `grams`, `ml`, `units` | El empaque forma parte de la receta. Confirmar si cada juego es consumible por vasito y su código de inventario. |

## 5. Presentación comercial y pedido: propuesta coherente, aún no aprobada

El documento de unidades V0.1 propone que cada pedido consuma un lote completo. Aplicado literalmente, los pedidos representarían:

| Producto | Presentación que retiraría un pedido completo | ¿Pedido por lote aprobado? |
|---|---|---|
| Pan de la casa | 20 panes | No |
| Galletas caseras | 20 galletas | No |
| Pan agridulce | 20 unidades | No |
| Pan calentano | 16 unidades | No |
| Churros | 20 churros | No |
| Pan de queso | 16 unidades | No |
| Mantecada | 92 porciones | No |
| Brazo de reina | 12 porciones | No |
| Torta sencilla | 12 porciones | No |
| Vasitos de crema | 12 vasitos | No |

La propuesta simplifica la entrega y evita sobrantes, pero todavía no se ha aprobado. Tampoco autoriza venta parcial, paquetes de cinco, venta por unidad, ni división posterior del inventario.

**Riesgo económico identificado:** dividir la mantecada en varios pedidos manteniendo cerca de +7 monedas netas por pedido puede multiplicar el margen de un solo lote. El modelo comercial debe limitar el margen total por lote y simular la frecuencia de pedidos antes de habilitar fracciones.

## 6. Reconciliación de unidades y abastecimiento

### Unidades técnicas existentes

La auditoría del esquema actual encontró restricciones que admiten `grams` y `units` en:
- `player_inventory.unit`;
- `recipe_ingredients.unit`;
- `production_job_inputs.unit`.

El modelo genérico compara la unidad del ingrediente con la del inventario. Por tanto, los líquidos medidos en ml no pueden activarse de forma segura con el esquema actual.

### Ampliación necesaria, solo propuesta

- Añadir `ml` a las tres restricciones de unidad mediante una migración aditiva independiente.
- Mantener intactos `grams` y `units` y todos los registros históricos.
- No convertir ml a gramos ni aplicar densidades implícitas.
- Mantener la unidad comercial visible (pan, galleta, porción, vasito) como etiqueta del SKU, separada de la unidad técnica `units`.
- Definir catálogo de insumos y paquetes cerrados de compra. Tamaños y precios de paquetes aún no están aprobados.
- El servidor debe decidir contenido, unidad y precio del paquete; no aceptar estos valores como autoritativos desde el cliente.
- La compra debe descontar monedas, aumentar inventario y registrar ledger de forma atómica e idempotente.
- Reservar ingredientes consume inventario; no vuelve a cobrar el precio de compra.

### Presentaciones de compra pendientes

No hay aún un catálogo aprobado de paquetes para harina, azúcar, margarina, huevos, leche, agua, levadura, queso, almidón, esencias, empaques y demás insumos. Los ejemplos de paquetes de 1 kg, 1 litro, 6 huevos o 100 ml son ejemplos de diseño, no decisiones.

## 7. Conflictos y decisiones bloqueantes

| Prioridad | Tema | Conflicto / brecha | Resolución necesaria antes de implementar |
|---|---|---|---|
| Alta | Pan de la casa | `BREAD_HOUSE` histórico significa 2.000 g harina, 8 monedas, 300 s y 1 unidad. La ficha ficticia propone 1.000 g y 20 panes. | Preservar el histórico y crear SKU/código nuevos; aprobar explícitamente el nuevo producto. |
| Alta | Galletas | Ficha desglosada de 500 g frente a demo antigua de 1 kg + kit. | Elegir una única ficha de juego y recalcular balance. |
| Alta | Mantecada | «Leche/agua» y esencia «aprox. 60 ml». | Definir cómo se representará la variante y la tolerancia/cantidad antes de una reserva exacta; no inventar el dato. |
| Alta | Brazo de reina | Un rollo produce 12 porciones. | Confirmar si se inventaría el rollo completo o 12 porciones como unidades separadas. |
| Alta | Torta sencilla | Una torta produce 12 porciones. | Confirmar si se inventaría la torta completa o las porciones. |
| Media | Churros | Aceite imputado por lote sin unidad de inventario. | Aprobarlo como costo operativo/consumible separado o definir insumo medido; evitar doble conteo. |
| Media | Vasitos | 12 juegos de vaso y tapa por lote. | Confirmar el SKU y que el empaque se descuenta como 12 unidades. |
| Media | Todos | Faltan presentaciones de compra y precios aprobados de paquetes. | Definir catálogo de paquetes, versiones y costos internos. |
| Media | Todos | Costos de operación son estimaciones y no están desglosados completamente. | Revisar energía, equipo, operación y demás conceptos sin duplicar insumos. |
| Media | Todos | Los diez productos no tienen política de pedido/recompensa aprobada. | Simular demanda mezclada y margen total por lote con el máximo global de seis pedidos. |

## 8. Reglas que deben mantenerse durante la siguiente fase

1. No reutilizar ni reinterpretar `BREAD_HOUSE` histórico.
2. No importar las 14 fórmulas del workbook del otro proyecto ni contenido del software comercial.
3. No elegir por cuenta propia leche o agua para la mantecada.
4. No convertir la esencia aproximada en 60 ml exactos sin aprobación.
5. No fijar tamaños ni precios de paquetes por intuición.
6. No habilitar venta fraccionada ni paquetes alternativos por defecto.
7. No aumentar el límite global de seis pedidos ni acelerar el reloj global de reposición.
8. No activar nuevas recetas ni sembrar inventarios antes de aprobar fichas, costos, SKU y unidades.
9. Mantener separados los costos ficticios internos, las referencias reales en COP y cualquier futuro token PAN.
10. Conservar contratos históricos y desarrollar cualquier ampliación técnica en paralelo, con pruebas aisladas.

## 9. Secuencia de cierre recomendada

1. Resolver las decisiones de producto de prioridad alta.
2. Confirmar unidad de salida y presentación comercial de cada producto.
3. Aprobar costos internos y presentaciones de abastecimiento.
4. Recalcular economía por lote y simular pedidos mixtos, perfiles de actividad y días sin actividad.
5. Congelar catálogo y versiones de receta.
6. Preparar pruebas locales aisladas para unidades, compras, reservas, producción, entrega, rollback e idempotencia.
7. Solo con aprobación expresa, considerar implementación en rama técnica separada.
8. No hacer merge, despliegue de producción ni migraciones remotas como parte de esta fase documental.

## 10. Estado final

La reconciliación documental está preparada para revisión. Deja identificados los datos que pueden conservarse, los conflictos que requieren decisión y las brechas técnicas. No aprueba nuevas recetas, costos, precios, paquetes, pedidos ni recompensas. No modifica el juego activo ni requiere que el jugador haga nada ahora.
