# Protocolo corregido de simulación de pedidos mixtos — nueve recetas ficticias — V0.1

**Fecha:** 23 de diciembre de 2026  
**Estado:** protocolo metodológico; no ejecutado, no aprobado y no implementado.  
**Proyecto:** YESMAN BAKERY / Telegram Mini App.  
**Rama:** `docs/catalogo-recetas-ficticias-v0-1`.

## 1. Propósito y separación

Este protocolo define cómo comparar modelos de asignación y economía para las nueve recetas ficticias del juego, sin convertir supuestos en hechos.

Las nueve candidatas son: pan de la casa, galletas caseras, pan agridulce, pan calentano, churros, pan de queso, brazo de reina, torta sencilla y vasitos de crema.

**La mantecada queda excluida de todos los cálculos de este protocolo.** Es la única receta real del proyecto y conserva sus bloqueos de leche/agua, esencia aproximada y presentación. No se usarán sus costos hipotéticos ni se importarán fórmulas del software comercial de panaderías.

Los importes de entrada son monedas internas ficticias, no COP, PAN ni datos de mercado. Los costos, precios comparadores, tiempos y rendimientos actuales siguen sin aprobación.

## 2. Corrección necesaria sobre el tablero actual

La implementación auditada tiene:
- seis pedidos iniciales por jugador, una sola vez;
- máximo seis pedidos abiertos simultáneamente;
- un único reloj global de reposición por jugador;
- primer vencimiento cuatro horas después de inicializar el tablero;
- al vencer, si hay espacio, una consulta de estado puede materializar como máximo un pedido y programar el siguiente vencimiento cuatro horas después;
- si el tablero está lleno, no se crea pedido ni avanza el reloj;
- si el reloj ya venció y luego se libera un espacio, la siguiente consulta puede materializar un pedido;
- no se acumulan múltiples reposiciones por el tiempo que el jugador estuvo ausente;
- el flujo actual no usa un cron independiente para crear pedidos.

Por tanto, **seis espacios no equivalen a seis pedidos diarios**. Tampoco es correcto fijar un techo diario de seis entregas. La cantidad real depende del momento en que se completan pedidos, del reloj global, de si hay espacio y de cuándo se consulta el estado.

El límite de producción también debe modelarse correctamente:
- hasta seis trabajos activos en cola + procesamiento;
- solo un trabajo en procesamiento por jugador;
- los demás esperan;
- el servidor materializa finalizaciones vencidas al refrescar el estado.

No se debe asumir producción paralela de seis lotes.

## 3. Separar el arranque histórico de la futura expansión

Los seis pedidos iniciales actuales son `BREAD_HOUSE`, no pedidos de las nueve fichas nuevas. La expansión del catálogo necesita una decisión explícita sobre cómo y cuándo entrarán pedidos nuevos.

Para no inventar esa regla, las simulaciones se separarán en dos tramos:

1. **Tramo histórico de referencia:** conservar los seis pedidos iniciales y las reglas actuales de `BREAD_HOUSE`; sirve solo para comprobar que el modelo no altera el comportamiento existente.
2. **Tramo hipotético de catálogo:** comienza únicamente después de que los pedidos históricos se hayan resuelto y de que exista una política de incorporación de recetas nuevas definida como parámetro de simulación.

No se debe reemplazar retroactivamente un pedido histórico ni reinterpretar el SKU `BREAD_HOUSE`.

## 4. Parámetros que debe recibir la simulación

Cada ejecución debe guardar una configuración versionada con:

### A. Catálogo elegible
- lista de recetas aprobadas y desbloqueadas;
- receta y versión;
- SKU de salida;
- cantidad y unidad de salida;
- ingredientes, unidades y cantidades;
- duración de producción;
- costo operativo;
- precio/recompensa de pedido;
- estado de abastecimiento y estación disponible.

Una receta con ingrediente, unidad, rendimiento, presentación o costo bloqueante no entra al conjunto elegible.

### B. Economía
- saldo inicial sintético;
- inventario inicial sintético;
- costo de cada paquete de abastecimiento;
- contenido y unidad del paquete;
- cantidad de paquetes comprados;
- costo operativo por lote;
- recompensa por pedido entregado;
- reglas de XP, separadas de las monedas.

No asumir que el jugador recibe gratis los ingredientes después de la dotación inicial. Mostrar por separado el periodo de inventario inicial y la economía recurrente después de comprar reposiciones.

### C. Pedidos
- máximo de seis pedidos abiertos;
- seis iniciales históricos solo en el tramo de referencia;
- reloj global de cuatro horas;
- máximo una reposición materializada por consulta;
- condición de espacio disponible;
- política de asignación de productos nuevos, seleccionable como escenario;
- persistencia e idempotencia de la selección.

### D. Producción y actividad
- un trabajo procesándose a la vez;
- máximo seis trabajos activos;
- duración por receta;
- momentos en que el jugador inicia, recoge o entrega trabajos;
- días y periodos de inactividad;
- consultas de estado que materializan vencimientos.

Cada parámetro debe marcarse como observado en código, decisión de diseño, supuesto de simulación o dato pendiente.

## 5. Perfiles de actividad: escenarios, no personas reales

Comparar al menos tres perfiles sintéticos:
- **Ocasional:** juega algunos días y puede pasar varios días sin abrir la aplicación.
- **Regular:** vuelve en varios días de la semana, pero no está conectado de forma continua.
- **Frecuente:** juega casi todos los días y puede gestionar su cola e inventario con mayor constancia.

Los perfiles se deben parametrizar con:
- días activos por semana;
- número de visitas en cada día activo;
- separación temporal entre visitas;
- lotes iniciados por visita;
- porcentaje de pedidos que puede completar;
- periodos de ausencia;
- capacidad de compra según saldo e inventario.

No atribuir estas conductas a usuarios reales ni ajustar las reglas para premiar horas conectadas. Publicar los parámetros usados en cada escenario para que el resultado sea reproducible.

## 6. Modelos de asignación que se deben comparar

Usar el mismo conjunto de recetas elegibles, calendario, perfil, inventario y cantidad de oportunidades para cada modelo.

- **A — elección libre:** el jugador elige entre pedidos válidos disponibles.
- **B — aleatorio uniforme:** el servidor asigna una receta elegible al azar.
- **C — rotación equilibrada:** el jugador recorre las recetas elegibles sin repetir hasta completar la vuelta.
- **D — ponderado con protección contra repetición:** pesos visibles/versionados y límite de repeticiones recientes.
- **E — elección limitada:** el servidor ofrece dos opciones válidas; el jugador elige una. Las opciones no elegidas no crean pedidos ni recompensas.

El modelo C no debe avanzar la rotación cuando una receta está temporalmente bloqueada por falta de insumos o desbloqueo; la regla exacta de salto y reintento debe quedar registrada. La rotación no puede forzar un pedido imposible.

No elegir un modelo ganador solo por el neto promedio. Comparar variedad, previsibilidad, inventario, frustración por pedidos imposibles y diferencia entre perfiles.

## 7. Horizonte y pruebas de sensibilidad

Ejecutar escenarios sintéticos de 7, 30 y 90 días, incluyendo:
- jugador que vuelve con regularidad;
- jugador con varios días consecutivos de ausencia;
- tablero lleno durante un periodo prolongado;
- jugador que libera un espacio después de vencer el reloj;
- jugador sin saldo suficiente para reponer un ingrediente;
- jugador con todos los ingredientes, pero cola de producción ocupada;
- receta temporalmente no abastecible;
- cambio de catálogo o desbloqueo durante una rotación.

Probar variaciones de:
- costo y tamaño de paquetes;
- precio de esencia;
- costo operativo;
- tiempo de producción;
- disponibilidad de ingredientes;
- proporción de recetas elegibles;
- frecuencia de actividad;
- política de asignación.

No presentar un escenario máximo como predicción de comportamiento habitual.

## 8. Indicadores obligatorios

### Economía
- monedas iniciales;
- compras de insumos y débitos;
- recompensas recibidas;
- costo operativo;
- neto después de abastecimiento;
- saldo final;
- emisión total y débitos al sistema;
- transferencias separadas, sin contarlas como sumidero;
- valor de inventario remanente, reportado aparte del saldo líquido.

### Producción y pedidos
- pedidos ofrecidos, aceptados, entregados y pendientes;
- pedidos por producto;
- pedidos bloqueados por falta de insumos;
- lotes iniciados/completados;
- tiempo de producción y tiempo de espera por separado;
- utilización de la única plaza de procesamiento;
- tiempo con tablero lleno;
- tiempo entre reposiciones materializadas;
- consumo por ingrediente y compras por paquete.

### Equidad
- monedas netas por perfil y periodo;
- mediana y percentiles, no solo promedio;
- proporción de jugadores que no pueden completar pedidos;
- diferencia entre perfiles ocasional, regular y frecuente;
- concentración por producto;
- frecuencia de recetas repetidas;
- días de inactividad sin penalización económica artificial;
- porcentaje de oportunidades perdidas por falta de abastecimiento.

### Reproducibilidad
- semilla aleatoria;
- versión del catálogo y de los costos;
- versión de la política de pedidos;
- parámetros completos del perfil;
- número de jugadores sintéticos;
- resultados agregados y errores;
- hash o identificador del conjunto de entrada.

## 9. Reglas para interpretar resultados

1. No usar neto por lote como sinónimo de equidad: el tiempo de producción y el tiempo de espera son diferentes.
2. No usar neto por minuto de producción como promesa de monedas por hora real: el reloj, la cola, el inventario y la actividad limitan el ritmo.
3. Calcular el resultado después de compras de paquetes, no solo con el costo contable de una receta.
4. No considerar el inventario inicial gratuito como ingreso recurrente.
5. No contar transferencias del marketplace como emisión o sumidero agregado.
6. No pagar varias veces el margen de un lote por dividirlo en unidades o porciones.
7. No aumentar pedidos, reposiciones o recompensas por desbloquear recetas.
8. No penalizar al jugador por desconectarse.
9. Si el resultado depende de una receta o insumo todavía no aprobado, etiquetarlo como escenario hipotético.
10. Si el modelo favorece de forma sistemática a un perfil, no corregirlo con un cargo oculto; revisar demanda, acceso, tiempos y abastecimiento.

## 10. Criterios de aceptación de la simulación

La simulación no puede usarse para proponer un balance final hasta que:
- reproduce las reglas del tablero y la cola auditadas;
- distingue tramo histórico y tramo hipotético;
- excluye mantecada;
- incluye únicamente recetas elegibles en cada escenario;
- descuenta compras y consumos de inventario sin doble conteo;
- no crea pedidos durante periodos con tablero lleno;
- no acumula reposiciones vencidas;
- materializa como máximo una reposición por consulta;
- no procesa más de un lote simultáneamente por jugador;
- permite días de inactividad sin castigo artificial;
- entrega resultados por perfil y distribución;
- guarda parámetros y semilla para reproducir el resultado.

La simulación será documental y sintética; no se debe consultar datos de jugadores ni Supabase remoto para ejecutarla.

## 11. Próximos bloqueos previos a una simulación económica final

1. Aprobar las nueve fichas ficticias y rendimientos.
2. Canonizar ingredientes y unidades `grams`, `ml` y `units`.
3. Definir presentaciones de abastecimiento y precios internos por paquete.
4. Resolver aceite de churros, empaque de vasitos y galleta triturada.
5. Definir SKU/unidad comercial para brazo de reina y torta.
6. Justificar costos operativos sin cargar al jugador una mano de obra oculta.
7. Definir cómo se incorporan pedidos nuevos sin alterar los seis pedidos históricos.
8. Después ejecutar la comparación A–E con los mismos parámetros y publicar resultados.

## 12. Límites y protección

Este protocolo no aprueba recetas, precios, recompensas, asignación ni cambios de código. No modifica la rama del juego, preview, UI, partida, inventario, economía, pedidos, marketplace, PAN, PR #59, Supabase remoto ni despliegue. No ejecuta consultas con datos reales, pruebas SQL ni migraciones.

**Conclusión:** antes de ajustar recompensas, debemos simular el reloj real de pedidos, la cola de producción y las compras de abastecimiento. La equidad debe medirse por perfil y por resultados recurrentes, no por el margen ficticio de un lote aislado.
