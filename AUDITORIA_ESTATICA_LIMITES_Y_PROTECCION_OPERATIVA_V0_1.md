# Auditoría estática de límites y protección operativa — V0.1

**Fecha:** 23 de diciembre de 2026  
**Proyecto:** YESMAN BAKERY — juego web / Telegram Mini App.  
**Referencia de código:** rama `fix/telegram-resource-feedback-visual-v2`, commit de referencia `42a03ef8e2af8bf67fdafe22ec04995008ff2abc`.  
**Tipo:** lectura estática; no es una prueba de carga, auditoría de producción ni confirmación del estado desplegado.

## 1. Controles confirmados en el código revisado

| Superficie | Límite por jugador | Ventana | Observación |
|---|---:|---:|---|
| Crear sesión Telegram | 5 solicitudes | 10 min | La clave de alcance usa el identificador Telegram validado. |
| Consultar estado de panadería | 60 solicitudes | 60 s | Se aplica después de resolver la sesión. |
| Encolar producción | 20 solicitudes | 60 s | Se aplica después de resolver la sesión. |
| Entregar pedido | 20 solicitudes | 60 s | Se aplica después de resolver la sesión. |
| Comprar harina | 10 solicitudes | 60 s | Se aplica después de resolver la sesión. |
| Marketplace: listar | 30 solicitudes | 60 s | Contador independiente por acción. |
| Marketplace: publicar | 10 solicitudes | 60 s | Contador independiente por acción. |
| Marketplace: cancelar | 20 solicitudes | 60 s | Contador independiente por acción. |
| Marketplace: comprar | 20 solicitudes | 60 s | Contador independiente por acción. |

La función SQL `consume_rate_limit` usa ventanas fijas y bloqueo transaccional para actualizar cada contador de forma atómica. El backend calcula un SHA-256 del alcance lógico, por ejemplo `enqueue:<playerId>`; no usa direcciones IP como identidad de jugador. La tabla de contadores no es accesible para roles públicos y la función RPC queda restringida al rol de servicio.

La creación de sesiones también tiene un límite de cinco sesiones activas por jugador: la función revoca las vencidas y conserva las cuatro más recientes antes de insertar la nueva. Esto limita sesiones simultáneas; no identifica dispositivos físicos ni demuestra que sean cinco personas distintas.

La limpieza de metadatos de seguridad está acotada a 1.000 sesiones antiguas y 1.000 contadores por invocación. La migración define la función, pero esta lectura no confirma que exista un cron o proceso programado que la invoque.

## 2. Límites y riesgos que siguen abiertos

1. **No se encontró un circuit breaker global en las superficies revisadas.** Los contadores son por jugador y acción; no limitan el volumen agregado del servicio, la base de datos ni el coste total.
2. **No se confirmó un presupuesto operativo global** para llamadas, trabajos de producción, consultas o gasto externo.
3. **El rate limit no sustituye protección de capacidad.** Un gran número de jugadores legítimos podría superar la capacidad aunque cada uno respete su límite individual.
4. **La cobertura revisada no demuestra que todos los endpoints futuros o auxiliares tengan el mismo control.** Cada nueva función debe declarar autenticación, límite, coste y comportamiento ante fallo del servicio de límites.
5. **La limpieza existe como función acotada, pero el disparador programado no quedó demostrado.**
6. **No se midieron tasas reales ni se ejecutaron pruebas de carga.** Los valores de la tabla describen constantes del código, no umbrales validados para producción.

## 3. Recomendación documental

Antes de habilitar más jugadores o nuevas funciones económicas, preparar una política de protección en capas que conserve límites por jugador y agregue métricas/umbrales globales de capacidad, cola, errores, latencia y coste. Definir alertas y un modo de degradación seguro antes de considerar un circuit breaker. No usar IP para identificar o bloquear jugadores ni penalizar familias que compartan conexión.

Los umbrales globales deben derivarse de mediciones y pruebas controladas, no inventarse en esta auditoría. Cualquier instrumentación, cambio de código, configuración de producción o prueba de carga requiere una autorización y un plan separados.

## 4. Límites de ejecución

Esta auditoría solo leyó archivos de la rama de referencia. No se modificó código, UI, base de datos, partida ni rama preview. No se consultó Supabase remoto, no se ejecutó SQL, prueba unitaria, prueba de carga ni migración. No se cambió CI, no hubo merge ni despliegue; no se tocó PAN ni PR #59.

**Conclusión:** existen controles atómicos por jugador/acción y un tope de sesiones activas, pero no equivalen a límites globales ni a un circuit breaker. La protección operativa global sigue pendiente de diseño, métricas y validación.
