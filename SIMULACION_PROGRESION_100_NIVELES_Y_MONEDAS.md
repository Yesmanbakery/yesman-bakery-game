# Simulación conjunta de progresión y monedas — propuesta v0.2

**Estado:** borrador de balance para discusión y pruebas; no implementado ni aprobado como economía definitiva.  
**Base:** metas de progresión 100 niveles / 1.000.000 XP y simulación provisional de Pan de la casa.

## 1. Principios que no se negocian

- Las monedas son ficticias, no equivalen a pesos colombianos y no son intercambiables por $PAN.
- XP mide progreso; monedas permiten operar, comprar y ampliar. No se convierten entre sí.
- El jugador casual debe poder progresar sin conectarse constantemente.
- No habrá monedas automáticas por iniciar sesión ni recompensas repetibles ilimitadas.
- Todas las recompensas y gastos se registran en el servidor y deben ser idempotentes.
- Las cifras de este documento son hipótesis para simular, no valores para producción.

## 2. Metas de XP por hitos

| Nivel | XP acumulados |
|---:|---:|
| 1 | 0 |
| 10 | 10.000 |
| 20 | 40.000 |
| 30 | 100.000 |
| 40 | 190.000 |
| 50 | 310.000 |
| 60 | 460.000 |
| 70 | 630.000 |
| 80 | 790.000 |
| 90 | 920.000 |
| 100 | 1.000.000 |

Los hitos intermedios deben interpolarse de forma progresiva y revisarse con pruebas de ritmo. No se debe usar la fórmula técnica temporal actual de 100 XP por nivel.

## 3. Hipótesis para calibrar el XP

La migración técnica actual otorga 10 XP por pedido completado y calcula un nivel cada 100 XP. Es una prueba técnica, no sirve para la meta de 1.000.000 XP: requeriría 100.000 pedidos.

Para comparar ritmos se mantiene temporalmente **1.000 XP por pedido estándar completado**. Con esa hipótesis, el nivel 100 requiere 1.000 pedidos:

| Perfil | Pedidos al día | Días teóricos para nivel 100 |
|---|---:|---:|
| Casual | 1 | 1.000 días |
| Frecuente | 3 | 334 días |
| Intensivo | 6 | 167 días |

Esto es solo una regla de escala para probar la duración. Antes de implementarla, hay que definir si el XP varía por dificultad, cantidad, receta o misión, y evitar que dividir pedidos otorgue más XP.

## 4. Economía base del pan

Valores heredados de la simulación provisional:

| Concepto | Monedas por lote |
|---|---:|
| Venta | +25 |
| Harina (2 kg) | -10 |
| Operación | -8 |
| Resultado recurrente después de la harina inicial | **+7** |

Saldo inicial de referencia: 120 monedas y 12 kg de harina iniciales. La harina inicial es una dotación de bienvenida ya entregada. Por eso, los primeros seis lotes solo descuentan el costo operativo de 8 monedas y dejan 17 monedas netas cada uno. A partir del séptimo lote, se compra la harina necesaria y el resultado neto es 7 monedas por lote.

Para esta simulación se supone que se puede comprar exactamente la harina necesaria para cada lote, como en el modelo de economía de pan actual. Si la tienda cambia a paquetes mínimos, habrá que recalcular el flujo de caja y el inventario sobrante.

La demanda sostenida propuesta limita la reposición a un pedido cada cuatro horas, hasta seis pedidos disponibles. Los perfiles de 1, 3 y 6 pedidos diarios son escenarios teóricos, no garantías de venta.

## 5. Propuesta de recompensas de monedas por hitos

Se propone entregar monedas únicamente en hitos de cada diez niveles. Los niveles restantes pueden entregar desbloqueos, recetas, decoración, capacidad o acceso a nuevas áreas.

| Hito | Recompensa |
|---:|---:|
| Nivel 10 | 100 |
| Nivel 20 | 100 |
| Nivel 30 | 150 |
| Nivel 40 | 150 |
| Nivel 50 | 200 |
| Nivel 60 | 200 |
| Nivel 70 | 250 |
| Nivel 80 | 250 |
| Nivel 90 | 300 |
| Nivel 100 | 400 |
| **Total hasta nivel 100** | **2.100** |

Estas recompensas son una propuesta inicial conservadora. No deben sumarse a otras recompensas de misión sin presupuesto conjunto.

## 6. Proyección conjunta corregida: XP, días y monedas

Con 1.000 XP por pedido, cada hito de XP corresponde a un número conocido de pedidos. Los días se calculan redondeando hacia arriba el número de pedidos dividido por el ritmo diario de cada perfil.

Para las monedas se cuentan por separado:
- Saldo inicial: 120.
- Primeros seis lotes: +17 netas cada uno, porque la harina inicial ya está entregada.
- Lotes posteriores: +7 netas cada uno, después de comprar la harina.
- Recompensas de monedas de los hitos alcanzados.
- No se incluyen mejoras, expansiones, misiones adicionales, pérdidas ni otros productos.

| Nivel | Pedidos acumulados | Días casual | Días frecuente | Días intensivo | Recompensa del hito | Monedas acumuladas antes de mejoras |
|---:|---:|---:|---:|---:|---:|---:|
| 10 | 10 | 10 | 4 | 2 | 100 | 350 |
| 20 | 40 | 40 | 14 | 7 | 100 | 660 |
| 30 | 100 | 100 | 34 | 17 | 150 | 1.230 |
| 40 | 190 | 190 | 64 | 32 | 150 | 2.010 |
| 50 | 310 | 310 | 104 | 52 | 200 | 3.050 |
| 60 | 460 | 460 | 154 | 77 | 200 | 4.300 |
| 70 | 630 | 630 | 210 | 105 | 250 | 5.740 |
| 80 | 790 | 790 | 264 | 132 | 250 | 7.110 |
| 90 | 920 | 920 | 307 | 154 | 300 | 8.320 |
| 100 | 1.000 | 1.000 | 334 | 167 | 400 | **9.280** |

**Corrección importante frente a v0.1:** la simulación anterior calculaba 7 monedas netas para todos los pedidos. Eso no reflejaba que los 12 kg iniciales son gratuitos para el jugador. Al reconocer que cubren los primeros seis lotes, el saldo teórico al nivel 100 pasa de 9.220 a **9.280 monedas**, incluyendo las recompensas de hitos. No se trata de dinero real ni de una promesa de saldo.

La tabla es un escenario de actividad sostenida: presupone que el jugador puede completar el número de pedidos indicado, que la demanda y la producción están disponibles y que no se producen fallos. El ritmo real puede ser más lento por días de descanso, falta de recursos, cambios de demanda o decisiones de juego.

## 7. Diseño de gastos y mejoras: reglas antes que precios

No se deben inventar precios definitivos hasta definir el beneficio concreto de cada mejora. Se adoptan estas reglas de diseño:

1. **Mejora que solo ahorra tiempo:** debe expresar cuántos minutos ahorra y no puede crear ventas adicionales si la demanda sigue limitada a seis pedidos diarios.
2. **Mejora que aumenta capacidad:** debe indicar qué límite amplía (cola, almacenamiento, producción o atención) y demostrar que existe demanda útil para aprovecharla.
3. **Mejora que desbloquea producto:** primero se calcula la receta completa, el tiempo, el costo operativo, el precio y la demanda del producto nuevo.
4. **Decoración y personalización:** son gastos opcionales; no deben bloquear la producción ni dar ventajas económicas obligatorias.
5. **Expansiones:** deben desbloquear espacios o funciones concretas, no cobrar al jugador por conservar lo que ya tiene.
6. **Recuperación de inversión:** cada mejora económica debe mostrar el costo, el beneficio medible y cuántos lotes o pedidos hacen falta para recuperar su costo.
7. **Jugador casual:** ninguna mejora esencial debe exigir una frecuencia de conexión intensiva para ser útil.

### Fórmula de recuperación

Si una mejora cuesta C monedas y aumenta el resultado neto en B monedas por pedido, el plazo teórico de recuperación es:

**Pedidos para recuperar = C / B**

Si B es cero, la mejora no se debe vender como inversión rentable: debe justificarse por comodidad, capacidad o apariencia, y su precio debe ser opcional y moderado.

No se fijan todavía costos de horno, amasadora, vitrinas, almacenamiento ni expansión. Primero se debe diseñar el beneficio real de cada una y comprobar que no contradiga el límite de demanda.

## 8. Riesgos que detecta esta simulación

- El sistema actual de 10 XP por pedido es incompatible con la meta de 1.000.000 XP.
- La economía de pan deja 7 monedas netas por lote después de la dotación inicial; por tanto, los gastos grandes deben escalar con el progreso y no bloquear al jugador nuevo.
- Si las mejoras no ofrecen usos valiosos, el saldo teórico puede acumularse sin propósito.
- Si se otorgan demasiadas monedas por niveles y misiones, la inflación puede crecer incluso con ventas limitadas.
- Reducir tiempos no aumenta necesariamente los ingresos cuando la demanda ya es el cuello de botella.
- Los costos y precios del juego no son todavía un estudio de costos reales de una panadería colombiana.

## 9. Próximas pruebas antes de implementar

1. Simular perfiles casual, frecuente e intensivo con días de inactividad.
2. Definir el segundo producto con receta, costo completo, tiempo, precio y demanda antes de crear su mejora.
3. Diseñar una primera mejora con beneficio medible y calcular su recuperación.
4. Comprobar que el saldo nunca sea negativo y que el jugador no quede bloqueado.
5. Medir monedas creadas por ventas, hitos y misiones frente a monedas gastadas.
6. Ajustar XP por tipo de actividad para que el nivel 100 sea alcanzable sin convertir el juego en una obligación diaria.
7. Solo después de aprobar la simulación, preparar migración y pruebas automatizadas.

**Decisión recomendada por ahora:** conservar la meta de XP por hitos, usar 1.000 XP por pedido solo como escenario de simulación y mantener 2.100 monedas como presupuesto provisional de recompensas de hitos. La proyección corregida es de 9.280 monedas al nivel 100 antes de mejoras. No modificar todavía las reglas económicas activas.
