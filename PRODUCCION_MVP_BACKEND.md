# Producción del MVP — especificación backend

**Estado:** funciones SQL y Edge Function añadidas a la rama; pendientes de validación completa en CI. No están desplegadas ni conectadas a la interfaz.

## Objetivo

Mover la producción desde el navegador a operaciones transaccionales de Supabase. El navegador solo solicita acciones y muestra el tiempo; nunca decide saldos, cantidades, tiempos ni resultados.

## Receta inicial de referencia

| Dato | Valor provisional |
|---|---:|
| Producto | Pan de la casa |
| Código interno | `BREAD_HOUSE` |
| Versión | 1 |
| Harina por lote | 2.000 g |
| Costo operativo | 8 monedas |
| Duración | 300 segundos |
| Inventario inicial | 12.000 g de harina |
| Capacidad de cola | 6 lotes |

Estos valores corresponden al modelo provisional aprobado para las pruebas del MVP. No representan todavía un balance económico definitivo.

## Reglas de inicio de producción

1. La Edge Function identifica al jugador a partir de una sesión opaca vigente; nunca acepta un `player_id` enviado libremente como identidad.
2. La base de datos bloquea la fila del jugador para serializar sus solicitudes de producción.
3. Antes de agregar un lote, se actualiza el estado de la cola usando la hora del servidor.
4. Se comprueban jugador activo, receta vigente, capacidad de cola, harina y saldo.
5. La harina se descuenta y el costo operativo se registra en el ledger en la misma transacción que crea el trabajo.
6. La primera tarea pasa a `processing`; las siguientes quedan `queued` con posiciones consecutivas.
7. La clave de idempotencia evita que repetir una solicitud cree o cobre un segundo lote.
8. Una clave reutilizada con una receta diferente se rechaza.

## Reglas de finalización

1. Una operación de actualización consulta la hora del servidor y detecta los trabajos cuyo `ready_at` ya llegó.
2. Cada trabajo se marca como completado una sola vez.
3. El producto terminado se suma al inventario y se registra en el ledger.
4. La siguiente tarea comienza usando el final programado de la anterior. Así el horno continúa trabajando aunque el jugador cierre Telegram.
5. Si el jugador regresa después de varias duraciones, la actualización puede completar varios lotes consecutivos sin duplicar productos.
6. Ningún producto puede venderse antes de estar completado y disponible en inventario.
7. La venta continúa pasando exclusivamente por la entrega de un pedido válido.

## Límites de seguridad

- Las operaciones se ejecutan en funciones SQL `SECURITY DEFINER` y Edge Functions confiables.
- El rol de servicio no debe modificar directamente inventario, billetera, ledger, producción ni pedidos.
- Los importes y tiempos se calculan en el servidor.
- Las claves de idempotencia se validan y quedan vinculadas al jugador.
- El ledger es de solo inserción; las correcciones se hacen mediante movimientos compensatorios.
- La integración de producción con la interfaz no se inicia hasta que las pruebas de transacciones, cola y progreso offline pasen en CI.

## Criterios de aceptación

- No se inicia una producción sin harina o monedas suficientes.
- No se aceptan más de seis trabajos activos por jugador.
- Dos solicitudes simultáneas no pueden gastar los mismos recursos.
- Un reintento idéntico devuelve el trabajo existente sin nuevo débito.
- Un reintento con datos diferentes se rechaza.
- El primer trabajo comienza inmediatamente; el resto espera su turno.
- El progreso continúa con la aplicación cerrada.
- Cada lote completado agrega exactamente una unidad al inventario.
- Ningún trabajo puede completar dos pedidos.
- Los usuarios no pueden alterar inventario, saldo, tiempo ni estado desde el navegador.

## Implementación por etapas

1. Sembrar la receta inicial y construir la función transaccional de encolado.
2. Construir la actualización de cola y finalización offline.
3. Añadir pruebas de capacidad, recursos, idempotencia, secuencia, concurrencia y duplicación.
4. Exponer las operaciones mediante Edge Functions autenticadas por sesión.
5. Solo después conectar la pantalla de Producción del prototipo.
