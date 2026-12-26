# Protocolo de intercalados reproducibles para idempotencia y revocación — beta máximo 10

**Fecha:** 26 de diciembre de 2026  
**Proyecto:** Bakery Dulce Linaje M&R  
**Rama:** `docs/catalogo-recetas-ficticias-v0-1`  
**Estado:** especificación documental; no ejecutada, no implementada y no autorizada para ejecución.

## 1. Propósito

Convertir los casos de concurrencia de ADM-B12 en secuencias deterministas que puedan reproducirse en un PostgreSQL desechable. El objetivo es que una futura prueba no dependa de pausas arbitrarias, suerte del scheduler o inspección visual de resultados.

Este documento complementa:
- `DISENO_PROTOCOLO_PROTOTIPO_LOCAL_IDEMPOTENCIA_INVITACIONES_BETA_MAX10_V0_1.md`;
- `ADDENDUM_SEMANTICA_POSTGRESQL_CLAIM_IDEMPOTENTE_Y_REVOCACION_ADMIN_BETA_MAX10_V0_1.md`;
- `MATRIZ_TRANSICIONES_GENERACIONES_Y_REINTENTOS_INVITACIONES_BETA_MAX10_V0_1.md`;
- `CONTRATO_RESPUESTAS_ERRORES_REINTENTOS_ADMIN_INVITACIONES_BETA_MAX10_V0_1.md`.

No elige la arquitectura final ni reemplaza las matrices P0/ADM. No crea scripts, SQL, pruebas ni entorno.

## 2. Reglas del arnés experimental

1. Usar dos o más conexiones PostgreSQL independientes, identificadas como T1, T2, etc.
2. Coordinar cada intercalado con barreras explícitas: una sesión anuncia que alcanzó un punto y espera una señal de continuación.
3. No usar `pg_sleep` como mecanismo principal de sincronización. Puede servir para diagnóstico, nunca como garantía de orden.
4. Aplicar timeout por prueba y timeout global; al vencer, cancelar y cerrar todas las conexiones.
5. Registrar `pg_backend_pid()`, aislamiento, SQLSTATE, resultado lógico y puntos de barrera. No registrar secretos ni claves originales.
6. Capturar locks relevantes desde vistas PostgreSQL durante la prueba, con permisos limitados al laboratorio.
7. Cada caso parte de fixtures sintéticos nuevos y comprueba el estado final completo.
8. Las aserciones deben contar efectos, no limitarse a comparar respuestas HTTP o mensajes.
9. El arnés debe fallar si una barrera no se alcanza, si aparece una conexión inesperada o si queda una transacción abierta.
10. La repetición de una prueba debe producir el mismo resultado lógico aunque cambie el orden temporal no controlado.

## 3. Intercalados obligatorios

### I-01 — Misma clave, mismo fingerprint, claim confirmado

- T1 inicia transacción e inserta el claim.
- T1 se detiene antes de completar y confirmar.
- T2 intenta insertar el mismo ámbito único y queda en espera.
- T1 completa mutación, evento y resultado; confirma.
- T2 continúa; su inserción no gana.
- T2 ejecuta una sentencia posterior independiente para leer el claim confirmado.

**Aserciones:** una sola transición, un solo evento de éxito, un solo claim; T2 devuelve replay idéntico; ningún segundo lock de negocio ni mutación de T2.

### I-02 — Misma clave, propietario revierte

- T1 inserta el claim y se detiene.
- T2 intenta la misma clave.
- T1 provoca un fallo después de la inserción y revierte.
- T2 continúa y puede adquirir el claim.

**Aserciones:** no queda claim ni evento de T1; T2 puede completar una única operación; el estado final refleja solo T2.

### I-03 — Misma clave, fingerprint distinto y objetivos diferentes

- T1 reclama clave K con fingerprint F1 para objetivo A y se detiene.
- T2 presenta K con F2 para objetivo B.
- T1 confirma.
- T2 resuelve el conflicto y compara fingerprint.

**Aserciones:** T2 recibe conflicto genérico; objetivo B no cambia; no se crea evento B; la respuesta no revela objetivo A ni sus datos.

### I-04 — Distintas claves, misma transición

- T1 y T2 presentan claves diferentes para activar la misma invitación/generación.
- Ambas intentan continuar después de superar el claim.
- Se fuerza que compitan por el lock de la invitación.

**Aserciones:** como máximo una activación; la otra recibe conflicto de estado/generación según el contrato; no se duplica evento de activación.

### I-05 — Reintento histórico después de una transición posterior

- Confirmar activación de generación G con clave K1.
- Confirmar revocación de G con clave K2.
- Reintentar K1 con el mismo fingerprint y actor todavía autorizado.

**Aserciones:** K1 devuelve el resultado histórico de activación; no cambia el estado revocado, no crea evento nuevo y no reactiva G.

### I-06 — Revocación de generación anterior y reinvitación

- Confirmar revocación de generación G.
- Confirmar reinvitación que abre G+1.
- Reintentar la clave de revocación de G.

**Aserciones:** el replay refiere G; G+1 permanece sin cambios; no se libera una plaza que pertenezca a la generación actual.

### I-07 — Revocación administrativa compite con una mutación

Ejecutar dos variantes:
- **Variante A:** la mutación obtiene primero el lock acordado del principal; después intenta revocar el segundo proceso.
- **Variante B:** la revocación obtiene primero el lock y confirma; después intenta mutar el primer proceso.

**Aserciones:** existe un orden serializable observable. En A la mutación puede terminar antes de la revocación; en B la mutación se deniega. Nunca se confirma una mutación posterior a una revocación ya confirmada.

### I-08 — Fallo de auditoría o invalidación de sesiones

- Reclamar clave y obtener locks.
- Ejecutar transición y, cuando aplique, invalidación de todas las sesiones.
- Inyectar fallo antes de insertar/confirmar auditoría, o durante la invalidación.

**Aserciones:** rollback completo de estado, cupo, sesiones, evento y claim; no hay plaza liberada parcialmente; mismo request puede reintentarse tras corregir el fallo.

### I-09 — Deadlock o error de serialización

- Construir únicamente en fixtures dos transacciones que reproduzcan el ciclo de locks candidato o el conflicto serializable.
- Capturar SQLSTATE y fase exacta.
- Reintentar la transacción completa con la misma clave, dentro de un límite explícito.

**Aserciones:** nunca se reintenta solo la última sentencia; no hay efectos duplicados; al agotar intentos se devuelve error transitorio sin filtrar detalles internos.

### I-10 — Commit confirmado y respuesta perdida

- T1 completa y confirma la operación.
- El arnés simula pérdida de respuesta al cliente después del commit.
- El cliente reintenta exactamente la misma clave y fingerprint.

**Aserciones:** el segundo intento devuelve resultado confirmado; no hay segundo evento, transición ni liberación de cupo.

### I-11 — Actor revocado intenta replay

- Confirmar una operación administrativa.
- Revocar o deshabilitar el principal conforme al modelo sintético.
- Reintentar la clave anterior.

**Aserciones:** autorización falla antes de revelar el resultado idempotente; no hay mutación ni consulta observable de datos protegidos.

### I-12 — Rotación de versión HMAC

- Crear claim con clave ficticia versión V1.
- Simular una rotación a V2 manteniendo la misma clave lógica de solicitud.
- Ejecutar lookup/reintento durante cada fase de la política candidata.

**Aserciones:** una misma operación lógica no puede crear dos claims por cambiar la versión; si no puede garantizarse unicidad, la fase de rotación queda BLOCKED y no se aprueba el diseño.

## 4. Aserciones globales de invariantes

Al finalizar cada caso, comprobar como mínimo:

- `invited + active <= 10`;
- una sola fila vigente por identidad sintética;
- la generación nunca disminuye ni se reutiliza;
- una generación revocada no vuelve a activa;
- activación no altera el número de plazas reservadas;
- cada transición confirmada tiene exactamente el evento de auditoría requerido;
- una revocación no libera plaza si falla la invalidación de sesiones;
- un claim confirmado es inmutable;
- no existe claim pendiente confirmado por separado de la mutación;
- la misma clave con fingerprint diferente no produce un segundo efecto;
- una operación no autorizada no obtiene resultado histórico;
- no quedan transacciones abiertas, locks retenidos ni sesiones del arnés activas.

## 5. Evidencia mínima por ejecución

Guardar en el informe local del laboratorio:
- identificador del caso y versión del arnés;
- hash del fixture/SQL sintético;
- versión PostgreSQL y nivel de aislamiento;
- conexiones y PID participantes;
- secuencia de barreras alcanzadas;
- SQLSTATE y clasificación del resultado;
- snapshot de filas antes/después;
- conteo de claims, transiciones, eventos y sesiones;
- extracto redactado de locks;
- resultado PASS, FAIL, BLOCKED o NOT RUN;
- método de limpieza y confirmación de destrucción.

No guardar claves originales, secretos, tokens, initData, datos de familiares ni credenciales.

## 6. Criterios de aceptación del prototipo

El prototipo solo puede recomendar una estrategia si:
1. todos los casos obligatorios aplicables se ejecutan de forma repetible;
2. cada aserción global se cumple;
3. las variantes de revocación tienen un punto de linealización claro;
4. los errores y reintentos respetan el contrato;
5. no se observan duplicados ni estados parciales;
6. el aislamiento del entorno queda demostrado;
7. una revisión independiente puede reproducir la evidencia.

Un caso no ejecutado no es PASS. Un caso bloqueado por limitación del arnés no se elimina de la matriz: permanece BLOCKED con explicación.

## 7. Puerta de autorización y seguridad

Este protocolo no autoriza ejecución. Antes de cualquier laboratorio siguen siendo obligatorios:
- autorización específica del usuario para ejecutar el prototipo;
- PostgreSQL desechable identificado;
- ausencia demostrable de URLs/credenciales remotas;
- red externa bloqueada;
- fixtures sintéticos;
- secreto HMAC exclusivamente efímero y ficticio;
- límites de recursos y tiempo;
- script de destrucción y verificación de limpieza;
- ninguna ejecución en CI/GitHub Actions;
- ninguna modificación de rama preview, Supabase remoto, Auth, Telegram, PAN o producción.

Si una sola puerta no puede verificarse, no se ejecuta.

## 8. Estado

ADM-B12 continúa ABIERTO. Este protocolo vuelve reproducibles los intercalados que deberá cubrir el futuro laboratorio, pero no prueba su comportamiento. No se ejecutaron pruebas ni SQL, no se creó entorno, no se modificó código ni se accedió a servicios remotos. La beta familiar continúa cerrada.
