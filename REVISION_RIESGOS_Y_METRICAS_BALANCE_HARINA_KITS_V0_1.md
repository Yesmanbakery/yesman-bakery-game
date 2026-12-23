# Revisión de riesgos y métricas para el balance harina + kits — V0.1

**Fecha:** 23 de diciembre de 2026  
**Estado:** análisis documental y propuesta de medición; no aprobado ni implementado.  
**Ámbito:** YESMAN BAKERY / Telegram Mini App.  
**Documentos base:** `MODELO_SIMPLIFICADO_HARINA_Y_KITS_DIEZ_PRODUCTOS_V0_2.md`, `SIMULACION_BALANCE_HARINA_KITS_V0_1.md` y auditoría estática histórica de fuentes/sumideros.

## 1. Alcance y separación de sistemas

El modelo futuro contempla únicamente harina y kits como recursos comprables/almacenables. Cada lote consume un kit y la cantidad de harina definida para el producto. Los diez productos, salidas y tiempos son parámetros ficticios pendientes de aprobación.

El backend activo inspeccionado sigue siendo el sistema histórico de `BREAD_HOUSE`. Su recompensa de 25 monedas, operación de 8 monedas, harina a 5 monedas/kg, 2 kg por lote, grants de 120 monedas y 12 kg de harina, pedidos y marketplace no deben copiarse automáticamente al nuevo catálogo.

La auditoría histórica identificó además:
- la compra de harina y el costo operativo como sumideros del ciclo antiguo;
- el marketplace como transferencia entre jugadores, no como sumidero neto;
- los grants iniciales como dotaciones, no como ingresos recurrentes;
- el ciclo histórico del pan con +7 monedas netas por pedido recurrente, bajo los supuestos y alcance de esa auditoría.

Estos valores son antecedentes del sistema antiguo, no parámetros aprobados del modelo harina + kits.

## 2. Corrección de lectura de la simulación económica

La simulación anterior calcula un costo directo hipotético por lote y compara pagos que lo recuperan o añaden un excedente. Para interpretarla correctamente deben separarse tres conceptos:

1. **Costo económico imputado:** valor de referencia de la harina y el kit consumidos, incluso si llegaron como grant gratuito.
2. **Gasto real de billetera:** monedas efectivamente debitadas al jugador al comprar esos recursos.
3. **Flujo del sistema:** monedas que entran al sistema por compras y salen por recompensas, grants, ajustes u otros movimientos.

Por tanto, recuperar el costo económico imputado no significa necesariamente devolver al jugador las monedas que gastó: puede haber usado inventario gratuito, sobrante comprado antes o recursos obtenidos por otra vía. Del mismo modo, el dinero cobrado por la tienda no debe contarse como ingreso externo del negocio: es un sumidero para la economía interna, no prueba de ventas reales fuera del juego.

En un escenario simplificado donde todos los recursos se compran al sistema y no hay grants ni otras fuentes, el neto monetario del sistema por lote sería:

`netoSistema = gastoHarina + gastoKit - recompensaPagada`

- Si la recompensa equivale al costo directo, el neto de ese lote es cero.
- Si la recompensa incluye un excedente, el neto del sistema es negativo por ese excedente: se emiten monedas netas.
- Si parte de los recursos procede de grants o inventario inicial, el cálculo de caja del jugador y el flujo de monedas del sistema se separan del costo imputado.

No se debe interpretar el excedente de 0,6 monedas/minuto como una regla de pago recomendada. Fue solo una variable hipotética de sensibilidad.

## 3. Registro de riesgos

| ID | Riesgo | Por qué importa | Control / condición previa |
|---|---|---|---|
| R-01 | Copiar recompensas de `BREAD_HOUSE` al catálogo nuevo | La receta histórica tiene costos, tiempos y contrato propios; el modelo V0.2 es distinto. | Mantener ambos contratos separados y probar regresión; no reutilizar su código o cifras como balance aprobado. |
| R-02 | Confundir costo imputado con gasto de billetera | Grants y sobrantes pueden financiar lotes sin una compra en ese momento. | Registrar origen/lote de inventario y separar costo imputado, débito real y flujo monetario agregado. |
| R-03 | Emitir más monedas que las que se retiran | Las recompensas recurrentes pueden crecer con actividad y población. | Presupuesto explícito de emisión, límites transparentes y monitor de neto agregado antes de activar recompensas. |
| R-04 | Tratar ventas de tienda como ingresos reales externos | La compra de recursos es un sumidero interno, no ingreso de negocio. | Mantener monedas internas separadas de ingresos externos y PAN; no atribuir financiación real a compras ficticias. |
| R-05 | Grants gratuitos distorsionan el margen | Los primeros lotes pueden parecer más rentables que los recurrentes. | Informar por separado inventario gratuito, gasto de caja y costo imputado; medir fase inicial y recurrente. |
| R-06 | Kits demasiado caros o baratos | Puede bloquear recetas o crear rutas dominantes y acumulación de kits no usados. | Simular accesibilidad, sobrantes, velocidad de consumo y equivalencia de valor antes de aprobar precios. |
| R-07 | Una receta domina por monedas/minuto o salida | Los jugadores pueden concentrarse en una sola receta y dejar las demás sin uso. | Medir recompensa neta por minuto activo, utilización y distribución por receta; no aumentar el volumen total de pedidos por añadir productos. |
| R-08 | Jugadores frecuentes concentran recompensas | La actividad puede concentrar saldo y oferta en pocos jugadores. | Comparar cohortes de actividad y concentración agregada; no penalizar desconexión ni otorgar multiplicadores ocultos. |
| R-09 | El marketplace se interpreta como sumidero | La transferencia comprador-vendedor conserva el total de monedas. | Informar por separado transferencias y destrucción/emisión neta; no contar volumen negociado como sink. |
| R-10 | Cambios de precios o recompensas retroactivos | Dañan confianza y pueden generar arbitraje. | Versionar precios y reglas; registrar qué versión aplicó a cada compra, producción y pedido aceptado. |
| R-11 | Abuso por duplicación, concurrencia o reintentos | Puede duplicar recursos, lotes o pagos. | Atomicidad, idempotencia, límites y pruebas de concurrencia/rollback antes de cualquier implementación. |
| R-12 | Inventario sin utilidad o bloqueos de abastecimiento | El jugador puede acumular kits de productos que no puede producir o vender. | Solo ofrecer pedidos de productos desbloqueados, abastecibles y producibles; explicar requisitos antes de comprar. |
| R-13 | Fondo limitado poco transparente | Recompensas que cambian sin aviso pueden percibirse como promesas incumplidas. | Definir periodo, saldo disponible, prioridad y regla de agotamiento antes de abrir el fondo; no reducir pagos ya aceptados. |
| R-14 | Presentar monedas como dinero real o PAN | Puede inducir expectativas económicas incorrectas. | Etiquetar claramente monedas internas; no prometer conversión, retiros ni rentabilidad. |

## 4. Métricas mínimas antes de fijar precios o recompensas

Las métricas siguientes son una propuesta de instrumentación. No se afirma que estén disponibles hoy ni que el backend ya las registre.

### A. Flujo monetario agregado

Medir por día y ventana móvil de 7/30 días:
- saldo agregado al inicio y al final;
- monedas emitidas por grants, pedidos, eventos y ajustes, desglosadas por origen;
- monedas retiradas por compras de harina y kits, desglosadas por SKU y versión de precio;
- costos operativos si se mantienen en el futuro;
- transferencias del marketplace separadas de emisión y sumideros;
- neto monetario: emisiones menos sumideros reales;
- cantidad de jugadores activos y número de operaciones, para contextualizar los totales.

**Fórmula base:**

`netoMonetario = emisiones - sumideros`

Las transferencias P2P no entran en esa fórmula porque no cambian el total del sistema. Los grants se muestran aparte como emisión no recurrente.

### B. Accesibilidad y costo de producción

Por producto y versión:
- precio de kit;
- precio por kg de harina;
- costo imputado de un lote;
- gasto de billetera realmente efectuado;
- proporción de lotes hechos con inventario gratuito o sobrante;
- inventario de harina y kits al inicio/final;
- lotes iniciados, terminados, cancelados y fallidos;
- tiempo real de espera y duración;
- unidades producidas y entregadas.

### C. Recompensa y equidad

Por producto y cohortes de actividad:
- recompensa bruta por pedido;
- gasto imputado y gasto real de billetera;
- excedente neto del jugador;
- excedente por minuto de tiempo activo y por hora de tiempo transcurrido;
- pedidos disponibles, aceptados, entregados, vencidos o no atendidos;
- proporción de jugadores que puede producir al menos una receta elegible;
- saldo mediano y percentiles de saldo, además del promedio;
- concentración de recompensas y de saldo entre cohortes.

Cohortes sugeridas para análisis agregado: ocasional, regular y frecuente, definidas por actividad observada en una ventana publicada. Los umbrales deben elegirse después de observar la distribución real, no inventarse ahora. No se necesita usar IP ni agrupar familias por IP.

### D. Salud del inventario y variedad

- kits comprados, consumidos y retenidos por producto;
- días de inventario disponible;
- recetas sin demanda, sin stock o sin capacidad de producción;
- tasa de conversión de kit comprado a lote terminado;
- tasa de cancelación y desperdicio;
- participación de cada receta en lotes y pedidos;
- señales de receta dominante o producto invendible.

### E. Protección y calidad de datos

- operaciones duplicadas bloqueadas por idempotencia;
- conflictos de concurrencia;
- fallos de transacción y rollbacks;
- discrepancias entre ledger, saldo e inventario;
- intentos de entrega sin lote válido;
- latencia y fallos de endpoints de compra, producción y entrega.

Las métricas deben ser agregadas y minimizar datos personales. No registrar ni utilizar IP para controles económicos ni bloquear hogares por IP compartida.

## 5. Criterios de evaluación antes de aprobación

No fijar un número objetivo hasta obtener una línea base fiable. Para considerar el diseño listo para una decisión, exigir:

1. Conciliación exacta entre ledger y saldos agregados.
2. Conciliación entre inventario inicial + compras + producción/consumo y saldo final por recurso.
3. Separación verificable de grants, compras, recompensas y transferencias P2P.
4. Escenarios de 7 y 30 días con actividad ocasional, regular y frecuente.
5. Sensibilidad ante aumento de jugadores, caída de actividad, inventario gratuito, precios de kits y cambios en demanda.
6. Ninguna recompensa ilimitada sin presupuesto o regla explícita de emisión.
7. Acceso razonable a más de una receta, sin que una ruta sea obligatoria por precios mal calibrados.
8. Reglas transparentes y versionadas, sin cambios retroactivos en pedidos aceptados.
9. Pruebas técnicas de atomicidad, idempotencia, concurrencia, rollback y reconciliación antes de activar.
10. Revisión separada de cualquier afirmación sobre valor externo, PAN o retiros.

## 6. Orden de trabajo recomendado

1. Mantener la economía activa y `BREAD_HOUSE` sin cambios.
2. Definir qué eventos y campos se necesitan para medir los flujos, sin instrumentarlos aún.
3. Obtener una línea base observada de la economía actual mediante revisión autorizada, sin modificar datos.
4. Diseñar precios hipotéticos de harina y kits en escenarios bajo/medio/alto, una vez que existan objetivos de accesibilidad y datos de uso.
5. Ejecutar simulación por perfiles, stock y demanda.
6. Comparar la recuperación exacta de costos con un fondo de recompensas limitado y un presupuesto de emisión.
7. Presentar decisiones separadas para aprobación: precios, recompensas, grants, límites y política de pedidos.
8. Solo con aprobación concreta, preparar un contrato técnico aislado y pruebas locales.

## 7. Conclusión

La prioridad no es maximizar la recompensa por lote, sino mantener una relación estable entre costo, tiempo, progresión, utilidad de los recursos y emisión monetaria.

El modelo de fondo limitado es una opción prudente para estudiar recompensas adicionales, no una decisión final. Antes de parametrizarlo hacen falta métricas fiables y un presupuesto que no dependa de nuevos jugadores. El modelo de recuperación exacta sigue siendo la referencia conservadora para comparar. Ninguna de estas monedas internas equivale a PAN ni a dinero retirable.

## 8. Límites del trabajo

Este documento es exclusivamente documental en `docs/catalogo-recetas-ficticias-v0-1`. No cambia código, UI, visuales aprobados, partida, economía activa, pedidos, marketplace, rama preview, base de datos ni Supabase remoto. No ejecuta pruebas, migraciones, despliegues ni merges. No modifica PAN, PR #59 ni archivos o fórmulas de la panadería real.
