# Hoja de ruta priorizada para cerrar el diseño antes de implementar — V0.1

**Fecha:** 23 de diciembre de 2026  
**Proyecto:** YESMAN BAKERY / Telegram Mini App.  
**Rama:** `docs/catalogo-recetas-ficticias-v0-1`  
**Estado:** organización documental de dependencias; no aprueba decisiones ni autoriza implementación.

## 1. Propósito

Ordenar los pendientes para no fijar precios, recompensas ni contratos técnicos sobre recetas, SKU o unidades todavía incompletos. La ruta distingue decisiones de producto, verificaciones documentales y trabajo técnico futuro.

## 2. Dirección ya confirmada

- Compra de ingredientes individuales como vía principal.
- Mantener la compra actual de harina, sin alterar su contrato histórico.
- Kits opcionales como comodidad; deben acreditar los mismos ingredientes al inventario y no obligar a recomprar lo que el jugador ya posee.
- Mantener como línea base los grants actuales separados: 120 monedas y 12 kg de harina.
- No activar recetas nuevas ni cambiar pedidos, recompensas, economía, PAN o la interfaz aprobada.

## 3. Orden de prioridad y dependencias

| Prioridad | Bloque | Qué debe cerrarse | Depende de | Salida verificable |
|---|---|---|---|---|
| P0 | Proteger la referencia actual | Mantener separado el juego de otros proyectos; preservar `BREAD_HOUSE`, compra de harina, grants y pedidos históricos. | Ninguna; regla permanente. | Inventario de referencia y pruebas de no regresión identificadas. |
| P1 | Cerrar fichas de producto | Revisar las nueve recetas ficticias: ingredientes, cantidades, rendimiento, tiempo, presentación y estación. Confirmar aparte los datos pendientes de la mantecada, sin inventar equivalencias. | Decisiones de producto del catálogo. | Fichas versionadas, completas y aprobadas; recetas bloqueadas siguen inactivas. |
| P2 | Cerrar identidad y unidades de SKU | Resolver ingredientes compartidos y distintos; gramos/unidades/ml; agua; aceite; azúcar pulverizada; esencia de vasitos; galleta triturada; vaso+tapa. | P1 para saber qué consume cada receta. | Catálogo canónico sin duplicados, unidades compatibles y rutas de abastecimiento definidas. |
| P3 | Cerrar paquetes y kits | Confirmar presentaciones; definir compra por SKU; decidir cómo se calcula kit completo y kit de reposición; conservar sobrantes. | P2. | Tabla de paquetes con contenido, unidad, precio pendiente/confirmado y equivalencia de kit. |
| P4 | Costear y simular abastecimiento | Definir precios internos de paquetes; comparar compra individual, kit completo y kit de reposición con idénticos grants y perfiles ocasional/regular/frecuente. | P1–P3. | Simulación reproducible de gasto, saldo, lotes posibles, sobrantes y sesgo por especialización. |
| P5 | Cerrar elegibilidad y asignación de pedidos | Definir desbloqueo, abastecibilidad, stock actual, fallback y distribución entre productos; conservar reglas históricas de pedidos. | P1–P4 y contrato de producción viable. | Matriz de casos y simulación de tablero para stock cero/parcial/suficiente, especialización y falta de insumos. |
| P6 | Cerrar balance económico | Recalcular costo operativo, precio/recompensa, neto, emisión y sumideros; probar perfiles y escenarios adversos. | P4–P5. | Balance aprobado con límites, supuestos, métricas y controles antiabuso. |
| P7 | Contrato técnico y pruebas | Especificar API, migración aditiva, compra multi-SKU, reservas, producción, entrega, ledger, idempotencia, concurrencia y rollback. | P1–P6. | Contrato técnico completo y matriz de pruebas antes de tocar código. |
| P8 | Implementación aislada | Implementar en rama nueva, sin alterar preview estable; pruebas locales y revisión de seguridad. | P7 y autorización concreta para empezar. | CI identificada, pruebas locales y revisión; sin merge/despliegue automático. |

## 4. Qué puede avanzarse sin decisiones del usuario

1. Revisiones estáticas adicionales de código y contratos existentes, sin tocar servicios remotos.
2. Reconciliación de fichas, SKU y unidades contra documentos ya creados.
3. Matrices de casos de prueba y simulaciones sin precios, claramente etiquetadas como hipotéticas.
4. Identificación de contradicciones y dependencias entre documentos.
5. Preparación de opciones comparables y criterios de aceptación.

## 5. Qué no debe decidirse por inferencia

Requiere aprobación expresa cuando llegue el momento:
- ficha final, rendimiento, presentación, estación y tiempos de cada producto;
- identidad de ingredientes ambiguos y soporte de ml;
- presentaciones y precios internos de paquetes;
- composición, precio o descuento de kits;
- cambios a grants iniciales;
- desbloqueos, elegibilidad, asignación y recompensas de pedidos;
- cualquier cambio de código, base de datos remota, merge o despliegue.

La preferencia de compra individual + harina existente + kits opcionales se considera dirección confirmada, pero no aprueba esos detalles.

## 6. Bloqueos críticos que impiden costear con rigor

- Los SKU nuevos no tienen precios operativos aprobados.
- Leche, agua y vainilla requieren unidad ml y contrato compatible.
- Agua no tiene definida su política de compra.
- Galleta triturada puede ser insumo comprado o producto intermedio.
- Esencia de vasitos no tiene identidad confirmada; no asumir vainilla.
- Azúcar pulverizada puede ser SKU separado o transformación; no asumir equivalencia.
- Aceite sigue imputado por lote sin consumo físico medido.
- Vaso+tapa necesita presentación y SKU indivisible confirmados.

Hasta resolverlos, los cálculos de compra total y saldo serían incompletos o falsamente precisos.

## 7. Criterios de equidad y sostenibilidad

- La compra individual debe ser suficiente; el kit solo añade comodidad.
- Un kit debe acreditar únicamente lo que corresponde y no duplicar existencias.
- Los sobrantes deben conservarse salvo decisión explícita y justificada.
- No favorecer automáticamente a quien se especializa en productos que consumen harina.
- No asignar pedidos de recetas bloqueadas o sin ruta funcional de abastecimiento/producción.
- No convertir falta temporal de stock en bloqueo permanente de receta.
- No aumentar recompensas para compensar costos todavía desconocidos.
- No depender de nuevos jugadores, inflación de moneda o PAN para sostener recompensas.
- Medir jugadores ocasionales, regulares y frecuentes; evitar que la actividad continua sea requisito para progresar.

## 8. Estado de cierre

La fase actual es de diseño y auditoría documental. P1–P6 siguen abiertos; P7 solo puede prepararse a nivel de especificación cuando sus dependencias estén cerradas; P8 no está autorizado. No hay precios ni recompensas definitivos.

No se modificó código, UI, partida, rama preview, base de datos ni economía activa. No se consultó Supabase remoto, no se ejecutaron pruebas ni migraciones, no hubo merge ni despliegue. No se tocó PAN ni PR #59.

**Siguiente paso seguro:** continuar con una revisión cruzada de contradicciones entre fichas, SKU, paquetes y reglas de pedidos; registrar bloqueos concretos sin aprobar recetas ni fijar precios.
