# Diseño de unidades y abastecimiento multiingrediente — V0.1

**Fecha:** 22 de diciembre de 2026  
**Estado:** diseño técnico propuesto; no implementado ni aprobado para migración.  
**Proyecto:** YESMAN BAKERY — juego web / Telegram Mini App.  
**Rama:** docs/catalogo-recetas-ficticias-v0-1.

## 1. Objetivo y límites

Definir un modelo aditivo para que una receta pueda reservar ingredientes medidos en gramos, mililitros o unidades, y para que el jugador pueda abastecer esos ingredientes sin alterar la economía histórica.

Este documento no crea tablas ni migraciones. No activa recetas, no cambia la UI, no conecta a Supabase remoto y no modifica la rama del preview.

La mantecada sigue siendo la única receta real. Las otras nueve recetas son ficticias. Ninguna ficha ambigua se completa por inferencia.

## 2. Principios no negociables

1. Cada insumo tiene una unidad canónica de inventario.
2. La receta consume el mismo tipo de unidad que almacena el inventario de ese insumo.
3. Gramos y mililitros son dimensiones diferentes. No se convierten entre sí.
4. Las unidades discretas (huevos, vasos, tapas, piezas) no se convierten a gramos ni ml.
5. El inventario histórico de harina permanece en gramos y conserva su cantidad.
6. Los lotes ya creados conservan su receta, versión, reservas y datos históricos.
7. Una compra de ingredientes y su débito de monedas deben ser atómicos e idempotentes.
8. Un error de stock o de saldo no puede dejar compras parciales.
9. No se habilitan costos, precios ni recompensas por defecto.
10. Las nuevas recetas solo se registran cuando sus fichas y costos estén aprobados.

## 3. Unidades canónicas propuestas

| Unidad técnica | Dimensión | Uso | Ejemplos |
|---|---|---|---|
| grams | masa | cantidades enteras en gramos | harina, azúcar, margarina, queso |
| ml | volumen | cantidades enteras en mililitros | agua, leche, vainilla |
| units | conteo | unidades discretas | huevos, vasos, tapas, kits |

La interfaz puede mostrar etiquetas en singular/plural o nombres comerciales, pero el servidor debe guardar un código estable de unidad. No se deben guardar etiquetas traducidas como unidad técnica.

### Decisión de precisión

Las fichas actuales expresan cantidades enteras de gramos, ml y unidades. Por eso, la propuesta inicial mantiene cantidades enteras (bigint) y agrega ml como tercera unidad permitida. No hace falta introducir decimales para las fichas actuales.

Si una futura receta exige 0,5 g, 2,5 ml u otra fracción, deberá diseñarse una precisión explícita y migración separada. No redondear cantidades silenciosamente.

### Ingredientes que requieren aclaración

- Mantecada: la ficha dice «leche/agua» y esencia «aprox. 60 ml». El modelo soporta ambos líquidos, pero no elige cuál se consume ni convierte una cantidad aproximada en una cantidad exacta.
- Churros: el aceite figura como «1 lote imputado». No se debe convertir ese dato a ml. Hasta decidir si es gasto por lote o insumo inventariable, debe permanecer fuera de la reserva multiingrediente.
- Harina de trigo y harina de maíz son insumos distintos, aunque ambos se midan en gramos.
- Azúcar blanca, azúcar pulverizada y azúcar de cobertura deben tener códigos separados si el diseño del juego las trata como existencias distintas; no se deben intercambiar solo porque compartan unidad.

## 4. Contrato de datos recomendado

Los nombres siguientes son conceptos del diseño, no nombres de tablas existentes.

### A. Catálogo de insumos

Cada insumo debe tener:
- código inmutable (item_code);
- nombre visible;
- unidad canónica (grams, ml o units);
- estado (activo/inactivo);
- categoría visual opcional;
- política de compra (paquete, cantidad y precio);
- versión o fecha de vigencia de la presentación comercial.

Regla: un item_code solo puede tener una unidad canónica. No permitir que el mismo código aparezca como gramos en una receta y ml en el inventario.

### B. Inventario del jugador

La existencia del jugador debe guardar:
- jugador;
- código de insumo;
- cantidad entera disponible;
- unidad canónica;
- fecha de actualización.

La unidad del inventario debe coincidir con la unidad canónica del catálogo. Las reservas reducen la cantidad disponible dentro de la misma transacción que crea el trabajo.

### C. Ingredientes de receta

Cada línea de receta debe guardar:
- código de receta y versión;
- código de insumo;
- cantidad entera requerida;
- unidad;
- orden de presentación opcional.

La validación de activación debe comprobar que todos los insumos existen, están activos y usan su unidad canónica. La suma de líneas repetidas del mismo insumo debe normalizarse o rechazarse antes de activar.

### D. Reserva por trabajo

Cada trabajo debe conservar una copia inmutable de:
- código y versión de receta;
- código de insumo;
- cantidad reservada;
- unidad;
- referencia al trabajo.

La reserva no debe depender de la ficha actual una vez iniciado el lote. Editar una receta futura no cambia los insumos de una producción que ya está en cola.

### E. Producto terminado

El producto de salida debe ser un SKU distinto del código de receta cuando sea necesario. Cada versión define:
- SKU de salida;
- cantidad producida;
- unidad comercial de salida;
- duración;
- costo operativo.

No usar grams, ml ni units como sustitutos de una etiqueta comercial. Por ejemplo, un SKU de MANTECADA_PORTION puede tener unidad técnica units y etiqueta visible «porciones».

## 5. Reglas de compatibilidad y validación

Antes de activar una versión de receta:

1. El código de receta y su versión son únicos e inmutables.
2. El SKU de salida existe y tiene unidad canónica.
3. Cada ingrediente existe y está activo.
4. La unidad de cada ingrediente coincide exactamente con su unidad canónica.
5. Las cantidades son positivas y enteras.
6. La receta declara duración y costo operativo aprobados.
7. El rendimiento y la unidad comercial de salida están definidos.
8. No hay ingredientes ambiguos ni cantidades aproximadas pendientes.
9. La receta no reutiliza un SKU histórico con otro significado.
10. La activación no altera pedidos, lotes o inventario ya existentes.

En producción, el servidor debe bloquear las filas de inventario requeridas y comprobar todas las existencias antes de descontar. Si falta un solo ingrediente, la transacción completa se revierte: no se descuenta nada, no se cobra operación, no se crea un trabajo y no se registra ledger parcial.

## 6. Abastecimiento multiingrediente

### Modelo recomendado: compra de paquetes cerrados

Para evitar precios fraccionarios por gramo o ml, cada insumo se vende inicialmente en paquetes definidos:

| Ejemplo ilustrativo | Contenido de paquete | Unidad inventariada |
|---|---:|---|
| Harina de trigo | paquete de 1.000 g | grams |
| Leche | paquete de 1.000 ml | ml |
| Huevos | paquete de 6 unidades | units |
| Vainilla | paquete de 100 ml | ml |

Los tamaños anteriores son ejemplos de estructura, no presentaciones ni precios aprobados.

Cada opción de compra debe declarar:
- insumo;
- tamaño entero del paquete;
- unidad canónica;
- precio total entero en monedas;
- estado y vigencia del precio.

La compra aumenta inventario exactamente por el contenido del paquete y descuenta el precio total. No calcular ni redondear precio por gramo o mililitro en cada transacción.

### Operación atómica

Una compra debe realizar, dentro de una sola transacción:
1. validar jugador y opción de paquete activa;
2. validar clave de idempotencia;
3. bloquear billetera e inventario;
4. comprobar saldo suficiente;
5. descontar monedas;
6. aumentar inventario por el contenido del paquete;
7. registrar movimiento de compra en ledger;
8. devolver saldo e inventario actualizados.

Si falla cualquiera de los pasos, se revierte todo.

Un reintento con la misma clave y los mismos datos devuelve el resultado original. La misma clave con paquete o cantidad diferentes se rechaza. Dos compras simultáneas no pueden gastar el mismo saldo ni perder incrementos de inventario.

### Separación entre compra y consumo

- Comprar 1 paquete de leche agrega, por ejemplo, 1.000 ml al inventario.
- Producir una receta que requiere 450 ml reserva y descuenta 450 ml.
- El remanente queda disponible para otra producción.
- No se vuelve a cobrar el precio de compra al reservar ingredientes.
- El costo operativo del lote es una partida separada.

Esto conserva la lógica económica existente: el insumo se paga al abastecer y se consume al producir. El costo operativo del lote es una partida separada.

## 7. Ledger y trazabilidad

Cada compra debe producir una entrada de débito de monedas con:
- tipo de operación específico para compra de insumo;
- monto negativo;
- clave idempotente;
- referencia de la compra;
- descripción y fecha.

El movimiento físico de inventario debe registrar:
- código del insumo;
- cantidad positiva por compra o negativa por reserva;
- unidad;
- referencia a compra o trabajo;
- clave idempotente.

No duplicar el costo de ingredientes en la operación de producción. Si en el futuro se necesita mostrar costo contable por lote, se calcula a partir del costo de adquisición de los insumos reservados, sin crear otro débito de billetera.

## 8. Catálogo preliminar de unidades por insumo

| Insumo propuesto | Código propuesto | Unidad canónica |
|---|---|---|
| Harina de trigo | WHEAT_FLOUR | grams |
| Agua | WATER | ml |
| Azúcar blanca | SUGAR | grams |
| Margarina | MARGARINE | grams |
| Levadura seca | DRY_YEAST | grams |
| Sal | SALT | grams |
| Harina de maíz precocida | PRECOOKED_CORN_FLOUR | grams |
| Queso rallado | GRATED_CHEESE | grams |
| Leche | MILK | ml |
| Huevo | EGG | units |
| Polvo de hornear | BAKING_POWDER | grams |
| Almidón de yuca | CASSAVA_STARCH | grams |
| Esencia de vainilla | VANILLA | ml |
| Mermelada | JAM | grams |
| Azúcar pulverizada | POWDERED_SUGAR | grams |
| Fécula de maíz | CORN_STARCH | grams |
| Galleta triturada | CRUSHED_COOKIE | grams |
| Juego de vaso y tapa | DESSERT_CUP_LID_SET | units |

Todos los códigos y unidades de esta tabla son propuestas de catálogo, no filas existentes ni una autorización para sembrarlas.

## 9. Compatibilidad con BREAD_HOUSE histórico

El producto y receta actuales BREAD_HOUSE versión 1 deben permanecer intactos:
- 2.000 g de harina;
- costo operativo de 8 monedas;
- duración de 300 segundos;
- salida de 1 unidad;
- inventario, pedidos, recompensas, historial y marketplace existentes.

La nueva ficha ficticia «Pan de la casa» propone 1.000 g de harina y 20 panes. Debe tener un nuevo SKU y código de receta versionado, no reutilizar ni actualizar el significado de BREAD_HOUSE.

Los campos históricos reserved_flour_grams y flour_after no deben eliminarse en esta fase. Para recetas nuevas, la fuente de verdad debe ser la lista genérica de ingredientes y el inventario dinámico. Los campos heredados se conservan hasta completar una migración y pruebas de compatibilidad.

## 10. Pruebas obligatorias para un entorno aislado

### Unidades

- gramos reservan gramos;
- ml reservan ml;
- units reservan units;
- una receta con unidad incompatible se rechaza antes de activarse;
- un SKU no puede cambiar de unidad después de tener inventario o movimientos;
- no hay conversión implícita entre masa y volumen.

### Compras

- compra válida debita el precio y aumenta el inventario exacto;
- saldo insuficiente no modifica billetera, inventario ni ledger;
- reintento idéntico no duplica débito ni inventario;
- clave reutilizada con payload diferente se rechaza;
- dos compras concurrentes no producen saldo negativo ni pérdida de existencias.

### Producción

- reserva multiingrediente exitosa;
- falta de un insumo revierte todas las reservas;
- receta sin harina funciona sin depender de harina;
- reintento de producción no vuelve a cobrar ni reservar;
- dos trabajos concurrentes no reservan la última existencia dos veces;
- el producto terminado se acredita exactamente una vez.

### Regresión

- BREAD_HOUSE conserva su comportamiento histórico;
- los pedidos históricos siguen entregándose;
- no cambia el saldo de jugadores ni el inventario inicial;
- no se duplican entradas de ledger;
- marketplace y sesiones no se alteran.

## 11. Orden de implementación futuro

1. Aprobar fichas y resolver ingredientes ambiguos.
2. Confirmar los códigos y unidades canónicas de cada insumo.
3. Diseñar migración aditiva para aceptar ml, preservando restricciones y filas antiguas.
4. Diseñar catálogo de insumos y paquetes de compra.
5. Diseñar RPC/endpoint genérico de compra con idempotencia y transacción.
6. Añadir pruebas de unidad, compra, rollback y concurrencia.
7. Ejecutar pruebas en base local desechable o proyecto aislado.
8. Solo después, integrar el inventario y abastecimiento en Telegram.

## 12. Estado final

La propuesta resuelve la arquitectura conceptual de unidades y compras, pero deja pendientes las decisiones de producto: presentación real de cada paquete, precio, costo, ficha definitiva y ambigüedades de receta. No debe transformarse en migración ni código de producción hasta que esos datos estén aprobados.

No se requiere ninguna acción del jugador en esta etapa.
