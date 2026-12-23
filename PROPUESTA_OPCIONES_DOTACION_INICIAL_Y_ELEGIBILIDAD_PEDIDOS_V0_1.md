# Propuesta de abastecimiento inicial y elegibilidad de pedidos — V0.1

**Fecha:** 23 de diciembre de 2026  
**Proyecto:** YESMAN BAKERY / Telegram Mini App.  
**Rama:** `docs/catalogo-recetas-ficticias-v0-1`  
**Estado:** propuesta documental; dirección de abastecimiento confirmada por el usuario, detalles económicos y reglas de pedidos aún no aprobados ni implementados.

## 1. Dirección de abastecimiento

La orientación de producto confirmada es conservar un sistema flexible con tres vías complementarias:

1. **Compra de ingredientes individuales — vía principal.** El jugador elige qué insumos comprar y en qué cantidad, según las recetas que quiera producir. Los ingredientes se almacenan en un inventario compartido y los sobrantes permanecen disponibles para otros lotes.
2. **Compra de harina — continuidad del sistema actual.** Se conserva el mecanismo existente de harina, sin cambiar su precio, límites ni contrato histórico en esta fase.
3. **Kits de receta — opción de comodidad.** Un kit puede reunir los ingredientes necesarios para una receta y facilitar el inicio, pero no debe ser obligatorio ni la única forma de abastecerse. Debe acreditar los mismos ingredientes individuales al inventario, o mostrar con claridad su contenido y consumo; no crear una segunda clase de ingrediente que fragmente el inventario.

Esta orientación no aprueba todavía los SKU, tamaños, precios, composición de kits ni disponibilidad de recetas. Tampoco autoriza cambios de código.

## 2. Separar lo que ya existe de lo que se propone

| Elemento | Estado confirmado | Tratamiento en esta propuesta |
|---|---|---|
| Billetera inicial | +120 monedas una vez por jugador, según la auditoría estática. | Mantener sin cambios. |
| Inventario inicial | 12 kg de `WHEAT_FLOUR` una vez por jugador. | Mantener sin cambios; no añadir automáticamente una cesta de otros ingredientes. |
| Compra de harina | 5 monedas/kg; 1–10 kg por operación, según el código inspeccionado. | Conservar el flujo actual; no extrapolar sus reglas a otros insumos. |
| Compra de otros ingredientes | No existe todavía un endpoint genérico confirmado. | Diseñar compra por SKU y paquetes versionados; pendiente de implementación. |
| Kits | No existe una función activa confirmada. | Diseñar como opción de conveniencia, sin precios ni composición definitiva. |

La dotación inicial de monedas y la dotación inicial de harina son apoyos diferentes. No deben sumarse como si fueran una recompensa recurrente de producción. No se propone ampliar la dotación inicial hasta simular el efecto de los ingredientes compartidos y las especializaciones.

## 3. Reglas de diseño para compras individuales y kits

- Cada ingrediente tiene un SKU canónico y una unidad única: gramos, mililitros o unidades, según corresponda.
- Comprar un paquete descuenta su precio una sola vez y acredita exactamente su contenido.
- Un kit debe descomponerse en los mismos SKU y cantidades que consumiría la receta; no puede ocultar costos ni duplicar inventario.
- Si el jugador ya tiene parte de los ingredientes, debe poder completar la receta comprando solo lo que le falta. El kit no debe obligarlo a volver a comprar lo que ya posee.
- Los sobrantes se conservan entre sesiones y recetas. No introducir caducidad ni merma automática sin una decisión de diseño y una simulación separada.
- No descontar dos veces un ingrediente: la compra reduce monedas y aumenta inventario; la producción consume inventario. El costo de operación se contabiliza por separado y no debe incluir otra vez un insumo ya cobrado.
- Los paquetes y kits deben tener contenido, precio, versión y límites definidos por el servidor, con operación atómica, idempotencia, control de concurrencia y registro en ledger.
- La compra individual debe seguir siendo suficiente para jugar. Los kits pueden mejorar comodidad, pero no dar una ventaja económica oculta ni acceso exclusivo a recetas.

## 4. Opciones de dotación inicial

No se recomienda modificar ahora la dotación existente. Se registran estas alternativas para una evaluación futura, no como cambios aprobados:

| Opción | Descripción | Ventaja | Riesgo / control necesario |
|---|---|---|---|
| A. Mantener dotación actual | 120 monedas y 12 kg de harina; otros ingredientes se compran. | Es la referencia conocida y evita emitir nuevos apoyos sin balance. | La harina favorece inicialmente recetas que la consumen; medir esa asimetría. |
| B. Cesta inicial pequeña | Añadir una cantidad limitada de algunos ingredientes compartidos. | Permite probar más de una receta desde el comienzo. | Puede favorecer recetas concretas, generar sobrantes y aumentar emisión de inventario. |
| C. Kit inicial opcional | El jugador elige un kit de inicio, sin reemplazar la compra individual. | Da una elección clara y reduce fricción de aprendizaje. | Debe evitarse que elegir un kit sea irreversible o más rentable que comprar ingredientes equivalentes. |
| D. Apoyo gradual por progresión | Entregar ingredientes al desbloquear una etapa o receta, con límites por cuenta. | Acompaña el aprendizaje y distribuye el apoyo en el tiempo. | Puede crear incentivos artificiales para desbloquear o repetir cuentas; requiere controles de abuso y medición. |

**Criterio provisional:** usar la opción A como línea base de simulación porque reproduce el estado actual. Comparar B, C y D en escenarios separados antes de cualquier decisión. No añadir un grant universal de ingredientes ni kits gratuitos por defecto.

## 5. Elegibilidad de pedidos: tres condiciones distintas

No deben confundirse estas preguntas:

1. **Desbloqueada:** ¿el jugador ya tiene permiso de progresión para producir esa receta?
2. **Abastecible:** ¿existe una vía de compra disponible para todos los ingredientes requeridos, en sus unidades correctas, sin depender de un SKU o paquete inexistente?
3. **Producible ahora:** ¿el jugador tiene en este momento suficiente inventario para completar el lote y dispone de la estación/capacidad necesaria?

La falta temporal de stock no debe confundirse con falta de desbloqueo. Si todos los ingredientes se pueden comprar, el jugador puede ser elegible aunque tenga que abastecerse antes. Sin embargo, asignar un pedido que no puede producirse ni abastecerse crea una obligación frustrante.

### Regla propuesta para estudiar

Una receta puede entrar en el conjunto de elegibilidad si:

- su ficha está aprobada y versionada;
- la receta está desbloqueada para ese jugador;
- todos sus SKU existen y tienen unidad compatible;
- cada ingrediente tiene una ruta de abastecimiento funcional;
- la receta y su estación están habilitadas en el juego;
- existe un contrato de producción y entrega probado para ese producto.

El stock disponible se evalúa después. Si el jugador no tiene existencias suficientes, puede comprar los insumos antes de producir. Si falta una ruta de compra o la receta tiene un bloqueo técnico, no se debe asignar el pedido.

## 6. Modelos de asignación que siguen abiertos

| Modelo | Descripción | Ventaja | Riesgo |
|---|---|---|---|
| Rotación entre recetas elegibles | Recorre el catálogo que cada jugador ya puede producir y abastecer. | Variedad y distribución predecible. | Puede sentirse rígida; necesita saltos seguros cuando cambia la elegibilidad. |
| Aleatorio entre elegibles | Sortea solo dentro del conjunto elegible. | Simple y adaptable al progreso. | Rachas y variación entre jugadores. |
| Ponderado anti-repetición | Ajusta pesos para reducir repeticiones recientes. | Flexible. | Más difícil de explicar y auditar. |
| Elección limitada | Presenta dos opciones válidas y el jugador elige una. | Conserva autonomía. | Puede favorecer siempre la receta más rápida o rentable. |
| Según stock actual | Solo ofrece recetas que el jugador puede producir con su inventario actual. | Evita pedidos que requieren compras inmediatas. | Puede penalizar a quien está reponiendo stock y reducir variedad. |

La rotación equilibrada continúa siendo una hipótesis de trabajo, no una política aprobada. La simulación previa la favorece por previsibilidad, pero presupone recetas aprobadas y abastecibles; no contempla todavía toda la lógica de kits y compra individual.

## 7. Salvaguardas para el tablero histórico

La expansión futura debe mantener intactas las reglas históricas inspeccionadas:

- seis pedidos iniciales `BREAD_HOUSE` por jugador, una sola vez;
- máximo seis pedidos abiertos;
- un reloj global de reposición por jugador, con intervalo de cuatro horas;
- como máximo un pedido nuevo materializado por consulta de estado cuando haya espacio;
- sin acumulación de reposiciones perdidas;
- hasta seis trabajos activos en cola, con un solo trabajo procesándose a la vez;
- no modificar recompensas, XP ni pedidos históricos por el mero hecho de añadir recetas.

La política futura se aplicaría solo a pedidos nuevos del catálogo aprobado y debe versionarse. No reescribir pedidos abiertos ni cambiar identificadores o semántica de `BREAD_HOUSE`.

## 8. Casos de prueba que deberán cubrirse antes de programar

1. Jugador sin ingredientes, pero con receta desbloqueada y compra de todos los SKU disponible: puede ser elegible y abastecerse.
2. Jugador con stock parcial: compra solo los faltantes; no se duplica el inventario.
3. Jugador con stock suficiente: puede producir sin comprar un kit.
4. Jugador que compra un kit: recibe exactamente los SKU y cantidades anunciados.
5. Jugador con receta bloqueada: nunca recibe un pedido de esa receta.
6. Receta con SKU ausente, unidad incompatible o compra no disponible: nunca entra en elegibilidad.
7. Inventario insuficiente al iniciar producción: operación rechazada sin débito parcial de monedas ni consumo parcial de ingredientes.
8. Doble toque, reintento y concurrencia: no duplican compras, kits, pedidos, débitos ni reservas.
9. Cambios de versión del catálogo: pedidos ya creados conservan su receta, cantidad y recompensa originales.
10. El flujo histórico de harina, `BREAD_HOUSE`, pedidos y entrega sigue pasando sin cambios.

## 9. Decisiones pendientes y orden recomendado

1. Aprobar las fichas y rendimientos de las nueve recetas ficticias.
2. Cerrar SKU, unidades, paquetes y presentación de cada ingrediente.
3. Definir composición y precio de kits después de conocer el costo de los ingredientes individuales.
4. Simular A como línea base frente a B, C y D, con perfiles ocasional, regular y frecuente; medir saldo, inventario, sobrantes y acceso real a recetas.
5. Cerrar elegibilidad y asignación de pedidos con casos de stock parcial, compra, desbloqueo y falta de abastecimiento.
6. Aprobar recompensas solo después de completar el balance económico.
7. Preparar implementación aislada y pruebas locales desechables; no integrar ni desplegar sin aprobación separada.

## 10. Límites de esta propuesta

- La preferencia de abastecimiento aquí documentada no aprueba recetas, SKU, paquetes, kits, precios ni política de pedidos.
- Los tamaños de paquete de otros documentos son hipótesis de simulación, no compras disponibles.
- No se cambia la dotación inicial actual ni se añaden ingredientes gratuitos.
- No se modificó código, interfaz, partida, rama de preview, base de datos o economía activa.
- No se consultó Supabase remoto, no se ejecutaron pruebas ni migraciones.
- No se hizo merge, no se desplegó y no se tocó PAN ni el PR #59.
