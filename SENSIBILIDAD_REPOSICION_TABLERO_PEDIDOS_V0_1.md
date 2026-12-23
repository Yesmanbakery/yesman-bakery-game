# Anexo: sensibilidad de la reposición del tablero de pedidos — V0.1

**Fecha:** 22 de diciembre de 2026  
**Estado:** escenarios matemáticos para resolver una regla pendiente; no aprobado ni implementado.  
**Rama:** `docs/catalogo-recetas-ficticias-v0-1`  
**Documento relacionado:** `SIMULACION_PEDIDOS_MIXTOS_Y_CAPACIDAD_V0_1.md`

## 1. Por qué importa esta definición

La frase «máximo seis pedidos disponibles y se repone uno cada cuatro horas» puede describir reglas muy diferentes. La capacidad simultánea del tablero no determina por sí sola cuántos pedidos se pueden completar en un día.

Para medir el impacto, se usa el promedio neutral del costeo consolidado: 7,4161 monedas netas por pedido. Es un promedio matemático con igual peso para los diez productos, no una predicción de la demanda ni un precio aprobado.

## 2. Tres interpretaciones posibles

| Regla posible | Pedidos iniciales | Reposición | Capacidad aproximada en 24 h |
|---|---:|---|---:|
| A. Tope diario | 6 | No repone durante el día | 6 |
| B. Reloj global | Hasta 6 | Se repone 1 pedido en todo el tablero cada 4 h | Hasta 12 el primer día si comienza lleno; luego hasta 6 reposiciones/día |
| C. Temporizador por espacio | Hasta 6 | Cada espacio repone su pedido 4 h después de completarse | Hasta 42 el primer día en un caso ideal; luego hasta 36 reposiciones/día |

Los máximos de B y C suponen que el jugador completa los pedidos iniciales inmediatamente, que los temporizadores comienzan al completarlos y que puede atender cada pedido tan pronto vuelve a aparecer. Son techos teóricos, no un comportamiento confirmado del juego.

## 3. Impacto ilustrativo en 30 días

Para comparar se supone una cuenta que comienza con el tablero lleno. En B se cuentan seis pedidos iniciales más seis reposiciones diarias durante 30 días. En C se cuentan seis pedidos iniciales más seis espacios que pueden reponerse seis veces al día. En A el límite es de seis pedidos completados cada día.

| Interpretación | Pedidos en 30 días | Neto estimado a 7,4161 🪙 por pedido |
|---|---:|---:|
| A. Tope de seis pedidos diarios | 180 | 1.334,90 🪙 |
| B. Reloj global cada cuatro horas | 186 | 1.379,39 🪙 |
| C. Temporizador independiente por espacio | 1.086 | 8.053,88 🪙 |

La diferencia entre A y B es pequeña a lo largo de 30 días porque los seis pedidos iniciales son una dotación de una sola vez. La interpretación C cambia radicalmente la emisión potencial: multiplica por seis aproximadamente el ritmo de reposición estable.

## 4. Sensibilidad del primer día

| Interpretación | Pedidos teóricos del primer día | Neto medio teórico |
|---|---:|---:|
| A. Tope diario | 6 | 44,50 🪙 |
| B. Reloj global | 12 | 88,99 🪙 |
| C. Temporizador por espacio | 42 | 311,48 🪙 |

El resultado real también depende del tiempo de producción, de si los pedidos caducan, de los ingredientes disponibles y de si el tablero exige completar una orden antes de liberar un espacio.

## 5. Regla provisional recomendada para documentar el MVP

Para evitar una emisión accidentalmente alta, la especificación futura debería expresar la regla sin ambigüedad. La alternativa más conservadora es:

- máximo seis pedidos completados por día por cuenta;
- no más de seis pedidos visibles simultáneamente;
- desbloquear recetas no incrementa ninguno de esos límites;
- el reinicio diario y la zona horaria quedan definidos;
- los pedidos no se duplican al recargar, reintentar o abrir varias sesiones.

Esta es una recomendación documental, no una decisión aprobada ni una descripción de la implementación actual.

Si se desea conservar una reposición cada cuatro horas, primero debe definirse si el reloj es global o individual por espacio y simularse el efecto en monedas, producción y actividad diaria antes de programarlo.

## 6. Límite

No se ha inspeccionado ni cambiado la lógica activa del tablero en esta tarea. Este anexo no afirma cómo funciona hoy el juego. No modifica código, partida, economía activa, interfaz, integración PAN, Supabase remoto ni despliegue.
