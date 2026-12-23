# Simulación de actividad, días sin conexión y mezcla de productos — V0.1

**Fecha:** 22 de diciembre de 2026  
**Proyecto:** YESMAN BAKERY / Telegram Mini App.  
**Rama:** `docs/catalogo-recetas-ficticias-v0-1`  
**Estado:** simulación documental; no aprobada ni implementada.

## 1. Objetivo y límites

Esta simulación combina tres variables que antes se habían estudiado por separado: días sin conexión, frecuencia de visitas y mezcla de productos. Busca comparar el avance posible de jugadores con distinta actividad sin convertir los máximos técnicos en promesas de recompensa.

La mantecada es la única receta real del proyecto. Las otras nueve recetas son ficticias. Los márgenes, precios y tiempos usados aquí son parámetros preliminares del costeo V0.2 y del catálogo V0.1; no son precios reales, balance aprobado, COP ni PAN.

**No se modifica el juego activo.** No se cambia el tablero, su reloj, la cola, las recetas habilitadas, la interfaz, la partida, Supabase ni el despliegue.

## 2. Reglas técnicas respetadas

La simulación conserva las reglas observadas en el backend actual:

- Seis pedidos iniciales, una sola vez.
- Máximo seis pedidos abiertos al mismo tiempo.
- Un reloj global por jugador; el siguiente vencimiento se programa cuatro horas después de una reposición.
- La reposición solo se materializa al consultar el estado, si hay espacio libre y el reloj venció.
- Como máximo se materializa un pedido por consulta. Los intervalos perdidos no se acumulan.
- Si el tablero está lleno, no se repone. Al liberar un espacio, una consulta posterior puede materializar un pedido si el reloj ya venció.
- Producción secuencial: un trabajo procesándose por jugador y hasta seis trabajos activos en total (en cola más procesando).
- Los trabajos completan por tiempo del servidor; no es necesario mantener la pantalla abierta.

**Distinción esencial:** seis espacios simultáneos no son un límite diario de seis pedidos. Tampoco significan que aparezcan seis pedidos nuevos cada día.

## 3. Supuestos de esta simulación de actividad

Para poder comparar perfiles se utiliza un modelo deliberadamente sencillo:

1. Ventana de observación: 30 días.
2. Días sin conexión: 4, 8, 12 o 20; los demás son días activos.
3. En cada día activo se consideran 1, 2 o 3 visitas. Para que cada visita pueda encontrar vencido el reloj, las visitas de un mismo día se suponen separadas por al menos cuatro horas.
4. El jugador mantiene espacio en el tablero y completa al menos un pedido por visita cuando existe uno disponible.
5. Se completan los seis pedidos iniciales. Después se cuenta, como techo de este patrón, una reposición por visita activa.
6. La producción iniciada puede terminar mientras el jugador está desconectado. Se supone que el jugador vuelve a recogerla y entregar el pedido en una visita posterior.
7. No se modelan abandonos de pedidos, falta de ingredientes, errores, eventos, mejoras, misiones ni límites de sesión.

Por tanto, la fórmula del techo ilustrativo es:

`Pedidos = 6 iniciales + (30 - días_offline) × visitas_por_día`

El resultado queda muy por debajo del techo técnico absoluto de 186 pedidos en 30 días. No es una predicción: depende de que se cumplan los supuestos anteriores y de que el usuario mantenga libre el tablero.

## 4. Perfiles con días sin conexión

La tabla muestra pedidos completados máximos dentro del patrón supuesto. Los márgenes se calculan después, porque dependen de la mezcla de productos.

| Días sin conexión | Días activos | 1 visita/día | 2 visitas/día | 3 visitas/día |
|---:|---:|---:|---:|---:|
| 4 | 26 | 32 | 58 | 84 |
| 8 | 22 | 28 | 50 | 72 |
| 12 | 18 | 24 | 42 | 60 |
| 20 | 10 | 16 | 26 | 36 |

**Cómo leerla:** con 12 días sin conexión y dos visitas en cada uno de los 18 días activos, el techo del escenario es 42 pedidos (seis iniciales más 36 reposiciones). No se generan pedidos atrasados durante los días desconectados.

Un jugador que entra después de varios días sin conexión no recibe todas las reposiciones perdidas: puede materializar como máximo una por consulta, siempre que el tablero tenga espacio y el reloj esté vencido.

## 5. Mezclas de productos y sensibilidad del margen

Se comparan tres distribuciones hipotéticas usando los diez productos del costeo V0.2:

| Mezcla ilustrativa | Composición | Margen medio por lote | Tiempo medio por lote |
|---|---|---:|---:|
| Equilibrada | 10 productos con el mismo peso | 7,4161 | 8,90 min |
| Sesgo panadería | Pan de la casa (3); cada uno de los otros cinco productos de panadería (2); sin postres | 7,3290 | 6,85 min |
| Sesgo repostería | Mantecada, brazo de reina, torta y vasitos, con el mismo peso | 7,5175 | 11,75 min |

Los pesos son una herramienta de sensibilidad, no una predicción de demanda. No se presupone que los jugadores puedan escoger libremente los pedidos ni que el backend ya ofrezca estos diez productos.

### Diferencia entre margen y tiempo

- La mezcla de repostería deja el margen medio más alto de las tres, pero requiere aproximadamente 71% más tiempo de producción que la mezcla con sesgo panadería.
- La mezcla con sesgo panadería produce el menor margen medio por lote, pero tiene el menor tiempo medio.
- La diferencia de margen entre las mezclas es pequeña porque los precios de prueba se construyeron para dejar aproximadamente siete monedas por lote.
- Igualar el margen por lote no iguala el esfuerzo, el tiempo de espera ni el valor por minuto.

## 6. Resultado ilustrativo en 30 días

Para mostrar el efecto combinado se aplica cada margen medio a los volúmenes de la sección 4. Los importes son márgenes simulados acumulados antes de otros usos o fuentes de monedas.

| Días sin conexión | Visitas/día activo | Pedidos | Equilibrada | Sesgo panadería | Sesgo repostería |
|---:|---:|---:|---:|---:|---:|
| 4 | 1 | 32 | 237,32 | 234,53 | 240,56 |
| 4 | 2 | 58 | 429,13 | 425,08 | 436,02 |
| 4 | 3 | 84 | 622,95 | 615,64 | 631,47 |
| 8 | 1 | 28 | 207,65 | 205,21 | 210,49 |
| 8 | 2 | 50 | 370,81 | 366,45 | 375,88 |
| 8 | 3 | 72 | 533,96 | 527,69 | 541,26 |
| 12 | 1 | 24 | 177,99 | 175,90 | 180,42 |
| 12 | 2 | 42 | 311,48 | 307,82 | 315,74 |
| 12 | 3 | 60 | 444,97 | 439,74 | 451,05 |
| 20 | 1 | 16 | 118,66 | 117,26 | 120,28 |
| 20 | 2 | 26 | 192,82 | 190,55 | 195,46 |
| 20 | 3 | 36 | 266,98 | 263,84 | 270,63 |

Los valores se redondean a dos decimales. No incluyen una bonificación adicional por harina inicial: el costeo V0.2 ya imputa los ingredientes en el costo total de cada lote. No se deben mezclar estos márgenes con el ciclo actual de `BREAD_HOUSE`, que tiene otros costos y una dotación inicial de harina.

## 7. Carga de producción y cola

Con el tiempo medio de cada mezcla, la carga total aproximada de producción es:

| Pedidos completados | Equilibrada | Sesgo panadería | Sesgo repostería |
|---:|---:|---:|---:|
| 16 | 2 h 22 min | 1 h 50 min | 3 h 08 min |
| 26 | 3 h 51 min | 2 h 58 min | 5 h 06 min |
| 36 | 5 h 20 min | 4 h 06 min | 7 h 03 min |
| 60 | 8 h 54 min | 6 h 51 min | 11 h 45 min |
| 84 | 12 h 27 min | 9 h 35 min | 16 h 27 min |

Son minutos de horno acumulados, no tiempo que el jugador debe permanecer conectado. Como solo se procesa un trabajo a la vez, la producción se distribuye en el tiempo. El límite de seis trabajos activos restringe cuánto puede dejarse en cola simultáneamente; no permite seis hornos paralelos.

## 8. Hallazgos

1. **La inactividad reduce oportunidades, pero no acumula deuda de pedidos.** El jugador conserva los pedidos abiertos, pero los periodos vencidos no se convierten en una cola de reposiciones.
2. **Las visitas importan solo si liberan espacio y permiten consultar el estado.** Entrar muchas veces con el tablero lleno no crea pedidos nuevos.
3. **La mezcla cambia más el tiempo que el margen.** En los supuestos de prueba, la diferencia de margen medio entre las mezclas es reducida, mientras que la duración media varía de 6,85 a 11,75 minutos.
4. **La especialización podría ser una ventaja si el jugador controla la selección.** La distribución de demanda o una asignación de pedidos podría evitar que todos elijan siempre la receta más rápida; esa regla aún no está definida.
5. **La mantecada necesita cuidado especial.** Sus 92 porciones por lote no deben fraccionarse en pedidos con margen repetido. La simulación la trata como un lote completo y usa el escenario de costo con leche solo como hipótesis.
6. **No se ha medido comportamiento real.** No se consultaron cuentas, saldos, sesiones ni datos de Supabase remoto.

## 9. Qué debe medirse antes de balancear

- Días activos y sesiones por jugador, agregados por cohortes.
- Consultas de estado en las que el tablero tenía espacio y el reloj estaba vencido.
- Pedidos materializados, aceptados, producidos y entregados.
- Tiempo real entre inicio y finalización de producción, y entre finalización y entrega.
- Distribución de productos solicitados y elegidos, si se habilita selección.
- Monedas emitidas, gastadas y saldos acumulados por actividad, sin identificar públicamente a los jugadores.
- Colas bloqueadas, trabajos abandonados y fallos de entrega.

No basta con medir aperturas de la Mini App: hay que distinguir visita, reposición, producción y entrega.

## 10. Conclusión provisional

No hay motivo suficiente para cambiar ahora el reloj global, los seis espacios o la cola. La regla actual evita acumular reposiciones durante la inactividad, y los escenarios muestran que la mezcla de productos puede alterar mucho la carga de producción aunque el margen por lote parezca parecido.

Antes de habilitar recetas nuevas o aprobar precios, conviene definir cómo se asignarán los pedidos y medir el ciclo completo en un entorno de pruebas. La mantecada debe permanecer como lote completo hasta resolver su presentación y evitar que un mismo lote genere margen repetido.

**Este documento es exclusivamente analítico.** No aprueba precios, recetas ficticias, tiempos, demanda, recompensas ni cambios de backend. No modifica el juego activo, sus visuales, la partida, Supabase remoto, marketplace, PAN ni despliegue.
