# Comparación económica por unidad — simulación V0.1

**Fecha:** 22 de diciembre de 2026  
**Estado:** análisis matemático de cifras preliminares; no aprobado ni implementado.  
**Rama:** `docs/catalogo-recetas-ficticias-v0-1`

## 1. Propósito

El costeo preliminar comparaba lotes completos. Esta tabla divide costo e ingreso entre las unidades producidas para hacer visible cuánto representa cada pieza o porción.

Las cifras proceden de `COSTEO_INTERNO_Y_BALANCE_PRELIMINAR_V0_1.md`. Son monedas ficticias del juego, no COP, y dependen de recetas y costos que todavía no están aprobados.

## 2. Comparación por unidad

| Producto | Unidades por lote | Costo por unidad | Ingreso por unidad* | Neto por unidad* |
|---|---:|---:|---:|---:|
| Pan de la casa | 20 | 0,7955 | 1,1500 | 0,3545 |
| Galletas caseras | 20 | 0,9940 | 1,3500 | 0,3560 |
| Pan agridulce | 20 | 0,8790 | 1,2500 | 0,3710 |
| Pan calentano | 16 | 1,4019 | 1,8750 | 0,4731 |
| Churros | 20 | 0,8275 | 1,2000 | 0,3725 |
| Pan de queso | 16 | 1,2225 | 1,6875 | 0,4650 |
| Mantecada | 92 | 1,7935 | 1,8696 | 0,0761 |
| Brazo de reina | 12 | 2,0975 | 2,7500 | 0,6525 |
| Torta sencilla | 12 | 3,1750 | 3,8333 | 0,6583 |
| Vasitos de crema | 12 | 2,5550 | 3,1667 | 0,6117 |

*Ingreso y neto unitarios son divisiones matemáticas del precio y resultado del pedido completo entre las unidades del lote. No significan que la venta por unidad esté habilitada.

## 3. Hallazgo principal: mantecada

Con el precio de prueba de 172 monedas por las 92 porciones:

- costo total del lote: 165 monedas;
- ingreso total del lote: 172 monedas;
- neto del lote: 7 monedas;
- costo imputado por porción: aproximadamente 1,7935 monedas;
- ingreso imputado por porción: aproximadamente 1,8696 monedas;
- neto imputado por porción: aproximadamente 0,0761 monedas.

La mantecada tendría un neto por porción considerablemente menor que los demás productos en esta simulación. Esto no es un error aritmético: se debe a que el precio de prueba fue fijado para dejar aproximadamente siete monedas por lote completo, aunque ese lote contiene muchas más unidades.

Por tanto, el modelo de pedido por lote completo mantiene el margen por pedido cerca del objetivo, pero **no iguala el margen por unidad**. El jugador debe ver que el pedido entrega 92 porciones y no comparar solamente el pago total.

## 4. Qué implica para el diseño

Hay dos objetivos diferentes que no deben mezclarse:

1. **Controlar emisión de monedas por pedido:** el pedido por lote completo es simple y mantiene los resultados cerca de +7 monedas por pedido.
2. **Equilibrar valor y precio por unidad:** requiere revisar el precio, el tamaño de pedido, el rendimiento y la frecuencia de cada producto.

No se debe intentar corregir la diferencia subiendo o bajando únicamente el precio de mantecada. Si cada producto se vende en pedidos de tamaños diferentes, el tablero debe ponderar su frecuencia y el límite de pedidos para evitar que un producto se convierta en la mejor estrategia económica.

## 5. Próxima simulación necesaria

Antes de aprobar precios o implementar pedidos, simular al menos estos escenarios:

- **Escenario A:** todos los pedidos consumen un lote completo, con máximo global de seis pedidos.
- **Escenario B:** pedidos de cantidades comerciales fijas por producto, permitiendo que un lote atienda varios pedidos.
- **Escenario C:** venta por unidad/porción, con margen total del lote limitado y demanda ponderada.

En cada escenario comparar monedas emitidas por lote, por unidad, por día y por 30 días; inventario sobrante; frecuencia de cada producto; perfiles casual, frecuente e intensivo; y días sin actividad.

## 6. Límites

Este análisis no aprueba precios ni recetas y no modifica código, interfaz, economía activa, partida, integración PAN, Supabase remoto ni despliegue. La mantecada conserva su fórmula y rendimiento confirmados; no se infieren tamaños de porción ni cambios culinarios.
