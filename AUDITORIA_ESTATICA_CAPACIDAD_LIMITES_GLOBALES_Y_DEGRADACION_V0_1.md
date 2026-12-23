# AUDITORIA_ESTATICA_CAPACIDAD_LIMITES_GLOBALES_Y_DEGRADACION_V0_1

Fecha: 2026-12-23  
Repositorio: `Yesmanbakery/yesman-bakery-game`  
Rama de código inspeccionada: `fix/telegram-resource-feedback-visual-v2`  
Alcance: consolidación documental de auditorías estáticas previas y lectura de funciones/migraciones disponibles. Sin ejecución ni acceso remoto.

## 1. Controles existentes identificados

La auditoría estática previa identificó límites por jugador/acción:

| Operación | Límite observado |
|---|---:|
| Crear sesión | 5 solicitudes / 10 minutos |
| Consultar estado | 60 / 60 segundos |
| Encolar producción | 20 / 60 segundos |
| Entregar pedido | 20 / 60 segundos |
| Comprar harina | 10 / 60 segundos |
| Marketplace: listar | 30 / minuto |
| Marketplace: publicar | 10 / minuto |
| Marketplace: cancelar | 20 / minuto |
| Marketplace: comprar | 20 / minuto |

La implementación compartida de rate limit calcula un SHA-256 del alcance y llama a la función SQL `consume_rate_limit`. La auditoría previa describió ventanas fijas y actualización atómica bajo bloqueo transaccional.

## 2. Límites de capacidad y protección aún no acreditados

En el material inspeccionado no se acreditó:

- Un límite global agregado que proteja el proyecto cuando muchos jugadores realizan solicitudes simultáneamente.
- Presupuestos o umbrales de consumo por servicio/dependencia.
- Un circuit breaker que detenga temporalmente operaciones cuando una dependencia falla repetidamente.
- Una política completa de degradación segura para mantener funciones esenciales durante una incidencia.
- Métricas reales de volumen, latencia, errores y saturación.
- Alertas operativas verificadas.
- Un cron/scheduler confirmado para limpieza periódica de sesiones y contadores.

La limpieza documentada previamente está acotada a un máximo de 1.000 sesiones y 1.000 contadores por invocación. Sin un disparador periódico confirmado, no debe suponerse que la limpieza se ejecuta automáticamente.

## 3. Riesgos prácticos

1. Los límites por jugador no impiden por sí solos que muchas cuentas válidas generen una carga agregada elevada.
2. Un fallo de base de datos o de una función RPC puede afectar varias rutas del juego; las respuestas genéricas no equivalen a un mecanismo de aislamiento.
3. La limpieza limitada evita una tarea ilimitada, pero sin programación comprobada puede acumular registros vencidos.
4. Sin métricas y alertas, el equipo puede descubrir una saturación por reportes de usuarios en vez de detectarla antes.
5. Un circuit breaker mal diseñado podría bloquear a todos los participantes; debe aplicarse por dependencia/operación y con recuperación controlada, no como bloqueo general por IP.

## 4. Diseño recomendado antes de implementar

Orden recomendado:

1. Definir qué operaciones son esenciales para la beta y cuáles pueden degradarse temporalmente.
2. Establecer métricas agregadas sin datos personales: solicitudes por operación, tasas de error, latencia, rechazos por límite y fallos de dependencia.
3. Acordar umbrales conservadores y alertas, con límites de gasto/capacidad del proveedor revisados por el propietario.
4. Diseñar límites globales y por dependencia, diferenciados de los límites por jugador.
5. Definir degradación segura: ante fallo, no crear recursos ni acreditar recompensas parcialmente; conservar transacciones atómicas e idempotencia.
6. Diseñar circuit breaker solo después de disponer de métricas y pruebas controladas, con estados, ventanas, umbrales, recuperación y mecanismo de cierre manual documentados.
7. Confirmar la programación y resultado de las tareas de limpieza, con métricas de filas procesadas y errores.
8. Probar escenarios de concurrencia, picos, dependencia caída y recuperación en un entorno no productivo autorizado.

## 5. Límites de identidad y privacidad

- No usar IP como identidad de jugador ni como criterio para bloquear familias; redes compartidas pueden representar varios participantes legítimos.
- Mantener límites asociados a identidad validada y scopes de operación.
- No registrar tokens, initData, secretos, direcciones IP ni identificadores personales innecesarios en métricas.
- Los límites globales deben proteger capacidad sin reemplazar autenticación, allowlist ni autorización por sesión.

## 6. Puertas pendientes para beta privada

La beta familiar sigue bloqueada hasta que se resuelvan, como mínimo:

- Allowlist validada en servidor antes de crear jugador, recursos o sesión.
- Comprobación de invitación en cada resolución de sesión y revocación efectiva de sesiones existentes.
- Pruebas negativas y de concurrencia de autorización en entorno controlado.
- Observabilidad mínima, retención y acceso a registros definidos.
- Umbrales de capacidad, alertas y plan de respuesta ante fallos definidos.
- Confirmación de que la limpieza periódica existe y funciona.
- Recorrido real de extremo a extremo en Telegram verificado en entorno de prueba.

## 7. Estado de esta entrega

Documento de consolidación estática. No se modificó código, UI, base de datos, migraciones, configuración del bot, token ni deployment. No se ejecutaron pruebas, no se consultó Supabase remoto, no se configuraron límites ni alertas y no se habilitó la beta.

Los valores de límites de la tabla describen la implementación identificada en la auditoría estática; no son recomendaciones nuevas ni una validación de capacidad del entorno desplegado.
