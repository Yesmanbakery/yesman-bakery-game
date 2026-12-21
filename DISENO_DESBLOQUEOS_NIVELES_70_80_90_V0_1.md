# Diseño de desbloqueos — niveles 70, 80 y 90

**Versión:** 0.1  
**Estado:** propuesta de diseño; no aprobada ni implementada.  
**Dependencia:** progresión XP v0.3 y diseños de desbloqueos 10/20/30 y 40/50/60.

## 1. Objetivo

Completar el tramo avanzado de personalización antes del nivel 100, ofreciendo cambios visibles y graduales en el ambiente de la panadería. Los desbloqueos no deben mejorar la producción, generar ventajas competitivas ni exigir pagos.

El juego debe seguir siendo disfrutable sin PAN, wallet o compras. Las monedas y recompensas descritas son valores internos ficticios.

## 2. Hitos propuestos

Los umbrales y recompensas se toman de la propuesta XP v0.3; este documento no modifica la progresión.

| Hito | XP acumulada | Monedas internas propuestas | Desbloqueo cosmético |
|---|---:|---:|---|
| Nivel 70 | 565.000 XP | 250 | Borde decorativo para el suelo del obrador. |
| Nivel 80 | 702.000 XP | 250 | Cortinas decorativas para las ventanas. |
| Nivel 90 | 848.000 XP | 300 | Toldo exterior decorativo para la fachada. |

### Nivel 70 — Un espacio bien cuidado

- Otorga 250 monedas internas, una sola vez.
- Desbloquea un borde o cenefa decorativa integrado en el perímetro del suelo.
- La pieza debe adaptarse a la geometría existente sin elevar el piso, crear escalones, alterar colisiones ni cubrir zonas de interacción.
- No cambia velocidad de movimiento, navegación, producción ni capacidad.
- Puede activarse o desactivarse sin coste.

**Propósito:** dar al obrador una terminación visual más cuidada sin modificar su distribución.

### Nivel 80 — Luz y calidez

- Otorga 250 monedas internas, una sola vez.
- Desbloquea un conjunto de cortinas decorativas para las ventanas existentes.
- Las cortinas deben quedar sujetas al marco, sin atravesar paredes, bloquear la luz de forma que afecte la legibilidad ni tapar elementos interactivos.
- No se añaden nuevas ventanas ni se cambia la iluminación funcional.
- El aspecto original puede restaurarse sin coste.

**Propósito:** aportar una sensación de hogar y variedad visual al espacio interior.

### Nivel 90 — Una fachada reconocible

- Otorga 300 monedas internas, una sola vez.
- Desbloquea un toldo exterior decorativo, colocado sobre la entrada o ventana de atención según permita la escena.
- Debe ser compatible con el letrero de bienvenida del nivel 10 y no taparlo, reemplazarlo ni competir con su legibilidad.
- No altera el acceso, la navegación, las áreas de interacción ni la capacidad de atención.
- Puede desactivarse y restaurarse sin coste.

**Propósito:** marcar la cercanía al nivel maestro con una mejora visual exterior reconocible.

## 3. Dirección artística y usabilidad

- Mantener el estilo 3D caricaturesco acogedor y la calidad visual aprobada para el Mundo 1.
- Respetar cámara, escala, materiales, paleta e iluminación existentes.
- No rediseñar ni desplazar el mostrador, escaparate o cooling rack aprobados.
- Los elementos deben estar anclados correctamente: nada flotando, atravesando superficies o solapándose de forma accidental.
- El toldo no debe ocultar el letrero de bienvenida ni elementos importantes de la fachada.
- Las cortinas no deben ocultar controles, personajes o puntos de interacción.
- El borde del suelo no debe cambiar la geometría transitable ni generar desniveles.
- Mantener contraste suficiente para que los elementos se distingan del fondo y la interfaz siga siendo legible en móvil y escritorio.
- Cada cosmético debe poder revertirse sin coste.

## 4. Reglas de entrega

1. Cada hito concede monedas y cosmético una sola vez.
2. La entrega debe ser idempotente ante recargas, reintentos y solicitudes simultáneas.
3. El servidor confirma nivel y recompensa; el cliente solo presenta el resultado confirmado.
4. Los jugadores que ya superaron el umbral reciben el contenido una sola vez mediante una migración controlada.
5. La selección cosmética debe persistir entre sesiones y dispositivos.
6. Cambiar o mostrar cosméticos no concede XP ni monedas.
7. Ningún desbloqueo modifica producción, pedidos, recetas, inventario, ventas, recompensas o probabilidades.
8. No se requiere PAN, wallet, pago, anuncio ni conexión externa.

## 5. Relación con la economía

- Las cantidades 250, 250 y 300 coinciden con los premios de hitos de la propuesta XP v0.3.
- Son valores propuestos, no recompensas activas ni balance aprobado.
- Deben incluirse en la simulación global de emisión de monedas.
- No deben duplicarse mediante logros, misiones o eventos asociados al mismo nivel.
- Las monedas no representan dinero real ni PAN y no son convertibles.

## 6. Alcance excluido

Este documento no aprueba ni implementa:

- Cambios funcionales en el suelo, ventanas, fachada o áreas de atención.
- Nuevas habitaciones, ampliaciones, recetas, productos o líneas de producción.
- Mejoras de velocidad, capacidad, precios o demanda.
- Tienda, mercado entre jugadores, cosméticos de pago o transacciones.
- Recompensas, depósitos, retiros o integración con PAN.
- Cambios en XP actual, curva de niveles, saldos o datos de jugadores.

## 7. Criterios de aceptación para una futura implementación

- Los niveles 70, 80 y 90 conceden exactamente las monedas y cosméticos definidos.
- Repetir solicitudes o recargar no duplica recompensas.
- Los jugadores existentes reciben los desbloqueos que les correspondan una sola vez.
- La selección cosmética persiste y se puede revertir sin coste.
- Ningún elemento altera colisiones, navegación, puntos de interacción o mecánicas.
- No hay objetos flotantes, penetraciones visibles ni solapamientos accidentales.
- El toldo y las cortinas no ocultan el letrero, controles o personajes.
- La escena conserva la dirección artística aprobada y mantiene legibilidad móvil/escritorio.
- Las pruebas cubren persistencia, solicitudes simultáneas, reintentos y fallos de red.
- No existe dependencia de PAN ni de wallet.

## 8. Decisión pendiente

Este documento completa una propuesta de desbloqueos cosméticos para los niveles 10 a 90, pero no aprueba su implementación. Antes de desarrollar habrá que revisar los assets con la escena real, confirmar la simulación de monedas y diseñar el sistema persistente común de desbloqueo y selección cosmética.

## 9. Continuidad

- Niveles 10, 20 y 30: `DISENO_DESBLOQUEOS_NIVELES_10_20_30_V0_1.md`.
- Niveles 40, 50 y 60: `DISENO_DESBLOQUEOS_NIVELES_40_50_60_V0_1.md`.
- Progresión XP: `PROPUESTA_PROGRESION_XP_V0_3.md`.

El siguiente hito de diseño es el nivel 100. Después conviene revisar conjuntamente los diez hitos, el total de monedas emitidas y el ritmo de progresión antes de aprobar cualquier implementación.
