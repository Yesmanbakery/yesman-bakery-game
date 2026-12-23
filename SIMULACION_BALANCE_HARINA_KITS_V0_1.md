# Simulación preliminar de balance: harina + kits — V0.1

**Fecha:** 23 de diciembre de 2026  
**Estado:** escenario matemático hipotético; no aprobado, no implementado y no apto para fijar precios finales.  
**Ámbito:** YESMAN BAKERY / Telegram Mini App. Monedas internas ficticias; no COP ni PAN.  
**Base vigente:** `MODELO_SIMPLIFICADO_HARINA_Y_KITS_DIEZ_PRODUCTOS_V0_2.md`.

## 1. Reglas que se respetan

- Solo hay dos recursos comprables y almacenables: harina y kits de receta.
- Cada lote consume exactamente un kit del producto y la harina indicada en el modelo V0.2.
- El contenido temático de los kits no genera inventario separado.
- Las diez recetas son ficticias. La Mantecada del juego no usa la fórmula real ni su rendimiento.
- No se reutilizan costos antiguos de ingredientes, márgenes, rendimientos ni precios de la mantecada real.
- Se mantienen fuera de esta simulación los pedidos y la receta histórica `BREAD_HOUSE`; no se modifica su contrato.

## 2. Supuestos numéricos de prueba

Para poder comparar los diez lotes se construye un escenario normalizado:

1. **Harina:** 5 monedas/kg como referencia aritmética del precio histórico actual. Se usa solo para el escenario; no se declara precio aprobado para el nuevo modelo.
2. **Kits:** precios hipotéticos por lote, asignados por complejidad temática. Son números de prueba, no cotizaciones ni precios recomendados.
3. **Operación:** no se añade un tercer recurso ni un costo operativo nuevo. El costo directo del escenario es harina + kit. Cualquier costo operativo monetario futuro deberá aprobarse y contabilizarse aparte, sin duplicar costos.
4. **Tiempo y salida:** se copian únicamente como parámetros ficticios del modelo V0.2; no están validados en juego real.
5. **Recompensa ilustrativa:** se calcula un excedente objetivo de 0,6 monedas por minuto de producción. El pago bruto del pedido sería costo directo + excedente. Esta regla sirve para comparar y NO está aprobada.

## 3. Escenario de costos por lote

| Producto | Harina | Costo harina | Kit hipotético | Costo directo | Tiempo | Excedente de prueba (0,6/min) | Pago bruto ilustrativo |
|---|---:|---:|---:|---:|---:|---:|---:|
| Pan de la casa | 1.000 g | 5,00 | 4,00 | 9,00 | 5 min | 3,00 | 12,00 |
| Galletas caseras | 500 g | 2,50 | 5,00 | 7,50 | 6 min | 3,60 | 11,10 |
| Pan agridulce | 1.000 g | 5,00 | 4,50 | 9,50 | 7 min | 4,20 | 13,70 |
| Pan calentano | 800 g | 4,00 | 5,50 | 9,50 | 8 min | 4,80 | 14,30 |
| Churros | 500 g | 2,50 | 4,50 | 7,00 | 8 min | 4,80 | 11,80 |
| Pan de queso | 600 g | 3,00 | 5,50 | 8,50 | 8 min | 4,80 | 13,30 |
| Mantecada (ficticia) | 1.000 g | 5,00 | 6,00 | 11,00 | 10 min | 6,00 | 17,00 |
| Brazo de reina | 250 g | 1,25 | 6,00 | 7,25 | 12 min | 7,20 | 14,45 |
| Torta sencilla | 500 g | 2,50 | 6,00 | 8,50 | 15 min | 9,00 | 17,50 |
| Vasitos de crema | 250 g | 1,25 | 6,00 | 7,25 | 10 min | 6,00 | 13,25 |

**Lectura:** si el jugador compra los recursos a esos precios y recibe el pago bruto ilustrativo al completar un pedido, recupera el costo directo y conserva el excedente señalado. La regla normaliza el excedente por minuto, pero no demuestra que 0,6 monedas/minuto sea justo, sostenible o divertido.

## 4. Tres modelos económicos comparados

### A. Recuperación exacta de costos

Pago = costo de harina + costo del kit.

- El jugador recupera el gasto directo del lote.
- No hay excedente monetario recurrente para el jugador.
- En el agregado, compra y pago se compensan si todos los recursos se compran al sistema y el pedido paga exactamente ese costo.
- Es el escenario más conservador para la emisión, pero puede sentirse poco gratificante y no paga el tiempo del jugador.

### B. Recuperación + excedente por tiempo

Pago = costo directo + (0,6 × minutos del lote), como en la tabla.

- El jugador obtiene una recompensa adicional relacionada con el tiempo.
- Ninguna receta gana automáticamente por producir muchas unidades: el excedente se calcula por lote y tiempo, no por cada unidad vendida.
- El excedente es emisión neta de monedas si el pago proviene del sistema. En el ejemplo, el sistema emite entre 3 y 9 monedas por pedido por encima de lo recuperado mediante compras.
- Sin un presupuesto de emisión, límite sostenible o fuente genuina de financiación, repetir pedidos crea inflación interna. Por eso este modelo no puede aprobarse solo porque sus márgenes se vean equilibrados.

### C. Recuperación + fondo de recompensas limitado

- El costo directo se recupera según las reglas de compra.
- El excedente procede de un presupuesto de recompensas definido y limitado por periodo, no de una promesa ilimitada por pedido.
- La distribución puede ponderarse por tiempo, dificultad y demanda, con un máximo por jugador para evitar concentración.
- El fondo solo puede fijarse después de conocer ingresos reales del producto, presupuesto autorizado y métricas de uso. Actualmente no hay una fuente externa confirmada para financiar recompensas retirables, ni debe suponerse que los nuevos jugadores pagan a los anteriores.
- Si el fondo se agota, la interfaz debe informar con transparencia la regla de recompensa vigente; no se deben ocultar recortes ni cambiar pagos ya aceptados.

## 5. Perfiles de actividad: prueba de sensibilidad

Se usan tres perfiles sintéticos, sin presentarlos como telemetría ni como predicción:

| Perfil de prueba | Pedidos completados en 30 días | Excedente con modelo B, si cada lote promedia 10 min | Emisión neta aproximada |
|---|---:|---:|---:|
| Ocasional | 10 | 6 monedas/pedido | 60 |
| Regular | 30 | 6 monedas/pedido | 180 |
| Frecuente | 60 | 6 monedas/pedido | 360 |

El perfil frecuente obtiene más excedente porque completa más pedidos, no porque reciba un multiplicador. El ocasional no acumula penalizaciones por desconectarse. No obstante, el ejemplo también muestra que la emisión crece linealmente con la actividad y con el número total de jugadores. El reloj global de pedidos limita la cadencia por jugador, pero no es por sí solo un presupuesto global de emisión.

Estos volúmenes son supuestos de estrés simples y no incorporan el tablero real, la elegibilidad de productos, abandonos, falta de stock, ni datos de jugadores. No se trasladan al backend actual.

## 6. Controles de equidad y sostenibilidad propuestos para evaluar

1. Mantener una sola demanda global por jugador; añadir productos debe diversificar los pedidos, no multiplicar su volumen.
2. Mantener un pedido asociado a un lote completo en la primera versión. No pagar el excedente completo repetidamente por fracciones del mismo lote.
3. Mostrar antes de producir: harina requerida, kit requerido, costo de compra, unidades que saldrán y tiempo estimado.
4. Mostrar antes de entregar: lote consumido, unidades entregadas, pago bruto, costo imputado y excedente neto.
5. Versionar precio de harina, precio de kit, receta, salida, tiempo y regla de recompensa.
6. Medir emisión bruta, gasto en harina/kits, excedente neto, saldo acumulado y concentración por jugador/periodo.
7. No introducir comisiones o cargos artificiales solo para quemar monedas. Cualquier sumidero futuro debe entregar utilidad clara al jugador.
8. No financiar recompensas con la expectativa de nuevos registros ni presentarlas como dinero real o PAN.
9. No cambiar el precio histórico de harina ni el contrato `BREAD_HOUSE` por esta simulación.
10. Probar días de inactividad, stock insuficiente, especialización, variedad, cancelación, concurrencia e idempotencia antes de una implementación futura.

## 7. Conclusión y bloqueos

- El escenario demuestra cómo calcular costos usando solo harina y un kit por lote.
- Los precios de kits de la tabla son puramente hipotéticos; no se aprueban.
- El precio de harina de 5 monedas/kg se usa solo como referencia del sistema histórico, no como aprobación para el nuevo catálogo.
- El excedente de 0,6 monedas/minuto es una regla de comparación, no una recompensa aprobada.
- El modelo A evita emitir excedente, pero no remunera el tiempo.
- El modelo B es fácil de entender, pero emite monedas netas por pedido y requiere control explícito.
- El modelo C es el candidato más prudente para estudiar recompensas adicionales, pero no puede parametrizarse sin presupuesto real y métricas.
- Ningún escenario demuestra sostenibilidad económica ni habilita PAN, retiros o conversión a dinero real.

**Recomendación documental:** conservar el modelo C como dirección de estudio para cualquier recompensa adicional; usar A como línea base de emisión cero; mantener B únicamente como prueba de sensibilidad. No fijar precios, recompensas, límites, grants ni presupuesto todavía.

## 8. Límites del trabajo

Solo se prepara documentación en `docs/catalogo-recetas-ficticias-v0-1`. No se modifica código, UI, visuales aprobados, partida, economía activa, pedidos, marketplace, rama preview, base de datos ni Supabase remoto. No se ejecutan pruebas, migraciones, despliegues, merges ni cambios de PAN. No se alteran archivos ni fórmulas de la panadería real.
