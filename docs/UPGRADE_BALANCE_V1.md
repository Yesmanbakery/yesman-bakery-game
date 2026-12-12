# YESMAN BAKERY — balance de la primera mejora de horno

**Versión:** propuesta de simulación 0.1  
**Estado:** análisis; no es una mejora comprable ni un balance aprobado.  
**Dependencia:** sistema de progresión y economía MVP.

## 1. Candidato que se va a evaluar

La primera mejora candidata es **Horno eficiente I**. Su posible efecto sería reducir el costo operativo ficticio por pan, manteniendo la misma receta, consumo de harina, duración de 300 segundos y producción de una unidad.

Se elige este tipo de efecto para la simulación porque:
- no acelera la producción ni multiplica la oferta;
- no crea pan ni monedas automáticamente;
- el beneficio aparece únicamente cuando el jugador completa producción válida;
- puede medirse con el libro económico.

**No se ha decidido todavía que este sea el efecto definitivo.** La reducción de costo es una hipótesis que debe compararse con otras mejoras.

## 2. Punto de partida verificado en el diseño del MVP

| Parámetro | Valor actual |
| --- | ---: |
| Precio de harina | 5 monedas/kg |
| Harina por pan | 2 kg |
| Costo de harina por pan | 10 monedas |
| Costo operativo por pan | 8 monedas |
| Ingreso por pedido | 25 monedas |
| Tiempo de producción | 300 segundos |
| Pan por lote | 1 |

Ciclo recurrente por pan:
- costo directo: 10 + 8 = 18 monedas;
- ingreso: 25 monedas;
- contribución antes de otros costos: 7 monedas (28%).

Un ciclo de seis panes, comprando la harina, consume 60 monedas en harina y 48 en operación, y genera 150 monedas al entregar los seis pedidos. La contribución del ciclo es 42 monedas.

La harina inicial gratuita no se usa para calcular el retorno de una mejora, porque inflaría artificialmente la rentabilidad percibida.

## 3. Escenarios de sensibilidad

El simulador compara dos variables, sin declararlas precios oficiales:

- inversión hipotética: 25, 50 o 75 monedas;
- ahorro hipotético: 1 o 2 monedas por pan completado.

| Inversión hipotética | Ahorro por pan | Panes para recuperar inversión | Ciclos completos de 6 panes |
| ---: | ---: | ---: | ---: |
| 25 | 1 | 25 | 5 |
| 50 | 1 | 50 | 9 |
| 75 | 1 | 75 | 13 |
| 25 | 2 | 13 | 3 |
| 50 | 2 | 25 | 5 |
| 75 | 2 | 38 | 7 |

Los ciclos se redondean hacia arriba y representan tandas de seis panes; no son días ni semanas. No se conoce todavía la demanda real, el tiempo que el jugador dedica al juego ni cuántos pedidos logra completar por sesión, por lo que no se debe prometer un plazo calendario de recuperación.

## 4. Límites y salvaguardas

1. La mejora no modifica trabajos que ya estén en curso.
2. El servidor debe aplicar el costo operativo versionado al crear el lote, para que una actualización no cambie retroactivamente una producción iniciada.
3. Comprar una mejora debe descontar monedas, registrar el movimiento en el ledger y activar el nivel en una única transacción.
4. Una clave de idempotencia debe impedir cobros dobles por doble toque o reintento de red.
5. El cliente no decide el precio, el ahorro ni el nivel de mejora.
6. No se permite que el ahorro reduzca el costo por debajo de cero.
7. No se agregan ingresos automáticos, multiplicadores de recompensa ni recompensas por tiempo desconectado.
8. La mejora debe tener requisitos de nivel y equipo claramente visibles antes de la compra.

## 5. Datos que faltan para aprobarla

- observar si los jugadores completan realmente pedidos de forma recurrente;
- medir cuántos panes se producen por sesión y por día;
- decidir si la primera mejora debe ahorrar costos o mejorar otra capacidad;
- revisar la inflación de monedas después de varias tandas;
- considerar costos adicionales todavía ausentes del prototipo (energía, mantenimiento, empaques, salarios y transporte);
- definir el precio y ahorro finales con base en pruebas, no por intuición.

## 6. Criterio de decisión

La mejora sólo pasa a implementación cuando:
- su beneficio es comprensible y medible;
- el retorno se expresa en panes/ciclos y no en promesas de tiempo;
- el jugador puede comprarla sin quedarse sin capital para operar;
- el ahorro no vuelve irrelevante la compra recurrente de harina ni los pedidos;
- pruebas automáticas verifican compra atómica, doble solicitud, saldo insuficiente y efecto sólo en nuevos lotes.

**Decisión actual:** mantener Horno eficiente I como candidato de estudio. No añadir tablas, RPC, botones ni cobros en el juego hasta validar el balance con pruebas de juego.
