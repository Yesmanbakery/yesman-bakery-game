# Diseño del desbloqueo maestro — nivel 100

**Versión:** 0.1  
**Estado:** propuesta de diseño; no aprobada ni implementada.  
**Dependencia:** propuesta XP v0.3 y diseños de desbloqueos 10–90.

## 1. Objetivo

El nivel 100 debe sentirse como la culminación de la progresión, con una recompensa especial y visible que reconozca el recorrido completo. Debe ser una celebración de constancia, no una ventaja competitiva ni un beneficio financiero.

El juego debe seguir funcionando plenamente sin PAN, wallet o compras. Las monedas son ficticias e internas.

## 2. Hito maestro propuesto

| Hito | XP acumulada | Monedas internas propuestas | Desbloqueo |
|---|---:|---:|---|
| Nivel 100 | 1.000.000 XP | 400 | Vitrina decorativa de maestría para exhibir los hitos visuales obtenidos. |

### Nivel 100 — Maestro del obrador

- Otorga 400 monedas internas, una sola vez.
- Desbloquea una vitrina decorativa pequeña, anclada a una pared libre del obrador.
- La vitrina permite exhibir visualmente los distintivos y recuerdos cosméticos de hitos que el jugador ya haya desbloqueado.
- No crea premios adicionales, objetos comerciables ni coleccionables con valor externo.
- No contiene botones de compra, venta, canje o intercambio.
- No ocupa espacio funcional, no bloquea personajes ni puntos de interacción y no altera colisiones o navegación.
- Puede ocultarse o volver a mostrarse sin coste.

**Propósito:** convertir el progreso acumulado en una pieza visual permanente y dar contexto a los desbloqueos anteriores. La vitrina no debe exigir que el jugador haya comprado o posea todos los cosméticos: solo muestra los que obtuvo jugando.

## 3. Dirección artística y usabilidad

- Mantener el estilo 3D caricaturesco acogedor y la calidad visual aprobada para el Mundo 1.
- La vitrina debe ser proporcionada, claramente anclada y compatible con el espacio disponible.
- Evitar reflejos o brillos que reduzcan la legibilidad o distraigan de la interfaz.
- No tapar ventanas, controles, personajes, puertas ni elementos aprobados.
- Los objetos expuestos deben tener escala coherente y estar apoyados dentro de la vitrina; nada flotando.
- En móvil, la vitrina no debe reducir el área útil ni interferir con la cámara o controles.
- El jugador puede ocultarla y recuperar la escena original sin coste.

## 4. Reglas de entrega

1. El premio se concede una sola vez cuando el servidor confirma el nivel 100.
2. La entrega es idempotente ante recargas, reintentos y solicitudes simultáneas.
3. El servidor confirma el nivel y registra la recompensa; el cliente solo muestra el resultado confirmado.
4. Los jugadores que ya tengan 1.000.000 XP reciben la recompensa una sola vez mediante una migración controlada.
5. La vitrina y su configuración persisten entre sesiones y dispositivos.
6. No otorga XP, monedas adicionales ni ventajas por exhibir elementos.
7. No requiere PAN, wallet, pago, anuncio ni conexión externa.

## 5. Tabla consolidada de hitos y monedas propuestas

Esta tabla reúne los diez premios de monedas de la propuesta XP v0.3. Los cosméticos se detallan en los documentos de cada tramo.

| Nivel | XP acumulada | Monedas propuestas | Desbloqueo visual propuesto |
|---:|---:|---:|---|
| 10 | 10.000 | 100 | Letrero de bienvenida |
| 20 | 40.000 | 100 | Apariencia alternativa del horno |
| 30 | 100.000 | 150 | Distintivo «Panadero establecido» |
| 40 | 190.000 | 150 | Reloj decorativo de pared |
| 50 | 310.000 | 200 | Acabado alternativo del mostrador |
| 60 | 434.000 | 200 | Lámpara colgante decorativa |
| 70 | 565.000 | 250 | Borde decorativo del suelo |
| 80 | 702.000 | 250 | Cortinas decorativas |
| 90 | 848.000 | 300 | Toldo exterior |
| 100 | 1.000.000 | 400 | Vitrina decorativa de maestría |

**Total propuesto: 2.100 monedas internas** distribuidas en diez hitos. Esta suma no incluye monedas ganadas por pedidos u otras actividades. No es una emisión aprobada ni una obligación de implementación.

## 6. Revisión global antes de implementar

Antes de aprobar el sistema completo, revisar en conjunto:

- La curva XP v0.3 y la interpolación de todos los niveles.
- El XP real que puede obtenerse por producción, entrega y misiones.
- Los límites diarios y controles contra duplicación o automatización abusiva.
- El total de monedas emitidas por hitos, pedidos y otras fuentes.
- Los costos de producción y los gastos de operación dentro del juego.
- El ritmo de jugadores casuales, frecuentes e intensivos, incluidos días sin actividad y falta de recursos.
- La capacidad de guardar y recuperar cosméticos entre dispositivos.
- La compatibilidad visual de todos los objetos con la escena aprobada y el rendimiento en móvil.

La cifra de 2.100 monedas de hitos debe incluirse en una simulación completa de fuentes y sumideros antes de decidir si se conserva, ajusta o escalona.

## 7. Alcance excluido

Este documento no aprueba ni implementa:

- Cambios en la curva XP o en la implementación actual.
- Recompensas adicionales por completar colecciones.
- Ventajas de producción, pedidos, precios, inventario o progresión.
- Mercado de objetos, comercio entre jugadores, pagos o coleccionables transferibles.
- Recompensas, depósitos, retiros o integración con PAN.
- Cambios en contratos, wallets o estado on-chain del token PAN.

## 8. Criterios de aceptación para una futura implementación

- El nivel 100 concede exactamente 400 monedas y una vitrina, una sola vez.
- Reintentos, recargas y solicitudes simultáneas no duplican el premio.
- Los jugadores existentes con el umbral alcanzado reciben el premio una sola vez.
- La vitrina muestra únicamente elementos ya desbloqueados y no genera elementos comerciables.
- Se puede ocultar y mostrar sin coste y la selección persiste.
- No hay colisiones, objetos flotantes, obstrucciones ni pérdida de legibilidad.
- La experiencia funciona sin wallet ni PAN.
- Se prueban móvil, escritorio, persistencia, reintentos y fallos de red.

## 9. Decisión pendiente

Este documento completa la propuesta de desbloqueos visuales del nivel 10 al 100. No autoriza cambios en código, base de datos, economía ni token.

El siguiente paso recomendado es una revisión global de progresión y economía: validar la curva, recalcular la simulación con días de descanso y restricciones reales, revisar emisión y sumideros de monedas, y decidir qué propuestas se aprueban antes de preparar una especificación técnica. No implementar recompensas ni cosméticos hasta cerrar esa revisión.
