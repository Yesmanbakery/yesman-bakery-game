# Plan de integración de galletas en el juego conectado

**Versión:** 0.1  
**Estado:** planificación técnica; no implementada.  
**Base:** rama `fix/telegram-resource-feedback-visual-v2`.  
**Objetivo:** trasladar el segundo producto desde la demo local del navegador al juego conectado de Telegram sin duplicar economías ni afectar partidas existentes.

## 1. Alcance y límites

La producción de galletas ya puede probarse en `BrowserBakeryDemo`, que guarda datos exclusivamente en el navegador. Esta demo no demuestra que la receta funcione en Telegram ni en Supabase.

La integración real queda bloqueada hasta aprobar expresamente los valores económicos definitivos: cantidad por lote, harina, kit complementario, costo operativo, precio/recompensa, XP, tiempo, disponibilidad de pedidos y regla de desbloqueo.

No conectar ni modificar Supabase remoto durante esta etapa. No cambiar secretos, datos de jugadores, economía activa ni publicar la Mini App.

## 2. Comportamiento funcional que debe conservarse

- Una receta de galletas produce un lote de 20 unidades.
- La receta requiere harina y un kit complementario.
- El costo operativo se descuenta una sola vez al iniciar la producción.
- Los insumos se reservan en servidor al aceptar el lote; no basta con validarlos en el cliente.
- El tiempo y la finalización los determina el servidor.
- Un lote terminado solo puede satisfacer un pedido compatible y una sola vez.
- La entrega descuenta el inventario correcto y acredita monedas/XP una sola vez, dentro de una transacción.
- La interfaz informa cada recurso descontado o ganado y los saldos/totales actualizados.
- La demanda de galletas comparte el límite global de pedidos; no crea una cola adicional.

## 3. Auditoría del backend actual y cambios necesarios

La revisión del código de la rama confirma que el backend conectado todavía es específico para pan. Los siguientes puntos son brechas reales, no cambios ya implementados:

- `recipe_versions` solo describe harina, costo operativo y producto de salida; no tiene una relación genérica de ingredientes complementarios.
- `production_jobs` reserva únicamente harina (`reserved_flour_grams`) y costo operativo. No puede reservar el kit de galletas.
- `enqueue_production` solo descuenta harina y monedas; no valida ni descuenta un kit.
- `refresh_bakery_state` acredita el producto final como inventario en unidades, lo cual es reutilizable si se parametriza por receta.
- `refresh_customer_orders` crea los seis pedidos iniciales y las reposiciones exclusivamente como `BREAD_HOUSE`.
- `fulfill_customer_order` ya comprueba que la receta coincida con el producto del pedido y consume el inventario correspondiente, pero su contrato de respuesta expone `bread_after` y el cliente lo interpreta como pan.
- `get-bakery-state` devuelve `breadUnits` como campo dedicado y también `inventory.items`, por lo que el inventario genérico ya tiene una base aprovechable.
- `TelegramGame.tsx` muestra solo pan, etiqueta los trabajos como pan y bloquea entregas según `breadUnits`; debe pasar a leer el producto del pedido/lote y el inventario por código.

### Diseño técnico recomendado (aún no aplicado)

1. **Ingredientes de receta:** añadir una tabla hija versionada, por ejemplo `recipe_ingredients(recipe_code, recipe_version, item_code, quantity, unit)`. Mantener `flour_grams` temporalmente para compatibilidad de la receta de pan existente, o migrarla de forma controlada cuando las pruebas demuestren equivalencia.
2. **Reserva de insumos:** añadir una tabla de consumos reservados por lote, por ejemplo `production_job_inputs(job_id, item_code, quantity, unit)`, o una estructura equivalente con restricciones y claves foráneas. El procedimiento de producción debe bloquear y descontar cada recurso de forma transaccional.
3. **Catálogo de productos:** sembrar `COOKIES_HOME` y su producto de salida solo después de aprobar precio, cantidades, duración, XP y desbloqueo. No codificar valores económicos provisionales como definitivos.
4. **Pedidos globales:** conservar el máximo de seis pedidos abiertos y el ritmo global de reposición de cuatro horas. Cambiar la selección de producto mediante una regla explícita y versionada; no crear seis pedidos extra por añadir galletas.
5. **Entrega genérica:** conservar la validación transaccional existente y devolver `productCode`, `quantityAfter` y recompensa/saldo confirmados, evitando campos exclusivos de pan.
6. **Estado e interfaz:** representar el inventario por `item_code`; mostrar galletas y kits sin quitar el pan. Cada lote y pedido debe mostrar el producto correcto y solo ofrecer combinaciones compatibles.
7. **Compatibilidad:** hacer migraciones aditivas, mantener códigos y datos actuales, y comprobar jugadores antiguos sin registros de ingredientes de galletas.

No conviene implementar todavía la migración: los valores económicos y la regla de mezcla de pedidos siguen sin aprobación. La estructura genérica sí puede diseñarse sin tocar datos remotos.

## 4. Pruebas obligatorias antes de habilitarlo

- Producción válida con todos los insumos.
- Rechazo por harina insuficiente, kit insuficiente o monedas insuficientes.
- Dos solicitudes simultáneas que intentan gastar el mismo kit o harina.
- Reintento con la misma clave de idempotencia después de una respuesta perdida.
- Rechazo de lote aún no terminado.
- Rechazo de lote de pan para pedido de galletas y viceversa.
- Rechazo de doble entrega del mismo lote.
- Verificación de que una entrega acredita exactamente una recompensa.
- Límite global de pedidos compartido por todos los productos.
- Recarga, desconexión y reapertura sin duplicar ni perder recursos.
- Perfil antiguo sin campos de galletas y perfil nuevo.
- Pruebas de interfaz en móvil y escritorio, incluyendo progreso y mensajes de saldos.

## 5. Secuencia segura de trabajo

1. Aprobar el balance económico y la regla de desbloqueo.
2. Revisar el esquema actual de recetas, inventario, producción y pedidos para reutilizar las transacciones existentes.
3. Implementar primero pruebas locales de base de datos y funciones.
4. Implementar funciones de servidor y contratos API.
5. Integrar la interfaz de Telegram sin alterar la demo local aprobada.
6. Ejecutar CI completa, migraciones y pruebas concurrentes en entorno local.
7. Preparar una preview separada y comprobar que está en estado READY.
8. Solicitar revisión del usuario antes de cualquier despliegue real.

## 6. Criterio de aceptación

Galletas solo se considera integrada cuando la producción, el inventario, los pedidos, la entrega, las recompensas, la persistencia y los reintentos funcionan en el servidor y pasan las pruebas anteriores. Que funcione en la demo del navegador o que compile la interfaz no es suficiente.

**Estado actual:** demo local de navegador probada por el usuario; integración en Telegram/Supabase pendiente y no habilitada.
