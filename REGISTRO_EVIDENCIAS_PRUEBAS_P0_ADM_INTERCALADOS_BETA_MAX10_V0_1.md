# Registro central de evidencias — pruebas P0, ADM e intercalados beta máximo 10

**Proyecto:** Bakery Dulce Linaje M&R  
**Fecha de creación:** 26 de diciembre de 2026  
**Rama documental:** `docs/catalogo-recetas-ficticias-v0-1`  
**Estado global:** REGISTRO PREPARADO; NINGUNA PRUEBA EJECUTADA  
**Beta familiar:** CERRADA — máximo previsto de 10 participantes.

## 1. Propósito y autoridad

Este registro concentra la trazabilidad de los 69 escenarios definidos en tres documentos fuente:

- `MATRIZ_PRUEBAS_P0_ADMISION_BOOTSTRAP_REVOCACION_BETA_MAX10_V0_1.md` — P0-01 a P0-32.
- `MATRIZ_PRUEBAS_ADMIN_AUTH_MFA_VINCULACION_RECUPERACION_V0_1.md` — ADM-T01 a ADM-T25.
- `PROTOCOLO_INTERCALADOS_REPRODUCIBLES_IDEMPOTENCIA_REVOCACION_BETA_MAX10_V0_1.md` — I-01 a I-12.

Este registro no sustituye las matrices ni cambia sus criterios. Un documento, revisión estática, build o check de Vercel no constituye evidencia de ejecución. No se heredan resultados entre escenarios, aunque cubran comportamientos relacionados.

## 2. Estados permitidos

- **NOT RUN:** no existe ejecución válida registrada.
- **BLOCKED:** se intentó preparar/ejecutar, pero una dependencia o puerta impidió obtener resultado. Exige motivo y evidencia del bloqueo.
- **PASS:** ejecución reproducible satisface todas las aserciones del caso y sus invariantes.
- **FAIL:** una o más aserciones fallan, aparece efecto parcial o se viola un invariante.

No usar estados como “casi PASS”, “aprobado por inspección” o “PASS parcial”. Una corrección posterior requiere nueva ejecución identificada; nunca borrar el fallo anterior.

## 3. Estado inicial por escenario

Las columnas de evidencia están vacías intencionalmente. Solo se completan después de una ejecución autorizada y verificable.

| ID | Fuente | Estado inicial | Ejecución/evidencia | SHA código + migraciones | Entorno/versión PG | Revisor |
|---|---|---|---|---|---|---|
| P0-01 | Matriz P0 | NOT RUN | — | — | — | — | — |
| P0-02 | Matriz P0 | NOT RUN | — | — | — | — | — |
| P0-03 | Matriz P0 | NOT RUN | — | — | — | — | — |
| P0-04 | Matriz P0 | NOT RUN | — | — | — | — | — |
| P0-05 | Matriz P0 | NOT RUN | — | — | — | — | — |
| P0-06 | Matriz P0 | NOT RUN | — | — | — | — | — |
| P0-07 | Matriz P0 | NOT RUN | — | — | — | — | — |
| P0-08 | Matriz P0 | NOT RUN | — | — | — | — | — |
| P0-09 | Matriz P0 | NOT RUN | — | — | — | — | — |
| P0-10 | Matriz P0 | NOT RUN | — | — | — | — | — |
| P0-11 | Matriz P0 | NOT RUN | — | — | — | — | — |
| P0-12 | Matriz P0 | NOT RUN | — | — | — | — | — |
| P0-13 | Matriz P0 | NOT RUN | — | — | — | — | — |
| P0-14 | Matriz P0 | NOT RUN | — | — | — | — | — |
| P0-15 | Matriz P0 | NOT RUN | — | — | — | — | — |
| P0-16 | Matriz P0 | NOT RUN | — | — | — | — | — |
| P0-17 | Matriz P0 | NOT RUN | — | — | — | — | — |
| P0-18 | Matriz P0 | NOT RUN | — | — | — | — | — |
| P0-19 | Matriz P0 | NOT RUN | — | — | — | — | — |
| P0-20 | Matriz P0 | NOT RUN | — | — | — | — | — |
| P0-21 | Matriz P0 | NOT RUN | — | — | — | — | — |
| P0-22 | Matriz P0 | NOT RUN | — | — | — | — | — |
| P0-23 | Matriz P0 | NOT RUN | — | — | — | — | — |
| P0-24 | Matriz P0 | NOT RUN | — | — | — | — | — |
| P0-25 | Matriz P0 | NOT RUN | — | — | — | — | — |
| P0-26 | Matriz P0 | NOT RUN | — | — | — | — | — |
| P0-27 | Matriz P0 | NOT RUN | — | — | — | — | — |
| P0-28 | Matriz P0 | NOT RUN | — | — | — | — | — |
| P0-29 | Matriz P0 | NOT RUN | — | — | — | — | — |
| P0-30 | Matriz P0 | NOT RUN | — | — | — | — | — |
| P0-31 | Matriz P0 | NOT RUN | — | — | — | — | — |
| P0-32 | Matriz P0 | NOT RUN | — | — | — | — | — |
| ADM-T01 | Matriz ADM | NOT RUN | — | — | — | — | — |
| ADM-T02 | Matriz ADM | NOT RUN | — | — | — | — | — |
| ADM-T03 | Matriz ADM | NOT RUN | — | — | — | — | — |
| ADM-T04 | Matriz ADM | NOT RUN | — | — | — | — | — |
| ADM-T05 | Matriz ADM | NOT RUN | — | — | — | — | — |
| ADM-T06 | Matriz ADM | NOT RUN | — | — | — | — | — |
| ADM-T07 | Matriz ADM | NOT RUN | — | — | — | — | — |
| ADM-T08 | Matriz ADM | NOT RUN | — | — | — | — | — |
| ADM-T09 | Matriz ADM | NOT RUN | — | — | — | — | — |
| ADM-T10 | Matriz ADM | NOT RUN | — | — | — | — | — |
| ADM-T11 | Matriz ADM | NOT RUN | — | — | — | — | — |
| ADM-T12 | Matriz ADM | NOT RUN | — | — | — | — | — |
| ADM-T13 | Matriz ADM | NOT RUN | — | — | — | — | — |
| ADM-T14 | Matriz ADM | NOT RUN | — | — | — | — | — |
| ADM-T15 | Matriz ADM | NOT RUN | — | — | — | — | — |
| ADM-T16 | Matriz ADM | NOT RUN | — | — | — | — | — |
| ADM-T17 | Matriz ADM | NOT RUN | — | — | — | — | — |
| ADM-T18 | Matriz ADM | NOT RUN | — | — | — | — | — |
| ADM-T19 | Matriz ADM | NOT RUN | — | — | — | — | — |
| ADM-T20 | Matriz ADM | NOT RUN | — | — | — | — | — |
| ADM-T21 | Matriz ADM | NOT RUN | — | — | — | — | — |
| ADM-T22 | Matriz ADM | NOT RUN | — | — | — | — | — |
| ADM-T23 | Matriz ADM | NOT RUN | — | — | — | — | — |
| ADM-T24 | Matriz ADM | NOT RUN | — | — | — | — | — |
| ADM-T25 | Matriz ADM | NOT RUN | — | — | — | — | — |
| I-01 | Protocolo I | NOT RUN | — | — | — | — | — |
| I-02 | Protocolo I | NOT RUN | — | — | — | — | — |
| I-03 | Protocolo I | NOT RUN | — | — | — | — | — |
| I-04 | Protocolo I | NOT RUN | — | — | — | — | — |
| I-05 | Protocolo I | NOT RUN | — | — | — | — | — |
| I-06 | Protocolo I | NOT RUN | — | — | — | — | — |
| I-07 | Protocolo I | NOT RUN | — | — | — | — | — |
| I-08 | Protocolo I | NOT RUN | — | — | — | — | — |
| I-09 | Protocolo I | NOT RUN | — | — | — | — | — |
| I-10 | Protocolo I | NOT RUN | — | — | — | — | — |
| I-11 | Protocolo I | NOT RUN | — | — | — | — | — |
| I-12 | Protocolo I | NOT RUN | — | — | — | — | — |

## 4. Ficha obligatoria de cada ejecución

Crear una ficha por cada intento, sin sobrescribir intentos anteriores:

1. **Identidad:** ID de escenario, número de intento, fecha/hora UTC y responsable.
2. **Versión exacta:** SHA completo de código; SHA/listado de migraciones; hash del arnés y fixtures sintéticos.
3. **Entorno:** sistema operativo, versión PostgreSQL, extensiones, nivel de aislamiento, configuración relevante y prueba de aislamiento.
4. **Precondiciones:** fixtures sintéticos usados, estado inicial y resultado esperado copiado del escenario fuente.
5. **Ejecución:** pasos/intercalado, conexiones y PID, barreras alcanzadas, comando o test identificable, SQLSTATE cuando aplique.
6. **Resultado:** observado frente a esperado; estado PASS/FAIL/BLOCKED; explicación de cualquier desviación.
7. **Invariantes:** cupo, generaciones, invitaciones, sesiones, wallet, inventario, pedidos, producción, ledger, XP, claims y eventos según aplique.
8. **Evidencia:** salida de test, snapshots antes/después y logs redactados con referencia estable; nunca secretos ni datos personales.
9. **Limpieza:** rollback o destrucción del fixture/base y confirmación de que no quedaron conexiones/transacciones.
10. **Revisión:** revisor independiente, fecha y conclusión.

Si una ejecución no puede acreditar SHA exacto, aislamiento, fixtures sintéticos o limpieza, no puede clasificarse PASS.

## 5. Reglas de independencia y solapamiento

- P0, ADM e I conservan identificadores y criterios propios.
- Un caso P0 relacionado con un ADM no aprueba el ADM automáticamente; el contexto de Auth/MFA y las aserciones propias deben ejecutarse.
- Un intercalado I que reproduce una carrera no reemplaza la prueba funcional P0/ADM relacionada.
- Si una misma ejecución técnica aporta evidencia a más de un caso, registrar una ficha y referencias explícitas desde cada caso; cada caso debe tener sus propias aserciones verificadas y aprobación.
- Un escenario BLOCKED no se elimina ni se convierte en PASS por haber aprobado otro.
- Los intentos fallidos se conservan para trazabilidad y regresión.

## 6. Puertas previas a cualquier ejecución

**Estado conocido al crear este registro: BLOQUEADO PARA EJECUCIÓN.**

La revisión del entorno disponible encontró que no están presentes PostgreSQL, Docker ni Podman; además, existe interfaz de red externa y no se puede demostrar el bloqueo de salida. No hay base desechable verificada. Por tanto:

- no ejecutar SQL, migraciones ni pruebas;
- no instalar runtime o configurar red por iniciativa propia;
- no usar Supabase remoto, CI/GitHub Actions, preview, producción ni cuentas reales;
- no usar IDs Telegram, familiares, tokens, MFA, secretos, wallets o PAN reales;
- no iniciar pruebas de Auth/MFA hasta que el proveedor/configuración de laboratorio sea verificable;
- conservar los 69 escenarios como NOT RUN; la puerta global de laboratorio queda BLOCKED.

Para abrir esta puerta se necesita un entorno desechable verificable, PostgreSQL identificado, ausencia demostrable de conexión remota, red externa bloqueada, fixtures sintéticos, límites de recursos, secreto HMAC efímero ficticio cuando aplique, procedimiento de destrucción y autorización específica para esa ejecución.

## 7. Criterio de aceptación global

No emitir GO para la beta hasta que:

1. todas las puertas aplicables del checklist GO/NO-GO estén superadas;
2. cada escenario obligatorio tenga resultado PASS con evidencia reproducible;
3. no queden BLOCKED/NOT RUN que afecten controles P0, ADM o intercalados obligatorios;
4. los resultados correspondan a la misma versión candidata de código y migraciones;
5. la revisión independiente confirme integridad y ausencia de secretos;
6. el recorrido real en Telegram móvil se complete y documente;
7. no existan bypass de admisión, sesiones supervivientes, cupo superior a diez ni estados económicos parciales.

El resultado global sigue siendo **NO-GO** mientras exista una puerta sin superar.

## 8. Estado y límites del trabajo documental

Este archivo organiza la evidencia futura. No implementa controles, no ejecuta pruebas, no crea base de datos, no configura Auth/MFA, no toca Supabase remoto, BotFather, Telegram, PAN, wallets, rama de preview ni producción. No abre invitaciones ni la beta familiar.

**Estado al 26-12-2026:** 32 P0 NOT RUN; 25 ADM NOT RUN; 12 intercalados NOT RUN; puerta de entorno local BLOCKED; beta CERRADA.
