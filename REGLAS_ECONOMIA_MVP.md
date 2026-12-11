# Reglas de juego y economía — propuesta para el MVP

**Versión:** 0.2  
**Estado:** diseño económico provisional; no está implementado ni aprobado como balance definitivo.

## 1. Principios económicos

- Las monedas del juego son ficticias, internas y no canjeables por dinero ni por $PAN.
- La economía debe representar una panadería de forma comprensible: ingredientes, costos de operación, producción, inventario, ventas y reinversión.
- Cada producto debe tener un costo total, no solamente el costo de la harina.
- Ninguna acción puede crear recursos o monedas sin una regla explícita.
- Toda operación debe validarse y registrarse; el inventario y el saldo nunca pueden ser negativos.
- Los valores se probarán con simulaciones antes de activarlos.

## 2. Separación obligatoria entre juego y token

La economía del juego y la economía del token $PAN son sistemas separados.

- Las monedas, productos y recursos del juego no representan PAN.
- El MVP no incluye pagos, recompensas en PAN, billeteras, depósitos, retiros ni intercambios.
- Jugar, producir o vender dentro del MVP no genera derecho a recibir tokens.
- Cualquier futura utilidad de PAN requerirá un diseño independiente, revisión técnica, económica y legal, y comunicación transparente.
- No se utilizará el precio hipotético de PAN para fijar el valor de las monedas del juego.

## 3. Recursos iniciales propuestos

| Recurso | Cantidad inicial |
|---|---:|
| Monedas | 120 |
| Harina | 12 kg |
| Pan de la casa | 0 lotes |
| Galletas | 0 lotes |

Son valores de prueba para el juego, no equivalencias con pesos colombianos.

## 4. Costos completos: modelo de prueba

Para evitar que parezca que producir solo cuesta harina, cada receta debe contemplar:

1. Ingredientes principales.
2. Otros ingredientes y consumibles.
3. Energía y uso del equipo.
4. Empaque.
5. Mano de obra u operación.

En la primera versión sencilla, algunos costos indirectos podrán agruparse como **costo operativo por lote**, sin crear todavía inventarios separados para cada insumo.

### Ejemplo de balance provisional

| Concepto | Pan de la casa |
|---|---:|
| Harina | 2 kg |
| Precio de referencia interno de harina | 5 monedas/kg |
| Costo de harina | 10 monedas |
| Costo operativo agrupado | 8 monedas |
| **Costo total estimado** | **18 monedas** |
| Precio de venta propuesto | 25 monedas |
| **Resultado estimado por lote** | **7 monedas** |

El margen estimado sobre la venta sería del 28 %. Es un ejemplo de balance de juego, no un estudio de costos reales de una panadería colombiana.

## 5. Reglas de producción y venta

- La producción descuenta la harina y el costo operativo indicado por la receta.
- Si no hay harina o monedas suficientes, la producción no comienza.
- Al completar la producción, se agrega exactamente un lote al inventario.
- La venta descuenta un lote y acredita únicamente el precio definido.
- No se permite vender inventario inexistente.
- Los botones deben bloquear operaciones repetidas mientras una operación está en curso.
- La interfaz debe mostrar costo y resultado esperado antes de confirmar.

## 6. Compra de ingredientes

- Precio provisional de harina: 5 monedas por kilogramo.
- El costo total debe mostrarse antes de comprar.
- La compra se rechaza si el jugador no tiene monedas suficientes.
- El precio podrá cambiar únicamente mediante reglas explícitas del juego; no se ajustará de forma arbitraria o retroactiva.

## 7. Segundo producto

Las galletas caseras se mantienen como segundo producto previsto, pero no se fijará su precio definitivo hasta elaborar su receta completa y comparar sus costos, tiempo de producción y rentabilidad con el pan.

## 8. Mejoras previstas

Primera mejora: **Horno mejorado**.

- Debe tener costo visible y confirmación.
- Su beneficio debe ser medible, por ejemplo, reducir el tiempo de producción o aumentar capacidad.
- No debe crear productos adicionales ni multiplicar recompensas por errores.
- El costo debe poder recuperarse mediante actividad razonable, sin obligar a comprar nada con dinero real.

## 9. Misión tutorial propuesta

**Primer día de trabajo**
1. Preparar un lote de pan.
2. Vender ese lote.
3. Recibir una recompensa en monedas ficticias, financiada y limitada por el diseño de la economía.

La misión solo se completa cuando las acciones se realizaron realmente. La recompensa no debe superar el presupuesto previsto para misiones.

## 10. Controles contra inflación y explotación

- Toda creación o destrucción de monedas debe tener una causa registrada.
- Las fuentes de monedas (ventas, misiones, logros) y los usos de monedas (ingredientes, operación, mejoras) se medirán por separado.
- Las recompensas repetibles tendrán límites, condiciones o costos equivalentes.
- No se permitirá reclamar dos veces una misma recompensa.
- Se revisará el balance entre monedas que entran y monedas que salen del sistema.
- Los cambios de precios y recompensas se versionarán y probarán antes de publicarse.

## 11. Pruebas obligatorias

- Producción con harina insuficiente.
- Producción con monedas insuficientes para costos operativos.
- Compra con saldo insuficiente.
- Venta sin productos disponibles.
- Pulsaciones repetidas y solicitudes simultáneas.
- Inventario y saldo nunca negativos.
- Persistencia tras recargar el prototipo.
- Simulación de muchos ciclos de producción y venta para detectar inflación o progresión demasiado lenta.

## 12. Datos reales y calibración

Antes de afirmar que los costos del juego reflejan el negocio panadero colombiano, se hará un estudio separado de precios y costos de referencia en Pereira: harina, levadura, sal, azúcar, grasas, energía, empaques y precios de venta. Los datos reales servirán como orientación, no como conversión automática a monedas del juego.

## 13. Orden de trabajo

1. Aprobar el modelo de costos y las reglas del primer producto.
2. Simular ciclos de compra, producción y venta.
3. Ajustar los valores para lograr progresión sostenible.
4. Implementar una función a la vez.
5. Probar en móvil y revisar resultados antes de añadir el segundo producto, la mejora y la misión.

**Regla de aprobación:** ningún sistema económico se considera terminado hasta que sus operaciones y sus casos límite funcionen y hayan sido probados.
