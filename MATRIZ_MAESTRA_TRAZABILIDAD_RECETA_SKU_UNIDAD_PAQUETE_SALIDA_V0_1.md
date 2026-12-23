# Matriz maestra de trazabilidad: recetas, kits, SKU, unidades y salidas — V0.1

**Fecha:** 23 de diciembre de 2026  
**Proyecto:** YESMAN BAKERY, juego web / Telegram Mini App.  
**Rama:** `docs/catalogo-recetas-ficticias-v0-1`.  
**Estado:** documento de diseño; no aprobado para implementación.  
**Alcance:** diez productos del juego. La mantecada es la única receta real; las otras nueve son ficticias y siguen siendo candidatas.

## 1. Decisión de diseño registrada

Se establece un **kit completo de ingredientes por receta para los diez productos**. Cada kit contiene las cantidades de ingredientes indicadas en la ficha de esa receta y acredita esos ingredientes al inventario individual del jugador. La harina que la receta realmente utilice debe estar incluida en su kit.

- El kit es una modalidad de abastecimiento; no es un ingrediente adicional ni un objeto abstracto que desaparece al producir.
- Los ingredientes acreditados por el kit conservan sus SKU y unidades individuales y se consumen al producir, igual que los comprados por separado.
- La compra individual de ingredientes se conserva como alternativa; el kit no la elimina.
- No se fija precio, descuento, tamaño comercial de paquete ni cantidad de kits por jugador.
- No se duplican ingredientes que el jugador ya tenga: el kit completo acredita la receta completa. Un futuro kit de reposición que solo complete faltantes sería una variante distinta, todavía no definida.
- **No se agrega harina a una receta que no la utiliza.** Por eso Vasitos de crema no lleva harina en su kit. Pan de queso lleva almidón de yuca, no harina de trigo. Pan calentano lleva harina de maíz precocida y harina de trigo.
- La composición descrita es una propuesta documental basada en las fichas actuales; no aprueba las recetas ni habilita producción.

## 2. Estado de abastecimiento actual

| Elemento | Estado confirmado en la auditoría |
|---|---|
| Harina de trigo `WHEAT_FLOUR` | SKU existente; compra actual operativa específica para harina. Se conserva sin cambios. |
| Receta histórica `BREAD_HOUSE` | Existe y permanece intacta: 2.000 g de harina de trigo, salida de una unidad, operación 8 y duración 300 s. No confundir con el nuevo Pan de la casa ficticio. |
| Otros ingredientes | Candidatos documentales; no asumir que existen como SKU operativos. |
| Compra genérica de ingredientes | No está implementada. |
| Kits de receta | No están implementados. |
| Unidades de inventario backend | La auditoría encontró `grams` y `units`; `ml` requiere extensión aditiva. |
| Producción Telegram | El flujo actual continúa enviando `BREAD_HOUSE` versión 1; no activa estas diez fichas. |

Los códigos de SKU indicados abajo son nombres candidatos, no registros confirmados. Las cantidades de las recetas son cantidades de ficha, no conversiones automáticas de ml a gramos.

## 3. Matriz de kits para los diez productos

### 1. Pan de la casa — ficticia

**Kit:** 1.000 g harina de trigo (`WHEAT_FLOUR`, existente); 560 ml agua (`WATER`, candidato); 60 g azúcar blanca (`WHITE_SUGAR`, candidato); 50 g margarina (`MARGARINE`, candidato); 12 g levadura seca (`DRY_YEAST`, candidato); 18 g sal (`SALT`, candidato).

**Rendimiento propuesto:** 20 panes. **Salida candidata:** `HOUSE_BREAD_PIECE`, 20 unidades. **Receta candidata:** `BREAD_HOUSE_GAME_V1`.

**Bloqueos:** agua en ml y política de compra; SKU de los demás ingredientes por aprobar; código de receta debe mantenerse distinto de `BREAD_HOUSE` histórico. El kit no contiene un «kit de masa» adicional.

### 2. Galletas caseras — ficticia

**Kit:** 500 g harina de trigo (`WHEAT_FLOUR`); 180 g azúcar blanca (`WHITE_SUGAR`); 180 g margarina (`MARGARINE`); 1 huevo (`EGG`); 5 ml vainilla (`VANILLA_ESSENCE`); 5 g polvo de hornear (`BAKING_POWDER`); 2 g sal (`SALT`).

**Rendimiento propuesto:** 20 galletas. **Salida candidata:** `HOME_COOKIE`, 20 unidades. **Receta candidata:** `COOKIES_HOME_V1`.

**Bloqueos:** vainilla requiere unidad ml; SKU candidatos pendientes. Usar la ficha detallada actual; no añadir un kit antiguo ni duplicar ingredientes.

### 3. Pan agridulce — ficticia

**Kit:** 1.000 g harina de trigo (`WHEAT_FLOUR`); 500 ml agua (`WATER`); 140 g azúcar blanca (`WHITE_SUGAR`); 80 g margarina (`MARGARINE`); 12 g levadura seca (`DRY_YEAST`); 15 g sal (`SALT`); 1 huevo (`EGG`).

**Rendimiento propuesto:** 20 unidades. **Salida candidata:** `SWEET_BREAD_PIECE`, 20 unidades. **Receta candidata:** `SWEET_BREAD_V1`.

**Bloqueos:** agua en ml y política de compra; SKU candidatos pendientes.

### 4. Pan calentano — ficticia

**Kit:** 700 g harina de maíz precocida (`PRECOOKED_CORN_FLOUR`); 300 g harina de trigo (`WHEAT_FLOUR`); 350 g queso rallado (`GRATED_CHEESE`); 450 ml leche (`MILK`); 80 g margarina (`MARGARINE`); 2 huevos (`EGG`); 30 g azúcar blanca (`WHITE_SUGAR`); 12 g polvo de hornear (`BAKING_POWDER`); 8 g sal (`SALT`).

**Rendimiento propuesto:** 16 unidades. **Salida candidata:** `PAN_CALENTANO_PIECE`, 16 unidades. **Receta candidata:** `PAN_CALENTANO_V1`.

**Bloqueos:** leche en ml; SKU candidatos pendientes. Mantener separadas harina de maíz precocida y harina de trigo.

### 5. Churros — ficticia

**Kit:** 500 g harina de trigo (`WHEAT_FLOUR`); 650 ml agua (`WATER`); 40 g margarina (`MARGARINE`); 25 g azúcar blanca para masa (`WHITE_SUGAR`); 6 g sal (`SALT`); 100 g azúcar de cobertura (mismo SKU de azúcar blanca solo si se confirma esa equivalencia). La ficha también registra aceite de fritura como consumo imputado de 1 lote, sin unidad física ni SKU definido.

**Rendimiento propuesto:** 20 churros. **Salida candidata:** `CHURRO_PIECE`, 20 unidades. **Receta candidata:** `CHURROS_V1`.

**Bloqueos:** agua en ml; aceite pendiente de decisión y no debe contarse dos veces como ingrediente y operación. El kit debe mostrar el aceite como componente/costo pendiente hasta resolver su tratamiento, no inventar cantidad o paquete.

### 6. Pan de queso — ficticia

**Kit:** 600 g almidón de yuca (`CASSAVA_STARCH`); 350 g queso rallado (`GRATED_CHEESE`); 180 ml leche (`MILK`); 2 huevos (`EGG`); 60 g margarina (`MARGARINE`); 8 g polvo de hornear (`BAKING_POWDER`); 5 g sal (`SALT`).

**Rendimiento propuesto:** 16 unidades. **Salida candidata:** `CHEESE_BREAD_PIECE`, 16 unidades. **Receta candidata:** `CHEESE_BREAD_V1`.

**Bloqueos:** leche en ml; SKU candidatos pendientes. No incluir harina de trigo; el insumo farináceo de la ficha es almidón de yuca.

### 7. Mantecada — única receta real

**Kit previsto según datos aportados:** 2 kg harina; 2 kg azúcar; 2 kg margarina; 40 huevos; 40 g polvo de hornear; aproximadamente 60 ml de esencia; 1 litro de «leche/agua».

**Rendimiento confirmado:** 92 porciones. **Salida candidata:** `MANTECADA_PORTION`, 92 unidades. **Receta de trabajo:** `MANTECADA_V1`.

**Bloqueada para definir un kit digital exacto:** no elegir entre leche y agua; no convertir la esencia aproximada en cantidad exacta ni asumir que es vainilla; no inventar SKU o unidad de esencia. El kit queda creado como concepto para el catálogo, pero su contenido transaccional no se puede cerrar hasta resolver esos datos. No inferir gramaje por porción, molde ni proceso.

### 8. Brazo de reina — ficticia

**Kit:** 180 g harina de trigo (`WHEAT_FLOUR`); 180 g azúcar blanca (`WHITE_SUGAR`); 6 huevos (`EGG`); 4 g polvo de hornear (`BAKING_POWDER`); 5 ml vainilla (`VANILLA_ESSENCE`); 250 g mermelada (`JAM`); 30 g azúcar pulverizada (`POWDERED_SUGAR`, identidad/SKU pendiente).

**Rendimiento propuesto:** 1 rollo / 12 porciones. **Salida candidata:** `BRAZO_REINA_PORTION`, 12 unidades. **Receta candidata:** `BRAZO_REINA_V1`.

**Bloqueos:** ml para vainilla; definir azúcar pulverizada como SKU separado o transformación; aprobar si la salida inventariable será porción o rollo.

### 9. Torta sencilla — ficticia

**Kit:** 500 g harina de trigo (`WHEAT_FLOUR`); 400 g azúcar blanca (`WHITE_SUGAR`); 300 g margarina (`MARGARINE`); 6 huevos (`EGG`); 300 ml leche (`MILK`); 15 g polvo de hornear (`BAKING_POWDER`); 10 ml vainilla (`VANILLA_ESSENCE`).

**Rendimiento propuesto:** 1 torta / 12 porciones. **Salida candidata:** `TORTA_PORTION`, 12 unidades. **Receta candidata:** `TORTA_SENCILLA_V1`.

**Bloqueos:** leche y vainilla en ml; aprobar si la salida inventariable será porción o torta completa.

### 10. Vasitos de crema — ficticia

**Kit:** 1.500 ml leche (`MILK`); 180 g azúcar blanca (`WHITE_SUGAR`); 120 g fécula de maíz (`CORN_STARCH`); 8 ml esencia (identidad pendiente; no asignar `VANILLA_ESSENCE` sin confirmación); 180 g galleta triturada (`CRUSHED_COOKIE`, compra lista o producto intermedio pendiente); 12 juegos de vaso+tapa (`CUP_AND_LID_SET`, SKU/presentación pendiente).

**Rendimiento propuesto:** 12 vasitos. **Salida candidata:** `DESSERT_CUP`, 12 unidades. **Receta candidata:** `POSTRE_VASITO_V1`.

**Importante:** la ficha no utiliza harina; por tanto, el kit no debe añadir harina de trigo ni otra harina artificialmente. El kit incluye todos los ingredientes y empaques que la ficha sí declara.

**Bloqueos:** identidad de esencia; ruta de galleta triturada; vaso+tapa como un SKU indivisible o dos; soporte ml.

## 4. Reglas comunes para construir y vender los kits

1. Un kit de receta equivale a las cantidades de ingredientes de un lote de esa receta, sin añadir ingredientes que no figuren en su ficha.
2. La harina correspondiente va dentro del kit cuando la receta la requiere; en recetas con dos harinas, ambas se incluyen; almidón de yuca se conserva como insumo distinto.
3. El kit acredita cada componente a su SKU/unidad de inventario. Producción consume los componentes individuales mediante el flujo normal de reservas.
4. El kit no otorga producto terminado, no entrega monedas, no desbloquea la receta y no garantiza pedidos.
5. Los sobrantes permanecen en inventario y pueden utilizarse en otras recetas si comparten SKU/unidad.
6. No ofrecer compra transaccional de un kit hasta que todos sus componentes tengan identidad, unidad, cantidades exactas, disponibilidad y precio aprobados.
7. Para mantecada, churros y vasitos, la ficha contiene bloqueos que impiden cerrar por ahora la composición transaccional exacta.
8. No permitir que un kit duplique inventario o cobre dos veces un componente. La compra futura debe expandirse en una sola transacción atómica e idempotente.
9. Los kits son opciones junto a la compra individual; no cambian el contrato actual de compra de harina ni los pedidos históricos.
10. No establecer descuentos ni precios a partir de este documento.

## 5. Unidades, paquetes y salidas: distinciones obligatorias

| Capa | Qué significa | Estado |
|---|---|---|
| Cantidad de ficha | g, ml, unidades o lote según receta | Documentada; algunos datos aproximados/ambiguos. |
| Unidad de inventario backend | Actualmente `grams` y `units` en la auditoría | `ml` no está soportado por el contrato revisado; requiere diseño aditivo. |
| Kit de receta | Conjunto de cantidades exactas de ingredientes de un lote | Diseño documentado; no implementado. |
| Paquete comercial | Presentación de compra de un SKU, por ejemplo 500 g o 1 kg | Tamaños anteriores son hipótesis; no fijar ni precio ni disponibilidad aquí. |
| Salida de producción | Pieza, porción o vasito resultante | Códigos y unidades propuestos; brazo/torta/man­te­cada necesitan aprobación de salida. |
| Pedido | Compromiso de entrega que usa producto terminado | No equivale a la ficha ni al kit; mantener el sistema histórico separado. |

## 6. Lista consolidada de bloqueos antes de habilitar kits

- Aprobar las nueve fichas ficticias y mantener mantecada como única receta real.
- Resolver el código nuevo de Pan de la casa sin reutilizar `BREAD_HOUSE`.
- Resolver unidad `ml` y política de compra/registro para agua.
- Definir esencia aproximada y variante leche/agua de mantecada.
- Definir aceite de churros sin doble conteo.
- Definir azúcar pulverizada.
- Definir esencia de vasitos.
- Decidir compra lista o producción intermedia para galleta triturada.
- Decidir vaso+tapa como uno o dos SKU.
- Aprobar unidad de salida de brazo, torta y mantecada.
- Definir catálogo, precios, versiones y endpoint de compra de kits.
- Verificar elegibilidad de pedidos solo cuando receta, SKU, abastecimiento y producción estén realmente operativos.

## 7. Exclusiones

Este documento no cambia código, UI, partida, economía activa, rama preview, backend, base de datos ni Supabase remoto. No ejecuta pruebas, migraciones, CI, merge o despliegue. No toca PAN, wallet, depósitos, retiros ni PR #59. No importa recetas reales ajenas al proyecto.

**Conclusión:** los diez productos quedan contemplados con un kit completo de receta; la harina se incluye siempre que la receta realmente la requiera. La compra individual sigue disponible como alternativa. Los kits aún no están activos ni tienen precio, y los casos con datos ambiguos permanecen bloqueados para compra digital.
