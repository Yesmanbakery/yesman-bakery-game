# Plan de integración de galletas en el juego conectado

**Versión:** 0.3  
**Estado:** infraestructura genérica parcial implementada y validada en CI; producto galletas aún no habilitado.  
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

La revisión del código de la rama confirmó inicialmente que el backend conectado era específico para pan. Se han añadido partes de infraestructura genérica, pero las siguientes brechas funcionales siguen abiertas:

- `recipe_versions` conserva el campo histórico de harina y ahora puede complementarse con ingredientes versionados.
- `production_jobs` conserva `reserved_flour_grams`; la nueva tabla de consumos por lote permite registrar insumos adicionales.
- `enqueue_production` ahora reserva transaccionalmente los ingredientes declarados en `recipe_ingredients`, mantiene el contrato legado de harina y descuenta el costo operativo una sola vez.
- `refresh_bakery_state` acredita el producto final como inventario en unidades, reutilizable para distintos productos según la receta.
- `refresh_customer_orders` sigue creando pedidos exclusivamente como `BREAD_HOUSE`. La selección y reposición de pedidos de varios productos todavía no está implementada.
- `fulfill_customer_order` ahora devuelve `product_code` y `quantity_after`, conserva `bread_after` por compatibilidad y valida la coincidencia entre el producto del pedido y la salida de la receta.
- `get-bakery-state` devuelve `inventory.items` y ahora añade `outputItemCode` a cada lote consultando la versión de su receta.
- `TelegramGame.tsx` ya etiqueta los lotes por producto, solo ofrece lotes compatibles con cada pedido y calcula cambios de inventario por código de producto. El producto real de galletas aún no se muestra porque no se ha activado su receta ni sus pedidos.

### Infraestructura ya implementada

1. **Ingredientes de receta:** tabla `recipe_ingredients` con clave por receta, versión e ingrediente; la harina de las recetas existentes se migró mediante backfill.
2. **Reservas por lote:** tabla `production_job_inputs` registra los insumos reservados; las reservas históricas y las nuevas reservas de harina se conservan compatibles.
3. **Reserva genérica:** `enqueue_production` usa un procedimiento interno para validar y descontar cada ingrediente de forma transaccional. Si falta un ingrediente, la operación falla sin dejar un lote ni un descuento parcial.
4. **Entrega genérica:** el contrato de entrega devuelve el código del producto y su inventario restante, preservando el campo legado de pan.
5. **Identificación de salida:** el estado del juego expone el producto que genera cada lote, y el cliente restringe la entrega a pedidos del mismo producto.
6. **Pruebas locales:** se cubren reserva de ingredientes distintos de harina, rechazo por inventario insuficiente, entrega de un producto distinto del pan, idempotencia y compatibilidad del campo legado. En el commit `963dfc15b664663483202e6a32ce1db1b5f6cfcd` se amplió la prueba para una receta sintética con dos ingredientes: verifica ambos descuentos, ambos registros de reserva y ledger, y rollback total cuando falta el segundo ingrediente. La ejecución CI `49983345865` terminó correctamente en todas las etapas: pruebas de funciones, tipado Deno, migraciones, base de datos y concurrencia.

### Brechas que todavía deben resolverse

1. **Catálogo de productos:** sembrar `COOKIES_HOME` y su salida solo después de aprobar precio, cantidades, duración, XP y desbloqueo.
2. **Ingredientes reales:** definir los códigos y cantidades aprobadas para harina y kit de galletas. La reserva atómica multiingrediente ya está probada con una receta sintética; falta probar el recorrido completo con el catálogo y balance definitivos.
3. **Pedidos globales:** conservar el máximo de seis pedidos abiertos y el ritmo global de reposición de cuatro horas. Cambiar la selección de producto mediante una regla explícita y versionada; no crear seis pedidos extra por añadir galletas.
4. **Entrega completa:** ampliar las pruebas para cubrir un recorrido integrado de receta genérica, finalización de producción, acreditación de inventario, pedido compatible y entrega. La prueba de entrega genérica existente usa lotes/productos sintéticos precargados; no demuestra todavía el ciclo completo desde enqueue hasta fulfillment.
5. **Compatibilidad:** comprobar jugadores antiguos sin campos ni inventario de galletas; las migraciones deben seguir siendo aditivas.

No activar la receta ni cambiar valores económicos mientras no exista aprobación expresa. La infraestructura genérica puede seguir ampliándose en pruebas locales sin modificar datos remotos.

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
2. Completar pruebas locales de reserva multiingrediente y recorrido integral de producción a entrega.
3. Implementar selección y reposición de pedidos compartidos por producto.
4. Implementar la receta de galletas y los contratos de servidor solo después de la aprobación económica.
5. Integrar la interfaz de Telegram sin alterar la demo local aprobada.
6. Ejecutar CI completa, migraciones y pruebas concurrentes en entorno local.
7. Preparar una preview separada y comprobar que está en estado READY.
8. Solicitar revisión del usuario antes de cualquier despliegue real.

## 6. Criterio de aceptación

Galletas solo se considera integrada cuando la producción, el inventario, los pedidos, la entrega, las recompensas, la persistencia y los reintentos funcionan en el servidor y pasan las pruebas anteriores. Que funcione en la demo del navegador o que compile la interfaz no es suficiente.

**Estado actual:** demo local de navegador probada por el usuario; reserva multiingrediente y entrega genérica parcial validadas en CI (run `49983345865`, commit `963dfc15b664663483202e6a32ce1db1b5f6cfcd`); receta, demanda de pedidos y economía de galletas no activadas; recorrido integrado completo e integración final en Telegram/Supabase pendientes.
