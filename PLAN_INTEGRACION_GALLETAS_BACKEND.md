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

## 3. Cambios técnicos a evaluar

1. **Catálogo de recetas:** añadir un código estable, por ejemplo `COOKIES_HOME`, con versión explícita y cantidades de insumos/salida.
2. **Inventario:** definir códigos de harina, kit y galletas; verificar unidades y conversiones para evitar mezclar kg, gramos, lotes y unidades.
3. **Producción:** extender la operación de inicio de lote para validar y reservar todos los insumos en una transacción.
4. **Finalización:** generar las 20 unidades solo cuando el servidor confirme que terminó el tiempo programado.
5. **Pedidos:** permitir que un pedido identifique el producto solicitado y validar coincidencia exacta entre pedido y lote.
6. **Entrega:** usar una única transacción para consumir inventario, cerrar el pedido y acreditar la recompensa.
7. **Idempotencia:** impedir doble producción, doble entrega y doble recompensa tras reintentos o desconexiones.
8. **Estado del juego:** devolver inventario, producción, pedidos, monedas y progreso desde el servidor; el cliente solo presenta esos datos.
9. **Compatibilidad:** los perfiles existentes deben conservar harina, pan, monedas, XP, pedidos e historial. La nueva receta no debe exigir reiniciar ni migrar datos de jugador manualmente.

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
