# Revisión documental — Pan agridulce y Pan calentano V0.2

**Fecha:** 23 de diciembre de 2026  
**Estado:** revisión y propuesta; no aprobada ni implementada.  
**Proyecto:** YESMAN BAKERY, juego web / Telegram Mini App.

## 1. Pan agridulce

**Ficha candidata:** 20 unidades por lote; 7 minutos de juego.

| Ingrediente | Cantidad |
|---|---:|
| Harina de trigo | 1.000 g |
| Agua | 500 ml |
| Azúcar | 140 g |
| Margarina | 80 g |
| Levadura seca | 12 g |
| Sal | 15 g |
| Huevo | 1 unidad |

**Proceso de juego:** mezclar y amasar; reposar; dividir en 20; formar; fermentar; hornear.

**Salida recomendada:** 20 unidades de `SWEET_BREAD_PIECE`; receta `SWEET_BREAD_V1`. Son códigos propuestos, no registros existentes.

**Costeo ficticio de referencia V0.2:** ingredientes 9,578; operación 8,000; total 17,578 monedas internas. Precio de prueba previo 25 y neto matemático 7,422. No aprobado. No es COP ni precio real.

**Revisión:** la ficha tiene cantidades, unidades y rendimiento declarados. No se detecta contradicción interna comparable a los kits antiguos de pan o galletas. Sí requiere unidad `ml`, catálogo de ingredientes, aprobación de ficha, tiempo y costo operativo. El huevo se contabiliza en unidades. No se debe inferir gramaje de pieza, merma ni presentación adicional.

## 2. Pan calentano

**Ficha candidata:** 16 unidades por lote; 8 minutos de juego.

| Ingrediente | Cantidad |
|---|---:|
| Harina de maíz precocida | 700 g |
| Harina de trigo | 300 g |
| Queso rallado | 350 g |
| Leche | 450 ml |
| Margarina | 80 g |
| Huevos | 2 unidades |
| Azúcar | 30 g |
| Polvo de hornear | 12 g |
| Sal | 8 g |

**Proceso de juego:** mezclar harinas y secos; incorporar queso, leche, huevo y margarina; formar 16 piezas; hornear. Se conserva como receta ficticia de juego, no como fórmula regional validada.

**Salida recomendada:** 16 unidades de `PAN_CALENTANO_PIECE`; receta `PAN_CALENTANO_V1`. Son códigos propuestos, no registros existentes.

**Costeo ficticio de referencia V0.2:** ingredientes 13,434; operación 9,000; total 22,434 monedas internas. Precio de prueba previo 30 y neto matemático 7,566. No aprobado. No es COP ni precio real.

**Revisión:** la ficha tiene cantidades, unidades y rendimiento declarados. Requiere que el catálogo distinga harina de maíz precocida de harina de trigo y que el queso rallado sea un insumo propio. La leche se mide en ml; huevos en units. No se debe sustituir la harina de maíz por harina de trigo ni asumir densidades. Falta aprobar la ficha, el tiempo y la operación.

## 3. Comparación y decisiones de integración

| Criterio | Pan agridulce | Pan calentano |
|---|---:|---:|
| Rendimiento | 20 unidades | 16 unidades |
| Tiempo de juego | 7 min | 8 min |
| Costo total simulado | 17,578 | 22,434 |
| Costo por unidad | 0,8789 | 1,4021 |
| Neto de prueba por lote | 7,422 | 7,566 |
| Estación propuesta | Horno | Horno |

Los netos de prueba son cercanos por lote, pero el costo unitario es distinto. No se debe concluir que están equilibrados solo porque el neto de lote sea parecido. Se deben comparar también neto por unidad, neto por minuto, costo de oportunidad de estación y dificultad de abastecimiento.

## 4. Decisiones recomendadas

1. Mantener las cantidades y rendimientos anteriores como fichas candidatas sin alterarlas por inferencia.
2. Mantener ambos productos como lotes completos en la primera propuesta de pedidos: 20 unidades y 16 unidades, respectivamente.
3. No añadir empaque que no aparece en las fichas.
4. Usar el horno como estación compartida; la cola existente evita que se procesen simultáneamente sin límite.
5. No añadir un costo separado por harina de maíz o queso fuera del costo de ingredientes: su costo se paga al comprar inventario, no otra vez al producir.
6. Mantener los tiempos y costos operativos como variables no aprobadas hasta pruebas de ritmo y balance.
7. Antes de activar, implementar unidad `ml` de forma aditiva y validar reservas multiingrediente atómicas.

## 5. Estado

Ambas fichas están suficientemente descritas para continuar la revisión documental, pero **no están aprobadas para implementación**. No se modificó código, rama preview, UI, partida, economía activa, pedidos, marketplace, Supabase remoto, PAN, PR #59 ni despliegue. No se ejecutaron pruebas.

**Siguiente revisión:** Churros y Pan de queso. La mantecada continúa bloqueada por su variante «leche/agua» y esencia aproximada.
