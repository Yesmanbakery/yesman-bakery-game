# Diseño de desbloqueos — niveles 10, 20 y 30

**Versión:** 0.1  
**Estado:** propuesta de diseño; no aprobada ni implementada.  
**Rama:** `fix/telegram-resource-feedback-visual-v2`

## 1. Objetivo

Dar significado visible a los primeros hitos de progresión sin convertirlos en ventajas competitivas, gastos obligatorios ni mecanismos vinculados al token PAN.

El juego debe seguir siendo disfrutable sin comprar, poseer o conectar una wallet. Las monedas y los desbloqueos son elementos ficticios e internos del juego.

## 2. Situación actual observada

La interfaz actual de `src/TelegramGame.tsx` muestra nivel, XP, monedas, harina, producción de pan y pedidos. No se observa todavía un sistema activo de decoración seleccionable, mejoras de equipo, expansión de instalaciones ni catálogo de cosméticos.

Por tanto, las recompensas de este documento son propuestas de contenido futuro. No se deben presentar como funciones disponibles hasta que se diseñen, implementen y prueben.

## 3. Hitos propuestos

Los umbrales corresponden a la propuesta de progresión XP v0.3 y no cambian aquí.

| Hito | XP acumulada | Recompensa de monedas propuesta | Desbloqueo de contenido |
|---|---:|---:|---|
| Nivel 10 | 10.000 XP | 100 | Letrero decorativo de bienvenida para personalizar la fachada. |
| Nivel 20 | 40.000 XP | 100 | Apariencia cosmética alternativa para el horno principal. |
| Nivel 30 | 100.000 XP | 150 | Distintivo de trayectoria «Panadero establecido» para el perfil y la panadería. |

### Nivel 10 — La panadería tiene identidad

- Otorga 100 monedas internas, una sola vez.
- Desbloquea un letrero decorativo de bienvenida.
- El letrero es una personalización visual; no aumenta pedidos, precios, producción ni recompensas.
- Debe poder activarse o desactivarse sin coste.

**Propósito:** celebrar el primer gran tramo y permitir que la panadería empiece a sentirse propia.

### Nivel 20 — Un obrador con estilo

- Otorga 100 monedas internas, una sola vez.
- Desbloquea una apariencia alternativa del horno principal.
- La apariencia no reduce tiempos, no aumenta capacidad y no modifica recetas ni resultados.
- El jugador puede volver al aspecto original sin coste.

**Propósito:** reconocer la constancia y ofrecer una personalización visible sin crear ventajas económicas.

### Nivel 30 — Panadero establecido

- Otorga 150 monedas internas, una sola vez.
- Desbloquea el distintivo «Panadero establecido».
- El distintivo se muestra en el perfil y, si el diseño visual lo permite, en un pequeño elemento de la panadería.
- Es una insignia de progreso, no un rango competitivo ni una promesa de estatus económico.

**Propósito:** ofrecer reconocimiento duradero y preparar una colección de logros visuales para niveles posteriores.

## 4. Reglas de entrega

1. Cada recompensa se concede automáticamente al alcanzar por primera vez el umbral correspondiente.
2. La entrega debe ser idempotente: repetir una petición, recargar o volver a entrar no duplica monedas ni cosméticos.
3. El servidor es la autoridad para calcular nivel, XP y recompensas.
4. El cliente solo presenta el resultado confirmado por el servidor.
5. Si el jugador ya superó un umbral, una futura migración debe conceder el desbloqueo correspondiente una sola vez, sin reiniciar su progreso.
6. Los desbloqueos cosméticos no se venden ni requieren monedas para reclamarse.
7. No habrá ventajas de producción, más pedidos, mejores probabilidades ni multiplicadores por alcanzar estos hitos.
8. No se requiere wallet, PAN, pago, anuncio ni conexión externa.

## 5. Relación con la economía

- Las cantidades de monedas (100, 100 y 150) reutilizan la tabla de recompensas de hitos de la propuesta XP v0.3.
- Son cifras propuestas, no recompensas activas ni balance aprobado.
- Deben contabilizarse como emisión de monedas internas y entrar en las simulaciones de inflación.
- No se deben sumar recompensas adicionales por el mismo hito mediante misiones, logros o eventos.
- Las monedas no representan dinero real ni PAN.

## 6. Alcance que queda fuera

Este diseño no aprueba ni implementa:

- Nuevas recetas, galletas u otros productos.
- Mejoras que reduzcan tiempos o aumenten la cola de producción.
- Nuevas líneas de producción, empleados o áreas funcionales.
- Compras de cosméticos, tienda, mercado entre jugadores o pagos.
- Recompensas, depósitos, retiros o integración con PAN.
- Cambios en la curva XP, las recompensas actuales o los datos de jugadores.

Las mejoras funcionales deberán diseñarse por separado con costos, límites, impacto en la economía y pruebas de balance antes de su aprobación.

## 7. Criterios de aceptación para una futura implementación

- Alcanzar cada nivel concede exactamente una recompensa de monedas y un desbloqueo.
- Repetir la llamada o recargar no duplica ninguna recompensa.
- Los jugadores que ya superaron los hitos reciben los desbloqueos una sola vez mediante una migración controlada.
- El estado de desbloqueos persiste en el servidor y se recupera en otro dispositivo.
- La interfaz informa qué se desbloqueó y muestra el saldo actualizado.
- Los cosméticos pueden seleccionarse y revertirse sin coste.
- No cambia la duración de producción, la capacidad de cola, el número de pedidos ni la recompensa por pedido.
- Las pruebas incluyen solicitudes simultáneas, reintentos, jugadores existentes y fallos de red.
- No existe dependencia de PAN ni de wallet.

## 8. Decisión pendiente

Este documento sirve para revisión y simulación. No autoriza cambios en código, economía, base de datos ni token. Antes de implementar habrá que aprobar el contenido visual, confirmar el balance de monedas y preparar la especificación técnica de entrega idempotente.
