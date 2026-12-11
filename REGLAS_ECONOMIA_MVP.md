# Reglas de juego y economía — propuesta para el MVP

**Estado:** borrador de diseño. Estos valores todavía no están activados en el juego y deben probarse antes de considerarse definitivos.

## 1. Principios

- La economía usa únicamente monedas ficticias, sin valor real ni retiros.
- Toda acción debe mostrar claramente qué recursos consume y qué recompensa entrega.
- Ningún producto puede venderse si no está disponible en el inventario.
- El jugador debe poder reponer ingredientes para mantener el ciclo de producción.
- Los valores se ajustarán después de probar el ritmo del juego.

## 2. Recursos iniciales propuestos

| Recurso | Cantidad inicial |
|---|---:|
| Monedas | 120 |
| Harina | 12 kg |
| Pan de la casa | 0 lotes |
| Galletas | 0 lotes |

## 3. Productos iniciales propuestos

| Producto | Ingrediente por lote | Tiempo objetivo | Precio de venta |
|---|---|---:|---:|
| Pan de la casa | 2 kg de harina | 5 minutos | 25 monedas |
| Galletas caseras | 1 kg de harina | 3 minutos | 16 monedas |

Los tiempos son objetivos de diseño; no representan temporizadores implementados.

## 4. Compra de ingredientes propuesta

- Harina: 5 monedas por kilogramo.
- La compra debe impedir gastar más monedas de las disponibles.
- El jugador debe elegir una cantidad y ver el costo total antes de confirmar.

## 5. Mejoras previstas

Primera mejora: **Horno mejorado**.

- Debe tener un costo visible y una confirmación antes de comprar.
- Su beneficio inicial propuesto es reducir el tiempo de producción.
- No se implementará hasta definir cómo funcionarán los tiempos y comprobar que no se pueda duplicar producción al tocar repetidamente los controles.

## 6. Misión tutorial propuesta

**Primer día de trabajo**
1. Preparar un lote de pan.
2. Vender ese lote.
3. Recibir una recompensa de monedas ficticias y marcar la misión como completada.

La misión solo se completa cuando las acciones realmente se realizaron.

## 7. Pruebas obligatorias

- No permitir producción con harina insuficiente.
- No permitir compras con monedas insuficientes.
- No permitir ventas sin productos disponibles.
- Evitar que una pulsación repetida otorgue recompensas duplicadas.
- Verificar que el inventario nunca quede negativo.
- Confirmar que el progreso se conserva al recargar el prototipo.

## 8. Próximo paso

Revisar y aprobar estas reglas antes de programar la compra de ingredientes, el segundo producto, la mejora del horno y la misión tutorial. Después se implementará una función por vez y se probará en el teléfono.
