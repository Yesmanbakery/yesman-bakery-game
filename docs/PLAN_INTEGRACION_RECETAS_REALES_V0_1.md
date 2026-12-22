# Plan de integración de las 14 recetas reales — v0.1

**Estado:** análisis técnico; no implementado en producción.  
**Rama:** `feat/recipe-catalog-expansion-v1`.  
**Objetivo:** integrar el recetario sin alterar Pan de la casa, Galletas caseras, partidas guardadas, economía ni el Preview de navegador actual.

## 1. Estado del backend

El esquema ya dispone de:
- `recipe_versions`: versión, producto/cantidad de salida, harina legacy, coste operativo y duración.
- `recipe_ingredients`: insumos por versión, cantidad positiva y unidad `grams` o `units`.
- `production_jobs` y `production_job_inputs`: cola y reservas por lote.
- `player_inventory`, `customer_orders` y `economy_ledger`.

La reserva genérica de insumos ya existe en `reserve_recipe_inputs_internal`; la entrega de pedidos compara el producto y la cantidad producidos con el pedido. El contrato de entrega ya es genérico.

## 2. Bloqueos encontrados

1. **No existe bandera de habilitación.** `enqueue_production` decide disponibilidad por fechas. Una versión con `active_from/active_until` nulos queda disponible inmediatamente.
2. **Los pedidos siguen siendo solo de Pan de la casa.** La inicialización y reposición insertan `BREAD_HOUSE` de forma fija.
3. **No hay recompensa validada por producto.** No copiar el valor por defecto de pedidos a las 14 recetas.
4. **No hay duración real documentada** para los nuevos lotes, aunque el esquema exige `duration_seconds > 0`.
5. **Faltan procedimientos de elaboración** (mezclado, amasado, formado, fermentación, horneado y tiempos).
6. **Hay cantidades pendientes de cotejo:** mantequilla de Pan cortado; agua de tres galletas; tamaño de algunos lotes y nombre del Roscón.
7. **«Al gusto» no es una cantidad reservable.** Rolly y Panochita necesitan una medida reproducible antes de activarse.
8. **La respuesta de encolar es centrada en harina.** Con reservas genéricas, la interfaz debe refrescar el estado completo o recibir el inventario de todos los insumos.

## 3. Diseño recomendado

### 3.1 Habilitación explícita
- Añadir `enabled boolean not null default false` a `recipe_versions`.
- Marcar explícitamente la versión existente de `BREAD_HOUSE` como habilitada para preservar el juego actual.
- Exigir `enabled = true` en `enqueue_production`, además de validar las fechas.
- Mantener las 14 recetas nuevas deshabilitadas por defecto.
- No usar fechas futuras como sustituto de la bandera: podrían activar recetas automáticamente al llegar la fecha.

### 3.2 Unidades e ingredientes
- Normalizar kg a gramos multiplicando por 1.000 y conservar el dato original en el catálogo.
- Huevos se registran en `units`.
- El agua solo se normaliza después de confirmar su unidad; 1 g ≈ 1 ml es una referencia práctica, no reemplaza el cotejo.
- «Al gusto» no se convierte en cero ni en una cantidad inventada.
- Bolsas son empaque y bandejas equipo reutilizable: no se insertan como ingredientes.
- Azúcar de arrastre conserva código distinto al azúcar de masa.
- Grasa/mantequilla y propinato/anti-moho conservan nombres de origen, aunque compartan equivalencias de inventario ya confirmadas.

### 3.3 Versiones y rendimiento
Cada versión habilitada necesita código, versión inmutable, producto de salida, rendimiento medido de paquetes/cajas, ingredientes completos, harina legacy igual a la harina genérica, duración medida, coste operativo y recompensa validada.

La cantidad de salida representa paquetes/cajas vendibles, no piezas individuales. Los rendimientos anotados en el recetario son referencias pendientes de medición y no se activarán como definitivos sin una prueba de lote.

### 3.4 Pedidos y recompensas
- Mantener el comportamiento actual de seis pedidos iniciales y reposición cada cuatro horas hasta aprobar una política nueva.
- Generar pedidos solo para recetas habilitadas, con rendimiento y recompensa validados.
- Mantener la unidad comercial (paquete/caja) en pedidos e inventario.
- El contrato genérico de entrega puede conservarse; ampliar pruebas antes de cambiar su respuesta.

## 4. Compatibilidad obligatoria
- Pan de la casa conserva código, versión, salida, harina, tiempo, coste, pedidos y respuesta.
- Galletas caseras y su guardado no se reemplazan.
- Mantener `reserved_flour_grams` mientras haya clientes/pruebas que dependan de él.
- Los lotes históricos conservan su versión original.
- Deshabilitar una receta impide nuevos lotes, pero no cancela trabajos ya en cola o procesamiento.
- No modificar la UI 3D aprobada ni el enlace de navegador de referencia.

## 5. Pruebas obligatorias
1. Migración desde base vacía y desde esquema actual.
2. `BREAD_HOUSE` continúa habilitada y pasan sus pruebas actuales.
3. Las 14 recetas nuevas quedan deshabilitadas por defecto.
4. Una receta deshabilitada no genera lote ni modifica monedas, inventario, cola o ledger.
5. Una receta habilitada reserva todos los insumos exactamente una vez.
6. Harina legacy y reserva genérica coinciden; no hay doble descuento.
7. Si falta cualquier ingrediente, rollback total de insumos, monedas, lote y ledger.
8. Concurrencia no consume más inventario del disponible.
9. Reintentos idempotentes no duplican reservas ni costes.
10. El lote acredita el producto y rendimiento correctos.
11. Pedido de producto distinto o cantidad excesiva se rechaza.
12. Pedidos automáticos solo contienen productos habilitados y recompensas validadas.
13. Un pedido completado se entrega una sola vez.
14. Inventario genérico, cola, pedidos y guardados sobreviven recargas.
15. Regresión de Pan de la casa y Galletas caseras.

## 6. Secuencia
1. Cotejar fórmulas, rendimientos, unidades y procedimientos.
2. Completar precios de compra reales de Oreganal/Barrancas y del mercado mayorista realmente usado.
3. Crear migración aditiva con `enabled`, preservando Pan de la casa.
4. Sembrar versiones deshabilitadas solo cuando cantidades y rendimiento estén verificados.
5. Adaptar lectura del estado para mostrar recetas disponibles y bloqueadas sin habilitar acciones de producción para borradores.
6. Adaptar pedidos/recompensas después de validar costes y márgenes.
7. Ejecutar pruebas locales de base de datos y CI.
8. Publicar Preview aislada para revisión.
9. Retomar Telegram Mini App después de estabilizar catálogo, backend de pruebas y acceso.

## 7. Restricciones
Este plan no aplica cambios a Supabase remoto ni despliega Edge Functions. No modifica BotFather, SSO, secretos, wallets, TON ni producción. Cualquier migración remota seguirá requiriendo plan de recuperación y aprobación expresa.
