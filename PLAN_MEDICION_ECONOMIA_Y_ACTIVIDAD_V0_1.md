# Plan de medición económica y de actividad — V0.1

**Fecha:** 22 de diciembre de 2026  
**Proyecto:** YESMAN BAKERY / Telegram Mini App — `Yesmanbakery/yesman-bakery-game`  
**Rama documental:** `docs/catalogo-recetas-ficticias-v0-1`  
**Estado:** especificación de medición propuesta. No implementada; no implica que existan datos reales recopilados.

## 1. Objetivo

Definir qué datos mínimos necesitamos para saber si el juego es divertido, si los jugadores progresan a ritmos razonables y si la economía interna puede sostenerse a largo plazo.

La medición debe responder cinco preguntas:

1. ¿Cuántas personas juegan de verdad y vuelven?
2. ¿Qué actividades realizan y dónde abandonan?
3. ¿Cuántas monedas se crean, gastan y transfieren?
4. ¿Los jugadores ocasionales, regulares y frecuentes pueden progresar?
5. ¿Los premios o beneficios externos tienen financiación real y se entregan correctamente?

Este documento es un plan. No confirma que las métricas estén instrumentadas ni que el backend actual guarde todos estos datos.

## 2. Principios de medición

- Medir primero; ajustar recompensas después.
- Separar hechos observados, estimaciones y simulaciones.
- No confundir cuentas registradas con personas activas.
- No confundir monedas internas con COP, PAN o ingresos de la empresa.
- Registrar las operaciones económicas en el ledger transaccional; no reconstruir saldos sumando eventos analíticos.
- Usar identificadores seudónimos y datos agregados siempre que sea posible.
- Recopilar únicamente lo necesario para operar, prevenir abuso y evaluar el juego.
- No usar analítica para crear perfiles sensibles ni para vender datos.
- No premiar la cantidad de horas conectadas ni la repetición automatizada de acciones.
- No modificar recompensas, costos ni reglas activas solo para mejorar una métrica aislada.

## 3. Diccionario de métricas

### A. Comunidad y actividad

| Métrica | Definición propuesta | Uso |
|---|---|---|
| Registrados | Cuentas creadas acumuladas | Tamaño histórico, no éxito por sí solo |
| DAU | Cuentas con al menos una acción significativa válida en el día | Actividad diaria |
| WAU | Cuentas con acción significativa en los últimos 7 días | Actividad semanal |
| MAU | Cuentas con acción significativa en los últimos 30 días | Comunidad activa mensual |
| Retención D1/D7/D30 | Porcentaje de una cohorte que vuelve a realizar una acción significativa al día 1, 7 o 30 | Calidad de experiencia |
| Sesiones | Periodos de uso agrupados con una regla técnica estable | Comprender frecuencia; no pagar por sesiones |
| Jugadores económicos | Cuentas que producen, entregan, compran o venden al menos una vez en el periodo | Participación en la economía |
| Abandono de flujo | Jugadores que inician una actividad pero no la completan dentro de una ventana definida | Encontrar fricciones |

Una apertura de la aplicación, un refresco automático o una notificación recibida no debe contar por sí sola como actividad significativa. Definir una lista corta de acciones válidas y versionarla.

### B. Producción y pedidos

| Métrica | Definición propuesta |
|---|---|
| Lotes iniciados y completados | Conteo por receta y periodo |
| Tiempo de producción | Tiempo real entre inicio y finalización, separado del tiempo de espera |
| Tiempo en cola | Espera antes de que un lote comience a procesarse |
| Insumos consumidos | Cantidad por ingrediente y lote |
| Costo operativo | Monedas debitadas por producción |
| Pedidos ofrecidos, entregados y abiertos | Conteos y tasas por cohorte |
| Tiempo hasta entrega | Desde disponibilidad del pedido hasta su entrega |
| Pedidos bloqueados | Pedidos que ocupan espacio sin completarse |
| Inventario | Existencia, entradas, reservas, consumos y ajustes por producto |

Distinguir la hora de evento de la hora de registro. Para producción y pedidos, las métricas deben derivarse de transiciones confirmadas del servidor, no de clics del cliente.

### C. Economía de monedas

| Métrica | Definición propuesta | Precaución |
|---|---|---|
| Emisión bruta | Monedas creadas por grants, recompensas y ajustes autorizados | Clasificar cada fuente |
| Débitos del sistema | Monedas retiradas por compras, costos y tarifas válidas | No incluir transferencias como sumidero agregado |
| Transferencias | Monedas debitadas a un jugador y acreditadas a otro | Redistribución, no destrucción |
| Saldo circulante | Suma de saldos vigentes de jugadores, según definición contable acordada | Conciliar con ledger |
| Saldo mediano y percentiles | Distribución de saldos por jugador | Evitar depender del promedio |
| Concentración | Participación del saldo acumulado por percentiles o grupos | Detectar concentración |
| Velocidad de circulación | Volumen de transferencias dividido por saldo medio, con definición estable | Interpretar con cautela |
| Costo por ciclo | Insumos más operación y otros cargos aplicables | Evitar omisiones |
| Margen interno por actividad | Recompensa menos costos que paga el jugador | No equivale a ingreso real |

Cada tipo de movimiento debe tener categoría, referencia de origen, referencia de destino cuando aplique, monto, fecha y clave de idempotencia. Los ajustes administrativos deben exigir motivo y permiso restringido.

### D. Marketplace

- Publicaciones creadas, activas, canceladas y vendidas.
- Unidades reservadas, liberadas y transferidas.
- Volumen negociado y precio mediano por producto.
- Tiempo hasta venta y proporción de publicaciones sin vender.
- Participantes compradores y vendedores únicos.
- Concentración de ventas y compras.
- Cancelaciones, fallos, disputas y reversiones.

El valor negociado no es ingreso del juego. Si el comprador paga 100 monedas y el vendedor recibe 100, el sistema ha facilitado una transferencia de 100, no ha creado 100 monedas ni ha generado 100 COP de ingresos.

### E. Recompensas externas y fondo comunitario

Solo cuando existan campañas reales:
- presupuesto aprobado;
- fondos efectivamente reservados;
- premios comprometidos;
- premios entregados y fecha de entrega;
- costo administrativo y logístico;
- patrocinador o fuente de financiación, en registros internos apropiados;
- reclamaciones, apelaciones y resolución;
- fondos no reclamados y tratamiento aplicado.

No registrar una promesa, una proyección o un patrocinio verbal como dinero disponible. Separar el presupuesto aprobado del dinero pagado.

## 4. Eventos mínimos a considerar

Los eventos analíticos describen el recorrido; el ledger y las tablas transaccionales siguen siendo la fuente oficial de saldos.

| Evento lógico | Momento de registro | Datos mínimos sugeridos |
|---|---|---|
| `meaningful_action` | Acción significativa completada | tipo de acción, fecha, versión |
| `production_started` | Lote aceptado por servidor | receta, lote, cantidad |
| `production_completed` | Lote completado por servidor | lote, duración, cantidad |
| `order_delivered` | Entrega confirmada | pedido, lote, producto, recompensa |
| `inventory_changed` | Movimiento confirmado | producto, delta, motivo |
| `wallet_ledger_posted` | Movimiento de monedas confirmado | categoría, monto, referencia |
| `market_listing_changed` | Publicación/cancelación confirmada | producto, estado |
| `market_trade_completed` | Intercambio confirmado | operación, precio, producto |
| `reward_campaign_created` | Campaña aprobada | campaña, tipo, presupuesto |
| `reward_committed` | Premio reservado | campaña, categoría, importe o unidad |
| `reward_delivered` | Premio efectivamente entregado | campaña, estado, fecha |

Los nombres son etiquetas conceptuales, no nombres de tablas, funciones o eventos que ya existan en el repositorio. No se debe instrumentar un evento de cliente como si confirmara una operación económica.

## 5. Reglas de calidad y conciliación

1. **Servidor como autoridad:** pedidos, producción, inventario, marketplace y monedas se cuentan después de la confirmación del backend.
2. **Idempotencia:** un reintento no puede duplicar un evento económico ni un premio.
3. **Ledger como fuente de verdad:** los totales de emisión, débito y transferencia se concilian con el ledger; la analítica no crea saldos.
4. **Conciliación de inventario:** saldo inicial + entradas − consumos − salidas ± ajustes = saldo final.
5. **Conciliación de premios:** presupuesto reservado = premios pagados + compromisos vigentes + fondos liberados conforme a la política.
6. **Eventos tardíos:** permitir correcciones trazables sin borrar el movimiento original.
7. **Versionado:** guardar versión de reglas y receta para interpretar datos históricos después de un cambio.
8. **Pruebas:** verificar duplicados, reintentos, concurrencia, rollback y consistencia entre ledger, inventario y analítica antes de usar los reportes para decisiones.

No se debe sumar el mismo movimiento desde el ledger y desde un evento analítico. Los reportes pueden unir ambas fuentes, pero deben tener una única fuente contable por concepto.

## 6. Privacidad y seguridad

- Usar un identificador interno seudónimo; no enviar nombre, teléfono, correo, dirección, username de Telegram ni contenido de mensajes a herramientas analíticas si no es imprescindible.
- No recopilar ubicación precisa para medir actividad o economía.
- No registrar semillas, claves, tokens de sesión, credenciales, datos de pago completos ni información sensible.
- Limitar acceso por rol y registrar accesos administrativos.
- Definir finalidad, base legal, periodo de conservación y mecanismo de atención de derechos antes de recopilar datos.
- Agregar y anonimizar reportes de comunidad; evitar mostrar grupos tan pequeños que permitan identificar a una persona.
- Establecer plazos de borrado y políticas para exportaciones y copias de seguridad.
- Revisar proveedores, transferencias internacionales y obligaciones aplicables en Colombia y otros países donde opere el juego.

La prevención de abuso debe usar señales proporcionales y revisión humana para sanciones importantes. Una puntuación de riesgo no debe convertirse automáticamente en una acusación.

## 7. Panel de control inicial

No hace falta empezar con decenas de gráficos. Un panel semanal puede contener:

1. DAU, WAU, MAU y retención por cohortes.
2. Jugadores económicos y distribución por frecuencia de actividad.
3. Pedidos ofrecidos, entregados y pendientes.
4. Producción, tiempos de cola e inventario.
5. Emisión, débitos, transferencias y saldo circulante.
6. Saldo mediano, percentiles y concentración.
7. Marketplace: volumen, precios medianos y rotación.
8. Incidencias de abuso, duplicados y reversiones.
9. Ingresos externos cobrados, costos operativos y flujo disponible, solo cuando existan.
10. Presupuesto comunitario reservado, comprometido y pagado, solo cuando exista.

Mostrar periodo, zona horaria, definición y versión de cada indicador. Mantener una vista diaria para operación y una revisión mensual para decisiones económicas.

## 8. Cohortes y equidad

Comparar cohortes por mes de registro y por antigüedad, además de grupos de actividad. Como mínimo:
- ocasional;
- regular;
- frecuente;
- nuevo;
- veterano.

Los límites de cada grupo deben definirse con datos observados, no inventarse para producir un resultado favorable. No utilizar solo promedios: incluir mediana, percentiles y proporción de jugadores que no progresan.

Preguntas de revisión:
- ¿Un jugador ocasional puede completar pedidos y desbloquear contenido?
- ¿La diferencia entre frecuente y ocasional crece sin límite?
- ¿Los nuevos pueden entrar al marketplace sin quedar excluidos?
- ¿Una pequeña cantidad de cuentas concentra la mayoría de monedas o ventas?
- ¿Las recompensas de eventos favorecen siempre a quienes más tiempo tienen?
- ¿Hay tareas que inducen conexión compulsiva o producción repetitiva?

## 9. Umbrales de decisión: señales, no automatismos

No se fijan todavía metas numéricas de retención, inflación o concentración. Deben establecerse después de obtener una línea base fiable.

Sí se proponen reglas de actuación:
- Si los saldos crecen y no existen usos útiles suficientes, investigar causas antes de reducir recompensas.
- Si los jugadores ocasionales abandonan más, revisar fricción, claridad y tiempos; no pagarles por conectarse.
- Si el mercado concentra operaciones, revisar acceso, catálogo y competencia antes de imponer comisiones.
- Si hay diferencias entre ledger e inventario, detener decisiones económicas basadas en esos reportes y corregir conciliación.
- Si un premio no tiene fondos reservados, no publicarlo.
- Si los datos son incompletos o no comparables, aplazar el ajuste de balance.
- Si un sistema nuevo requiere datos personales adicionales, justificarlo y revisar privacidad antes de implementarlo.

## 10. Plan de trabajo por fases

### Fase 0 — Inventario de datos existentes

- Identificar qué tablas y funciones ya registran actividad, pedidos, producción, inventario, ledger y marketplace.
- Confirmar qué datos existen realmente en el entorno de prueba y cuáles en producción, sin conectarse ni consultar entornos remotos sin autorización específica.
- Detectar métricas que pueden derivarse de registros actuales sin recopilar nuevos datos.
- Documentar vacíos y riesgos de privacidad.

### Fase 1 — Definiciones y pruebas locales

- Acordar definiciones de DAU, WAU, MAU, retención y jugador económico.
- Crear consultas o reportes de solo lectura sobre datos de prueba.
- Verificar conciliaciones con escenarios controlados.
- No alterar reglas de juego ni datos reales.

### Fase 2 — Instrumentación mínima, si se aprueba

- Añadir solo eventos que no puedan derivarse de registros transaccionales existentes.
- Aplicar minimización de datos, seudonimización y controles de acceso.
- Probar idempotencia, fallos y carga.
- Ejecutar CI y pruebas de regresión.
- Mantener fuera cualquier migración remota hasta aprobación explícita.

### Fase 3 — Observación

- Recoger una línea base suficiente para cubrir días laborables, fines de semana y varias cohortes.
- No cambiar varias reglas económicas al mismo tiempo.
- Publicar un reporte interno periódico y documentar limitaciones.

### Fase 4 — Decisiones

- Proponer cambios con hipótesis, evidencia, efecto esperado y riesgos.
- Simular escenarios de actividad baja, media y alta.
- Probar en entorno aislado.
- Solicitar aprobación antes de cambiar economía activa o desplegar.

## 11. Qué no hacer

- No usar DAU o MAU como prueba de que PAN está listo.
- No contar aperturas automáticas como jugadores activos.
- No inferir ingresos reales a partir de monedas internas o volumen del marketplace.
- No premiar clics, sesiones, horas conectadas o invitaciones.
- No ajustar el balance con datos incompletos.
- No recopilar ubicación precisa, contactos o mensajes para analítica general.
- No habilitar wallet, cashout, staking, pagos on-chain ni emisión de PAN como parte de este plan.
- No conectar Supabase remoto ni ejecutar migraciones remotas sin autorización explícita.
- No cambiar el juego activo ni su interfaz como consecuencia de este documento.

## 12. Conclusión

La primera inversión debe ser aprender a medir bien. Con datos fiables podremos saber si la economía es justa, si el jugador ocasional puede avanzar, si el jugador frecuente obtiene una ventaja razonable y si el negocio genera recursos reales para financiar beneficios externos.

**Sin datos fiables, no se cambia el balance. Sin excedente real, no se promete un premio externo. Sin fundamentos independientes, no se lanza PAN.**

**Estado:** propuesta documental V0.1. No modifica código, UI, partida, economía activa, datos de jugadores, Supabase remoto, wallets, contratos ni despliegues.
