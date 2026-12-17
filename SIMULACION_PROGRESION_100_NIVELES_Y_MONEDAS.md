# Simulación conjunta de progresión y monedas — propuesta v0.1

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

Para simular el recorrido, se plantea temporalmente **1.000 XP por pedido estándar completado**. Con esa hipótesis:

| Perfil | Pedidos al día | Días teóricos para 1.000 pedidos |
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
| Resultado neto | **+7** |

Saldo inicial de referencia: 120 monedas y 12 kg de harina iniciales. La harina inicial es una dotación de bienvenida; no debe contabilizarse como una compra adicional.

La demanda sostenible propuesta limita la reposición a un pedido cada cuatro horas, hasta seis pedidos disponibles. Para la simulación se usan 1, 3 y 6 pedidos diarios como perfiles teóricos.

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

## 6. Proyección simple de monedas a lo largo del recorrido

Con 1.000 XP por pedido estándar, 1.000 pedidos llevan al nivel 100. Si cada pedido deja 7 monedas netas, el resultado de actividad sería 7.000 monedas netas. Sumando las 120 iniciales y las 2.100 de hitos, el saldo acumulado teórico antes de comprar mejoras o expansiones sería **9.220 monedas**.

| Concepto al nivel 100 | Monedas |
|---|---:|
| Saldo inicial | 120 |
| Resultado neto de 1.000 pedidos | 7.000 |
| Recompensas por hitos | 2.100 |
| **Total antes de mejoras y expansiones** | **9.220** |

Es una proyección simplificada: supone que cada pedido se produce y vende, que el margen permanece fijo y que no hay otros ingresos, gastos ni pérdidas. No es una promesa de saldo ni una predicción de conducta.

## 7. Distribución de gastos que falta diseñar

No se deben inventar costos definitivos de mejoras hasta especificar su beneficio y capacidad. La siguiente estructura será la base de la próxima simulación:

1. **Operación recurrente:** harina y costo operativo por lote.
2. **Capacidad:** almacenamiento, cola y espacio de producción.
3. **Equipos:** horno, amasadora y vitrinas.
4. **Expansión:** nuevas áreas, mesas y espacios de atención.
5. **Contenido:** recetas, decoración y personal.

Cada compra debe mostrar precio, beneficio, requisitos y tiempo estimado para recuperar la inversión. Ninguna mejora debe ser obligatoria para poder seguir jugando.

## 8. Riesgos que detecta esta simulación

- El sistema actual de 10 XP por pedido es incompatible con la meta de 1.000.000 XP.
- La economía de pan deja solo 7 monedas netas por lote; por tanto, los gastos grandes deben escalar con el progreso y no bloquear al jugador nuevo.
- Si las mejoras no ofrecen usos valiosos, el saldo teórico puede acumularse sin propósito.
- Si se otorgan demasiadas monedas por niveles y misiones, la inflación puede crecer incluso con ventas limitadas.
- La proyección no incluye galletas, personal, impuestos, nuevos productos ni cambios de costos; no se deben agregar al cálculo hasta tener sus reglas.

## 9. Próximas pruebas antes de implementar

1. Simular perfiles casual, frecuente e intensivo con días de inactividad.
2. Añadir una tabla de costos y beneficios para cada mejora y expansión.
3. Comprobar que el saldo nunca sea negativo y que el jugador no quede bloqueado.
4. Medir monedas creadas por ventas, hitos y misiones frente a monedas gastadas.
5. Ajustar XP por tipo de actividad para que el nivel 100 sea alcanzable sin convertir el juego en una obligación diaria.
6. Solo después de aprobar la simulación, preparar migración y pruebas automatizadas.

**Decisión recomendada por ahora:** conservar la meta de XP por hitos, usar 1.000 XP por pedido solo como escenario de simulación y mantener 2.100 monedas como presupuesto provisional de recompensas de hitos. No modificar todavía las reglas económicas activas.
