# Auditoría del costo operativo y los consumibles — V0.1

**Fecha:** 23 de diciembre de 2026  
**Estado:** auditoría documental y propuesta de clasificación; no aprobada ni implementada.  
**Rama:** `docs/catalogo-recetas-ficticias-v0-1`.

## 1. Objetivo

Separar los conceptos que hoy están agrupados en el costo operativo y comprobar que aceite, empaque y mano de obra no se cobren dos veces ni reduzcan injustamente la recompensa del jugador.

Todos los importes son monedas internas ficticias. No son costos reales ni COP.

## 2. Costos operativos actuales del modelo

| Producto | Operación por lote | Tiempo de juego | Operación por minuto |
|---|---:|---:|---:|
| Pan de la casa | 8 | 5 min | 1,60 |
| Galletas caseras | 8 | 6 min | 1,33 |
| Pan agridulce | 8 | 7 min | 1,14 |
| Pan calentano | 9 | 8 min | 1,13 |
| Churros | 9 | 8 min | 1,13 |
| Pan de queso | 9 | 8 min | 1,13 |
| Mantecada (escenario de juego) | 16 | 10 min | 1,60 |
| Brazo de reina | 10 | 12 min | 0,83 |
| Torta sencilla | 12 | 15 min | 0,80 |
| Vasitos de crema | 10 | 10 min | 1,00 |

La relación varía entre 0,80 y 1,60 monedas por minuto, el doble entre extremos. Esto no prueba que el modelo esté mal: los equipos y procesos pueden tener costos distintos. Pero hoy no existe un desglose que explique esa diferencia. Los importes son estimaciones de balance, no mediciones.

## 3. Frontera de costos recomendada

Para evitar doble conteo y mantener la recompensa clara, se recomienda separar así:

| Concepto | Dónde registrarlo | Regla |
|---|---|---|
| Harina, azúcar, huevos, leche, etc. | Ingredientes | Descontar según cantidad física de la receta. |
| Aceite de churros | Consumible específico | Cobrar una sola vez como insumo imputado hasta conocer volumen y recuperación. |
| Vaso y tapa de vasitos | Empaque | Descontar un juego por unidad producida. |
| Energía de horno, estufa o fritura | Operación | Incluir solo si no está cobrada en otro concepto. |
| Uso/desgaste de equipo | Operación | Imputación explícita y versionada; no presentarla como medición real. |
| Agua y materiales de limpieza | Operación o consumibles de limpieza | Elegir una sola categoría y no duplicar. |
| Mano de obra del jugador | No cargar como costo oculto | El jugador aporta el tiempo y recibe la recompensa neta; cobrarle su propia mano de obra sin acreditársela sería una doble penalización. |
| Salario de empleado futuro | Salario separado | Solo cuando exista personal implementado: el gasto debe corresponder a un pago/beneficio explícito y no ocultarse en operación. |
| Merma | Merma separada | Aplicar solo cuando exista una tasa y regla física aprobadas. |

Esta clasificación es una recomendación para el diseño. No cambia el costeo actual ni activa sistemas de personal.

## 4. Casos que necesitan una aclaración específica

### Churros

La ficha ya imputa 4 🪙 de aceite por lote y además 9 🪙 de operación.

- No se ha demostrado que exista doble conteo.
- Para evitarlo, la operación debe declarar expresamente que excluye el aceite.
- Hasta que se conozca volumen consumido y recuperación, los 4 🪙 son un parámetro de simulación, no un costo físico validado.
- Si el juego decide que el aceite es inventario reutilizable, habrá que modelar existencias, reposición, pérdida y vida útil; no asumirlo ahora.

### Vasitos de crema

El lote produce 12 vasitos y descuenta 12 juegos de vaso+tapa por 6 🪙.

- El empaque ya está incluido en ingredientes y consumibles.
- La operación de 10 🪙 debe excluir vasos y tapas.
- El inventario debe descontar un juego por cada vasito producido, no un único juego por lote.

### Mantecada

La operación de 16 🪙 es una hipótesis de juego. La receta real no contiene un proceso completo validado en este proyecto, por lo que no es posible desglosar energía, equipo o limpieza sin inventar datos.

- Mantener el importe solo como escenario contable.
- No inferir consumo eléctrico, tiempo real, equipo o proceso.
- No usar este valor como costo operativo real ni como razón para habilitar producción digital.

## 5. ¿Debe incluirse la mano de obra en operación?

**Recomendación: no incluir el trabajo del propio jugador como un costo que se le descuenta a sí mismo.**

En un juego donde el jugador realiza la producción, el tiempo es parte de su contribución. La recompensa neta debe reconocer ese esfuerzo. Si además se descuenta una mano de obra ficticia sin que el jugador reciba un pago, el sistema reduce su recompensa dos veces: primero exige tiempo y luego lo registra como gasto.

Si en el futuro se contratan empleados:
- sus salarios deben aparecer como una partida separada;
- el jugador debe conocer el costo antes de contratar;
- el pago debe estar vinculado a una función real del juego;
- no se debe esconder el salario dentro del costo operativo general.

Esto no significa que el jugador no deba pagar energía o uso de equipo. Significa que cada costo debe corresponder a un recurso o servicio identificable.

## 6. ¿Conviene cobrar operación por minuto?

Los valores actuales no son proporcionales al tiempo. Aplicar una tarifa plana por minuto sería más sencillo, pero tampoco está justificado: los productos usan equipos y procesos diferentes y los tiempos son parámetros de juego no validados.

Por tanto:
- no reemplazar ahora los importes por una tarifa automática por minuto;
- mantenerlos como hipótesis separadas por producto;
- justificar cada diferencia mediante componentes explícitos de operación;
- cuando existan datos de consumo y tiempos fiables, recalcular con una regla común.

Una alternativa de diseño futura sería una base de operación más un suplemento por tipo de equipo, siempre que las reglas sean transparentes y fáciles de auditar. No se asignan importes a esa alternativa en esta versión.

## 7. Propuesta de clasificación por producto

| Producto | Operación provisional | Excluir explícitamente |
|---|---:|---|
| Pan de la casa | 8 | Ingredientes y mano de obra del jugador |
| Galletas caseras | 8 | Ingredientes y mano de obra del jugador |
| Pan agridulce | 8 | Ingredientes y mano de obra del jugador |
| Pan calentano | 9 | Ingredientes y mano de obra del jugador |
| Churros | 9 | Aceite imputado, ingredientes y mano de obra del jugador |
| Pan de queso | 9 | Ingredientes y mano de obra del jugador |
| Mantecada | 16 (solo escenario) | Ingredientes y mano de obra; proceso real no definido |
| Brazo de reina | 10 | Ingredientes y mano de obra del jugador |
| Torta sencilla | 12 | Ingredientes y mano de obra del jugador |
| Vasitos de crema | 10 | Ingredientes, 12 juegos de empaque y mano de obra del jugador |

Los importes siguen sin aprobar. Esta tabla solo define qué no debe volver a cobrarse en dos partidas.

## 8. Resultado y siguientes pasos

Se puede conservar como principio:
- ingredientes por cantidad física;
- consumibles específicos una sola vez;
- empaque por unidad;
- operación separada y transparente;
- mano de obra del jugador no descontada como costo oculto;
- salario futuro como partida separada si se implementa personal.

Siguen pendientes:
- desglosar o justificar los importes operativos por producto;
- decidir cómo modelar el aceite de churros;
- validar los empaques y mermas;
- mantener la mantecada bloqueada hasta resolver sus datos de producción e inventario;
- verificar precisión decimal de saldo y ledger antes de definir importes fraccionarios.

**Límite:** revisión documental y propuesta. No aprueba costos, recetas, precios ni recompensas. No modifica código, UI, partida, economía activa, personal, pedidos, PAN, Supabase remoto ni despliegue.
