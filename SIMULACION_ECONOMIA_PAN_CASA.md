# Simulación económica — Pan de la casa

**Versión:** 0.1  
**Fecha:** 11 de diciembre de 2026  
**Estado:** análisis y propuesta; no es balance definitivo ni está implementado.

## 1. Objetivo

Evaluar el primer ciclo económico de YESMAN BAKERY con producción en tiempo real, progreso mientras el juego está cerrado y pedidos que se recuperan progresivamente. La prioridad es que un jugador casual pueda progresar sin estar conectado constantemente y que la actividad frecuente no rompa la economía.

## 2. Valores de partida heredados del modelo provisional

| Concepto | Valor de prueba |
|---|---:|
| Monedas iniciales | 120 |
| Harina inicial | 12 kg |
| Consumo por lote | 2 kg |
| Precio interno de harina | 5 monedas/kg |
| Costo operativo por lote | 8 monedas |
| Costo total recurrente por lote | 18 monedas |
| Precio de venta por lote | 25 monedas |
| Resultado recurrente estimado | 7 monedas |
| Margen sobre venta | 28 % |

Los 12 kg iniciales se consideran una dotación de bienvenida ya entregada. Por eso, durante el primer ciclo no se descuenta nuevamente su precio de compra; sí se descuenta el costo operativo de cada lote. Cuando se agota esa dotación, reponer 12 kg cuesta 60 monedas.

Estos valores son parámetros de simulación, no precios reales colombianos ni balance aprobado.

## 3. Diseño de producción que se somete a prueba

- Tiempo inicial propuesto: 5 minutos por lote.
- El tiempo transcurre aunque el jugador cierre Telegram o la Mini App.
- Una sola línea/horno procesa los lotes secuencialmente.
- Se propone permitir una cola de hasta 6 lotes, limitada por ingredientes y monedas disponibles.
- Al añadir un lote a la cola, sus ingredientes y costo operativo quedan reservados para evitar gastar dos veces los mismos recursos.
- El servidor registra el inicio y la finalización; el reloj del teléfono no decide el resultado.
- No se propone acelerar producción mediante pagos.

Tiempo total para producir seis lotes en una sola línea:
- 3 minutos por lote: 18 minutos.
- 5 minutos por lote: 30 minutos.
- 10 minutos por lote: 60 minutos.

**Lectura:** 5 minutos parece una primera prueba razonable: el jugador nota que la producción tarda, pero seis lotes en cola no lo obligan a permanecer conectado durante horas. Debe validarse en pruebas reales de uso.

## 4. Demanda: propuesta de tablero progresivo

Se propone probar estas reglas:

- El tablero puede almacenar hasta 6 pedidos.
- Al comenzar el juego, se muestran 6 pedidos tutoriales/de bienvenida.
- Después de completar un pedido, se activa una recuperación global: aparece 1 nuevo pedido cada 4 horas, siempre que haya espacio, hasta un máximo de 6.
- Los pedidos no caducan por dejar de jugar.
- El tablero lleno no acumula pedidos adicionales.
- La demanda sostenida queda limitada aproximadamente a 6 pedidos por cada 24 horas una vez agotada la dotación inicial.
- Cada pedido de prueba acepta 1 lote de Pan de la casa y paga 25 monedas.

La recuperación global evita que cada pedido tenga un temporizador independiente. También permite que alguien que regresa una vez al día encuentre pedidos acumulados, mientras que quien entra muchas veces no puede generar una cantidad ilimitada de ventas.

El arranque con seis pedidos es una dotación inicial única; no debe confundirse con seis pedidos nuevos adicionales cada día.

## 5. Simulación de ingresos y costos

### Escenario A: demanda de 3 lotes diarios

| Concepto | Resultado diario |
|---|---:|
| Ventas | 75 monedas |
| Costo operativo | 24 monedas |
| Harina consumida | 6 kg |
| Costo de reposición de harina | 30 monedas |
| Resultado recurrente | +21 monedas |

### Escenario B: demanda de 6 lotes diarios

| Concepto | Resultado diario |
|---|---:|
| Ventas | 150 monedas |
| Costo operativo | 48 monedas |
| Harina consumida | 12 kg |
| Costo de reposición de harina | 60 monedas |
| Resultado recurrente | +42 monedas |

### Escenario C: demanda de 9 lotes diarios

| Concepto | Resultado diario |
|---|---:|
| Ventas | 225 monedas |
| Costo operativo | 72 monedas |
| Harina consumida | 18 kg |
| Costo de reposición de harina | 90 monedas |
| Resultado recurrente | +63 monedas |

El escenario C solo es una referencia matemática: no encaja con el tablero propuesto de seis pedidos diarios sostenidos. No debe habilitarse sin revisar capacidad, demanda y fuentes adicionales de recursos.

### Evolución del saldo en el escenario de 6 lotes

Supuestos: seis ventas completadas cada día; harina inicial gratuita de 12 kg; reposición de 12 kg por 60 monedas desde el segundo ciclo; costo operativo de 8 monedas por lote; sin mejoras, misiones, pérdidas, impuestos, productos vencidos ni otros gastos.

| Momento | Saldo estimado |
|---|---:|
| Inicio | 120 |
| Después del primer ciclo de 6 lotes | 222 |
| Después del segundo ciclo | 264 |
| Después de 7 ciclos | 474 |
| Después de 30 ciclos | 1.440 |

La ganancia recurrente es 42 monedas por cada seis lotes, una vez agotada la harina inicial. El saldo creciente no demuestra por sí solo que la economía sea sostenible: faltan gastos de expansión, mejoras, almacenamiento y cambios de demanda. Estos sumideros deben aportar decisiones interesantes, no ser multas artificiales.

## 5.1 Simulación por perfiles durante 30 y 90 días

Para comparar perfiles se supone que cada jugador vende todos los lotes que produce y que la harina inicial de 12 kg es una dotación gratuita. Cuando no alcanza, compra exactamente la harina necesaria a 5 monedas/kg. Cada lote consume 2 kg y cuesta 8 monedas de operación. No se incluyen mejoras, misiones, cambios de precios, límites de capacidad adicionales ni costos de infraestructura.

| Perfil de actividad | Lotes vendidos al día | Saldo al día 30 | Saldo al día 90 |
|---|---:|---:|---:|
| Casual | 1 | 390 | 810 |
| Frecuente | 3 | 810 | 2.070 |
| Intensivo | 6 | 1.440 | 3.960 |

### Interpretación

- Cada lote vendido deja 7 monedas después de reponer harina y cubrir el costo operativo.
- La diferencia entre perfiles proviene principalmente de cuántos pedidos pueden completar, no de conectarse más veces.
- El tablero de seis pedidos y su recuperación de uno cada cuatro horas establece un máximo teórico cercano a seis ventas por día, pero no garantiza que el jugador tenga ingredientes, tiempo o productos listos.
- En el modelo actual, el jugador intensivo puede acumular 3.960 monedas al día 90, frente a 120 iniciales. Esto indica que no debemos añadir nuevas fuentes de monedas ni mejoras comprables sin diseñar antes usos atractivos y proporcionados para los saldos acumulados.
- No conviene resolver la acumulación con gastos obligatorios o pérdidas arbitrarias. Las futuras mejoras deben ofrecer decisiones útiles y tener precios probados.

**Importante:** estos resultados suponen ventas completas todos los días. No representan una predicción de comportamiento real ni prueban todavía que exista demanda suficiente.

## 6. Comparación de perfiles

| Perfil | Comportamiento esperado | Resultado buscado |
|---|---|---|
| Casual | Entra una vez al día o menos | Encuentra hasta 6 pedidos acumulados y puede organizar su producción sin perder oportunidades por ausencia. |
| Frecuente | Entra varias veces al día | Puede revisar y organizar la cola, pero no supera el ritmo de reposición de pedidos. |
| Competitivo | Optimiza horarios y recursos | Obtiene comodidad y mejor planificación, no una emisión ilimitada de monedas. |

La igualdad no significa que todos jueguen igual; significa que conectarse más veces no debe multiplicar la demanda disponible ni crear una ventaja económica desproporcionada.

## 7. Reglas de protección y casos de prueba

1. El servidor calcula cuándo termina cada lote usando marcas de tiempo confiables.
2. No se puede vender un lote que no haya terminado.
3. No se puede completar dos veces el mismo pedido.
4. La cola no puede reservar más harina o monedas de las disponibles.
5. Las solicitudes repetidas no duplican producción, ventas ni recompensas.
6. Los pedidos acumulados tienen un máximo visible de seis.
7. La ausencia del jugador no destruye productos ni ingredientes en esta primera prueba.
8. El historial registra costos, reservas, producción, ventas y saldo resultante.
9. Deben probarse cambios de zona horaria, reloj del dispositivo incorrecto, desconexión, recarga y solicitudes simultáneas.

## 8. Investigación externa: referentes y señales de comunidad

Se consultaron páginas de tiendas, reseñas y conversaciones comunitarias sobre juegos de gestión y panadería. Son señales cualitativas, no una encuesta representativa ni prueba de que una mecánica concreta garantice retención.

- Idle Bakery Tycoon: su ficha describe producción e ingresos mientras la aplicación está cerrada, con una ventana limitada de progreso offline y aceleraciones publicitarias opcionales. Referencia: https://play.google.com/store/apps/details?id=com.manextapps.idlebakery
- Bakery Simulator: Idle Tycoon: su ficha de App Store describe producción, reposición de estantes y caja que sigue generando ingresos cuando el jugador se ausenta. Referencia: https://apps.apple.com/us/app/bakery-simulator-idle-tycoon/id6823446041
- Hay Day: reseñas y comunidades permiten observar la profundidad de las cadenas de producción, pero también frustraciones por tiempos, espacio de almacenamiento y presión de eventos. Referencias:
  - https://www.reddit.com/r/HayDay/comments/1ygy4zt/anyone_else_completely_burned_out_by_how/
  - https://www.reddit.com/r/HayDay/comments/1nbjg6m
  - https://reviews.handdaily.com/games/hay-day/
- BakeShop: My Cake Bakery Empire: reseñas recopiladas señalan que los límites de inventario, los bloqueos de progreso y la estabilidad pueden afectar la experiencia. Referencia: https://www.appbrain.com/app/bakeshop%E3%83%BBmy-cake-bakery-empire/com.bakeshop.my.cake.bakery.empire

### Lecciones adoptadas

- Progreso offline útil, pero acotado por la capacidad real del sistema.
- Evitar esperas y eventos que conviertan el juego en una obligación diaria.
- No saturar inventario ni bloquear al jugador con límites poco claros.
- Mantener el juego estable y guardar el progreso de forma confiable.
- No vender aceleraciones que resuelvan frustraciones creadas artificialmente.

## 9. Decisión provisional recomendada

Para la primera prueba económica se recomienda conservar:

- 5 minutos por lote.
- Cola secuencial de hasta 6 lotes.
- Pedidos con capacidad máxima de 6.
- Recuperación de 1 pedido cada 4 horas después de completar uno.
- Pedidos sin caducidad.
- Producción y temporizadores validados por servidor.
- Monedas ficticias separadas de $PAN.

**No implementar todavía:** galletas, caducidad de alimentos, empleados, mejoras de horno, anuncios, pagos, recompensas PAN ni mercado entre jugadores.

## 10. Qué falta validar antes de programar

- Si cinco minutos se sienten adecuados en una prueba móvil.
- Si una cola de seis lotes es comprensible y cómoda.
- Si seis pedidos diarios mantienen una progresión interesante durante varias semanas.
- Qué usos razonables tendrán las monedas para evitar acumulación excesiva.
- Si el jugador debe elegir entre varios tipos de pedido en una fase posterior.

**Regla:** este documento es una simulación de diseño. No modifica el código ni convierte los valores provisionales en reglas definitivas.
