# Auditoría técnica — siguiente etapa del prototipo

**Fecha:** 11 de diciembre de 2026  
**Estado:** revisión de lectura; no se modificó el código.

## 1. Estado comprobado del prototipo

La revisión de la rama principal encontró:

- Aplicación React + TypeScript + Vite.
- Interfaz móvil con secciones de panadería, producción e inventario.
- Datos guardados en `localStorage` del navegador.
- Recursos iniciales: 120 monedas y 12 kg de harina.
- Producción actual: un clic descuenta 2 kg de harina y agrega inmediatamente un lote.
- Venta actual: un clic descuenta un lote y acredita 25 monedas.
- No hay actualmente temporizador real de producción.
- No se descuenta el costo operativo de 8 monedas.
- No existe tablero ni regeneración de pedidos.
- No hay servidor, base de datos ni validación de operaciones.
- El prototipo no integra todavía Telegram Mini Apps SDK.

## 2. Diferencia entre prototipo actual y diseño económico

| Función | Prototipo actual | Diseño propuesto |
|---|---|---|
| Producción | Instantánea | 5 minutos por lote, secuencial |
| Costo operativo | No se descuenta | 8 monedas por lote |
| Cola | No existe | Hasta 6 lotes, sujeto a recursos |
| Ventas | Venta directa ilimitada si hay pan | Venta contra pedidos disponibles |
| Pedidos | No existen | Tablero máximo de 6 y recuperación gradual |
| Reloj | No aplica | Marcas de tiempo calculadas por servidor |
| Guardado | LocalStorage | Persistencia en backend por jugador |
| Seguridad | Solo validaciones locales básicas | Operaciones atómicas y validadas en servidor |

## 3. Riesgo principal

No debemos presentar un temporizador guardado únicamente en el teléfono como producción real. El usuario podría cambiar el reloj, editar almacenamiento local, duplicar solicitudes o abrir el juego en varios dispositivos.

La producción, las reservas de harina y monedas, el cierre de lotes, la creación y finalización de pedidos y el saldo deben pasar a ser responsabilidad del backend antes de considerar real el ciclo económico.

## 4. Siguiente arquitectura recomendada

Mantener React + TypeScript + Vite para la interfaz y preparar una capa de servicio que separe la pantalla de las reglas económicas. Antes de activar producción persistente:

1. Definir el esquema de datos: jugador, saldo, inventario, receta, lote en producción, pedido e historial de transacciones.
2. Definir operaciones transaccionales idempotentes: iniciar lote, completar lote, aceptar pedido y entregar venta.
3. Validar identidad de Telegram en el servidor; no confiar en datos de identidad enviados libremente desde el navegador.
4. Configurar el backend y sus políticas de acceso antes de guardar datos reales.
5. Probar solicitudes simultáneas, reintentos, desconexión, reloj incorrecto y doble entrega.
6. Migrar el progreso local solo cuando exista una estrategia explícita y probada; no asumir que el guardado local actual es una cuenta de jugador.

Supabase PostgreSQL y Edge Functions continúan siendo una opción propuesta, no un servicio configurado. No hay que incluir claves, tokens ni secretos en el repositorio.

## 5. Decisión de desarrollo

**No implementar todavía el temporizador o los pedidos únicamente en frontend.** Eso daría una demostración visual, pero no un sistema confiable y contradice el objetivo de evitar duplicaciones y manipulación.

La próxima tarea técnica debe ser diseñar el modelo de datos y las reglas transaccionales del backend. Después se podrá implementar una operación a la vez y probarla. La interfaz actual y su ciclo instantáneo se mantienen intactos hasta que el nuevo flujo esté listo para sustituirlo de forma controlada.

## 6. Pruebas que habilitarán la siguiente prueba del usuario

La siguiente prueba móvil se anunciará cuando exista un flujo de producción que:

- reserve los 2 kg de harina y 8 monedas al iniciar;
- finalice el lote una sola vez después del tiempo previsto;
- sobreviva al cierre y reapertura de la Mini App;
- no dependa del reloj local;
- impida vender antes de completar;
- registre la venta y el pedido una sola vez;
- conserve el saldo y el inventario después de recargar;
- pase pruebas de solicitudes repetidas y simultáneas.

Hasta entonces, el usuario no necesita realizar una nueva prueba manual.
