# Matriz de trazabilidad — aviso de sustitución V0.1

**Estado:** SUPERADA para diseño futuro por `MODELO_SIMPLIFICADO_HARINA_Y_KITS_DIEZ_PRODUCTOS_V0_2.md`.

La matriz anterior de SKU individuales, unidades ml, paquetes comerciales y componentes separados deja de ser una especificación vigente. No usarla para implementar el juego.

## Regla vigente

- Recursos comprables: harina y kits, nada más.
- Cada lote consume una cantidad de harina y un kit del producto.
- El kit es un único objeto de inventario; sus componentes temáticos no se desglosan ni se consumen por separado.
- Todas las recetas del juego, incluida Mantecada, son ficticias.
- La fórmula real y el rendimiento real de Mantecada quedan excluidos.
- El modelo de diez productos, cantidades de harina, contenidos temáticos de kits, rendimientos y tiempos está en `MODELO_SIMPLIFICADO_HARINA_Y_KITS_DIEZ_PRODUCTOS_V0_2.md`.

## Contratos históricos

El SKU de harina actual y la receta histórica backend `BREAD_HOUSE` no se modifican en esta fase. Los nuevos kits son conceptos documentales; no existen todavía en el backend.
