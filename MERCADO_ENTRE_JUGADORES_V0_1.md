# MERCADO ENTRE JUGADORES — MODELO DE PUBLICACIONES V0.1

**Estado:** propuesta de diseño inspirada en la mecánica de mercado mostrada por el usuario en Fish Empire. No está implementada ni aprobada para activación.

## 1. Concepto

El marketplace de YESMAN BAKERY será un mercado entre jugadores (player-to-player), no simplemente una tienda del sistema o de NPC.

Cada jugador podrá publicar artículos que ya posee en su inventario. Otros jugadores podrán explorar las publicaciones y comprar artículos usando monedas internas del juego.

La experiencia de referencia muestra:
- Un listado común de artículos puestos a la venta por jugadores.
- Cada publicación muestra imagen, nombre, atributos relevantes, vendedor y precio.
- Un límite de cinco publicaciones activas por jugador (0/5 en el ejemplo).
- El comprador paga con su saldo del juego.
- El vendedor recibe el pago y el artículo pasa al comprador.

El límite de cinco se toma como punto inicial de diseño, sujeto a pruebas de usabilidad y balance; no es una decisión definitiva.

## 2. Adaptación a YESMAN BAKERY

Categorías candidatas:
- Productos virtuales fabricados por el jugador.
- Ingredientes o materiales transferibles que no estén reservados para una producción.
- Coleccionables y artículos cosméticos.
- Recetas o planos, solo si el diseño de progresión permite transferirlos.

No se publicarán artículos que estén bloqueados, equipados, consumidos, reservados en una producción, comprometidos con un pedido o ligados permanentemente a una cuenta.

No habrá productos físicos, entregas reales ni relación con el inventario del negocio físico.

## 3. Flujo de venta

1. El vendedor abre el mercado y elige un artículo transferible de su inventario.
2. Define cantidad y precio por unidad o por lote, dentro de límites establecidos.
3. El servidor comprueba propiedad, disponibilidad, límites y validez del precio.
4. Al publicar, el servidor reserva la cantidad ofrecida y la descuenta del inventario disponible.
5. La publicación aparece en el mercado con nombre, imagen, atributos, cantidad, precio total, precio unitario y vendedor.
6. Otro jugador confirma la compra después de ver el coste total y su saldo.
7. En una única operación atómica, el servidor descuenta monedas al comprador, entrega el artículo al comprador, acredita el importe al vendedor y registra cualquier comisión aprobada.
8. Ambos jugadores reciben confirmación y el movimiento queda en sus historiales.

Si cualquier paso falla, no se cobra ni se transfiere parcialmente el artículo.

## 4. Cancelación y compras parciales

- El vendedor puede cancelar una publicación que no se haya vendido; la reserva vuelve a su inventario.
- Si una publicación permite varias unidades, el diseño deberá decidir si acepta compras parciales.
- Para una primera versión, se recomienda vender cada publicación como lote completo para reducir complejidad y errores.
- Una publicación vendida no puede volver a comprarse ni liquidarse.
- Los reintentos de red deben ser idempotentes: nunca cobrar o entregar dos veces.

## 5. Límites y presentación

Propuesta inicial para prototipo:
- Hasta cinco publicaciones activas por jugador.
- Un artículo o lote por publicación.
- Precio visible en monedas internas.
- Confirmación explícita antes de comprar.
- Filtros por categoría, nombre, precio y fecha.
- Ficha del vendedor e historial básico.
- Estados: activa, reservada durante compra, vendida, cancelada o vencida.

Los límites de precio, cantidad, frecuencia de publicación y duración se determinarán con simulaciones y pruebas; no se inventará una equivalencia con PAN.

## 6. Contabilidad y protección

Una compraventa entre jugadores no crea monedas: transfiere monedas del comprador al vendedor. La comisión, si se aprueba, se registra como asiento independiente y su destino debe ser transparente.

El servidor debe validar propiedad y saldo; bloquear doble gasto; reservar inventario; usar transacciones atómicas; aplicar claves de idempotencia; y mantener un historial auditable de publicación, compra, cancelación y liquidación.

Controles contra:
- Auto-compras y operaciones circulares.
- Cuentas múltiples coordinadas y bots.
- Manipulación de precios o volumen.
- Duplicación de artículos y doble gasto.
- Transferencias abusivas de riqueza.
- Colusión para convertir monedas del juego en un mecanismo indirecto de retiro.

El mercado debe ser opcional. Ningún jugador debe necesitar comerciar para completar la progresión normal.

## 7. Decisiones pendientes

Antes de implementar, definir:
- Categorías exactas de artículos transferibles.
- Si el límite inicial será cinco publicaciones.
- Venta por lote completo o parcial.
- Precio mínimo/máximo y límites diarios.
- Si habrá comisión, cuánto será y quién la recibe.
- Duración y vencimiento de publicaciones.
- Tratamiento de errores, disputas y reversión.
- Reglas antiabuso y monitoreo.
- Cómo evitar que el marketplace cree ventajas competitivas injustas.

## 8. Separación de PAN

En el MVP, todas las operaciones se realizan exclusivamente con monedas internas sin valor monetario ni retiro. El mercado no necesita wallet ni PAN.

Una futura relación entre monedas internas y PAN no se deduce de este marketplace ni se promete a los jugadores. Requerirá un sistema separado, financiación real, reservas, límites, revisión legal y aprobación expresa. Los artículos virtuales no se convierten automáticamente en PAN ni en dinero.

## 9. Próximo paso

Primero completar la auditoría de la economía y del inventario existentes. Después diseñar el prototipo del mercado con datos sintéticos y pruebas de doble gasto, reservas, cancelaciones, compras simultáneas e idempotencia. No activar el mercado ni modificar saldos reales hasta superar esas pruebas y recibir aprobación.
