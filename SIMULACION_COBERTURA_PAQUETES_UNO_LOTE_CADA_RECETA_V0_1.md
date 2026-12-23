# Simulación de cobertura de paquetes — un lote de cada receta — V0.1

**Fecha:** 23 de diciembre de 2026  
**Tipo:** escenario sintético de cobertura de inventario, no simulación económica ni pronóstico de actividad.  
**Base:** las nueve fichas ficticias documentadas y los tamaños de paquete candidatos de `MATRIZ_RECONCILIACION_SKU_Y_PROPUESTA_PAQUETES_ABASTECIMIENTO_V0_1.md`.

> Ninguna receta o presentación está aprobada. Todas las cantidades son hipótesis de diseño para comparar sobrantes. No se asignan precios, no se calcula rentabilidad y no se representa dinero real, COP o PAN.

## 1. Escenario

Se calcula la demanda necesaria para fabricar **un lote de cada una de las nueve recetas ficticias**: nueve lotes en total. Se agrupan los insumos compartidos y se calcula el número entero de paquetes candidatos necesarios:

[
	ext{paquetes}=leftlceilrac{	ext{demanda agregada}}{	ext{contenido por paquete}}ightceil
]

[
	ext{sobrante}=(	ext{paquetes}	imes	ext{contenido por paquete})-	ext{demanda}
]

No se modelan compras en distintos días, vencimiento, merma, descuentos, precios, disponibilidad de caja, niveles, pedidos, tiempo de espera ni preferencias de jugadores. Tampoco se simula el inventario inicial de harina, que en el backend actual se entrega como 12 kg a jugadores nuevos; este ejercicio mide solo la compra adicional que exigiría el catálogo futuro.

## 2. Supuestos explícitos

1. Se usan las cantidades de las fichas candidatas actuales, sin modificarlas.
2. El azúcar de cobertura de churros se suma al azúcar blanca común; el azúcar pulverizada del brazo de reina se mantiene separada.
3. La esencia de vasitos (8 ml) se mantiene separada de la vainilla (20 ml agregados), porque su identidad no está confirmada.
4. El agua se cuenta como demanda física, pero no se le asigna paquete hasta decidir si es inventario o servicio.
5. El aceite de churros se mantiene como un lote imputado, sin convertirlo a ml.
6. El paquete de harina de trigo de 1 kg se compara con la alternativa de 5 kg ya visible en Telegram. Para los demás ingredientes se usan únicamente los tamaños candidatos del documento de paquetes.
7. No se incorpora mantecada.

## 3. Demanda agregada para nueve lotes

| Insumo | Demanda agregada |
|---|---:|
| Harina de trigo | 3.980 g |
| Azúcar blanca (incluye cobertura de churros) | 1.295 g |
| Margarina | 790 g |
| Huevos | 18 unidades |
| Polvo de hornear | 44 g |
| Sal | 54 g |
| Levadura seca | 24 g |
| Agua | 1.710 ml |
| Leche | 2.430 ml |
| Harina de maíz precocida | 700 g |
| Almidón de yuca | 600 g |
| Queso rallado | 700 g |
| Vainilla | 20 ml |
| Mermelada | 250 g |
| Fécula de maíz | 120 g |
| Galleta triturada | 180 g |
| Juego vaso+tapa | 12 unidades |
| Azúcar pulverizada | 30 g |
| Esencia de identidad no confirmada | 8 ml |
| Aceite | 1 lote imputado |

## 4. Paquetes necesarios y sobrantes

| Insumo | Paquete candidato | Paquetes para nueve lotes | Comprado | Demanda | Sobrante |
|---|---:|---:|---:|---:|---:|
| Harina de trigo | 1.000 g | 4 | 4.000 g | 3.980 g | 20 g |
| Azúcar blanca | 500 g | 3 | 1.500 g | 1.295 g | 205 g |
| Margarina | 500 g | 2 | 1.000 g | 790 g | 210 g |
| Huevos | 6 unidades | 3 | 18 | 18 | 0 |
| Polvo de hornear | 50 g | 1 | 50 g | 44 g | 6 g |
| Sal | 100 g | 1 | 100 g | 54 g | 46 g |
| Levadura seca | 50 g | 1 | 50 g | 24 g | 26 g |
| Leche | 1.000 ml | 3 | 3.000 ml | 2.430 ml | 570 ml |
| Harina de maíz precocida | 1.000 g | 1 | 1.000 g | 700 g | 300 g |
| Almidón de yuca | 1.000 g | 1 | 1.000 g | 600 g | 400 g |
| Queso rallado | 500 g | 2 | 1.000 g | 700 g | 300 g |
| Vainilla | 50 ml | 1 | 50 ml | 20 ml | 30 ml |
| Mermelada | 250 g | 1 | 250 g | 250 g | 0 |
| Fécula de maíz | 500 g | 1 | 500 g | 120 g | 380 g |
| Galleta triturada | 250 g | 1 | 250 g | 180 g | 70 g |
| Juego vaso+tapa | 12 unidades | 1 | 12 | 12 | 0 |

**Alternativa para harina de trigo:**
- Con cuatro paquetes de 1 kg: sobrante de 20 g.
- Con un paquete de 5 kg: sobrante de 1.020 g.

El paquete de 1 kg reduce sobrante en este ciclo, pero cuatro compras podrían aumentar fricción. El de 5 kg simplifica la compra y deja más inventario para ciclos posteriores. El sistema actual ya permite comprar entre 1 y 10 kg; la interfaz Telegram muestra accesos rápidos de 1 kg y 5 kg. No se recomienda modificar ese flujo en esta fase.

## 5. Elementos que no se pueden cerrar aún

| Elemento | Por qué no se calcula paquete |
|---|---|
| Agua | Falta decidir si es un insumo inventariable/comprable o un servicio/costo operativo. |
| Azúcar pulverizada | Falta decidir si es SKU separado, transformación o variante del azúcar blanca. |
| Esencia de vasitos | La identidad no está confirmada; no se debe fusionar con vainilla. |
| Aceite de churros | Sigue como costo imputado de un lote, sin cantidad física. |

## 6. Lecturas útiles del escenario

- Los paquetes de 1.000 g de harina, 500 g de azúcar y 500 g de margarina encajan relativamente bien en este ciclo agregado, pero eso no demuestra que sean convenientes para cada jugador.
- Los paquetes de leche de 1 litro dejan 570 ml de sobrante tras un lote de cada receta; debe conservarse entre sesiones para que el abastecimiento no penalice injustamente a quien juega de forma ocasional.
- Los paquetes grandes de fécula y almidón dejan sobrantes altos en un ciclo. Esto no es necesariamente malo si el inventario persiste y esos insumos vuelven a usarse; sí sería un problema si caducan o se pierden, reglas que no están definidas.
- El paquete de 6 huevos se ajusta exactamente a 18 huevos en este escenario, pero no debe interpretarse como el tamaño obligatorio del paquete.
- Los kits por receta podrían reducir sobrantes de la primera compra, pero pueden ocultar los ingredientes compartidos y dificultar que el jugador gestione inventario. Por eso se mantiene compra por insumo como modelo base de comparación.

## 7. Qué falta antes de una simulación por perfiles

Para simular jugadores ocasionales, regulares y frecuentes, todavía se deben fijar o aprobar:
1. Las fichas y rendimientos de las nueve recetas.
2. La lista final de SKU y las identidades de azúcar pulverizada, esencia de vasitos, agua, aceite y galleta triturada.
3. Si los sobrantes persisten indefinidamente o existe alguna regla de merma/caducidad.
4. El patrón de mezcla de productos y la frecuencia de producción por perfil.
5. Los precios de paquete, después de cerrar costos y unidades.

No inventar esos datos como si fueran decisiones tomadas. Se pueden preparar escenarios sintéticos separados, siempre etiquetados como hipótesis.

## 8. Conclusión

El escenario de nueve lotes permite estimar el tamaño de los primeros paquetes y detectar sobrantes antes de asignar precios. No demuestra equilibrio, rentabilidad, accesibilidad ni justicia entre perfiles. La siguiente simulación debe introducir persistencia de sobrantes y diferentes frecuencias de juego, pero solo como escenarios transparentes y revisables.

## 9. Límites de ejecución

Este documento se calculó a partir de las fichas y tamaños de paquete documentados. No se ejecutó código del juego, no se alteró inventario real, no se consultó Supabase remoto, no se ejecutaron pruebas ni migraciones, no hubo merge ni despliegue. Todas las recetas siguen sin aprobarse y sin activarse.
