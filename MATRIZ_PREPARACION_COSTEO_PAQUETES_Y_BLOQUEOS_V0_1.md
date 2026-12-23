# Matriz de preparación para costear paquetes y kits — V0.1

**Fecha:** 23 de diciembre de 2026  
**Proyecto:** YESMAN BAKERY, juego web / Telegram Mini App.  
**Rama:** `docs/catalogo-recetas-ficticias-v0-1`  
**Estado:** auditoría documental; no fija precios, no aprueba SKU ni autoriza implementación.

> Los valores de costo interno que aparecen en otros documentos son hipótesis de simulación, no precios aprobados. No son COP ni PAN. La mantecada queda fuera de esta matriz.

## 1. Qué hace falta para poder comparar un mismo presupuesto

Para cada compra deben conocerse cuatro elementos, sin confundirlos:

1. **Identidad del insumo:** qué producto exacto representa el SKU y si se comparte entre recetas.
2. **Unidad canónica:** gramos, mililitros o unidades; no convertir ni aproximar unidades sin una decisión.
3. **Presentación de compra:** cantidad que entrega cada paquete, en la misma unidad canónica.
4. **Precio interno del paquete:** monedas debitadas por paquete, definido en servidor.

El costo unitario de una ficha no equivale automáticamente al precio de compra de un paquete. El paquete puede tener otra cantidad, redondeo o regla de precio; esa relación debe quedar explícita.

## 2. Referencia que ya existe y debe conservarse

| Elemento | Dato confirmado en auditoría | Tratamiento |
|---|---|---|
| Billetera inicial | 120 monedas por jugador | Mantener como grant actual; no es precio ni ingreso recurrente. |
| Harina inicial | 12.000 g de `WHEAT_FLOUR` | Mantener como dotación separada de la billetera. |
| Compra de harina | 5 monedas/kg; 1–10 kg por operación | Conservar el contrato actual; no cambiarlo en esta fase. |
| Otros paquetes | No hay compra genérica de ingredientes confirmada | Requieren catálogo y endpoint futuros; no están disponibles hoy. |
| Kits | No hay kits activos confirmados | Solo propuesta documental opcional. |

## 3. Matriz de SKU y decisiones pendientes

Los tamaños indicados son candidatos de simulación de documentos previos, no presentaciones aprobadas.

| Insumo / SKU candidato | Unidad | Paquete candidato | Estado de identidad/unidad | ¿Puede costearse ahora? |
|---|---|---:|---|---|
| Harina de trigo `WHEAT_FLOUR` | g | 1 kg / 5 kg | Existente; compra actual conocida. | Sí, solo bajo el contrato actual. |
| Azúcar blanca `WHITE_SUGAR` | g | 500 g | SKU y regla de compartir azúcar de cobertura por confirmar. | Solo escenario provisional; no precio de compra aprobado. |
| Margarina `MARGARINE` | g | 500 g | SKU candidato; distinguir de fixtures de prueba. | Solo escenario provisional. |
| Huevos `EGG` | units | 6 u | SKU candidato; unidad natural identificada. | Solo escenario provisional. |
| Polvo de hornear `BAKING_POWDER` | g | 50 g | SKU candidato; separado de levadura. | Solo escenario provisional. |
| Sal `SALT` | g | 100 g | SKU candidato. | Solo escenario provisional. |
| Levadura seca `DRY_YEAST` | g | 50 g | SKU candidato; separado de polvo de hornear. | Solo escenario provisional. |
| Leche `MILK` | ml | 1.000 ml | Identidad clara en fichas; unidad ml no está soportada por esquema auditado. | No para compra operativa; primero cerrar ml. |
| Agua `WATER` | ml | Sin paquete | Falta decidir si es insumo comprable o recurso/servicio operativo; ml no está soportado. | No. |
| Harina de maíz precocida `PRECOOKED_CORN_FLOUR` | g | 1 kg | SKU candidato, distinto de harina de trigo. | Solo escenario provisional. |
| Almidón de yuca `CASSAVA_STARCH` | g | 1 kg | SKU candidato, distinto de fécula de maíz. | Solo escenario provisional. |
| Queso rallado `GRATED_CHEESE` | g | 500 g | SKU candidato compartido por dos recetas. | Solo escenario provisional. |
| Vainilla `VANILLA_ESSENCE` | ml | 50 ml | Identidad explícita en galletas, brazo y torta; ml no está soportado. | No para compra operativa; primero cerrar ml. |
| Mermelada `JAM` | g | 250 g | SKU candidato; sabor/genérico por decidir. | Solo escenario provisional. |
| Fécula de maíz `CORN_STARCH` | g | 500 g | SKU candidato; distinto de almidón de yuca. | Solo escenario provisional. |
| Galleta triturada `CRUSHED_COOKIE` | g | 250 g | Falta decidir compra lista o producto intermedio. | No, hasta resolver ruta de abastecimiento. |
| Azúcar pulverizada `POWDERED_SUGAR` | g | Sin paquete | Falta decidir SKU separado o transformación de azúcar blanca. | No, hasta resolver identidad. |
| Aceite de fritura | Sin unidad | Sin paquete | Actualmente imputado como costo por lote; consumo físico no medido. | No, no convertir a inventario sin dato. |
| Esencia de vasitos | ml | Sin paquete | Identidad no especificada; no asumir vainilla. | No, hasta identificar ingrediente y unidad. |
| Juego vaso+tapa `CUP_AND_LID_SET` | units | 12 juegos | SKU indivisible candidato; presentación pendiente de aprobación. | Solo escenario provisional. |

## 4. Qué significa «costeable» en esta etapa

- **Operativo y confirmado:** solo harina de trigo, con precio y rango de compra ya existentes.
- **Modelable con hipótesis:** insumos con identidad y unidad propuestas, pero sin SKU operativo ni precio de paquete aprobado. Se pueden ejecutar escenarios comparativos, siempre etiquetados como ficticios.
- **Bloqueado por unidad:** leche, agua y vainilla hasta que exista soporte seguro para ml y una política de compra.
- **Bloqueado por identidad/ruta:** galleta triturada, azúcar pulverizada, esencia de vasitos y aceite.
- **Bloqueado por presentación:** vaso+tapa hasta confirmar el SKU indivisible y su uso por lote.

No se debe convertir una hipótesis de costo por gramo/ml/unidad en precio final de compra sin documentar fórmula, redondeo y margen de paquete.

## 5. Secuencia mínima para la futura simulación económica

1. Confirmar identidad y unidad de los insumos compartidos, sin crear duplicados.
2. Resolver los cuatro bloqueos principales: ml; agua; galleta triturada; esencia de vasitos. Mantener aceite imputado hasta medir o decidir su tratamiento y resolver azúcar pulverizada.
3. Confirmar presentaciones candidatas o sustituirlas por tamaños de juego aprobados.
4. Establecer una regla de precio: precio por unidad canónica o precio explícito por paquete, con redondeo documentado.
5. Calcular el kit como suma transparente de cantidades equivalentes. Si se evalúa un descuento, separarlo como escenario adicional, no asumirlo.
6. Ejecutar escenarios con billetera idéntica de 120 monedas, 12 kg de harina iniciales y mismo patrón de actividad, midiendo lotes abastecibles, gasto, saldo, sobrantes y bloqueos.
7. Solo después revisar si las recompensas y pedidos permiten progresar sin depender de inflación o de nuevos jugadores.

## 6. Riesgos que debe cubrir la comparación

- **Doble conteo:** un ingrediente no puede estar incluido en el precio del paquete y volver a cobrarse como operación.
- **SKU duplicados:** azúcar blanca/cobertura/pulverizada y queso compartido deben tener reglas inequívocas.
- **Unidades incompatibles:** no aceptar ml como gramos ni aproximar volumen a peso.
- **Kit que ignora stock:** evitar que un kit completo obligue a recomprar ingredientes ya disponibles.
- **Kit más ventajoso sin explicación:** comparar el valor equivalente individual y transparentar cualquier descuento.
- **Sobrantes perdidos:** conservar inventario entre sesiones salvo que una regla explícita y probada diga lo contrario.
- **Sesgo por especialización:** no usar la dotación de harina como si beneficiara por igual a panadería, galletas y postres.
- **Falsa precisión económica:** no presentar simulaciones sin precios como gasto real o rentabilidad.

## 7. Resultado y límites

La siguiente comparación económica aún no está lista para ejecutarse con rigor monetario. La harina tiene un contrato actual conocido; los demás ingredientes requieren cierres de SKU, unidades, presentación y precio. En particular, los insumos en ml y los ingredientes con identidad/ruta abierta deben permanecer fuera de cualquier cálculo de compra operativa.

No se proponen cambios a los 120 monedas, 12 kg de harina, precio de harina, recetas, pedidos ni recompensas. No se modificó código, UI, rama preview, partida, base de datos, economía activa o Supabase remoto. No se ejecutaron pruebas ni migraciones, no hubo merge ni despliegue, y no se tocó PAN ni PR #59.
