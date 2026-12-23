# Plan técnico de integración del catálogo de recetas en Telegram Mini App

**Versión:** 0.1  
**Fecha:** 22 de diciembre de 2026  
**Estado:** auditoría y plan; no implementa ni activa recetas.  
**Rama:** `docs/catalogo-recetas-ficticias-v0-1`  
**Proyecto:** únicamente YESMAN BAKERY, juego web / Telegram Mini App.

## 1. Objetivo

Preparar la integración completa de los diez productos del catálogo en la experiencia real de Telegram: catálogo, selección, ingredientes, inventario, compra de insumos, producción, cola, pedidos, entregas y mercado. La implementación deberá conservar el estado actual del juego y ser compatible con la economía ya activa.

La mantecada es la única receta real de este proyecto. Las otras nueve recetas son propuestas ficticias del juego. No importar fórmulas ni datos del software comercial de panaderías ni de otros proyectos.

## 2. Estado confirmado en la rama del juego

Rama revisada: `fix/telegram-resource-feedback-visual-v2`, commit `42a03ef8e2af8bf67fdafe22ec04995008ff2abc`.

### Aplicación Telegram

- `src/TelegramGame.tsx` muestra dos contadores de inventario (pan y galletas) y una única acción «Preparar un lote».
- `src/lib/api.ts` expone `enqueueProduction()`, que fija `recipeCode: "BREAD_HOUSE"` y `recipeVersion: 1`.
- La interfaz identifica galletas para mostrar inventario, pero no tiene selección de receta ni una acción de producción de galletas.
- La entrega de pedidos compara el producto del pedido con el producto del lote; el contrato de backend ya admite productos distintos.

### Backend y base de datos

- La migración inicial registra únicamente `BREAD_HOUSE` versión 1: salida 1 pan, 2.000 g de harina, 8 monedas de operación y 300 segundos.
- El inventario inicial concede únicamente 12.000 g de `WHEAT_FLOUR`.
- El tablero de pedidos crea únicamente pedidos `BREAD_HOUSE`, cantidad 1 y recompensa 25 monedas.
- La migración de ingredientes genéricos crea `recipe_ingredients` y `production_job_inputs`; el RPC genérico reserva los ingredientes declarados en la receta.
- La migración de entrega ya comprueba el producto de salida y la cantidad del lote contra el pedido.
- La función de producción acepta un código y una versión de receta, pero la API cliente actual fija el código de pan.
- El mercado entre jugadores sigue publicando y transfiriendo únicamente `BREAD_HOUSE`.

### Demo de navegador

`src/BrowserBakeryDemo.tsx` tiene un flujo local independiente para pan y galletas. Guarda su propio estado en el navegador y utiliza reglas simplificadas de prueba. No debe tomarse como implementación de Telegram ni como economía del servidor.

## 3. Brechas que impiden activar las diez recetas

1. **Catálogo cliente:** no existe un selector Telegram para las diez recetas ni fichas completas de ingredientes, rendimiento, tiempo y estado de desbloqueo.
2. **Inventario de insumos:** el inventario inicial solo concede harina. Las otras recetas requieren azúcar, margarina, levadura, sal, huevos, leche, queso, fécula, aceite, mermelada, vasos/tapas y otros insumos.
3. **Unidades:** el esquema actual admite únicamente `grams` y `units`. El catálogo incluye ml y un consumo imputado de aceite por lote. No convertir ml a gramos ni inventar densidades; ampliar unidades o aprobar una normalización explícita.
4. **Mantecada:** conservar literalmente «leche/agua» y la esencia aproximada de 60 ml. No elegir leche o agua, ni convertir la cantidad aproximada en una cantidad exacta sin confirmación.
5. **Versionado de recetas:** faltan registros versionados para los otros nueve productos, sus ingredientes y sus salidas. No deben sembrarse hasta resolver las fichas y su costeo.
6. **Economía de recetas:** no se han aprobado costos recurrentes, costos operativos, recompensas, precios, disponibilidad ni desbloqueos para las nuevas recetas.
7. **Pedidos:** la reposición actual solo crea pan. Se necesita una política de mezcla de productos sin aumentar el máximo de seis pedidos ni alterar el reloj global de reposición de cuatro horas sin una decisión específica.
8. **Inventario de salida:** productos por porción, rollo, torta y vasito necesitan códigos y unidades de salida coherentes. Por ejemplo, no asumir si el brazo de reina se almacena como un rollo o como 12 porciones vendibles.
9. **Mercado:** la publicación y compra actual está limitada a pan. No ampliar el mercado hasta definir qué productos y unidades son transferibles.
10. **Estaciones:** churros se fríen, mientras otras recetas se hornean o enfrían. No representar todas las operaciones como un horno sin decidir cómo se reflejarán las estaciones y tiempos de juego.

## 4. Inconsistencias del catálogo que deben resolverse antes de programar

- **Pan de la casa:** la ficha física propone 1 kg de harina y un kit de masa; la simulación económica anterior utilizaba 2 kg de harina. Elegir una sola versión y recalcular.
- **Galletas caseras:** la ficha física propone 500 g de harina y cantidades individuales de ingredientes; la simulación anterior utilizaba 1 kg de harina y un kit agrupado. Elegir una sola versión y recalcular.
- **Mantecada:** el rendimiento confirmado es 92 porciones; «leche/agua» permanece sin resolver y la esencia es aproximada.
- **Brazo de reina y torta:** la receta rinde 12 porciones; falta decidir si el producto inventariable/pedible será una unidad completa o una porción.
- **Churros:** el aceite se definió como consumo imputado por lote, no como inventario reutilizable. Hace falta decidir cómo se reflejará contablemente.
- **Pan calentano, pan de queso y postres:** verificar códigos de inventario y unidad de salida antes de fijar pedidos o precios.

No se deben ocultar estas diferencias mediante valores provisionales en producción real.

## 5. Secuencia técnica propuesta

### Fase A — cerrar datos de diseño (sin código activo)

1. Elegir una versión coherente de las fichas de pan y galletas.
2. Mantener las cantidades conocidas de mantecada sin resolver por cuenta propia sus campos ambiguos.
3. Completar el costeo de ingredientes y operación de cada lote.
4. Definir códigos de inventario, unidad de consumo, unidad de salida y posibilidad de venta por porción.
5. Definir desbloqueos y qué recetas estarán disponibles al inicio.
6. Definir una mezcla de pedidos que conserve el tablero global de seis espacios y el reloj actual, sin subir demanda ni recompensas por defecto.

### Fase B — contrato de datos y pruebas aisladas

1. Diseñar una migración aditiva y reversible para unidades e ingredientes faltantes.
2. Registrar recetas versionadas solo después de aprobar sus fichas y costos.
3. Preparar pruebas de reserva atómica de múltiples ingredientes, inventario insuficiente, cola, idempotencia, finalización y rollback.
4. Preparar pruebas de pedidos por producto, cantidad y recompensa; verificar que un lote no pueda entregarse dos veces.
5. Probar regresión de pan actual, sesiones, inventario inicial, billetera, pedidos y marketplace.
6. Ejecutar todo en entorno local desechable o de pruebas aislado. No conectar Supabase remoto ni ejecutar migraciones remotas en esta fase.

### Fase C — integración Telegram (solo después de superar A y B)

1. Selector y fichas de receta en la sección de producción.
2. Visualización de ingredientes requeridos y disponibles.
3. Abastecimiento de insumos con confirmación de costo.
4. Inicio de producción por código y versión de receta, con idempotencia por receta.
5. Inventario dinámico de todos los productos y estados de cola.
6. Pedidos por producto y entrega transaccional.
7. Mercado ampliado únicamente para productos aprobados.
8. Pruebas reales dentro de Telegram Mini App antes de considerar cualquier despliegue.

## 6. Protecciones obligatorias

- No alterar la partida, inventarios ni monedas existentes.
- No reemplazar la economía activa ni recalcular saldos de jugadores.
- No cambiar la estética aprobada de escenas y pantallas.
- No aumentar el tablero de seis pedidos ni la frecuencia de reposición por añadir recetas.
- No habilitar precios, recompensas o recetas nuevas por el mero hecho de crear registros.
- No importar las 14 fórmulas del otro workbook/proyecto.
- No integrar el PR #59 ni tocarlo.
- No hacer merge, despliegue de producción, cambios remotos de Supabase ni acciones PAN/on-chain.
- La demo de navegador no es sustituto de las pruebas dentro de Telegram.

## 7. Próxima tarea segura

Preparar una matriz de datos de las diez recetas que enumere por producto: código propuesto, ingredientes, cantidad y unidad, rendimiento, unidad de salida, tiempo de juego, costo conocido/desconocido y decisiones pendientes. La matriz debe señalar explícitamente las ambigüedades y no rellenarlas con suposiciones.

**Resultado de esta revisión:** el backend tiene una base parcialmente genérica para recetas y entregas, pero las recetas nuevas no están listas para activarse. Primero deben cerrarse las unidades, las fichas contradictorias y el balance económico; después se puede construir y probar la integración de forma aislada.
