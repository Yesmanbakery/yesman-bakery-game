# Revisión cruzada del balance ganar-ganar — V0.1

**Fecha:** 23 de diciembre de 2026  
**Estado:** revisión documental; no aprobada ni implementada.  
**Rama:** `docs/catalogo-recetas-ficticias-v0-1`.

## 1. Documentos contrastados

- `CATALOGO_MAESTRO_RECETAS_JUEGO_V0_1.md`
- `COSTEO_CONSOLIDADO_RECETAS_V0_2.md`
- `COSTEO_INTERNO_Y_BALANCE_PRELIMINAR_V0_1.md`
- `ANALISIS_ECONOMICO_POR_UNIDAD_V0_1.md`
- `SENSIBILIDAD_COSTOS_ESENCIA_MANTECADA_V0_1.md`
- `AUDITORIA_COHERENCIA_RECETAS_Y_COSTEO_V0_1.md`
- `AUDITORIA_COSTEO_Y_CRITERIO_GANAR_GANAR_V0_1.md`
- `SIMULACION_PEDIDOS_MIXTOS_Y_CAPACIDAD_V0_1.md`
- `SIMULACION_ACTIVIDAD_INACTIVIDAD_Y_MEZCLA_PRODUCTOS_V0_1.md`
- `SIMULACION_COMPARATIVA_ASIGNACION_PEDIDOS_V0_1.md`
- `DISENO_ASIGNACION_PEDIDOS_Y_CONTROL_ESPECIALIZACION_V0_1.md`
- `SIMULACION_COMPARATIVA_MODELOS_RECOMPENSA_GANAR_GANAR_V0_1.md`
- `SIMULACION_PERFILES_ACTIVIDAD_Y_EMISION_V0_1.md`
- `PROPUESTA_BALANCE_PRELIMINAR_GANAR_GANAR_V0_1.md`
- `SENSIBILIDAD_REPOSICION_TABLERO_PEDIDOS_V0_1.md`

## 2. Conclusiones coherentes entre documentos

1. La mantecada es la única receta real de este juego; las otras nueve son candidatas ficticias.
2. Los importes son monedas internas hipotéticas, no COP ni PAN.
3. El costeo consolidado usa cantidades del catálogo V0.1 y precios internos V0.2; la comprobación aritmética no encontró errores materiales.
4. Los costos operativos, precios unitarios, esencia, aceite, empaques, mermas, rendimientos y tiempos siguen sin aprobación.
5. El margen de +7 por lote es un escenario de comparación, no una regla definitiva.
6. La diferencia entre seis espacios simultáneos y un límite diario de seis pedidos está identificada; no se debe describirlos como equivalentes.
7. La asignación por rotación equilibrada es una recomendación provisional para reducir especialización, no una función activa.
8. La inactividad no acumula reposiciones atrasadas en el modelo backend inspeccionado.
9. Los seis pedidos iniciales `BREAD_HOUSE` y su dotación de harina deben separarse de cualquier expansión futura del catálogo.
10. No se ha autorizado activar recetas nuevas ni cambiar economía, reloj, pedidos o producción.

## 3. Aclaraciones y correcciones de interpretación

### 3.1 El margen fijo de +7

El consolidado aplica techo(costo + 7) para poder comparar productos. La propuesta de catálogo también menciona +7 como referencia inicial máxima, pero advierte que no debe aplicarse automáticamente. La lectura correcta es:

- +7 es un escenario de simulación heredado;
- no es una tarifa aprobada;
- no garantiza equidad por minuto ni por unidad;
- no debe copiarse a la implementación sin un balance posterior.

### 3.2 Seis espacios no son seis pedidos por día

El backend inspeccionado usa un máximo de seis pedidos abiertos y un reloj global de cuatro horas. El tablero puede reponer un pedido cuando vence el reloj y existe espacio, con un máximo de una reposición por consulta. No existe en el alcance revisado un tope diario fijo de seis entregas.

Los escenarios que usan seis pedidos diarios son condicionales y no describen la regla actual.

### 3.3 La sesión inicial y los perfiles de 30 días

La simulación de perfiles se aclaró para que la ventana de 30 días comience después de la sesión de incorporación, en la que se supone que el jugador completó los seis pedidos iniciales `BREAD_HOUSE`. Las reposiciones contadas en la tabla son pedidos posteriores hipotéticos. Si el jugador no completa los pedidos iniciales, el número de reposiciones y entregas posteriores será menor.

La cifra 6 + visitas activas es un techo del escenario bajo sus supuestos, no una garantía ni un promedio observado.

### 3.4 Presupuesto por bloque de seis

El modelo de 44,4972 🪙 por bloque de seis pedidos fija el neto total de esa cesta, pero no impone un límite diario o mensual. Repetir bloques permite repetir emisión. Para establecer un presupuesto por periodo se necesita definir explícitamente ese periodo y sus límites; hacerlo cambiaría el diseño actual y no está aprobado.

### 3.5 Mantecada

Los cálculos de leche y agua son escenarios alternativos. No resuelven la fórmula real. La indicación «leche/agua» y la esencia aproximada siguen siendo bloqueos para una reserva exacta de inventario. Las 92 porciones se conservan como rendimiento aportado; no se infiere gramaje.

### 3.6 Aceite y costos operativos

El aceite de churros figura como costo imputado y también existe un costo operativo agregado. No se ha demostrado que se duplique, pero debe especificarse que el aceite queda excluido de la operación si se cobra por separado. Lo mismo aplica a cualquier empaque incluido en el costo operativo.

## 4. Límites de la revisión

- Se comparó el contenido de los documentos listados y se revisaron los cálculos publicados.
- No se validaron las recetas ficticias culinariamente.
- No se verificaron precios reales de proveedores ni costos en COP.
- No se consultaron datos privados ni telemetría de jugadores.
- No se ejecutaron pruebas contra Supabase remoto.
- No se midió el comportamiento real de la cola en una sesión de Telegram.
- No se verificó la precisión decimal del saldo/ledger para recompensas fraccionarias.
- No se cambió código ni se ejecutó CI como parte de esta revisión documental.

## 5. Estado final del diseño económico

### Puede conservarse como principio
- recuperación íntegra y visible de costos;
- separación de subsidio inicial y ciclo recurrente;
- reposiciones no acumulables durante inactividad;
- demanda global compartida;
- rotación equilibrada como candidata;
- recompensa razonable y control de emisión;
- separación total de monedas internas, COP y PAN.

### Sigue como variable
- tabla de precios internos;
- costo operativo por producto;
- precio y categoría de esencia;
- aceite, empaque y merma;
- tiempos y rendimientos ficticios;
- fórmula final de recompensa;
- límite de emisión por periodo, si se considera necesario.

### Bloquea aprobación
- cantidades y rendimientos de las nueve recetas ficticias;
- leche/agua y cantidad exacta de esencia para mantecada;
- unidades de salida y fraccionamiento de lotes;
- costos operativos medibles o reglas explícitas de imputación;
- precisión monetaria necesaria para importes fraccionarios;
- asignación y frecuencia final de pedidos.

## 6. Recomendación

No implementar ni activar productos. El siguiente paso útil es trabajar en una calibración por escenarios de los parámetros internos (en especial esencia y operación), pero conservarlos como variables hasta que el catálogo, las unidades y los rendimientos estén cerrados.

No hace falta que el usuario realice ninguna acción técnica para continuar esta revisión documental.

**Límite:** esta revisión no aprueba recetas, costos, precios, recompensas, límites diarios ni cambios de backend. No modifica código, interfaz, visuales aprobados, partida, economía activa, PAN, Supabase remoto ni despliegue.
