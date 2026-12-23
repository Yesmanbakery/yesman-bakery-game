# Simulación de especialización frente a variedad — V0.1

**Fecha:** 23 de diciembre de 2026  
**Tipo:** escenario sintético de consumo de inventario, sin precios ni recompensas.  
**Horizonte:** nueve semanas.  
**Recetas:** tres ejemplos representativos de las nueve candidatas ficticias.

> No son recetas aprobadas ni datos de jugadores. Los paquetes, perfiles y mezclas son hipótesis. No se calcula rentabilidad ni dinero real, COP o PAN.

## 1. Objetivo

La simulación anterior usó una mezcla neutral de nueve recetas. Aquí se comprueba qué pasa si una persona se especializa en un solo producto y consume siempre los mismos insumos, en vez de repartir su actividad entre todas las recetas.

Se comparan tres especializaciones:
- **Pan de casa:** harina, azúcar, margarina, levadura y sal.
- **Galletas:** harina, azúcar, margarina, huevos, vainilla, polvo de hornear y sal.
- **Vasitos de crema:** leche, azúcar, fécula, galleta triturada y juego vaso+tapa.

No se incluyen churros por el bloqueo del aceite, ni las recetas con otras ambigüedades. Tampoco se confunde el Pan de casa ficticio con la receta histórica backend `BREAD_HOUSE`.

## 2. Perfiles y paquetes

Se conserva el horizonte de nueve semanas y el mismo volumen por perfil:
- Ocasional: 1 lote/semana = 9 lotes.
- Regular: 3 lotes/semana = 27 lotes.
- Frecuente: 9 lotes/semana = 81 lotes.

Se parte de 12 kg de harina de trigo iniciales y cero inventario inicial de los otros insumos. Los sobrantes persisten sin caducidad. Se usan los tamaños de paquete candidatos documentados: harina 1 kg, azúcar 500 g, margarina 500 g, huevos 6, levadura 50 g, sal 100 g, vainilla 50 ml, polvo 50 g, leche 1 L, fécula 500 g, galleta triturada 250 g y vasos+tapas 12.

## 3. Especialización en Pan de casa

| Insumo | Ocasional: 9 lotes | Regular: 27 lotes | Frecuente: 81 lotes |
|---|---:|---:|---:|
| Harina trigo: paquetes 1 kg | 0 | 15 | 69 |
| Harina trigo: sobrante final | 3.000 g | 0 g | 0 g |
| Azúcar: paquetes 500 g / sobrante | 2 / 460 g | 4 / 380 g | 10 / 140 g |
| Margarina: paquetes 500 g / sobrante | 1 / 50 g | 3 / 150 g | 9 / 450 g |
| Levadura: paquetes 50 g / sobrante | 3 / 42 g | 7 / 26 g | 20 / 28 g |
| Sal: paquetes 100 g / sobrante | 2 / 38 g | 5 / 14 g | 15 / 42 g |

La dotación inicial cubre el perfil ocasional, pero no el regular ni el frecuente.

## 4. Especialización en Galletas

| Insumo | Ocasional: 9 lotes | Regular: 27 lotes | Frecuente: 81 lotes |
|---|---:|---:|---:|
| Harina trigo: paquetes 1 kg | 0 | 2 | 29 |
| Harina trigo: sobrante final | 7.500 g | 500 g | 500 g |
| Azúcar: paquetes 500 g / sobrante | 4 / 380 g | 10 / 140 g | 30 / 420 g |
| Margarina: paquetes 500 g / sobrante | 4 / 380 g | 10 / 140 g | 30 / 420 g |
| Huevos: paquetes de 6 / sobrante | 2 / 3 u | 5 / 3 u | 14 / 3 u |
| Vainilla: paquetes 50 ml / sobrante | 1 / 5 ml | 3 / 15 ml | 9 / 45 ml |
| Polvo: paquetes 50 g / sobrante | 1 / 5 g | 3 / 15 g | 9 / 45 g |
| Sal: paquetes 100 g / sobrante | 1 / 82 g | 1 / 46 g | 2 / 38 g |

La harina inicial cubre los nueve lotes ocasionales y los 27 lotes regulares dejan solo 500 g de saldo de harina. El paquete de sal deja sobrantes grandes porque el consumo por lote es bajo.

## 5. Especialización en Vasitos de crema

| Insumo | Ocasional: 9 lotes | Regular: 27 lotes | Frecuente: 81 lotes |
|---|---:|---:|---:|
| Leche: paquetes de 1 L / sobrante | 14 / 500 ml | 41 / 500 ml | 122 / 500 ml |
| Azúcar: paquetes 500 g / sobrante | 4 / 380 g | 10 / 140 g | 30 / 420 g |
| Fécula: paquetes 500 g / sobrante | 3 / 420 g | 7 / 260 g | 20 / 280 g |
| Galleta triturada: paquetes 250 g / sobrante | 7 / 130 g | 20 / 140 g | 59 / 170 g |
| Juego vaso+tapa: paquetes de 12 / sobrante | 9 / 0 | 27 / 0 | 81 / 0 |

Esta receta no consume harina de trigo en la ficha actual. Por tanto, la dotación inicial de 12 kg no ayuda a iniciar su producción. El consumo de leche es el mayor punto de abastecimiento y depende de que se habilite ml.

## 6. Comparación con la mezcla neutral de nueve recetas

La mezcla neutral de un ciclo (nueve lotes, uno de cada receta) deja:
- Harina de trigo: 8.020 g, después de la dotación inicial.
- Azúcar blanca: 205 g.
- Margarina: 210 g.
- Leche: 570 ml.
- Fécula: 380 g.
- Almidón de yuca: 400 g.
- Queso rallado: 300 g.

La especialización produce inventarios muy distintos. Por ejemplo, nueve lotes de pan de casa dejan 3 kg de harina, mientras nueve lotes de vasitos no consumen harina. Una economía que exija comprar un “paquete general” idéntico a todos podría crear exceso de insumos que el jugador especializado no usa.

## 7. Lecturas y riesgos

1. **No imponer una cesta obligatoria de ingredientes.** Si el jugador se especializa, debe poder comprar los insumos que realmente consume.
2. **Conservar sobrantes.** La especialización en galletas ocasional deja 7,5 kg de harina; si caducara, se castigaría la baja actividad.
3. **Evitar kits cerrados como única vía.** Un kit de receta puede ayudar al inicio, pero no debe impedir que el jugador use inventario compartido o compre insumos por separado.
4. **La dotación inicial no es neutral entre recetas.** El grant de harina favorece productos que la consumen; vasitos requiere una ruta alternativa para empezar.
5. **No fijar precios por paquete todavía.** Sin costo aprobado, reglas de pedidos y recompensas, no se puede afirmar qué perfil gana o pierde.
6. **La especialización puede afectar pedidos.** Si los pedidos se asignan al azar y no corresponden al producto que el jugador puede abastecer, se producirán oportunidades perdidas. La política de asignación debe considerar elegibilidad y stock sin garantizar siempre el producto preferido.

## 8. Decisiones que siguen pendientes

- Aprobar las fichas y la mezcla de ingredientes.
- Definir si el jugador puede elegir libremente qué receta producir o si recibe pedidos primero.
- Definir desbloqueos/estaciones y qué recetas puede abastecer cada perfil.
- Confirmar que los sobrantes persisten y si existe alguna merma justificada.
- Cerrar el catálogo de SKU y la unidad ml.
- Resolver el grant inicial: solo harina o una dotación pequeña de varios insumos.
- Solo después, asignar precios internos y recompensas y ejecutar el balance económico.

## 9. Límites

La simulación es sintética, usa cantidades de fichas no aprobadas y tamaños de paquete candidatos. No usa telemetría real ni consulta Supabase. No modela pedidos, recompensas, precios, tiempos, cola, caducidad ni merma. No activa recetas ni cambia el juego. No se ejecutaron pruebas o migraciones, no hubo merge ni despliegue.
