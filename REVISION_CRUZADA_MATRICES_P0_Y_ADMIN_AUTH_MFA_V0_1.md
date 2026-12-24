# Revisión cruzada — matrices P0 y administración Auth/MFA

**Fecha:** 24 de diciembre de 2026  
**Proyecto:** Bakery Dulce Linaje M&R  
**Rama documental:** `docs/catalogo-recetas-ficticias-v0-1`  
**Estado:** revisión estática de documentos; ningún escenario ejecutado.

## 1. Documentos comparados

1. `MATRIZ_PRUEBAS_P0_ADMISION_BOOTSTRAP_REVOCACION_BETA_MAX10_V0_1.md` — 32 casos P0 de cupo, invitación, bootstrap, mutaciones, revocación, helpers, economía, locks y rollback.
2. `MATRIZ_PRUEBAS_ADMIN_AUTH_MFA_VINCULACION_RECUPERACION_V0_1.md` — 25 casos ADM-T01..ADM-T25 de identidad administrativa, MFA, sesión, vinculación Telegram, recuperación, auditoría, entorno y privacidad.

El contrato físico/operativo y la especificación P0 siguen siendo la fuente de requisitos. Esta revisión no los reemplaza.

## 2. Correspondencia y solapamientos

| Área | Casos administrativos | P0 relacionados | Tratamiento |
|---|---|---|---|
| Auth ausente / usuario sin rol / rol revocado | ADM-T01, T02, T03, T04 | P0-18, P0-23 | Solapamiento parcial. ADM añade sesión ausente, usuario autenticado sin principal y estado de principal inactivo. |
| Actor y permisos | ADM-T12 | P0-19, P0-23 | P0-19 cubre actor falsificado; ADM-T12 añade autorización granular por operación. |
| MFA / frescura | ADM-T05..T09 | P0-20 | Solapamiento parcial. ADM separa AAL1, TOTP reciente, vencimiento y factor retirado con JWT previo. |
| Sesión revocada / consulta Auth fallida | ADM-T10, T11 | P0-18, P0-20 | P0 no detalla el token de acceso aún vigente ni el fallo de consulta de sesión. ADM añade ambos. |
| Replay / idempotencia | ADM-T13 | P0-21, P0-22 | Mismo objetivo general; ADM cubre repetición de petición/nonce y P0 conserva la clave idempotente vinculada a huella/objetivo. Mantener ambos ángulos. |
| initData / vinculación Telegram | ADM-T14, T15 | P0-06..P0-09 | P0 cubre estados de invitación y bootstrap, pero no falsificación explícita de initData ni discrepancia del ID enviado por cliente. ADM añade validación de identidad de origen. |
| Solicitud pendiente / activación por cliente | ADM-T16, T17 | P0-06, P0-07, P0-19 | P0 cubre bootstrap no activo y actor; ADM separa el proceso previo de solicitud y prohíbe autoactivación. |
| Re-invitación / sesión vieja | ADM-T18 | P0-04, P0-05, P0-28 | Solapamiento directo. P0 es la prueba transaccional de referencia; ADM mantiene el escenario desde el ciclo de identidad. |
| Recuperación / factor perdido | ADM-T19..T21 | Sin equivalente directo | Cobertura nueva necesaria; requiere procedimiento aprobado antes de implementar. |
| Auditoría / invalidación / rollback | ADM-T22, T23 | P0-16, P0-17 | Solapamiento directo. P0 es la prueba transaccional de referencia; ADM enfatiza el flujo administrativo y orden de efectos. |
| Entorno / secretos en logs | ADM-T24, T25 | Sin equivalente directo | Cobertura nueva necesaria para aislamiento y privacidad operativa. |

## 3. Gaps que deben permanecer explícitos

La matriz P0 no sustituye los escenarios administrativos específicos. Los siguientes puntos requieren pruebas separadas:
- existencia de sesión Auth y pertenencia a un principal;
- AAL1 frente a AAL2 y método/timestamp de AMR;
- factor retirado antes de expirar un JWT;
- sesión revocada mientras un access token todavía no expira;
- fallo de consulta de sesión con denegación por defecto;
- validación de initData inválido y discrepancia del ID Telegram declarado por cliente;
- recuperación de cuenta/factor sin bypass de MFA;
- aislamiento de entorno y redacción de logs.

La matriz administrativa tampoco sustituye los invariantes transaccionales P0:
- cupo máximo 10 bajo concurrencia;
- una fila vigente por identidad y generaciones;
- bootstrap atómico;
- invitación activa en cada mutación;
- revocación total y carreras;
- locks, grants, helpers, ledger, producción, pedidos, XP y rollback.

## 4. Ajustes de interpretación para evitar falsos PASS

1. **P0-18 no prueba por sí solo toda revocación Auth.** Debe verificarse rol/principal vigente y, con ADM-T10, estado de sesión vigente incluso si el access token no expiró.
2. **P0-20 no debe reducirse a comprobar un booleano MFA.** Debe exigir AAL adecuado y método/timestamp dentro de la política de frescura aprobada.
3. **P0-19 no valida initData.** La prueba de actor falsificado no reemplaza ADM-T14/T15.
4. **P0-21/22 no reemplaza controles anti-replay de la interfaz.** La idempotencia de la operación y la protección de nonce/replay son capas complementarias.
5. **P0-16/17 siguen siendo la autoridad para rollback transaccional.** ADM-T22/23 deben ejecutar el mismo invariante desde los flujos administrativos, sin aceptar rollback parcial.
6. Un caso relacionado no se marca PASS por inferencia: cada escenario mantiene resultado individual y evidencia identificable.

## 5. Recomendación de ejecución sin duplicar trabajo

- Mantener dos matrices independientes, con IDs estables y resultados separados.
- Ejecutar una sola fixture común para escenarios compartidos cuando sea posible, pero reportar el resultado por cada ID y demostrar todos sus asserts.
- No contar una prueba P0 como evidencia de ADM si no comprueba el requisito adicional señalado en esta revisión.
- Priorizar el banco común en este orden: aislamiento y grants; Auth/principal/MFA/sesión; solicitud y vinculación Telegram; cupo/invitación/bootstrap; revocación/recuperación; operaciones de juego; rollback y privacidad.
- Mantener todos los escenarios NOT RUN hasta ejecución autorizada en entorno local desechable.

## 6. Estado de cobertura

- Matriz P0: 32 escenarios, NOT RUN.
- Matriz administrativa: 25 escenarios, NOT RUN.
- Total nominal: 57 IDs; no equivale a 57 pruebas independientes porque hay solapamientos identificados.
- Gaps administrativos nuevos: recuperación/factor perdido, aislamiento de entorno y secretos en logs, además de pruebas más finas de Auth/MFA/session/initData.

**Conclusión:** las matrices son complementarias y no presentan contradicción documental evidente. No se fusionan en una lista plana porque perderían cobertura específica y trazabilidad. La beta sigue cerrada hasta implementar y superar todos los P0 aplicables, validar el recorrido Telegram y completar la aceptación manual.

## 7. Límites operativos

Esta revisión no ejecutó pruebas, SQL, migraciones, workflows ni acciones remotas. No modificó código, UI, Edge Functions, Auth, Supabase remoto, BotFather, Telegram, preview o deployment. No creó administradores ni invitaciones.
