# Sensibilidad de costos: esencia y mantecada — V0.1

**Fecha:** 22 de diciembre de 2026  
**Estado:** análisis de sensibilidad; no aprobado ni implementado.  
**Rama:** `docs/catalogo-recetas-ficticias-v0-1`  
**Base:** `COSTEO_CONSOLIDADO_RECETAS_V0_2.md`

## 1. Objetivo

Comprobar cuánto depende el costeo de la hipótesis de precio de vainilla/esencia. La tabla vigente usa 10 monedas por 10 ml (1 moneda/ml). Es un parámetro ficticio, no un precio de mercado.

Se comparan tres escenarios puramente matemáticos:
- Bajo: 5 monedas por 10 ml.
- Base: 10 monedas por 10 ml.
- Alto: 15 monedas por 10 ml.

No se recomienda todavía ninguno de los tres. El objetivo es identificar qué productos son más sensibles antes de cerrar el balance.

## 2. Peso de la esencia en el costo de ingredientes actual

| Producto | Esencia usada | Costo de esencia actual | Ingredientes totales | Participación aproximada |
|---|---:|---:|---:|---:|
| Galletas caseras | 5 ml | 5,00 | 11,881 | 42,1 % |
| Mantecada (escenario leche) | aprox. 60 ml | 60,00 | 149,000 | 40,3 % |
| Brazo de reina | 5 ml | 5,00 | 15,170 | 33,0 % |
| Torta sencilla | 10 ml | 10,00 | 26,100 | 38,3 % |
| Vasitos de crema | 8 ml | 8,00 | 20,660 | 38,7 % |

La hipótesis de esencia domina una parte muy grande del costo de ingredientes en estos productos. Conviene revisarla antes de aprobar precios.

## 3. Sensibilidad del costo total y precio de prueba

Se conserva la misma regla matemática del documento consolidado: precio de prueba = redondear hacia arriba (costo total + 7 monedas). Los precios son simulaciones recalculadas, no propuestas aprobadas.

| Producto | Esencia 5 🪙/10 ml: costo total / precio | Esencia 10 🪙/10 ml: costo total / precio | Esencia 15 🪙/10 ml: costo total / precio |
|---|---:|---:|---:|
| Galletas caseras | 17,38 / 25 | 19,88 / 27 | 22,38 / 30 |
| Mantecada (leche) | 135,00 / 142 | 165,00 / 172 | 195,00 / 202 |
| Brazo de reina | 22,67 / 30 | 25,17 / 33 | 27,67 / 35 |
| Torta sencilla | 33,10 / 41 | 38,10 / 46 | 43,10 / 51 |
| Vasitos de crema | 26,66 / 34 | 30,66 / 38 | 34,66 / 42 |

Los otros cinco productos no usan esencia en sus fichas actuales, por lo que no cambian en esta prueba.

## 4. Lectura del escenario

- La mantecada es la más expuesta en valor absoluto: mover la hipótesis de esencia de 5 a 15 monedas por 10 ml cambia su costo total en 60 monedas por lote.
- Galletas, brazo de reina, torta y vasitos también presentan una sensibilidad relevante.
- La regla de precio +7 mantiene el neto por lote cercano a siete, pero el precio final cambia por los escalones del redondeo.
- Ajustar el precio automáticamente para conservar +7 no demuestra que el precio sea razonable para la economía del juego. Todavía hay que evaluar poder adquisitivo, progresión, tiempo de producción y demanda.

## 5. Mantecada: sensibilidad adicional leche/agua

Con el precio interno vigente:
- Escenario leche: ingredientes 149,00; operación 16; costo total 165,00; precio de prueba 172.
- Escenario agua: ingredientes 146,10; operación 16; costo total 162,10; precio de prueba 170.

La diferencia de 2,90 monedas se debe únicamente al precio ficticio asignado al litro de leche frente al litro de agua. La receta original debe seguir registrada como «leche/agua» hasta confirmación; este análisis no elige una variante.

## 6. Conclusión y siguiente control

El precio interno de esencia necesita una decisión de diseño o una justificación documentada antes de congelar el costeo. También conviene revisar si el precio de esencia debe ser común a vainilla y a la esencia de la mantecada o si el juego debe tratarlas como insumos diferentes; no se deben separar sin una regla clara.

**No se modifica ninguna receta, precio activo, código, partida ni despliegue.** Este análisis solo cuantifica la sensibilidad del modelo actual.
