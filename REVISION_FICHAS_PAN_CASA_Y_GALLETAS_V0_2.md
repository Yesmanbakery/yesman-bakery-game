# Revisión documental de fichas — Pan de la casa y Galletas caseras V0.2

**Fecha:** 23 de diciembre de 2026  
**Estado:** revisión y propuesta documental; no aprobada para implementación.  
**Rama:** `docs/catalogo-recetas-ficticias-v0-1`  
**Proyecto:** exclusivamente YESMAN BAKERY, juego web / Telegram Mini App.

## 1. Alcance y separación

Esta revisión cubre únicamente las dos primeras recetas ficticias del juego. No utiliza ni importa fórmulas del workbook de panadería comercial ni modifica la receta real de mantecada. Las recetas, rendimientos, tiempos, costos y códigos de este documento son parámetros de diseño del juego.

No se modifica código, rama de preview, interfaz, partida, pedidos, economía activa, marketplace, Supabase, PAN ni despliegue. No se ejecutan pruebas ni migraciones.

## 2. Pan de la casa — ficha candidata revisada

**Rendimiento propuesto:** 20 panes pequeños por lote.  
**Tiempo de juego propuesto:** 5 minutos.

| Ingrediente | Cantidad propuesta | Unidad |
|---|---:|---|
| Harina de trigo | 1.000 | g |
| Agua | 560 | ml |
| Azúcar | 60 | g |
| Margarina | 50 | g |
| Levadura seca | 12 | g |
| Sal | 18 | g |

**Proceso de juego documentado:** mezclar secos; incorporar agua y margarina; amasar; reposar; dividir en 20 porciones; formar; fermentar; hornear y enfriar. Es una secuencia ficticia de juego, no una validación culinaria.

### Reconciliación con el prototipo histórico

El producto histórico `BREAD_HOUSE` debe conservarse sin cambios: 2.000 g de harina, costo operativo de 8 monedas, 300 segundos y salida de 1 unidad. No puede reutilizarse como código ni SKU de esta nueva receta de 20 panes.

La ficha candidata de 1.000 g y 20 panes debe registrarse en el futuro como producto y receta nuevos. Los documentos proponen varios nombres de código (`BREAD_HOUSE_V2`, `BREAD_HOUSE_GAME_V1`). Para evitar dos identificadores competidores, esta revisión recomienda usar provisionalmente `BREAD_HOUSE_GAME_V1` para receta y `HOUSE_BREAD_PIECE` para el SKU de salida. No existen ni están aprobados por el mero hecho de aparecer aquí.

### Inconsistencia interna que debe corregirse en la ficha maestra

El catálogo enumera agua, azúcar, margarina, levadura y sal como ingredientes individuales, pero después describe el insumo interno como «harina 1 kg + kit de masa básico». Esa frase puede interpretarse como un kit adicional y duplicar el costo de los ingredientes desglosados.

**Corrección documental recomendada:** retirar la referencia al kit de masa básico. La ficha debe consumir únicamente las seis líneas de ingredientes de la tabla. No crear ni cobrar un kit paralelo.

### Costeo de referencia, no aprobado

| Concepto | Monedas internas |
|---|---:|
| Ingredientes desglosados | 7,905 |
| Operación estimada | 8,000 |
| Costo total | 15,905 |
| Precio de prueba anterior | 23,000 |
| Neto matemático de referencia | 7,095 |

El costo usa precios ficticios de la tabla interna V0.2. La operación sigue siendo una estimación agrupada. El precio de prueba y el neto no están aprobados. No trasladar el precio ni la recompensa al backend.

**Estado de preparación:** cantidades, ingredientes, rendimiento y unidad de salida están descritos como propuesta de juego. La contradicción del kit y la colisión histórica están identificadas y tienen una resolución documental recomendada. Aún requiere aprobación explícita de la ficha y del rendimiento antes de especificación de implementación.

## 3. Galletas caseras — ficha candidata revisada

**Rendimiento propuesto:** 20 galletas por lote.  
**Tiempo de juego propuesto:** 6 minutos.

| Ingrediente | Cantidad propuesta | Unidad |
|---|---:|---|
| Harina de trigo | 500 | g |
| Azúcar | 180 | g |
| Margarina | 180 | g |
| Huevo | 1 | unidad |
| Vainilla | 5 | ml |
| Polvo de hornear | 5 | g |
| Sal | 2 | g |

**Proceso de juego documentado:** cremar margarina y azúcar; incorporar huevo y vainilla; añadir secos; porcionar 20 unidades; hornear y enfriar. Es una secuencia ficticia de juego, no una validación culinaria.

### Reconciliación con el prototipo histórico

El prototipo anterior usaba 1 kg de harina y un kit agrupado de complementos. Esta revisión conserva como única candidata la ficha detallada de 500 g y siete ingredientes de la tabla anterior.

No sumar el kit antiguo a esta ficha ni reutilizar su costo. El prototipo histórico queda como antecedente, no como segunda receta activa.

Código de trabajo recomendado: receta `COOKIES_HOME_V1`; SKU de salida `HOME_COOKIE`. Son identificadores propuestos, no registros existentes ni aprobados.

### Costeo de referencia, no aprobado

| Concepto | Monedas internas |
|---|---:|
| Ingredientes desglosados | 11,881 |
| Operación estimada | 8,000 |
| Costo total | 19,881 |
| Precio de prueba anterior | 27,000 |
| Neto matemático de referencia | 7,119 |

El costo de vainilla depende de una hipótesis ficticia de 10 monedas por 10 ml; por tanto, los 5 ml representan 5 monedas dentro de esa simulación. No es una cotización real. La operación sigue siendo una estimación agrupada. El precio y el neto no están aprobados.

**Estado de preparación:** ingredientes, cantidades, rendimiento y tiempo están descritos como propuesta de juego. La contradicción con el prototipo de 1 kg + kit está identificada y la ficha detallada queda como única candidata documental. Aún requiere aprobación explícita de la ficha y del rendimiento antes de especificación de implementación.

## 4. Unidades e inventario

Ambas fichas requieren inventario de masa en gramos, líquidos en mililitros y, para galletas, huevo en unidades. El diseño técnico actual propone unidades canónicas `grams`, `ml` y `units`; sin embargo, el esquema existente auditado admite `grams` y `units`, no `ml`.

Por tanto, aunque las cantidades están expresadas, ninguna de estas recetas está lista para activarse técnicamente hasta que se apruebe y pruebe una ampliación aditiva de unidades. No convertir ml a gramos ni usar densidades implícitas.

La salida propuesta para ambos productos es inventario discreto de unidades: 20 panes o 20 galletas por lote. La política de pedido por lote completo sigue sin aprobarse.

## 5. Decisiones que permanecen abiertas

1. Aprobar o corregir la ficha de Pan de la casa de 1.000 g de harina y 20 panes.
2. Aprobar o corregir la ficha de Galletas de 500 g de harina y 20 galletas.
3. Aprobar los rendimientos y tiempos de juego propuestos.
4. Revisar más adelante los precios ficticios de ingredientes, en particular la hipótesis de costo de vainilla.
5. Aprobar por separado costos operativos, precios de pedido, recompensas y política de pedidos.
6. Completar la ampliación y pruebas de unidad `ml` antes de activar cualquiera de las recetas.

## 6. Resultado y siguiente paso

La documentación permite mantener una única versión candidata por producto y evita reinterpretar `BREAD_HOUSE` o reutilizar el kit antiguo de galletas. No permite todavía activar ninguna receta: faltan aprobación de las fichas, aprobación económica y cierre técnico de unidades.

Siguiente revisión documental: Pan agridulce y Pan calentano. Después se revisarán los demás productos ficticios. La mantecada seguirá bloqueada mientras permanezcan sin resolver «leche/agua» y la esencia aproximada.

**No se requiere ninguna acción técnica del usuario en esta etapa.**
