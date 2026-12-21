# AUDITORÍA ESTÁTICA DE ECONOMÍA Y COMERCIO — v0.1

**Fecha de revisión:** 17 de diciembre de 2026  
**Rama revisada:** `fix/telegram-resource-feedback-visual-v2`  
**Commit revisado:** `8fdf2c27d3ea8b2a54e0f0676312ab846d70fd82`  
**Método:** lectura estática de migraciones SQL, handlers, API del cliente, pruebas y documentos del repositorio.  
**Alcance:** no se conectó a Supabase remoto, no se consultaron datos de jugadores, no se usaron secretos y no se ejecutaron migraciones ni operaciones económicas.

## 1. Resumen ejecutivo

La rama ya contiene una economía básica de monedas internas con billetera, ledger append-only, inventario, compra de harina, producción, pedidos y recompensa por entrega. La mayor parte de los cambios de saldo se ejecuta en funciones SQL transaccionales y protegidas para el servidor.

La economía implementada todavía es mucho más pequeña que el modelo económico futuro:
- No se encontró una tienda general de mejoras, decoración o cosméticos con compras activas.
- No se encontró un marketplace entre jugadores.
- No se encontró un flujo de venta libre a NPC fuera del sistema de pedidos.
- No se encontró una recompensa de monedas por misión diaria ni por hitos de nivel activa.
- La progresión XP sí existe, pero su recompensa actual es XP, no monedas.

Por tanto, las cifras de saldo de la simulación anterior no representan todavía una economía completa con todas las compras futuras. Son escenarios limitados al ciclo actual de harina, producción y pedidos, más las recompensas por hitos propuestas en el documento de diseño.

## 2. Fuentes de monedas identificadas

### 2.1 Saldo inicial
- La billetera se crea inicialmente en cero.
- `initialize_player_wallet` acredita 120 monedas con operación `starter_grant`.
- La clave `starter-grant-v1` evita acreditar el saldo inicial más de una vez.
- La migración cambia el valor por defecto de la billetera a cero para que el grant quede registrado en el ledger.

### 2.2 Entrega de pedidos
- El tablero crea inicialmente seis pedidos de `BREAD_HOUSE`, cada uno con recompensa de 25 monedas.
- La reposición crea como máximo un nuevo pedido cuando se cumple el intervalo de cuatro horas y hay menos de seis pedidos abiertos.
- La entrega exige un lote completado del mismo jugador y una coincidencia entre el producto/cantidad de la receta y el pedido.
- La entrega descuenta el producto terminado del inventario, acredita 25 monedas y cierra el pedido en una operación transaccional.
- El evento XP se concede al pasar el pedido de abierto a entregado, una sola vez por pedido.

La recompensa de 25 monedas es una entrada bruta del sistema. No equivale al beneficio neto del ciclo porque antes se descuentan los costes de producción y, cuando corresponda, la compra de harina.

## 3. Gastos y sumideros identificados

### 3.1 Coste operativo de producción
- La receta activa inicial `BREAD_HOUSE` utiliza 8 monedas por lote.
- El coste se descuenta al aceptar el lote, no al terminarlo.
- Si la transacción falla por saldo insuficiente, la operación completa se revierte.

### 3.2 Compra de harina
- Precio implementado: 5 monedas por kilogramo.
- Compra permitida: entre 1 y 10 kg por solicitud.
- La compra descuenta monedas y acredita gramos de harina en inventario.
- La operación se registra como `purchase` en el ledger y es idempotente.
- No se encontró otra compra de materiales implementada en esta rama.

### 3.3 Reserva de ingredientes
- La receta inicial usa 2.000 gramos de harina por lote.
- La reserva descuenta harina del inventario al iniciar producción.
- La reserva se registra en el ledger como movimiento de inventario con cero monedas.
- La capa genérica permite reservar varios ingredientes por receta, pero no asigna automáticamente un precio en monedas a cada ingrediente.
- El coste operativo de 8 monedas sigue siendo un cargo monetario separado.

## 4. Inventario y producción

- La inicialización de inventario acredita 12.000 gramos de harina una sola vez.
- La receta inicial `BREAD_HOUSE` produce una unidad por lote, consume 2.000 gramos de harina, cobra 8 monedas y tiene duración configurada de 300 segundos.
- La cola de producción permite hasta seis trabajos activos y procesa un trabajo a la vez por jugador.
- Al completar el trabajo, el servidor acredita el producto terminado y registra un ajuste de inventario con cero monedas.
- La entrega del pedido consume la unidad de producto terminado y registra otro ajuste de inventario con cero monedas.
- El código de pedidos en producción sigue generando pedidos de pan. La prueba sintética de galletas demuestra compatibilidad genérica de base de datos, no que las galletas estén activas en el juego.

## 5. Ledger y controles

La tabla `economy_ledger` registra:
- tipo de operación;
- importe firmado en monedas;
- artículo y variación de cantidad cuando corresponda;
- referencia a trabajo, pedido u operación;
- clave de idempotencia;
- motivo y fecha.

El ledger es append-only: no permite actualizar ni borrar entradas; las correcciones deben hacerse con asientos compensatorios. La billetera impide saldos negativos y bloquea la fila del jugador durante movimientos de monedas. Las funciones transaccionales comprueban claves idempotentes para evitar dobles cobros o créditos.

Importante: no todos los asientos del ledger son movimientos de monedas. Las reservas y los cambios de inventario usan `amount_coins = 0` y `quantity_delta` para registrar unidades físicas ficticias. Para calcular el saldo monetario se suman únicamente los importes de monedas, no las cantidades de inventario.

## 6. Reconciliación del ciclo actual

Bajo la configuración activa del pan:
- Venta por pedido entregado: +25 monedas.
- Coste operativo por lote: −8 monedas.
- Harina por lote: 2 kg.
- Coste de harina cuando se compra: 2 × 5 = −10 monedas.
- Inventario inicial: 12 kg de harina, entregado como recurso inicial sin cargo de monedas.

Esto explica los dos márgenes simplificados:
- Mientras se usa harina inicial gratuita: +17 monedas por ciclo (25 − 8), antes de cualquier otro gasto futuro.
- Cuando se compra harina para reponer cada lote: +7 monedas por ciclo (25 − 8 − 10).

Estos márgenes son una simplificación del ciclo de pan actualmente codificado. No incluyen mejoras, cosméticos, empaques, misiones con monedas, comisiones de marketplace ni otros sumideros no implementados. Tampoco son un pronóstico de ingresos reales.

La compra de harina se puede realizar por lotes de 1 a 10 kg; el gasto de caja ocurre al comprar, aunque el consumo económico de la harina corresponda a varios ciclos. Para una simulación de flujo de caja exacta se debe modelar el tamaño real de cada compra, no imputar siempre una compra exacta de 2 kg por ciclo.

## 7. Progresión y recompensas

- El sistema actual concede 10 XP por pedido entregado, con una restricción única por jugador/pedido.
- El nivel actual se deriva de la fórmula provisional de 100 XP por nivel y no está limitado a 100 en esa migración.
- La propuesta XP v0.3 y las recompensas de 2.100 monedas por hitos de nivel son documentos de diseño; no se encontró código que las active.
- No se encontró una misión diaria activa ni un flujo de recompensa de monedas por misión.
- En consecuencia, las simulaciones de monedas que suman 2.100 monedas de hitos describen un escenario futuro propuesto, no el saldo generado por la implementación actual.

## 8. Compras y comercio no encontrados

En la inspección de las migraciones, endpoints, API del cliente y pruebas:
- No se encontró un catálogo de tienda para hornos, mejoras, muebles, decoraciones o cosméticos comprables.
- No se encontró un endpoint o función de compra general de artículos.
- No se encontró tabla o función de publicaciones, ofertas, reservas de marketplace, órdenes de compraventa entre jugadores ni transferencias de artículos.
- No se encontró una liquidación de pago entre dos billeteras.
- No se encontró comisión de mercado activa.
- No se encontró sistema de devoluciones o disputas de mercado.

Esto significa que el marketplace de Fish Empire que el usuario compartió sigue siendo un diseño futuro y no una función existente.

## 9. Requisitos técnicos que se derivan para el marketplace P2P

El marketplace no se puede implementar encadenando llamadas separadas del cliente para debitar al comprador y acreditar al vendedor. La operación necesita una función SQL de servidor que, dentro de una sola transacción:
1. bloquee y valide la publicación;
2. valide vendedor, comprador, propiedad y cantidad disponible;
3. reserve o retire el artículo del inventario disponible;
4. bloquee las dos billeteras en un orden determinista para evitar deadlocks;
5. compruebe el saldo del comprador;
6. debite al comprador y acredite al vendedor;
7. registre ambos asientos contables con referencias compartidas;
8. transfiera el artículo al inventario del comprador;
9. registre comisión separada si algún día se aprueba;
10. marque la publicación como vendida o parcialmente disponible según la regla elegida.

La transacción debe ser atómica e idempotente. Cancelar una publicación debe devolver el artículo reservado una sola vez. Las compras simultáneas no pueden vender el mismo artículo dos veces.

El helper monetario actual está orientado a movimientos individuales y prohíbe emitir `sale_revenue` directamente desde el RPC genérico; la venta de ese tipo solo se concede mediante entrega de pedidos. Por ello, el mercado P2P requiere una operación transaccional específica y un esquema explícito de asientos comprador/vendedor, no reutilizar sin cambios la función de venta de pedidos.

## 10. Limitaciones de esta auditoría

- Es una revisión estática de archivos de la rama, no una ejecución de base de datos.
- No se consultaron saldos reales de jugadores ni se calculó la suma agregada del ledger.
- No se conectó a Supabase remoto ni se usaron credenciales.
- No se ejecutaron tests en esta revisión.
- El inventario y los saldos reales solo podrán conciliarse con una base de datos de desarrollo autorizada o con datos de prueba locales, nunca suponiendo cifras a partir del código.

## 11. Próximos pasos recomendados

1. Preparar un script/informe SQL de solo lectura para una futura base local de prueba: comparar billetera con suma del ledger por jugador; listar tipos de operación, movimientos, inventario y referencias huérfanas; comprobar duplicados y claves idempotentes.
2. Completar el modelo de costes de cada artículo y futura mejora antes de añadir tiendas o más productos.
3. Diseñar el ledger de transferencias P2P y el esquema de publicaciones en pruebas sintéticas, sin habilitar el marketplace.
4. Solo después de validar el balance, preparar la implementación del marketplace en una rama de trabajo separada o dentro de la rama actual sin tocar producción.
5. Mantener PAN, wallet, conversiones y retiros fuera de esta fase.

## 12. Conclusión

La economía implementada tiene un núcleo transaccional útil para el MVP de panadería ficticia, pero todavía no contiene una economía de comercio entre jugadores ni los sumideros de las futuras tiendas y mejoras. El primer balance completo debe partir del ledger real de una base de pruebas y distinguir los asientos de monedas de los movimientos de inventario. La conversión futura a PAN y los retiros no forman parte de esta auditoría ni pueden deducirse de los saldos internos.
