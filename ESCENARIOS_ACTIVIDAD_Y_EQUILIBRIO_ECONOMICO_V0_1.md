# Escenarios de actividad y equilibrio económico del juego — V0.1

**Base técnica:** reglas inspeccionadas en `fix/telegram-resource-feedback-visual-v2`.  
**Rama documental:** `docs/catalogo-recetas-ficticias-v0-1`.  
**Estado:** análisis de escenarios; no modifica el juego ni aprueba un balance definitivo.

## 1. Objetivo económico

El objetivo no es maximizar las monedas que pueda acumular un jugador en el menor tiempo posible. Se busca una economía de largo plazo:

- que el tiempo y el esfuerzo del jugador tengan una recompensa perceptible;
- que un jugador ocasional pueda progresar sin sentirse castigado;
- que el jugador frecuente tenga una ventaja razonable, sin que la diferencia destruya el equilibrio;
- que los costos de producción y los usos de las monedas mantengan valor a lo largo del tiempo;
- que el juego sea sostenible sin depender de que nuevos jugadores paguen a los anteriores;
- que una futura circulación del token PAN no convierta automáticamente las recompensas internas en promesas de dinero real.

Las cifras de este documento son monedas internas del juego, no COP, no PAN y no dinero retirable.

## 2. Reglas técnicas que condicionan los escenarios

- El jugador recibe seis pedidos iniciales.
- Cada pedido actual es de una unidad de pan y recompensa 25 monedas.
- Un reloj único por jugador permite reponer un pedido cada cuatro horas, si existe un espacio libre.
- Se materializa como máximo una reposición por consulta del estado. Los intervalos perdidos no se acumulan.
- La reposición se comprueba al consultar el estado; la Mini App consulta periódicamente mientras está abierta.
- Los pedidos no entregados permanecen abiertos y ocupan espacios.
- Se pueden tener hasta seis trabajos de producción activos, pero solo uno se procesa a la vez.
- Cada lote de pan tarda cinco minutos y consume 2 kg de harina y 8 monedas de operación.
- La harina cuesta 5 monedas/kg en el modelo económico documental.
- El inventario inicial incluye 12 kg de harina para los seis primeros lotes.
- Una entrega concede 10 XP; el XP no se cuenta como moneda ni como ingreso.

## 3. Resultado por pedido

| Concepto | Monedas |
|---|---:|
| Recompensa | +25 |
| Harina comprada (2 kg × 5) | −10 |
| Operación | −8 |
| **Neto recurrente estimado** | **+7** |

Los seis pedidos iniciales consumen 12 kg de harina entregada como inventario de inicio. Si se considera ese inventario como gratuito para el jugador, cada uno de esos seis ciclos deja +17 monedas de caja. La ventaja inicial total es +102 monedas.

Para un total de N pedidos entregados durante el periodo:

`Neto = 102 + 7 × (N − 6)`

Esta fórmula presupone que se entregan los seis pedidos iniciales y que las reposiciones usan harina comprada. No incluye otros gastos o recompensas. El backend también concede 120 monedas iniciales de billetera por jugador; esa dotación no está incluida en los resultados de la tabla de escenarios, que reflejan únicamente el neto de los ciclos de pedidos.

## 4. Escenarios de frecuencia de conexión

Supuesto común: el jugador completa los pedidos disponibles, libera espacios y consulta el estado en cada sesión. Las sesiones están distribuidas regularmente. El escenario frecuente de seis sesiones al día equivale a una consulta aproximadamente cada cuatro horas. Los resultados son techos operativos aproximados, no ingresos garantizados.

| Perfil ilustrativo | Sesiones al día | Pedidos totales en 30 días | Neto interno estimado en 30 días | Promedio diario |
|---|---:|---:|---:|---:|
| Ocasional | 1 | 36 | 312 | 10,4 |
| Regular | 2 | 66 | 522 | 17,4 |
| Frecuente | 3 | 96 | 732 | 24,4 |
| Muy activo | 6 | 186 | 1.362 | 45,4 |

El total incluye los seis pedidos iniciales y la ventaja de los 12 kg de harina inicial. La diferencia entre perfiles viene principalmente de cuántas veces consultan el tablero cuando el reloj ya venció y existe espacio libre.

### Lectura importante

- El jugador ocasional no pierde los seis pedidos iniciales por entrar poco; puede completarlos cuando tenga tiempo.
- Si entra una vez al día, después de vaciar el tablero normalmente materializará como máximo una reposición en esa visita.
- Si entra tres veces al día, puede materializar hasta tres reposiciones diarias, siempre que tenga espacios libres.
- El jugador muy activo puede acercarse al máximo técnico, pero eso exige constancia, producción y entregas; no ocurre de forma pasiva.
- Si deja pedidos abiertos, el tablero se llena y la reposición se detiene. Si no consulta el estado, las reposiciones pendientes no se acumulan.

## 5. ¿El resultado actual es intermedio?

El ciclo documental de pan deja 7 monedas netas recurrentes sobre 25 de recompensa, equivalente al 28% de la recompensa después de harina y operación. El jugador recibe 25, pero 18 se destinan a cubrir esos dos costos.

Esto parece un punto de partida moderado, no una prueba suficiente de equilibrio. Todavía no contempla todos los sumideros de monedas que podría tener el juego, mejoras, mantenimiento futuro, compras de insumos adicionales, pérdidas, eventos ni la economía de las nueve recetas ficticias. Tampoco conocemos los patrones reales de conexión y entrega.

Por eso:
- no aumentar la recompensa solo para hacer más atractiva la cifra;
- no reducirla solo para frenar al jugador más activo;
- primero medir cómo se comporta la economía con jugadores ocasionales, regulares y frecuentes;
- evaluar la acumulación de saldos y los usos reales de las monedas antes de cerrar el balance.

## 6. Condiciones para que el juego sea ganar-ganar y longevo

1. **Recompensa por actividad real:** las monedas se ganan al completar trabajo del juego, no por esperar indefinidamente ni por invitar a nuevos jugadores.
2. **Costos visibles y coherentes:** producir debe tener costos que el jugador pueda comprender; los precios no deben crear beneficios artificiales.
3. **Progresión sin obligación de estar conectado todo el día:** el jugador ocasional debe poder avanzar, aunque el frecuente progrese algo más rápido.
4. **Sumideros útiles y voluntarios:** mejoras, mantenimiento, expansión, herramientas y elementos cosméticos pueden dar utilidad a las monedas. Deben aportar valor y no convertirse en pagos obligatorios para seguir jugando.
5. **Sin inflación por recompensas ilimitadas:** toda fuente de monedas debe medirse junto con los costos y usos que las retiran de la economía.
6. **Marketplace con reglas claras:** una transferencia entre jugadores no destruye monedas por sí sola; las comisiones o tarifas, si algún día se proponen, deben tener una justificación clara y no añadirse solo para extraer valor.
7. **Separación entre juego y token:** las monedas internas no son PAN ni equivalen a dinero real. No debe prometerse conversión, rentabilidad ni retiro.
8. **PAN solo cuando exista fundamento real:** antes de cualquier circulación o utilidad económica externa deben existir una fuente genuina de ingresos, reservas o liquidez, reglas transparentes, controles contra abuso y revisión legal y regulatoria aplicable. No financiar recompensas antiguas con la entrada de compradores nuevos.

## 7. Datos que faltan antes de fijar un balance

- Frecuencia real de inicio de sesión y duración de las sesiones.
- Porcentaje de pedidos aceptados y efectivamente entregados.
- Tiempo real entre iniciar producción y entregar.
- Saldos de monedas acumulados por antigüedad y actividad, con datos agregados y respetando la privacidad.
- Costos y demanda de futuras mejoras y demás usos de monedas.
- Fuentes y sumideros de monedas de cada sistema, incluido el marketplace.

La auditoría actual no accedió a datos de jugadores ni a Supabase remoto; no es posible afirmar cómo se comporta la población real.

## 8. Recomendación provisional

Mantener las reglas actuales mientras se recopilan datos de uso y se termina el diseño de las recetas ficticias. El neto de 7 monedas por pedido puede servir como referencia inicial para comparar escenarios, pero no debe declararse el balance final.

El criterio para decidir será el equilibrio conjunto: progreso satisfactorio para el jugador, costos que tengan sentido, control de la emisión neta de monedas y utilidad sostenible dentro del juego. La futura economía de PAN debe construirse después de demostrar que el juego funciona como producto por sí mismo.
