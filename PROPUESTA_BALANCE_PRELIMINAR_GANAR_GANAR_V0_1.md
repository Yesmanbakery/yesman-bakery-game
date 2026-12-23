# Propuesta de balance preliminar ganar-ganar — V0.1

**Fecha:** 23 de diciembre de 2026  
**Estado:** propuesta de criterios y puertas de aprobación; no aprobada ni implementada.  
**Rama:** `docs/catalogo-recetas-ficticias-v0-1`  
**Proyecto:** juego web YESMAN BAKERY / Telegram Mini App.

## 1. Propósito

Consolidar qué principios pueden orientar el balance, qué cifras deben seguir siendo variables y qué datos impiden aprobar el catálogo y las recompensas.

La meta es que el juego y sus jugadores se beneficien mutuamente:
- que el jugador casual pueda avanzar cuando vuelve, sin castigo por no conectarse;
- que el jugador frecuente obtenga una ventaja razonable por completar más trabajo, sin multiplicadores abusivos;
- que el sistema controle costos, fuentes, sumideros y emisión de monedas;
- que el proyecto pueda sostenerse como producto antes de plantear cualquier economía externa;
- que ninguna recompensa dependa de que entren jugadores nuevos para pagar a los anteriores.

Este documento no promete ganancias reales, no convierte monedas internas en dinero y no activa PAN.

## 2. Principios que sí se pueden conservar

### 2.1 Economía transparente por lote

Cada pedido debe mostrar y registrar:
- producto y versión de receta;
- lote y unidades físicas producidas;
- ingredientes y consumibles realmente descontados;
- empaque separado cuando corresponda;
- costo operativo explícito;
- recompensa bruta;
- costo total cargado;
- resultado neto del jugador.

Un lote solo puede generar su resultado económico una vez. Las porciones o paquetes no pueden volver a generar el margen completo del lote.

### 2.2 Separar onboarding de rentabilidad recurrente

La dotación inicial de monedas e ingredientes debe identificarse como ayuda de inicio. No debe presentarse como rentabilidad repetible.

Para el `BREAD_HOUSE` actual, los 12 kg iniciales de harina cubren seis lotes de 2 kg. El resultado visible de esos seis pedidos usa harina subvencionada; después, al comprar harina, el margen recurrente es distinto. Los informes deben mostrar ambas cosas separadas.

### 2.3 Inactividad sin deuda de pedidos

Conservar como principio la regla de no acumular reposiciones durante los días desconectados. Al regresar, el jugador retoma el ciclo sin una avalancha de pedidos ni una penalización retroactiva.

No premiar solo por abrir la aplicación repetidamente. Una visita debe importar cuando permite completar una acción real.

### 2.4 Demanda global compartida

Desbloquear más recetas debe ampliar variedad, no multiplicar espacios, frecuencia de reposición ni presupuesto de recompensas por sí solo.

Los seis espacios simultáneos y el reloj global de cuatro horas son la referencia técnica inspeccionada. No equivalen a un límite de seis pedidos diarios. No cambiarlos sin una simulación y aprobación específicas.

### 2.5 Variedad y protección contra especialización

La rotación equilibrada por jugador es la opción provisional más predecible entre los modelos de asignación estudiados. Reduce la posibilidad de que todos elijan el producto más rentable por minuto y mantiene la variedad.

La rotación no debe forzar pedidos que el jugador no puede abastecer. Solo se deben incluir productos aprobados, desbloqueados y producibles. Esta es una recomendación documental, no una función activa.

### 2.6 Recompensa justa, no idéntica por obligación

No se debe usar +7 monedas por lote como regla universal. El rendimiento de lote, tiempo, dificultad, demanda y costo varían. Tampoco se debe pagar automáticamente más solo por tener un tiempo de producción artificialmente largo.

La recompensa debe quedar dentro de bandas justificadas y ser entendible antes de aceptar el pedido. Su fórmula debe elegirse con datos de tiempos, costos y distribución de pedidos validados.

### 2.7 Control de emisión y de sumideros

Medir juntos:
- monedas emitidas por pedidos y ayudas;
- monedas gastadas en ingredientes, operación y otros sumideros;
- transferencias entre jugadores;
- saldos acumulados y concentración;
- emisión neta por jugador y periodo.

Una transferencia de marketplace entre comprador y vendedor, sin comisión, redistribuye saldo pero no elimina monedas. No crear cargos artificiales solo para quemar monedas; cualquier sumidero futuro debe ofrecer una utilidad clara y voluntaria.

## 3. Cifras que deben seguir siendo variables

| Parámetro | Valor documental actual | Estado |
|---|---:|---|
| Harina de trigo | 5 🪙/kg | Hipótesis interna; no aprobada |
| Azúcar | 4 🪙/kg | Hipótesis interna; no aprobada |
| Margarina | 12 🪙/kg | Hipótesis interna; no aprobada |
| Huevo | 1 🪙/unidad | Hipótesis interna; no aprobada |
| Esencia/vainilla | 10 🪙/10 ml | Hipótesis sensible; no aprobada |
| Leche | 3 🪙/litro | Hipótesis interna; no aprobada |
| Agua | 0,10 🪙/litro | Hipótesis interna; no aprobada |
| Aceite de churros | 4 🪙/lote imputado | Pendiente de definir consumo y evitar doble conteo |
| Empaque vaso+tapa | 0,50 🪙/juego | Hipótesis interna; no aprobada |
| Costos operativos | 8–16 🪙/lote | Estimaciones agregadas; no medidas |
| Neto objetivo por pedido | Aproximadamente 7 🪙 en escenarios anteriores | No aprobar como regla fija |
| Tiempo de producción | 5–15 min en fichas candidatas | Tiempo de juego; no validado |
| Rendimientos de nueve recetas ficticias | 12–20 unidades según ficha | Propuesta de diseño; no aprobada |

Estos importes son monedas internas ficticias. No son precios de proveedores, COP ni equivalencias de PAN. No deben usarse como referencia de la economía colombiana real.

## 4. Datos bloqueantes antes de aprobar recetas

### Mantecada — única receta real

Se conserva la fórmula aportada y el rendimiento de 92 porciones. No se debe:
- elegir leche o agua;
- convertir «aprox. 60 ml» de esencia en una cantidad exacta de reserva;
- inventar gramos por porción, tamaño de molde o proceso real;
- habilitar producción digital exacta hasta resolver los datos necesarios para descontar inventario de forma reproducible.

El cálculo con leche y con agua solo son escenarios contables.

### Nueve productos ficticios

Siguen siendo candidatos, no recetas aprobadas. Deben revisarse:
- cantidades y unidades;
- rendimientos;
- tiempos de juego;
- insumos y abastecimiento;
- empaque y mermas;
- proceso de producción en el juego.

### Churros

El aceite no tiene volumen consumido medible ni regla de recuperación. Debe quedar en una sola categoría de costo y fuera del doble conteo con operación.

### Vasitos de crema

El vaso y la tapa deben descontarse por unidad. El costo de empaque debe quedar separado de operación.

### Brazo de reina y torta sencilla

Las 12 porciones son propuestas de rendimiento del juego. Antes de implementar debe definirse si el inventario guarda lote, rollo/torta o porciones, y cómo se evita que un lote genere varias veces el margen total.

## 5. Modelo de recompensa recomendado para seguir estudiando

No aprobar aún un modelo final. La siguiente iteración debería probar:
1. asignación por rotación equilibrada para reducir la especialización;
2. recuperación completa de costos por lote;
3. una recompensa neta dentro de bandas justificadas por tiempo, dificultad y demanda;
4. un límite de emisión medible por jugador y periodo, si los datos demuestran que hace falta;
5. conservación de oportunidades no usadas durante la inactividad, sin exigir conexión diaria.

La recompensa no debe depender de un porcentaje del costo únicamente: eso puede pagar más a una receta cara sin que el jugador aporte más tiempo o valor. Tampoco debe depender solo del tiempo: un tiempo largo no demuestra demanda ni dificultad.

El modelo de presupuesto global puede estudiarse más adelante, pero primero hay que definir el periodo, qué ocurre con los pedidos incompletos, cómo se conserva la parte no usada y cómo se evita castigar al jugador casual. No se debe introducir un límite diario sin aprobación.

## 6. Puertas de aprobación

No se considera listo para implementación hasta cumplir todas estas puertas:

- [ ] catálogo y cantidades de cada receta aprobados;
- [ ] mantecada con sus datos de inventario pendientes resueltos;
- [ ] unidades de compra, consumo, producción, inventario y pedido reconciliadas;
- [ ] precios internos ficticios revisados como conjunto;
- [ ] operación, aceite, empaque y mermas sin duplicación;
- [ ] tiempos y rendimientos de juego validados;
- [ ] modelo de pedido y asignación aprobado;
- [ ] recompensa neta y presupuesto de emisión simulados;
- [ ] perfiles casual, frecuente e intensivo revisados;
- [ ] pruebas de inventario, concurrencia, idempotencia y rollback definidas;
- [ ] compatibilidad con `BREAD_HOUSE` histórico protegida.

## 7. Conclusión

El modelo actual sirve como base para estudiar, no para aprobar precios. La aritmética del costeo es coherente, pero la justicia de la recompensa y la sostenibilidad dependen de datos aún provisionales.

La mejor decisión por ahora es no apresurar la expansión: conservar las reglas técnicas que ya están claras, mantener la rotación equilibrada como candidata, medir emisión y actividad, y cerrar primero los datos que bloquean recetas y costos.

**Límite:** propuesta documental. No modifica código, UI, visuales aprobados, partida, economía activa, pedidos, reloj, marketplace, PAN, Supabase remoto ni despliegue. No aprueba ninguna receta, precio, costo, recompensa ni límite nuevo.


## 9. Salvaguarda de emisión: hallazgo del escenario máximo

La auditoría de fuentes/sumideros confirma que el ciclo activo BREAD_HOUSE deja +7 monedas netas recurrentes por entrega, después de comprar 2 kg de harina y pagar operación. El marketplace redistribuye monedas, pero no las elimina.

El escenario máximo teórico del reloj de cuatro horas, si se completa un pedido y se libera espacio en cada ciclo, equivale a seis reposiciones diarias:
- BREAD_HOUSE activo: hasta 180 entregas/30 días y +1.260 🪙 netas por jugador en el escenario extremo;
- catálogo candidato: hasta 180 entregas/30 días y +1.334,90 🪙 usando el promedio preliminar de 7,4161 🪙, todavía no aprobado.

Estas cifras no son observaciones ni proyecciones de actividad real. Sirven para demostrar que el reloj actual no es por sí solo un control suficiente de emisión.

**Recomendación añadida:** antes de habilitar recetas nuevas, estudiar una política explícita de emisión y usos voluntarios de monedas con valor para el jugador. No introducir comisiones artificiales, límites diarios ni pérdida de recompensas no reclamadas sin una simulación y aprobación específicas. El saldo interno debe seguir separado de PAN y dinero real.
