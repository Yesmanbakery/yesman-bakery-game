# Auditoría de pedidos y producción del juego — V0.1

**Rama inspeccionada:** `fix/telegram-resource-feedback-visual-v2`  
**Alcance:** lectura estática del código de la Mini App de Telegram, demo de navegador, Edge Functions, migraciones y pruebas SQL.  
**Estado:** auditoría documental; no se modificó código, no se conectó a Supabase remoto y no se ejecutaron pruebas en esta revisión.

## 1. Conclusión ejecutiva

La regla implementada en el backend no es «seis pedidos diarios» ni «cada espacio se repone cada cuatro horas».

La migración `20261211000700_customer_order_board.sql` define:

- Cada jugador recibe **seis pedidos iniciales** una sola vez.
- Cada jugador tiene **un único reloj de reposición** (`bakery_order_state.next_order_at`), no un reloj por pedido.
- El primer vencimiento se fija cuatro horas después de inicializar el tablero.
- Cuando el reloj ya venció y hay menos de seis pedidos abiertos, se crea **un solo pedido** y el reloj se mueve otras cuatro horas.
- El tablero no supera seis pedidos abiertos.
- Si el tablero ya está lleno cuando se consulta, no se crea otro pedido ni se avanza el reloj. Si luego queda un espacio y el reloj ya venció, el siguiente refresco puede rellenar ese espacio inmediatamente.

Por tanto, la interpretación que corresponde usar en las simulaciones es: **seis pedidos iniciales por jugador y, como máximo, un pedido nuevo por jugador cada cuatro horas, sujeto a que haya un espacio libre**. No es un límite de seis pedidos completados al día.

## 2. Dónde ocurre la reposición

En `supabase/functions/get-bakery-state/handler.js`, cada consulta autenticada del estado ejecuta, en este orden:

1. `refresh_bakery_state` para actualizar la producción con hora del servidor.
2. `refresh_customer_orders` para comprobar el tablero.
3. Lee los pedidos abiertos y devuelve como máximo seis.

La interfaz de Telegram consulta el estado cada 30 segundos mientras está abierta (en `src/TelegramGame.tsx`). También vuelve a consultar después de las acciones de compra, producción y entrega.

Consecuencia: la reposición no es un cron independiente que se ejecute puntualmente en segundo plano. Se materializa cuando el servidor recibe una consulta de estado. Si el jugador cierra el juego, la reposición pendiente se refleja al volver a consultar el estado.

## 3. Pedidos activos

La inicialización inserta seis pedidos con estos valores:

| Campo | Valor activo |
|---|---:|
| Producto | `BREAD_HOUSE` |
| Cantidad | 1 unidad |
| Recompensa | 25 monedas |
| Pedidos abiertos iniciales | 6 por jugador |
| Reposición | 1 cada 4 horas, si hay espacio |

La interfaz muestra los pedidos que devuelve el servidor; no genera pedidos localmente. La consulta del estado filtra por jugador y por estado `open`, ordena por antigüedad y limita la respuesta a seis.

No se encontró en esta ruta una caducidad automática, penalización por dejar pedidos sin entregar ni botón para descartarlos. La reposición está condicionada a que el número de pedidos abiertos sea inferior a seis.

## 4. Producción activa

La migración `20261211000600_production_pipeline.sql` configura la receta inicial:

| Campo | Valor activo |
|---|---:|
| Receta | `BREAD_HOUSE` |
| Harina por lote | 2.000 g (2 kg) |
| Costo operativo | 8 monedas |
| Duración | 300 segundos (5 minutos) |
| Producto terminado | 1 unidad |
| Trabajos activos máximos | 6 por jugador |
| Paralelismo | 1 trabajo procesándose por jugador |

Los trabajos posteriores quedan en cola y comienzan uno a uno. El servidor calcula los tiempos; al volver el jugador, `refresh_bakery_state` puede completar los lotes vencidos y avanzar la cola usando las marcas de tiempo programadas. No depende de que la pantalla permanezca abierta.

El límite de seis corresponde a trabajos de producción activos (`queued` + `processing`), **no** a pedidos de clientes ni a seis producciones simultáneas. La base impone además un único trabajo `processing` por jugador.

La interfaz de Telegram y `src/lib/api.ts` solo ofrecen actualmente el inicio de `BREAD_HOUSE`. Aunque el backend y el contrato genérico admiten códigos de receta, eso no significa que las nueve recetas ficticias del catálogo estén activas en el juego.

## 5. Entrega, monedas y XP

La entrega se valida en una función transaccional del servidor:

- El pedido debe pertenecer al jugador y seguir abierto.
- El lote debe pertenecer al mismo jugador y estar completado.
- El producto y la cantidad del lote deben coincidir con el pedido.
- Se descuenta una unidad de inventario.
- Se acredita la recompensa de 25 monedas.
- El pedido queda marcado como entregado.
- Una restricción única impide reutilizar el mismo lote en otro pedido.
- La clave de idempotencia protege los reintentos de la misma entrega.

La migración `20261212001200_player_progression_xp.sql` concede **10 XP por pedido entregado**, una sola vez por pedido.

El ciclo actual del pan, cuando la harina se compra, queda así:

| Concepto | Monedas |
|---|---:|
| Entrega de pedido | +25 |
| Operación del lote | −8 |
| Harina (2 kg × 5 monedas/kg) | −10 |
| **Resultado del ciclo con harina comprada** | **+7** |

La harina inicial se entrega como inventario de inicio; por eso los primeros ciclos pueden mostrar +17 monedas de caja antes de reponer harina. Ese efecto inicial no debe confundirse con el margen recurrente.

## 6. Demo de navegador frente a Mini App de Telegram

`src/BrowserBakeryDemo.tsx` es una demo local independiente:

- Guarda la partida en `localStorage`.
- Tiene botones manuales para entregar pan o galletas.
- Usa valores y tiempos reducidos de demostración.
- No implementa el tablero de pedidos de seis espacios ni su reloj de cuatro horas.

La Mini App de Telegram (`src/TelegramGame.tsx`) utiliza la API del servidor para leer pedidos, producir y entregar. Las simulaciones de la economía activa deben basarse en el flujo de Telegram/backend, no en las reglas locales de la demo.

## 7. Qué puede afirmarse y qué no

**Confirmado por código y migraciones de esta rama:**

- Seis pedidos iniciales por jugador.
- Un reloj global de reposición por jugador.
- Un pedido nuevo por vencimiento de cuatro horas, solo si hay espacio.
- Seis trabajos activos de producción como máximo.
- Un horno/proceso de producción por jugador.
- Un lote inicial de pan: 2 kg de harina, 8 monedas operativas, cinco minutos y una unidad.
- Un pedido de pan: una unidad por 25 monedas y 10 XP.
- Producción y entrega validadas por el servidor, con transacciones e idempotencia.

**No confirmado por esta auditoría:**

- Que las migraciones estén aplicadas en el proyecto Supabase remoto o que el backend de producción esté usando exactamente este SHA.
- Cuántos pedidos reales tiene actualmente cada jugador.
- Cuántas entregas realiza una persona en la práctica.
- Que el usuario haya probado todos los casos de concurrencia y reposición en Telegram.
- Que las reglas propuestas para las nueve recetas ficticias estén implementadas.

La auditoría es estática. La prueba SQL `supabase/tests/database/customer_order_board.test.sql` existe y cubre seis pedidos iniciales, idempotencia de inicialización y una reposición que llena un espacio; no se ejecutó en esta revisión.

## 8. Efecto sobre las simulaciones económicas previas

La simulación que asumía seis pedidos completados diarios no describe la regla del backend. Tampoco es correcto usar el escenario de seis espacios con un temporizador individual por espacio.

El modelo documental debe rehacerse con estas reglas reales:
- seis pedidos abiertos al inicio;
- una reposición por jugador cada cuatro horas, si el tablero tiene espacio;
- el jugador debe completar producción y entregar para recibir monedas;
- producción de un solo lote a la vez, con cola de hasta seis trabajos activos;
- los pedidos no entregados permanecen abiertos y ocupan espacio, según el código inspeccionado.

Antes de fijar ingresos mensuales, hay que simular el comportamiento conjunto del reloj, los espacios libres, el tiempo real de producción y la frecuencia de conexión del jugador.

## 9. Próximo paso seguro

Actualizar únicamente la simulación documental de pedidos para reflejar el reloj global por jugador y el límite de seis pedidos abiertos. Mantener las recetas ficticias fuera del juego activo hasta completar su diseño y aprobación. No cambiar código ni aplicar migraciones.
