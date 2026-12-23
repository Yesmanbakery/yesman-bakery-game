# Comparativa de modelos de pedido y margen por lote — V0.1

**Fecha:** 22 de diciembre de 2026  
**Estado:** simulación documental; no aprobada ni implementada.  
**Proyecto:** YESMAN BAKERY / Telegram Mini App.  
**Rama:** `docs/catalogo-recetas-ficticias-v0-1`

## 1. Pregunta que resuelve

Comparar tres formas de vender lo producido sin confundir:
- la cantidad física fabricada por lote;
- la cantidad que retira cada pedido;
- el margen total que puede generar un lote;
- la cantidad de pedidos que el tablero permite ofrecer.

La mantecada sigue siendo la única receta real. Las otras nueve fichas son ficticias. Todos los importes son monedas internas simuladas, no COP, ingresos reales ni PAN.

**Este documento no aprueba ninguna receta, precio, recompensa, tamaño de paquete ni regla del juego.** Usa cifras preliminares únicamente para mostrar riesgos matemáticos.

## 2. Límites técnicos que no deben cambiarse por esta simulación

La auditoría del backend actual encontró:
- seis pedidos iniciales por jugador;
- un solo reloj de reposición por jugador, con vencimiento cada cuatro horas;
- como máximo una reposición materializada por consulta de estado cuando hay espacio;
- máximo seis pedidos abiertos;
- si el tablero está lleno, la reposición espera; los intervalos no se acumulan como una cola ilimitada;
- los seis pedidos iniciales actuales son de `BREAD_HOUSE`, no de los diez productos propuestos;
- producción secuencial: un trabajo en procesamiento por jugador y hasta seis trabajos activos en cola;
- el flujo de Telegram actual solo inicia `BREAD_HOUSE`.

Por tanto, seis espacios no son seis pedidos nuevos diarios garantizados. El techo teórico posterior al tablero inicial es de hasta seis reposiciones por cada periodo de 24 horas, si el jugador libera espacios y consulta oportunamente. El diseño de diez productos todavía no está conectado a ese flujo.

## 3. Base numérica usada

Se toma el costeo V0.2, que es una simulación preliminar y no aprobada:

| Producto | Rendimiento por lote | Tiempo propuesto | Costo por lote | Precio de pedido de prueba | Margen de prueba por lote |
|---|---:|---:|---:|---:|---:|
| Pan de la casa | 20 | 5 min | 15,905 | 23 | 7,095 |
| Galletas caseras | 20 | 6 min | 19,881 | 27 | 7,119 |
| Pan agridulce | 20 | 7 min | 17,578 | 25 | 7,422 |
| Pan calentano | 16 | 8 min | 22,434 | 30 | 7,566 |
| Churros | 20 | 8 min | 16,548 | 24 | 7,452 |
| Pan de queso | 16 | 8 min | 19,563 | 27 | 7,437 |
| Mantecada (escenario leche) | 92 porciones | 10 min | 165,000 | 172 | 7,000 |
| Brazo de reina | 12 porciones | 12 min | 25,170 | 33 | 7,830 |
| Torta sencilla | 12 porciones | 15 min | 38,100 | 46 | 7,900 |
| Vasitos de crema | 12 vasitos | 10 min | 30,660 | 38 | 7,340 |

El promedio simple de los márgenes de prueba es **7,4161 monedas por lote/pedido**. El rango es 7,00 a 7,90. La duración media simple es 8,9 minutos, pero el margen por minuto varía aproximadamente de 0,527 a 1,419. Esta diferencia puede incentivar especialización en pan de la casa si el jugador puede elegir libremente.

En mantecada se utiliza solo el escenario de costo con leche para esta tabla comparativa; el escenario con agua daría un costo diferente. No se elige variante ni se modifica la fórmula.

## 4. Modelo A — pedido por lote completo

**Regla:** una producción genera el lote entero y un pedido retira exactamente todo ese lote.

Ejemplos:
- pan de la casa: 20 panes por pedido;
- galletas: 20 galletas por pedido;
- mantecada: 92 porciones por pedido;
- vasitos: 12 vasitos por pedido.

**Resultado matemático:** el margen de prueba queda alrededor de 7 monedas por lote, independientemente del número de unidades físicas dentro de él.

**Ventajas**
- sencillo de implementar y conciliar;
- no deja sobrantes de lote después de entregar;
- limita el margen a una vez por lote si no hay duplicación;
- mantiene el volumen total de pedidos sujeto al tablero global.

**Desventajas**
- un pedido de mantecada retira 92 porciones, mientras que otros pedidos retiran 12, 16 o 20 unidades;
- el pago total no refleja el valor unitario de forma uniforme;
- puede sentirse extraño para el jugador si la presentación no explica claramente el volumen.

**Lectura:** es el modelo más simple para un primer MVP, pero solo sería aceptable si la pantalla informa con claridad la cantidad total que entrega cada pedido y si la economía se balancea por lote, no por unidad.

## 5. Modelo B — fraccionar el lote y mantener el mismo margen por pedido

**Regla hipotética:** el inventario se divide en paquetes y cada paquete conserva aproximadamente el margen del pedido completo.

No se asignan tamaños reales de paquete; los siguientes son ejemplos matemáticos, no recomendaciones comerciales:

| Lote | Ejemplo de fraccionamiento | Pedidos posibles del mismo lote | Margen si cada paquete conserva ~7 monedas |
|---|---:|---:|---:|
| Mantecada: 92 porciones | 23 paquetes de 4 | 23 | ~161 monedas |
| Pan de la casa: 20 panes | 4 paquetes de 5 | 4 | ~28 monedas |
| Galletas: 20 unidades | 4 paquetes de 5 | 4 | ~28 monedas |
| Vasitos: 12 unidades | 3 paquetes de 4 | 3 | ~21 monedas |

El ejemplo de mantecada multiplica el margen del lote de aproximadamente 7 a 161 monedas. Es un aumento de 23 veces sin producir más ingredientes ni usar más tiempo de horno.

**Conclusión:** este modelo no debe adoptarse. Pagar el margen objetivo completo por cada fracción rompe el límite económico por lote y podría convertir la receta de mayor rendimiento en una fuente desproporcionada de monedas.

## 6. Modelo C — fraccionar el lote y limitar el margen total del lote

**Regla hipotética:** se permiten varios pedidos por lote, pero la suma de los márgenes de todos ellos no puede superar el presupuesto de margen aprobado para ese lote.

Ejemplo exclusivamente ilustrativo si se mantuviera un margen total de 7 monedas:
- 1 pedido por lote: margen total 7;
- 4 paquetes: margen medio 1,75 por paquete;
- 23 paquetes de mantecada: margen medio aproximado 0,304 por paquete.

La cifra de 7 monedas no es un objetivo aprobado; solo se conserva para mostrar el mecanismo.

**Ventajas**
- permite venta fraccionada sin multiplicar el margen del lote;
- el ingreso total queda limitado por lote;
- facilita comprobar que el fraccionamiento no crea monedas adicionales.

**Desventajas**
- exige un presupuesto de margen por lote y redondeos coherentes;
- los pedidos pequeños podrían sentirse poco atractivos si el margen se divide demasiado;
- requiere controlar reservas y consumo parcial del inventario;
- complica concurrencia, cancelaciones, devoluciones y sobrantes;
- necesita definir tamaños comerciales antes de balancear precios.

**Conclusión:** es matemáticamente más seguro que el Modelo B, pero no conviene implementarlo hasta que los tamaños de paquete y la experiencia de pedido estén definidos.

## 7. Comparación resumida

| Criterio | A: lote completo | B: fracción con margen repetido | C: fracción con margen total limitado |
|---|---|---|---|
| Complejidad | Baja | Media | Alta |
| Riesgo de multiplicar emisión | Bajo | Muy alto | Bajo si el límite se aplica correctamente |
| Sobrantes | No | Sí, hasta agotar lote | Sí, hasta agotar lote |
| Flexibilidad comercial | Baja | Alta | Alta |
| Claridad para MVP | Alta si se muestra el lote | Media | Media/baja |
| Requiere definir paquetes | No, si lote completo es la presentación | Sí | Sí |
| Recomendación actual | Candidato de MVP, pendiente | Descartar | Estudiar en fase posterior |

## 8. Sensibilidad de actividad bajo el reloj global actual

El siguiente cuadro aplica el margen medio hipotético de 7,4161 por pedido a los volúmenes ilustrativos de actividad que ya se habían utilizado en los escenarios de conexión. No es una predicción de jugadores ni una promesa de saldo. Supone que cada pedido consume un lote completo, que los costos del lote ya incluyen todos los insumos y operación, y que no hay otras fuentes, gastos o recompensas.

| Perfil ilustrativo | Pedidos entregados en 30 días (supuesto) | Margen medio simulado por pedido | Neto interno simulado en 30 días |
|---|---:|---:|---:|
| Ocasional | 36 | 7,4161 | 266,98 |
| Regular | 66 | 7,4161 | 489,46 |
| Frecuente | 96 | 7,4161 | 711,95 |
| Muy activo | 186 | 7,4161 | 1.379,39 |

Los conteos de pedidos provienen de escenarios teóricos de consulta/reposición, no de telemetría observada. La cifra de 186 supone seis pedidos iniciales y hasta 180 reposiciones en 30 días, con disponibilidad de espacios y consultas oportunas. La mezcla real de productos cambiaría el margen; el promedio simple da el mismo peso a cada receta y no representa una distribución de demanda.

**Importante:** estos cálculos no se pueden trasladar a la economía activa. Los seis pedidos iniciales reales actuales pagan 25 monedas por `BREAD_HOUSE`, y su ciclo recurrente auditado deja aproximadamente 7 monedas después de comprar harina y pagar operación. La tabla anterior es un escenario distinto para un catálogo hipotético todavía no habilitado.

## 9. Capacidad de producción y cola

Los tiempos propuestos de los diez lotes van de 5 a 15 minutos, con promedio simple de 8,9 minutos. Como el backend actual procesa un trabajo a la vez, el tiempo de horno se suma si el jugador inicia varios trabajos.

Sin embargo, bajo el reloj global de pedidos, la reposición potencial es mucho más lenta que el horno: como máximo una nueva orden cada cuatro horas. Por eso, el horno no parece ser el cuello de botella para atender solo la reposición máxima teórica de seis órdenes al día. Sí puede haber espera si el jugador intenta producir varios lotes a la vez, o si se cambia en el futuro la cadencia de pedidos.

No se recomienda aumentar simultaneidad, trabajos activos ni frecuencia de pedidos para compensar recetas más largas. Primero debe medirse la experiencia con el límite actual.

## 10. Riesgos y controles obligatorios para cualquier futuro modelo

1. El margen total por lote debe ser verificable y no depender de cuántas veces se divida.
2. Un lote solo puede acreditar la cantidad de unidades que su versión de receta produjo.
3. La suma de pedidos entregados no puede superar el inventario disponible del lote.
4. Las reservas de unidades deben ser atómicas y liberarse al cancelar.
5. La confirmación de pedido descuenta inventario y acredita recompensa una sola vez.
6. Un reintento o doble toque no duplica venta, consumo ni pago.
7. Los pedidos de todos los productos comparten el límite global de seis.
8. Los productos nuevos reemplazan o diversifican el contenido de los seis espacios; no crean tableros adicionales.
9. La cadencia de cuatro horas no se multiplica por producto.
10. La fórmula y el rendimiento quedan versionados para que cambios posteriores no alteren lotes existentes.
11. La interfaz muestra unidades exactas, tamaño de presentación, costo y pago antes de confirmar.
12. Los costos ficticios internos permanecen separados de COP, ingresos reales y PAN.

## 11. Recomendación documental

- Mantener el Modelo A (lote completo) como candidato de prueba documental para un MVP, sin aprobarlo todavía.
- Descartar el Modelo B porque multiplica el margen por lote al fraccionar.
- Conservar el Modelo C como alternativa futura solo si se desea vender paquetes o porciones.
- No fijar aún tamaños de paquete ni precios.
- No modificar el reloj global, los seis espacios, el flujo actual de `BREAD_HOUSE` ni el horno.
- Antes de implementar el catálogo, resolver las decisiones bloqueantes de la matriz de reconciliación y ejecutar pruebas económicas con una mezcla de productos ponderada, no con promedio simple únicamente.

## 12. Estado final

Esta comparación es una herramienta de decisión, no una aprobación del balance. No cambia recetas, precios, recompensas, inventarios, pedidos, código, UI, partida, marketplace, PAN, Supabase remoto ni despliegue. No requiere ninguna acción del jugador ahora.
