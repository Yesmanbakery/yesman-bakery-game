# MODELO ECONOMICO INTEGRAL Y MARKETPLACE — v0.1

**Estado:** documento de diseño y análisis. No autoriza cambios en código, economía activa, contratos ni operaciones financieras.

## 1. Objetivo

Diseñar una economía sostenible para el juego YESMAN BAKERY y el ecosistema digital PAN. El juego debe ser divertido y completo sin comprar, poseer ni conectar una wallet con PAN. Las monedas internas, la experiencia (XP), los bienes del juego y PAN son unidades distintas.

La posible conversión futura de valor interno a PAN y la posibilidad de retiros son hipótesis de diseño sujetas a financiación, auditoría, revisión legal y aprobación expresa. No constituyen una promesa ni un derecho adquirido del jugador.

## 2. Tres capas económicas separadas

### A. Economía cerrada del juego (MVP)

- Unidad: monedas internas del juego.
- Usos: producción ficticia, compras, mejoras, decoración, recetas, ampliaciones y marketplace interno.
- Fuentes: saldo inicial definido, recompensas de juego y ventas internas autorizadas por reglas del juego.
- Sumideros: compras a NPC/sistema, costes de producción, mejoras, tarifas de publicación o transacción si se aprueban y otros gastos explícitos.
- No es dinero, no es PAN, no tiene precio de mercado y no se puede retirar ni canjear en el MVP.
- No se promete que las monedas internas tengan equivalencia futura con PAN.

### B. Marketplace interno

Mercado digital dentro del juego para intercambiar bienes virtuales permitidos. Debe poder operar sin PAN.

Tipos candidatos:
- Ingredientes y materiales virtuales.
- Productos fabricados dentro del juego.
- Recetas, planos y artículos de progresión permitidos.
- Cosméticos y coleccionables digitales no competitivos.

Reglas iniciales propuestas:
- Los artículos y saldos quedan registrados en un ledger autoritativo del servidor.
- Una publicación reserva el artículo o cantidad para evitar doble venta.
- Compra y liquidación son atómicas: o se completan todos los cambios o ninguno.
- Mostrar precio, cantidad, comisión, vendedor, estado y resultado antes de confirmar.
- Historial consultable de publicaciones, compras, ventas, cancelaciones y comisiones.
- Cancelar una publicación devuelve el artículo reservado si no fue vendido.
- Evitar duplicados, saldos negativos, auto-compra abusiva, operaciones ficticias, bots y manipulación de volumen.
- Límites de publicación, frecuencia y valor ajustables tras pruebas.
- Las comisiones, si existen, se definen como sumidero de monedas internas o ingreso explícito del ecosistema; nunca se contabilizan como ambas cosas.
- No permitir productos físicos ni promesas de entrega real en este marketplace.

### C. PAN y actividad externa

PAN es un activo digital externo en TON, separado de los saldos del juego. Cualquier futura utilidad o conexión requiere un diseño independiente.

No se asume ni se autoriza:
- Conversión automática de monedas internas a PAN.
- Tipo de cambio fijo o garantizado.
- Retiros, recompensas en PAN, staking, rendimientos o dividendos.
- Mint, burn, nuevas emisiones, cambios de metadata o administración del contrato.
- Venta, liquidez, distribución o movimientos on-chain.
- Conexión de wallet al juego en esta etapa.

Una futura función de retiro solo podría evaluarse si existe una fuente de ingresos real, identificable y sostenible, reservas disponibles, límites de exposición, controles antifraude, operación segura, revisión legal/fiscal y términos transparentes. El saldo interno por sí solo no crea una obligación de pago.

## 3. Libro mayor: contabilidad completa de monedas

Toda operación económica debe producir un asiento inmutable o auditable con:
- identificador único e idempotente;
- jugador y tipo de operación;
- origen y destino;
- cantidad positiva y unidad;
- referencia al pedido, lote, artículo, misión o compra;
- saldo anterior y posterior;
- fecha del servidor;
- versión de reglas económicas;
- estado y motivo de reversión, si aplica.

No se debe calcular el saldo real sumando pantallas ni confiar en valores enviados por el cliente. El servidor es la autoridad.

### Categorías de entradas

1. Saldo inicial.
2. Recompensas por misiones y logros.
3. Recompensas por pedidos entregados.
4. Recompensas de eventos financiados por presupuesto aprobado.
5. Ventas a NPC/sistema, si el diseño las permite.
6. Ventas a otros jugadores en marketplace (transferencia de monedas, no creación neta).

### Categorías de salidas

1. Ingredientes y materiales.
2. Costes de producción.
3. Mejoras y ampliaciones.
4. Decoraciones y cosméticos.
5. Recetas y desbloqueos comprables.
6. Tarifas de publicación/transacción aprobadas.
7. Otras compras al sistema claramente identificadas.

### Fórmula de conciliación

Saldo final = saldo inicial + todas las entradas − todas las salidas.

Las compras entre jugadores transfieren monedas del comprador al vendedor; no crean monedas nuevas. Si existe comisión, se registra por separado. Las recompensas por hitos se contabilizan una sola vez y con idempotencia.

## 4. Modelo de marketplace y control de oferta

El marketplace no debe permitir que una cuenta cree valor ilimitado mediante ventas circulares. Antes de habilitarlo se deben decidir:
- qué artículos son transferibles y cuáles quedan ligados a la cuenta;
- si los artículos se consumen al usarse;
- límites de oferta, publicación y compra;
- precio mínimo/máximo o mecanismos de referencia;
- comisión y destino de esa comisión;
- tratamiento de cancelaciones, devoluciones y disputas;
- protección de jugadores nuevos y prevención de monopolios;
- controles de cuentas múltiples, bots y lavado de monedas;
- si los objetos cosméticos pueden revenderse y bajo qué restricciones.

El mercado no debe vender ventajas competitivas que hagan obligatorio pagar para progresar. Los artículos cosméticos deben ser visuales y reversibles cuando corresponda.

## 5. Economía y sostenibilidad del ecosistema

Se mantendrán separados cuatro registros:
1. Monedas internas de jugadores.
2. Inventario y artículos virtuales.
3. Tesorería del proyecto (dinero/activos reales).
4. Suministro y movimientos de PAN on-chain.

Nunca se contabilizará el saldo de monedas internas como dinero disponible en tesorería.

Las posibles fuentes de ingresos reales se estudiarán por separado y solo se incorporarán tras validación: servicios digitales, contenido cosmético opcional, tarifas transparentes de marketplace u otras actividades legales y sostenibles. No se financiarán retiros o recompensas con compras de nuevos usuarios ni con expectativas de subida del precio de PAN.

Antes de cualquier programa de retiro se requerirá:
- ingresos netos realizados y conciliados;
- presupuesto y reserva de liquidez asignada;
- límite máximo de obligaciones;
- reglas de elegibilidad y límites por periodo;
- revisión de fraude, seguridad, fiscalidad y regulación;
- pruebas de estrés y escenario de caída de ingresos;
- publicación de reglas, comisiones, riesgos y reportes;
- aprobación expresa del responsable del proyecto.

## 6. Tablero de balance que debemos construir

Por nivel y perfil de jugador, simular:
- monedas iniciales;
- monedas ganadas por cada actividad;
- monedas gastadas por cada categoría;
- inventario producido, consumido y vendido;
- ingresos por ventas a sistema y a jugadores por separado;
- comisiones cobradas y su destino;
- saldo final y días activos;
- inflación de monedas, concentración de riqueza y velocidad de circulación;
- capacidad de compra de jugador nuevo frente a veterano.

Escenarios mínimos: casual, frecuente e intensivo; precios bajos, base y altos; marketplace sin actividad, actividad moderada y alta. Las simulaciones deben indicar supuestos y no presentarse como pronósticos.

## 7. Fases propuestas

**Fase 1 — Auditoría de economía actual (solo lectura):** inventariar todas las fuentes y sumideros ya implementados; conciliar ledger, saldos, pedidos, producción, compras y recompensas. No cambiar datos.

**Fase 2 — Balance integral:** construir escenarios de 1 a 100 niveles incluyendo todos los gastos, compras, ventas y recompensas. Detectar inflación, escasez y bloqueos de progresión.

**Fase 3 — Diseño del marketplace interno:** catálogo transferible, reservas, liquidación atómica, comisiones, límites, fraude, disputas y pruebas sintéticas. Sin PAN.

**Fase 4 — Prueba cerrada:** probar con datos sintéticos y después con alcance limitado autorizado, sin valor real ni retiros.

**Fase 5 — Estudio PAN independiente:** revisar contrato y suministro existente, riesgos técnicos, utilidad, financiación, custodia, cumplimiento legal y comunicación. Sin operaciones on-chain.

**Fase 6 — Posible integración futura:** solo tras superar todas las puertas de seguridad, sostenibilidad y aprobación. Wallet y cualquier conversión se mantienen fuera del MVP.

## 8. Puertas de decisión obligatorias

No pasar a la fase siguiente si:
- no se puede conciliar cada moneda creada y gastada;
- hay saldos negativos, duplicaciones o asientos no idempotentes;
- el marketplace permite duplicar artículos o gastar dos veces;
- el balance impide progresar sin comprar;
- se confunden monedas internas con PAN o con dinero;
- no existe financiación demostrable para una obligación de retiro;
- faltan revisión legal, seguridad o autorización expresa.

## 9. Próximo trabajo técnico

El siguiente entregable será un informe de solo lectura sobre el repositorio: catálogo de tablas, funciones, endpoints y eventos que crean, transfieren o destruyen monedas; compras y recompensas; inventario y pedidos; y cualquier funcionalidad de mercado ya existente. Se comparará con el saldo agregado y el ledger disponible. No se conectará a Supabase remoto, no se usarán secretos y no se ejecutarán migraciones ni cambios de economía.

## 10. Estado de aprobación

Este documento amplía el marco de diseño. No aprueba tasas de conversión, retiros, tokenización de artículos, tarifas, comisiones, recompensas PAN, conexión de wallet ni cambios on-chain.
