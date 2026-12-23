# Escenario de estrés: máxima reposición teórica y emisión — V0.1

**Fecha:** 23 de diciembre de 2026  
**Estado:** escenario matemático de estrés; no es una regla aprobada ni una predicción de actividad.  
**Rama:** docs/catalogo-recetas-ficticias-v0-1.

## 1. Por qué se añade este escenario

La simulación de perfiles casual, frecuente e intensivo usa 1, 2 y 3 visitas activas por día. Esos perfiles son ilustrativos, pero no muestran el máximo teórico que permite el reloj global de cuatro horas.

En el backend inspeccionado:
- existe un reloj global de reposición por jugador;
- cuando vence y hay espacio, una consulta puede materializar un pedido;
- el siguiente vencimiento queda cuatro horas después;
- el tablero admite seis pedidos abiertos;
- si está lleno, no se crea otro pedido ni avanza el reloj;
- los vencimientos perdidos no se acumulan.

Por tanto, **seis reposiciones en 24 horas es un máximo teórico de estrés**, no un límite diario configurado ni una garantía. Requiere que el jugador complete pedidos y libere un espacio antes de cada consulta de reposición.

## 2. Supuestos del escenario

- Ventana de 30 días después de completar los seis pedidos iniciales de incorporación.
- Una consulta válida cada cuatro horas, durante las 24 horas del día.
- Un pedido completado y un espacio libre en cada consulta.
- La rotación hipotética usa el promedio de 8,9 minutos por lote y 7,4161 🪙 netas por lote del costeo V0.2.
- Se excluyen los seis pedidos iniciales BREAD_HOUSE, porque su dotación de harina es un subsidio de onboarding y ya se contabiliza por separado.
- No se considera abandono, falta de insumos, fallos, límites de cola adicionales ni comportamiento humano que reduzca la frecuencia.

## 3. Resultado matemático

| Métrica | Resultado |
|---|---:|
| Reposiciones máximas teóricas por día | 6 |
| Reposiciones en 30 días | 180 |
| Producción secuencial acumulada | 1.602 min (26 h 42 min) |
| Producción media diaria | 53,4 min |
| Neto hipotético por reposición | 7,4161 🪙 |
| Neto hipotético acumulado por jugador | 1.334,90 🪙 |

Cálculo del neto: 180 × 7,4161 = 1.334,898 🪙, redondeado a dos decimales.

Estas monedas son internas y ficticias. No son COP, PAN, ingresos reales ni dinero retirable. El neto es el escenario matemático del catálogo candidato, no una recompensa activa.

## 4. Qué revela

1. El reloj de cuatro horas limita la frecuencia teórica, pero no controla por sí solo la emisión a un nivel bajo.
2. Seis espacios simultáneos no son seis pedidos diarios; sin embargo, la combinación de un espacio liberado y un reloj vencido permite hasta seis reposiciones en un día de 24 horas.
3. El escenario intensivo previo de tres reposiciones al día no es un estrés máximo.
4. Si el catálogo candidato dejara una media de 7,4161 monedas por lote, el máximo teórico representaría cerca de 1.335 monedas netas por jugador en 30 días.
5. Si hubiera muchos jugadores que operaran cerca de ese máximo, la emisión agregada crecería linealmente con el número de participantes. El marketplace actual no elimina esa emisión porque sus operaciones son transferencias entre jugadores.
6. La producción secuencial de 8,9 minutos por lote tampoco parece impedir este escenario: el tiempo acumulado equivale a menos de una hora de producción por día, aunque los insumos y la capacidad de cola sí deben probarse.

## 5. Lectura ganar-ganar

No se recomienda reducir arbitrariamente la recompensa ni castigar a quien juega poco. Pero tampoco se debe aprobar un sistema donde la emisión crece sin una medición y un presupuesto.

Antes de activar recetas o recompensas nuevas, el diseño debe escoger una salvaguarda transparente, por ejemplo:
- presupuesto de emisión global por periodo, con tratamiento claro de fondos no usados;
- presupuesto individual acumulable, que preserve la oportunidad del jugador casual y no se reinicie solo por no conectarse;
- fuentes de financiación genuinas para recompensas externas futuras, separadas de la moneda interna;
- usos voluntarios y valiosos de monedas internas, sin crear cargos artificiales ni confundir un sumidero con ingresos reales.

Estas son alternativas para estudiar, no decisiones tomadas. Un presupuesto por bloque de seis pedidos no basta para limitar emisión durante un mes si se puede repetir indefinidamente.

## 6. Qué falta para cerrar el balance

- Medir la frecuencia real de entregas por jugador con datos agregados y respetuosos de la privacidad.
- Verificar cuántas reposiciones se producen realmente cuando un tablero queda parcialmente lleno.
- Modelar falta de insumos y compras, y distinguir el gasto del jugador de la emisión agregada del sistema.
- Simular 1, 3, 6 y más pedidos completados por día, con rotación de productos y límites de inventario.
- Definir una política de emisión que no castigue la inactividad y que el sistema pueda sostener.
- Mantener el futuro PAN separado hasta contar con ingresos, reservas, liquidez, controles y revisión legal.

## 7. Límites

Este escenario no modifica el reloj, el tablero, la producción, las recompensas, los precios, la partida ni el backend. No establece un límite diario nuevo y no afirma que los jugadores reales vayan a completar seis pedidos al día. No aprueba recetas, costos ni emisiones.

**Conclusión:** el reloj actual reduce la acumulación durante la inactividad, pero no es por sí mismo una política suficiente de sostenibilidad monetaria. El balance ganar-ganar necesita medir la emisión total y decidir cómo se financia o limita antes de habilitar una expansión de pedidos.


## 3.1 Comparación separada con el ciclo activo BREAD_HOUSE

El juego activo usa BREAD_HOUSE, no las nueve recetas candidatas. Bajo el mismo máximo teórico de 180 entregas en 30 días:

| Movimiento recurrente por lote | Monedas |
|---|---:|
| Recompensa de entrega | +25 |
| Compra de 2 kg de harina | −10 |
| Costo operativo | −8 |
| **Neto recurrente** | **+7** |

Si se completaran 180 pedidos y toda la harina se comprara al precio interno vigente:
- neto por jugador en 30 días: **1.260 🪙**;
- producción secuencial: 180 × 5 min = **900 min (15 h)**.

Esta comparación excluye los seis pedidos iniciales subsidiados por 12 kg de harina de onboarding y el grant de 120 monedas. Si quedara harina gratuita sin consumir al comenzar el periodo, el saldo de caja aparente sería mayor, pero no sería margen recurrente.

**Diferencia esencial:** 1.260 🪙 es un estrés teórico del ciclo activo BREAD_HOUSE; 1.334,90 🪙 es un escenario hipotético del futuro catálogo basado en un promedio no aprobado. No deben sumarse ni mezclarse.
