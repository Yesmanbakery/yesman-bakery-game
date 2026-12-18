# Arquitectura del ecosistema PAN + juego
## Documento de diseño v0.1 — 17 de diciembre de 2026

## 1. Decisión de producto

PAN y el juego forman un mismo ecosistema digital comunitario.

El juego de simulación conserva su temática ficticia de administración de una panadería como universo de entretenimiento. No depende de una panadería real, de YESMAN BAKERY como negocio físico, de ventas de alimentos ni de proveedores o inventarios reales.

El token PAN pertenece al ecosistema digital y su utilidad futura se diseñará en relación con el juego y la comunidad. Esta decisión no modifica por sí sola el contrato existente ni concede derechos financieros a sus titulares.

## 2. Componentes separados

### Juego
Experiencia principal: administrar un establecimiento ficticio, producir artículos virtuales, completar pedidos, progresar, desbloquear contenido, cumplir misiones y participar en eventos.

### Economía interna del juego
Monedas virtuales, XP, inventario, recetas, niveles y recompensas de juego. Se mantienen dentro del juego y no son dinero, no son PAN y no son canjeables por dinero en el MVP.

### Token PAN
Activo fungible existente en TON. Su utilidad no se activa en el MVP. Se estudiará después de verificar el contrato, la situación legal, los riesgos, la economía y las necesidades reales de los jugadores.

### Comunidad
Espacio para noticias, propuestas, eventos, contribuciones, soporte y, en una etapa posterior, mecanismos transparentes de participación en decisiones.

### Tesorería del proyecto
Si en el futuro existen ingresos, se registrarán por separado del saldo del juego y del suministro de PAN. Su uso requerirá presupuesto, responsables, límites, informes y controles públicos.

## 3. Principios económicos

1. El juego debe ser divertido y tener sentido sin comprar ni poseer PAN.
2. Las monedas y XP del juego no se convertirán automáticamente en PAN.
3. No se emitirán recompensas PAN por actividad hasta que exista presupuesto sostenible, reglas antiabuso y financiación identificada.
4. No se prometerá apreciación, rentabilidad, recompra, dividendos ni retiros.
5. No se diseñará la economía para sostener recompensas con la entrada de nuevos compradores.
6. Toda utilidad PAN deberá resolver una necesidad real del ecosistema y no otorgar ventajas competitivas injustas.
7. Las recompensas tendrán límites, elegibilidad, trazabilidad y mecanismos contra cuentas múltiples, bots, fraude y duplicación.
8. La tesorería no se mezclará con fondos personales ni con saldos virtuales del juego.

## 4. Utilidades posibles para estudiar, no aprobadas

- Acceso a eventos comunitarios especiales.
- Personalización cosmética o coleccionables digitales no competitivos.
- Participación en actividades comunitarias con reglas claras.
- Funciones o servicios digitales complementarios.
- Apoyo voluntario a iniciativas del ecosistema, sujeto a revisión legal y operativa.

No se habilitará ninguna utilidad que requiera depósitos, pagos, transferencias, staking, recompensas financieras o integración de billetera hasta completar revisiones específicas.

## 5. Fases de integración

### Fase A — Juego independiente
Cerrar y probar el ciclo jugable, la progresión, el inventario, pedidos, persistencia, seguridad y experiencia móvil. Sin PAN en operaciones del juego.

### Fase B — Comunidad
Publicar reglas, canales de soporte, calendario de actividades, registro de propuestas y reportes de desarrollo. La participación no exige comprar PAN.

### Fase C — Auditoría PAN
Verificar el Jetton Master, metadata, supply, decimales, mintabilidad, administrador, distribución y controles de acceso. Registrar el costo inicial aproximado de creación: 10 USDT. No ejecutar cambios on-chain durante la auditoría.

### Fase D — Diseño de utilidad
Validar necesidades de jugadores, proponer utilidades no financieras, evaluar riesgos legales, técnicos, de seguridad y de abuso. Publicar reglas y simulaciones antes de activar.

### Fase E — Integración controlada
Solo después de aprobación técnica, legal y comunitaria: implementar conexión opcional de billetera, pruebas en entorno seguro, límites, registros y mecanismos de pausa. Nunca comprometer el progreso del juego por fallos de TON o de billetera.

### Fase F — Gobernanza y expansión
Estudiar propuestas y votaciones comunitarias con reglas contra concentración y manipulación. El voto no debe presentarse como participación societaria ni derecho económico sin dictamen legal.

## 6. Arquitectura técnica objetivo

- Frontend del juego: React + TypeScript + Vite, con interfaz optimizada para móvil y Telegram Mini Apps.
- Backend del juego: autoridad del servidor para saldo virtual, inventario, producción, pedidos, XP y recompensas.
- Base de datos: persistencia por jugador, historial y operaciones idempotentes.
- Capa de comunidad: documentación, propuestas, eventos y reportes.
- Capa blockchain futura: integración TON aislada detrás de un servicio/adaptador; no introducir dependencias blockchain en el núcleo del juego.
- Observabilidad: registros de operaciones, errores, versiones de reglas y auditoría de cambios.

La integración de TON deberá ser opcional y tolerante a fallos. Una wallet desconectada, una transacción pendiente o un proveedor externo caído no debe bloquear el acceso al juego ni causar pérdida de progreso.

## 7. Seguridad y protección

- No solicitar ni almacenar frases semilla o claves privadas.
- Nunca pedir que el usuario comparta secretos en soporte.
- No confiar en balances o resultados enviados por el cliente.
- Validar toda recompensa y operación en servidor.
- Proteger contra replay, duplicación, bots, multi-cuentas y colusión.
- No permitir que el administrador cambie silenciosamente reglas económicas o suministro.
- Documentar cualquier cambio de contrato, metadata, administración o suministro antes de ejecutarlo.
- No ejecutar mint, burn, transferencias administrativas, venta, liquidez o cambio de metadata sin autorización expresa y revisión.


### 7.1 Uso justo de cuentas y protección antiabuso

La protección antiabuso deberá respetar la participación legítima de varias personas desde un mismo hogar, dispositivo o conexión. Compartir una IP pública no demuestra que varias cuentas pertenezcan a una sola persona y nunca será, por sí solo, motivo suficiente para bloquear, suspender o descalificar cuentas.

Los límites ordinarios se aplicarán por jugador y por operación. Las señales de red serán auxiliares y deberán combinarse con evidencia independiente de comportamiento abusivo. Se priorizarán medidas proporcionales, reversibles y revisables, con explicación y mecanismo de apelación. La privacidad y la minimización de datos serán requisitos de diseño.

La política completa y sus requisitos de pruebas están documentados en [POLITICA_CUENTAS_USO_JUSTO_ANTIABUSO_V0_1.md](POLITICA_CUENTAS_USO_JUSTO_ANTIABUSO_V0_1.md). Esta política es de diseño; no activa controles ni modifica cuentas existentes. La evaluación de señales de IP y de confianza de encabezados está documentada en [REVISION_FUENTE_IP_SUPABASE_EDGE_FUNCTIONS_V0_1.md](REVISION_FUENTE_IP_SUPABASE_EDGE_FUNCTIONS_V0_1.md); por ahora no se recopilan IP ni se aplican límites por IP.

## 8. Métricas de sostenibilidad

Medir antes de activar PAN:
- jugadores activos y retención;
- sesiones y participación real;
- coste mensual de infraestructura;
- coste de soporte y moderación;
- ingresos legítimos del ecosistema, si existen;
- presupuesto de recompensas y fuente de financiación;
- concentración de recompensas y actividad sospechosa;
- reservas disponibles y meses de operación cubiertos;
- satisfacción y confianza de la comunidad.

No confundir volumen de transacciones, precio de mercado o número de wallets con valor real del proyecto.

## 9. Decisiones pendientes

- Auditoría verificable del contrato PAN y de su distribución actual.
- Definición de la marca paraguas del ecosistema.
- Diseño y moderación de la comunidad.
- Selección de una primera utilidad PAN que no genere ventajas competitivas injustas.
- Revisión legal en los territorios donde opere el proyecto.
- Modelo de ingresos y presupuesto operativo.

## 10. Estado

Documento de arquitectura y dirección de producto v0.1. No constituye aprobación de integración, oferta, venta, distribución, inversión ni modificación del contrato.

La prioridad inmediata es terminar y probar el juego sin token. PAN se integrará únicamente cuando aporte una utilidad demostrable y pueda sostenerse sin especulación.
