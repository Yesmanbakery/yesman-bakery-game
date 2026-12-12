# Informe de prueba manual — demo web YESMAN BAKERY

**Fecha:** 12 de diciembre de 2026. **Entorno:** vista previa web de prueba, utilizada manualmente desde teléfono. **Alcance:** datos ficticios guardados en el navegador; sin $PAN, dinero real, wallets, pagos ni base de datos remota.

## 1. Estructura observada

- **Panadería:** pantalla principal de gestión. En la parte superior muestra monedas, harina, pan listo, nivel y XP. También contiene las acciones Preparar pan y Entregar pedido, y las misiones.
- **Obrador:** producción artesanal. Muestra la receta Pan de la casa, tipo de horno y duración; permite iniciar producción y muestra el temporizador.
- **Almacén:** tienda de abastecimiento y equipo. En la prueba mostró harina de trigo y Horno eficiente I.

No existe una pestaña independiente llamada Pedidos. Entregar pedido es una acción dentro de Panadería. El resumen superior ya muestra las existencias y el progreso; no conviene duplicarlo innecesariamente en Almacén.

## 2. Resultados de las pruebas manuales

### Producción básica
- Pan de la casa tarda 20 segundos con horno tradicional en la demo.
- Al terminar, apareció el aviso de pan listo.
- En una producción observada: harina 8 → 6 kg; pan listo 0 → 1; monedas 154 → 146; XP 35 → 40.
- Coincide con el coste mostrado: 2 kg de harina y 8 monedas; recompensa observada: 1 pan y 5 XP.

### Entrega de pedido
- Al pulsar Entregar pedido, el botón no mostró un cambio de color perceptible, pero el resumen superior sí cambió.
- Apareció el aviso Pedido entregado: +25 monedas y +10 XP.
- En una entrega observada: pan listo 2 → 1; monedas 117 → 142; XP 110 → 120; harina permaneció en 1 kg.
- La entrega consume un pan y concede 25 monedas y 10 XP, según la prueba.

### Misiones
- Hornea tu primer pan: recompensa 5 XP; completada y cobrada.
- Entrega 3 pedidos: recompensa 20 XP; llegó a completada/cobrable y se cobró.
- Mejora tu horno: recompensa 15 XP; apareció completada/cobrada tras la compra del horno.
- La misión de entregas registró el avance, pero no se confirmó que la interfaz mostrara un contador numérico claro.

### Compras y horno mejorado
- Harina de trigo: 1 kg por 5 monedas.
- Horno eficiente I: precio inicial mostrado de 50 monedas.
- Tras la compra, Almacén mostró COMPRADO. Obrador cambió a Horno eficiente y la duración indicada pasó de 20 a 15 segundos.
- Se inició y completó otro lote, pero no se cronometró independientemente; queda pendiente medir que el temporizador real dure 15 segundos.

## 3. Estado final comunicado

La última pantalla comunicada mostró nivel 2, 142 monedas, 1 kg de harina, 1 pan listo y 120 XP (20/100 XP hacia el siguiente nivel). Es un estado local de ese navegador, no un estado de servidor ni dinero real.

## 4. Hallazgos de experiencia de usuario

1. **Feedback de botones:** Preparar pan y Entregar pedido no dieron una respuesta visual suficientemente perceptible, aunque las operaciones sí se reflejaron en el resumen. Añadir estados de pulsación/carga, confirmaciones visibles y protección contra doble envío.
2. **Flujo Preparar pan:** desde Panadería, pulsar Preparar pan inició el proceso en Obrador. El flujo resultó confuso porque no hubo una transición/explicación clara. Propuesta pendiente de decisión: que el botón navegue a Obrador y que el jugador confirme allí Iniciar producción, sin iniciar el lote automáticamente.
3. **Indicador 01 / 03:** aparece en el encabezado del bloque ¡Manos a la masa! y no cambió durante las pruebas. Su significado no está confirmado. Inspeccionar el código; no asumir que es un contador de pedidos.
4. **Separación de secciones:** Panadería = gestión y acciones; Obrador = producción; Almacén = tienda y equipos. No describir Pedidos como pestaña independiente.
5. **Resumen de recursos:** mantener el resumen superior como referencia visible y evitar duplicarlo en Almacén sin aportar información nueva.

## 5. Valores provisionales observados

- Producción de Pan de la casa: 2 kg de harina + 8 monedas.
- Resultado por lote: +1 pan y +5 XP.
- Duración tradicional: 20 segundos.
- Horno eficiente I: 50 monedas; duración indicada tras compra: 15 segundos.
- Entrega: consume 1 pan y concede 25 monedas +10 XP.
- Harina: 1 kg por 5 monedas.
- Misiones: primer pan 5 XP; 3 entregas 20 XP; mejora del horno 15 XP.

Estos valores pertenecen a la demo y no son el balance definitivo.

## 6. Pendientes técnicos priorizados

- [ ] Inspeccionar y definir/corregir el indicador 01 / 03.
- [ ] Mejorar el feedback visual de botones y mostrar confirmaciones perceptibles.
- [ ] Revisar Preparar pan → Obrador → Iniciar producción; exigir una acción explícita y clara antes de iniciar el lote.
- [ ] Medir el temporizador del horno eficiente y verificar los 15 segundos reales.
- [ ] Verificar el contador de la misión de entregas y mostrar progreso (por ejemplo, 1/3, 2/3, 3/3).
- [ ] Probar límites: entregar sin pan, producir sin harina o monedas suficientes y pulsaciones repetidas.
- [ ] Revisar diseño responsive en pantallas grandes; la prueba principal fue desde teléfono.
- [ ] Mantener la demo separada de Telegram real, Supabase remoto, $PAN, pagos y wallets hasta completar sus etapas y aprobaciones.

## 7. Limitaciones

- Prueba manual exploratoria, no suite automatizada ni auditoría de código.
- No se verificó persistencia tras borrar datos, cambiar navegador o usar otro dispositivo.
- Los saldos se transcribieron de las pantallas comunicadas; no se infiere contabilidad no observada cuando hubo varias acciones entre capturas.
- No se verificaron backend remoto, Telegram Mini App real, autenticación, seguridad de producción ni economía definitiva.
