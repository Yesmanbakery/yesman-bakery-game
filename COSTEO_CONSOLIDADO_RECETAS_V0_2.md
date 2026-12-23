> **AVISO DE VIGENCIA — 23 de diciembre de 2026:** este costeo queda como registro histórico de hipótesis V0.1/V0.2 y NO es válido para el modelo vigente del juego. El diseño fue simplificado a harina + kits; no se compran ni costean ingredientes individuales. La Mantecada del juego ahora es ficticia y la fórmula real, sus cantidades y su rendimiento quedan excluidos. No reutilizar los costos de Mantecada ni los costos por ingrediente para definir precios o recompensas. La fuente vigente es `MODELO_SIMPLIFICADO_HARINA_Y_KITS_DIEZ_PRODUCTOS_V0_2.md`.

# Costeo consolidado de las diez recetas — V0.2

**Fecha:** 22 de diciembre de 2026  
**Estado:** cálculo documental preliminar; no aprobado ni implementado.  
**Rama:** `docs/catalogo-recetas-ficticias-v0-1`  
**Fuente de cantidades:** `CATALOGO_MAESTRO_RECETAS_JUEGO_V0_1.md`  
**Fuente de precios internos:** `COSTEO_INTERNO_Y_BALANCE_PRELIMINAR_V0_1.md`

## 1. Alcance y reglas

Este documento pertenece exclusivamente al juego YESMAN BAKERY / Telegram Mini App. La mantecada es la única receta real aportada para este proyecto. Las otras nueve recetas son propuestas ficticias creadas para el juego.

Todos los importes son monedas internas ficticias (🪙), no COP, no precios de mercado y no $PAN. Este documento no modifica código, inventario, partida, economía activa ni despliegue.

Para cerrar las diferencias detectadas en la auditoría, este recálculo usa como base única las cantidades físicas del catálogo V0.1:
- Pan de la casa: 1 kg de harina por lote, no los 2 kg de la simulación histórica.
- Galletas: ingredientes desglosados de la ficha, sin sumar el kit complementario antiguo.

Los modelos anteriores se conservan como antecedentes, no como costos vigentes de este cálculo.

## 2. Precios unitarios ficticios utilizados

| Insumo | Precio interno | Unidad de compra |
|---|---:|---|
| Harina de trigo | 5,00 | kg |
| Agua | 0,10 | litro |
| Azúcar | 4,00 | kg |
| Margarina | 12,00 | kg |
| Levadura seca | 2,00 | 12 g |
| Sal | 0,50 | kg |
| Huevo | 1,00 | unidad |
| Vainilla/esencia | 10,00 | 10 ml |
| Polvo de hornear | 1,00 | 10 g |
| Harina de maíz precocida | 4,00 | kg |
| Queso rallado | 10,00 | kg |
| Leche | 3,00 | litro |
| Aceite de fritura imputado | 4,00 | lote |
| Almidón de yuca | 5,00 | kg |
| Mermelada | 8,00 | kg |
| Azúcar pulverizada | 5,00 | kg |
| Fécula de maíz | 6,00 | kg |
| Galleta triturada | 4,00 | kg |
| Vaso y tapa | 0,50 | juego |

Son parámetros de simulación, no cotizaciones reales. En particular, el precio de esencia es una hipótesis del juego y pesa bastante en recetas que usan poca cantidad; debe revisarse durante el balance, no interpretarse como precio de mercado.

## 3. Cálculo ingrediente por ingrediente

Las multiplicaciones usan la unidad base de la tabla anterior. Los importes se muestran con tres decimales para que el cálculo pueda auditarse; las tablas de resumen redondean a dos decimales.

### 3.1 Pan de la casa — 20 panes

| Ingrediente | Cantidad | Costo |
|---|---:|---:|
| Harina de trigo | 1 kg | 5,000 |
| Agua | 0,56 L | 0,056 |
| Azúcar | 0,06 kg | 0,240 |
| Margarina | 0,05 kg | 0,600 |
| Levadura seca | 12 g | 2,000 |
| Sal | 0,018 kg | 0,009 |
| **Ingredientes** | | **7,905** |
| Operación | | 8,000 |
| **Costo total** | | **15,905** |

### 3.2 Galletas caseras — 20 galletas

| Ingrediente | Cantidad | Costo |
|---|---:|---:|
| Harina de trigo | 0,5 kg | 2,500 |
| Azúcar | 0,18 kg | 0,720 |
| Margarina | 0,18 kg | 2,160 |
| Huevo | 1 unidad | 1,000 |
| Vainilla | 5 ml | 5,000 |
| Polvo de hornear | 5 g | 0,500 |
| Sal | 0,002 kg | 0,001 |
| **Ingredientes** | | **11,881** |
| Operación | | 8,000 |
| **Costo total** | | **19,881** |

### 3.3 Pan agridulce — 20 unidades

| Ingrediente | Cantidad | Costo |
|---|---:|---:|
| Harina de trigo | 1 kg | 5,000 |
| Agua | 0,5 L | 0,050 |
| Azúcar | 0,14 kg | 0,560 |
| Margarina | 0,08 kg | 0,960 |
| Levadura seca | 12 g | 2,000 |
| Sal | 0,015 kg | 0,0075 |
| Huevo | 1 unidad | 1,000 |
| **Ingredientes** | | **9,578** |
| Operación | | 8,000 |
| **Costo total** | | **17,578** |

### 3.4 Pan calentano — 16 unidades

| Ingrediente | Cantidad | Costo |
|---|---:|---:|
| Harina de maíz precocida | 0,7 kg | 2,800 |
| Harina de trigo | 0,3 kg | 1,500 |
| Queso rallado | 0,35 kg | 3,500 |
| Leche | 0,45 L | 1,350 |
| Margarina | 0,08 kg | 0,960 |
| Huevos | 2 unidades | 2,000 |
| Azúcar | 0,03 kg | 0,120 |
| Polvo de hornear | 12 g | 1,200 |
| Sal | 0,008 kg | 0,004 |
| **Ingredientes** | | **13,434** |
| Operación | | 9,000 |
| **Costo total** | | **22,434** |

### 3.5 Churros — 20 unidades

| Ingrediente | Cantidad | Costo |
|---|---:|---:|
| Harina de trigo | 0,5 kg | 2,500 |
| Agua | 0,65 L | 0,065 |
| Margarina | 0,04 kg | 0,480 |
| Azúcar en masa | 0,025 kg | 0,100 |
| Sal | 0,006 kg | 0,003 |
| Aceite imputado | 1 lote | 4,000 |
| Azúcar de cobertura | 0,1 kg | 0,400 |
| **Ingredientes y consumible** | | **7,548** |
| Operación | | 9,000 |
| **Costo total** | | **16,548** |

### 3.6 Pan de queso — 16 unidades

| Ingrediente | Cantidad | Costo |
|---|---:|---:|
| Almidón de yuca | 0,6 kg | 3,000 |
| Queso rallado | 0,35 kg | 3,500 |
| Leche | 0,18 L | 0,540 |
| Huevos | 2 unidades | 2,000 |
| Margarina | 0,06 kg | 0,720 |
| Polvo de hornear | 8 g | 0,800 |
| Sal | 0,005 kg | 0,0025 |
| **Ingredientes** | | **10,563** |
| Operación | | 9,000 |
| **Costo total** | | **19,563** |

### 3.7 Mantecada — 92 porciones

La receta real mantiene exactamente la indicación «1 litro de leche/agua». Para poder calcular un escenario se muestra primero el supuesto de leche, sin convertirlo en decisión sobre la receta.

| Ingrediente | Cantidad | Costo en escenario leche |
|---|---:|---:|
| Harina | 2 kg | 10,000 |
| Azúcar | 2 kg | 8,000 |
| Margarina | 2 kg | 24,000 |
| Huevos | 40 unidades | 40,000 |
| Polvo de hornear | 40 g | 4,000 |
| Esencia | aprox. 60 ml | 60,000 |
| Leche (solo escenario de cálculo) | 1 L | 3,000 |
| **Ingredientes — escenario leche** | | **149,000** |
| Operación | | 16,000 |
| **Costo total — escenario leche** | | **165,000** |

**Escenario alternativo con agua:** el litro de agua costaría 0,10 🪙 en esta tabla ficticia. Los ingredientes serían 146,10 🪙 y el costo total con operación sería 162,10 🪙. La ficha original continúa diciendo «leche/agua» hasta que se confirme cuál variante corresponde.

No se infiere tamaño de molde, gramaje por porción ni proceso real. El rendimiento de 92 porciones se conserva como dato aportado.

### 3.8 Brazo de reina — 1 rollo / 12 porciones

| Ingrediente | Cantidad | Costo |
|---|---:|---:|
| Harina de trigo | 0,18 kg | 0,900 |
| Azúcar | 0,18 kg | 0,720 |
| Huevos | 6 unidades | 6,000 |
| Polvo de hornear | 4 g | 0,400 |
| Vainilla | 5 ml | 5,000 |
| Mermelada | 0,25 kg | 2,000 |
| Azúcar pulverizada | 0,03 kg | 0,150 |
| **Ingredientes** | | **15,170** |
| Operación | | 10,000 |
| **Costo total** | | **25,170** |

### 3.9 Torta sencilla — 1 torta / 12 porciones

| Ingrediente | Cantidad | Costo |
|---|---:|---:|
| Harina de trigo | 0,5 kg | 2,500 |
| Azúcar | 0,4 kg | 1,600 |
| Margarina | 0,3 kg | 3,600 |
| Huevos | 6 unidades | 6,000 |
| Leche | 0,3 L | 0,900 |
| Polvo de hornear | 15 g | 1,500 |
| Vainilla | 10 ml | 10,000 |
| **Ingredientes** | | **26,100** |
| Operación | | 12,000 |
| **Costo total** | | **38,100** |

### 3.10 Vasitos de crema — 12 vasitos

| Ingrediente | Cantidad | Costo |
|---|---:|---:|
| Leche | 1,5 L | 4,500 |
| Azúcar | 0,18 kg | 0,720 |
| Fécula de maíz | 0,12 kg | 0,720 |
| Esencia | 8 ml | 8,000 |
| Galleta triturada | 0,18 kg | 0,720 |
| Vasos y tapas | 12 juegos | 6,000 |
| **Ingredientes y empaque** | | **20,660** |
| Operación | | 10,000 |
| **Costo total** | | **30,660** |

## 4. Resumen consolidado de lote

Regla de prueba: precio de pedido = redondear hacia arriba (costo total + 7 monedas). Es una regla matemática para comparar, no un precio aprobado.

| Producto | Rendimiento | Ingredientes | Operación | Costo total | Precio de prueba | Neto/lote |
|---|---:|---:|---:|---:|---:|---:|
| Pan de la casa | 20 | 7,91 | 8 | 15,91 | 23 | 7,10 |
| Galletas caseras | 20 | 11,88 | 8 | 19,88 | 27 | 7,12 |
| Pan agridulce | 20 | 9,58 | 8 | 17,58 | 25 | 7,42 |
| Pan calentano | 16 | 13,43 | 9 | 22,43 | 30 | 7,57 |
| Churros | 20 | 7,55 | 9 | 16,55 | 24 | 7,45 |
| Pan de queso | 16 | 10,56 | 9 | 19,56 | 27 | 7,44 |
| Mantecada (escenario leche) | 92 | 149,00 | 16 | 165,00 | 172 | 7,00 |
| Brazo de reina | 12 | 15,17 | 10 | 25,17 | 33 | 7,83 |
| Torta sencilla | 12 | 26,10 | 12 | 38,10 | 46 | 7,90 |
| Vasitos de crema | 12 | 20,66 | 10 | 30,66 | 38 | 7,34 |

## 5. Comparación por unidad producida

Esta comparación divide el costo y el ingreso del pedido entre el rendimiento del lote. No significa que el juego ya permita pedidos por unidad.

| Producto | Costo por unidad | Ingreso por unidad | Neto por unidad |
|---|---:|---:|---:|
| Pan de la casa | 0,7953 | 1,1500 | 0,3548 |
| Galletas caseras | 0,9940 | 1,3500 | 0,3559 |
| Pan agridulce | 0,8789 | 1,2500 | 0,3711 |
| Pan calentano | 1,4021 | 1,8750 | 0,4729 |
| Churros | 0,8274 | 1,2000 | 0,3726 |
| Pan de queso | 1,2227 | 1,6875 | 0,4648 |
| Mantecada (escenario leche) | 1,7935 | 1,8696 | 0,0761 |
| Brazo de reina | 2,0975 | 2,7500 | 0,6525 |
| Torta sencilla | 3,1750 | 3,8333 | 0,6583 |
| Vasitos de crema | 2,5550 | 3,1667 | 0,6117 |

La mantecada tiene un neto por porción considerablemente menor que los demás productos. El neto por lote cercano a 7 oculta esa diferencia porque su lote tiene 92 porciones.

## 6. Hallazgos y decisiones pendientes

1. **Pan de la casa:** el cálculo ya usa 1 kg de harina, coherente con la ficha del catálogo. La simulación antigua de 2 kg queda como antecedente.
2. **Galletas:** el cálculo ya usa la lista detallada de ingredientes; no suma el kit anterior.
3. **Esencia:** la hipótesis de 10 monedas por 10 ml hace que 5 ml cuesten 5 monedas. Esto influye mucho en galletas y brazo de reina; conviene revisar el parámetro ficticio antes de balancear.
4. **Mantecada:** no se debe habilitar como pedido equivalente a otros lotes sin definir cómo se vende y consume el lote de 92 porciones. La variante leche/agua permanece sin resolver.
5. **Costos operativos:** siguen agrupando mano de obra, energía, equipo y limpieza. No hay datos suficientes para separarlos todavía.
6. **Desperdicio:** no se ha agregado una tasa de merma; incluirla requerirá una regla común y explícita.
7. **Pedidos:** mantener como hipótesis de diseño el pedido por lote completo mientras se simula el balance. La venta parcial o por porción es una alternativa futura, no una función aprobada.
8. **Demanda:** el máximo global de seis pedidos y la reposición gradual siguen siendo supuestos heredados por validar; desbloquear recetas no debe aumentar el total de pedidos.

## 7. Recomendación para la siguiente fase documental

Antes de cualquier especificación técnica:
- Revisar el precio ficticio de esencia y los costos operativos.
- Definir si los pedidos consumen un lote completo para todos los productos y cómo se tratará la mantecada.
- Simular combinaciones de pedidos y perfiles de actividad con la misma demanda global.
- Incorporar merma, empaque y capacidad de inventario cuando se definan reglas consistentes.
- Mantener separada cualquier futura investigación de precios reales en COP hasta decidir qué ciudad/mercado representa el mundo del juego.

**Límite:** este documento es un recálculo de diseño. No aprueba las nueve recetas ficticias, no cambia la receta real, no aprueba precios ni modifica código, economía activa, partida, visuales, integración PAN, Supabase remoto o despliegue.
