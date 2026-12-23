# Inventario de datos existentes y brechas de medición — V0.1

**Fecha:** 22 de diciembre de 2026  
**Proyecto:** YESMAN BAKERY / Telegram Mini App — `Yesmanbakery/yesman-bakery-game`  
**Rama de código inspeccionada:** `fix/telegram-resource-feedback-visual-v2`  
**Rama documental:** `docs/catalogo-recetas-ficticias-v0-1`  
**Estado:** auditoría estática parcial del código y las migraciones recuperadas. No se consultó Supabase remoto, no se inspeccionaron filas reales, no se ejecutaron pruebas y no se modificó el juego activo.

## 1. Objetivo y límites

Este inventario concreta qué información parece estar disponible hoy para medir economía y actividad, y qué falta antes de implementar analítica.

La revisión se limitó a los archivos recuperados de la rama indicada: esquema económico inicial, ledger y entrega atómica, inventario inicial, producción, tablero de pedidos, marketplace, progresión XP, funciones de sesión/estado/perfil/logout y cliente Telegram. No equivale a una auditoría exhaustiva de todo el repositorio.

Se distingue entre:
- **Confirmado por código leído:** existe en los archivos recuperados.
- **Brecha observada:** la información o el registro no aparece en el alcance inspeccionado.
- **Pendiente:** requiere recuperar más archivos o revisar configuración antes de concluir.

## 2. Datos existentes confirmados

### A. Identidad y perfil

La tabla `players` contiene:
- Identificador interno UUID.
- Identificador de usuario de Telegram y nombre de usuario.
- Nombre visible opcional.
- Estado de cuenta (`active` / `blocked`).
- `created_at` y `updated_at`.

La función `player-session` valida los datos de inicio de Telegram y crea o actualiza el registro del jugador mediante `telegram_user_id`. También inicializa billetera, inventario y pedidos de forma idempotente.

**Uso posible:** cuentas registradas acumuladas y segmentación técnica por identificador interno seudónimo.

**Límite:** una cuenta registrada no equivale a una persona activa. `updated_at` no debe tratarse como último acceso fiable: el código lo actualiza tanto al iniciar sesión como al editar el perfil.

### B. Sesiones

El cliente conserva el token de sesión únicamente en memoria; el código indica que no lo guarda en `localStorage`, `sessionStorage` ni en la URL. El servidor crea un token opaco, guarda su hash y establece una expiración de 24 horas. La resolución comprueba hash, revocación, vencimiento y estado activo del jugador. El cierre de sesión revoca el token.

**Uso posible:** seguridad, sesiones vigentes y duración máxima configurada.

**Brecha:** el alcance leído no confirma que exista un historial analítico de aperturas, actividad periódica o acciones del jugador. Tampoco se verificó el esquema completo de `player_sessions`; no se debe asumir qué marcas temporales conserva hasta recuperar su migración.

### C. Economía y movimientos

El esquema inicial contiene:
- `player_wallets`: saldo actual y versión de billetera.
- `economy_ledger`: jugador, tipo de operación, cantidad de monedas, producto opcional, variación de cantidad, referencia, clave de idempotencia, motivo y `created_at`.
- `player_inventory`: existencias actuales por artículo y unidad.

El ledger es append-only en la migración recuperada. Las operaciones de saldo se ejecutan mediante funciones transaccionales con bloqueo de billetera, validación de saldo no negativo e idempotencia.

**Uso posible:** emisión y gasto de monedas, saldo por jugador, movimientos por fecha y conciliación de billetera con ledger. El inventario actual permite conocer existencias en el momento de consulta; los movimientos registrados en ledger pueden ayudar a reconstruir parte de los cambios cuando la operación los registra.

**Límite:** el saldo actual es una fotografía, no un historial. No se debe inferir un movimiento histórico si una ruta no lo registra en ledger. Los tipos admitidos por un enum o constraint no prueban que todos tengan una operación activa.

### D. Producción, pedidos y progresión

Las tablas recuperadas incluyen:
- `production_jobs`: receta y versión, estado, posición de cola, inicio, hora estimada de finalización, finalización, reservas y creación.
- `customer_orders`: producto, cantidad, recompensa, estado, creación y entrega.
- `bakery_order_state`: reloj de reposición por jugador.
- `player_progress` y `player_xp_events`: XP acumulada y eventos XP asociados a una fuente.

Las marcas temporales de trabajos y pedidos permiten analizar producción iniciada/completada, pedidos creados/entregados y tiempos entre etapas. Los eventos XP tienen fecha de creación y clave de unicidad por fuente.

**Uso posible:** volumen y frecuencia de producción, entregas, recompensas, XP y tiempos operativos.

**Límite:** los pedidos abiertos que no se entregan no son una medida fiable de abandono por sí solos; se necesita definir una ventana y distinguir pedidos aún válidos de abandono real.

### E. Marketplace

Las tablas recuperadas incluyen anuncios y compras con comprador, vendedor, artículo, cantidad, precio, estado y marcas temporales de creación/venta/cancelación. El handler permite listar, publicar, cancelar y comprar.

**Uso posible:** anuncios publicados, transacciones completadas, volumen transferido, actividad de compradores y vendedores y tiempo hasta venta/cancelación.

**Límite:** una venta entre jugadores redistribuye monedas; no representa ingreso externo ni emisión neta. El inventario inspeccionado limita la publicación al producto habilitado en el handler actual.

### F. Consultas del estado

La función `get-bakery-state` autentica la sesión, aplica límite de frecuencia, refresca producción y pedidos, y lee perfil, billetera, inventario, trabajos, pedidos y progreso. La Mini App consulta el estado periódicamente mientras permanece abierta y después de acciones.

**Límite importante:** una consulta de estado no equivale a una acción significativa ni se convierte automáticamente en un evento histórico. No se observó en el handler recuperado una escritura de evento de analítica por cada consulta.

## 3. Qué se puede medir sin instrumentación nueva

Con consultas agregadas y de solo lectura sobre las tablas existentes, sujeto a confirmar el esquema desplegado y los permisos:

| Métrica | Viabilidad actual | Fuente principal | Precaución |
|---|---|---|---|
| Cuentas registradas | Alta | `players.created_at` | No equivale a jugadores activos |
| Monedas emitidas/gastadas | Alta | `economy_ledger` | Clasificar solo operaciones realmente usadas |
| Saldos actuales | Alta | `player_wallets` | Fotografía del momento |
| Producción iniciada/completada | Alta | `production_jobs` | Definir estados y ventana temporal |
| Pedidos creados/entregados | Alta | `customer_orders` | Separar abiertos de entregados |
| XP otorgada | Alta | `player_xp_events` | No mezclar XP con monedas |
| Compras/ventas del marketplace | Alta | `marketplace_purchases`, `marketplace_listings` | Son transferencias internas |
| Actividad económica por jugador y fecha | Parcial | Ledger, entregas, trabajos y marketplace | Solo refleja acciones que dejaron registros |
| DAU/WAU/MAU de actividad significativa | Parcial | Fechas de acciones persistidas | Definir acción válida y aclarar que no mide simples aperturas |
| Retención por cohorte | Parcial | `players.created_at` + primera/última acción persistida | Sesgo si faltan jugadores que entran pero no realizan acciones registradas |
| Duración de sesión y usuarios conectados | No confirmada | Esquema de sesiones no recuperado | No derivar duración a partir de expiración de token |

La extracción debe ser agregada y seudonimizada. No hace falta exponer identificadores de Telegram en un panel de producto.

## 4. Brechas para medir actividad y retención correctamente

1. **Definición de actividad significativa:** acordar qué cuenta como actividad real (por ejemplo, iniciar producción, comprar harina, entregar pedido o completar una operación de marketplace). Una consulta automática del estado no debería contar por sí sola.
2. **Aperturas sin acción:** no hay evidencia en los archivos revisados de un evento persistido de apertura o inicio de juego. Por tanto, no se puede medir con precisión a quienes abren la Mini App y no hacen nada.
3. **Sesiones:** recuperar la migración completa de `player_sessions` y verificar qué timestamps y políticas tiene antes de usarla para analítica. El token de sesión no debe almacenarse en analítica.
4. **Retención:** calcular cohortes a partir de primera actividad significativa y retorno en ventanas D1/D7/D30; la fecha de creación de cuenta por sí sola no basta.
5. **Embudo de juego:** faltan registros consistentes de visualización de secciones, intentos fallidos y puntos de abandono. No instrumentar cada render ni cada refresco de estado.
6. **Errores y calidad:** evaluar si hacen falta contadores agregados de errores operativos, sin incluir tokens, datos personales o cuerpos de petición.
7. **Calidad de datos:** conciliar ledger y billetera, validar unicidad e idempotencia y documentar zona horaria y ventanas de agregación antes de publicar indicadores.

## 5. Recomendación de siguiente fase

No crear tablas ni eventos todavía.

Primero:
1. Recuperar y revisar la migración de `player_sessions` y cualquier tabla existente de analítica, si la hubiera.
2. Confirmar el esquema real desplegado solo cuando exista autorización expresa para una consulta de solo lectura; esta auditoría no consultó el proyecto remoto.
3. Preparar un diccionario mínimo de acciones significativas y consultas agregadas de prueba en entorno local o con fixtures.
4. Comparar los resultados de prueba con ledger, pedidos, producción y marketplace.
5. Presentar una propuesta de instrumentación mínima únicamente para las brechas que no puedan cubrirse con registros existentes.

Toda instrumentación futura debe minimizar datos, usar el UUID interno o identificadores seudónimos, evitar ubicación precisa y datos sensibles, establecer retención y acceso, y no permitir que eventos analíticos alteren saldos, inventario, recompensas ni progresión.

## 6. Restricciones respetadas

Esta revisión no:
- modificó código, UI, partida ni economía;
- conectó Supabase remoto ni consultó datos reales de jugadores;
- ejecutó migraciones, SQL remoto ni pruebas;
- desplegó, mergeó o alteró la rama del preview;
- tocó PAN, wallets blockchain o contratos;
- modificó PR #59 ni importó recetas del otro proyecto.

## 7. Conclusión

El juego ya conserva registros suficientes para analizar buena parte de su economía y de sus operaciones productivas sin crear analítica nueva. La principal carencia está en medir con precisión aperturas, sesiones, actividad sin transacción y retención. Conviene aprovechar primero los registros transaccionales existentes, completar la revisión del esquema de sesiones y solo después decidir si hace falta instrumentación adicional.
