# Diseño de desbloqueos — niveles 40, 50 y 60

**Versión:** 0.1  
**Estado:** propuesta de diseño; no aprobada ni implementada.  
**Dependencia:** propuesta de progresión XP v0.3 y diseño de desbloqueos 10/20/30 v0.1.

## 1. Objetivo

Ampliar la sensación de crecimiento de la panadería mediante hitos que se noten en su apariencia, sin convertir los niveles en ventajas económicas ni añadir sistemas funcionales que todavía no están diseñados.

Se mantiene la regla principal: el juego debe poder disfrutarse sin PAN, wallet, pagos ni compras.

## 2. Hitos propuestos

Los umbrales y premios de monedas reutilizan la propuesta XP v0.3. No modifican la curva ni activan recompensas.

| Hito | XP acumulada | Monedas internas propuestas | Desbloqueo |
|---|---:|---:|---|
| Nivel 40 | 190.000 XP | 150 | Reloj decorativo de pared para el obrador. |
| Nivel 50 | 310.000 XP | 200 | Acabado visual alternativo para el mostrador. |
| Nivel 60 | 434.000 XP | 200 | Lámpara colgante decorativa y ambiente de iluminación cálida. |

### Nivel 40 — El ritmo del obrador

- Otorga 150 monedas internas, una sola vez.
- Desbloquea un reloj decorativo de pared, sujeto correctamente a una superficie.
- El reloj es una pieza estática de ambientación; no muestra temporizadores reales ni modifica los tiempos de producción.
- Puede activarse o desactivarse sin coste.

**Propósito:** celebrar que el jugador ya domina el ciclo básico de trabajo y añadir personalidad al espacio.

### Nivel 50 — Un mostrador con carácter

- Otorga 200 monedas internas, una sola vez.
- Desbloquea un acabado cosmético alternativo para el mostrador, por ejemplo madera oscura con detalles cálidos.
- El cambio afecta únicamente al material y apariencia; no modifica capacidad, precios, pedidos, inventario ni ventas.
- El acabado original siempre permanece disponible y se puede recuperar sin coste.

**Propósito:** hacer visible un hito importante sin crear una mejora funcional encubierta.

### Nivel 60 — Una panadería acogedora

- Otorga 200 monedas internas, una sola vez.
- Desbloquea una lámpara colgante decorativa con una variante de iluminación cálida.
- La lámpara debe estar anclada visualmente al techo, sin objetos flotantes ni solapamientos.
- La iluminación es ambiental y no altera visibilidad de controles, legibilidad, rendimiento ni tiempos de juego.
- Se puede volver a la iluminación original sin coste.

**Propósito:** introducir una transformación ambiental perceptible y preparar una evolución visual gradual de la panadería.

## 3. Dirección artística y usabilidad

- Mantener el estilo 3D caricaturesco acogedor aprobado para el juego.
- Respetar materiales, proporciones, cámara e iluminación de la escena existente.
- No sustituir ni rediseñar el mostrador, escaparate o cooling rack ya aprobados; el acabado del nivel 50 debe ser una variante compatible.
- Todo objeto nuevo debe estar correctamente sujeto a pared, mostrador o techo.
- No permitir intersecciones, objetos flotantes ni obstrucción de personajes o áreas de interacción.
- Los cambios ambientales no pueden reducir contraste ni legibilidad de la interfaz móvil.
- Los cosméticos deben poder revertirse sin coste.

## 4. Reglas de entrega

1. Cada hito concede una sola vez las monedas y el cosmético.
2. La entrega debe ser idempotente ante recargas, reintentos y solicitudes simultáneas.
3. El servidor calcula el nivel y confirma la recompensa; el cliente no puede concedérsela a sí mismo.
4. Los jugadores que ya superaron el nivel reciben el contenido una sola vez mediante una migración controlada.
5. Los cosméticos no se venden, no se reclaman pagando y no requieren poseer PAN.
6. No se otorgan XP extra por seleccionar, cambiar o mostrar cosméticos.
7. Los desbloqueos no cambian producción, capacidad, recetas, pedidos, recompensas ni probabilidades.

## 5. Relación con la economía

- Las cantidades 150, 200 y 200 proceden de la tabla de hitos de la propuesta XP v0.3.
- Son cifras propuestas, no recompensas activas ni balance aprobado.
- Deben incluirse en la simulación global de emisión de monedas antes de cualquier implementación.
- No se debe otorgar otra recompensa de monedas por el mismo hito mediante logros, misiones o eventos.
- Las monedas siguen siendo ficticias, internas y no convertibles en PAN o dinero.

## 6. Alcance excluido

Este documento no aprueba ni implementa:

- Aceleración de producción, ampliación de cola ni aumento de capacidad.
- Nuevas recetas, productos, pedidos o empleados.
- Expansión funcional del local o nuevas áreas jugables.
- Tienda, mercado, cosméticos de pago ni transacciones.
- Recompensas, depósitos, retiros o integración con PAN.
- Cambios a XP actual, curva de niveles, saldos o datos de jugadores.

## 7. Criterios de aceptación para una futura implementación

- Al alcanzar los niveles 40, 50 y 60 se concede exactamente el premio definido.
- Los premios no se duplican al repetir solicitudes, recargar o abrir en otro dispositivo.
- Los jugadores existentes que ya alcanzaron cada hito reciben el desbloqueo una sola vez.
- El estado de selección cosmética persiste en el servidor.
- El jugador puede volver al aspecto original sin coste.
- El reloj no afecta temporizadores; el mostrador no afecta inventario o ventas; la lámpara no afecta mecánicas ni legibilidad.
- La escena mantiene el estilo aprobado, sin objetos flotantes, colisiones visuales ni elementos que tapen controles.
- Se prueban pantallas móviles y escritorio, además de guardado, reintentos y fallos de red.
- No hay dependencia de wallet, PAN ni servicios de pago.

## 8. Decisión pendiente

Propuesta para revisión y simulación. No autoriza cambios en código, base de datos, economía o token. Antes de implementar habrá que aprobar los assets visuales, comprobar su compatibilidad con la escena existente, confirmar el presupuesto de monedas y diseñar el sistema común de inventario/equipamiento cosmético.

## 9. Continuidad

Los hitos 10, 20 y 30 están documentados en `DISENO_DESBLOQUEOS_NIVELES_10_20_30_V0_1.md`. Este documento continúa la misma línea de diseño y no sustituye ni altera aquella propuesta.
