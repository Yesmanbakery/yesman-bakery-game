# Addendum: semántica PostgreSQL para claim idempotente y revocación administrativa

**Fecha:** 26 de diciembre de 2026  
**Proyecto:** Bakery Dulce Linaje M&R  
**Rama:** `docs/catalogo-recetas-ficticias-v0-1`  
**Estado:** análisis documental; no implementado ni probado.

## 1. Propósito

Precisar comportamientos de PostgreSQL que el prototipo desechable debe verificar antes de trasladar el diseño de idempotencia al esquema real. Este addendum complementa `DISENO_PROTOCOLO_PROTOTIPO_LOCAL_IDEMPOTENCIA_INVITACIONES_BETA_MAX10_V0_1.md`; no elige arquitectura ni autoriza ejecución.

## 2. Claim concurrente con índice único

La estrategia B propone insertar el claim con una restricción única sobre actor + operación + digest.

En aislamiento **READ COMMITTED**, una inserción `INSERT ... ON CONFLICT DO NOTHING` puede esperar a una transacción concurrente y finalmente no insertar, aunque la fila que causó el conflicto no fuera visible en la instantánea de esa sentencia. Por tanto:

1. Intentar insertar el claim usando el índice único.
2. Si no se insertó, ejecutar una **sentencia SQL posterior e independiente** para leer el claim ya confirmado.
3. Comparar fingerprint en servidor.
4. Si coincide, devolver el resultado persistido; si difiere, devolver conflicto genérico.
5. No continuar a locks de negocio en ninguno de esos dos casos.

No depender de un CTE que intente insertar y leer la fila conflictiva dentro de una sola sentencia: bajo READ COMMITTED puede no verla en la misma instantánea. Tampoco sustituir automáticamente por `ON CONFLICT DO UPDATE`: una actualización ficticia puede ejecutar triggers, modificar timestamps o crear efectos laterales y no debe convertirse en un atajo idempotente.

Si se usa REPEATABLE READ o SERIALIZABLE, el prototipo debe contemplar errores de serialización y reintento de **la transacción completa**, conservando la misma clave idempotente. No se debe reintentar solo la última sentencia.

## 3. Estados y visibilidad del claim

El claim nuevo, la mutación, el evento de éxito y el resultado deben confirmarse en una sola transacción. Ninguna fila `pending` debe quedar comprometida para que otra sesión la interprete como resultado definitivo.

- Si la transacción propietaria confirma, la sesión competidora puede leer el resultado en su sentencia posterior.
- Si revierte, el claim desaparece y la sesión competidora puede ganar la inserción o reintentar.
- Un timeout del cliente no prueba rollback: al reconectar, se consulta/reintenta con la misma clave y fingerprint.
- Una respuesta histórica solo se devuelve después de verificar que el actor sigue autorizado; el replay no debe convertirse en un canal para consultar resultados de un administrador revocado.

El prototipo debe capturar explícitamente la diferencia entre conflicto de unicidad, deadlock, error de serialización, desconexión y commit cuya respuesta se perdió.

## 4. Revocación del principal y punto de linealización

La validación del administrador no debe ser una lectura desconectada del resto de la operación. Para el estado del principal almacenado en la misma base:

- La transacción de mutación debe volver a comprobar que el principal está habilitado y conserva la capacidad requerida.
- Debe definirse un lock compatible con el flujo de revocación para que una revocación concurrente y una mutación tengan un orden observable; el prototipo debe probar ambos órdenes.
- Si la mutación obtiene primero el lock acordado, puede terminar antes de que la revocación se confirme. Si la revocación se confirma primero, la mutación debe denegarse.
- No se debe afirmar que un lock PostgreSQL vuelve atómica la revocación de una sesión del proveedor Auth: ese estado externo no participa automáticamente en la misma transacción.

La frescura de sesión Auth, AAL/MFA y revocación externa necesita una política explícita de consulta/revalidación y expiración. El prototipo sintético puede comprobar el estado del principal en DB, pero no certifica la integración real con Supabase Auth.

## 5. Rotación HMAC y unicidad

Si el digest incluye una versión de clave, añadir simplemente `key_version` al índice puede permitir que la misma clave original produzca dos claims distintos durante una rotación. Antes de producción debe definirse una estrategia que preserve la unicidad entre versiones, por ejemplo una ventana de doble lookup/escritura controlada o una clave de derivación estable con rotación planificada.

El laboratorio usará una clave efímera ficticia y puede simular versiones, pero no generará ni almacenará secretos reales. No se decide aquí el algoritmo, la ventana ni el mecanismo final.

## 6. Casos que se añaden al laboratorio

| Caso | Intercalado a reproducir | Criterio |
|---|---|---|
| Claim concurrente | T1 inserta sin commit; T2 intenta la misma clave y espera; T1 confirma | T2 lee en sentencia posterior y devuelve replay; un solo efecto |
| Claim con rollback | T1 inserta y revierte; T2 compite por la misma clave | T2 puede reclamarla; no queda claim huérfano |
| Snapshot de una sentencia | Intentar insertar/leer conflicto dentro de una sola sentencia | Documentar por qué no se usa como patrón de lectura |
| Nivel serializable | Dos transacciones compiten por la misma clave | Error/reintento completo sin duplicar efecto |
| Revocación primero | Revocación confirma antes de validar/lock de mutación | Mutación denegada |
| Mutación primero | Mutación obtiene lock antes de revocación | Orden serializado y auditable; no hay intercalado parcial |
| Rotación HMAC | Misma clave lógica presentada bajo dos versiones | Nunca se aceptan dos claims para una operación lógica |

## 7. Criterios de cierre documental y experimental

Este addendum solo podrá considerarse validado cuando el laboratorio aislado produzca evidencia reproducible para cada intercalado, incluyendo transacciones, filas finales, locks y resultado. Una lectura de documentación o una revisión estática no cuenta como PASS.

Antes de ejecutar siguen siendo obligatorias todas las puertas del protocolo: PostgreSQL desechable, ausencia demostrable de configuración remota, red externa bloqueada, datos sintéticos, secretos efímeros de prueba, destrucción verificable, límites de recursos y ausencia de CI/GitHub Actions. Si no se puede demostrar aislamiento, no se ejecuta.

## 8. Estado y límites

ADM-B12 continúa ABIERTO. No se selecciona estrategia A/B, nivel de aislamiento, lock definitivo, algoritmo HMAC, retención ni política Auth. No se creó entorno, SQL, migración, test ni secreto; no se accedió a Supabase remoto, Auth, Telegram, Vercel o producción. La beta familiar permanece cerrada.
