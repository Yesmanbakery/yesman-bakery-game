# Fixtures sintéticos y fórmulas de conciliación — economía harina + kits V0.1

**Fecha:** 23 de diciembre de 2026  
**Estado:** casos de prueba documentales; no ejecutados contra código, base de datos ni entorno remoto.  
**Rama:** `docs/catalogo-recetas-ficticias-v0-1`.

## 1. Propósito

Definir escenarios mínimos con datos completamente ficticios para comprobar las fórmulas de conciliación antes de consultar datos reales o diseñar instrumentación. Los valores de kits y recompensas de los ejemplos son exclusivamente datos de prueba: no son precios, recompensas ni reglas aprobadas.

## 2. Reglas matemáticas de referencia

Para cada jugador y ventana:

`saldo_final_esperado = saldo_inicial + suma(movimientos_monetarios)`

`diferencia = saldo_observado - saldo_final_esperado`

La conciliación pasa solo si la diferencia es cero, después de definir correctamente el saldo inicial y el alcance temporal.

Para el sistema completo:

`emision_neta = emisiones + grants + recompensas + ajustes_positivos - compras_a_tienda - costes - ajustes_negativos`

Los movimientos P2P se presentan por separado. Al sumar compradores y vendedores, sus débitos y créditos deben cancelarse exactamente. No se deben tratar como emisión ni como sumidero.

El inventario requiere una conciliación independiente:

`inventario_final = inventario_inicial + entradas - consumos - reservas_no_disponibles + devoluciones`

La reserva para marketplace cambia disponibilidad, no saldo monetario. Si el ledger registra una reserva con importe cero, no se debe clasificar como gasto de monedas.

## 3. Fixtures

### F-01 — Grant y harina inicial gratuita

Jugador ficticio A:
- Saldo inicial anterior al grant: 0 monedas.
- Grant inicial: +120 monedas.
- Harina inicial: +12.000 g, recibida como inventario gratuito.
- Sin compra de harina.

Resultado esperado:
- Saldo: 120 monedas.
- Inventario de harina: 12.000 g.
- Gasto de billetera en harina: 0.
- Costo imputado de esa harina: puede existir en el modelo económico, pero no es un débito de billetera del jugador.

**Detecta:** confundir el valor económico del inventario inicial con una compra real.

### F-02 — Compra de harina y kit, producción y recompensa ilustrativas

Jugador ficticio B:
- Saldo inicial: 120 monedas.
- Compra de 1 kg de harina a precio ficticio de prueba: −5.
- Compra de un kit a precio ficticio de prueba: −4.
- Un lote consume 1.000 g de harina y 1 kit.
- Recompensa ficticia de prueba al completar el pedido: +12.
- No se añade un coste operativo en este fixture, porque el nuevo modelo no lo tiene definido.

Resultado monetario esperado:
- Saldo final: 120 − 5 − 4 + 12 = **123 monedas**.
- Movimiento neto: +3 monedas.
- Gasto real en recursos: 9 monedas.
- Consumo de inventario: −1.000 g de harina y −1 kit.

Resultado económico:
- El excedente de +3 es emisión neta bajo estos supuestos de prueba.
- No demuestra sostenibilidad ni aprueba esos valores.

**Detecta:** doble conteo de compras, kits o recompensas; confusión entre costo imputado y gasto de billetera.

### F-03 — Marketplace P2P sin comisión

Dos jugadores ficticios:
- Comprador C: saldo antes de la compra 80.
- Vendedor D: saldo antes de la venta 40.
- Precio total ficticio de la operación: 15 monedas.
- Sin comisión ni tarifa en este fixture.

Resultado esperado:
- Comprador: 80 − 15 = 65.
- Vendedor: 40 + 15 = 55.
- Total antes: 120.
- Total después: 120.
- Cambio agregado del sistema por la operación: 0 monedas.

**Detecta:** contabilizar el precio de una venta P2P como nueva emisión o como ingreso externo.

### F-04 — Reserva y cancelación de publicación

Vendedor ficticio E:
- Inventario disponible inicial del artículo: 5 unidades.
- Publica 2 unidades en marketplace.
- La publicación reserva las 2 unidades.
- Después cancela y recibe las 2 unidades de vuelta.

Resultado esperado:
- Al publicar: disponibles 3; reservadas 2; saldo monetario sin cambios.
- Al cancelar: disponibles 5; reservadas 0; saldo monetario sin cambios.
- Los movimientos de inventario pueden aparecer como ajustes de cantidad con importe monetario cero.

**Detecta:** interpretar la reserva como compra, gasto o pérdida definitiva.

### F-05 — Reintento idempotente de una recompensa

Jugador ficticio F:
- Una entrega válida acredita +12 monedas.
- El cliente reintenta la misma operación con la misma clave de idempotencia.

Resultado esperado:
- Solo un crédito monetario de +12.
- Solo una entrega efectiva del pedido.
- El reintento no debe aumentar el saldo ni duplicar la recompensa.

**Detecta:** duplicación por reintentos o conteo doble del mismo evento.

### F-06 — Separación entre XP y monedas

Jugador ficticio G:
- Recibe +10 XP por una acción.
- No recibe movimiento monetario asociado.

Resultado esperado:
- XP aumenta en 10.
- Saldo de monedas permanece igual.
- La XP no aparece en la suma del ledger monetario.

**Detecta:** sumar progreso como si fuera dinero.

## 4. Matriz de resultados esperados

| Fixture | Saldo esperado | Inventario / resultado | Regla que debe cumplirse |
|---|---:|---|---|
| F-01 | 120 | +12 kg harina gratuita | Grant monetario separado de inventario gratuito |
| F-02 | 123 | −1 kg harina, −1 kit consumidos | Compras −9 y recompensa +12, sin doble conteo |
| F-03 | C: 65; D: 55 | Transferencia del artículo | Total de monedas antes y después = 120 |
| F-04 | Sin cambios | 5 → 3 disponibles y luego 5 | Reserva/devolución no altera monedas |
| F-05 | +12 una sola vez | Un pedido entregado | Idempotencia evita crédito duplicado |
| F-06 | Sin cambios | +10 XP | XP no es moneda |

## 5. Consultas o cálculos que deberán validarse localmente

1. Agrupar movimientos por jugador, tipo y periodo; comparar saldo reconstruido con saldo final.
2. Separar grants, compras de recursos, costes, recompensas, ajustes y P2P.
3. Conciliar inventario por artículo y unidad, diferenciando disponible y reservado.
4. Vincular lote, consumo de recursos, pedido y recompensa mediante referencias estables.
5. Comprobar que la clave de idempotencia produce un solo efecto económico.
6. Confirmar que XP queda fuera del ledger monetario.
7. Repetir los cálculos por jugador y agregados para detectar diferencias que se cancelen accidentalmente al sumar el sistema.

No se debe crear ni ejecutar SQL sobre Supabase remoto en esta etapa. Si más adelante se preparan consultas, primero deben probarse con fixtures locales y una copia sintética del esquema.

## 6. Criterios de aceptación de los fixtures

- Cada saldo final coincide exactamente con la suma de sus movimientos.
- La suma agregada de los movimientos P2P es cero.
- Los grants de inventario gratuito no se contabilizan como gasto de billetera.
- Las reservas de artículos no se cuentan como compras de monedas.
- Ningún lote consume dos veces el mismo recurso en la conciliación.
- Una recompensa idempotente se acredita una sola vez.
- XP y otros puntos de progresión no se suman a monedas.
- Los valores hipotéticos no se copian a configuración, código ni precios del juego.

## 7. Limitaciones

Estos casos son una especificación de prueba manual/documental. No se ejecutaron contra funciones, pruebas automatizadas, fixtures de código ni base de datos. Por tanto, no se declara que la implementación actual pase estos casos. F-02 representa el modelo futuro harina + kits y no el flujo histórico activo de `BREAD_HOUSE`.

## 8. Restricciones respetadas

No se modificó código, UI, partida, backend, base de datos ni economía activa. No se conectó Supabase remoto, no se ejecutó SQL, pruebas ni migraciones. No hubo merge ni despliegue, no se tocó la rama preview, PAN ni PR #59.

**Siguiente paso seguro:** revisar estáticamente las funciones y restricciones existentes para convertir estos fixtures en una propuesta de pruebas locales, sin ejecutarlas ni modificar código hasta que la especificación sea revisada.
