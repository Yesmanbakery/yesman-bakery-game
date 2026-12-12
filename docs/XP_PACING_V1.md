# YESMAN BAKERY — ritmo de progresión XP

**Versión:** análisis 0.1  
**Estado:** simulación de ritmo; no cambia el balance ni la base de datos.  
**Dependencia:** propuesta de progresión y PR #10 (XP de servidor).

## 1. Parámetros que se están evaluando

La implementación provisional del backend concede 10 XP por pedido completado y calcula el nivel como:

`nivel = 1 + floor(XP acumulada / 100)`

Esto significa que cada 100 XP se alcanza el siguiente nivel. Si la única fuente de experiencia fueran los pedidos, el ritmo actual sería:

- 10 pedidos completados para pasar del nivel 1 al 2.
- 40 pedidos acumulados para alcanzar el nivel 5.
- 90 pedidos acumulados para alcanzar el nivel 10.

No hay recompensas extra de XP por abrir el juego, producir sin entregar o consultar el estado.

## 2. Sensibilidad al XP por pedido

Manteniendo el umbral de 100 XP por nivel, el simulador compara distintas recompensas hipotéticas:

| XP por pedido | Pedidos para el siguiente nivel | Pedidos acumulados para nivel 10 |
| ---: | ---: | ---: |
| 5 | 20 | 180 |
| 10 | 10 | 90 |
| 15 | 7 | 60 |

Los resultados se redondean hacia arriba porque los pedidos son acciones indivisibles. Estos escenarios no son propuestas aprobadas: sirven para ver cuánto cambia el ritmo con una recompensa distinta.

## 3. Sensibilidad a la actividad del jugador

Con la configuración provisional actual (10 XP por pedido), el tiempo para alcanzar nivel 10 depende de cuántos pedidos complete el jugador:

| Pedidos completados por día | Días aproximados para nivel 10 |
| ---: | ---: |
| 1 | 90 |
| 3 | 30 |
| 5 | 18 |

Son escenarios matemáticos, no una predicción de uso real. Aún no tenemos telemetría ni pruebas de sesiones para saber cuántos pedidos completará una persona.

## 4. Riesgos de balance que se deben observar

- **Progreso demasiado lento:** si la mayoría completa pocos pedidos, los niveles pueden sentirse lejanos.
- **Progreso demasiado rápido:** si se completan muchos pedidos, los desbloqueos pueden perder valor.
- **Recompensa repetitiva:** no conviene resolver todo concediendo XP por cada clic o compra.
- **Desconexión entre nivel y contenido:** alcanzar un nivel no debe habilitar equipos o recetas que la economía aún no pueda sostener.
- **Cambios futuros:** si se modifica el umbral en el servidor, la interfaz debe recibir el umbral desde backend en lugar de asumir 100.

## 5. Decisión provisional

Mantener 10 XP por pedido y 100 XP por nivel sólo como parámetros de prueba. Antes de declararlos definitivos, medir pedidos completados por jugador y observar cuántos días tarda la progresión en una prueba cerrada.

No añadir recompensas de XP por misiones ni por compras hasta tener un ritmo base medido. La XP debe seguir siendo otorgada por el servidor y registrada una sola vez por evento.
