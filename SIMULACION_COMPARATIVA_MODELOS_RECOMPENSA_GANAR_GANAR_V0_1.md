# Simulación comparativa de modelos de recompensa ganar-ganar — V0.1

**Fecha:** 23 de diciembre de 2026  
**Estado:** simulación matemática documental; no aprobada ni implementada.  
**Rama:** `docs/catalogo-recetas-ficticias-v0-1`  
**Base:** costeo consolidado V0.2, catálogo V0.1 y auditoría de costeo ganar-ganar V0.1.

## 1. Objetivo

Comparar cómo recompensar al jugador sin permitir que la emisión de monedas crezca sin control ni convertir una receta en la única opción racional.

Se evalúan tres modelos sobre las mismas seis mezclas de pedidos ya documentadas:
- A. Neto fijo por pedido.
- B. Neto proporcional al tiempo de producción.
- C. Presupuesto neto fijo para un bloque de seis pedidos, distribuido según tiempo.

La mantecada se calcula solo con el escenario contable de leche. No se elige leche o agua ni se habilita la receta. Todos los importes son monedas ficticias del juego, no COP ni PAN.

## 2. Parámetros de entrada

El costeo V0.2 deja un neto medio aproximado de **7,4161 🪙 por lote** en los diez productos. El tiempo medio es 8,9 minutos. Para la comparación:
- Modelo A usa 7,4161 🪙 por pedido.
- Modelo B usa una tasa de referencia de 7,4161 / 8,9 = **0,8333 🪙 por minuto de producción**.
- Modelo C usa un presupuesto total de seis pedidos de 6 × 7,4161 = **44,4972 🪙**, distribuido proporcionalmente al tiempo de producción de los seis pedidos del bloque.

Los valores decimales se conservan para el análisis. No se presupone que el saldo o el ledger actual acepten esa precisión; deberá verificarse antes de cualquier implementación.

## 3. Las tres mezclas usadas

Se reutilizan tres cestas de seis pedidos, sin crear pedidos adicionales:

| Mezcla | Productos | Tiempo total |
|---|---|---:|
| A — panadería | Pan de la casa, galletas, pan agridulce, pan calentano, churros y pan de queso | 42 min |
| B — mixta | Pan de la casa, churros, pan de queso, mantecada, brazo de reina y vasitos | 53 min |
| C — repostería | Galletas, mantecada, brazo de reina, torta sencilla, vasitos y pan calentano | 61 min |

## 4. Resultado comparativo

### Emisión neta total por cesta

| Mezcla | A. Fijo por pedido | B. Proporcional al tiempo | C. Presupuesto fijo por seis pedidos |
|---|---:|---:|---:|
| A — panadería (42 min) | 44,50 | 35,00 | 44,50 |
| B — mixta (53 min) | 44,50 | 44,16 | 44,50 |
| C — repostería (61 min) | 44,50 | 50,83 | 44,50 |

### Recompensa neta por pedido

El modelo A paga 7,4161 🪙 a cada pedido, sin considerar su duración.

En B, el neto estimado por producto se calcula como 0,8333 × minutos:
- 5 min: 4,17 🪙
- 6 min: 5,00 🪙
- 7 min: 5,83 🪙
- 8 min: 6,67 🪙
- 10 min: 8,33 🪙
- 12 min: 10,00 🪙
- 15 min: 12,50 🪙

En C, cada pedido recibe una fracción del presupuesto de 44,4972 según su participación en el tiempo total de la cesta. Los pagos aproximados por pedido son:

| Mezcla | Pagos en el orden de los productos indicados |
|---|---|
| A — panadería | 5,30; 6,36; 7,42; 8,48; 8,48; 8,48 |
| B — mixta | 4,20; 6,72; 6,72; 8,40; 10,07; 8,40 |
| C — repostería | 4,38; 7,29; 8,75; 10,94; 7,29; 5,84 |

Los pagos son netos, después de recuperar el costo completo del lote. El precio total del pedido tendría que cubrir costo del lote + recompensa neta asignada.

## 5. Ventajas y riesgos de cada modelo

### A. Neto fijo por pedido

**Ventajas**
- Muy fácil de entender.
- Cada pedido completado tiene un resultado parecido.
- La emisión por seis pedidos es estable aunque cambie la mezcla.

**Riesgos**
- No compensa diferencias de duración: una receta de 5 minutos deja un neto/minuto muy superior a una de 15.
- Si el jugador puede elegir, se especializa en la receta más eficiente.
- Puede ser injusto para pedidos largos aunque el pago total parezca igual.

### B. Neto proporcional al tiempo

**Ventajas**
- Reconoce que un lote de 15 minutos requiere más tiempo de juego que uno de 5.
- La recompensa neta por minuto es constante en el modelo matemático.
- Es sencillo de calcular si los tiempos son fiables.

**Riesgos**
- La emisión total cambia según la mezcla: en estos ejemplos va de 35,00 a 50,83 🪙 por seis pedidos.
- Una receta larga recibe más monedas aunque todavía no se haya demostrado que tenga mayor dificultad o demanda.
- Si el tiempo de juego no refleja el esfuerzo o la espera real, el criterio puede premiar una duración artificial.
- Puede empujar precios de pedidos largos hacia arriba sin que el mundo del juego tenga demanda suficiente.

### C. Presupuesto fijo por seis pedidos, distribuido por tiempo

**Ventajas**
- Mantiene constante el neto total: 44,50 🪙 por bloque de seis, cualquiera que sea la mezcla.
- Reconoce parcialmente que los pedidos largos consumen más tiempo.
- Permite prever mejor la emisión neta de monedas del sistema.

**Riesgos**
- El neto/minuto cambia según el tiempo total de la cesta: aproximadamente 1,06 en la mezcla A, 0,84 en B y 0,73 en C.
- El pago de un pedido depende de qué otros pedidos formen parte de su bloque.
- Si el jugador completa solo parte del bloque, hay que definir cómo se reserva y conserva el presupuesto no utilizado.
- Un bloque de seis pedidos no es una regla activa confirmada: el backend actual tiene seis espacios simultáneos y reposición global, no un límite diario de seis entregas.

**Importante:** un presupuesto por bloque controla la mezcla de seis pedidos, pero no limita por sí solo la emisión a lo largo de varios bloques. Para controlar emisión por día o periodo sería necesario definir explícitamente ese periodo y su límite, lo cual cambiaría el modelo de pedidos actual.

## 6. Qué modelo protege mejor a cada parte

| Criterio | A. Fijo | B. Tiempo | C. Presupuesto por bloque |
|---|---|---|---|
| Facilidad de explicación | Alta | Alta | Media |
| Recompensa por minuto homogénea | No | Sí, en teoría | No entre mezclas |
| Emisión total predecible por seis pedidos | Sí | No | Sí |
| Dependencia de la mezcla | Baja | Alta | Alta para pagos individuales |
| Riesgo de favorecer recetas rápidas | Alto si hay elección libre | Menor por minuto, pero mayor emisión con lotes largos | Menor si hay rotación; depende del bloque |
| Adecuado para aprobar hoy | No | No | No |

Ninguno puede aprobarse con los datos actuales. Los tiempos y rendimientos de las nueve recetas ficticias siguen siendo objetivos de diseño, los costos operativos no están medidos y la mantecada tiene datos pendientes.

## 7. Recomendación provisional

No adoptar un modelo puro todavía. La siguiente prueba debería combinar salvaguardas, sin convertirlas en reglas activas:

1. Mantener una asignación de pedidos equilibrada por jugador, usando la rotación C ya estudiada como referencia, porque reduce la especialización y la variación entre jugadores.
2. Recuperar siempre el costo completo y versionado de ingredientes, consumibles y operación.
3. Definir una recompensa neta por pedido dentro de bandas, no una cifra fija idéntica ni una multiplicación ilimitada por minuto.
4. Medir el total neto emitido por jugador y por periodo.
5. Si se decide usar un presupuesto global por periodo, definir primero la duración, el máximo de pedidos completados, el tratamiento de periodos sin actividad y la conservación de recompensas no utilizadas.
6. Evitar que una cuenta casual pierda su parte por no conectarse todos los días: cualquier presupuesto no reclamado tendría que conservarse o el diseño debería usar una alternativa que no castigue la inactividad.
7. Mantener el volumen global de pedidos independiente del número de recetas desbloqueadas.
8. Mostrar antes de confirmar el pedido el costo, unidades de salida, tiempo, recompensa y neto esperado.

La rotación equilibrada ya tiene una simulación independiente favorable en variedad y previsibilidad; no obstante, no compensa por sí sola los costos o recompensas mal definidos.

## 8. Decisiones que no se toman en esta versión

- No se elige A, B ni C como regla definitiva.
- No se aprueba +7, 0,8333 por minuto ni 44,4972 por bloque.
- No se impone un límite de seis pedidos diarios.
- No se cambia el reloj global de cuatro horas ni los seis espacios abiertos.
- No se aprueban precios, costos operativos, rendimientos ni tiempos de recetas ficticias.
- No se cambia el pedido histórico `BREAD_HOUSE`.
- No se activa mantecada ni se resuelven sus campos pendientes.

## 9. Siguiente paso

Antes de cerrar una fórmula de recompensa, se necesita una simulación de perfiles casual, frecuente e intensivo con:
- la regla real de reposición global de cuatro horas;
- seis espacios simultáneos, no confundidos con un límite diario;
- producción secuencial y cola máxima actual;
- días de inactividad sin acumular reposiciones;
- asignación equilibrada de productos;
- escenarios en los que el jugador completa 1, 2, 3 o más pedidos disponibles;
- control del neto acumulado y del costo de ingredientes.

El resultado deberá indicar si la recompensa es razonable para el jugador ocasional y sostenible para el sistema, y qué dato falta para aprobarla.

**Límite:** análisis matemático de supuestos ficticios. No modifica código, UI, visuales aprobados, partida, economía activa, PAN, Supabase remoto ni despliegue. No aprueba recetas, precios, recompensas ni límites diarios.
