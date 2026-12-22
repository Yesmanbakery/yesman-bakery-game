# YESMAN BAKERY — catálogo técnico de recetas ampliadas v0.1

**Estado:** diseño técnico provisional. No activo en juego ni en economía.  
**Rama:** `feat/recipe-catalog-expansion-v1`  
**Base:** `42a03ef8e2af8bf67fdafe22ec04995008ff2abc` (Preview de navegador preservado).  
**Regla de seguridad:** este documento no cambia UI, datos de jugadores, recetas activas, pedidos, monedas, XP ni despliegues.

## Objetivo

Preparar ocho recetas adicionales, además de Pan de la casa y Galletas caseras. Las cantidades son fórmulas iniciales de lote para simulación y validación; antes de habilitarlas se contrastarán con fichas técnicas de panadería, mermas, rendimiento real y disponibilidad de ingredientes.

## Catálogo propuesto

Todas las cantidades están expresadas en gramos por lote, salvo el resultado, expresado en unidades.

| Código propuesto | Producto | Ingredientes por lote | Rendimiento inicial |
|---|---|---|---:|
| PAN_ALINADO | Pan aliñado | harina 1.000; queso 250; leche 250; huevo 100; azúcar 40; margarina 80; levadura 20; sal 15; agua 250 | 20 |
| PANDEBONO | Pandebono | almidón de yuca 500; almidón de maíz 100; queso costeño 300; cuajada 200; huevo 100; azúcar 20; leche 100 | 20 |
| ALMOJABANA | Almojábana | harina de maíz 400; cuajada 400; queso 200; huevo 100; azúcar 30; leche 100 | 20 |
| PANDEYUCA | Pandeyuca | almidón de yuca 500; queso 350; huevo 100; leche 100; sal 8 | 20 |
| MOGOLLA | Mogolla | harina 1.000; panela 180; margarina 100; huevo 100; levadura 20; sal 15; agua 450; especias 5 | 20 |
| ROLLO_CANELA | Rollo de canela | harina 1.000; leche 450; azúcar para masa 160; huevo 100; margarina 120; levadura 20; sal 15; canela 25; azúcar para relleno 120 | 16 |
| CROISSANT | Croissant | harina 1.000; agua 500; leche 100; margarina/grasas de laminado 500; azúcar 80; levadura 25; sal 20 | 16 |
| BROWNIE | Brownie | chocolate 350; margarina 200; azúcar 300; huevo 200; harina 150; cacao 50; sal 4 | 16 |

**Notas de formulación:** en el rollo de canela, los 280 g de azúcar se dividen en 160 g para la masa y 120 g para el relleno; el catálogo tipado conserva ambas cantidades por separado. Son lotes de prototipo, no recetas industriales certificadas. El queso se debe separar por tipo (costeño, cuajada u otro) porque no tienen el mismo precio ni humedad. En pandebono y pandeyuca, la formulación exacta de almidones y queso requiere validación local. En croissant se debe modelar laminado, reposos y merma; no tratarlo como pan rápido. En brownie se debe validar gramaje de porción y pérdida por horneado.

## Referencias de precios para costeo (COP)

Fuentes recientes disponibles para Pereira/Risaralda:

| Insumo | Referencia | Precio observado | Fecha / mercado |
|---|---|---:|---|
| Harina de trigo | Precio por kg | $4.086/kg | 21 nov 2026, Pereira / Mercasa |
| Azúcar refinada | Precio por kg | $3.563/kg | referencia Pereira, consulta de nov 2026 |
| Huevo blanco AA | Precio por unidad | $500/unidad | referencia Pereira, consulta de nov 2026 |
| Margarina | Precio por kg | $22.568/kg | 7 nov 2026, Risaralda |
| Queso costeño | Precio por kg | $14.250/kg | referencia Pereira, consulta de nov 2026 |
| Yuca | Precio por kg | $2.170/kg | referencia Risaralda, consulta de nov 2026 |

Fuentes:
- Agronegocios, harina de trigo en Pereira: https://www.agronegocios.co/precios/harina-de-trigo/andina/risaralda/pereira
- Agronegocios, margarina en Risaralda: https://www.agronegocios.co/precios/margarina/andina/risaralda
- DANE, SIPSA, boletín semanal 28 nov–4 dic 2026: https://www.dane.gov.co/files/operaciones/SIPSA/bol-SIPSASemanal-28nov04dic-2026.pdf

Los valores anteriores son referencias de mercado y no precios garantizados de compra. La tabla mezcla referencias de mercado mayorista y cotizaciones de Agronegocios; no deben confundirse con precios minoristas ni con una cotización negociada para la panadería.

### Referencias minoristas observadas en Pereira (consulta: 22 dic 2026)

| Insumo | Producto observado | Precio observado | Mercado / unidad |
|---|---|---:|---|
| Leche entera | Colanta UHT, caja 1.000 ml | $6.100/L | Comercio minorista local, Pereira |
| Panela | Panela Matecaña, paquete 1.000 g | $6.200/kg | Comercio minorista local, Pereira |
| Queso costeño | Colacteos Costeño, paquete 500 g | $36.200/kg | Comercio minorista local, Pereira |
| Cuajada | Queso Cuajada La Pureza, paquete 250 g | $27.000/kg | Comercio minorista local, Pereira |

Fuentes de consulta:
- [El Viejo París — leche Colanta entera UHT 1.000 ml](https://elviejoparisvirtual.com/es/categoria/supermercadoviejoparis-leches-liquidas?page=2)
- [El Viejo París — panela Matecaña 1.000 g](https://elviejoparisvirtual.com/es/productos/panela-matecana-atado)
- [El Viejo París — lácteos y quesos, queso costeño Colacteos](https://elviejoparisvirtual.com/es/categoria/supermercadoviejoparis-lacteos-huevos-y-refrigerados?page=5)
- [El Viejo París — cuajada La Pureza 250 g](https://elviejoparisvirtual.com/es/categoria/supermercadoviejoparis-lacteos-huevos-y-refrigerados?page=8)

El comercio informa su sede en Calle 72 #23B-53, Barrio Cuba, Pereira. Estos son precios publicados de venta minorista observados en la consulta, sujetos a cambios y disponibilidad; no son cotizaciones mayoristas ni precios de proveedor de panadería.

### Insumos todavía pendientes

Aún faltan referencias locales verificables y comparables para almidón de yuca, almidón de maíz, levadura, canela, chocolate apto para horneo, cacao, sal, grasa específica de laminado, empaques y energía. También falta confirmar si la panadería compra leche, quesos y panela a estos precios o mediante otro proveedor. No se asignará coste final ni margen a las recetas hasta documentar esas diferencias y las unidades de conversión necesarias.

## Modelo de coste requerido por receta

Para cada lote se calculará:

1. Coste de ingredientes = suma de gramos/unidades × precio unitario documentado.
2. Merma de preparación y horneado = porcentaje medido o justificado por producto.
3. Energía y operación = consumo de horno/tiempo, agua y costes de operación.
4. Mano de obra y cargas = tiempo estándar × coste laboral aplicable, con supuestos documentados.
5. Empaque y comercialización = coste por unidad/lote según presentación.
6. Coste total por lote y coste unitario = coste total / unidades vendibles.
7. Margen y recompensa interna = simulación aparte, sin convertir COP a monedas arbitrariamente.

Cada referencia de precio debe conservar fuente, fecha, ciudad/mercado, unidad, tipo de mercado y vigencia. La economía activa actual no se modifica durante este trabajo.

## Requisitos de implementación

- Conservar `BREAD_HOUSE` y su receta, rendimiento, costes y contratos existentes.
- Conservar las galletas actuales; no sustituir su tutorial ni su estado guardado.
- Añadir códigos nuevos sin reutilizar ni renombrar códigos existentes.
- Ingredientes con unidades normalizadas y validación de stock.
- Reserva de todos los insumos del lote en una sola transacción; si falta uno, no descontar ninguno ni monedas.
- Registrar cada reserva/devolución en ledger con idempotencia.
- Al terminar, acreditar el producto correcto y la cantidad exacta.
- Pedidos solo podrán solicitar productos habilitados; no generar pedidos de recetas inactivas.
- Entrega debe comprobar producto, cantidad, lote completado y recompensa, todo atómico.
- Mantener cola, historial, reintentos y contratos de API existentes.
- Versionar recetas; nunca alterar una versión usada por lotes históricos.
- UI de receta bloqueada/activa debe derivarse de configuración, no de listas duplicadas.
- No modificar visuales 3D aprobados.

## Pruebas obligatorias antes de activar

1. Compatibilidad exacta de Pan de la casa y de partidas existentes.
2. Producción exitosa de cada receta nueva y crédito de inventario correcto.
3. Falta de cada ingrediente: rollback total de insumos, monedas, lote y ledger.
4. Dos solicitudes concurrentes que compiten por el mismo ingrediente.
5. Reintento idempotente de producción y entrega.
6. Cancelación/devolución si el flujo la admite.
7. Pedido de producto equivocado o cantidad insuficiente rechazado.
8. Recompensa no duplicada y ledger conciliado.
9. Cola y orden de lotes preservados.
10. Persistencia tras recarga y compatibilidad con saves antiguos.
11. Costeo reproducible y sin márgenes artificiales.
12. Build, pruebas unitarias, pruebas de base de datos y revisión de regresión.

## Etapas de entrega

- Etapa A: completar precios faltantes y fichas técnicas de lote.
- Etapa B: incorporar catálogo tipado sin conectarlo todavía a la producción activa.
- Etapa C: ampliar backend y pedidos con pruebas sintéticas/locales.
- Etapa D: conectar UI y progresión de forma gradual, sin tocar la experiencia visual aprobada.
- Etapa E: revisión integral y Preview aislado para pruebas del usuario.

**No activar, fusionar ni desplegar** hasta que las pruebas de las etapas correspondientes pasen y el usuario pueda revisar el resultado. El enlace Preview actual no se reemplaza por esta rama.
