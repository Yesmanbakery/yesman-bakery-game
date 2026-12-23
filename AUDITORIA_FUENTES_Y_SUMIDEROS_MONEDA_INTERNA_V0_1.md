# Auditoría de fuentes y sumideros de monedas internas — V0.1

**Rama inspeccionada:** `fix/telegram-resource-feedback-visual-v2`  
**Archivos principales:** migraciones de billetera y ledger, inventario inicial, compra de harina, producción, pedidos, marketplace y pruebas TON.  
**Estado:** lectura estática del código; no se consultó Supabase remoto, no se ejecutaron pruebas y no se modificó el juego.

## 1. Conclusión ejecutiva

La economía activa del backend tiene una fuente recurrente clara: la recompensa por entregar pedidos. Tiene dos sumideros claros: compra de harina y costo operativo de producción.

El marketplace de jugador a jugador mueve monedas entre participantes, pero no las elimina del sistema. No se encontró una comisión o quema de monedas en el marketplace actual.

También existen apoyos iniciales por jugador: 120 monedas y 12 kg de harina. Estos deben contabilizarse como emisión o dotación inicial, no como ganancia recurrente de producción.

La base TON encontrada almacena retos de prueba de corta duración para verificar una futura prueba criptográfica; la migración indica expresamente que no habilita conexión de wallet ni verificación de prueba. No es una implementación de circulación de PAN, depósitos, retiros ni pagos blockchain.

## 2. Fuentes de monedas confirmadas

| Fuente | Cantidad | Frecuencia / condición |
|---|---:|---|
| Billetera inicial | +120 monedas | Una vez por jugador |
| Entrega de pedido de pan | +25 monedas | Por pedido entregado correctamente |
| XP por pedido | +10 XP | No son monedas; no se suma al saldo |
| Marketplace: venta | Precio del anuncio | Transferencia desde el comprador; no crea monedas netas para el sistema |

La función de inicialización de billetera registra el apoyo inicial como `starter_grant` en el ledger. La recompensa de pedido se registra como `sale_revenue` dentro de la transacción de entrega.

## 3. Sumideros de monedas confirmados

| Sumidero | Cantidad | Condición |
|---|---:|---|
| Compra de harina | 5 monedas/kg | El jugador compra entre 1 y 10 kg por operación |
| Costo operativo | 8 monedas por lote de pan | Se descuenta al iniciar el trabajo de producción |
| Marketplace: compra | Precio del anuncio | Se transfiere al vendedor; no es una eliminación neta de monedas |

El inventario inicial incluye 12 kg de harina por jugador. Esa harina se registra como dotación inicial de inventario, con movimiento de inventario en el ledger, pero sin un débito de monedas.

La reserva de ingredientes durante la producción registra cantidades de inventario. La harina se paga al comprarla; reservarla para un lote no vuelve a descontar su valor monetario. El costo operativo sí se debita al iniciar el trabajo.

## 4. Ciclo económico del pan

| Movimiento | Monedas |
|---|---:|
| Recompensa por entregar un pedido | +25 |
| Compra de 2 kg de harina | −10 |
| Costo operativo del lote | −8 |
| **Neto recurrente del ciclo** | **+7** |

Los seis primeros lotes pueden usar los 12 kg de harina iniciales. En términos de caja del jugador, esos seis pedidos producen +17 monedas cada uno porque el costo de la harina ya fue cubierto por la dotación inicial. No debe usarse ese resultado inicial como margen recurrente.

La dotación de 120 monedas de billetera se suma al saldo inicial, pero no cambia el margen recurrente por pedido.

## 5. Marketplace: transferencia, no sumidero

La implementación inspeccionada permite comerciar inicialmente solo el producto terminado `BREAD_HOUSE`.

- El vendedor reserva producto al publicar un anuncio.
- El comprador paga el precio anunciado.
- El vendedor recibe exactamente ese precio.
- No aparece una comisión o tarifa que retire monedas.
- La cancelación devuelve el producto reservado al vendedor.
- El límite actual es de cinco anuncios activos por vendedor.
- No se pueden comerciar monedas ni ingredientes en esta primera configuración.

Por tanto, si un jugador compra 100 monedas de producto a otro jugador, el comprador pierde 100 y el vendedor gana 100. El total de monedas del sistema permanece igual. El marketplace mejora la distribución y el intercambio, pero por sí solo no controla la inflación monetaria.

No se recomienda añadir una comisión automáticamente. Primero debe definirse qué servicio aporta, quién la recibe, qué problema resuelve y qué efecto tendría sobre jugadores pequeños y grandes.

## 6. Ledger y controles

La migración de ledger establece que:

- el historial es append-only: no se editan ni eliminan movimientos;
- las correcciones deben registrarse como movimientos compensatorios;
- los cambios de saldo se realizan con transacciones que bloquean la billetera;
- las claves de idempotencia impiden duplicar la misma operación;
- no se permite que el saldo sea negativo;
- la recompensa de venta de pedidos debe pasar por la función de entrega.

Estos controles ayudan a evitar duplicaciones y alteraciones del saldo, pero no demuestran por sí mismos que la economía sea sostenible. La sostenibilidad depende también de cuánto se emite, cuánto se consume y qué utilidad tiene el saldo.

## 7. Lo que aún no aparece como sistema económico activo

En los archivos inspeccionados no se identificó una implementación activa de:

- comisiones o quemas del marketplace;
- mantenimiento periódico de instalaciones;
- alquileres, salarios o impuestos internos;
- gastos recurrentes por energía o agua fuera del costo operativo ya definido;
- mejoras o expansiones que consuman monedas;
- recompensas monetarias por misiones o eventos en el flujo actual revisado;
- depósitos, retiros o conversión de monedas internas a PAN;
- pagos o transferencias de PAN en blockchain.

La función genérica del ledger contempla tipos como `reward`, `purchase` y `adjustment`, pero que un tipo exista en el esquema no demuestra que haya una función de juego que lo esté usando para crear una fuente o sumidero adicional.

## 8. PAN y TON: separación necesaria

La migración `20261219000100_ton_proof_challenges.sql` crea una tabla para retos TON de un solo uso vinculados a una sesión. Su comentario indica que es una base local/de prueba y que no habilita conexión de wallet ni verificación de prueba. No se encontró allí una transferencia de token ni una conversión de monedas del juego.

La futura circulación de PAN debe tratarse como una fase posterior y separada. Antes de cualquier utilidad económica externa deben existir:
- ingresos genuinos del producto o reservas/liquidez verificables;
- reglas públicas de emisión, distribución y uso;
- controles contra abuso, bots y duplicación;
- claridad sobre qué valor tiene PAN y qué no garantiza;
- revisión legal y regulatoria de los países donde opere.

Las monedas internas no deben presentarse como PAN, equivalentes a dinero real o convertibles por promesa.

## 9. Lectura de sostenibilidad

El ciclo actual deja +7 monedas por pedido recurrente. Si se mantienen solo estos flujos, cada pedido entregado aumenta el saldo agregado del sistema en 7 monedas, aunque el marketplace después pueda redistribuirlas.

Esto no significa que el margen deba reducirse ahora. Tampoco significa que sea suficiente a largo plazo. A medida que existan más productos, instalaciones y actividades, deben aparecer usos útiles y voluntarios para las monedas. Los sumideros deben sentirse como valor recibido por el jugador (mejoras, capacidad, comodidad o personalización), no como castigos artificiales.

El objetivo no es dejar al jugador sin monedas ni permitir acumulación ilimitada sin utilidad. Es mantener una relación razonable entre esfuerzo, recompensa, costos, progresión y oportunidades de intercambio.

## 10. Próximo paso recomendado

Antes de tocar recompensas, completar un mapa de la economía por etapas:
1. ciclo básico de producción y pedidos;
2. compras y costos de insumos;
3. mejoras y progresión;
4. marketplace;
5. recetas ficticias adicionales;
6. fase futura de PAN, separada del saldo interno.

Después se pueden simular balances para jugadores ocasionales, regulares y frecuentes y medir saldos acumulados, no solo ganancia por pedido. Mantener el juego activo sin cambios mientras se completa este análisis.
