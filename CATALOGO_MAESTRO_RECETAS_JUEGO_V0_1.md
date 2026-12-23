# Catálogo maestro de productos y recetas — YESMAN BAKERY

**Versión:** 0.1  
**Fecha:** 22 de diciembre de 2026  
**Estado:** borrador de diseño; los nueve productos ficticios están confirmados por el usuario como candidatos del juego, pero sus fichas, costos y reglas aún no están aprobados ni implementados.  
**Alcance:** juego web YESMAN BAKERY / Telegram Mini App del repositorio `yesman-bakery-game`.

## Confirmación de alcance — 23 de diciembre de 2026

El usuario confirmó que se conservan los nueve productos ficticios propuestos como **candidatos del catálogo**. Esto confirma la lista de productos, no valida todavía las cantidades, rendimientos, precios, costos, tiempos, presentaciones ni reglas de pedido. Ninguno queda habilitado para el juego activo por esta confirmación.

Lista candidata:
1. Pan de la casa.
2. Galletas caseras.
3. Pan agridulce.
4. Pan calentano.
5. Churros.
6. Pan de queso.
7. Brazo de reina.
8. Torta sencilla.
9. Vasitos de crema.

La mantecada permanece como la única receta real del proyecto.
## 1. Regla de separación de proyectos

Este documento pertenece únicamente al juego. **La mantecada es la única receta real aportada para este proyecto.** Las otras nueve fórmulas son propuestas ficticias creadas para diseñar el juego; no son recetas del usuario, de una panadería real ni del software comercial de panadería. No importar fórmulas de otros proyectos o archivos de recetas.

Las monedas indicadas son unidades ficticias del juego (🪙), no pesos colombianos, no COP y no $PAN. Las cantidades de ingredientes de las nueve recetas ficticias son parámetros de diseño, no fórmulas comerciales validadas.

## 2. Catálogo de diez productos

| # | Producto | Naturaleza | Lote propuesto | Tiempo inicial |
|---|---|---|---:|---:|
| 1 | Pan de la casa | Ficticia | 20 panes pequeños | 5 min |
| 2 | Galletas caseras | Ficticia | 20 galletas | 6 min |
| 3 | Pan agridulce | Ficticia | 20 unidades | 7 min |
| 4 | Pan calentano | Ficticia | 16 unidades | 8 min |
| 5 | Churros | Ficticia | 20 unidades | 8 min |
| 6 | Pan de queso | Ficticia | 16 unidades | 8 min |
| 7 | Mantecada | **Única receta real** | 92 porciones | 10 min |
| 8 | Brazo de reina | Ficticia | 1 rollo / 12 porciones | 12 min |
| 9 | Torta sencilla | Ficticia | 1 torta / 12 porciones | 15 min |
| 10 | Vasitos de crema | Ficticia | 12 vasitos | 10 min |

Los tiempos son tiempos de juego, no tiempos reales de preparación/horneado. Los nombres y rendimientos de los productos ficticios son propuestas iniciales.

## 3. Fichas de recetas

Las cantidades de las recetas ficticias se han elegido para obtener lotes jugables y diferenciados. Deben pasar revisión de balance, legibilidad y pruebas antes de convertirse en datos de producción.

### 1. Pan de la casa — receta ficticia

**Lote:** 20 panes pequeños.

| Ingrediente | Cantidad |
|---|---:|
| Harina de trigo | 1.000 g |
| Agua | 560 ml |
| Azúcar | 60 g |
| Margarina | 50 g |
| Levadura seca | 12 g |
| Sal | 18 g |

**Proceso de juego:** mezclar secos; incorporar agua y margarina; amasar; dejar reposar; dividir en 20 porciones; formar; fermentar; hornear y enfriar.  
**Insumos de receta:** únicamente las seis líneas individuales de la tabla; no se añade un kit de masa a la receta. Los kits, si se ofrecen, serán una modalidad opcional de compra que acredita esos mismos ingredientes al inventario.  
**Nota:** sustituye la idea económica anterior de 2 kg de harina por lote solo después de recalcular toda la simulación. No cambiar el balance activo por este documento.

### 2. Galletas caseras — receta ficticia

**Lote:** 20 galletas.

| Ingrediente | Cantidad |
|---|---:|
| Harina de trigo | 500 g |
| Azúcar | 180 g |
| Margarina | 180 g |
| Huevo | 1 unidad |
| Vainilla | 5 ml |
| Polvo de hornear | 5 g |
| Sal | 2 g |

**Proceso de juego:** cremar margarina y azúcar; incorporar huevo y vainilla; añadir secos; porcionar 20 unidades; hornear y enfriar.  
**Nota:** el diseño económico previo proponía 1 kg de harina y un kit agrupado. Esta ficha física es una alternativa de receta y obliga a revisar el costo; no mezclar ambas versiones.

### 3. Pan agridulce — receta ficticia

**Lote:** 20 unidades.

| Ingrediente | Cantidad |
|---|---:|
| Harina de trigo | 1.000 g |
| Agua | 500 ml |
| Azúcar | 140 g |
| Margarina | 80 g |
| Levadura seca | 12 g |
| Sal | 15 g |
| Huevo | 1 unidad |

**Proceso de juego:** mezclar y amasar; reposar; dividir en 20; formar; fermentar; hornear. La identidad del producto se refleja en una masa más dulce que el pan básico.

### 4. Pan calentano — receta ficticia

**Lote:** 16 unidades.

| Ingrediente | Cantidad |
|---|---:|
| Harina de maíz precocida | 700 g |
| Harina de trigo | 300 g |
| Queso rallado | 350 g |
| Leche | 450 ml |
| Margarina | 80 g |
| Huevo | 2 unidades |
| Azúcar | 30 g |
| Polvo de hornear | 12 g |
| Sal | 8 g |

**Proceso de juego:** mezclar harinas y secos; incorporar queso, leche, huevo y margarina; formar 16 piezas; hornear.  
**Nota:** es una receta inventada para el juego, no una fórmula regional auténtica.

### 5. Churros — receta ficticia

**Lote:** 20 churros.

| Ingrediente | Cantidad |
|---|---:|
| Harina de trigo | 500 g |
| Agua | 650 ml |
| Margarina | 40 g |
| Azúcar | 25 g |
| Sal | 6 g |
| Aceite de fritura (consumo imputado) | 1 lote |
| Azúcar de cobertura | 100 g |

**Proceso de juego:** calentar agua con margarina, azúcar y sal; incorporar harina; mezclar hasta formar masa; enfriar; dosificar con manga; freír; escurrir y cubrir con azúcar.  
**Nota:** el aceite se modela como consumible imputado por lote, no como inventario reutilizable en esta primera ficha.

### 6. Pan de queso — receta ficticia

**Lote:** 16 unidades.

| Ingrediente | Cantidad |
|---|---:|
| Almidón de yuca | 600 g |
| Queso rallado | 350 g |
| Leche | 180 ml |
| Huevo | 2 unidades |
| Margarina | 60 g |
| Polvo de hornear | 8 g |
| Sal | 5 g |

**Proceso de juego:** combinar almidón y queso; añadir huevo, leche y margarina; ajustar masa; formar 16 piezas; hornear.  
**Nota:** receta ficticia de juego; no se presenta como fórmula tradicional validada.

### 7. Mantecada — única receta real del proyecto

**Rendimiento confirmado:** 92 porciones.

| Ingrediente | Cantidad confirmada |
|---|---:|
| Harina | 2 kg |
| Azúcar | 2 kg |
| Margarina | 2 kg |
| Huevos | 40 unidades |
| Polvo de hornear | 40 g |
| Esencia | aproximadamente 60 ml |
| Leche/agua | 1 litro |

**Importante:** conservar la indicación **«leche/agua»** sin elegir una variante por cuenta propia. No inferir gramaje por porción, tamaño de molde, temperatura ni tiempo real de horneado: no están especificados aquí. El tiempo de 10 min de la tabla es solo una duración de producción dentro del juego y no sustituye el proceso real.

### 8. Brazo de reina — receta ficticia

**Lote:** 1 rollo, 12 porciones.

| Ingrediente | Cantidad |
|---|---:|
| Harina de trigo | 180 g |
| Azúcar | 180 g |
| Huevos | 6 unidades |
| Polvo de hornear | 4 g |
| Vainilla | 5 ml |
| Mermelada de fruta | 250 g |
| Azúcar pulverizada | 30 g |

**Proceso de juego:** batir huevos y azúcar; incorporar harina y polvo; extender en bandeja; hornear una lámina; enrollar con relleno de mermelada; enfriar y porcionar en 12.

### 9. Torta sencilla — receta ficticia

**Lote:** 1 torta, 12 porciones.

| Ingrediente | Cantidad |
|---|---:|
| Harina de trigo | 500 g |
| Azúcar | 400 g |
| Margarina | 300 g |
| Huevos | 6 unidades |
| Leche | 300 ml |
| Polvo de hornear | 15 g |
| Vainilla | 10 ml |

**Proceso de juego:** cremar margarina y azúcar; incorporar huevos; añadir secos alternando con leche; verter en molde; hornear; enfriar y dividir en 12 porciones. La decoración no está incluida en esta primera ficha.

### 10. Vasitos de crema — receta ficticia

**Lote:** 12 vasitos.

| Ingrediente | Cantidad |
|---|---:|
| Leche | 1.500 ml |
| Azúcar | 180 g |
| Fécula de maíz | 120 g |
| Esencia de vainilla | 8 ml |
| Galleta triturada | 180 g |
| Vasos y tapas | 12 juegos |

**Proceso de juego:** disolver fécula; calentar leche y azúcar; espesar; añadir vainilla; porcionar en 12 vasos; enfriar; terminar con galleta triturada y tapar.

## 4. Criterio económico común para evitar arbitraje

No fijar todavía precios finales por producto. La primera simulación ya usa un límite de seis pedidos globales y una referencia de resultado recurrente de +7 monedas por pedido para pan y galletas. Para los diez productos se propone como regla de balance:

- Cada pedido debe cubrir el costo completo de ingredientes y operación.
- La recompensa neta recurrente objetivo inicial no debe superar +7 monedas por pedido sin una justificación de progresión explícita.
- Productos de mayor tamaño o rendimiento pueden requerir más ingredientes, más tiempo o un pedido de valor mayor, pero no deben crear más pedidos.
- Los diez productos comparten un único tablero global de máximo seis pedidos; desbloquear recetas no aumenta la demanda total.
- La dotación inicial gratuita se contabiliza aparte y nunca se usa para presentar como rentable una receta que pierde monedas en régimen recurrente.
- Misiones de desbloqueo no entregan monedas por defecto; el desbloqueo es la recompensa.

**No aplicar automáticamente +7 a todas las recetas:** primero calcular costos de cada ficha y ajustar precio, rendimiento, duración y frecuencia de pedidos como conjunto.

## 5. Plantilla de costeo pendiente

Cada receta deberá tener una tabla de balance con estos campos:

| Campo | Unidad |
|---|---|
| Costo de ingredientes por lote | monedas |
| Costo de consumibles/aceite/empaque | monedas |
| Energía y uso de equipo | monedas |
| Mano de obra/operación | monedas |
| Costo total recurrente | monedas |
| Precio de pedido | monedas |
| Resultado neto por pedido | monedas |
| Tiempo de producción | minutos de juego |
| Capacidad y espacio de inventario | unidades/lotes |

Los costos reales en COP, si se investigan, deben quedar en una tabla de referencia separada con fuente, fecha, ciudad, unidad y tipo de mercado. No convertir automáticamente COP a monedas internas.

## 6. Incertidumbres que deben permanecer visibles

1. La ubicación de referencia de precios reales no está resuelta: documentos anteriores mencionan Pereira, mientras que una búsqueda reciente encontró referencias de Cali. No elegir una ciudad hasta verificar cuál corresponde al escenario económico que se quiere representar.
2. Las fichas ficticias son recetas de diseño, no validación culinaria o comercial.
3. Los rendimientos de las nueve recetas ficticias son objetivos de lote para el juego.
4. La ficha de mantecada no contiene tamaño de porción ni proceso completo; conservar esos campos como pendientes.
5. La receta física propuesta de Pan de la casa y la alternativa de Galletas no coinciden exactamente con sus simulaciones económicas anteriores. Debe elegirse una versión y recalcular antes de programar.

## 7. Orden de validación

1. Confirmar internamente las fichas y sus rendimientos, sin tocar código.
2. Completar costos de ingredientes y operación con unidades coherentes.
3. Simular perfiles casual, frecuente e intensivo con días sin actividad.
4. Verificar que ninguna combinación de recetas aumente la demanda o permita duplicar ventas.
5. Definir desbloqueos y límites de inventario.
6. Preparar especificación técnica y pruebas automatizadas en una rama aislada.
7. Solo después de aprobación explícita, considerar implementación; no alterar economía activa, partida, visuales aprobados, integración PAN ni Supabase remoto durante esta fase.

**Estado final de este documento:** propuesta de catálogo para revisión. No cambia el juego, la economía activa, la partida ni el despliegue.

## 8. Propuestas de resolución para cerrar el diseño (no aprobadas)

Para avanzar sin convertir supuestos en hechos, se registran estas recomendaciones como propuestas pendientes:

| Tema | Propuesta de diseño | Por qué | Estado |
|---|---|---|---|
| Pan de la casa | Mantener intacto el BREAD_HOUSE histórico y asignar al producto ficticio un código nuevo, sin reutilizar su receta ni SKU. | Evita alterar partidas y contratos existentes. | Pendiente de aprobación |
| Galletas | Usar como única candidata la ficha detallada del catálogo (500 g de harina y complementos desglosados); retirar el kit antiguo de cualquier nuevo cálculo. | Evita doble conteo y dos recetas distintas bajo el mismo nombre. | Pendiente de aprobación |
| Churros | Mantener el aceite fuera del inventario de ingredientes hasta conocer una cantidad medible por lote; modelarlo provisionalmente como costo operativo explícito, sin duplicarlo. | La ficha actual no define volumen consumido ni recuperación/reutilización. | Pendiente de aprobación |
| Brazo de reina | Fabricar un lote y registrar 12 porciones vendibles como salida del lote. | El rendimiento de la ficha ya está expresado en 12 porciones y simplifica pedidos e inventario. | Pendiente de aprobación |
| Torta sencilla | Fabricar un lote y registrar 12 porciones vendibles como salida del lote. | Mantiene coherencia con brazo de reina y permite pedidos por porción sin inventar tamaños. | Pendiente de aprobación |
| Mantecada | Mantenerla bloqueada para producción digital hasta definir cómo se elige leche o agua y cómo se registra la esencia aproximada. No inventar gramos por porción ni proceso culinario. | Los datos aportados no permiten una reserva exacta y reproducible todavía. | Bloqueada por dato pendiente |
| Vasitos de crema | Descontar un vaso y una tapa por cada vasito producido, con SKU de empaque separado. | Evita que el empaque sea gratuito o se descuente como un único lote indivisible. | Pendiente de aprobación |

Estas propuestas no cambian la economía activa ni autorizan implementación. El siguiente trabajo documental es recalcular costos y escenarios solo después de mantener separados los datos confirmados, los supuestos de juego y los datos que siguen faltando.