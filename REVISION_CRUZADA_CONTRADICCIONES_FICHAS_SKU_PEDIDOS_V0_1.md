# Revisión cruzada de contradicciones: fichas, SKU, abastecimiento y pedidos — V0.1

**Fecha:** 23 de diciembre de 2026  
**Proyecto:** YESMAN BAKERY / Telegram Mini App.  
**Rama:** docs/catalogo-recetas-ficticias-v0-1  
**Estado:** hallazgos documentales; no se corrigen fichas maestras ni se aprueban decisiones.

## 1. Alcance

Se contrastaron el catálogo maestro, las cuatro revisiones de fichas, la matriz de reconciliación SKU/paquetes, la matriz de productos/unidades/presentaciones, el diseño de asignación y las simulaciones/protocolos de pedidos.

La revisión detecta contradicciones de documentación y vacíos de trazabilidad. No inspecciona de nuevo cada archivo de código ni certifica el backend completo. Las fichas ficticias siguen siendo propuestas; la mantecada sigue siendo la única receta real del proyecto.

## 2. Hallazgos que deben corregirse antes de congelar catálogo

| ID | Severidad | Hallazgo | Riesgo | Resolución documental necesaria |
|---|---|---|---|---|
| X-01 | Alta | La ficha maestra de Pan de la casa enumera seis ingredientes individuales, pero conserva la frase «harina 1 kg + kit de masa básico». La revisión V0.2 indica retirar esa frase. | Doble conteo de ingredientes y posible cobro de un kit adicional. | Actualizar la ficha maestra para que el lote consuma solo las seis líneas desglosadas. Mantener kits como compra opcional de abastecimiento, no como ingrediente oculto de receta. |
| X-02 | Alta | La matriz SKU incluye Pan de queso entre usuarios potenciales de harina de trigo «si se confirma», pero la ficha vigente usa 600 g de almidón de yuca y no incluye harina de trigo. | Compra/reserva de ingrediente incorrecto y costo falso. | Quitar Pan de queso de la relación de consumidores de WHEAT_FLOUR; conservar CASSAVA_STARCH como ingrediente de su ficha. |
| X-03 | Alta | La relación de recetas que usan azúcar blanca omite Pan de la casa (60 g) y Pan calentano (30 g), aunque ambas fichas la incluyen. | Demanda agregada, cobertura de paquetes y sobrantes subestimados. | Añadir ambos productos al mapa de uso del SKU de azúcar; confirmar después si azúcar de cobertura de churros comparte SKU. |
| X-04 | Alta | La ficha maestra conserva nombres genéricos «Tortas» y «Postres», mientras las fichas específicas y la matriz usan «Torta sencilla» y «Vasitos de crema». | Nombres duplicados o inconsistentes en catálogo, pedidos y marketplace futuro. | Canonizar los nombres visibles como «Torta sencilla» y «Vasitos de crema»; mantener alias solo en documentación histórica, si se necesita. |
| X-05 | Alta | Pan de la casa aparece con varias propuestas de código: BREAD_HOUSE_V2 y BREAD_HOUSE_GAME_V1; el producto histórico activo ya usa BREAD_HOUSE. | Colisión semántica y referencias distintas para la misma receta candidata. | Mantener BREAD_HOUSE histórico intacto y elegir un único identificador nuevo antes de crear semillas o contratos. BREAD_HOUSE_GAME_V1 es la propuesta más reciente en la revisión de ficha, no una aprobación. |
| X-06 | Alta | Las matrices de abastecimiento de las nueve recetas no muestran una reconciliación completa de la mantecada, aunque el catálogo contiene diez productos. Su esencia es aproximada y el líquido está expresado como «leche/agua». | El catálogo total parece cerrado cuando una receta real aún no puede reservar insumos de forma exacta. | Mantener mantecada separada y bloqueada para producción digital hasta definir cómo representar el líquido alternativo y la cantidad aproximada de esencia, sin inventar datos. |
| X-07 | Media | Brazo de reina y torta sencilla se describen como un rollo/torta que se divide en 12 porciones; otras matrices alternan entre lote completo y porciones como salida. | Inventario y pedidos podrían usar unidades incompatibles o multiplicar ventas por porción/lote. | Aprobar una unidad de salida para cada producto y alinear receta, inventario, pedido, entrega y marketplace. La propuesta de 12 porciones no está aprobada. |
| X-08 | Media | Churros incluyen aceite imputado por lote, pero el costo operativo también se presenta como una partida separada. | Riesgo de cobrar aceite dos veces o de migrar a inventario sin cantidad física. | Mantener el aceite fuera del inventario mientras no haya cantidad medible; identificar en la hoja de costeo si el importe está en ingredientes/consumibles o en operación, nunca en ambos. |
| X-09 | Media | La ficha de vasitos usa «esencia de vainilla» (8 ml), mientras la matriz SKU la deja como esencia no identificada y bloquea la compra. | El nombre puede parecer resuelto cuando la identidad del ingrediente y el SKU aún no están cerrados. | Confirmar expresamente si es vainilla; hasta entonces mantener el insumo como identidad pendiente y no reutilizar automáticamente VANILLA_ESSENCE. |
| X-10 | Media | La ficha de vasitos requiere 12 juegos de vaso+tapa, pero los documentos alternan entre un SKU indivisible de juego y el tratamiento de vaso/tapa como dos artículos. | Doble descuento, inventario incompleto o empaque gratuito. | Definir un solo modelo: SKU indivisible por juego o dos SKU separados; luego aplicar exactamente 12 unidades por lote según el rendimiento aprobado. |
| X-11 | Media | El catálogo maestro aún contiene textos históricos de costos/precios de prueba y objetivo neto de aproximadamente 7 monedas; las matrices posteriores tienen formatos numéricos como 7,095, 15,905 y 23,000. | Lectura ambigua de separadores decimales/millares y falsa equivalencia entre costos, precios y recompensas. | Fijar una convención numérica única en todos los documentos y especificar que son monedas internas. Recalcular desde una fuente maestra cuando se aprueben los insumos; no copiar precios de prueba. |
| X-12 | Media | La propuesta de rotación de pedidos presupone un conjunto completo de recetas aprobadas y producibles, mientras el protocolo de expansión aún trata recetas elegibles como parámetro futuro. | Avanzar la rotación sobre productos bloqueados o dejar turnos atascados cuando cambie el conjunto elegible. | Definir el cursor sobre el conjunto elegible versionado; saltar recetas no elegibles sin asignar pedido ni perder injustamente el turno. Probar altas/bajas de elegibilidad y concurrencia. |

## 3. Vacíos de trazabilidad

1. **Mapa receta → SKU → unidad → paquete → consumo → salida:** debe existir una sola matriz maestra y todas las simulaciones deben referenciarla, no mantener listas de ingredientes duplicadas en documentos separados.
2. **Mantecada:** necesita una fila de estado propio aunque permanezca bloqueada; no debe desaparecer de los recuentos del catálogo de diez.
3. **Unidades ml:** la arquitectura revisada no confirma soporte operativo para ml. Leche, agua y vainilla siguen bloqueadas para abastecimiento/producción hasta especificar almacenamiento, validación y conversión exacta.
4. **Precios y separadores:** las cantidades de costo/precio deben almacenarse y presentarse con una convención explícita, sin mezclar valores decimales con agrupación de millares.
5. **Pedidos:** el producto elegible debe tener ficha aprobada, SKU existentes, unidades soportadas, ruta de compra, contrato de producción y unidad de salida compatible. Tener stock suficiente ahora es una comprobación separada.

## 4. Orden de corrección recomendado

1. Corregir X-01 a X-05 en el catálogo y las matrices maestras, sin cambiar ningún dato de receta salvo la eliminación del kit duplicable y los mapas de uso claramente erróneos.
2. Registrar X-06 como bloqueo explícito de mantecada y completar su trazabilidad sin inventar datos.
3. Resolver X-07 y X-10 como decisiones de presentación/unidad antes de definir pedidos o marketplace.
4. Resolver X-08 y X-09 antes de congelar costos y SKU.
5. Normalizar formato de números y crear una fuente única de costeo (X-11).
6. Ajustar el contrato conceptual de rotación y elegibilidad (X-12) antes de simular una política definitiva.

## 5. Reglas que no cambian

- BREAD_HOUSE histórico conserva su receta versión 1, 2 kg de harina, salida de una unidad, 8 monedas de operación y 300 segundos.
- Compra individual es la vía principal; la compra actual de harina se conserva; kits opcionales no duplican ingredientes ni inventario.
- Se conservan como referencia los grants separados de 120 monedas y 12 kg de harina.
- El tablero histórico conserva seis pedidos iniciales, máximo seis abiertos, reloj global de cuatro horas y una reposición como máximo por consulta cuando vence y hay espacio.
- La mantecada es la única receta real; las otras nueve son ficticias.
- Ninguna receta candidata se activa por aparecer en documentos. Precios, recompensas y política final de pedidos siguen sin aprobación.

## 6. Estado y límites

Los hallazgos X-01 a X-12 son una lista de correcciones documentales y decisiones pendientes, no cambios aplicados. No se modificó código, UI, rama preview, partida, base de datos ni economía activa. No se consultó Supabase remoto, no se ejecutaron pruebas ni migraciones, no hubo merge ni despliegue. No se tocó PAN ni PR #59.

**Siguiente paso seguro:** aplicar solo las correcciones inequívocas de documentación (X-01 a X-05), manteniendo explícitos los bloqueos que requieren decisión; después volver a verificar las matrices afectadas.


## 2.1 Registro de correcciones documentales inequívocas — 23 de diciembre de 2026

Se aplicaron y verificaron estas correcciones, sin cambiar recetas, cantidades, rendimientos ni decisiones económicas:

- **X-01 corregido:** se retiró de la ficha maestra la frase «harina 1 kg + kit de masa básico». La receta enumera únicamente sus seis ingredientes; los kits quedan definidos como modalidad de compra opcional, no como insumo adicional.
- **X-02 corregido:** se retiró Pan de queso del mapa de uso de harina de trigo. Su ficha consume almidón de yuca, no harina de trigo.
- **X-03 corregido:** se añadieron Pan de la casa y Pan calentano al mapa candidato de uso de azúcar blanca, según las cantidades ya escritas en sus fichas.
- **X-04 corregido:** el catálogo maestro ahora muestra los nombres «Torta sencilla» y «Vasitos de crema» de forma consistente en la tabla y encabezados.

**X-05 permanece abierto:** no se eligió todavía entre los códigos candidatos de Pan de la casa; la propuesta BREAD_HOUSE_GAME_V1 es una recomendación documental, no una aprobación. Los demás hallazgos X-06 a X-12 siguen pendientes o bloqueados según sus criterios.
