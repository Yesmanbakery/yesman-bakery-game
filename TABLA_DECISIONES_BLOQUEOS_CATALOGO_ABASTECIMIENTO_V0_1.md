# Tabla de decisiones y bloqueos — catálogo y abastecimiento — V0.1

**Fecha:** 23 de diciembre de 2026  
**Estado:** documento de preparación; ninguna receta, unidad, compra, precio, recompensa o política queda aprobada por esta tabla.  
**Proyecto:** YESMAN BAKERY, juego web / Telegram Mini App.  
**Alcance:** nueve recetas ficticias candidatas. La mantecada es la única receta real y queda expresamente fuera de esta fase.

## 1. Cómo leer los estados

- **Definido documentalmente:** existe una propuesta concreta y coherente, pero no implica aprobación.
- **Parcialmente definido:** hay cantidades o diseño inicial, pero falta una decisión o validación relevante.
- **Bloqueado:** falta información o aprobación que impide cerrar el contrato.
- **Diseño técnico listo, no implementado:** hay un enfoque técnico documentado; requiere decisiones de producto y pruebas antes de programar.

Los costos y precios que aparecen en los documentos relacionados son monedas ficticias internas. No son COP, no son PAN y no representan precios de una panadería real.

## 2. Tabla maestra de decisiones

| ID | Área / decisión | Estado | Qué está definido | Qué falta / dependencia | Criterio de cierre | Quién debe decidir |
|---|---|---|---|---|---|---|
| D-01 | Fichas de las nueve recetas | Parcialmente definido | Hay una ficha candidata por producto con ingredientes, cantidades, rendimiento y tiempo de juego. | Aprobación o corrección explícita de las nueve fichas; revisar nombres y cantidades sin inferir datos culinarios. | Una versión firmada documentalmente por producto, con cantidades, unidad, rendimiento, duración y salida inequívocos. | Usuario aprueba el contenido; asistente puede revisar consistencia. |
| D-02 | Pan de la casa nuevo frente a BREAD_HOUSE histórico | Diseño técnico listo, no implementado | El histórico conserva 2.000 g harina, 1 unidad, 300 s y operación 8. La nueva propuesta es 1.000 g y 20 panes; código sugerido BREAD_HOUSE_GAME_V1 y SKU HOUSE_BREAD_PIECE. | Confirmar la ficha nueva y mantener identificadores nuevos, sin reutilizar BREAD_HOUSE ni sus pedidos. | Prueba de regresión demuestra que el flujo histórico no cambia y el nuevo producto usa códigos propios. | Usuario aprueba ficha; asistente valida separación técnica. |
| D-03 | Unidad de volumen ml | Diseño técnico listo, no implementado | El esquema inspeccionado acepta grams y units; las recetas necesitan ml para agua, leche y vainilla. El diseño propone grams/ml/units como unidades canónicas separadas. | Revisar restricciones exactas en la base local; preparar migración aditiva para las tres tablas afectadas, sin tocar filas antiguas. | Pruebas locales demuestran aceptación de ml, rechazo de unidades incompatibles y regresión histórica intacta. | Asistente puede preparar y validar en entorno local aislado; no requiere decisión económica del usuario. |
| D-04 | Catálogo canónico de insumos y SKU | Parcialmente definido | Hay propuestas de códigos para harina de maíz precocida, almidón de yuca, queso rallado, mermelada, fécula, galleta triturada, azúcar pulverizada, levadura, polvo, etc. | Comparar cada código propuesto con el catálogo y los SKU realmente existentes; decidir si azúcar de cobertura/pulverizada y azúcar blanca comparten inventario o son artículos separados. | Matriz única sin duplicados semánticos, con código inmutable, nombre, unidad canónica y estado. | Asistente puede reconciliar; usuario decide solo distinciones de producto que cambien el juego. |
| D-05 | Paquetes de abastecimiento | Parcialmente definido | Diseño de paquetes cerrados con contenido, unidad, precio entero, versión e idempotencia. Compra debe debitar monedas y aumentar inventario atómicamente. | Definir tamaño y precio interno de cada paquete, disponibilidad y límites. El flujo actual de harina es especial: 5 monedas/kg, 1–10 kg por solicitud; no extrapolarlo a otros insumos. | Tabla aprobada de paquetes/versiones; compras, saldo, inventario y ledger cuadran en pruebas. | Usuario aprueba precios/tamaños cuando se presente una propuesta comparativa; asistente prepara escenarios. |
| D-06 | Aceite de churros | Bloqueado | La ficha contempla 1 lote imputado con costo de referencia de 4 monedas; no hay consumo físico medido. | Elegir entre costo imputado por lote o insumo inventariable en ml. No convertir «1 lote» a ml sin dato; operación debe excluir aceite si se cobra por separado. | Una sola contabilización, sin doble cargo, y pruebas de costo/stock coherentes. | Usuario decide el modelo de juego después de ver la comparación; asistente documenta impactos. |
| D-07 | Vasitos: empaque | Parcialmente definido | La ficha propone 12 vasitos y 12 juegos de vaso+tapa por lote; el costo de referencia ya incluye esos 12 juegos. | Confirmar si el SKU será un juego indivisible vaso+tapa y el tamaño/precio del paquete de compra. La operación debe excluir el empaque. | Cada lote descuenta exactamente 12 juegos; sin doble conteo en costo operativo; compra repone unidades enteras. | Usuario aprueba presentación; asistente valida la aritmética y contrato. |
| D-08 | Vasitos: galleta triturada | Bloqueado | Se propone consumir 180 g de galleta triturada por lote. | Decidir si se compra como insumo terminado o se fabrica como producto intermedio desde otro SKU. La segunda opción agrega receta, estación, tiempo, rendimiento y costo. | Una única ruta de abastecimiento y un SKU/unidad definidos; sin duplicar costo o proceso. | Usuario decide la experiencia de juego; asistente prepara comparación simple. |
| D-09 | Brazo de reina y torta: salida por porción | Parcialmente definido | Las fichas proponen un rollo y una torta con 12 porciones cada uno. La recomendación documental es inventariar 12 porciones al terminar un solo lote. | Confirmar si el jugador vende/entrega por porción o por producto completo; decidir si hay empaque o merma, sin agregarlos por suposición. | SKU de salida, unidad comercial, rendimiento y cantidad descontada por pedido definidos de forma inequívoca. | Usuario decide la presentación del juego; asistente verifica consistencia de inventario/pedidos. |
| D-10 | Estaciones y costos operativos | Parcialmente definido | Hay estaciones sugeridas y costos agrupados por lote. Para churros se propone freidora; para vasitos, estufa y enfriado; para los demás, horno/porcionado según ficha. | Desglosar qué incluye cada costo operativo y evitar contar aceite o empaque dos veces. No imputar mano de obra oculta al jugador. | Cada receta tiene costo operativo explicado por componentes del juego, con consumibles separados y una única contabilización. | Asistente puede proponer desglose; usuario aprueba el modelo de juego. |
| D-11 | Precisión de cantidades y moneda | Bloqueado | Ingredientes y reservas están diseñados con cantidades enteras. Los cálculos preliminares incluyen fracciones en algunos costos. | Verificar tipos, restricciones y redondeos de billetera/ledger antes de fijar si se usan solo monedas enteras o precisión decimal. No asumir que la precisión de los cálculos cabe en el contrato actual. | Política única de precisión y redondeo; pruebas de suma, débito, crédito, idempotencia y ledger sin pérdida acumulada. | Asistente puede auditar y recomendar; usuario aprueba la regla económica final. |
| D-12 | Pedidos nuevos y tablero | Diseño técnico listo, no implementado | El sistema actual tiene seis pedidos iniciales históricos, máximo seis abiertos, reloj global de cuatro horas y como máximo una reposición materializada por consulta cuando hay espacio. Si está lleno, el reloj no avanza; no hay acumulación de pedidos perdidos. | Definir cómo entran recetas nuevas después del tramo histórico sin alterar pedidos, reloj, capacidad ni recompensas actuales. | Política versionada y simulada; el tramo histórico reproduce exactamente su comportamiento. | Asistente puede comparar modelos; usuario aprueba la política antes de implementación. |
| D-13 | Asignación, rotación y desbloqueos | Parcialmente definido | El protocolo propone comparar elección libre, aleatorio uniforme, rotación, ponderado anti-repetición y elección limitada. | Decidir qué recetas son elegibles por nivel/estación/stock y cómo evitar concentración sin penalizar inactividad. Rotación solo puede incluir recetas aprobadas, desbloqueadas y abastecibles. | Reglas transparentes, versionadas y probadas con perfiles ocasional, regular y frecuente. | Asistente prepara simulaciones; usuario aprueba reglas de progresión. |
| D-14 | Balance económico y recompensas | Bloqueado | Hay costos ficticios y comparadores matemáticos; el +7 por lote procede de la fórmula costo + 7 y no prueba equilibrio. | Cerrar fichas, paquetes, operación, unidades y política de pedidos; después simular recompensas variables, abastecimiento, emisión y perfiles. | Resultados reproducibles a 7/30/90 días, con saldo e inventario separados, percentiles y escenarios de actividad/inactividad; luego decisión explícita de recompensas. | Asistente simula; usuario aprueba el balance. |
| D-15 | Pruebas técnicas de compra y producción | Diseño técnico listo, no implementado | Hay matriz de pruebas para ml, unidades incompatibles, stock insuficiente, rollback, idempotencia, concurrencia, compra, entrega y regresión BREAD_HOUSE. | Ejecutar solo en PostgreSQL/Supabase local desechable, con datos sintéticos y rollback; revisar duplicación con tests existentes. | Suites completas pasan localmente y se conserva evidencia; ninguna migración remota ni despliegue. | Asistente puede preparar y ejecutar localmente cuando los bloqueos de producto estén cerrados. |
| D-16 | Separación de mantecada | Definido como límite | Mantecada es la única receta real; no forma parte de las nueve candidatas ficticias. | Sus propios datos ambiguos (leche/agua y esencia aproximada) siguen pendientes en una fase separada. | Mantenerla fuera de este catálogo y no inferir variante, identidad de esencia ni cantidad exacta. | No requiere decisión en esta fase; cualquier revisión futura será independiente. |

## 3. Catálogo de insumos: reconciliación pendiente

Los siguientes son **candidatos a verificar**, no confirmación de que falten todos en la base:

| Insumo | Unidad propuesta | Verificación necesaria |
|---|---|---|
| Harina de trigo | grams | Confirmar SKU histórico y compatibilidad con el inventario existente. |
| Agua | ml | Añadir como SKU solo después de habilitar ml. |
| Leche | ml | SKU, paquete y precio interno. |
| Harina de maíz precocida | grams | Confirmar si existe; no sustituir por harina de trigo. |
| Almidón de yuca | grams | Confirmar SKU propio. |
| Queso rallado | grams | Confirmar SKU y si se comparte entre recetas. |
| Mermelada | grams | Confirmar SKU y paquete. |
| Fécula de maíz | grams | Confirmar SKU propio, distinto de almidón de yuca. |
| Galleta triturada | grams | Resolver compra lista o producto intermedio antes de crear SKU definitivo. |
| Azúcar pulverizada | grams | Resolver si se almacena separada del azúcar blanca. |
| Azúcar de cobertura | grams | Resolver si se usa el SKU de azúcar blanca o una existencia separada. |
| Levadura seca, polvo de hornear y sal | grams | Confirmar códigos canónicos y presentaciones. |
| Vainilla | ml | Confirmar que aplica solo a las recetas ficticias que la nombran; no trasladar esa identidad a la esencia de mantecada. |
| Juego de vaso+tapa | units | SKU indivisible recomendado, pendiente de aprobación. |
| Aceite de fritura | Sin unidad definida | No crear SKU inventariable hasta decidir si deja de ser costo imputado por lote. |

## 4. Orden de cierre recomendado

1. **Producto:** cerrar fichas, rendimientos y unidad de salida de las nueve recetas.
2. **Catálogo:** reconciliar los SKU existentes y definir unidades canónicas, incluido ml.
3. **Presentación:** resolver aceite, empaque, galleta triturada y porciones.
4. **Abastecimiento:** definir paquetes, contenido, precio ficticio y versión.
5. **Costos:** justificar operación y precisión monetaria sin doble conteo.
6. **Pedidos:** decidir elegibilidad, asignación y progresión conservando las reglas históricas.
7. **Economía:** ejecutar simulación reproducible de perfiles y escenarios antes de aprobar recompensas.
8. **Técnica:** solo después, implementar en rama aislada y probar en entorno local desechable.

Este orden evita fijar recompensas sobre ingredientes, unidades o presentaciones que todavía podrían cambiar.

## 5. Qué puede avanzar sin pedir decisiones al usuario

- Reconciliar los códigos propuestos contra el catálogo real existente.
- Revisar restricciones y tipos de datos del esquema en la rama documental/aislada.
- Preparar una propuesta comparativa de paquetes sin activarla ni asignarle precios definitivos.
- Diseñar escenarios de aceite imputado frente a aceite inventariable, y galleta comprada frente a producto intermedio.
- Preparar una matriz de costo operativo que identifique inclusiones y exclusiones.
- Corregir contradicciones documentales y actualizar el estado maestro.

## 6. Puertas de aprobación del usuario

No hace falta responder ahora ni elegir todos los puntos a la vez. Las decisiones de producto que sí necesitarán aprobación explícita antes de cerrar diseño son:

1. Aprobar o corregir las fichas y rendimientos de las nueve recetas.
2. Elegir el tratamiento del aceite de churros y la ruta de la galleta triturada.
3. Confirmar porciones de brazo/torta y presentación del empaque de vasitos.
4. Aprobar paquetes/precios ficticios y después la política de pedidos/recompensas.

Los detalles técnicos de migración aditiva, compatibilidad, idempotencia, rollback y pruebas locales pueden prepararse y verificarse sin modificar el preview ni servicios remotos.

## 7. Límites de seguridad y alcance

- No se modifica código activo, rama de preview, interfaz aprobada, partida, pedidos, marketplace ni economía activa.
- No se importa el workbook de recetas de panadería comercial.
- No se toca PR #59.
- No se conecta ni modifica Supabase remoto.
- No se ejecutan migraciones remotas, no se hace merge y no se despliega a producción.
- No se activa ninguna de las nueve recetas ni se aprueban precios o recompensas.
- No se incorpora PAN, wallet, depósitos o retiros.
- La simulación posterior será sintética y reproducible; no representa actividad real hasta que existan datos de jugadores medidos.


## 8. Reconciliación estática inicial con el código actual (solo lectura)

Se revisaron en la rama `fix/telegram-resource-feedback-visual-v2` las migraciones de esquema inicial, inventario inicial, producción, reservas genéricas y marketplace. Este alcance permite confirmar lo siguiente, pero no equivale a una búsqueda exhaustiva de todos los módulos del repositorio:

| Elemento | Evidencia confirmada | Implicación |
|---|---|---|
| Inventario inicial | La migración de dotación inicial inserta explícitamente `WHEAT_FLOUR` con 12.000 grams. | Harina de trigo es el único SKU de inventario inicial confirmado en los archivos revisados. No concluir que los demás SKU no existan en otras rutas. |
| Receta de producción activa en las migraciones revisadas | La migración de producción registra `BREAD_HOUSE` versión 1, salida `BREAD_HOUSE` × 1, 2.000 g de harina, operación 8 y duración 300 s. | Mantener intacto el contrato histórico. |
| Unidades de inventario y recetas | `player_inventory`, `recipe_ingredients` y `production_job_inputs` restringen unidad a `grams` o `units`; las cantidades de ingredientes/reservas son enteras. | `ml` requiere ampliar restricciones de forma aditiva y probar compatibilidad. |
| Reserva genérica | La reserva compara SKU y unidad entre receta e inventario, bloquea inventario y registra inputs; conserva compatibilidad con `WHEAT_FLOUR`. | La base de reserva multiingrediente ya existe como fundamento; no demuestra que las nuevas recetas o SKU estén cargados. |
| Marketplace | La migración de catálogo comercial registra explícitamente `BREAD_HOUSE` como artículo intercambiable; la unidad permitida allí también es grams/units. | No asumir que nuevos productos ya son comerciables. Marketplace futuro requiere alta aprobada y pruebas separadas. |
| Producción y entrega | La producción acredita salida en `units`; el contrato de entrega conserva compatibilidad especial con `BREAD_HOUSE` histórico. | Las salidas por porción de brazo/torta deben tener SKU y cantidad de salida explícitos, sin cambiar el pedido histórico. |

**Conclusión limitada:** en las migraciones inspeccionadas, el inventario inicial explícito es harina de trigo y los catálogos activos identificados corresponden al producto histórico `BREAD_HOUSE`. Los códigos propuestos para los otros ingredientes siguen pendientes de reconciliación exhaustiva con seeds, handlers y catálogo completo; no se declaran inexistentes todavía.

No se modificó código ni base de datos. No se ejecutaron pruebas ni migraciones; no se consultó Supabase remoto.


## 9. Reconciliación completa del árbol del commit estable y propuesta de paquetes

Se creó `MATRIZ_RECONCILIACION_SKU_Y_PROPUESTA_PAQUETES_ABASTECIMIENTO_V0_1.md`, basada en lectura estática del árbol completo del commit estable (190 entradas), migraciones, handlers, cliente Telegram, demo local y pruebas.

Hallazgos adicionales:

- La rama estable no contiene un archivo de seeds/catálogo de ingredientes que registre las nueve recetas ficticias. En migraciones, el único SKU de inventario inicial confirmado es `WHEAT_FLOUR`; el único registro de receta de producción es `BREAD_HOUSE` versión 1.
- La arquitectura de reservas multiingrediente ya fue probada con fixtures SQL (`COOKIE_BUTTER`, `COOKIE_SUGAR`, `TEST_COOKIE_FLOW`, `TEST_MULTI_INPUT`). Son datos sintéticos de test, no SKU/recetas de jugadores.
- `COOKIES_HOME` aparece en la demo local BrowserBakeryDemo y como contador/etiqueta en Telegram, pero el cliente Telegram actual envía siempre `BREAD_HOUSE` versión 1 al endpoint de producción. No hay una receta backend activa `COOKIES_HOME` en las migraciones inspeccionadas.
- La compra existente solo abastece `WHEAT_FLOUR`; no hay endpoint genérico para paquetes de otros ingredientes. El marketplace actual solo permite publicar `BREAD_HOUSE`.
- Se propusieron tamaños de paquetes de prueba sin precio: azúcar 500 g, margarina 500 g, huevos 6 unidades, polvo 50 g, sal 100 g, leche 1.000 ml, harina de maíz 1 kg, almidón de yuca 1 kg, queso 500 g, levadura 50 g, vainilla 50 ml, mermelada 250 g, fécula 500 g, galleta triturada 250 g y 12 juegos vaso+tapa. Son hipótesis de simulación, no decisiones aprobadas ni empaques comerciales.
- Se compararán compra por insumo y kits por receta; se recomienda usar compra por insumo como referencia de economía y kit opcional como onboarding, sin implementarlos todavía.

| ID | Área / decisión | Estado | Qué falta / criterio de cierre |
|---|---|---|---|
| D-17 | Compra genérica de ingredientes | Bloqueado | Hoy solo existe compra específica de harina. Diseñar catálogo de paquetes versionado, precio definido en servidor, acreditación multi-SKU atómica, límites, ledger, idempotencia, concurrencia y rollback. Cerrar con tests locales antes de implementar. |
| D-18 | Separación demo / backend / fixtures de cookies | Definido como límite | `COOKIES_HOME` de demo y los códigos de tests no son catálogo activo. No promoverlos a backend ni a marketplace sin ficha aprobada, SKU reales, receta, compra y contrato Telegram explícitos. |

El detalle de cada candidato, su unidad, estado, recetas que lo usan y tamaño de paquete para simulación está en la matriz nueva. Las cantidades sugeridas no fijan precios y pueden cambiar tras aprobar fichas.

No se modificó código, rama preview, UI, partida, base de datos, economía activa, pedidos, marketplace, PR #59, Supabase remoto, PAN, CI ni despliegue. No se ejecutaron pruebas ni migraciones.


## 10. Primera simulación de cobertura de paquetes (sin precios)

Se creó `SIMULACION_COBERTURA_PAQUETES_UNO_LOTE_CADA_RECETA_V0_1.md` (commit `486c2eb283bc99386dada4588bf602bb28467c2e`). El escenario agrega la demanda de un lote de cada una de las nueve recetas ficticias y calcula paquetes/sobrantes con los tamaños candidatos.

- Harina de trigo: 3.980 g agregados; 4 paquetes de 1 kg dejan 20 g, mientras 1 paquete de 5 kg deja 1.020 g.
- Leche: 2.430 ml agregados; 3 paquetes de 1 litro dejan 570 ml.
- Huevos: 18 unidades; 3 paquetes de 6 cubren exactamente la demanda.
- Fécula de maíz: 120 g; un paquete de 500 g deja 380 g. Almidón de yuca: 600 g; un paquete de 1 kg deja 400 g.
- El agua, el aceite, la esencia no identificada y el azúcar pulverizada quedan fuera del cálculo de compra hasta cerrar sus decisiones.
- El escenario no asigna precios, no simula perfiles ni rentabilidad y no supone que los sobrantes se pierdan. Solo prueba cobertura y sobrantes para nueve lotes.

Esta primera simulación no aprueba tamaños de paquete ni recetas. Para pasar a perfiles ocasional/regular/frecuente hacen falta fichas aprobadas, reglas de persistencia/merma y patrones de mezcla de productos.


## 11. Simulación de sobrantes persistentes por perfiles sintéticos

Se creó `SIMULACION_SOBRANTES_PERSISTENTES_PERFILES_ACTIVIDAD_V0_1.md` (commit `4a9bbcd954fda55641d84ce8fb8b7fc22a1bd3d4`). Compara nueve semanas con mezcla neutral de un lote por receta y por ciclo:

- Ocasional: 1 lote/semana (9 lotes en 9 semanas).
- Regular: 3 lotes/semana (27 lotes).
- Frecuente: 9 lotes/semana (81 lotes).
- Mantiene sobrantes entre semanas y parte de 12 kg de harina inicial, sin inventar otros grants. No incorpora caducidad, precios, rewards, colas ni pedidos.
- La dotación de harina cubre los perfiles ocasional y regular en esta mezcla (sobran 8,02 kg y 60 g respectivamente). El frecuente requiere 23,82 kg adicionales: 24 paquetes de 1 kg o, con paquetes de 5 kg, 5 paquetes y 1,18 kg de sobrante final.
- Se concluye que perder sobrantes automáticamente penalizaría al perfil ocasional; no se recomienda modelar caducidad sin una razón de juego y una prueba separada.

Los perfiles son supuestos de comparación, no datos de jugadores ni una recomendación de actividad. La simulación no fija precios ni demuestra rentabilidad.


## 12. Comparación de especialización frente a variedad

Se creó `SIMULACION_MEZCLAS_ESPECIALIZACION_VS_VARIEDAD_V0_1.md` (commit `f87977defbc66cc0483a0d5d85f7650664b85570`). Compara nueve semanas de actividad en tres especializaciones puras (Pan de casa, Galletas y Vasitos de crema) con la mezcla neutral anterior.

- Pan de casa consume 1 kg de harina por lote; la dotación de 12 kg cubre 9 lotes ocasionales, pero el perfil regular de 27 lotes requiere 15 kg adicionales.
- Galletas consume 500 g de harina por lote; la dotación cubre 9 lotes y el perfil regular de 27 lotes requiere 2 kg adicionales.
- Vasitos no consume harina en su ficha y necesita leche, fécula, galleta triturada y 12 juegos de vaso+tapa por lote; la dotación de harina no ayuda a ese perfil.
- Se refuerza que no debe imponerse una cesta idéntica a todos los jugadores ni perder sobrantes automáticamente. Los kits no deberían ser la única vía de compra.
- El grant inicial de harina no es neutral entre especializaciones; cualquier cambio requiere simulación económica y aprobación posterior.

Los escenarios siguen siendo hipótesis con fichas no aprobadas, sin precios ni recompensas. No usan telemetría ni datos reales.


## 13. Dirección de abastecimiento y elegibilidad de pedidos — 23 de diciembre de 2026

Se creó `PROPUESTA_OPCIONES_DOTACION_INICIAL_Y_ELEGIBILIDAD_PEDIDOS_V0_1.md`. La preferencia de producto comunicada por el usuario es conservar la compra de ingredientes, mantener la compra actual de harina y ofrecer kits como opción. Esto define la dirección de diseño, no autoriza implementación ni fija composición/precios.

| ID | Área / decisión | Estado | Qué está definido / qué falta | Criterio de cierre |
|---|---|---|---|---|
| D-19 | Modelo de abastecimiento | Dirección de producto confirmada; contrato técnico pendiente | Compra de ingredientes individuales como vía principal; conservar el flujo actual de harina; kits opcionales que acrediten los mismos SKU al inventario. Faltan SKU, unidades, tamaños, precios, catálogo versionado y endpoint genérico. | Compra individual y kit producen inventario equivalente; no hay doble cobro, fragmentación de SKU ni obligación de comprar kits. Pruebas locales de atomicidad, idempotencia y rollback. |
| D-20 | Dotación inicial | Mantener estado actual como línea base; alternativas sin aprobar | Mantener 120 monedas y 12 kg de harina como grants separados. No añadir cesta gratuita por ahora. Comparar cualquier alternativa de cesta, kit inicial o apoyo gradual solo en simulaciones. | Escenarios por perfiles muestran saldo, inventario, sobrantes y acceso por especialización; aprobación explícita antes de cambiar grants. |
| D-21 | Elegibilidad y asignación de pedidos | Diseño en preparación; no aprobado ni implementado | Separar receta desbloqueada, abastecible y producible con stock actual. Solo asignar recetas aprobadas con SKU/unidades, compra y producción funcionales. Mantener reglas históricas de seis pedidos, reloj global 4h y una reposición materializada por consulta. | Simulación de stock cero/parcial/suficiente, desbloqueos, falta de SKU, compra, kits y concurrencia; política transparente, versionada y aprobada antes de código. |

La preferencia de abastecimiento no cambia el estado técnico: la compra genérica de ingredientes y los kits todavía no están implementados. La compra de harina existente debe conservar su contrato histórico.


## 14. Compra individual y kits opcionales — simulación por especialización

Se creó `SIMULACION_COMPRA_INDIVIDUAL_VS_KITS_POR_ESPECIALIZACION_V0_1.md` (commit `861744cd03316e3c56cab5bfaa46391d4ba89964`). La comparación cubre Pan de la casa, Galletas caseras y Vasitos de crema, sin activar recetas ni fijar precios.

| ID | Área / decisión | Estado | Qué está definido / qué falta | Criterio de cierre |
|---|---|---|---|---|
| D-22 | Kit completo frente a kit de reposición | Propuesta comparativa; no aprobada | Se comparan kit exacto por lote y kit que acredita solo el déficit de inventario. El segundo reduce duplicación y respeta sobrantes, pero exige cálculo y compra transaccional bajo concurrencia. | Pruebas demuestran que el inventario final coincide con los ingredientes faltantes, sin duplicación, doble débito ni carrera con producción/compra. |
| D-23 | Precio relativo de kits | Bloqueado por datos | No hay precios aprobados para los nuevos SKU. No se puede afirmar si un kit cabe en 120 monedas ni si conviene frente a paquetes individuales. | Catálogo/SKU, unidades, tamaños y precios individuales aprobados; precio de kit transparente y comparado contra equivalente individual. |
| D-24 | Comparación de presupuesto idéntico | Preparación parcial | Se conserva como referencia la billetera actual de 120 monedas y los 12 kg de harina, pero sin precios no es posible calcular gasto, saldo ni lotes comprables. | Simulación reproducible con el mismo presupuesto, mismos grants y mismos patrones de actividad para compra individual, kit completo y kit de reposición. |

Conclusiones limitadas:
- La compra individual sigue siendo el sistema base y siempre disponible.
- Los kits son opcionales y deben acreditar los mismos SKU/unidades que una compra equivalente.
- El kit de reposición es una alternativa de diseño para inventario parcial; no está aprobado ni implementado.
- El kit no desbloquea recetas, no mejora prioridad de pedidos ni aumenta recompensas.
- No se asignaron precios, no se calculó rentabilidad y no se modificó código o economía activa.


## 15. Preparación de costeo de paquetes y kits

Se creó `MATRIZ_PREPARACION_COSTEO_PAQUETES_Y_BLOQUEOS_V0_1.md` (commit `08a5c542241f505bc1df8011a85a337672681a06`). La matriz separa los datos confirmados de los candidatos que solo pueden modelarse con hipótesis.

| ID | Área / decisión | Estado | Qué falta / criterio de cierre |
|---|---|---|---|
| D-25 | Preparación de precios y paquetes | Auditoría documental; no aprobada | Confirmar SKU, unidad, presentación y precio interno de cada paquete. Solo harina conserva contrato de compra operativo confirmado. |
| D-26 | Insumos bloqueados por unidad o identidad | Bloqueado | Resolver ml para leche/agua/vainilla; política de agua; ruta de galleta triturada; identidad de esencia de vasitos; azúcar pulverizada; tratamiento de aceite y presentación vaso+tapa. No costear como compras operativas antes de cerrar estos puntos. |
| D-27 | Regla de precio individual y kit | Bloqueado por catálogo | Definir fórmula/redondeo por paquete y precio equivalente de kit. Cualquier descuento se debe tratar como escenario explícito y separado. |

Criterio: no ejecutar la comparación económica con presupuesto idéntico hasta que los SKU incluidos tengan identidad, unidad, presentación y precio definidos. Mantener 120 monedas y 12 kg de harina como línea base, sin añadir grants.


## 16. Priorización de dependencias y puertas de aprobación

Se creó `HOJA_RUTA_PRIORIZADA_CIERRE_DISENO_ANTES_IMPLEMENTACION_V0_1.md`. Ordena el trabajo en nueve bloques, desde preservar el contrato actual hasta una eventual implementación aislada.

| ID | Área / decisión | Estado | Qué está definido / qué falta | Criterio de cierre |
|---|---|---|---|---|
| D-28 | Orden de cierre del diseño | Ruta documental definida; ejecución pendiente | P0 preservar referencia; P1 fichas; P2 SKU/unidades; P3 paquetes/kits; P4 costeo; P5 pedidos; P6 balance; P7 contrato técnico; P8 implementación aislada. | Cada bloque debe cumplir sus entregables y dependencias antes de abrir el siguiente; no saltar a implementación por tener documentos preliminares. |
| D-29 | Puertas de aprobación | Regla de gobierno definida | Las preferencias generales no aprueban fichas, unidades, precios, composición de kits, grants, pedidos ni recompensas. Las acciones técnicas sensibles mantienen autorización separada. | Registrar aprobación explícita de cada decisión de producto y autorización concreta para cualquier cambio de código, servicio remoto, merge o despliegue. |

La ruta mantiene como dirección confirmada compra individual + harina existente + kits opcionales. Los 120 monedas y 12 kg de harina siguen como línea base separada. Los precios y recompensas permanecen bloqueados hasta cerrar fichas, SKU, unidades y paquetes.

No se modificó código, UI, rama preview, partida, base de datos ni economía activa; no se consultó Supabase remoto ni se ejecutaron pruebas o migraciones. No hubo merge ni despliegue.


## 17. Revisión cruzada de contradicciones entre fichas, SKU y pedidos

Se creó `REVISION_CRUZADA_CONTRADICCIONES_FICHAS_SKU_PEDIDOS_V0_1.md` (commit `394ed79c7ebc4f292b9f970215092d9431b1c73b`). Se registran doce hallazgos X-01 a X-12.

| ID | Área / decisión | Estado | Criterio de cierre |
|---|---|---|---|
| D-30 | Reconciliación cruzada de catálogo | X-01 a X-04 corregidos y verificados; X-05 pendiente | Se retiró el kit de masa duplicable; se corrigió el mapa de harina y azúcar; se normalizaron Torta sencilla y Vasitos de crema. Falta elegir un único código candidato nuevo para Pan de la casa, sin tocar BREAD_HOUSE histórico. |
| D-31 | Unidad de salida y trazabilidad de mantecada | Bloqueado por datos/decisión | Mantener mantecada visible como décimo producto, sin inventar variante leche/agua ni exactitud de esencia; aprobar unidad de salida de brazo y torta antes de pedidos. |
| D-32 | Consumibles, empaque y elegibilidad | Bloqueado por contrato | Resolver aceite de churros sin doble conteo, identidad de esencia de vasitos, modelo de vaso+tapa y cursor de rotación sobre recetas elegibles/versionadas. |

La revisión también identifica riesgo de formato numérico ambiguo y necesidad de una única matriz receta → SKU → unidad → paquete → consumo → salida. No se han corregido aún las fichas maestras ni se han aprobado recetas, unidades, precios, recompensas o pedidos.

No se modificó código, UI, rama preview, partida, base de datos ni economía activa. No se consultó Supabase remoto, no se ejecutaron pruebas ni migraciones, no hubo merge ni despliegue.


### Seguimiento de correcciones documentales — 23 de diciembre de 2026

La revisión cruzada registra que X-01 a X-04 fueron corregidos en el catálogo maestro y la matriz SKU. X-05 a X-12 permanecen abiertos/bloqueados. Los cambios se limitaron a retirar una referencia de kit duplicable, corregir dos mapas de ingredientes y normalizar dos nombres visibles; no se alteraron cantidades ni recetas.


## 18. Kits completos de ingredientes para los diez productos

Se creó `MATRIZ_MAESTRA_TRAZABILIDAD_RECETA_SKU_UNIDAD_PAQUETE_SALIDA_V0_1.md` (commit `363fab05cf11ceb2fca0a822a40a9b18f32e34e2`). Se registra la decisión de diseño de contemplar un kit completo por cada uno de los diez productos, con cantidades equivalentes a un lote de la receta.

| ID | Área / decisión | Estado | Qué queda definido / qué falta | Criterio de cierre |
|---|---|---|---|---|
| D-33 | Kit completo por receta para los diez productos | Preferencia de diseño registrada; composición transaccional y precios pendientes | Cada kit agrupa todos los ingredientes de la ficha y acredita sus SKU/unidades individuales. Incluye la harina que la receta realmente use. No se agrega harina a Vasitos de crema; Pan de queso usa almidón de yuca; Pan calentano usa harina de maíz precocida y harina de trigo. La compra individual permanece como alternativa. | Aprobar fichas, identidades SKU, unidades (incluido ml), cantidades exactas y componentes bloqueados; definir precios/versiones y validar compra atómica e idempotente antes de implementar. |

La mantecada queda contemplada como kit, pero no puede cerrarse transaccionalmente hasta resolver «leche/agua» y la esencia aproximada. Churros conserva pendiente el aceite imputado; Vasitos de crema mantiene pendientes la identidad de esencia, la galleta triturada y el empaque. No se fijaron precios, descuentos ni tamaños comerciales. Los kits no están implementados.

No se modificó código, rama preview, UI, partida, economía activa, backend ni Supabase remoto. No se ejecutaron pruebas ni migraciones; no hubo merge ni despliegue.


## 19. Simplificación a harina + kits y retirada de la fórmula real de mantecada — 23 de diciembre de 2026

Se creó `MODELO_SIMPLIFICADO_HARINA_Y_KITS_DIEZ_PRODUCTOS_V0_2.md` (commit `07f201552b60066ef0b81c1d4ec0020006edf6ac`). Se sustituyeron los contenidos vigentes de los avisos del catálogo y la matriz V0.1 para dirigir al nuevo modelo.

| ID | Área / decisión | Estado | Qué queda definido / criterio |
|---|---|---|---|
| D-34 | Abastecimiento simplificado y Mantecada ficticia | Dirección de diseño explícita; pendiente de implementación y balance | Solo se compran harina y kits. Cada lote consume un kit y una cantidad de harina. Los complementos del kit son temáticos, no SKU ni inventario. Las diez recetas de juego son ficticias; la fórmula real y el rendimiento real de Mantecada quedan fuera del juego. |

Se definieron diez kits temáticos y cantidades iniciales de harina. Mantecada se reemplaza en el juego por una versión ficticia de 1.000 g de harina + `KIT_MANTECADA_V2`, 24 porciones y 10 minutos. Estos son parámetros de juego inventados, no una receta real. Harina es un recurso abstracto universal para simplificar, incluso en productos que no llevarían harina en una fórmula culinaria real.

Los documentos V0.1 con ingredientes desglosados, costeo de insumos individuales y fórmula real de Mantecada pasan a ser históricos/de referencia; no se usarán como especificación vigente para el juego. No se borran archivos de recetas reales de la panadería.

No se modificó código, UI, rama preview, partida, backend, base de datos ni economía activa. No se consultó Supabase remoto, no se ejecutaron pruebas ni migraciones, no hubo merge ni despliegue; no se tocó PAN ni PR #59.


## 20. Simulación económica harina + kits — 23 de diciembre de 2026

Se creó `SIMULACION_BALANCE_HARINA_KITS_V0_1.md` (commit `5eecf6a27c0e13ceb0daf0ff7eeb3e00a4d5e3ff`). La simulación usa exclusivamente harina y un kit por lote, sin reutilizar los costos anteriores de ingredientes ni la fórmula real de Mantecada.

| ID | Área / decisión | Estado | Qué queda definido / criterio |
|---|---|---|---|
| D-35 | Balance preliminar harina + kits | Escenario hipotético documentado; no aprobado ni implementado | Se comparan recuperación exacta de costos, excedente por minuto y fondo limitado de recompensas. Los precios de kits y el excedente de prueba son valores inventados para sensibilidad; 5 monedas/kg de harina se usa solo como referencia del precio histórico, no como aprobación para el nuevo catálogo. No fijar precios, recompensas, presupuesto ni límites sin nueva decisión. |

Conclusión de la simulación: la recuperación exacta de costos evita excedente monetario, pero no remunera el tiempo; pagar un excedente por lote crea emisión neta y requiere control explícito; un fondo limitado es el candidato más prudente para estudiar recompensas adicionales, pero no se puede parametrizar sin presupuesto real y métricas. No hay aprobación de precios ni recompensas.

No se modificó código, UI, rama preview, partida, backend, base de datos ni economía activa. No se consultó Supabase remoto, no se ejecutaron pruebas ni migraciones, no hubo merge ni despliegue; no se tocó PAN ni PR #59.


## 21. Riesgos y métricas del balance harina + kits — 23 de diciembre de 2026

Se creó `REVISION_RIESGOS_Y_METRICAS_BALANCE_HARINA_KITS_V0_1.md` (commit `4c56ad485f97ddfec38667487dbe1e9083095bbf`).

| ID | Área / decisión | Estado | Qué queda definido / criterio |
|---|---|---|---|
| D-36 | Riesgos y medición económica harina + kits | Propuesta documental; pendiente de instrumentación, línea base y aprobación | Separar costo imputado, gasto real de billetera y flujo agregado del sistema. Medir emisiones, sumideros, grants, transferencias P2P, inventario, accesibilidad, recompensa por tiempo, concentración y fallos de integridad. No fijar precios ni recompensas hasta contar con datos fiables y escenarios por perfiles. |

Se aclaró que los grants y sobrantes pueden cubrir lotes sin gasto de billetera en ese momento; el costo imputado no equivale al débito real. Las compras a la tienda son sumideros internos, no ingresos externos del negocio. El marketplace es una transferencia P2P, no un sumidero neto. Los parámetros históricos de `BREAD_HOUSE` no se trasladan al nuevo catálogo.

No se instrumentaron métricas ni se modificó código, UI, rama preview, partida, backend, base de datos o economía activa. No se consultó Supabase remoto, no se ejecutaron pruebas ni migraciones, no hubo merge ni despliegue; no se tocó PAN ni PR #59.


## 22. Línea base observacional de la economía harina + kits — 23 de diciembre de 2026

Se creó `PLAN_LINEA_BASE_ECONOMIA_HARINA_KITS_V0_1.md` en la rama documental.

| ID | Área / decisión | Estado | Qué queda definido / criterio |
|---|---|---|---|
| D-37 | Línea base observacional harina + kits | Plan documental completado; validación local y consultas reales bloqueadas por separado | Se mapean ledger, billetera, inventario, producción, pedidos, XP, sesiones y marketplace a las métricas propuestas. La economía histórica permite medir buena parte de los movimientos transaccionales; los kits y las diez recetas nuevas aún no existen en el código de referencia. Aperturas sin acción, tiempo real en primer plano y errores analíticos persistentes no están cubiertos. Antes de aprobar balance se requiere conciliación con datos sintéticos y, para datos reales, autorización expresa de consulta agregada de solo lectura. |

El plan distingue costo imputado de gasto real, inventario gratuito de compras, movimientos P2P de sumideros y datos transaccionales de telemetría. No se propone contar las consultas automáticas del estado como actividad significativa. No se usarán IP ni identificadores directos en reportes.

No se consultó Supabase remoto, no se ejecutaron SQL, pruebas ni migraciones. No se modificó código, UI, partida, backend, rama preview, economía activa, PAN ni PR #59; no hubo merge ni despliegue.


## 23. Fixtures sintéticos de conciliación económica — 23 de diciembre de 2026

Se creó `FIXTURES_SINTETICOS_CONCILIACION_ECONOMIA_V0_1.md` en la rama documental.

| ID | Área / decisión | Estado | Qué queda definido / criterio |
|---|---|---|---|
| D-38 | Casos sintéticos de conciliación harina + kits | Especificación documental completada; ejecución local pendiente | Se definen seis fixtures para grants e inventario gratuito, compra/consumo de harina y kit, recompensa ilustrativa, marketplace P2P, reserva/devolución, idempotencia y separación de XP. Los importes del nuevo modelo son datos ficticios de prueba, no precios ni recompensas aprobados. No se declara que el código pase los casos: aún no se ejecutaron. |
| D-39 | Pruebas locales de conciliación económica | Propuesta documental completada; ejecución no autorizada/pendiente | Se compararon F-01 a F-06 con handlers, RPC, restricciones y migraciones del commit de referencia. F-01, F-03, F-04, F-05 y F-06 pueden adaptarse a datos sintéticos sobre el contrato histórico; F-02 completo queda bloqueado porque no existe compra/consumo de kits en el backend actual. Las pruebas de handlers mockean RPC y no validan SQL. | Autorizar por separado una ejecución solo en PostgreSQL/Supabase local desechable, después de comprobar que no existe conexión remota. No reutilizar BREAD_HOUSE para representar kits ni modificar producción histórica. |
| D-40 | Puerta operativa para ejecutar pruebas económicas locales | Runbook documental preparado; entorno no verificado | Se documentaron comandos de comprobación de Node/npm/Supabase CLI/Docker, revisión exacta del commit, puertos locales y puertas de seguridad. El conector GitHub no permite inspeccionar el equipo local ni ejecutar el clon; no se afirma que las herramientas estén instaladas. | Disponer de un entorno local accesible, confirmar que la base es desechable y demostrar que no existe redirección a un proyecto remoto antes de iniciar servicios o aplicar migraciones. |

Los criterios exigen conciliar saldos y cantidades por separado, cancelar los movimientos P2P en el agregado, no contar reservas como gasto monetario, evitar doble conteo y excluir XP del ledger de monedas.

No se modificó código, UI, partida, backend, base de datos ni economía activa. No se consultó Supabase remoto, no se ejecutaron SQL, pruebas ni migraciones. No hubo merge ni despliegue; no se tocó la rama preview, PAN ni PR #59.


## D-41 — límites por jugador y protección operativa global

**Estado:** controles por jugador confirmados en lectura estática; protección global/circuit breaker pendiente.

- Las funciones revisadas limitan sesión Telegram (5/10 min), estado (60/min), producción (20/min), entrega (20/min), compra de harina (10/min) y acciones del marketplace (listar 30/min, publicar 10/min, cancelar 20/min, comprar 20/min).
- Los contadores son atómicos y usan un hash de alcance lógico por jugador/acción; no se identificó uso de IP como identidad de jugador.
- Existe tope de cinco sesiones activas por jugador.
- No se confirmó un límite agregado global, presupuesto de capacidad/coste ni circuit breaker. La función de limpieza existe, pero no se verificó su programación.
- No hay métricas reales ni prueba de carga que validen los umbrales. No proponer cifras globales hasta medir.

**Criterio de cierre:** diseñar métricas y límites globales por capacidad/coste, alertas y degradación segura; probarlos en entorno aislado. No usar IP para bloquear jugadores ni familias que compartan conexión. Cualquier instrumentación o cambio de producción requiere autorización separada.


## D-42 — preparación real de la Mini App de Telegram

**Estado:** base de Mini App existente; nueva economía y preparación de lanzamiento pendientes.

- El repositorio de referencia ya contiene cliente Telegram y backend histórico; el preview web anterior fue confirmado READY, pero eso no certifica bot publicado ni la nueva economía.
- Diez productos ficticios, kits, compra/consumo conjunto, producción y pedidos nuevos siguen en diseño documental, no activos en backend.
- Precios, grants y recompensas siguen sin aprobación; faltan pruebas locales transaccionales y protección global/circuit breaker.
- Configuración final del bot, URL Web App, dominio y recorrido end-to-end dentro de Telegram no están verificados.

**Criterio de cierre:** diseño/balance aprobado; implementación aislada; pruebas locales y regresión satisfactorias; protecciones verificadas; preview READY; configuración del bot y beta privada probadas desde Telegram móvil. No lanzar al público antes de superar estas puertas.


## D-43 — identidad Bakery Dulce Linaje M&R y metadatos del token

**Estado:** nombre solicitado por el usuario; cambio en producto/código aún no implementado. El símbolo visual previsto del token continúa siendo el pan.

- El nombre visible objetivo pasa a ser **Bakery Dulce Linaje M&R**.
- Antes de cambiarlo se debe inventariar cada superficie visible (Mini App, título, textos, metadatos, bot y documentación) y conservar identificadores técnicos internos cuando sea necesario para compatibilidad.
- La descripción del token se revisará primero de forma documental. La plataforma, el contrato y la mutabilidad de metadatos todavía no están confirmados; no asumir que la descripción o el símbolo/ticker se puedan editar.
- No conectar wallets, firmar transacciones ni modificar token/servicios externos sin explicación y autorización específica.

**Criterio de cierre:** inventario de superficies, propuesta de descripción aprobada y capacidad de edición confirmada por documentación oficial de la plataforma.

## D-44 — beta privada familiar

**Estado:** objetivo y duración inicial recomendada definidos; aplicación y control de acceso todavía no verificados.

- La intención es probar con algunos familiares, no abrir al público.
- Propuesta inicial: 3–5 familiares voluntarios y al menos 30 días contados desde el primer recorrido completo dentro de Telegram. Revisar al día 30; extender 15–30 días si la muestra es escasa, hay cambios relevantes o faltan ciclos de uso.
- La muestra sirve para encontrar fricciones y errores, no para afirmar validez estadística, equilibrio general ni sostenibilidad económica.
- Antes de invitar: versión aislada READY, acceso limitado a invitados, pruebas end-to-end, aviso claro de beta, canal de incidencias y opción de retirar acceso.

**Criterio de cierre:** recorrido real desde cuentas invitadas, rechazo comprobado de cuenta no invitada, métricas agregadas mínimas y revisión final de feedback. No configurar el bot ni publicar/deplegar cambios sin autorización concreta.


| D-45 | Acceso privado y feedback familiar | Definido documentalmente, no implementado | Protocolo V0.1 propone allowlist validada en servidor, denegación por defecto, revocación de sesiones, datos mínimos y revisión semanal durante al menos 30 días. | Verificar mecanismo real en backend, implementar solo en rama aislada tras plan aprobado y probar cuentas autorizadas/no autorizadas; definir retención y aviso de privacidad. | Pruebas positivas/negativas, revocación y separación de datos verificadas antes de invitar familiares. | Asistente prepara revisión técnica; usuario decide participantes y autoriza acciones sensibles. |

| D-46 | Autenticación Telegram y allowlist familiar | Autenticación existente; acceso privado no verificado | initData se valida por HMAC y antigüedad; sesión opaca con hash, expiración 24h y revocación. El handler de sesión hace upsert del jugador y revisa status, pero no muestra comprobación explícita de lista de invitados. | Verificar default/triggers de players.status y todas las rutas; implementar autorización server-side y probar invitado/no invitado/revocación en entorno aislado. | Pruebas negativas demuestran que no invitado no obtiene sesión ni recursos y que revocación bloquea sesiones existentes. | Asistente prepara revisión y propuesta; acciones de código/DB/servicios requieren autorización concreta. |


| D-47 | Creación de jugadores y autorización de beta privada | Riesgo de acceso no invitado confirmado en código; no verificado en servicio desplegado | La migración inicial establece `players.status DEFAULT 'active'`. El handler hace upsert antes de revisar estado, y no muestra comprobación de invitación antes de inicializar wallet/inventario/pedidos y crear sesión. Las seis rutas de juego revisadas usan `resolvePlayerSession`. | Diseñar e implementar, solo tras autorización concreta, una allowlist server-side consultada antes del upsert; denegar por defecto; revocar también sesiones existentes; probar casos positivos, negativos y concurrencia en entorno aislado. | No invitado no crea jugador/recursos/sesión; revocación bloquea sesiones existentes; las seis rutas protegidas rechazan sesiones revocadas. | Auditoría documental realizada. Código, DB, pruebas, servicios y despliegue requieren autorización concreta. |


| D-48 | Revocación completa y autorización en cada sesión | Requisito técnico confirmado en auditoría estática | El resolver común valida token, expiración, revocación y estado active, pero no allowlist. Logout revoca solo el token presentado; la retención de filas no equivale a revocación. | Consultar invitación activa antes de crear jugador/recursos y en cada resolución de sesión; al revocar, invalidar todas las sesiones del jugador; probar revocación con sesiones concurrentes. | Una invitación revocada impide nuevos logins y hace fallar inmediatamente todas las sesiones previas en cada ruta. | Propuesta documental; implementación y pruebas requieren autorización concreta. |


## D-49 — Marketplace P2P fuera del alcance de la beta familiar

**Estado:** aplazamiento recomendado y documentado; no se ha deshabilitado ni eliminado código.

- La revisión estática confirma que el marketplace cruza UI Telegram, navegación, API cliente, Edge Function, tres tablas, tres RPC, ledger, inventario, billeteras, migraciones y pruebas.
- La compra P2P mueve simultáneamente saldo comprador/vendedor, publicación, inventario y ledger. La RPC de compra todavía necesita resolver el bloqueo transaccional del vendedor y coordinarlo con allowlist/revocación sin deadlocks.
- El marketplace no es necesario para validar el ciclo principal de la panadería. La compra de recursos al sistema, producción, pedidos, entregas y recompensas del sistema no se consideran marketplace y deben conservarse.
- Se recomienda excluir de beta listar, publicar, reservar, comprar y cancelar publicaciones entre jugadores, además de transferencias P2P.
- La retirada técnica requiere revisión por capas de cliente, API/Edge y exposición SQL. No borrar migraciones históricas ni tablas sin conocer el estado de cada entorno; preservar billetera, ledger, inventario, producción y pedidos.
- Documento: `DECISION_APLAZAR_MARKETPLACE_P2P_BETA_FAMILIAR_V0_1.md`.

**Criterio de cierre:** el flujo P2P no está accesible desde cliente ni servidor en la beta; las funciones centrales siguen operativas; las pruebas negativas confirman denegación. La reactivación será una fase futura independiente, después de pruebas de locks, concurrencia, idempotencia, rollback y conciliación.

No se modificó código, UI, API, Edge Functions, SQL, migraciones, pruebas, Supabase remoto, rama preview ni deployment. No se ejecutaron pruebas ni migraciones.


## D-50 — Contrato operativo de administración de invitaciones

**Estado:** contrato documental preparado; proveedor, operador, MFA y recuperación siguen sin decidirse.

- Se definieron permisos mínimos separados para consultar cupo, crear, activar y revocar invitaciones.
- El actor se deriva de identidad administrativa verificada en servidor; no se acepta un actor_id enviado por el cliente ni se reutiliza sesión de jugador.
- Se especificaron MFA/autenticación reciente, autorización vigente por operación, idempotencia persistente, protección CSRF/replay, rate limit, auditoría append-only y denegación por defecto.
- La revocación debe invalidar todas las sesiones y cambiar estado/liberar plaza dentro de una sola transacción. Si falla auditoría o invalidación, rollback completo.
- Se definieron pruebas negativas, de reintento, cupo concurrente, activación/revocación, bootstrap/revocación y fallo de auditoría.
- Documento: `CONTRATO_OPERATIVO_ADMINISTRACION_INVITACIONES_BETA_MAX10_V0_1.md`.

**Criterio de cierre:** proveedor y política de autenticación decididos; contrato físico y locks revisados; pruebas locales concurrentes y rollback satisfactorias. No se crearon cuentas, no se configuró MFA ni se implementó código.


## D-51 — Coherencia del esquema físico y contrato operativo de invitaciones

**Estado:** revisión documental completada; queda pendiente especificación física consolidada.

- Se compararon diseño físico, contrato consolidado de admisión, autenticación administrativa y contrato operativo.
- Se identificó una ambigüedad sobre re-invitación: una fila por identidad versus un nuevo ciclo lógico.
- Se armonizó documentalmente: una sola fila vigente por identidad, re-invitación como nuevo ciclo/generación sobre esa fila, historial append-only en eventos; nueva reserva `invited` requiere activación explícita.
- Siguen pendientes modelo de principal administrativo, frescura MFA, idempotencia con constraint, generación de ciclo, retención de auditoría, CSRF/replay y grafo final de locks.
- Documento: `REVISION_COHERENCIA_DISENO_FISICO_Y_ADMIN_INVITACIONES_BETA_MAX10_V0_1.md`.

**Criterio de cierre:** especificación física única y coherente, seguida de revisión completa de locks y pruebas locales concurrentes/rollback. No se implementó código ni SQL.


## D-52 — Especificación física consolidada de invitaciones y administración

**Estado:** diseño V0.2 documentado; no implementado ni probado.

- Se consolida el esquema propuesto de cupo, invitaciones, principales administrativos y eventos append-only.
- Se fija una fila vigente por identidad Telegram y generación lógica por re-invitación.
- Se recomienda Supabase Auth separado con MFA y RPC administrativa bajo JWT de usuario autenticado, derivando actor de `auth.uid()`; no se acepta actor_id enviado por cliente ni se usa service_role como identidad administrativa.
- Se especifican permisos, idempotencia persistente, RLS/GRANT, auditoría y rollback.
- Se ajusta el orden de locks al alcance de beta sin marketplace P2P.
- Se detallan 18 pruebas P0 requeridas en PostgreSQL local desechable.
- Documento: `ESPECIFICACION_FISICA_INVITACIONES_Y_ADMIN_BETA_MAX10_V0_2.md`.

**Pendiente:** operador/provisión administrativa, MFA y frescura verificables, retención de auditoría, restricciones definitivas, revisión del grafo real y ejecución local de pruebas. No se ejecutó SQL ni se tocó Supabase remoto.


## D-53 — Auditoría estática del ciclo principal sin marketplace

**Estado:** auditoría documental completada; los bloqueos P0 siguen abiertos.

- Se revisaron bootstrap Telegram, refresh de estado/pedidos, compra de harina, producción, fulfillment, perfil, wallet, inventario, ledger y sesiones.
- Bootstrap actual hace upsert y varias RPC independientes sin allowlist ni transacción única.
- `initialize_player_wallet` y `initialize_player_inventory` no comparten lock de jugador y deben quedar subordinadas al bootstrap.
- `refresh_bakery_state` bloquea jugador antes de la futura invitación; la autorización debe preceder ese lock, incluso cuando se invoca desde `enqueue_production` o GET.
- `update-player-profile` actualiza por REST fuera de la transacción de autorización.
- `get-bakery-state` produce efectos laterales; cada refresh debe revalidar invitación dentro de su transacción.
- `apply_coin_transaction` genérica tiene EXECUTE para `service_role` y no bloquea jugador; revisar callers y restringir/eliminar si no se necesita.
- El orden wallet/inventario varía entre RPC; la serialización depende del lock común de jugador. No imponer un orden universal sin revisar callers.
- Marketplace P2P queda fuera de la beta y del grafo P0.

Documento: `AUDITORIA_ESTATICA_LOCKS_CICLO_PRINCIPAL_SIN_MARKETPLACE_BETA_MAX10_V0_1.md`.

**Criterio de cierre:** bootstrap único, invitación antes de jugador, perfil y refresh transaccionales, helpers subordinados, permisos mínimos y pruebas concurrentes/rollback locales. No se ejecutaron pruebas ni SQL.

## D-54 — Revisión final de coherencia de invitaciones y locks
**Estado:** coherencia documental revisada y especificación corregida; bloqueos P0 siguen abiertos.

- Se contrastaron la especificación física V0.2, el contrato operativo, el contrato consolidado, la revisión de coherencia y la auditoría estática del ciclo principal.
- Se corrigió una contradicción: las RPC no siguen un orden universal inventario → wallet. Compra de harina usa wallet antes de inventario; producción y fulfillment usan secuencias distintas.
- Se reafirma que el lock de jugador es el serializador común solo si todos los callers/helpers lo adquieren y validan invitación; `apply_coin_transaction` y otros helpers privilegiados deben revisarse por callers, owner y EXECUTE efectivo.
- Se consolidan como P0 el bootstrap atómico, autorización antes de toda mutación, refresh transaccional, perfil protegido, inicializadores internos y pruebas concurrentes/rollback.
- Documento: `REVISION_COHERENCIA_FINAL_ESPECIFICACION_Y_LOCKS_BETA_MAX10_V0_1.md`.

**Pendiente:** revisión de callers/grants/owners, validación de MFA y RLS efectivos, pruebas en PostgreSQL local desechable y recorrido real en Telegram. No se implementó código ni SQL, no se consultó Supabase remoto y la beta permanece cerrada.

## D-55 — Auditoría estática de helpers privilegiados y grants
**Estado:** hallazgos de funciones privilegiadas documentados; callers exhaustivos y privilegios efectivos aún pendientes.

- `initialize_player_wallet` y `initialize_player_inventory` tienen EXECUTE para `service_role` y no bloquean la fila del jugador; ambas se invocan por separado desde el bootstrap actual.
- `initialize_player_orders` sí bloquea jugador, pero también se invoca como RPC separada; no hace atómico el bootstrap.
- `apply_coin_transaction` es un wrapper SECURITY DEFINER con EXECUTE para `service_role`, bloquea wallet mediante helper interno pero no bloquea jugador ni valida invitación. No se afirma que carezca de callers; se exige inventariarlos antes de cambiar permisos.
- `create_player_session` toma advisory lock antes de bloquear jugador; la futura puerta de invitación debe preceder ese orden.
- El resolver de sesión no consulta invitación; perfil usa UPDATE REST; logout revoca solo token actual.
- Documento: `AUDITORIA_ESTATICA_HELPERS_PRIVILEGIADOS_Y_GRANTS_BETA_MAX10_V0_1.md`.

**Criterio de cierre:** callers y dependencias inventariados, permisos efectivos/owners verificados en PostgreSQL local aislado, helpers internos subordinados al bootstrap/lock común y pruebas concurrentes/rollback aprobadas. No se ejecutó SQL ni se consultó Supabase remoto; beta cerrada.

## D-56 — Matriz ejecutable de pruebas P0 para beta máximo 10
**Estado:** matriz documental preparada; 32 casos NOT RUN.

- Se especifican escenarios de cupo concurrente, duplicados, re-invitación, bootstrap, revocación, carrera con operaciones de juego, auditoría/rollback, MFA, idempotencia, grants, helpers, logout, límite de sesiones, deadlocks, refresh y triggers.
- Se separan explícitamente PASS, FAIL, BLOCKED y NOT RUN; la documentación no equivale a pruebas aprobadas.
- La ejecución requiere autorización específica, PostgreSQL local desechable y verificación de ausencia de conexión remota.
- Documento: `MATRIZ_PRUEBAS_P0_ADMISION_BOOTSTRAP_REVOCACION_BETA_MAX10_V0_1.md`.

**Criterio de cierre:** todos los casos aplicables PASS en entorno aislado, regresión del ciclo principal y recorrido real en Telegram móvil. No se ejecutaron pruebas ni se modificó código/DB; beta cerrada.

## D-57 — Inventario de callers de helpers privilegiados
**Estado:** callers versionados conocidos documentados; no se confirma despliegue ni privilegios efectivos.

- `initialize_player_wallet`, `initialize_player_inventory`, `initialize_player_orders` y `create_player_session` son invocados por `player-session` como RPC separadas.
- Refresh de estado/pedidos se invoca desde `get-bakery-state`; producción invoca refresh de estado internamente.
- Compra de harina y fulfillment tienen sus Edge Functions dedicadas.
- No se encontró caller versionado del wrapper `apply_coin_transaction`; su EXECUTE declarado es para `service_role`, no para clientes. El riesgo es superficie backend privilegiada si otro proceso lo invoca.
- El helper interno de ledger tiene callers SQL transitivos en wallet inicial, producción, compra de harina y fulfillment.
- No se encontró caller versionado de `consume_ton_proof_challenge`.
- Documento: `ADDENDUM_INVENTARIO_CALLERS_HELPERS_PRIVILEGIADOS_BETA_MAX10_V0_1.md`.

**Pendiente:** descartar consumidores externos/desplegados, revisar permisos efectivos en PostgreSQL local aislado, retirar el wrapper sin caller si la revisión final lo confirma y cerrar bootstrap/allowlist/revocación. No se ejecutó SQL ni se modificó código; beta cerrada.

## D-58 — Cobertura estática de tests existentes frente a P0
**Estado:** tests existentes revisados estáticamente; ejecución no realizada.

- El repositorio ya contiene pruebas SQL de economía, wallet/ledger, inventario inicial, compra de harina, producción, pedidos/fulfillment, sesiones/cap de cinco, RLS y search_path; también hay pruebas unitarias de Edge handlers.
- No se encontró cobertura P0 para cupo global 10 concurrente, allowlist/generaciones, bootstrap atómico, revocación total, carreras de revocación, MFA/admin, auditoría/idempotencia administrativa ni lock graph concurrente.
- Documento: `AUDITORIA_COBERTURA_TESTS_EXISTENTES_VS_P0_BETA_MAX10_V0_1.md`.

**Conclusión:** conservar tests económicos como regresión y añadir suite P0 de admisión antes de beta. La existencia de tests no significa que hayan pasado; no se ejecutó ninguno. Sin cambios de código/DB; beta cerrada.


## D-59 — Especificación de implementación P0 allowlist/bootstrap/revocación

**Estado:** especificación de diseño creada y verificada; no implementada ni probada.

- Se preparó `ESPECIFICACION_IMPLEMENTACION_P0_ALLOWLIST_BOOTSTRAP_REVOCACION_BETA_MAX10_V0_1.md`, con fronteras transaccionales, responsabilidades, permisos, locks, helpers, secuencia de implementación y mapeo de P0-01 a P0-32.
- Se documenta que el lock de jugador es el serializador común solo si todos los callers/helpers lo adquieren; no se impone un orden universal inventario→wallet.
- Bootstrap atómico, autorización por mutación, perfil transaccional, refresh, revocación total y pruebas siguen pendientes.
- Todos los 32 casos P0 siguen NOT RUN. Marketplace P2P y TON/PAN están fuera del alcance beta.

**Criterio de cierre:** revisión cruzada aprobada, decisiones abiertas de Auth/MFA resueltas, entorno local desechable verificado y autorización específica antes de implementar o ejecutar pruebas. No se tocó código/DB, Supabase remoto, preview, bot ni deployment; beta cerrada.


## 2026-12-24 — Revisión cruzada de especificación P0

Se creó `REVISION_CRUZADA_ESPECIFICACION_P0_BETA_MAX10_V0_1.md` (commit `180a7e33c38d6cb6bf558208fd1411d6f5033cf3`). La revisión comparó especificación de implementación, contrato consolidado V0.2, esquema físico V0.2, auditoría de locks, matriz P0, autenticación administrativa y revisión histórica de coherencia.

**Resultado:** no se encontró contradicción nueva frente al contrato consolidado y esquema físico V0.2. La vieja contradicción de activación automática durante primer login está resuelta por el contrato consolidado; prevalece activación administrativa explícita. Se precisan condiciones para locks, re-invitación, revocación de invitación sin jugador, bootstrap y MFA pendiente.

**Bloqueos abiertos:** prototipo PostgreSQL local desechable y revisión de grants/RLS efectivos; proveedor/claims MFA y frescura; procedimiento seguro de asociación Telegram-invitación; consumidores externos del wrapper `apply_coin_transaction`; pruebas concurrentes/rollback; carreras logout-revocación.

Sin cambios de código/SQL/UI/Edge, Supabase remoto, preview, bot o deployment. No se ejecutaron pruebas; P0-01..P0-32 siguen NOT RUN. No hay administradores ni invitaciones; beta cerrada.


## 2026-12-24 — Protocolo de preparación de validación local aislada

Se creó `PROTOCOLO_PREPARACION_VALIDACION_LOCAL_AISLADA_BETA_MAX10_V0_1.md` (commit `f82a1460c469084b21a8d7d3506674d3f8da33bc`). Define prerequisitos, aislamiento, fixtures sintéticos, grupos P0-01..P0-32, concurrencia, evidencia y puertas previas a Telegram móvil.

No se creó ni confirmó entorno local; no se ejecutaron comandos, SQL, migraciones o pruebas. Los 32 casos siguen NOT RUN. No se modificó código, Supabase remoto, preview, bot ni deployment; no hay administradores ni invitaciones y la beta sigue cerrada.


## 2026-12-24 — Auditoría estática de brechas P0 en código y puertas beta

Se creó `AUDITORIA_ESTADO_IMPLEMENTACION_P0_Y_PUERTAS_BETA_MAX10_V0_1.md` (commit `bf5c3d071715b41893bb0b70ab7c53b3d2b7d56c`). La inspección directa de la rama `fix/telegram-resource-feedback-visual-v2` confirmó: player-session hace upsert antes de validar allowlist y llama inicializadores/sesión en operaciones separadas; el resolver de sesión no consulta invitación/generación; el perfil usa UPDATE directo; no aparece función administrativa ni configuración Auth/MFA en el árbol inspeccionado; las Edge Functions del juego usan sesiones propias con `verify_jwt=false`; package.json no declara script test; no se verificó Telegram móvil.

Se conserva como positivo el initData validado en servidor, token opaco aleatorio almacenado como hash y rate limits existentes. No se ejecutaron tests ni workflows, ni se modificó código, SQL, Supabase remoto, preview, bot o deployment. P0-01..P0-32 siguen NOT RUN; beta cerrada.


## 2026-12-24 — Bloqueos refinados de administración Auth/MFA y recuperación

La revisión cruzada de matrices P0 y ADM añade los siguientes bloqueos operativos. No se consideran resueltos por la existencia de documentos o escenarios:

| Bloqueo | Dependencia | Condición para cerrar | Estado |
|---|---|---|---|
| ADM-B01 — Principal administrativo | Proveedor Auth separado y modelo de principal/roles | Identidad individual, consulta vigente por servidor y separación total de Telegram/jugador | ABIERTO |
| ADM-B02 — Assurance y frescura MFA | Verificación de claims AAL/AMR reales | AAL2, método permitido y timestamp dentro de ventana aprobada; prueba de token antiguo | ABIERTO |
| ADM-B03 — Revocación de sesión Auth | Compatibilidad de consulta session_id/estado vigente | Access token aún no expirado debe denegarse tras revocación; fallo de consulta cierra acceso | ABIERTO |
| ADM-B04 — Vinculación Telegram | Flujo de solicitud y prueba initData | ID derivado solo de initData validado; solicitud no crea jugador/recursos/sesión ni activa invitación | ABIERTO |
| ADM-B05 — Recuperación | Principal alterno o procedimiento fuera de banda | Recuperación auditada, independiente y sin bypass MFA ni autoasignación | ABIERTO |
| ADM-B06 — Entorno aislado | Protocolo local y ausencia demostrable de URL/credenciales remotas | Fixtures sintéticos, reloj controlable, base recreable y cero acceso remoto | ABIERTO |
| ADM-B07 — Privacidad de logs | Política de logging/redacción | Prueba demuestra ausencia de JWT, refresh token, TOTP, secreto e initData completo | ABIERTO |
| ADM-B08 — Cobertura consolidada | Dos matrices complementarias | Mantener 32 P0 y 25 ADM con IDs y evidencia individual; no inferir PASS por solapamiento | ABIERTO |

**Regla:** los escenarios P0-01..P0-32 y ADM-T01..ADM-T25 siguen NOT RUN. La documentación no demuestra implementación, compatibilidad de Auth ni aislamiento local.

No se modificó código, SQL, RLS, GRANT, Auth, Supabase remoto, preview, bot o deployment. No se crearon administradores ni invitaciones. La beta familiar permanece cerrada.


### ADM-B05 — detalle de recuperación administrativa — 24 de diciembre de 2026

Se documentó una propuesta de dos principales individuales, MFA y canales separados, recuperación fuera de banda, doble aprobación para restaurar privilegios y bloqueo fail-closed si ambos principales se pierden.

**Sigue ABIERTO.** Faltan seleccionar personas, proveedor, verificadores, canal, evidencia aceptable, espera, permisos y retención. La propuesta no autoriza crear identidades ni configurar Auth. ADM-T19..ADM-T21 continúan NOT RUN.


### ADM-B09 — granularidad de permisos y separación de funciones — 25 de diciembre de 2026

Se documentó el catálogo propuesto de capacidades y las reglas de doble aprobación en `MATRIZ_PROPUESTA_PERMISOS_ADMINISTRATIVOS_GRANULARES_BETA_MAX10_V0_1.md`.

**ABIERTO.** Falta decidir la distribución concreta de permisos, cuáles acciones de invitación requieren aprobación simple o doble, y cómo se materializa la autorización vigente en servidor. No existen roles/permisos administrativos implementados.

### ADM-B10 — integridad, acceso y retención de auditoría — 25 de diciembre de 2026

Se propuso auditoría append-only y transaccional, consulta separada de exportación, redacción de secretos y registro de acceso/exportación.

**ABIERTO.** Falta aprobar campos definitivos, retención, política de privacidad, eliminación, respaldos y mecanismo de exportación. No se implementó almacenamiento ni logging nuevo.


### ADM-B11 — alcance mínimo del plano administrativo — 25 de diciembre de 2026

La revisión cruzada confirmó que el MVP de invitaciones conserva cuatro capacidades: consultar cupo, crear, activar y revocar. Las capacidades avanzadas de principales, recuperación, cambio de permisos y exportación de auditoría deben permanecer fuera del flujo ordinario y sin habilitar por defecto.

**ABIERTO.** Falta aprobar la asignación concreta de las cuatro capacidades y confirmar la separación técnica del plano administrativo. No ampliar el MVP con roles múltiples, delegación o permisos temporales.


### ADM-B07 — ampliación de privacidad y ciclo de vida de registros — 25 de diciembre de 2026

Se creó `POLITICA_PROPUESTA_MINIMIZACION_RETENCION_ELIMINACION_AUDITORIA_BETA_MAX10_V0_1.md`.

**ABIERTO.** Se proponen clases separadas para auditoría transaccional, seguridad, telemetría, feedback, backups y evidencia de incidente; campos allowlisted y prohibición de secretos/payloads; retención mínima justificada por clase; purga controlada y ciclo separado de backups. Faltan aviso de privacidad, revisión jurídica, plazos concretos, arquitectura, responsables y pruebas de borrado/restauración. La beta de 30 días no fija la retención de logs.

### ADM-B10 — actualización de minimización, retención y eliminación — 25 de diciembre de 2026

La política detallada mantiene exportación deshabilitada en el MVP, separa lectura y exportación, define purga privilegiada y auditada y exige reaplicar purgas pendientes tras restaurar backups.

**ABIERTO.** No se aprobó plazo por clase, política de privacidad, aviso, eliminación, backups ni mecanismo técnico. No se implementó logging, almacenamiento, job o purga.


### ADM-B10 — matriz de campos por evento y semántica de rollback — 25 de diciembre de 2026

Se creó `MATRIZ_CAMPOS_EVENTOS_AUDITORIA_INVITACIONES_BETA_MAX10_V0_1.md`.

**ABIERTO.** Se precisó el sobre mínimo y el catálogo de eventos. La auditoría transaccional de éxito revierte con la mutación; un diagnóstico de fallos requiere canal separado, redactado y sin privilegios de mutación. Faltan aprobar event_type/reason_code, referencias internas, HMAC, arquitectura del canal de diagnóstico, retención y pruebas. No hay tablas ni logging implementados.


### ADM-B12 — coherencia de idempotencia, actor y generaciones — 26 de diciembre de 2026

Se creó `REVISION_COHERENCIA_IDEMPOTENCIA_GENERACIONES_AUDITORIA_BETA_MAX10_V0_1.md`.

**ABIERTO.** Se recomienda armonizar el ámbito a actor + tipo de operación + digest HMAC de clave; fingerprint canónico vinculado a objetivo y generación; clave nueva para cada operación nueva; actor Auth NOT NULL para mutaciones; y generación/estado esperado validados bajo lock. El esquema físico todavía presenta `request_key` en claro y actor nullable, por lo que no debe trasladarse literalmente a una migración. Faltan decisión de versión/rotación HMAC, compatibilidad del índice y prototipo de concurrencia. No se implementó ni probó.


### ADM-B12 — ampliación: transiciones, reintentos y unicidad de eventos — 26 de diciembre de 2026

Se creó `MATRIZ_TRANSICIONES_GENERACIONES_Y_REINTENTOS_INVITACIONES_BETA_MAX10_V0_1.md`.

**ABIERTO.** Se documentaron las transiciones por generación, reintentos después de estados posteriores y una restricción candidata `UNIQUE(invitation_id, generation, event_type)`. Faltan prototipo para misma clave concurrente contra distintos objetivos, orden de locks, respuesta de conflictos, compatibilidad de la constraint y pruebas de rollback/concurrencia. No se modifica el orden de locks ni se aprueba el esquema físico.


### ADM-B12 — ampliación: errores, respuestas y reintentos seguros — 26 de diciembre de 2026

Se creó `CONTRATO_RESPUESTAS_ERRORES_REINTENTOS_ADMIN_INVITACIONES_BETA_MAX10_V0_1.md`.

**ABIERTO.** Se propusieron códigos separados para replay idéntico, clave reutilizada con otra huella, conflicto de estado/generación, falta de cupo, rate limit y fallo transitorio. Ante timeout o 5xx ambiguo se conserva la misma clave; una clave nueva representa otra operación. Los errores deben omitir identidad, secretos, SQL y payloads. Faltan contrato API definitivo, reconciliación de claves conflictivas y pruebas. No se implementó.


### ADM-B12 — revisión cruzada final — 26 de diciembre de 2026

Se creó `REVISION_CRUZADA_FINAL_IDEMPOTENCIA_TRANSICIONES_ERRORES_BETA_MAX10_V0_1.md`.

**ABIERTO.** Se armonizó documentalmente el esquema físico con actor Auth NOT NULL, digest HMAC de clave y fingerprint separado. Los contratos de transición y errores son coherentes a nivel documental. Persisten bloqueos técnicos: misma clave concurrente contra distintos objetivos, orden de locks, replay tras cambios posteriores, unicidad por transición, rotación HMAC y timeout/commit ambiguo. No iniciar prototipo, migración o pruebas hasta autorización específica.


### ADM-B12 — diseño del prototipo aislado — 26 de diciembre de 2026

Se creó `DISENO_PROTOCOLO_PROTOTIPO_LOCAL_IDEMPOTENCIA_INVITACIONES_BETA_MAX10_V0_1.md`.

**ABIERTO.** Se preparó un plan que compara evento como registro idempotente y claim separado transaccional, con fixtures sintéticos, concurrencia, fallos inducidos y rollback. La hipótesis de claim separado se probará primero solo si se autoriza; no es decisión final. No se creó ni ejecutó entorno local. Se requiere autorización específica y aislamiento demostrable antes de cualquier ejecución.


### ADM-B12 — addendum de semántica PostgreSQL del claim y revocación — 26 de diciembre de 2026

Se creó `ADDENDUM_SEMANTICA_POSTGRESQL_CLAIM_IDEMPOTENTE_Y_REVOCACION_ADMIN_BETA_MAX10_V0_1.md`.

**ABIERTO.** Se documentó que, bajo READ COMMITTED, el conflicto de `INSERT ... ON CONFLICT DO NOTHING` debe resolverse con una sentencia posterior independiente para leer el claim confirmado; no se debe asumir que un CTE de una sola sentencia ve la fila concurrente. También se separaron los errores de serialización/deadlock, el commit ambiguo, la revocación del principal en DB y la revocación externa de Auth. La rotación HMAC no debe crear ámbitos de unicidad paralelos. Todo requiere prototipo; no se ejecutó ni probó.


### ADM-B13 — trazabilidad central de evidencias P0/ADM/intercalados — 26 de diciembre de 2026

Se creó `REGISTRO_EVIDENCIAS_PRUEBAS_P0_ADM_INTERCALADOS_BETA_MAX10_V0_1.md`, que organiza 69 escenarios con estado individual, evidencia por intento, SHA exacto, entorno, invariantes, limpieza y revisión independiente.

**ABIERTO.** El registro está preparado, pero no contiene resultados de ejecución. P0-01..P0-32, ADM-T01..ADM-T25 e I-01..I-12 siguen NOT RUN. La puerta global del laboratorio permanece BLOCKED por falta de runtime PostgreSQL desechable y aislamiento de red demostrable. No inferir PASS por solapamiento entre escenarios ni por CI/preview. No ejecutar hasta cumplir las puertas de seguridad y contar con autorización específica.


### LAB-B01 — habilitación y aceptación de laboratorio aislado — 26 de diciembre de 2026

Guía documental creada: `GUIA_HABILITACION_Y_ACEPTACION_LABORATORIO_AISLADO_BETA_MAX10_V0_1.md` (commit `fb06f505ae300029612eff0d2d80b0b63ce7982f`). Define diez puertas previas: artefacto exacto, entorno desechable, aislamiento de red, ausencia de endpoints remotos, PostgreSQL local, fixtures sintéticos, conexiones concurrentes, límites, destrucción y autorización específica.

**ABIERTO / BLOCKED.** El runtime actual no dispone de PostgreSQL/Docker/Podman ni permite demostrar aislamiento de red. No instalar, provisionar ni ejecutar desde este entorno. Las diez puertas deben acreditarse antes de ejecutar cualquier prueba. La guía no habilita Supabase remoto, CI, preview ni producción.


### LAB-B02 — reconciliación de fases y autorización — 26 de diciembre de 2026

Se creó `ADDENDUM_RECONCILIACION_FASES_AUTORIZACION_LABORATORIO_BETA_MAX10_V0_1.md` para precisar la secuencia entre preparación documental, obtención/congelación de artefactos, aislamiento, creación de PostgreSQL, ejecución y destrucción. La autorización debe ser específica a cada acción y grupo de pruebas; una autorización general o la aceptación del laboratorio no habilita fases posteriores.

**ABIERTO / BLOCKED.** No cambia el estado de L-01..L-09 (BLOCKED), L-10 (PENDIENTE), ni los 69 escenarios (NOT RUN). No se provisionó ni ejecutó el laboratorio.


### LAB-B03 — selección de alternativa de laboratorio — 26 de diciembre de 2026

Se creó `DECISION_ALTERNATIVAS_ENTORNO_LABORATORIO_AISLADO_BETA_MAX10_V0_1.md` para comparar equipo físico dedicado, VM sobre host dedicado, VM en equipo personal, VM alojada y contenedor. Se recomienda evaluar primero equipo físico dedicado existente y, en segundo lugar, VM sobre host dedicado. No se considera que un contenedor o VM en el equipo personal diario demuestre aislamiento por sí solos.

**ABIERTO / BLOCKED.** No se conoce ni se ha confirmado disponibilidad de hardware dedicado; proveedor/coste de nube no seleccionados. No se ha provisionado ningún recurso. L-01..L-09 siguen BLOCKED y L-10 PENDIENTE.


## LAB-B04 — preparación del PC y mapa de implementación P0 — 27 de diciembre de 2026

Se añadieron y verificaron seis documentos de preparación y continuidad: plan de ejecución técnica P0, mapa de archivos/dependencias, lista de inspección inicial del PC, addendum de preparación, control de continuidad y revisión cruzada documental.

**Decisión de proceso:** la próxima sesión, si el PC está disponible, comienza con inventario visual/no invasivo. No se presume que el equipo sea dedicado ni apto como laboratorio. La secuencia obligatoria queda: inspección PC → decisión de aptitud/aislamiento → obtención y congelación de artefactos con autorización específica → aislamiento y aceptación L-01..L-10 → pruebas autorizadas por grupo → evaluación GO/NO-GO.

**Hallazgos estáticos P0:** bootstrap actual no es atómico; el resolver de sesión no valida invitación/allowlist; perfil usa UPDATE REST directo; refresh de estado puede tener efectos laterales; logout revoca solo el token presentado. Los inicializadores de wallet/inventario deben quedar internos al bootstrap autorizado. La suite existente no cubre los escenarios P0 críticos de cupo global, invitaciones, bootstrap allowlist, revocación global y concurrencia.

**Estado:** ABIERTO / BLOCKED. No se inspeccionó todavía el PC. No se instaló software, clonó repositorio, cambió configuración de red, creó VM/base, ejecutó comandos, SQL, migraciones ni pruebas. P0-01..P0-32, ADM-T01..ADM-T25 e I-01..I-12 continúan NOT RUN; L-01..L-09 BLOCKED y L-10 pendiente de autorización concreta. Beta familiar cerrada; NO-GO.

**Referencias:**
- `PLAN_EJECUCION_TECNICA_P0_BETA_MAX10_V0_1.md`
- `MAPA_ARCHIVOS_Y_DEPENDENCIAS_IMPLEMENTACION_P0_BETA_MAX10_V0_1.md`
- `LISTA_VERIFICACION_PRIMER_DIA_PC_LABORATORIO_BETA_MAX10_V0_1.md`
- `ADDENDUM_PREPARACION_PC_Y_MAPA_P0_CORTE_2026-12-27_V0_1.md`
- `CONTROL_CONTINUIDAD_DOCUMENTAL_PC_Y_P0_CORTE_2026-12-27_V0_1.md`
- `REVISION_COHERENCIA_DOCUMENTAL_PC_LABORATORIO_P0_CORTE_2026-12-27_V0_1.md`

No se modifica código, SQL, Auth, Supabase remoto, Telegram, PAN, wallets, preview, CI ni producción. No se crean administradores ni invitaciones.
