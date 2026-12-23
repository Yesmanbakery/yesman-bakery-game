# Simulación sintética de sobrantes persistentes por perfil de actividad — V0.1

**Fecha:** 23 de diciembre de 2026  
**Tipo:** simulación de inventario y abastecimiento; no es balance económico ni predicción de jugadores.  
**Base:** nueve recetas ficticias candidatas, tamaños de paquete propuestos y escenario de cobertura V0.1.

> Las recetas no están aprobadas. Los tamaños de paquete son hipótesis de juego, no empaques reales. No se asignan precios ni recompensas. No representa COP, PAN ni dinero real.

## 1. Diseño del experimento

Se usan tres perfiles sintéticos durante un horizonte de **nueve semanas**, con una mezcla neutral y controlada: cada ciclo de nueve lotes contiene exactamente un lote de cada una de las nueve recetas.

| Perfil sintético | Actividad | Ciclos completos | Lotes en 9 semanas |
|---|---:|---:|---:|
| Ocasional | 1 lote por semana | 1 | 9 |
| Regular | 3 lotes por semana | 3 | 27 |
| Frecuente | 9 lotes por semana | 9 | 81 |

La mezcla igualitaria no pretende describir el comportamiento real; sirve para aislar el efecto del volumen de actividad sobre compras y sobrantes. No se simulan pedidos, tiempos de producción, colas, niveles, desbloqueos ni selección libre de recetas.

## 2. Supuestos de inventario

1. Los sobrantes permanecen disponibles entre semanas y ciclos; no hay caducidad ni merma.
2. El jugador comienza con la dotación actual de **12.000 g de harina de trigo** y cero unidades de los demás ingredientes. No se incluyen otros grants.
3. El inventario se consume por receta y solo se compran paquetes enteros.
4. Se usan los tamaños candidatos de la matriz de paquetes: harina trigo 1 kg; azúcar 500 g; margarina 500 g; huevos 6; polvo 50 g; sal 100 g; levadura 50 g; leche 1 L; harina maíz 1 kg; almidón yuca 1 kg; queso 500 g; vainilla 50 ml; mermelada 250 g; fécula 500 g; galleta triturada 250 g; juegos vaso+tapa 12.
5. Para harina de trigo se compara el paquete de 1 kg con la opción de 5 kg ya visible en Telegram. La API actual permite entre 1 y 10 kg y cobra 5 monedas/kg; no se recalcula ni modifica ese precio.
6. Azúcar de cobertura de churros se agrupa con azúcar blanca. Azúcar pulverizada queda separada.
7. La esencia no identificada de vasitos queda separada de vainilla.
8. Agua, aceite y azúcar pulverizada no tienen paquete definido y se excluyen de compras. El costo imputado del aceite tampoco se convierte en inventario.
9. No se asigna precio a ningún paquete nuevo y no se calcula saldo, beneficio o rentabilidad.

## 3. Compras por perfil

Los números de la columna “paquetes” son paquetes enteros que deben adquirirse durante el horizonte, después de reutilizar todo sobrante. En harina se descuenta primero la dotación inicial de 12 kg.

| Insumo | Paquete | Ocasional: 9 lotes | Regular: 27 lotes | Frecuente: 81 lotes |
|---|---:|---:|---:|---:|
| Harina trigo | 1 kg | 0 | 0 | 24 |
| Azúcar blanca | 500 g | 3 | 8 | 24 |
| Margarina | 500 g | 2 | 5 | 15 |
| Huevos | 6 u | 3 | 9 | 27 |
| Polvo de hornear | 50 g | 1 | 3 | 8 |
| Sal | 100 g | 1 | 2 | 5 |
| Levadura seca | 50 g | 1 | 2 | 5 |
| Leche | 1 L | 3 | 8 | 22 |
| Harina maíz precocida | 1 kg | 1 | 3 | 7 |
| Almidón de yuca | 1 kg | 1 | 2 | 6 |
| Queso rallado | 500 g | 2 | 5 | 13 |
| Vainilla | 50 ml | 1 | 2 | 4 |
| Mermelada | 250 g | 1 | 3 | 9 |
| Fécula de maíz | 500 g | 1 | 1 | 3 |
| Galleta triturada | 250 g | 1 | 3 | 7 |
| Juego vaso+tapa | 12 u | 1 | 3 | 9 |

## 4. Sobrantes al final del horizonte

| Insumo | Ocasional | Regular | Frecuente |
|---|---:|---:|---:|
| Harina trigo, con paquetes de 1 kg | 8.020 g | 60 g | 180 g |
| Azúcar blanca | 205 g | 115 g | 345 g |
| Margarina | 210 g | 130 g | 390 g |
| Huevos | 0 | 0 | 0 |
| Polvo de hornear | 6 g | 18 g | 4 g |
| Sal | 46 g | 38 g | 14 g |
| Levadura seca | 26 g | 28 g | 34 g |
| Leche | 570 ml | 710 ml | 130 ml |
| Harina maíz precocida | 300 g | 900 g | 700 g |
| Almidón de yuca | 400 g | 200 g | 600 g |
| Queso rallado | 300 g | 400 g | 200 g |
| Vainilla | 30 ml | 40 ml | 20 ml |
| Mermelada | 0 | 0 | 0 |
| Fécula de maíz | 380 g | 140 g | 420 g |
| Galleta triturada | 70 g | 210 g | 130 g |
| Juego vaso+tapa | 0 | 0 | 0 |

La harina de trigo frecuente con paquetes de 5 kg necesitaría 5 paquetes (25 kg comprados) y terminaría con **1.180 g** de harina restante, en lugar de 180 g con paquetes de 1 kg. En perfiles ocasional y regular no hace falta comprar harina: la dotación inicial de 12 kg cubre el consumo del escenario.

## 5. Interpretación

### 5.1 La dotación inicial de harina es generosa para actividad baja/media

Con esta mezcla sintética, 12 kg cubren:
- 9 lotes (ocasional): consumo 3,98 kg; quedan 8,02 kg.
- 27 lotes (regular): consumo 11,94 kg; quedan 60 g.
- 81 lotes (frecuente): consumo 35,82 kg; se necesitan 23,82 kg adicionales.

Esto no demuestra que el grant actual sea demasiado alto o correcto: el resultado depende de la mezcla de recetas y de que las nueve se encuentren desbloqueadas.

### 5.2 Los paquetes no deben caducar automáticamente

La actividad ocasional termina con sobrantes de fécula (380 g), almidón de yuca (400 g), leche (570 ml) y harina de trigo (8,02 kg). Si esos sobrantes se pierden con el tiempo, el jugador ocasional puede pagar repetidamente por ingredientes que no alcanza a consumir. Para un modelo ganar-ganar, la primera simulación debe conservarlos; cualquier merma futura necesita justificación y prueba separada.

### 5.3 El tamaño de paquete no es neutral

- Paquetes pequeños reducen sobrantes iniciales, pero pueden multiplicar compras y pasos.
- Paquetes grandes simplifican compras, pero inmovilizan más monedas en inventario.
- La elección debe evaluarse con precio total, saldo disponible, frecuencia de juego y persistencia del inventario, no solo con el costo por gramo.

### 5.4 No se puede inferir rentabilidad

Sin precios de paquetes, operación validada, recompensa por pedido y reglas de asignación, no se calcula beneficio. El número de lotes tampoco es equivalente al número de pedidos entregados.

## 6. Sensibilidades que faltan

1. Repetir con otra mezcla de recetas: especialización en pan, galletas, churros o postres.
2. Probar la compra de harina en paquetes de 1 kg frente a 5 kg y compras mixtas.
3. Evaluar una cesta inicial de ingredientes frente a empezar solo con harina.
4. Decidir si agua y aceite son inventario o costo de servicio/operación.
5. Resolver si azúcar pulverizada es SKU separado y la identidad de la esencia de vasitos.
6. Comparar compra individual frente a kit por receta.
7. Solo después, añadir precios y recompensas y medir caja neta recurrente.

## 7. Límites

Este ejercicio es puramente sintético. No usa telemetría de jugadores ni consulta datos reales. No activa recetas ni fija precios. No ejecuta el backend ni cambia la economía. Los perfiles son supuestos comparativos, no segmentos observados ni metas de actividad.
