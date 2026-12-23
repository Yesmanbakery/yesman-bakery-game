# Simulación de perfiles de actividad, producción secuencial y emisión — V0.1

**Fecha:** 23 de diciembre de 2026  
**Estado:** simulación documental bajo reglas inspeccionadas; no aprobada ni implementada.  
**Rama:** `docs/catalogo-recetas-ficticias-v0-1`  
**Alcance:** juego YESMAN BAKERY / Telegram Mini App.

## 1. Objetivo

Comprobar si los perfiles casual, frecuente e intensivo pueden progresar sin que los días de inactividad acumulen pedidos, y estimar la emisión neta hipotética si en el futuro se habilita el catálogo candidato.

Se respeta la diferencia entre:
- seis pedidos abiertos simultáneamente;
- un reloj global de reposición de cuatro horas;
- producción secuencial con un trabajo procesándose y hasta seis trabajos activos;
- una reposición materializada como máximo por consulta de estado.

**No existe en la regla inspeccionada un límite diario fijo de seis pedidos.** No se introduce uno en esta simulación.

## 2. Reglas técnicas usadas

Según las migraciones y handlers revisados:
- seis pedidos iniciales por jugador, una sola vez;
- máximo seis pedidos abiertos;
- los pedidos iniciales son `BREAD_HOUSE`;
- un reloj global de reposición por jugador, con primer vencimiento cuatro horas después de inicializar el tablero;
- al vencer, si hay espacio, una consulta de estado puede crear un pedido y programar el siguiente vencimiento cuatro horas después;
- si el tablero está lleno, no se crea pedido ni se avanza el reloj;
- los vencimientos perdidos no se acumulan; como máximo se materializa un pedido por consulta;
- producción secuencial: un trabajo en procesamiento, hasta seis trabajos activos entre cola y procesamiento;
- los trabajos completan por tiempo del servidor aunque el jugador cierre Telegram.

No se ha modificado ni ejecutado el backend. Esta es una simulación de las reglas inspeccionadas, no una prueba en producción.

## 3. Perfiles de actividad comparados

Se utiliza una ventana ilustrativa de 30 días **después de la sesión inicial de incorporación**. Se supone que el tablero ya fue inicializado antes de comenzar la ventana y que el jugador completó los seis pedidos iniciales `BREAD_HOUSE` en esa sesión (30 minutos de producción secuencial, con la dotación inicial). Así, los perfiles cuentan únicamente las reposiciones y entregas posteriores. Las visitas de cada día activo se suponen separadas al menos cuatro horas, el jugador mantiene espacio en el tablero y completa un pedido por visita cuando existe uno disponible.

| Perfil | Días sin conexión | Días activos | Visitas por día activo | Pedidos iniciales | Reposiciones hipotéticas | Total de pedidos |
|---|---:|---:|---:|---:|---:|---:|
| Casual | 20 | 10 | 1 | 6 | 10 | 16 |
| Frecuente | 8 | 22 | 2 | 6 | 44 | 50 |
| Intensivo | 4 | 26 | 3 | 6 | 78 | 84 |

Las seis órdenes iniciales son siempre el producto histórico `BREAD_HOUSE`. Las reposiciones se consideran pedidos del catálogo candidato solo para simular una futura expansión; hoy el juego inspeccionado no ofrece las nueve recetas ficticias.

## 4. Qué ocurre durante la inactividad

- El jugador conserva los pedidos que ya tenía abiertos.
- El reloj puede vencer, pero los vencimientos no se acumulan en una cola de pedidos.
- Al volver, si hay un espacio libre y el reloj está vencido, se puede materializar como máximo un pedido en esa consulta.
- El siguiente pedido no aparece hasta el siguiente vencimiento global de cuatro horas.
- Por tanto, el jugador no recibe de golpe 20 reposiciones por haber estado 20 días desconectado.

Esto protege el sistema de acumulaciones y evita que el jugador sienta que debe conectarse continuamente para no perder una cadena de recompensas. La oportunidad de progresar se reanuda al volver.

## 5. Producción secuencial: ¿se convierte en cuello de botella?

Para las reposiciones candidatas se usa el promedio provisional del catálogo: 8,9 minutos por lote. No es un tiempo real validado.

| Perfil | Pedidos candidatos | Producción acumulada estimada | Producción por día activo |
|---|---:|---:|---:|
| Casual | 10 | 89 min | 8,9 min |
| Frecuente | 44 | 392 min (6 h 32 min) | 17,8 min |
| Intensivo | 78 | 694 min (11 h 34 min) | 26,7 min |

La producción se procesa de uno en uno, pero los trabajos pueden terminar mientras el jugador está desconectado. Con una visita por cada vencimiento de cuatro horas y un promedio inferior a nueve minutos por lote, la producción secuencial no parece ser el límite dominante en estos tres perfiles.

Los seis pedidos iniciales `BREAD_HOUSE` usan cinco minutos por lote: seis lotes representan 30 minutos de producción secuencial. El límite de seis trabajos activos permite ponerlos en cola, pero no procesarlos en paralelo.

Este resultado cambiaría si se introdujeran tiempos mucho mayores, bloqueos de equipo, falta de insumos o si las visitas no permitieran completar y liberar espacios.

## 6. Recompensa neta hipotética de las reposiciones

Para comparar perfiles se usa el promedio del costeo preliminar de los diez productos: 7,4161 🪙 netas por lote. La distribución supone la rotación equilibrada ya estudiada y una mezcla suficientemente amplia. No es un precio ni una recompensa aprobada.

| Perfil | Reposiciones candidatas | Neto acumulado estimado | Tiempo acumulado estimado |
|---|---:|---:|---:|
| Casual | 10 | 74,16 🪙 | 89 min |
| Frecuente | 44 | 326,31 🪙 | 392 min |
| Intensivo | 78 | 578,46 🪙 | 694 min |

Estas cifras son monedas internas ficticias, después de los costos de lote del modelo V0.2. No son dinero real, no son COP ni $PAN y no representan ganancias retirables.

La diferencia entre perfiles procede del número de pedidos que completan, no de una penalización por días sin conexión. El perfil casual no pierde reposiciones atrasadas porque no se generan pedidos atrasados; al regresar vuelve a tener oportunidades normales.

## 7. Subsidio inicial: no confundirlo con rentabilidad recurrente

El ciclo actual de `BREAD_HOUSE` tiene:
- recompensa de 25 🪙 por entrega;
- costo operativo de 8 🪙;
- 2 kg de harina por lote;
- precio interno de harina de 5 🪙/kg;
- dotación inicial de 12 kg de harina por jugador.

Los seis lotes iniciales consumen exactamente los 12 kg de harina inicial. Mientras se usa esa dotación gratuita, el cambio de saldo visible por lote es +17 🪙 (25 − 8), pero ese resultado incluye un insumo inicial subvencionado. Cuando el jugador compra los 2 kg de harina para otro lote, el neto recurrente pasa a +7 🪙 (25 − 8 − 10).

La dotación inicial es una ayuda de onboarding de una sola vez, no una prueba de que el ciclo recurrente produzca +17 monedas ni de que ese margen pueda repetirse indefinidamente.

No se mezclan estos números del `BREAD_HOUSE` activo con los costos de las nueve recetas ficticias.

## 8. Qué demuestra y qué no demuestra

### Sí permite concluir, bajo estos supuestos

- La reposición global de cuatro horas no crea una deuda de pedidos durante la inactividad.
- Seis espacios simultáneos no significan seis pedidos diarios.
- Con lotes de 5–15 minutos, la producción secuencial puede terminar entre visitas separadas por cuatro horas.
- Una rotación equilibrada puede mantener una mezcla comparable sin aumentar el número total de reposiciones.
- La dotación inicial debe separarse del resultado económico recurrente.

### No permite concluir

- Que los perfiles reales de jugadores sean exactamente estos.
- Que los tiempos ficticios de las nueve recetas sean correctos.
- Que el promedio de 7,4161 monedas sea una recompensa adecuada.
- Que los jugadores siempre completen un pedido por visita.
- Que nunca haya falta de ingredientes, abandonos, errores o límites de cola.
- Que la economía esté lista para PAN, retiros o ingresos externos.
- Que el modelo de rotación o las recetas nuevas estén implementados.

## 9. Recomendación

Conservar como principios de diseño para la siguiente fase, todavía sin aprobar:
1. no acumular reposiciones perdidas durante la inactividad;
2. mantener una demanda global compartida, no multiplicarla por desbloquear recetas;
3. no imponer una obligación de conexión continua;
4. tratar la dotación inicial como subsidio de onboarding separado del ciclo recurrente;
5. medir la emisión neta por jugador y periodo antes de cambiar recompensas;
6. probar la rotación equilibrada con datos de recetas aprobadas y abastecimiento real del juego;
7. mostrar al jugador costos, unidades producidas y neto antes de confirmar.

La recompensa final debe equilibrar el valor del tiempo del jugador con la capacidad de la economía para sostener la emisión. No se debe bajar la recompensa del jugador casual por no conectarse, ni aumentar la emisión de forma ilimitada para premiar al intensivo.

## 10. Siguiente paso

Antes de cerrar el modelo:
- resolver las ambigüedades de reposición solo si se propone cambiar la regla actual;
- aprobar fichas, rendimientos, unidades y tiempos de las recetas ficticias;
- validar los costos operativos y la esencia;
- simular la rotación con recetas realmente abastecibles;
- medir en staging aislado el ciclo completo, sin consultar ni modificar datos de jugadores reales;
- definir límites de emisión solo después de tener una línea base y sin confundir seis espacios con un tope diario.

**Límite:** simulación documental bajo supuestos explícitos. No modifica código, UI, visuales aprobados, partida, economía activa, reloj de pedidos, marketplace, PAN, Supabase remoto ni despliegue. No aprueba recetas, precios, recompensas ni límites nuevos.


## 11. Escenario máximo de estrés

Los perfiles casual/frecuente/intensivo anteriores no representan el máximo teórico del reloj de cuatro horas. Se añadió una prueba independiente con hasta seis reposiciones diarias, si el jugador completa un pedido y libera un espacio antes de cada vencimiento:

- 180 reposiciones hipotéticas en 30 días;
- 1.602 minutos (26 h 42 min) de producción secuencial acumulada;
- 1.334,90 🪙 de neto hipotético por jugador, usando el promedio preliminar de 7,4161 🪙 por lote.

Este escenario no es un límite diario configurado ni una predicción de comportamiento. Muestra que el reloj de cuatro horas, por sí solo, no constituye una política suficiente de emisión. Ver `SIMULACION_ESCENARIO_MAXIMO_EMISION_V0_1.md`.

No se modifica la regla actual ni se aprueba un límite de emisión.
