# Simulación de pedidos mixtos y capacidad de producción — V0.1

**Fecha:** 22 de diciembre de 2026  
**Estado:** simulación documental; no aprobada ni implementada.  
**Rama:** `docs/catalogo-recetas-ficticias-v0-1`  
**Costos y precios de prueba:** `COSTEO_CONSOLIDADO_RECETAS_V0_2.md`  
**Rendimientos y tiempos:** `CATALOGO_MAESTRO_RECETAS_JUEGO_V0_1.md`

## 1. Objetivo y límites

Esta simulación comprueba qué pasa cuando los seis pedidos hipotéticos del tablero contienen productos diferentes, en lugar de seis pedidos del mismo producto.

La mantecada sigue siendo la única receta real del proyecto; las otras nueve son recetas ficticias propuestas para el juego. Todos los importes son monedas internas ficticias, no COP ni $PAN.

Se usa el costo total por lote y el precio de prueba del costeo consolidado V0.2. Los precios no están aprobados. El pedido sigue consumiendo un lote completo en este escenario, tal como propone el modelo MVP documental; no se habilita venta por unidad ni fraccionamiento.

## 2. Datos de cada producto

| Producto | Rendimiento por lote | Tiempo de juego | Costo total | Precio de prueba | Neto por pedido | Neto por minuto de producción* |
|---|---:|---:|---:|---:|---:|---:|
| Pan de la casa | 20 | 5 min | 15,905 | 23 | 7,095 | 1,419 |
| Galletas caseras | 20 | 6 min | 19,881 | 27 | 7,119 | 1,187 |
| Pan agridulce | 20 | 7 min | 17,578 | 25 | 7,422 | 1,060 |
| Pan calentano | 16 | 8 min | 22,434 | 30 | 7,566 | 0,946 |
| Churros | 20 | 8 min | 16,548 | 24 | 7,452 | 0,932 |
| Pan de queso | 16 | 8 min | 19,563 | 27 | 7,437 | 0,930 |
| Mantecada (escenario leche) | 92 | 10 min | 165,000 | 172 | 7,000 | 0,700 |
| Brazo de reina | 12 | 12 min | 25,170 | 33 | 7,830 | 0,653 |
| Torta sencilla | 12 | 15 min | 38,100 | 46 | 7,900 | 0,527 |
| Vasitos de crema | 12 | 10 min | 30,660 | 38 | 7,340 | 0,734 |

*El neto por minuto es una comparación matemática entre neto por pedido y duración de producción indicada en la ficha. No es una medición de productividad real ni incluye colas, tiempos de espera, mejoras o producción simultánea.

## 3. Tres mezclas de seis pedidos

Cada mezcla utiliza seis espacios del mismo tablero global. Ninguna mezcla crea pedidos adicionales.

### Mezcla A — productos de panadería

| Producto | Pedidos | Minutos de producción |
|---|---:|---:|
| Pan de la casa | 1 | 5 |
| Galletas caseras | 1 | 6 |
| Pan agridulce | 1 | 7 |
| Pan calentano | 1 | 8 |
| Churros | 1 | 8 |
| Pan de queso | 1 | 8 |
| **Total** | **6** | **42 min** |

**Neto conjunto:** 44,091 🪙.

### Mezcla B — variedad con mantecada y postres

| Producto | Pedidos | Minutos de producción |
|---|---:|---:|
| Pan de la casa | 1 | 5 |
| Churros | 1 | 8 |
| Pan de queso | 1 | 8 |
| Mantecada (escenario leche) | 1 | 10 |
| Brazo de reina | 1 | 12 |
| Vasitos de crema | 1 | 10 |
| **Total** | **6** | **53 min** |

**Neto conjunto:** 44,154 🪙.

### Mezcla C — repostería y productos de mayor duración

| Producto | Pedidos | Minutos de producción |
|---|---:|---:|
| Galletas caseras | 1 | 6 |
| Mantecada (escenario leche) | 1 | 10 |
| Brazo de reina | 1 | 12 |
| Torta sencilla | 1 | 15 |
| Vasitos de crema | 1 | 10 |
| Pan calentano | 1 | 8 |
| **Total** | **6** | **61 min** |

**Neto conjunto:** 44,755 🪙.

### Lectura de las mezclas

Las tres mezclas generan entre 44,09 y 44,76 monedas netas por seis pedidos. La diferencia es pequeña porque todos los precios de prueba se construyeron para dejar cerca de siete monedas por lote.

Sin embargo, el tiempo total de producción cambia de 42 a 61 minutos. Por tanto, igualar el neto por pedido no iguala el esfuerzo/tiempo de juego.

## 4. Especialización frente a variedad

Si los seis pedidos fueran del mismo producto, el resultado matemático sería:

| Especialización | Neto con 6 pedidos | Tiempo acumulado |
|---|---:|---:|
| Pan de la casa | 42,57 🪙 | 30 min |
| Galletas caseras | 42,71 🪙 | 36 min |
| Pan agridulce | 44,53 🪙 | 42 min |
| Pan calentano | 45,40 🪙 | 48 min |
| Churros | 44,71 🪙 | 48 min |
| Pan de queso | 44,62 🪙 | 48 min |
| Mantecada (leche) | 42,00 🪙 | 60 min |
| Brazo de reina | 46,98 🪙 | 72 min |
| Torta sencilla | 47,40 🪙 | 90 min |
| Vasitos de crema | 44,04 🪙 | 60 min |

**Hallazgo:** la torta sencilla entrega el neto más alto por pedido, pero también tiene el mayor tiempo de producción. El pan de la casa deja un neto por pedido menor, pero usa solo cinco minutos por lote. Con los parámetros actuales, el neto por minuto varía de aproximadamente 0,527 a 1,419 monedas; el pan de la casa rinde unas 2,7 veces el neto por minuto de la torta.

Esto puede hacer que un jugador priorice siempre el producto con mejor relación neto/tiempo, si el tiempo de producción limita el avance. La demanda ponderada, la cola de producción y las mejoras podrían cambiar ese resultado, pero todavía no se han simulado.

## 5. Perfiles de actividad — solo si el límite es seis pedidos completados por día

Para comparar perfiles se utiliza el promedio simple del neto de los diez productos: aproximadamente 7,416 monedas por pedido. No representa una distribución real de pedidos; es una referencia neutral donde todos los productos tienen el mismo peso.

| Perfil | Pedidos/día | Neto estimado/día | Neto estimado/30 días |
|---|---:|---:|---:|
| Casual | 1 | 7,42 🪙 | 222,48 🪙 |
| Frecuente | 3 | 22,25 🪙 | 667,45 🪙 |
| Intensivo | 6 | 44,50 🪙 | 1.334,90 🪙 |

Estos importes son antes de otras fuentes o sumideros de monedas, compras, mejoras, misiones, días sin disponibilidad, falta de ingredientes o límites de inventario. No son una promesa de ganancias ni un pronóstico de uso.

## 6. Ambigüedad crítica: seis espacios no necesariamente significan seis pedidos diarios

Los documentos anteriores han usado dos reglas que deben distinguirse:

- **Límite diario fijo:** se permiten como máximo seis pedidos completados en un día.
- **Tablero con capacidad seis y reposición:** puede haber hasta seis pedidos disponibles simultáneamente y se repone uno cada cuatro horas cuando se completa uno.

La segunda regla no equivale automáticamente a seis pedidos diarios. Si el tablero comienza lleno, el jugador puede completar los seis iniciales y recibir reposiciones durante el mismo día. En un modelo ideal con reposición cada cuatro horas, podría haber hasta seis pedidos iniciales más seis reposiciones en las primeras 24 horas, dependiendo de cuándo arranque el reloj y de si el temporizador es global o individual. En régimen estable, una reposición cada cuatro horas equivale a hasta seis reposiciones por día, además de cualquier inventario inicial disponible.

Por eso, los cálculos de perfiles de la sección 5 son válidos **solo si el diseño impone seis pedidos completados por día**. No deben usarse como techo definitivo hasta definir:
1. si los seis son espacios simultáneos o el máximo diario;
2. si el temporizador de cuatro horas es global o individual por espacio;
3. si la reposición comienza al completar un pedido o sigue un reloj fijo;
4. cuántos pedidos iniciales recibe una cuenta nueva y qué pasa al cambiar de día.

Este punto debe resolverse antes de cerrar la emisión de monedas.

## 7. Riesgos de balance detectados

1. **Tiempo desigual:** el neto por lote es parecido, pero el tiempo de producción varía de 5 a 15 minutos.
2. **Especialización:** si todos los productos aparecen con igual frecuencia y el jugador puede elegir libremente, el pan de la casa tiene la mejor relación neto/tiempo en esta primera tabla.
3. **Mantecada:** su lote contiene 92 porciones y deja 7 monedas en total. No se debe habilitar venta parcial sin una simulación nueva que limite el margen total por lote.
4. **Demanda:** desbloquear productos no debe aumentar los espacios ni la reposición global.
5. **Inventario:** cada pedido por lote completo exige tener el lote entero; las cantidades de ingredientes deben descontarse una sola vez al producir.
6. **Operación simultánea:** dos pedidos o confirmaciones concurrentes no pueden duplicar producción, consumo ni pago.
7. **Precio de esencia:** los costos de recetas con esencia son sensibles al parámetro ficticio aún pendiente de revisión.

## 8. Recomendaciones documentales

Antes de convertir estos valores en reglas:
- definir formalmente la capacidad y cadencia de pedidos;
- decidir si los pedidos se asignan aleatoriamente, se ponderan por producto o permiten elección libre;
- simular colas y producción simultánea con los tiempos de cada ficha;
- equilibrar la relación entre neto, duración, rendimiento y frecuencia;
- mantener el pedido por lote completo como candidato conservador mientras no exista una regla validada de venta fraccionada;
- probar días de inactividad, reinicios de sesión, pedidos caducados si se introducen y usuarios con diferentes niveles de desbloqueo.

**Límite:** no se aprueban recetas, precios, frecuencia ni tiempos. No se modifica código, interfaz, partida, economía activa, visuales aprobados, integración PAN, Supabase remoto ni despliegue. Este documento solo registra simulaciones y riesgos para la siguiente revisión.
