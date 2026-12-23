# Auditoría de coherencia entre recetas y costeo — V0.1

**Fecha:** 22 de diciembre de 2026  
**Estado:** revisión documental; decisiones pendientes; no implementada.  
**Rama:** `docs/catalogo-recetas-ficticias-v0-1`

## 1. Objetivo

Comprobar que las cantidades de las fichas del catálogo maestro coincidan con las usadas en las simulaciones económicas. Una receta no puede considerarse balanceada si su costo se calculó con otra cantidad de ingredientes.

La mantecada sigue siendo la única receta real del proyecto. Las otras nueve fichas son propuestas ficticias del juego. Todas las monedas de este informe son internas y ficticias.

## 2. Hallazgos que requieren decisión

### Pan de la casa

| Concepto | Modelo económico anterior | Ficha del catálogo V0.1 |
|---|---:|---:|
| Harina por lote | 2 kg | 1 kg |
| Costo de harina | 10 🪙 | 5 🪙 |
| Costo operativo | 8 🪙 | 8 🪙 |
| Costo total de referencia | 18 🪙 | 15,91 🪙 |
| Precio de prueba | 25 🪙 | 23 🪙 |
| Neto de referencia | 7 🪙 | 7,09 🪙 |

La ficha nueva también detalla agua, azúcar, margarina, levadura y sal. El modelo antiguo agrupaba el costo de operación de manera simplificada. No se deben combinar la receta de 1 kg y el costo del lote de 2 kg.

**Recomendación documental:** usar la ficha física del catálogo como candidata a fuente única de cantidades y recalcular desde cero; conservar la simulación de 2 kg solo como antecedente histórico. No elegir ni aplicar esta decisión al juego sin aprobación.

### Galletas caseras

| Concepto | Modelo económico anterior | Ficha del catálogo V0.1 |
|---|---:|---:|
| Harina por lote | 1 kg | 0,5 kg |
| Complementos | Kit agrupado: 5 🪙 | Ingredientes desglosados |
| Costo de ingredientes | 10 🪙 (harina + kit) | 11,88 🪙 |
| Costo operativo | 8 🪙 | 8 🪙 |
| Costo total de referencia | 18 🪙 | 19,88 🪙 |
| Precio de prueba | 25 🪙 | 27 🪙 |
| Neto de referencia | 7 🪙 | 7,12 🪙 |

El kit anterior y la lista nueva no son intercambiables: contienen supuestos distintos y cantidades diferentes. No sumar el kit de 5 monedas a los ingredientes desglosados.

**Recomendación documental:** conservar una sola ficha de ingredientes y recalcular el costo con esa ficha. La receta detallada del catálogo puede ser la candidata de trabajo; la decisión queda pendiente.

## 3. Comprobación del resto del catálogo

El costeo preliminar indica que los costos de ingredientes de los otros ocho productos se calcularon a partir de las cantidades del catálogo V0.1. Sin embargo, esos valores unitarios son hipótesis ficticias y los costos operativos son estimaciones de balance, no mediciones.

La mantecada conserva la fórmula confirmada: 2 kg de harina, 2 kg de azúcar, 2 kg de margarina, 40 huevos, 40 g de polvo de hornear, aproximadamente 60 ml de esencia y 1 litro de leche/agua; rendimiento de 92 porciones. No se resuelve aquí la variante leche/agua ni se infiere tamaño de porción.

## 4. Fuente única de verdad propuesta

Para evitar futuras contradicciones:

1. El catálogo maestro contiene cantidades, rendimientos y procesos de cada receta.
2. La tabla de precios internos contiene el valor ficticio por unidad de cada ingrediente.
3. El costeo se calcula exclusivamente desde las dos tablas anteriores más el costo operativo explícito.
4. Los precios de pedido se calculan desde el costo total y el modelo comercial aprobado.
5. Las simulaciones indican qué versión de catálogo y costeo usan.
6. Si cambia una receta, se genera una nueva versión y se recalculan costos y simulaciones; no se cambia retroactivamente una producción iniciada.
7. Los precios COP reales, si se investigan, se guardan en un anexo de referencia independiente y nunca se mezclan automáticamente con monedas internas.

## 5. Lista de control antes de cerrar el balance

- [ ] Elegir la ficha definitiva de Pan de la casa.
- [ ] Elegir la ficha definitiva de Galletas.
- [ ] Confirmar los rendimientos propuestos de las nueve recetas ficticias.
- [ ] Mantener intacta la fórmula real de mantecada y documentar sus campos pendientes.
- [ ] Recalcular automáticamente todos los costos desde las fichas elegidas.
- [ ] Separar ingredientes, empaque, energía, equipo, mano de obra y desperdicio cuando haya datos suficientes.
- [ ] Definir el modelo de pedido y el redondeo de monedas.
- [ ] Simular demanda mezclada y perfiles de actividad.
- [ ] Revisar inventario máximo, sobrantes, cancelaciones, reintentos y concurrencia.
- [ ] Obtener aprobación antes de convertir cualquier documento en especificación de implementación.

## 6. Límite

Esta auditoría no aprueba las recetas ficticias, no cambia la fórmula de mantecada y no aprueba precios. No modifica código, interfaz, visuales aprobados, economía activa, partida, integración PAN, Supabase remoto ni despliegue. La rama es exclusivamente documental.
