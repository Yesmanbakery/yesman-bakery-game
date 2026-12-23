# Simulación comparativa de asignación de pedidos — V0.1

**Fecha:** 22 de diciembre de 2026  
**Proyecto:** YESMAN BAKERY / Telegram Mini App.  
**Rama:** `docs/catalogo-recetas-ficticias-v0-1`  
**Estado:** simulación documental; no aprobada ni implementada.

## 1. Pregunta y alcance

Se comparan cuatro modelos de asignación:

- **A — elección libre:** el jugador elige siempre el producto con mayor margen por minuto.
- **B — aleatorio uniforme:** el servidor asigna cualquiera de los diez productos con igual probabilidad.
- **C — rotación equilibrada:** cada jugador recorre los diez productos sin repetir hasta completar la vuelta; el punto inicial se desplaza por jugador.
- **E — elección limitada:** el servidor muestra dos o tres productos distintos elegidos al azar; el jugador escoge entre ellos el de mayor margen por minuto.

La mantecada es la única receta real del proyecto. Las otras nueve recetas son ficticias. Los diez productos, precios, costos, márgenes y tiempos usados aquí son parámetros preliminares de juego, no datos de mercado ni balance aprobado.

No se cambia el juego activo, su interfaz, la partida, la economía actual, Supabase, marketplace, PAN ni despliegue.

## 2. Datos de entrada

Se usan los netos por lote de la tabla de costeo V0.2 y los tiempos de juego de la matriz de reconciliación. Para mantecada se conserva solo el escenario contable con leche, sin resolver la receta real «leche/agua».

| Producto | Neto por lote (🪙) | Tiempo de juego (min) | Neto/min (🪙) |
|---|---:|---:|---:|
| Pan de la casa | 7,095 | 5 | 1,419 |
| Galletas caseras | 7,119 | 6 | 1,187 |
| Pan agridulce | 7,422 | 7 | 1,060 |
| Pan calentano | 7,566 | 8 | 0,946 |
| Churros | 7,452 | 8 | 0,932 |
| Pan de queso | 7,437 | 8 | 0,930 |
| Mantecada (escenario leche) | 7,000 | 10 | 0,700 |
| Brazo de reina | 7,830 | 12 | 0,653 |
| Torta sencilla | 7,900 | 15 | 0,527 |
| Vasitos de crema | 7,340 | 10 | 0,734 |

Los valores de neto se derivan de precios de pedido de prueba menos costo total por lote. El precio de prueba se construyó para dejar aproximadamente siete monedas por lote. No es una recompensa aprobada.

## 3. Escenario común

Se usa un escenario de 30 días con 12 días sin conexión y dos visitas en cada uno de los 18 días activos. Bajo la hipótesis simplificada de visitas separadas al menos cuatro horas, tablero con espacio y entrega de un pedido por visita, el techo anterior era de 42 pedidos: seis iniciales más 36 reposiciones.

Para no mezclar el sistema histórico con recetas nuevas, la comparación asigna los **36 pedidos hipotéticos posteriores**. Los seis pedidos iniciales actuales siguen siendo `BREAD_HOUSE` y no se les atribuye el margen de estas diez fichas.

Se simulan 10.000 jugadores sintéticos, cada uno con 36 asignaciones. La simulación no consulta datos personales ni telemetría real.

## 4. Método reproducible

- Generador pseudoaleatorio con semilla fija: `20261222`.
- **A:** cada una de las 36 asignaciones va al pan de la casa, que tiene el mayor neto/minuto de esta tabla.
- **B:** cada asignación elige uniformemente entre los diez productos.
- **C:** cada jugador recibe una posición inicial distinta dentro de la secuencia de diez productos; luego la secuencia avanza sin repetir hasta completar la vuelta.
- **E2 / E3:** para cada pedido se sortean dos o tres productos distintos con igual probabilidad; el jugador elige el de mayor neto/minuto. Los productos descartados no crean pedidos, recompensas ni reposiciones.
- Todos los modelos reciben el mismo número de asignaciones. El margen total es la suma de netos por lote; el tiempo es la suma de tiempos de producción. No se supone que seis trabajos puedan procesarse en paralelo.

La desviación estándar entre jugadores mide cuánto varía el resultado total entre jugadores con el mismo número de asignaciones. En C la variación residual proviene del desplazamiento inicial de la rotación; en B y E, de los sorteos.

## 5. Resultado principal: 36 asignaciones por jugador

Promedios de los 10.000 jugadores:

| Modelo | Neto por lote (🪙) | Tiempo por lote (min) | Neto por hora de producción (🪙) | Participación media del producto más repetido | Desv. estándar del neto total por jugador (🪙) |
|---|---:|---:|---:|---:|---:|
| A — libre | 7,095 | 5,00 | 85,14 | 100,0% | 0,000 |
| B — aleatorio | 7,417 | 8,90 | 50,02 | 18,8% | 1,705 |
| C — rotación | 7,416 | 8,90 | 50,00 | 11,1% | 0,385 |
| E2 — dos opciones | 7,312 | 7,21 | 60,89 | 24,7% | 1,218 |
| E3 — tres opciones | 7,269 | 6,53 | 66,83 | 32,7% | 1,107 |

### Lectura

1. **A maximiza el rendimiento del tiempo, pero destruye la variedad.** Todos los pedidos se concentran en pan de la casa. El neto total es algo menor porque esa receta tiene un neto por lote ligeramente inferior al promedio, aunque termina mucho más rápido.
2. **B distribuye bien el promedio colectivo, pero no garantiza equidad individual.** En ventanas de 36 pedidos, cada jugador puede recibir mezclas distintas; la desviación del neto total es más de cuatro veces la de C.
3. **C es el más equilibrado y predecible.** Cada jugador recibe tres o cuatro lotes de cada producto. Su variación de neto entre jugadores es la menor, y evita la concentración sistemática.
4. **E2 y E3 son compromisos.** Dan autonomía y acortan el tiempo promedio frente a B/C, pero el jugador tiende a elegir los productos más rápidos. Con tres opciones, la concentración aumenta y dos productos lentos prácticamente desaparecen.
5. **El margen por lote no basta para juzgar el esfuerzo.** Los netos fueron diseñados para quedar cerca de siete monedas; el tiempo cambia bastante. El neto por hora es una medida de eficiencia productiva, no una promesa de monedas por hora real: el reloj de pedidos, la cola, los insumos y la disponibilidad limitan el ritmo.

## 6. Distribución media de productos

Promedio de lotes de cada producto por jugador durante las 36 asignaciones:

| Producto | A libre | B aleatorio | C rotación | E2 | E3 |
|---|---:|---:|---:|---:|---:|
| Pan de la casa | 36,00 | 3,59 | 3,60 | 7,19 | 10,80 |
| Galletas caseras | 0,00 | 3,63 | 3,61 | 6,39 | 8,37 |
| Pan agridulce | 0,00 | 3,61 | 3,61 | 5,58 | 6,34 |
| Pan calentano | 0,00 | 3,60 | 3,60 | 4,81 | 4,51 |
| Churros | 0,00 | 3,61 | 3,59 | 4,03 | 2,98 |
| Pan de queso | 0,00 | 3,59 | 3,59 | 3,17 | 1,79 |
| Mantecada | 0,00 | 3,59 | 3,60 | 1,59 | 0,29 |
| Brazo de reina | 0,00 | 3,59 | 3,60 | 0,81 | 0,00 |
| Torta sencilla | 0,00 | 3,60 | 3,60 | 0,00 | 0,00 |
| Vasitos de crema | 0,00 | 3,60 | 3,60 | 2,43 | 0,92 |

E2 y E3 no son rotaciones equilibradas: son selecciones competitivas entre opciones. Aunque el servidor limite las opciones, el jugador sigue favoreciendo la relación neto/minuto y varias recetas lentas casi no aparecen.

## 7. ¿Qué modelo conviene?

**Para un primer catálogo estable, C — rotación equilibrada — sigue siendo la recomendación provisional.**

Motivos:
- evita que una receta con mejor tiempo domine todo el tablero;
- ofrece a cada jugador una mezcla comparable;
- reduce la variación económica causada por la suerte;
- es más fácil de explicar y auditar que los pesos ocultos;
- mantiene el mismo número de pedidos y no aumenta la emisión total.

E2 podría ser una alternativa posterior si la autonomía del jugador se considera más importante que la variedad estricta. No se recomienda E3 con los valores actuales: concentra demasiado la selección en los productos más rápidos.

No se recomienda A mientras los netos y tiempos estén tan desalineados. B es simple, pero la rotación ofrece mayor previsibilidad sin cambiar el promedio colectivo de margen y tiempo.

## 8. Salvaguardas que siguen siendo obligatorias

Cualquiera que sea el modelo final:
1. Solo puede incluir productos aprobados, desbloqueados y abastecibles.
2. Se conservan seis espacios abiertos y el reloj global de cuatro horas.
3. Una consulta materializa como máximo una reposición; los intervalos perdidos no se acumulan.
4. Las opciones descartadas no crean pedidos, monedas, XP ni reposiciones.
5. La rotación o el sorteo deben ser persistentes, idempotentes y resistentes a concurrencia.
6. Un lote solo puede financiar el margen total aprobado una vez; no se replica el neto por porción o paquete.
7. No se altera el significado histórico de `BREAD_HOUSE`.
8. No se activa una receta con unidad, presentación, ingrediente o costo bloqueante.

## 9. Límites y siguiente paso

La simulación usa diez productos hipotéticos y costos internos provisionales. No representa demanda observada, preferencia real de jugadores, disponibilidad de inventario ni resultados de producción real. El modelo C supone que todos los productos de la vuelta están aprobados y son producibles; en el sistema real habría que saltar temporalmente una receta no abastecible sin avanzar injustamente el turno.

Antes de programar, falta resolver las decisiones bloqueantes del catálogo: fichas definitivas, unidades de salida, presentaciones comerciales, paquetes de abastecimiento y tratamiento de la mantecada. También habría que revisar el balance con precios y tiempos aprobados.

**Conclusión:** la rotación C gana en equidad, variedad y previsibilidad. E2 es la alternativa si se desea algo más de elección. Esta conclusión es documental y provisional; no autoriza cambios técnicos ni activa recetas nuevas.
