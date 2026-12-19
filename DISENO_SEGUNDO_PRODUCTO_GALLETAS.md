# Diseño y simulación del segundo producto — Galletas caseras

**Versión:** 0.1  
**Estado:** propuesta de diseño y simulación; no implementada ni aprobada como balance definitivo.  
**Alcance:** documentar una segunda receta sin modificar todavía la economía activa, la demanda, el XP ni el código.

## 1. Objetivo

Incorporar variedad a YESMAN BAKERY con un producto que use parte de la misma cadena de producción, pero requiera ingredientes complementarios y un proceso distinto. Las galletas deben ser una alternativa al Pan de la casa, no una forma de multiplicar monedas ni de saltarse los límites de pedidos.

Principios:
- Las monedas siguen siendo ficticias y separadas de $PAN.
- La demanda global no aumenta por añadir una receta.
- Los costos completos se muestran antes de producir.
- La receta, sus precios y tiempos son parámetros provisionales que deben probarse.
- El producto no se implementa hasta aprobar su balance y sus pruebas.

## 2. Receta propuesta: Galletas caseras

La receta produce **1 lote de 20 galletas**. El lote completo ocupa una unidad de inventario y satisface un pedido de galletas; no se venden las 20 unidades por separado en esta primera versión.

| Recurso o costo | Cantidad por lote | Costo interno provisional |
|---|---:|---:|
| Harina | 1 kg | 5 monedas |
| Kit de ingredientes complementarios | 1 kit | 5 monedas |
| Costo operativo agrupado | 1 lote | 8 monedas |
| **Costo total recurrente** | | **18 monedas** |
| **Precio de venta propuesto** | 1 lote | **25 monedas** |
| **Resultado neto recurrente** | | **+7 monedas** |

El kit complementario representa azúcar, grasa o mantequilla, huevo, vainilla y sal. Para mantener simple el MVP se registra como un insumo agrupado; su composición y costo podrán separarse más adelante si la gestión de inventario lo necesita.

El costo operativo agrupado contempla energía, uso del horno, mano de obra y empaque. No debe cobrarse otra vez por separado en la primera versión.

**Tiempo de producción propuesto:** 6 minutos por lote, frente a los 5 minutos del Pan de la casa. La diferencia refleja preparación y formado de las galletas, pero debe validarse con pruebas de ritmo.

Estos valores son monedas ficticias de balance. No son precios de ingredientes en pesos colombianos ni una cotización de proveedores.

## 3. Comparación con el Pan de la casa

| Parámetro | Pan de la casa | Galletas caseras |
|---|---:|---:|
| Producción por lote | 1 lote de pan | 20 galletas |
| Harina | 2 kg | 1 kg |
| Otros ingredientes | Incluidos en el costo operativo agrupado actual | 1 kit, 5 monedas |
| Costo de harina a precio interno | 10 | 5 |
| Costo de otros insumos / operación | 8 de operación | 5 de kit + 8 de operación |
| Costo total recurrente | 18 | 18 |
| Precio por pedido/lote | 25 | 25 |
| Resultado neto recurrente | **+7** | **+7** |
| Tiempo de producción | 5 min | 6 min |

**Lectura del balance:** una vez agotada la harina de bienvenida, ambas recetas dejan el mismo resultado neto por pedido. Las galletas aportan variedad y una nueva cadena de insumos, pero no son una receta dominante para ganar más monedas.

## 4. Uso de la harina inicial de bienvenida

La simulación económica existente considera que los 12 kg iniciales de harina son una dotación gratuita ya entregada al jugador. Se conserva esa regla para comparar ambas recetas:

- El Pan de la casa usa 2 kg por lote: los 12 kg cubren 6 lotes.
- Las Galletas caseras usan 1 kg por lote: los 12 kg cubren 12 lotes.
- El kit complementario de galletas sí se compra por 5 monedas por lote.
- El costo operativo de 8 monedas se aplica siempre.

Con harina de bienvenida, cada lote de pan deja temporalmente +17 monedas (25 de venta menos 8 de operación). Cada lote de galletas deja temporalmente +12 monedas (25 menos 5 del kit y 8 de operación). Al reponer harina, ambos dejan +7 monedas.

Esto no crea una ventaja económica total para una misma cantidad de harina inicial: los 12 kg representan el mismo ahorro de 60 monedas en ambas recetas. La receta de galletas distribuye ese ahorro entre más lotes, pero requiere comprar el kit complementario en cada uno.

## 5. Demanda y pedidos

La nueva receta comparte el mismo tablero de pedidos. No se añaden pedidos diarios por desbloquear galletas.

Se mantiene como hipótesis de prueba:
- Máximo de 6 pedidos disponibles en el tablero.
- Recuperación de 1 pedido cada 4 horas después de completar uno, hasta el máximo de 6.
- Los pedidos no caducan.
- Cada pedido solicita un lote de un producto específico.
- El jugador puede elegir qué receta producir según los pedidos visibles y sus recursos.
- La demanda global máxima teórica sigue siendo cercana a 6 pedidos por cada 24 horas una vez agotada la dotación inicial.

Para la primera prueba, los pedidos de galletas pueden aparecer solo después de desbloquear la receta. La mezcla de pedidos debe respetar el máximo global; no debe haber seis pedidos de pan más seis adicionales de galletas.

## 6. Desbloqueo propuesto

La receta podría desbloquearse mediante una misión de progreso, no mediante pago real.

**Misión: Una nueva especialidad**
1. Completar 3 pedidos de Pan de la casa.
2. Visitar la sección de recetas.
3. Desbloquear la receta de Galletas caseras.

La misión no entrega monedas adicionales en esta propuesta. Su recompensa es el acceso a la receta, evitando sumar una nueva emisión de monedas al presupuesto de hitos y misiones.

El requisito de tres pedidos es provisional y debe ajustarse al tutorial real. No se debe activar hasta que la misión pueda comprobarse en servidor y completarse una sola vez.

## 7. Simulación de saldo por perfiles

Para aislar el efecto del producto se usan los mismos perfiles de actividad de la simulación del pan: 1, 3 y 6 pedidos diarios. Se supone que el jugador completa todos los pedidos disponibles, que no hay días de descanso y que no compra mejoras.

La simulación compara dos extremos: producir siempre pan o siempre galletas. En ambos casos:
- Saldo inicial: 120 monedas.
- Harina inicial gratuita: 12 kg.
- Precio de reposición de harina: 5 monedas/kg.
- Operación: 8 monedas por lote.
- Kit complementario de galletas: 5 monedas por lote.
- Venta: 25 monedas por lote.
- Sin misiones con recompensa monetaria, mejoras, expansiones ni otros gastos.

| Perfil | Pedidos diarios | Pedidos en 30 días | Saldo al día 30: solo pan | Saldo al día 30: solo galletas | Pedidos en 90 días | Saldo al día 90: solo pan | Saldo al día 90: solo galletas |
|---|---:|---:|---:|---:|---:|---:|---:|
| Casual | 1 | 30 | 390 | 390 | 90 | 810 | 810 |
| Frecuente | 3 | 90 | 810 | 810 | 270 | 2.070 | 2.070 |
| Intensivo | 6 | 180 | 1.440 | 1.440 | 540 | 3.960 | 3.960 |

**Resultado:** con los costos propuestos, ambas recetas producen el mismo saldo acumulado para una cantidad equivalente de pedidos y harina consumida. El cambio de receta diversifica la experiencia, no multiplica las ganancias.

Esta tabla es un escenario matemático, no una predicción de comportamiento real. Supone ventas completas todos los días y no incorpora tiempos de descanso, pedidos sin completar, falta de kits ni otras decisiones del jugador.

## 8. Capacidad y tiempo

Con una sola línea de producción y lotes secuenciales:
- 6 lotes de pan requieren 30 minutos.
- 6 lotes de galletas requieren 36 minutos.
- Una mezcla de 3 lotes de pan y 3 de galletas requiere 33 minutos.

Los tiempos propuestos no son un cuello de botella frente al máximo teórico de seis pedidos diarios, pero deben comprobarse en móvil y con la cola real. No se debe acelerar la producción mediante pagos ni crear pedidos adicionales para justificar una mejora.

## 9. Interfaz y transparencia

Antes de iniciar un lote, mostrar:
- Nombre e imagen del producto.
- Cantidad producida: 1 lote / 20 galletas.
- Harina requerida y disponible.
- Kits complementarios requeridos y disponibles.
- Costo operativo.
- Costo total.
- Tiempo de producción.
- Precio del pedido y resultado estimado.
- Saldo e inventario después de confirmar.

Al iniciar, terminar o entregar:
- Mostrar recursos descontados o ganados.
- Mostrar el saldo de monedas actualizado.
- Mostrar harina, kits e inventario actualizados.
- Evitar mensajes genéricos como «operación exitosa» sin detallar el cambio.

## 10. Riesgos y controles

1. No permitir producir galletas si falta harina, kit o monedas para el costo operativo.
2. Reservar insumos al poner un lote en cola para impedir doble gasto.
3. El servidor calcula el tiempo y la finalización.
4. No entregar un pedido si el lote no terminó o no corresponde al producto solicitado.
5. Impedir la doble entrega y la doble recompensa mediante idempotencia y restricciones en base de datos.
6. Mantener el límite global de seis pedidos, no un límite separado por producto.
7. Registrar costo, producción, inventario, venta y saldo en el historial.
8. Probar solicitudes repetidas, simultáneas, desconexión, recarga e inventario insuficiente.
9. No cambiar retroactivamente los precios de lotes ya iniciados.

## 11. Pruebas de balance antes de aprobar

- Comparar lotes de pan, galletas y mezclas de ambos.
- Probar perfiles casual, frecuente e intensivo con días de inactividad.
- Simular agotamiento de harina y falta de kits complementarios.
- Comprobar que la receta de galletas no genera más monedas por pedido que el pan en régimen recurrente.
- Comprobar que la dotación inicial de harina se consume correctamente.
- Revisar si seis minutos se sienten adecuados en una prueba móvil.
- Verificar que los pedidos de ambos productos comparten el mismo límite.
- Revisar el feedback de recursos y saldos en cada operación.

## 12. Datos reales pendientes

Antes de afirmar que la receta representa costos de una panadería de Pereira, se debe investigar y documentar precios reales de harina, azúcar, mantequilla o grasa, huevos, vainilla, sal, energía y empaques. Cada dato debe registrar fuente, fecha, ubicación, unidad y tipo de mercado.

Hasta entonces, las cifras de esta propuesta son exclusivamente monedas internas del juego.

## 13. Recomendación y decisión pendiente

Se recomienda continuar con Galletas caseras como segundo producto, manteniendo provisionalmente:
- 1 kg de harina por lote.
- 1 kit complementario de 5 monedas.
- 8 monedas de costo operativo.
- 25 monedas de precio por pedido.
- 6 minutos por lote.
- 20 galletas por lote.
- Mismo límite global de pedidos que el pan.

**No implementar todavía.** Primero revisar la receta, probar la simulación y aprobar el diseño. Después se podrá preparar una implementación aislada con pruebas automatizadas, sin alterar la economía activa hasta contar con autorización expresa.
