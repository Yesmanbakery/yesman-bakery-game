# Mapa maestro de economía del juego y preparación de PAN — V0.1

**Fecha:** 22 de diciembre de 2026  
**Proyecto:** YESMAN BAKERY / Telegram Mini App — `Yesmanbakery/yesman-bakery-game`  
**Rama documental:** `docs/catalogo-recetas-ficticias-v0-1`  
**Estado:** marco estratégico y auditoría documental preliminar. No aprobado como balance definitivo ni implementado.

## 1. Decisión fundamental

**PAN no debe sostener artificialmente la economía del juego. El juego debe demostrar primero que tiene una economía útil, equilibrada y sostenible sin depender de PAN, de la especulación ni de la entrada continua de jugadores nuevos.**

Las monedas internas, los productos del juego y PAN son tres cosas distintas:

- **Monedas internas:** unidad de cuenta para producir, comprar insumos, progresar y comerciar dentro del juego. No son COP ni una promesa de conversión.
- **Productos e inventario:** bienes virtuales que tienen utilidad dentro de las reglas del juego. Su valor no equivale automáticamente a dinero real.
- **PAN:** activo digital separado, que solo podría lanzarse cuando exista un modelo económico, operativo, financiero y legal independiente que justifique su existencia y sus riesgos.

Tener un token, una wallet o una integración blockchain no demuestra que haya respaldo económico. Tampoco una reserva aislada garantiza que el precio de mercado de un token se mantenga.

## 2. Los siete pilares de una economía sólida

### Pilar A — Actividad que produce utilidad

Cada actividad debe aportar algo reconocible:
- producir transforma insumos en inventario;
- cumplir pedidos convierte inventario y trabajo en recompensa;
- comerciar permite que otro jugador consiga productos sin producirlos;
- progresar abre capacidades, recetas o formas de jugar;
- las mejoras deben ahorrar tiempo, ampliar opciones o aumentar capacidad de forma comprensible.

No conviene añadir sistemas solo para que el jugador gaste monedas. Cada gasto debe entregar una utilidad clara y voluntaria.

### Pilar B — Emisión controlada y explicable

Toda moneda creada debe tener una razón, un límite o una regla pública. Hay que separar:
- dotaciones iniciales y recompensas de bienvenida;
- recompensas por actividad;
- premios extraordinarios de eventos;
- transferencias entre jugadores;
- ajustes administrativos excepcionales.

Una transferencia entre jugadores no crea riqueza monetaria agregada: mueve saldo de una billetera a otra. Las recompensas pagadas por el sistema sí aumentan la cantidad de monedas en circulación, salvo que exista un débito compensatorio.

No fijar un límite arbitrario antes de medir. Primero se necesita saber cuánto saldo existe, cuánto se crea y cuánto permanece sin uso.

### Pilar C — Usos útiles de las monedas

Las monedas deben tener destinos que el jugador valore. Ejemplos que podrían estudiarse, sin activarlos todavía:
- compra de ingredientes y consumibles;
- ampliación de capacidad de producción o almacenamiento;
- herramientas que cambien la comodidad o las opciones, sin hacer obligatorio pagar para competir;
- desbloqueos de recetas o espacios;
- decoración y personalización;
- servicios opcionales del juego.

No todos los usos deben ser sumideros. Una compra a otro jugador es una transferencia. Una compra a un sistema del juego puede retirar monedas del saldo circulante si el receptor es una cuenta del sistema y esas monedas no vuelven a distribuirse como recompensa.

No crear impuestos, comisiones, alquileres ni mantenimiento periódico solo para destruir saldo. Cualquier cargo debe corresponder a un servicio, recurso escaso o beneficio concreto y ser proporcional.

### Pilar D — Producción con costos completos

Cada receta debe contabilizar todos sus recursos:
- ingredientes y consumibles;
- empaques, cuando existan;
- costo operativo y energía;
- capacidad y tiempo de producción;
- pérdidas, desperdicio o fallos, si el diseño los incorpora;
- costo de oportunidad de ocupar una cola, máquina o espacio.

La mantecada es la única receta real aportada para este proyecto. Las otras nueve recetas del catálogo son ficticias y sus cantidades y costos siguen siendo parámetros de diseño. No se deben importar recetas de otros proyectos.

Los precios ficticios actuales son supuestos internos de simulación, no cotizaciones de COP ni costos comerciales validados. Antes de fijar costos realistas habrá que decidir la ubicación de referencia, recopilar fuentes con fecha, unidad y tipo de mercado, y mantener separados los datos reales y las monedas del juego.

### Pilar E — Mercado entre jugadores que distribuya valor

El marketplace debe facilitar intercambios y especialización:
- el vendedor obtiene monedas por un producto que produjo;
- el comprador obtiene el producto que necesita;
- los precios deben ser visibles y comparables;
- las reservas, cancelaciones y entregas deben ser seguras;
- no debe haber duplicación de inventario ni de monedas.

El marketplace no debe presentarse como una fuente de riqueza agregada si solo transfiere monedas entre jugadores. Hay que medir concentración de saldo, volumen negociado, publicaciones sin vender, diferencias de precios y participación de jugadores nuevos y veteranos.

No introducir comisiones por defecto. Si algún día se evalúa una tarifa, primero se debe justificar el servicio que financia y medir su efecto en jugadores pequeños.

### Pilar F — Progresión justa y longevidad

La economía debe servir a distintos ritmos:
- el jugador ocasional debe sentir progreso y tener opciones;
- el jugador regular debe notar que su constancia tiene valor;
- el jugador frecuente puede avanzar más, pero no dominar el mercado de forma inevitable;
- el jugador nuevo debe poder entrar a una economía ya madura;
- ninguna actividad esencial debe exigir reclutar personas.

La ventaja de jugar más debe ser razonable, no una multiplicación ilimitada de recompensas. La progresión debe ofrecer objetivos y variedad, no solo acumular monedas.

### Pilar G — Seguridad, medición y reglas públicas

El sistema debe mantener:
- ledger auditable e inmutable, con movimientos compensatorios;
- transacciones atómicas e idempotencia;
- límites contra bots, abuso, cuentas múltiples y operaciones automatizadas;
- separación de permisos y revisión de acciones administrativas;
- registros de cambios de reglas;
- métricas agregadas para detectar inflación, concentración y fallos.

Los controles técnicos reducen fraude, pero no sustituyen un modelo económico viable ni una revisión legal.

## 3. Diagnóstico de la economía activa inspeccionada

Esta sección resume lectura estática de la rama `fix/telegram-resource-feedback-visual-v2` y de sus migraciones. No se consultó Supabase remoto ni se confirmó qué migraciones están aplicadas en producción. No se ejecutaron pruebas en esta revisión.

### Fuentes de monedas confirmadas en el código inspeccionado

| Fuente | Regla observada | Naturaleza |
|---|---|---|
| Dotación inicial de billetera | +120 monedas por jugador al crear su cuenta, una vez | Emisión inicial |
| Entrega de pedido | +25 monedas por pedido inicial de pan | Emisión por actividad |
| Marketplace | El comprador paga y el vendedor recibe el mismo precio | Transferencia; no crea monedas |

La XP por pedido (+10) es progreso, no moneda.

### Gastos y usos confirmados

| Uso | Regla observada | Efecto |
|---|---|---|
| Compra de harina | 5 monedas por kg | Reduce saldo y aumenta inventario |
| Operación de producción | 8 monedas por lote de pan | Reduce saldo |
| Reserva de harina para producir | 2 kg por lote en la receta activa | Reduce inventario; no vuelve a cobrar la harina |

La harina inicial de 12 kg es una dotación de inventario, no una compra pagada con las 120 monedas.

### Producción y pedidos activos inspeccionados

- La Mini App de Telegram inicia actualmente `BREAD_HOUSE`.
- Un lote consume 2 kg de harina y 8 monedas operativas, tarda cinco minutos y produce una unidad.
- Un pedido inicial paga 25 monedas y concede 10 XP al entregarse.
- Cada jugador recibe seis pedidos iniciales. Hay un reloj global de reposición de cuatro horas, condicionado a que exista espacio en el tablero.
- La cola admite hasta seis trabajos activos, pero solo un trabajo se procesa a la vez.
- La demo local de navegador no representa exactamente estas reglas del backend.

### Resultado del ciclo recurrente de pan

| Concepto | Monedas |
|---|---:|
| Recompensa por pedido | +25 |
| Operación | −8 |
| Harina comprada (2 kg × 5) | −10 |
| **Resultado de caja del ciclo** | **+7** |

Los primeros seis lotes pueden usar la harina inicial gratuita y mostrar +17 monedas de caja por pedido, pero ese resultado no es recurrente porque no incluye el costo de reponer harina.

El +7 no es una recomendación de recompensa ni una prueba de sostenibilidad. Es el resultado del conjunto de valores activos inspeccionados. Hay que medir saldos y actividad antes de cambiarlo.

### Marketplace actual inspeccionado

- Solo permite publicar y comerciar pan terminado `BREAD_HOUSE`.
- Máximo cinco publicaciones activas por vendedor.
- El producto queda reservado mientras está publicado.
- La cancelación devuelve el producto al inventario.
- El comprador paga el precio y el vendedor recibe ese mismo importe.
- No se identificó comisión o tarifa en el flujo inspeccionado.

Por tanto, el mercado actual redistribuye monedas, pero no reduce la cantidad agregada ni genera ingresos externos para respaldar PAN.

### Sistemas no identificados como activos en el alcance revisado

No se encontró evidencia de uso activo de comisiones o quemas, mejoras pagadas, mantenimiento periódico, salarios, alquileres, impuestos internos, recompensas monetarias de misiones o eventos, depósitos/retiros de PAN ni pagos blockchain. La existencia de tipos genéricos en el ledger no prueba que esos sistemas estén operativos.

La migración de retos TON inspeccionada se describe como base local/de prueba y no habilita conexión de wallet ni verificación de prueba. No equivale a una integración de PAN.

## 4. Qué significa respaldar PAN

Antes de lanzar PAN hay que decidir qué significa exactamente «respaldo». Son conceptos distintos y no deben confundirse:

1. **Respaldo operativo:** el producto tiene ingresos genuinos para pagar sus servidores, desarrollo, soporte, seguridad, moderación y cumplimiento.
2. **Respaldo de liquidez:** existen activos líquidos y accesibles para atender las operaciones que el proyecto se comprometa a facilitar. Deben conocerse titularidad, custodio, restricciones, riesgos y conciliación.
3. **Respaldo de utilidad:** PAN tiene funciones reales, útiles y sostenibles dentro de un ecosistema que la gente usa sin necesidad de comprar el token.
4. **Respaldo de gobernanza y reglas:** la emisión, distribución, desbloqueos, tesorería, comisiones, riesgos y cambios de reglas están documentados y son auditables.
5. **Respaldo legal y de seguridad:** el diseño, la distribución, la custodia y la comercialización se revisaron para los países donde se ofrecerá; contratos, infraestructura y controles pasaron auditorías apropiadas.

Ninguno de estos puntos garantiza un precio, una rentabilidad ni que siempre exista comprador. Si PAN cotiza en un mercado abierto, su precio puede subir o bajar. No se debe prometer conversión fija, recompra, rendimiento o retiro garantizado si no existe una obligación legal y una capacidad financiera real para cumplirla.

## 5. De dónde podría venir el dinero externo

El juego necesita un modelo de ingresos independiente del token. Opciones que se pueden estudiar y validar con usuarios:
- compras voluntarias de artículos cosméticos o personalización;
- funciones premium que no den ventajas injustas;
- licencias o acuerdos comerciales con marcas, si aportan valor real;
- patrocinios claramente identificados;
- otras fuentes compatibles con la experiencia y con la ley.

No asumir que estas fuentes ya existen ni que producirán un monto determinado. Deben probarse con clientes reales, costos de adquisición, retención, margen, devoluciones, impuestos y gastos operativos.

El dinero de una venta de PAN no debe contabilizarse como ingreso operativo recurrente del juego. Tampoco se debe utilizar la venta a nuevos compradores para pagar a compradores anteriores.

## 6. Condiciones mínimas antes de considerar el lanzamiento de PAN

Estas son puertas de decisión propuestas, no una aprobación ni una fecha de lanzamiento:

### Puerta 1 — El juego funciona sin token
- El ciclo de jugar, producir, entregar, comerciar y progresar funciona sin wallet.
- Los jugadores entienden que las monedas internas no son PAN ni dinero real.
- El juego ofrece valor y retención sin prometer ganancias.

### Puerta 2 — Economía interna medida
- Se conocen monedas emitidas, gastadas, transferidas y saldos acumulados.
- Se mide el saldo por jugador y por antigüedad, no solo el promedio.
- Se conocen tasas de producción, entrega, abandono de pedidos, inventario no vendido y actividad por tipo de jugador.
- Se simulan escenarios con crecimiento, estabilidad y caída de jugadores.
- Se prueban bots, multicuentas, duplicación, abuso de recompensas y manipulación de mercado.
- Hay usos voluntarios y valiosos para las monedas, sin crear gastos artificiales.

### Puerta 3 — Negocio externo sostenible
- Hay ingresos reales y repetibles de clientes o socios, no solo proyecciones.
- Los ingresos cubren infraestructura, operación, seguridad, soporte, desarrollo, impuestos y obligaciones.
- Existe una reserva operativa prudente para periodos de menores ingresos.
- La contabilidad separa ingresos del negocio, fondos de usuarios, tesorería y activos relacionados con PAN.

### Puerta 4 — Diseño de PAN completo
- Se define la utilidad concreta y por qué necesita blockchain.
- Se define oferta máxima o política de emisión, asignaciones, vesting, desbloqueos y tesorería.
- Se publica qué porcentaje puede circular, cuándo y bajo qué condiciones.
- Se explican riesgos, concentración, conflictos de interés y controles.
- No se promete precio, rentabilidad ni liquidez garantizada.

### Puerta 5 — Liquidez, custodia y protección
- Se define quién aporta liquidez, de qué activos procede y quién puede moverlos.
- Se establecen conciliaciones, controles de acceso, multisig cuando corresponda, procedimientos de incidentes y auditoría.
- Se demuestra que la liquidez no depende de vender continuamente más tokens.
- Se aclara qué pasa si la liquidez baja o se interrumpe un proveedor.

### Puerta 6 — Revisión legal y lanzamiento limitado
- Abogados y especialistas competentes revisan el token, la distribución, publicidad, custodia, pagos, impuestos y obligaciones aplicables en Colombia y en cada mercado objetivo.
- Se completan auditorías técnicas y pruebas de seguridad.
- Se publica documentación comprensible y un plan de respuesta a incidentes.
- Se inicia, si corresponde, con alcance limitado y sin habilitar retiros que el sistema no pueda sostener.

Si alguna puerta falla, se aplaza PAN. Aplazar no es fracasar: es proteger el proyecto y a sus jugadores.

## 7. Tablero de métricas que debemos construir

| Área | Métrica | Qué permite descubrir |
|---|---|---|
| Moneda | Total emitido, saldo circulante y saldo por jugador | Inflación y concentración |
| Flujos | Emisión, gasto del sistema y transferencias por periodo | Qué aumenta o redistribuye saldos |
| Actividad | Jugadores activos, sesiones, pedidos y entregas | Uso real frente a máximos teóricos |
| Producción | Costo por lote, tiempo, colas e inventario | Cuellos de botella y rentabilidad interna |
| Mercado | Volumen, precio medio, rotación y publicaciones vencidas | Liquidez del mercado interno |
| Equidad | Saldos y progresión por antigüedad y frecuencia | Si nuevos y ocasionales pueden competir |
| Retención | Retorno a 1, 7 y 30 días y abandono | Si el juego mantiene interés |
| Negocio | Ingresos externos netos, gastos y margen operativo | Si el producto se sostiene |
| PAN | Oferta circulante, desbloqueos, tesorería y liquidez | Riesgos del activo externo |

No usar solo promedios: observar medianas, percentiles, concentración y grupos de jugadores. Los datos deben agregarse y proteger la privacidad.

## 8. Secuencia de trabajo recomendada

1. Completar la auditoría de todas las funciones activas de emisión y gasto, sin modificar el juego.
2. Instrumentar métricas económicas y de actividad, con privacidad y retención de datos adecuadas.
3. Observar el juego con jugadores reales en una fase de prueba, sin PAN ni promesas económicas.
4. Completar las diez recetas y sus costos de juego como un conjunto; la mantecada seguirá siendo la única receta real.
5. Diseñar usos útiles de monedas y progresión; simular escenarios de baja, media y alta actividad.
6. Corregir desequilibrios con evidencia y probar cada cambio antes de incorporarlo.
7. Validar un modelo de ingresos externo que pueda sostener el producto.
8. Solo entonces diseñar PAN, revisar liquidez, tokenomics, seguridad y legalidad.

## 9. Decisiones que no se deben tomar todavía

- No fijar el precio de PAN ni prometer una cotización.
- No anunciar retiros, recompensas en dinero ni conversión de monedas internas.
- No vender PAN para financiar recompensas del juego.
- No ajustar la recompensa actual de 25 monedas solo por intuición.
- No añadir comisiones, impuestos o gastos artificiales para «quemar» monedas.
- No desplegar wallets, contratos, depósitos, retiros ni operaciones on-chain por anticipado.
- No considerar las simulaciones de ingresos máximos como ganancias esperadas de los jugadores.

## 10. Conclusión

Una economía sólida para YESMAN BAKERY se basa en que **el juego tenga usuarios que quieran jugar, productos que tengan utilidad, costos completos, recompensas sostenibles, monedas con usos valiosos, un mercado seguro y un negocio capaz de pagar sus gastos con ingresos genuinos**.

PAN sería una capa posterior y separada. Su legitimidad no vendría de prometer que subirá de precio, sino de una utilidad demostrable, reglas transparentes, seguridad, liquidez responsable y cumplimiento legal. Si el juego no puede sostenerse sin token, todavía no está listo para lanzar PAN.

**Estado:** documento estratégico V0.1 para orientar la siguiente auditoría y el diseño económico. No cambia el código, la partida, la economía activa, el preview, Supabase remoto ni la configuración de wallets.
