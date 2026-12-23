# Modelo simplificado de producción: harina + kits — V0.2

**Fecha:** 23 de diciembre de 2026  
**Estado:** nueva dirección de diseño registrada; pendiente de implementación y balance.  
**Ámbito:** únicamente el juego YESMAN BAKERY / Telegram Mini App. No describe la panadería real.

## 1. Regla única de abastecimiento

El jugador solo podrá comprar dos cosas:
1. **Harina**, usando el recurso/SKU de harina que ya existe.
2. **Kits de receta**, uno por cada producto.

Se eliminan del modelo de juego las compras, inventarios y reservas individuales de azúcar, huevos, margarina, leche, levadura, queso, aceite, esencias, empaques y demás componentes.

Cada lote de producción requiere:
- 1 kit correspondiente al producto.
- La cantidad de harina indicada en la tabla.
- Tiempo de producción del juego.

Al producir, el sistema descuenta 1 kit y la cantidad de harina. El kit es un objeto único consumible: no se desglosa en SKU, unidades, mililitros ni ingredientes internos. Los ingredientes descritos en la tabla son solo su composición temática/narrativa y no se inventarían ni consumirían por separado.

**La harina es un recurso abstracto de juego**, no una afirmación de que todos estos productos se elaboren culinariamente con harina de trigo. Se usa una sola clase de harina para simplificar inventario, tienda, reservas y producción.

## 2. Catálogo simplificado de diez productos

Todas las recetas de juego son ficticias, incluida la mantecada. La fórmula real de mantecada queda excluida del catálogo, de las fichas de producción, de los kits, de los costos y de cualquier futura integración del juego. No se conserva su rendimiento real de 92 porciones.

| # | Producto | Harina por lote | Kit requerido | Contenido temático del kit (no inventario separado) | Salida de juego | Tiempo |
|---|---|---:|---|---|---:|---:|
| 1 | Pan de la casa | 1.000 g | `KIT_PAN_CASA_V2` | Levadura, sal, toque dulce y grasa vegetal | 20 panes | 5 min |
| 2 | Galletas caseras | 500 g | `KIT_GALLETAS_V2` | Azúcar, grasa vegetal, huevo, vainilla y polvo de hornear | 20 galletas | 6 min |
| 3 | Pan agridulce | 1.000 g | `KIT_PAN_AGRIDULCE_V2` | Endulzante, levadura, sal y toque de grasa | 20 panes | 7 min |
| 4 | Pan calentano | 800 g | `KIT_PAN_CALENTANO_V2` | Sabor de maíz, queso, lácteo, huevo y mezcla sazonada | 16 piezas | 8 min |
| 5 | Churros | 500 g | `KIT_CHURROS_V2` | Mezcla para churro, toque dulce, sal y cobertura de azúcar/canela | 20 churros | 8 min |
| 6 | Pan de queso | 600 g | `KIT_PAN_QUESO_V2` | Queso, lácteo, huevo y mezcla de levado | 16 piezas | 8 min |
| 7 | Mantecada | 1.000 g | `KIT_MANTECADA_V2` | Azúcar, grasa vegetal, huevo, esencia dulce y mezcla de horneado | 24 porciones | 10 min |
| 8 | Brazo de reina | 250 g | `KIT_BRAZO_REINA_V2` | Huevo, azúcar, esencia y relleno frutal | 12 porciones | 12 min |
| 9 | Torta sencilla | 500 g | `KIT_TORTA_SENCILLA_V2` | Azúcar, grasa vegetal, huevo, lácteo y esencia | 12 porciones | 15 min |
| 10 | Vasitos de crema | 250 g | `KIT_VASITOS_CREMA_V2` | Crema, leche, endulzante, sabor, galleta y vasos con tapa | 12 vasitos | 10 min |

Las cantidades de harina, contenidos temáticos, rendimientos y tiempos de esta tabla son parámetros ficticios iniciales de juego. No son fórmulas de panadería ni precios aprobados. Para Vasitos de crema, la harina funciona únicamente como recurso abstracto de juego para conservar una economía de dos recursos; no representa una receta culinaria real.

## 3. Reglas de compra y producción

- La tienda ofrece harina por peso y diez kits por producto.
- No existen tiendas ni botones de compra de ingredientes individuales.
- Cada kit corresponde a un solo lote de su producto; no hay kits parciales ni kits de reposición por ingrediente.
- Comprar un kit no entrega harina; comprar harina no entrega kits.
- El jugador puede conservar varios kits y harina sobrante en inventario.
- La producción solo comienza si hay un kit y suficiente harina.
- La reserva/consumo debe ser atómica e idempotente: descontar exactamente un kit y la harina requerida una sola vez.
- El lote terminado genera únicamente el producto indicado en la tabla.
- El pedido consume producto terminado conforme a las reglas de pedidos que se definan; no vuelve a descontar kit ni harina.
- No se otorgan ingredientes sueltos ni se modelan recetas por gramos de complementos.
- Los precios de harina y kits, recompensas, límites de compra, stock inicial y balance quedan pendientes; no inventar valores monetarios.

## 4. Mantecada: sustitución ficticia y exclusión de fórmula real

El nombre comercial de juego «Mantecada» puede permanecer como producto, pero su antigua fórmula real queda retirada del diseño del juego. La nueva versión es enteramente ficticia:
- harina abstracta: 1.000 g por lote;
- un `KIT_MANTECADA_V2`;
- salida de juego: 24 porciones;
- duración de juego: 10 minutos.

El kit temático agrupa componentes imaginarios de repostería y no reproduce ni deriva de la fórmula real. No se incluyen en este modelo cantidades reales de azúcar, margarina, huevos, polvo de hornear, esencia, leche o agua. El dato real de rendimiento de 92 porciones tampoco se utiliza.

Esto es una exclusión del catálogo del juego, no una instrucción para borrar documentos, archivos o fórmulas de la panadería real.

## 5. Compatibilidad y protección del sistema existente

La auditoría previa confirmó que el backend activo tiene una receta histórica `BREAD_HOUSE` versión 1, basada en 2.000 g de harina, con su propia salida, costo y duración. **No modificar ni reutilizar esa receta histórica** para el nuevo Pan de la casa. Los diez códigos de kit de este documento son candidatos de diseño, no registros existentes.

La compra de harina actual se conserva como punto de partida, pero no se ha implementado la compra de kits. La producción Telegram actual no consume estos kits. Por tanto, este documento no afirma que la nueva economía ya funcione.

## 6. Qué queda obsoleto

Este modelo sustituye, para decisiones futuras del juego, las fichas desglosadas de ingredientes, SKU secundarios, unidades ml, paquetes comerciales y simulaciones de compra individual de ingredientes. Los documentos V0.1 que dependían de esos supuestos se consideran históricos/de referencia, no instrucciones vigentes para implementar.

Los antiguos costos, precios comparadores y simulaciones de la fórmula real de mantecada quedan invalidados para el juego. No deben reutilizarse para precios, recompensas o balance de la nueva Mantecada ficticia.

## 7. Pendiente antes de implementación

1. Aprobar visualmente/narrativamente los diez kits y sus nombres.
2. Definir precio de harina y precio de cada kit.
3. Simular costo, recompensas, perfiles de actividad, sobrantes y equilibrio ganar-ganar.
4. Diseñar datos/endpoint de kits y consumo conjunto de harina + kit.
5. Preparar pruebas de compra, producción, concurrencia, idempotencia, inventario insuficiente y entrega de pedidos.
6. Solo después de aprobación expresa, implementar en rama aislada. No tocar producción, Supabase remoto, rama preview, PAN ni contratos históricos sin autorización específica.

**Conclusión:** el modelo de abastecimiento del juego se reduce a harina + un kit por producto. Las diez fórmulas son ficticias; la fórmula real de mantecada queda fuera del juego.
