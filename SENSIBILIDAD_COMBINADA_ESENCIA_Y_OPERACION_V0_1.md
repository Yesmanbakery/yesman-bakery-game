# Sensibilidad combinada de esencia y costo operativo — V0.1

**Fecha:** 23 de diciembre de 2026  
**Estado:** escenarios matemáticos de calibración; no aprobados ni implementados.  
**Rama:** `docs/catalogo-recetas-ficticias-v0-1`.  
**Base:** costeo consolidado V0.2.

## 1. Objetivo

Medir cuánto se mueven los costos cuando cambian los dos parámetros más inciertos del modelo:
- precio ficticio de esencia/vainilla;
- costo operativo agregado por lote.

No se usan cotizaciones reales, COP ni referencias de mercado. Todas las cifras son monedas internas hipotéticas.

## 2. Escenarios usados

### Esencia

| Escenario | Precio interno |
|---|---:|
| Bajo | 5 🪙 / 10 ml |
| Base | 10 🪙 / 10 ml |
| Alto | 15 🪙 / 10 ml |

### Operación

Se aplica una variación matemática de ±25 % sobre el costo operativo actual de cada receta:

| Escenario | Multiplicador |
|---|---:|
| Bajo | 0,75 × costo operativo actual |
| Base | 1,00 × costo operativo actual |
| Alto | 1,25 × costo operativo actual |

El ±25 % es una prueba de sensibilidad arbitraria, no un dato medido ni una propuesta de reducción o aumento real.

## 3. Resultado combinado: rango de costo total

La tabla muestra el costo total mínimo y máximo al combinar esencia baja/alta y operación baja/alta. El precio de prueba se calcula solo para comparar como techo(costo total + 7); no es un precio recomendado.

| Producto | Costo total base | Rango de costo total | Rango de precio de prueba |
|---|---:|---:|---:|
| Pan de la casa | 15,91 | 13,91–17,91 | 21–25 |
| Galletas caseras | 19,88 | 15,38–24,38 | 23–32 |
| Pan agridulce | 17,58 | 15,58–19,58 | 23–27 |
| Pan calentano | 22,43 | 20,18–24,68 | 28–32 |
| Churros | 16,55 | 14,30–18,80 | 22–26 |
| Pan de queso | 19,56 | 17,31–21,81 | 25–29 |
| Mantecada (escenario leche) | 165,00 | 131,00–199,00 | 138–206 |
| Brazo de reina | 25,17 | 20,17–30,17 | 28–38 |
| Torta sencilla | 38,10 | 30,10–46,10 | 38–54 |
| Vasitos de crema | 30,66 | 24,16–37,16 | 32–45 |

Los rangos combinan dos variables a la vez. No representan intervalos de confianza ni valores probables.

## 4. Qué parámetro mueve más el costo

### Mantecada

- Cambiar esencia de 5 a 15 🪙/10 ml cambia el costo del lote en 60 🪙.
- Cambiar operación ±25 % alrededor de 16 🪙 cambia el costo en ±4 🪙.
- La incertidumbre de esencia domina claramente esta ficha.
- Además, la cantidad de esencia es aproximada y la variante leche/agua no está resuelta; por eso no se puede aprobar una reserva exacta.

### Galletas, brazo de reina, torta y vasitos

La esencia también pesa mucho:
- Galletas: 5 ml; diferencia de 5 🪙 entre escenario bajo y alto.
- Brazo de reina: 5 ml; diferencia de 5 🪙.
- Torta sencilla: 10 ml; diferencia de 10 🪙.
- Vasitos: 8 ml; diferencia de 8 🪙.

La variación operativa ±25 % mueve, respectivamente, ±2, ±2,5, ±3 y ±2,5 monedas. En estas recetas la esencia es comparable o más importante que la variación operativa.

### Productos sin esencia

En pan de la casa, pan agridulce, pan calentano, churros y pan de queso, esta prueba solo mueve el costo por el componente operativo. No significa que sus costos estén validados: ingredientes, cantidades, rendimientos y operación siguen siendo hipotéticos.

## 5. Efecto de redondear el precio de prueba

La fórmula exploratoria techo(costo + 7) provoca saltos enteros. Un pequeño cambio de costo puede subir el precio de prueba una moneda aunque el costo haya variado solo unas décimas.

Esto es un efecto del redondeo, no evidencia de que el jugador acepte el precio. Antes de usar precios enteros debe verificarse:
- precisión permitida por saldo y ledger;
- si los costos se descuentan con decimales o en unidades menores;
- cómo se presenta el precio al jugador;
- si los precios son compatibles con la progresión y el poder adquisitivo interno.

No se debe redondear cada ingrediente por separado hacia arriba, porque acumularía costos artificiales. El costo debe calcularse con precisión y redondearse solo en el punto de presentación/registro que se apruebe.

## 6. Lectura para el criterio ganar-ganar

1. No se debe fijar la esencia en 10 🪙/10 ml solo porque el cálculo actual cuadra.
2. La esencia merece una decisión separada: o se mantiene como insumo común de simulación con precio provisional, o se distinguen categorías solo si existe una razón clara de juego. No se debe duplicar el inventario sin necesidad.
3. La operación no puede seguir siendo un número opaco. Hay que declarar qué incluye y qué excluye; aceite, empaque y desperdicio no deben aparecer en dos partidas.
4. Un precio de pedido debe recuperar costos sin volver imposible la progresión del jugador. Si el costo sube, no basta con trasladarlo automáticamente al jugador: también debe revisarse demanda, frecuencia y recompensa neta.
5. Los precios ficticios no deben anclarse a COP ni a proveedores reales sin una fase separada de investigación documentada.

## 7. Decisiones pendientes

- No elegir todavía el escenario bajo, base o alto de esencia.
- No aprobar el multiplicador operativo 0,75, 1,00 o 1,25.
- No aprobar precios de pedido.
- No cambiar el objetivo de recompensa.
- No activar recetas ni tocar el inventario.
- No resolver leche/agua ni la cantidad exacta de esencia de mantecada por inferencia.

## 8. Siguiente paso

La siguiente decisión de diseño útil será definir cómo tratar la esencia en el modelo interno: un único insumo ficticio común para todas las recetas o categorías separadas cuando haya una diferencia de juego demostrable. Antes de pedir esa decisión, se debe presentar el efecto sobre inventario, costos y simplicidad, sin convertirlo en una cuestión culinaria de la receta real.

**Límite:** sensibilidad matemática de supuestos ficticios. No modifica código, interfaz, visuales, partida, economía activa, pedidos, PAN, Supabase remoto ni despliegue. No aprueba precios, costos, recetas ni recompensas.


## 9. Propuesta sobre la categoría de esencia (pendiente)

**Recomendación documental:** no fusionar todavía la esencia de la mantecada con la vainilla de las recetas ficticias.

- En el catálogo, las recetas ficticias nombran vainilla o esencia de vainilla.
- La fórmula real de mantecada dice únicamente «esencia»; no se debe completar ese dato suponiendo que es vainilla.
- Para preservar la fidelidad de la receta y evitar una equivalencia no confirmada, mantener dos conceptos de costeo: **vainilla** para las recetas ficticias y **esencia de mantecada (tipo por confirmar)** para la receta real.
- El escenario de 5/10/15 🪙 por 10 ml aplicado a mantecada en esta sensibilidad es solo una prueba matemática de incertidumbre; no demuestra que su esencia sea el mismo insumo ni que tenga el mismo precio que la vainilla.
- No crear todavía un SKU consumible exacto para la esencia de mantecada: su tipo y cantidad aproximada deben aclararse antes de reservar inventario.

Esta separación añade un parámetro documental, pero evita mezclar una receta real con supuestos de recetas ficticias. Si más adelante se confirma que ambas usan el mismo insumo, se podrán unificar de forma versionada.
