# Propuesta de progresión XP — versión 0.3

**Estado:** propuesta de diseño y simulación; no aprobada para producción.  
**Rama:** `fix/telegram-resource-feedback-visual-v2`.  
**Alcance:** progresión del juego. XP y monedas internas no son PAN ni dinero real.

## 1. Decisiones de diseño

- Mantener el objetivo de 100 niveles y 1.000.000 XP acumulados en el nivel 100.
- No usar la regla técnica actual de 10 XP por pedido / 100 XP por nivel: solo fue una prueba inicial.
- Separar XP de monedas. XP mide progreso; las monedas sirven para operar y comprar dentro del juego.
- El jugador debe progresar con pedidos, producción y misiones; no por iniciar sesión ni repetir acciones artificialmente.
- Un pedido dividido en varios pedidos pequeños no debe generar más XP que el mismo volumen de trabajo consolidado.
- Los eventos de XP se otorgan en servidor, una sola vez por evento, con identificadores únicos e idempotencia.

## 2. Ajuste recomendado a los hitos

Los hitos antiguos aumentaban el XP requerido por nivel hasta el nivel 70 y luego lo reducían. Por ejemplo, el tramo 60–70 requería 170.000 XP, pero 90–100 solo 80.000. Eso haría que los últimos niveles fueran más fáciles que los anteriores.

Se recomienda conservar los primeros hitos como referencia y suavizar el tramo final:

| Nivel | XP acumulados propuestos | XP del tramo |
|---:|---:|---:|
| 1 | 0 | — |
| 10 | 10.000 | 10.000 |
| 20 | 40.000 | 30.000 |
| 30 | 100.000 | 60.000 |
| 40 | 190.000 | 90.000 |
| 50 | 310.000 | 120.000 |
| 60 | 434.000 | 124.000 |
| 70 | 565.000 | 131.000 |
| 80 | 702.000 | 137.000 |
| 90 | 848.000 | 146.000 |
| 100 | 1.000.000 | 152.000 |

La exigencia por nivel aumenta gradualmente en el tramo final, sin saltos bruscos ni una caída de dificultad al acercarse al nivel 100.

### Interpolación entre hitos

Los niveles intermedios se calculan mediante interpolación lineal entre los dos hitos que los rodean. En el primer tramo, se interpola desde nivel 1 = 0 XP hasta nivel 10 = 10.000 XP; en los siguientes, entre hitos separados por diez niveles. Se redondea al entero más cercano y se verifica que cada umbral sea mayor que el anterior.

Esta fórmula sirve para calcular umbrales, pero el backend debe guardar el XP total como dato autoritativo y derivar el nivel desde una única función compartida y probada.

## 3. Recompensa XP propuesta

Para un ciclo estándar de producción y entrega:

| Acción | XP | Condición |
|---|---:|---|
| Completar un lote de producción | 200 | El lote pasa a completado en el servidor; una vez por lote |
| Entregar el pedido correspondiente | 800 | El pedido pasa de abierto a entregado; una vez por pedido |
| Misión diaria completada | 500 | Requiere una acción de juego; máximo una recompensa diaria de esta categoría |

Un ciclo estándar completo aporta 1.000 XP (200 por producir + 800 por entregar). La misión diaria permite avanzar incluso en días en que el jugador realiza menos pedidos.

Reglas antiabuso:
- No dar XP por iniciar, cancelar o volver a consultar una acción.
- No dar XP adicional por dividir artificialmente una cantidad en varios pedidos.
- El XP de producción se calcula por lote y receta, con límites versionados; el XP de entrega se calcula por pedido y dificultad, no por número de filas creadas por el jugador.
- Las misiones deben tener condiciones verificables y un identificador único por jugador y periodo.
- Las recompensas de recetas, logros y desafíos especiales quedan fuera de esta primera simulación hasta tener límites y presupuesto de XP definidos.
- No entregar XP adicional por comprar PAN, conectar una wallet ni poseer tokens.

## 4. Ritmo teórico de progresión

Se comparan tres perfiles activos. Todos completan una misión diaria de 500 XP y realizan ciclos estándar de producción + entrega:

| Perfil | Ciclos por día activo | XP diario | Días teóricos hasta nivel 100 |
|---|---:|---:|---:|
| Casual | 1 | 1.500 | 667 |
| Frecuente | 3 | 3.500 | 286 |
| Intensivo | 6 | 6.500 | 154 |

Los días se redondean hacia arriba. Son días de actividad, no una obligación de entrar todos los días. No se incluyen vacaciones, días sin conexión, falta de recursos, eventos, fallos ni cambios de demanda. El escenario intensivo está limitado a seis pedidos diarios según el diseño actual de demanda.

## 5. Hitos, tiempo y monedas: escenario ilustrativo

Se conservan los premios de monedas propuestos cada diez niveles: 100, 100, 150, 150, 200, 200, 250, 250, 300 y 400; total 2.100 monedas hasta nivel 100.

La siguiente proyección combina la curva XP revisada con el modelo económico provisional del pan:
- 120 monedas iniciales.
- Primeros seis lotes: +17 monedas netas por lote, porque se usa la harina inicial ya entregada.
- Lotes siguientes: +7 monedas netas por lote después de reponer harina.
- Un ciclo estándar equivale a un pedido entregado.
- La misión diaria aporta XP, no monedas.
- Se supone que cada perfil mantiene su ritmo completo en todos sus días activos.

| Nivel | XP acumulados | Casual: días / monedas | Frecuente: días / monedas | Intensivo: días / monedas |
|---:|---:|---:|---:|---:|
| 10 | 10.000 | 7 / 329 | 3 / 343 | 2 / 364 |
| 20 | 40.000 | 27 / 569 | 12 / 632 | 7 / 674 |
| 30 | 100.000 | 67 / 999 | 29 / 1.139 | 16 / 1.202 |
| 40 | 190.000 | 127 / 1.569 | 55 / 1.835 | 30 / 1.940 |
| 50 | 310.000 | 207 / 2.329 | 89 / 2.749 | 48 / 2.896 |
| 60 | 434.000 | 290 / 3.110 | 124 / 3.684 | 67 / 3.894 |
| 70 | 565.000 | 377 / 3.969 | 162 / 4.732 | 87 / 4.984 |
| 80 | 702.000 | 468 / 4.856 | 201 / 5.801 | 108 / 6.116 |
| 90 | 848.000 | 566 / 5.842 | 243 / 6.983 | 131 / 7.382 |
| 100 | 1.000.000 | 667 / 6.949 | 286 / 8.286 | 154 / 8.748 |

**Cómo leer la tabla:** cada celda muestra días activos teóricos / saldo acumulado de monedas antes de mejoras. Los días se redondean hacia arriba y las monedas consideran el número de pedidos que caben en esos días completos. Por eso son estimaciones conservadoras y no un pronóstico del saldo real de cada jugador.

## 6. Reglas de equilibrio

1. Las mejoras no deben ser necesarias para continuar jugando.
2. Una mejora de velocidad no debe prometer más ingresos si la demanda sigue siendo el límite.
3. Cada mejora debe mostrar coste, beneficio medible y plazo estimado de recuperación en pedidos.
4. Decoración y personalización deben ser opcionales y no bloquear la producción.
5. Las recompensas de hitos, misiones y desafíos se presupuestan juntas para evitar inflación.
6. Las recompensas no se financian con compras de PAN ni con la entrada de nuevos compradores.
7. No se convierten monedas o XP internas en PAN, dinero ni promesas de retiro.

## 7. Diferencias con la implementación actual

La migración actual:
- otorga 10 XP por pedido entregado;
- calcula nivel como 1 + (XP total / 100);
- registra un evento único por pedido.

La propuesta v0.3 requeriría:
- una tabla de umbrales versionados o una función única de progresión;
- registrar eventos separados de producción, entrega y misión;
- asignar XP por evento de forma idempotente;
- recalcular el nivel a partir de los nuevos umbrales;
- añadir pruebas para límites de nivel, XP duplicado, pedidos repetidos y misiones diarias.

No se debe ejecutar esa migración todavía. Antes hay que decidir cómo tratar a jugadores existentes, preservar el XP acumulado y probar todos los límites con datos sintéticos.

## 8. Siguiente fase

1. Simular días de descanso y falta de recursos.
2. Verificar que el modelo de XP no premie dividir pedidos ni producir lotes sin demanda.
3. Diseñar el primer desbloqueo significativo en niveles 10, 20 y 30.
4. Aprobar el coste y beneficio de la primera mejora económica.
5. Solo después preparar una migración pequeña y pruebas automatizadas.

**Recomendación:** usar v0.3 como base de discusión, mantener el XP actual sin cambios y no tocar PAN ni la economía activa.