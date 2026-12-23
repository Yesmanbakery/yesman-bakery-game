# Propuesta integral de integración y economía ganar-ganar — diez recetas V0.1

**Fecha:** 23 de diciembre de 2026  
**Estado:** arquitectura y decisiones recomendadas para revisión; no aprobada ni implementada.  
**Rama:** `docs/catalogo-recetas-ficticias-v0-1`  
**Proyecto:** YESMAN BAKERY, juego web / Telegram Mini App.

## 1. Decisión rectora

Integrar las diez recetas como un único sistema de producción y economía, no como diez actividades independientes que emiten recompensas sin coordinación.

La economía debe beneficiar al jugador y al juego:
- El jugador ocasional progresa cuando vuelve y no pierde pedidos por desconectarse.
- El jugador frecuente obtiene más oportunidades por completar más producción real, sin multiplicadores abusivos.
- La variedad ofrece decisiones y objetivos, no diez veces más demanda.
- Los costos se pagan una sola vez, al abastecer los ingredientes; producir consume inventario, no vuelve a debitar su precio.
- Las recompensas se calculan con costos, tiempo, rendimiento, complejidad y datos de uso; no se fijan por una cifra uniforme.
- Ninguna recompensa interna se presenta como ingreso real, dinero retirable ni $PAN.
- El sistema no depende de nuevos jugadores para financiar recompensas anteriores.

Esta propuesta no altera el juego actual ni aprueba automáticamente las cantidades, precios o fichas candidatas.

## 2. Qué nos enseña la investigación de diseño de juegos

La revisión de fuentes públicas de diseño de economías de videojuegos respalda cinco criterios aplicables aquí:

1. **Fuentes y sumideros medidos juntos.** Unity recomienda mapear las entradas y salidas de monedas y recursos, porque un desequilibrio sostenido deteriora la progresión.  
   https://unity.com/how-to/building-game-economy-guide-part-2
2. **Perfiles de jugadores diferentes.** La economía debe considerar jugadores casuales y muy activos, y ajustar progresión y recompensas a sus comportamientos. Unity recomienda probar variables y no confiar solo en predicciones.  
   https://unity.com/how-to/design-balanced-in-game-economy-guide-part-3
3. **Intercambio no equivale a destrucción de moneda.** En un mercado entre jugadores, la compra transfiere saldo al vendedor; solo una comisión o gasto externo al circuito de jugadores sería un sumidero real.  
   https://www.gamedeveloper.com/design/book-excerpt-game-economy-design-metagame-monetization-and-live-operations
4. **La equidad debe medirse con los efectos de los objetos y recompensas.** Un artículo académico sobre bienestar y equidad en juegos F2P advierte que el efecto de añadir o quitar objetos depende de cómo se relacionan entre sí.  
   https://www.sciencedirect.com/science/article/pii/S0040162522002116
5. **Los cambios pequeños pueden alterar el sistema completo.** Se debe modelar por periodos, simular perfiles y probar en cohortes antes de generalizar.  
   https://lostgarden.com/2021/12/12/value-chains/

Estas fuentes orientan el método; no demuestran que una cifra específica sea correcta para YESMAN BAKERY. Los valores deben validarse con datos reales del propio juego.

## 3. Catálogo único y decisión propuesta por receta

Los códigos y resultados que siguen son nombres y propuestas de diseño. No son filas ya activas ni autorización para sembrarlas.

| Producto | Ficha candidata y rendimiento | Salida propuesta | Tiempo de juego candidato | Decisión de integración |
|---|---|---|---:|---|
| Pan de la casa | 1.000 g harina, 560 ml agua, 60 g azúcar, 50 g margarina, 12 g levadura, 18 g sal; 20 panes | 20 `HOUSE_BREAD_PIECE` | 5 min | Receta nueva `BREAD_HOUSE_GAME_V1`; no tocar `BREAD_HOUSE` histórico. Retirar el «kit de masa» duplicado. |
| Galletas caseras | 500 g harina, 180 g azúcar, 180 g margarina, 1 huevo, 5 ml vainilla, 5 g polvo, 2 g sal; 20 galletas | 20 `HOME_COOKIE` | 6 min | `COOKIES_HOME_V1`; usar solo ingredientes desglosados, no el kit histórico de 1 kg. |
| Pan agridulce | 1.000 g harina, 500 ml agua, 140 g azúcar, 80 g margarina, 12 g levadura, 15 g sal, 1 huevo; 20 unidades | 20 `SWEET_BREAD_PIECE` | 7 min | `SWEET_BREAD_V1`; candidato apto para especificación tras aprobación de ficha. |
| Pan calentano | 700 g harina maíz, 300 g harina trigo, 350 g queso, 450 ml leche, 80 g margarina, 2 huevos, 30 g azúcar, 12 g polvo, 8 g sal; 16 unidades | 16 `PAN_CALENTANO_PIECE` | 8 min | `PAN_CALENTANO_V1`; confirmar catálogo de harina de maíz y queso y unidades. |
| Churros | 500 g harina, 650 ml agua, 40 g margarina, 25 g azúcar, 6 g sal, aceite imputado 1 lote, 100 g azúcar cobertura; 20 churros | 20 `CHURRO_PIECE` | 8 min | `CHURROS_V1`; separar estación de fritura; aceite como costo por lote solo hasta medir volumen. No duplicarlo en operación. |
| Pan de queso | 600 g almidón yuca, 350 g queso, 180 ml leche, 2 huevos, 60 g margarina, 8 g polvo, 5 g sal; 16 unidades | 16 `CHEESE_BREAD_PIECE` | 8 min | `CHEESE_BREAD_V1`; requiere catálogo propio de almidón y queso. |
| Mantecada | Fórmula real: 2 kg harina, 2 kg azúcar, 2 kg margarina, 40 huevos, 40 g polvo, aprox. 60 ml esencia, 1 litro leche/agua; 92 porciones | 92 `MANTECADA_PORTION` | 10 min | `MANTECADA_V1`; bloqueada. No elegir leche/agua ni fijar esencia exacta. No habilitar pedidos hasta definir variante, reserva y economía por porción. |
| Brazo de reina | 180 g harina, 180 g azúcar, 6 huevos, 4 g polvo, 5 ml vainilla, 250 g mermelada, 30 g azúcar pulverizada; 1 rollo / 12 porciones | 12 `BRAZO_REINA_PORTION` | 12 min | `BRAZO_REINA_V1`; propuesta recomendada: inventariar porciones, no rollo, porque el pedido y el mercado necesitan unidad vendible. |
| Torta sencilla | 500 g harina, 400 g azúcar, 300 g margarina, 6 huevos, 300 ml leche, 15 g polvo, 10 ml vainilla; 1 torta / 12 porciones | 12 `TORTA_PORTION` | 15 min | `TORTA_SENCILLA_V1`; propuesta recomendada: inventariar porciones. Decoración fuera de la primera versión. |
| Vasitos de crema | 1.500 ml leche, 180 g azúcar, 120 g fécula, 8 ml vainilla, 180 g galleta triturada, 12 juegos de vaso+tapa; 12 vasitos | 12 `DESSERT_CUP` | 10 min | `POSTRE_VASITO_V1`; empaque se descuenta como 12 unidades de un SKU de juego+tapa. |

**Nota de alcance:** las nueve fichas ficticias son recetas de diseño del juego, no fórmulas comerciales validadas. La mantecada es la única receta real del proyecto. No importar fórmulas de otros proyectos.

## 4. Decisiones globales de producción

### 4.1 Un lote produce una salida trazable

Cada receta versionada debe declarar:
- identificador y versión inmutables;
- lista exacta de insumos y unidades canónicas;
- cantidad de salida y SKU;
- duración de juego;
- costo operativo separado;
- estación requerida;
- política de empaque, si aplica.

La producción debe reservar todos los ingredientes en una única transacción. Si falta uno, no se descuenta ninguno, no se cobra operación y no se crea trabajo. El trabajo conserva una copia inmutable de la versión y cantidades reservadas. Cambiar una receta futura no altera lotes ya iniciados.

### 4.2 Estaciones, no un horno universal

Propuesta:
- Horno: panes, galletas, pan calentano, pan agridulce, pan de queso, mantecada, brazo de reina y torta.
- Freidora: churros.
- Preparación/enfriado: vasitos de crema.
- Preparación y armado: estaciones auxiliares que pueden formar parte de la secuencia sin simular una cocina profesional compleja.

La primera integración puede usar estaciones como reglas de capacidad y tiempos, sin construir minijuegos complejos. El juego debe explicar por qué una receta espera y qué estación está ocupada.

### 4.3 Cola y concurrencia

Conservar inicialmente el límite técnico existente: un trabajo procesándose y hasta seis trabajos activos entre cola y procesamiento. No convertir seis trabajos activos en seis producciones simultáneas.

No ampliar capacidad solo porque hay más recetas. La cola debe ser justa, ordenada y visible. Los trabajos completan por reloj del servidor, aunque Telegram esté cerrado.

### 4.4 Cancelación

Antes de iniciar una producción, el jugador puede cancelar sin consumir recursos. Una vez reservados los ingredientes e iniciado el trabajo, no debe existir una cancelación que devuelva ingredientes parcialmente o genere productos duplicados. Si más adelante se permite cancelación, su política de devolución debe ser explícita, transaccional y probada. No introducir penalizaciones ocultas.

## 5. Unidades, insumos y abastecimiento

### 5.1 Unidades canónicas

- Masa y sólidos: `grams`.
- Líquidos: `ml`.
- Huevos, envases y productos: `units`.

No convertir ml a gramos ni usar densidades implícitas. El esquema auditado admite actualmente `grams` y `units`, por lo que añadir `ml` requiere migración aditiva, pruebas y compatibilidad histórica antes de activar recetas.

### 5.2 Catálogo de insumos separado

Códigos de trabajo recomendados:
`WHEAT_FLOUR`, `PRECOOKED_CORN_FLOUR`, `CASSAVA_STARCH`, `SUGAR`, `POWDERED_SUGAR`, `MARGARINE`, `DRY_YEAST`, `SALT`, `WATER`, `MILK`, `EGG`, `BAKING_POWDER`, `VANILLA`, `GRATED_CHEESE`, `JAM`, `CORN_STARCH`, `CRUSHED_COOKIE`, `DESSERT_CUP_LID_SET`.

Azúcar blanca y azúcar pulverizada deben distinguirse si se compran/almacenan como productos diferentes. Harina de trigo, harina de maíz y almidón de yuca son insumos distintos. El azúcar de cobertura de churros puede usar `SUGAR` si no se decide vender una presentación especial separada; no crear códigos por diferencias meramente cosméticas.

### 5.3 Compra en paquetes cerrados

El jugador compra paquetes con cantidad, unidad y precio entero fijados por servidor. Los tamaños de paquetes no están aprobados. No permitir que el cliente elija el precio o la cantidad acreditada.

Comprar debita monedas y acredita inventario en una sola transacción idempotente. Producir descuenta inventario, pero no vuelve a debitar el costo de compra. El costo de los ingredientes reservados se usa para calcular el resultado económico del lote; no se carga dos veces al ledger.

### 5.4 Consumibles especiales

- Aceite de churros: mantener fuera de inventario medible hasta definir ml por lote, recuperación y descarte. En la simulación puede permanecer como costo imputado separado, pero nunca sumado otra vez dentro de operación.
- Vasos y tapas: consumir 12 juegos exactos por lote de 12 vasitos.
- Mermelada y galleta triturada: insumos normales, medidos en gramos.
- Esencia de mantecada: no reservar cantidad exacta hasta resolver la aproximación.

## 6. Inventario de productos terminados y pedidos

### Recomendación de primera versión: pedidos por lote completo

Para reducir complejidad y evitar entregas parciales duplicables, cada pedido de producción debe solicitar exactamente la salida completa de un lote de receta. Esto es una regla recomendada para la primera versión, no una función aprobada.

Para brazo de reina y torta, la salida del lote debe ser 12 porciones individuales; el juego no necesita almacenar una torta/rollo completo y luego dividirla manualmente en esta fase.

**Excepción bloqueada:** mantecada. Sus 92 porciones y ambigüedades de ingrediente requieren una decisión económica y de inventario específica antes de generar pedidos.

El sistema debe impedir:
- entregar dos veces el mismo lote;
- entregar un producto distinto del solicitado;
- vender inventario no disponible;
- reutilizar un lote en dos pedidos;
- crear un pedido para una receta bloqueada o no desbloqueada.

Los pedidos iniciales históricos `BREAD_HOUSE` permanecen sin cambios.

## 7. Política de pedidos y rotación

### 7.1 Mantener el tamaño del mercado de pedidos

No aumentar el máximo global de seis pedidos abiertos ni la frecuencia del reloj de cuatro horas al introducir el catálogo. La variedad sustituye la concentración actual en pan; no multiplica el volumen total de demanda.

El reloj existente no equivale a seis pedidos diarios: crea como máximo una reposición por consulta cuando vence y hay espacio. No se debe diseñar la economía asumiendo un límite diario fijo.

### 7.2 Rotación justa, con capacidad real

Recomendación:
- Solo ofrecer recetas desbloqueadas, aprobadas y con insumos comprables.
- Rotar por familia de producto y evitar que siempre aparezca la receta con mejor neto por minuto.
- No forzar un pedido si el jugador no dispone de estación o acceso a los insumos necesarios.
- No permitir que el jugador refresque para seleccionar infinitamente el pedido más rentable.
- Mantener el pedido visible y sin caducidad punitiva mientras el jugador está ausente.
- No acumular reposiciones durante inactividad.

Una rotación ponderada y auditable es preferible a una selección completamente aleatoria o a permitir elegir siempre el pedido de mayor margen. La distribución debe medirse por jugador y cohorte para detectar sesgos.

### 7.3 No aumentar demanda por desbloquear recetas

Desbloquear recetas aporta variedad, progresión y especialización; no añade automáticamente pedidos, monedas ni frecuencia de reposición.

## 8. Economía ganar-ganar: fórmula de recompensa recomendada

### 8.1 No usar +7 monedas netas como regla fija

El costeo V0.2 propone, como comparación, estos valores por lote: Pan de la casa 15,905; Galletas 19,881; Pan agridulce 17,578; Pan calentano 22,434; Churros 16,548; Pan de queso 19,563; Mantecada 165 (escenario leche); Brazo de reina 25,170; Torta 38,100; Vasitos 30,660. Son hipótesis de monedas internas, no valores aprobados.

El cálculo anterior de costo + 7 produce netos de lote cercanos a 7, pero no representa una equidad completa. La mantecada deja aproximadamente 0,076 monedas por porción en el escenario leche, muy por debajo de otros productos; el margen por lote oculta la diferencia de rendimiento.

### 8.2 Modelo de balance por bandas, no un número mágico

Para cada receta aprobada calcular:
- costo total de ingredientes y consumibles;
- costo operativo;
- tiempo de producción;
- cantidad y tipo de salida;
- neto por lote;
- neto por unidad;
- neto por minuto de producción;
- costo de oportunidad de estación y cola;
- dificultad de abastecimiento.

La recompensa bruta debe cubrir los costos recurrentes del lote y un excedente razonable por el esfuerzo. Ese excedente se define mediante bandas de neto por minuto y neto por unidad, no mediante un mismo neto para todos. Los valores concretos de las bandas quedan pendientes de simulación con perfiles y no se fijan en este documento.

No aumentar la recompensa por hacer que una receta tarde más sin que aporte una decisión o esfuerzo significativo. Tampoco hacer que una receta sea claramente dominante en monedas por minuto.

### 8.3 Protección al jugador ocasional

- No hay deuda por desconexión.
- No caducan pedidos por ausencia.
- No se pierden recompensas ya ganadas.
- El jugador vuelve y encuentra el sistema en estado comprensible.
- Debe existir al menos una receta de acceso razonable con insumos asequibles.
- No bloquear toda la progresión tras una receta cara o un ingrediente raro.

### 8.4 Ventaja razonable del jugador frecuente

La ventaja proviene de completar más lotes y gestionar mejor su producción, no de multiplicadores exponenciales ni recompensas por abrir la app. La cola y el reloj ya regulan el ritmo; no crear un segundo sistema de energía sin evidencia de necesidad.

### 8.5 Fuentes y sumideros

Fuentes actuales inspeccionadas: ayuda inicial y recompensa de pedido. Costos/sumideros actuales inspeccionados: compra de harina y costo operativo. Marketplace actual transfiere saldo del comprador al vendedor sin comisión, por lo que no destruye monedas.

Futuros sumideros solo si ofrecen valor voluntario y visible: decoración, mejoras cosméticas, ampliación estética del local o coleccionables no competitivos. No crear impuestos artificiales, mantenimiento obligatorio o cargos por inactividad para quemar moneda.

## 9. Progresión y desbloqueos

Propuesta de progresión por familias, sin pagar para ganar:
- Inicio: mantener el flujo histórico mientras se prueba el sistema; habilitar recetas nuevas solo después de aprobación y pruebas.
- Panadería básica: Pan de la casa y Galletas.
- Variedad de masas: Pan agridulce y Pan calentano.
- Especialidades: Pan de queso y Churros.
- Pastelería: Brazo de reina y Torta sencilla.
- Postres preparados: Vasitos de crema.
- Mantecada: desbloqueo independiente y bloqueado hasta cerrar su ficha real.

Los criterios pueden combinar experiencia de juego, hitos de producción y objetivos de aprendizaje. No fijar niveles ni costos de desbloqueo hasta simular la duración de progresión. El desbloqueo no debe entregar monedas recurrentes ni permitir multiplicar pedidos.

## 10. Marketplace y comunidad

No ampliar el marketplace hasta que cada producto tenga SKU, unidad, cantidad, propiedad y reglas de cancelación verificadas. El mercado no debe vender una salida distinta de la que se produjo.

En la primera versión ampliada:
- listar solo productos terminados y disponibles;
- reservar inventario al publicar o comprar según un contrato claro;
- transferir exactamente el mismo SKU y cantidad;
- aplicar idempotencia y límites de abuso;
- no permitir auto-compra, duplicación o lavado de saldo;
- mostrar precio, cantidad y comisión antes de confirmar.

Una comisión futura solo podría aprobarse si financia un servicio real del juego y es transparente; no se introduce como sumidero cosmético encubierto.

## 11. Métricas que deben instrumentarse antes de ajustar recompensas

Por jugador, cohorte y periodo de 7/30 días:
- jugadores activos y días de actividad;
- pedidos ofrecidos, aceptados, completados y rechazados;
- tiempo de espera de pedido y de cola;
- recetas producidas por lote y unidades;
- faltantes de inventario por ingrediente;
- monedas emitidas, gastadas, transferidas y saldo neto;
- saldo mediano y percentiles, no solo promedio;
- distribución de ganancias por perfil casual/frecuente/intensivo;
- concentración de moneda;
- porcentaje de jugadores que no pueden costear el siguiente lote;
- abandono durante abastecimiento, espera o entrega;
- incidencias de reintento, rollback y duplicación.

No cambiar economía basándose en un solo promedio. Observar percentiles y segmentos para no ocultar jugadores rezagados o acumuladores extremos.

## 12. Puertas técnicas antes de integrar

1. Aprobar las fichas y rendimientos de las nueve recetas ficticias.
2. Resolver las decisiones de presentación de todas las salidas y la ficha real de mantecada.
3. Aprobar precios internos de paquetes, costos operativos, tiempos y recompensas.
4. Añadir `ml` mediante migración aditiva y probar compatibilidad con registros antiguos.
5. Crear catálogo de insumos y paquetes con cantidades enteras y precios del servidor.
6. Implementar compra idempotente y abastecimiento atómico.
7. Implementar producción multiingrediente con reserva y rollback.
8. Implementar salidas por SKU y pedidos multi-producto con asignación justa.
9. Probar regresión de `BREAD_HOUSE`, pedidos, billetera, inventario, XP, marketplace y sesiones.
10. Ejecutar pruebas locales aisladas de concurrencia, idempotencia, rollback y límites de saldo.
11. Revisar métricas y simulaciones antes de activar gradualmente cualquier receta.

No se ejecutan migraciones en Supabase remoto, no se cambia la rama de preview, no se modifica la partida ni se hace merge o despliegue como parte de este plan.

## 13. Decisiones recomendadas y bloqueos reales

| Tema | Recomendación actual | Estado |
|---|---|---|
| Un solo sistema de diez recetas | Sí; catálogo versionado y abastecimiento común | Recomendación |
| BREAD_HOUSE histórico | Preservar intacto; producto nuevo con SKU distinto | Decisión de protección |
| Galletas | Ficha detallada 500 g, sin kit antiguo | Recomendación documental |
| Pan agridulce y calentano | Mantener fichas del catálogo como candidatas | Pendiente aprobación |
| Churros | Aceite imputado por lote hasta medir consumo; no doble conteo | Pendiente decisión contable |
| Pan de queso | Insumos propios y unidad ml | Pendiente aprobación |
| Brazo de reina y torta | Inventario de 12 porciones por lote | Recomendación para aprobación |
| Vasitos | 12 unidades y 12 juegos de envase/tapa consumidos | Recomendación para aprobación |
| Mantecada | Mantener bloqueada hasta resolver líquido y esencia | Bloqueo explícito |
| Unidades | grams/ml/units; migración aditiva para ml | Pendiente técnica |
| Pedidos | Máximo seis abiertos y reloj actual; variedad sin aumentar demanda | Recomendación |
| Recompensa | Bandas por costo, unidad y tiempo; no +7 universal | Recomendación |
| Marketplace | No ampliar hasta tener SKUs y contratos de inventario | Bloqueo |
| PAN/dinero real | Separado, no habilitar hasta fundamentos externos y revisión legal | Bloqueo estratégico |

## 14. Siguiente orden de trabajo documental

1. Revisar Pan agridulce y Pan calentano y registrar correcciones de ficha.
2. Revisar Churros y Pan de queso, cerrando consumibles y unidades.
3. Revisar Brazo de reina, Torta sencilla y Vasitos de crema, cerrando salida por porción/unidad y empaque.
4. Mantener mantecada como ficha real bloqueada y documentar exactamente qué datos faltan.
5. Consolidar un catálogo único de insumos, cantidades y paquetes.
6. Recalcular economía con bandas por unidad y minuto, escenarios casual/frecuente/intensivo y pruebas de estrés.
7. Preparar contrato técnico y matriz de pruebas únicamente después de cerrar los datos.

**No se requiere acción técnica del usuario ahora.** Antes de cualquier cambio de código se presentará un resumen de las decisiones que sí necesitan su aprobación.

## 15. Fuentes públicas consultadas

- Unity, *Building an in-game economy*: https://unity.com/how-to/building-game-economy-guide-part-2
- Unity, *Designing a balanced in-game economy*: https://unity.com/how-to/design-balanced-in-game-economy-guide-part-3
- Charlie Czerkawski, extracto de *Game Economy Design: Metagame, Monetization and Live Operations*, Game Developer, 10 octubre 2024: https://www.gamedeveloper.com/design/book-excerpt-game-economy-design-metagame-monetization-and-live-operations
- J. Manuel Sánchez-Cartas, *Welfare and fairness in free-to-play video games*, Technological Forecasting and Social Change, julio 2022: https://www.sciencedirect.com/science/article/pii/S0040162522002116
- Dan Cook / Lostgarden, *Value chains: A method for creating and balancing faucet-and-drain game economies*: https://lostgarden.com/2021/12/12/value-chains/

**Límite de las fuentes:** son referencias de metodología y diseño. No sustituyen telemetría, pruebas ni validación económica específica de YESMAN BAKERY.
