# Reconciliación de SKU y propuesta preliminar de paquetes — V0.1

**Fecha:** 23 de diciembre de 2026  
**Proyecto:** YESMAN BAKERY, juego web / Telegram Mini App.  
**Rama auditada:** `fix/telegram-resource-feedback-visual-v2`, commit `42a03ef8e2af8bf67fdafe22ec04995008ff2abc`.  
**Rama documental:** `docs/catalogo-recetas-ficticias-v0-1`.  
**Alcance:** lectura estática de todo el árbol del commit estable (190 entradas), migraciones, handlers, cliente Telegram, demo de navegador y pruebas SQL/JS relevantes.

> Este documento no registra ingredientes nuevos ni activa recetas. Las cantidades de paquetes sugeridas son hipótesis de diseño para simular usabilidad y abastecimiento; no son tamaños comerciales reales ni precios. Las monedas son ficticias e internas. No son COP ni PAN.

## 1. Resultado de la reconciliación

### 1.1 Catálogo de producción real en el backend

| Código / entidad | Estado confirmado | Evidencia y límite |
|---|---|---|
| `WHEAT_FLOUR` | SKU de inventario confirmado | La dotación inicial crea 12.000 g. El endpoint de compra acredita este mismo SKU. Las reservas genéricas lo consumen como ingrediente. |
| `BREAD_HOUSE` | Receta y producto histórico confirmados | Receta versión 1: salida `BREAD_HOUSE` × 1; requiere 2.000 g de `WHEAT_FLOUR`; operación 8 monedas; duración 300 s. Se conserva sin cambios. |
| `BREAD_HOUSE` en marketplace | Único artículo comerciable confirmado | La migración registra solo este producto en `marketplace_tradeable_items`; el handler de publicación rechaza cualquier `itemCode` distinto de `BREAD_HOUSE`. |
| `COOKIES_HOME` | Código de demo local, no receta activa del backend | `src/BrowserBakeryDemo.tsx` lo simula con localStorage y un `cookieKits` abstracto. El cliente Telegram muestra un contador y una etiqueta, pero su función `enqueueProduction()` envía siempre `BREAD_HOUSE` versión 1. No hay receta backend `COOKIES_HOME` en las migraciones. |
| `COOKIE_BUTTER`, `COOKIE_SUGAR` | SKU de fixtures de prueba solamente | Se insertan en pruebas SQL sintéticas para demostrar reserva multiingrediente. No son catálogo activo ni semillas de jugadores. |
| `TEST_COOKIE_FLOW`, `TEST_MULTI_INPUT` | Recetas/productos de fixtures de prueba solamente | Se crean dentro de transacciones de tests para validar producción, reservas y entrega. No deben promoverse a catálogo. |
| Otros ingredientes de las nueve recetas | Candidatos documentales, no confirmados como SKU de producción | En el árbol completo de 190 entradas no aparece un archivo de seed/catálogo que los registre. Las migraciones revisadas tampoco los insertan. La búsqueda del árbol es completa para este commit, aunque el comportamiento puede cambiar en código futuro. |

### 1.2 Qué soporta ya la arquitectura

- El inventario acepta cualquier `item_code` de texto, pero su unidad está restringida a `grams` o `units`.
- Las cantidades de `recipe_ingredients` y `production_job_inputs` son enteras y positivas; sus unidades también están restringidas a `grams` o `units`.
- Las pruebas existentes demuestran que una receta sintética puede reservar dos ingredientes distintos, descontarlos de inventario y revertir toda la operación si falta un ingrediente posterior.
- La producción genérica lee `recipe_ingredients`, pero la migración inicial solo registra la receta histórica `BREAD_HOUSE` y su requisito de harina.
- El cliente Telegram llama una función que codifica `BREAD_HOUSE` y versión 1; no permite seleccionar una receta nueva.
- La compra de harina es un flujo específico para `WHEAT_FLOUR`, no un sistema genérico de compra de ingredientes.
- El marketplace tiene catálogo comerciable separado y whitelist en el handler. No basta con insertar un SKU en inventario para hacerlo comerciable.

**Conclusión:** hay una base reutilizable de inventario y reserva multiingrediente, pero faltan catálogo de recetas aprobado, altas de SKU, abastecimiento multiingrediente, unidades ml y selección de receta en la experiencia Telegram. No es correcto decir que las nueve recetas estén ya integradas.

## 2. Clasificación de SKU candidatos

Estados:
- **Existente en backend:** hay evidencia de uso operativo en migraciones/handlers.
- **Solo fixture:** aparece únicamente en pruebas sintéticas.
- **Candidato no registrado:** se necesita verificar/aprobar y después dar de alta.
- **Pendiente de decisión:** la identidad o forma de inventario aún no está cerrada.

| Insumo / código candidato | Unidad deseada | Estado | Recetas candidatas que lo usan | Observación |
|---|---|---|---|---|
| Harina de trigo — `WHEAT_FLOUR` | grams | Existente en backend | Pan de casa, galletas, agridulce, calentano, churros, pan de queso si se confirma en ficha, brazo, torta | Mantener el código canónico. No crear un segundo SKU de harina de trigo. |
| Azúcar blanca — `WHITE_SUGAR` (provisional) | grams | Candidato no registrado | Galletas, pan agridulce, churros, brazo, torta, vasitos | Confirmar código definitivo y si azúcar de cobertura es el mismo insumo. |
| Margarina — `MARGARINE` (provisional) | grams | Candidato no registrado | Pan de casa, galletas, agridulce, calentano, churros, pan de queso, torta | No usar `COOKIE_BUTTER`: ese código es fixture de test y no es equivalente confirmado a margarina. |
| Huevos — `EGG` (provisional) | units | Candidato no registrado | Galletas, agridulce, calentano, pan de queso, brazo, torta | La cantidad es por unidades enteras. |
| Polvo de hornear — `BAKING_POWDER` (provisional) | grams | Candidato no registrado | Galletas, calentano, pan de queso, brazo, torta | Mantenerlo distinto de levadura. |
| Sal — `SALT` (provisional) | grams | Candidato no registrado | Pan de casa, galletas, agridulce, calentano, churros, pan de queso | Un SKU común si la ficha no diferencia tipo. |
| Agua — `WATER` (provisional) | ml | Pendiente de unidad y política | Pan de casa, agridulce, churros | Decidir si se inventaría y compra, o si se trata como servicio/costo operativo. No crear un paquete todavía. |
| Leche — `MILK` (provisional) | ml | Candidato no registrado; bloqueado por ml | Calentano, pan de queso, torta, vasitos | Requiere ml y política de compra/paquete. |
| Harina de maíz precocida — `PRECOOKED_CORN_FLOUR` (provisional) | grams | Candidato no registrado | Pan calentano | No confundir con harina de trigo ni fécula de maíz. |
| Almidón de yuca — `CASSAVA_STARCH` (provisional) | grams | Candidato no registrado | Pan de queso | No confundir con fécula de maíz. |
| Queso rallado — `GRATED_CHEESE` (provisional) | grams | Candidato no registrado | Pan calentano, pan de queso | Puede compartirse como SKU si ambas fichas usan el mismo producto de inventario. |
| Levadura seca — `DRY_YEAST` (provisional) | grams | Candidato no registrado | Pan de casa, pan agridulce | No confundir con polvo de hornear. |
| Esencia de vainilla — `VANILLA_ESSENCE` (provisional) | ml | Candidato no registrado; bloqueado por ml | Galletas, brazo, torta | Aplicar solo donde la ficha dice vainilla. No asumir que la esencia aproximada de la mantecada es vainilla. |
| Mermelada — `JAM` (provisional) | grams | Candidato no registrado | Brazo de reina | Confirmar si el producto es un SKU genérico o si el sabor importa para el juego. |
| Fécula de maíz — `CORN_STARCH` (provisional) | grams | Candidato no registrado | Vasitos de crema | SKU distinto de almidón de yuca y harina de maíz. |
| Galleta triturada — `CRUSHED_COOKIE` (provisional) | grams | Pendiente de decisión | Vasitos de crema | Decidir si se compra lista o se fabrica como producto intermedio. No usar los fixtures `COOKIE_SUGAR`/`COOKIE_BUTTER`. |
| Azúcar pulverizada — `POWDERED_SUGAR` (provisional) | grams | Pendiente de decisión | Brazo de reina | Resolver si es artículo separado o una transformación/variante del azúcar blanca. |
| Aceite de fritura — sin código todavía | Sin unidad definida | Pendiente de decisión | Churros | La ficha actual lo imputa como costo de un lote. No inventar ml ni descontarlo de inventario sin decisión. |
| Juego de vaso+tapa — `CUP_AND_LID_SET` (provisional) | units | Candidato no registrado | Vasitos de crema | Mantenerlo como juego indivisible si se aprueba la presentación de 12 unidades. |

Los nombres en inglés entre paréntesis son **propuestas de código**, no códigos que ya existan. Antes de cualquier migración se debe comprobar unicidad y adoptar un registro maestro de SKU.

## 3. Propuesta preliminar de paquetes para simular

Esta tabla propone tamaños de juego para probar frecuencia de compra, sobrantes y accesibilidad. No establece precios. No afirma que sean empaques comerciales reales.

| SKU candidato | Paquete de prueba propuesto | Motivo de diseño | Bloqueo previo |
|---|---:|---|---|
| `WHEAT_FLOUR` | 1 kg y 5 kg (ya visibles en Telegram) | Reutilizar presentaciones conocidas; el endpoint actual acepta compras de 1 a 10 kg a 5 monedas/kg. | Ninguno para el flujo actual; no cambiarlo en esta fase. |
| `WHITE_SUGAR` | 500 g | Tamaño pequeño que permite probar consumo compartido entre varias recetas sin acumular demasiado. | Aprobar SKU y política de azúcar de cobertura. |
| `MARGARINE` | 500 g | Paquete de referencia para varios lotes; permite observar sobrantes. | Confirmar SKU y que todas las fichas usan margarina. |
| `EGG` | 6 unidades | Presentación simple que permite probar recetas de 1, 2 y 6 huevos. | Confirmar SKU y compra por unidad. |
| `BAKING_POWDER` | 50 g | Permite varios lotes pequeños sin fraccionar el paquete. | Confirmar SKU. |
| `SALT` | 100 g | Insumo compartido y de consumo bajo por lote. | Confirmar SKU. |
| `MILK` | 1.000 ml | Permite probar una receta de 300–450 ml y dos compras para cubrir 1.500 ml de vasitos. | Habilitar ml y decidir compra de líquidos. |
| `PRECOOKED_CORN_FLOUR` | 1 kg | Paquete de prueba suficiente para un lote de calentano con sobrante. | Confirmar SKU. |
| `CASSAVA_STARCH` | 1 kg | Paquete de prueba para pan de queso; el sobrante sirve para medir acumulación. | Confirmar SKU. |
| `GRATED_CHEESE` | 500 g | Cubre un lote de calentano o pan de queso, con sobrante pequeño. | Confirmar SKU compartido. |
| `DRY_YEAST` | 50 g | Paquete pequeño para múltiples lotes de pan. | Confirmar SKU. |
| `VANILLA_ESSENCE` | 50 ml | Permite simular varias recetas de 5–10 ml sin exigir compras frecuentes. | Habilitar ml y confirmar vainilla en cada ficha. |
| `JAM` | 250 g | Coincide con el consumo documentado de un lote de brazo de reina. | Confirmar producto/SKU. |
| `CORN_STARCH` | 500 g | Evita que un lote de 120 g obligue a comprar una cantidad excesiva. | Confirmar SKU. |
| `CRUSHED_COOKIE` | 250 g | Tamaño de prueba para consumo de 180 g por lote. | Decidir compra lista o fabricación intermedia. |
| `CUP_AND_LID_SET` | 12 juegos | Coincide con el rendimiento propuesto de 12 vasitos. | Aprobar SKU indivisible y presentación. |
| Azúcar pulverizada | No fijar paquete todavía | Evitar duplicar azúcar blanca hasta resolver si es un SKU distinto. | Decisión de identidad/transformación. |
| Agua | No fijar paquete todavía | Puede ser recurso de servicio/operación en vez de inventario comprable. | Decidir política de agua y ml. |
| Aceite de churros | No fijar paquete todavía | Evitar convertir un costo imputado por lote en un insumo medido sin consumo físico definido. | Decidir imputación frente a inventario. |

### 3.1 Modelo de compra recomendado para comparar

Simular dos alternativas antes de elegir:

**Modelo A — compra por insumo**
- Cada paquete acredita un único SKU/unidad al inventario.
- El jugador compra solo lo que necesita.
- Permite compartir insumos entre recetas.
- Requiere un endpoint genérico con lista permitida de SKU, precio y versión del paquete en servidor, límite de compra, idempotencia y ledger atómico.

**Modelo B — kit de receta por lote**
- Un kit contiene las cantidades exactas de ingredientes de una receta aprobada.
- La compra acredita cada ingrediente al inventario, no un “kit” abstracto consumido en producción.
- Reduce fricción inicial y facilita comenzar una receta.
- Requiere expandir el kit en varios movimientos de inventario dentro de una sola transacción, con precio y versión fijados en servidor.
- No debe sustituir el inventario por ingrediente ni esconder sobrantes.

**Recomendación para simulación:** usar el Modelo A como referencia de economía y comparar el Modelo B como ayuda opcional de onboarding. No implementar ninguno todavía. El kit no debe ofrecer un descuento implícito; cualquier diferencia de precio se debe simular y justificar.

## 4. Contrato técnico mínimo que faltaría para abastecimiento genérico

1. Catálogo maestro de insumos: `item_code`, nombre visible, unidad, estado habilitado y precisión admitida.
2. Catálogo de paquetes versionado: `package_code`, lista de SKU/cantidades, precio en monedas internas, límites y disponibilidad.
3. Compra validada en servidor: el cliente envía solo `package_code`, cantidad e idempotency key; nunca determina precio, SKU ni cantidad acreditada.
4. Operación atómica: validar paquete y versión, fondos, límites y overflow; descontar saldo; acreditar todos los ingredientes; registrar movimientos de ledger; confirmar una sola vez.
5. Reintento idempotente: misma clave y mismos parámetros devuelve el resultado anterior; misma clave con parámetros distintos se rechaza.
6. Concurrencia y rollback: dos compras simultáneas no pueden gastar el mismo saldo; cualquier fallo revierte saldo, inventario y ledger.
7. Unidades: cantidades enteras para grams/units y una decisión explícita sobre ml; no convertir ml a gramos por conveniencia.
8. Observabilidad: mostrar al jugador contenido, cantidades, unidad, precio total y saldo restante antes de confirmar.

## 5. Secuencia recomendada

1. Aprobar/corregir las nueve fichas y resolver las identidades de insumos ambiguas.
2. Cerrar el registro maestro de SKU y habilitar ml mediante diseño aditivo.
3. Simular sobrantes y frecuencia de compra con los paquetes candidatos, sin precios.
4. Definir los precios ficticios internos de cada paquete con el modelo económico ya acordado.
5. Comparar compra por insumo con kits de receta.
6. Diseñar y probar el contrato genérico en entorno local desechable.
7. Solo después considerar una implementación en rama aislada; no tocar preview ni Supabase remoto sin autorización específica.

## 6. Exclusiones y límites

- La mantecada no está incluida. Sigue siendo la única receta real y se mantiene separada.
- Las otras nueve recetas son ficticias y siguen siendo candidatas no aprobadas.
- No importar el workbook de recetas comerciales.
- No convertir `COOKIE_BUTTER`, `COOKIE_SUGAR` o `TEST_COOKIE_FLOW` de los tests en SKU activos.
- No convertir la demo local `COOKIES_HOME` en receta de Telegram por inferencia.
- No alterar `BREAD_HOUSE`, pedidos históricos ni marketplace actual.
- No se modificó código, base de datos, rama preview, UI, partida ni economía activa.
- No se consultó Supabase remoto, no se ejecutaron migraciones ni pruebas, no hubo merge ni despliegue.
- No se activó PAN, wallet, depósito o retiro.
