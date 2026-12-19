# ESPECIFICACIÓN TÉCNICA DEL MARKETPLACE P2P — V0.1

**Estado:** diseño técnico previo a implementación. No crea tablas, funciones ni operaciones.  
**Referencia funcional:** mercado de peces de Fish Empire compartido por el usuario.  
**Objetivo:** permitir que un jugador publique artículos virtuales de su inventario y que otro jugador los compre con monedas internas.

## 1. Alcance de la primera versión

La primera versión del marketplace debe ser un mercado entre jugadores:
- Máximo inicial propuesto: cinco publicaciones activas por vendedor.
- Cada publicación ofrece un lote completo de un artículo transferible.
- El comprador paga con monedas internas.
- El vendedor recibe las monedas.
- El artículo pasa del inventario del vendedor al del comprador.
- No se admiten compras parciales en v0.1.
- No intervienen PAN, wallets externas, dinero real ni retiros.

El límite de cinco es una hipótesis de diseño que deberá probarse con datos de uso antes de fijarse.

## 2. Principios de integridad

1. El servidor y la base de datos son la autoridad para saldo, propiedad, disponibilidad y estado de la publicación.
2. No confiar en precio, cantidad, vendedor, saldo ni item_code enviados por el cliente.
3. Una publicación reserva los artículos: no deben seguir disponibles para producción, entrega, consumo o una segunda publicación.
4. Compra, transferencia de artículo y liquidación monetaria se ejecutan en una única transacción SQL.
5. Cualquier error revierte toda la operación.
6. Idempotencia estricta: reintentar la misma compra no vuelve a cobrar ni a entregar.
7. Bloqueos en orden determinista para reducir deadlocks.
8. El ledger económico sigue siendo append-only; correcciones mediante asientos compensatorios.
9. No crear monedas: el débito al comprador debe ser igual al crédito al vendedor, salvo comisión explícita aprobada y registrada por separado.
10. Ningún cliente obtiene permisos directos de escritura sobre tablas de mercado, billeteras, inventarios o ledger.

## 3. Modelo de datos propuesto

### 3.1 Catálogo transferible

Antes de abrir el mercado se necesita una lista autoritativa de artículos y propiedades:
- `item_code` único;
- nombre y categoría;
- unidad de inventario;
- imagen/asset;
- `is_tradeable`;
- restricciones de cuenta, nivel o estado;
- si es consumible, apilable o único.

No permitir transferir artículos desconocidos, equipados, bloqueados, consumidos, reservados, comprometidos con un pedido o ligados a la cuenta.

### 3.2 Publicaciones

Tabla propuesta `marketplace_listings`:
- `id` UUID;
- `seller_player_id` FK a players;
- `item_code`;
- `quantity` positiva;
- `unit`;
- `price_coins` positivo;
- `status`: active, sold, cancelled, expired;
- `created_at`, `expires_at`, `sold_at`, `cancelled_at`;
- `buyer_player_id` nullable;
- `purchase_id` nullable o relación a una tabla de transacciones;
- `idempotency_key` del vendedor.

Índices:
- listado activo por fecha;
- listado activo por categoría/artículo/precio;
- unicidad de clave idempotente por vendedor;
- controles para evitar que el mismo lote se publique dos veces.

El límite máximo de cinco publicaciones activas debe imponerse dentro de una función transaccional que bloquee una fila estable del vendedor (por ejemplo, su registro de jugador) antes de contar e insertar. Un simple COUNT en el cliente no es seguro ante dos publicaciones simultáneas.

### 3.3 Compras

Tabla propuesta `marketplace_purchases`:
- `id` UUID;
- `listing_id`;
- `buyer_player_id`;
- `seller_player_id`;
- `item_code`, `quantity`, `unit`;
- `gross_price_coins`;
- `fee_coins` inicialmente cero;
- `seller_net_coins`;
- `status`: completed;
- `idempotency_key` único por comprador;
- `created_at`.

Guardar una instantánea de los datos económicos de la operación para auditoría, aunque el catálogo o la publicación cambien posteriormente.

### 3.4 Ledger

Ampliar el diseño del ledger con tipos específicos de mercado, por ejemplo:
- `marketplace_purchase`: débito negativo del comprador.
- `marketplace_sale`: crédito positivo del vendedor.
- `marketplace_fee`: asiento separado si en una fase posterior se aprueba comisión.

Ambos asientos de la compraventa deben compartir `reference_id = purchase_id` y registrar claves idempotentes distintas y deterministas por rol. La suma de débito, crédito y comisión debe ser cero en el sistema de monedas internas.

La migración futura deberá ampliar el CHECK de `operation_type` con cuidado y probar todos los caminos existentes. No se debe reutilizar `sale_revenue`, que hoy representa la recompensa de pedidos del sistema y tiene un flujo específico.

## 4. Flujo de publicación

En una sola transacción:
1. Validar jugador activo.
2. Bloquear fila del jugador vendedor.
3. Validar que no supere cinco publicaciones activas.
4. Validar artículo en catálogo y `is_tradeable = true`.
5. Bloquear la fila de inventario.
6. Comprobar cantidad disponible.
7. Descontar/reservar la cantidad publicada.
8. Crear publicación activa y asiento de inventario con referencia a listing.
9. Confirmar.

Si falla un paso, no se crea publicación ni se reserva inventario.

La publicación no descuenta monedas al vendedor en v0.1. Cualquier tarifa de publicación se considera una decisión económica futura, no un supuesto.

## 5. Flujo de compra

En una sola transacción SQL:
1. Validar jugador comprador activo.
2. Bloquear la publicación por `id` con `FOR UPDATE`.
3. Comprobar que sigue activa, no vencida y que el comprador no es el vendedor.
4. Verificar que la clave idempotente no se haya usado con otra compra.
5. Bloquear las dos billeteras en orden ascendente de UUID, evitando que compras cruzadas bloqueen cuentas en orden opuesto.
6. Comprobar saldo suficiente del comprador.
7. Crear registro de compra.
8. Debitar al comprador y acreditar al vendedor mediante asientos separados.
9. Transferir el artículo reservado al inventario del comprador.
10. Registrar salida de reserva y entrada al inventario, referenciadas a la compra.
11. Marcar publicación como vendida y enlazar comprador/compra.
12. Confirmar.

Todo se revierte si cualquier validación o escritura falla. No usar dos llamadas HTTP separadas para débito y crédito.

La función debe comprobar que el payload repetido de una clave idempotente coincide exactamente con la compra original; si cambia listing o comprador, rechazar.

## 6. Cancelación y vencimiento

Cancelación:
1. Bloquear publicación.
2. Comprobar que pertenece al vendedor y sigue activa.
3. Bloquear inventario del vendedor.
4. Devolver cantidad reservada.
5. Registrar asiento de inventario compensatorio.
6. Marcar cancelada.

Vencimiento:
- La expiración no debe eliminar registros.
- Un proceso servidor puede marcar publicaciones vencidas y devolver artículos de forma atómica.
- Debe ser idempotente y seguro ante ejecuciones repetidas.

## 7. Seguridad y abuso

- No permitir auto-compra.
- No permitir artículos negativos, cantidades cero, precio cero o overflow.
- Validar límites máximos de precio/cantidad en servidor.
- Aplicar rate limit por jugador y operación.
- Evitar publicación duplicada del mismo stock.
- Evitar carreras de compra y cancelación.
- Registrar señales de operaciones coordinadas, precios extremos y transferencias circulares.
- No introducir retiros, cash-out ni canje indirecto por PAN.
- Las sanciones o bloqueos requieren reglas publicadas y revisión; no confiscar automáticamente artículos por una señal aislada.

## 8. Diseño de interfaz

Vista Mercado:
- pestañas/categorías;
- imagen y nombre;
- atributos relevantes del artículo;
- cantidad/lote;
- precio en monedas;
- nombre público del vendedor;
- botón comprar con confirmación de coste;
- filtros y ordenación.

Vista Mis publicaciones:
- contador 0/5;
- artículo, cantidad, precio y estado;
- cancelar publicación;
- historial de ventas.

Después de publicar, comprar o cancelar, mostrar:
- artículo y cantidad afectados;
- monedas debitadas o acreditadas;
- saldo actualizado;
- estado de inventario;
- resultado de la operación.

No afirmar una compra exitosa hasta recibir confirmación del servidor.

## 9. Pruebas obligatorias antes de activar

1. Publicar artículo válido reserva cantidad.
2. No publicar artículo no transferible.
3. No publicar más de cinco anuncios simultáneos.
4. Dos publicaciones concurrentes no superan el límite.
5. No vender stock comprometido en producción/pedido.
6. Compra válida debita comprador, acredita vendedor y transfiere artículo.
7. Débito y crédito suman cero antes de comisión.
8. Saldo insuficiente no cambia nada.
9. Compra de publicación vendida falla sin movimiento.
10. Dos compradores simultáneos: solo uno gana.
11. Compra y cancelación simultáneas: solo una termina.
12. Reintento idéntico no duplica cargo ni artículo.
13. Reutilizar idempotency key con payload distinto falla.
14. No auto-compra.
15. Vendedor bloqueado o comprador bloqueado no puede operar.
16. Cancelación devuelve stock exactamente una vez.
17. Vencimiento devuelve stock exactamente una vez.
18. Fallo inyectado en cada etapa revierte toda la transacción.
19. Dos compras cruzadas no provocan deadlock permanente.
20. Historial y ledger cuadran con inventario y billeteras.

## 10. Fases de implementación futuras

A. Catálogo transferible y reglas de inventario.  
B. Esquema de publicaciones y operaciones de reserva/cancelación.  
C. Liquidación atómica P2P y ledger de doble asiento.  
D. Pruebas concurrentes y de regresión.  
E. API segura y controles de frecuencia.  
F. UI móvil y pruebas manuales.  
G. Piloto limitado con monedas internas sin valor real, solo tras aprobación.

## 11. Fuera de alcance

- Token PAN y conexión de wallet.
- Conversión de monedas a PAN.
- Retiradas, pagos en dinero real o promesas de ingresos.
- Comisiones no aprobadas.
- Venta de bienes físicos.
- Cambios al contrato PAN o a la economía activa en esta fase.

**Conclusión:** el marketplace se implementará como transferencia controlada de artículos y monedas ya existentes, con liquidación atómica y trazabilidad completa. El mercado no debe convertirse en una máquina de crear monedas ni en una vía indirecta de retiro.
