# Diseño de asignación de pedidos y control de especialización — V0.1

**Fecha:** 22 de diciembre de 2026  
**Proyecto:** YESMAN BAKERY / Telegram Mini App.  
**Rama:** `docs/catalogo-recetas-ficticias-v0-1`  
**Estado:** análisis y propuesta documental; no aprobada ni implementada.

## 1. Problema que se quiere evitar

Las simulaciones anteriores muestran una diferencia importante: los márgenes por lote de prueba son parecidos, pero el tiempo de producción va de 5 a 15 minutos. Si el jugador puede escoger libremente cualquier pedido, puede concentrarse en el producto con mejor relación margen/tiempo y dejar de lado los demás.

Con los parámetros preliminares V0.2:
- Pan de la casa: 7,095 de margen por lote y 5 minutos (1,419 por minuto).
- Torta sencilla: 7,900 de margen por lote y 15 minutos (0,527 por minuto).
- La relación margen/tiempo del pan de la casa es aproximadamente 2,7 veces la de la torta.

Estos números son monedas internas ficticias y tiempos de juego propuestos. No son balance aprobado, costos reales ni una comparación de recetas culinarias. La mantecada es la única receta real del proyecto; las otras nueve son ficticias.

## 2. Restricciones que no deben cambiarse

Cualquier diseño de asignación debe conservar:
- seis espacios globales de pedidos por jugador;
- seis pedidos iniciales una sola vez;
- un reloj global de reposición de cuatro horas;
- como máximo una reposición materializada por consulta de estado;
- ninguna acumulación de reposiciones perdidas;
- un solo trabajo de producción en procesamiento por jugador y hasta seis trabajos activos;
- ninguna recompensa adicional solo por desbloquear una receta;
- ningún aumento de pedidos por tener más recetas desbloqueadas.

La interfaz actual y el backend actual solo ofrecen `BREAD_HOUSE`. Este documento no habilita recetas nuevas ni cambia ese flujo.

## 3. Criterios para evaluar los modelos

Un sistema de pedidos debería cumplir cinco criterios:

1. **Equidad:** jugadores con actividad y progreso comparables deben recibir oportunidades razonablemente comparables.
2. **Variedad:** los diez productos pueden aparecer a lo largo del tiempo sin que una receta domine siempre.
3. **Transparencia:** el jugador debe entender por qué recibió un pedido y qué debe producir.
4. **Sostenibilidad:** ninguna selección o repetición puede multiplicar el margen total de un lote ni crear pedidos extra.
5. **Simplicidad:** el primer MVP debe ser fácil de explicar, probar y auditar.

No conviene optimizar solo el margen por minuto: también importan el costo de insumos, el espacio de inventario, la duración, la presentación física, la dificultad de abastecimiento y el valor de progresión.

## 4. Modelos posibles

### Modelo A — elección completamente libre

El jugador ve productos disponibles y elige cuál pedido aceptar.

**Ventajas:** autonomía y sensación de control.

**Riesgos:** si las recompensas por lote son parecidas, el jugador racional puede elegir siempre la receta más rápida. La demanda se concentra y varias recetas dejan de tener uso. También puede aparecer una ventaja por desbloquear primero el producto con mejor margen/tiempo.

**Evaluación:** no recomendado mientras los valores de margen y duración sean tan distintos.

### Modelo B — asignación aleatoria uniforme

El servidor elige cada pedido al azar entre todos los productos habilitados, con igual probabilidad.

**Ventajas:** sencillo y no permite escoger siempre el producto más rentable.

**Riesgos:** pueden aparecer rachas poco agradables, pedidos repetidos y recetas que exijan ingredientes que el jugador aún no puede comprar. La probabilidad uniforme tampoco refleja necesariamente costos, inventarios o progresión.

**Evaluación:** aceptable para una prueba técnica con catálogo y abastecimiento ya completos, pero necesita controles contra rachas y pedidos imposibles.

### Modelo C — rotación equilibrada por jugador

El servidor mantiene un orden de rotación por jugador y va ofreciendo productos diferentes, evitando repetir uno hasta recorrer el conjunto habilitado.

**Ventajas:** variedad predecible, fácil de auditar y difícil de manipular mediante elección. La distribución se mantiene cerca de equilibrada en ventanas largas.

**Riesgos:** necesita estado persistente de rotación; puede sentirse rígida si un producto no interesa o si faltan sus ingredientes. Requiere una política para desbloqueos y cambios del catálogo.

**Evaluación:** el modelo más fácil de controlar para un primer catálogo estable, siempre que todos los productos de la rotación sean producibles por ese jugador.

### Modelo D — asignación ponderada con protección contra repetición

El servidor elige según pesos de diseño, pero reduce temporalmente la probabilidad de los productos que aparecieron recientemente. Los pesos pueden reflejar variedad y capacidad, no maximizar el pago del jugador.

**Ventajas:** permite dar más presencia a productos sencillos o a los que se quiere enseñar, y ajustar la demanda sin cambiar el número total de pedidos.

**Riesgos:** más difícil de explicar y probar; los pesos pueden introducir sesgos ocultos. Cambios de pesos pueden alterar la economía de jugadores existentes.

**Evaluación:** alternativa flexible para una fase posterior, con pesos versionados y publicados en términos comprensibles.

### Modelo E — elección limitada entre dos o tres opciones

El servidor prepara dos o tres pedidos válidos; el jugador escoge uno y los demás no se convierten en pedidos pendientes.

**Ventajas:** conserva parte de la autonomía sin permitir elegir entre todo el catálogo.

**Riesgos:** aunque las opciones sean limitadas, el jugador puede escoger sistemáticamente la mejor relación margen/tiempo. También hay que definir qué sucede con las opciones descartadas y evitar que se acumulen o se vuelvan a sortear gratuitamente.

**Evaluación:** buena experiencia potencial, pero no es la primera opción mientras el balance sea provisional.

## 5. Comparación resumida

| Modelo | Control de especialización | Autonomía | Complejidad | Riesgo principal |
|---|---|---|---|---|
| A. Libre | Bajo | Alta | Baja | Todos eligen el producto más eficiente |
| B. Aleatorio uniforme | Medio/alto | Baja | Baja | Rachas y pedidos no producibles |
| C. Rotación equilibrada | Alto | Baja | Media | Rigidez y gestión de desbloqueos |
| D. Ponderado anti-repetición | Alto | Baja | Alta | Sesgos difíciles de explicar |
| E. Elección limitada | Medio | Media | Media | Se elige siempre la mejor opción visible |

## 6. Recomendación provisional

Para el primer MVP del catálogo, estudiar el **Modelo C: rotación equilibrada por jugador**, con estas salvaguardas:

1. Solo incluir recetas que el jugador ya haya desbloqueado y pueda abastecer.
2. No incluir una receta hasta que su ficha, unidades, ingredientes, rendimiento, tiempo y costo estén aprobados.
3. Recorrer las recetas habilitadas sin repetir una antes de completar la vuelta, salvo que el conjunto habilitado tenga menos de dos productos.
4. Si una receta no puede producirse por falta de un insumo o por una restricción temporal, no forzarla: saltarla sin perder el turno de forma injusta y registrar la razón.
5. Los pedidos descartados, vencidos o no aceptados no deben crear monedas, XP ni reposiciones extra.
6. Cada pedido ocupa uno de los seis espacios globales y comparte el mismo reloj de cuatro horas.
7. Una producción completa solo puede alimentar la cantidad de pedidos y unidades que realmente contiene el lote.
8. Mantener el margen máximo por lote; nunca repetir el margen completo por cada paquete o porción.
9. La rotación debe ser persistente, idempotente y resistente a consultas repetidas, doble toque y concurrencia.
10. Si se cambia el catálogo o el orden, versionar la regla y no reescribir pedidos ya creados.

Esta recomendación no es una aprobación de producto. Es la opción que mejor controla la especialización con menos arbitrariedad que una tabla de probabilidades.

## 7. Ejemplo ilustrativo de rotación

Si un jugador tuviera los diez productos aprobados y habilitados, una vuelta de rotación incluiría una vez cada uno:

1. Pan de la casa
2. Galletas caseras
3. Pan agridulce
4. Pan calentano
5. Churros
6. Pan de queso
7. Mantecada
8. Brazo de reina
9. Torta sencilla
10. Vasitos de crema

El orden de la lista es solo un ejemplo. No se debe usar este orden literal como orden definitivo ni asumir que los diez productos están activos. El siguiente pedido se asignaría desde el punto siguiente de la rotación. Seis espacios simultáneos no equivalen a seis pedidos diarios; la rotación avanza únicamente cuando el servidor crea un pedido válido.

Para evitar que todos los jugadores tengan exactamente la misma secuencia, se podría asignar un desplazamiento inicial determinista por jugador, generado en el servidor. Esto diversifica el orden sin dar ventaja económica ni requerir aleatoriedad no reproducible.

## 8. Desbloqueos y disponibilidad

La rotación no debe incluir productos que el jugador no pueda usar. Hay dos opciones de progresión:

- **Desbloqueo por hitos de juego:** una receta se incorpora al conjunto cuando el jugador alcanza un hito. No se entrega dinero por desbloquearla.
- **Desbloqueo gradual por etapas:** se agregan pocas recetas al principio y el conjunto crece conforme el jugador aprende a abastecerlas.

No se recomienda que desbloquear más recetas aumente la cantidad total de pedidos, la cadencia de reposición o la recompensa base. El desbloqueo amplía variedad y opciones de producción, no la emisión total.

Si el inventario está temporalmente insuficiente, la asignación debe comprobar disponibilidad de forma segura. No debe reservar ingredientes al crear el pedido salvo que el contrato de producción lo defina expresamente; tampoco debe dejar al jugador con un pedido imposible de completar.

## 9. Pruebas necesarias antes de programar

### Pruebas de distribución
- Simular 10.000 pedidos por jugador para comprobar que la rotación no repite antes de recorrer el conjunto.
- Comparar la frecuencia de cada producto entre jugadores y verificar que el desplazamiento inicial solo cambia el orden.
- Probar incorporación de una receta nueva sin alterar pedidos ya existentes.
- Probar un conjunto de una sola receta y un conjunto con recetas temporalmente no disponibles.

### Pruebas económicas
- Calcular margen total por lote y margen por minuto para cada receta.
- Simular 30 y 90 días con perfiles ocasional, regular y frecuente.
- Comparar la rotación con asignación aleatoria y elección libre.
- Comprobar que la mezcla no supera el presupuesto de margen por lote ni la cantidad física producida.
- Medir si un producto de alto costo bloquea inventario o liquidez de jugadores nuevos.

### Pruebas técnicas
- Idempotencia de creación de pedido y avance de rotación.
- Dos consultas simultáneas en el vencimiento de cuatro horas.
- Reintentos, timeout y doble toque.
- Cancelación y reposición sin saltos ni duplicados.
- Consistencia de la rotación tras cerrar y volver a abrir Telegram.
- Pedidos ya creados conservan su receta y versión aunque cambie el catálogo.

## 10. Datos que faltan para cerrar la decisión

- Qué productos ficticios serán aprobados finalmente.
- Qué recetas podrá producir cada etapa de progreso.
- Qué unidades de salida se guardarán en inventario, especialmente para mantecada, brazo de reina y torta.
- Qué presentaciones y costos de abastecimiento tendrá cada ingrediente.
- Si el usuario quiere que el jugador elija o prefiera descubrir qué pedido llega.
- Si habrá pedidos rechazables o si todos permanecen hasta completarse.

Estas decisiones no deben resolverse inventando detalles de las recetas reales ni importando fórmulas de otros proyectos.

## 11. Conclusión

La elección libre crea el mayor riesgo de especialización en la receta más eficiente. La rotación equilibrada ofrece el control más sencillo para un MVP, mientras que una selección ponderada o una elección limitada podrían explorarse cuando existan datos de uso y un catálogo validado.

La recomendación es continuar primero con una simulación comparativa de los modelos A, B, C y E, sin tocar el juego activo. No se debe implementar aún la rotación ni activar las nueve recetas ficticias.

**Límite:** este documento no aprueba recetas, precios, recompensas, demanda, desbloqueos ni cambios técnicos. No modifica código, UI, partida, marketplace, PAN, Supabase remoto ni despliegue.
