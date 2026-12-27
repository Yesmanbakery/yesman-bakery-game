# Plan de ejecución técnica P0 — beta privada máximo 10

**Proyecto:** Bakery Dulce Linaje M&R  
**Fecha:** 27 de diciembre de 2026  
**Rama documental:** `docs/catalogo-recetas-ficticias-v0-1`  
**Base de diseño:** `ESPECIFICACION_IMPLEMENTACION_P0_ALLOWLIST_BOOTSTRAP_REVOCACION_BETA_MAX10_V0_1.md`  
**Base de código de referencia documentada:** `fix/telegram-resource-feedback-visual-v2`, commit `42a03ef8e2af8bf67fdafe22ec04995008ff2abc`  
**Estado:** plan documental. No autoriza ni representa implementación.

## 1. Propósito

Convertir la especificación P0 existente en un orden de trabajo que evite cambios dispersos, preserve el preview y permita verificar cada entrega. Este plan no reemplaza los contratos consolidados, la especificación física V0.2, las auditorías de locks/grants ni las matrices de pruebas.

## 2. Decisión operativa

**No iniciar cambios de código todavía.** El laboratorio aislado no existe y su puerta de ejecución permanece BLOCKED. La preparación documental puede continuar; la adquisición/provisionamiento, instalación, ejecución de SQL y pruebas requieren autorización específica y las puertas de aislamiento satisfechas.

No se debe:
- modificar la rama de preview ni `main`;
- modificar PR #59;
- aplicar migraciones o SQL en Supabase remoto;
- configurar Auth, MFA, BotFather, Telegram o deployment;
- ejecutar pruebas en CI/GitHub Actions;
- introducir secretos, identidades o datos reales en el laboratorio.

## 3. Superficies de código que deberán cubrirse

Los nombres siguientes proceden de la especificación P0 y sus auditorías estáticas. Son símbolos/rutas funcionales a localizar y confirmar en la versión exacta del código antes de editar; esta lista no afirma que sus implementaciones actuales sean correctas ni que los archivos tengan una ruta concreta.

| Superficie | Símbolos o flujo conocido | Resultado exigido |
|---|---|---|
| Verificación Telegram | Edge verifier de `initData` | Identidad extraída solo después de validar firma y antigüedad; no crea recursos. |
| Bootstrap/sesión | `player-session`, `create_player_session` | Bootstrap atómico: invitación activa, jugador, wallet, inventario, pedidos y sesión en una transacción. |
| Inicializadores | `initialize_player_wallet`, `initialize_player_inventory`, `initialize_player_orders` | Helpers internos; no invocables por separado desde clientes o Edge. |
| Capacidad e invitaciones | `beta_capacity`, `beta_invitations`, `beta_invitation_events` | Reserva serializada; máximo 10; estados invited/active/revoked; generaciones e historial. |
| Administración | `beta_admin_principals` y RPC administrativas | Actor derivado de Auth; permiso granular, MFA verificable, idempotencia y auditoría. |
| Producción/estado | `refresh_bakery_state`, `refresh_customer_orders`, `enqueue_production` | Cada mutación valida invitación y jugador dentro de su transacción. |
| Economía/fulfillment | `purchase_flour`, `fulfill_customer_order`, helpers de ledger | Validación y locks en la misma transacción; rollback completo ante fallo. |
| Perfil | `update-player-profile` | Sustituir UPDATE REST directo por operación transaccional autorizada. |
| Sesiones/revocación | logout y revocación total | Logout revoca token presentado; revocación administrativa invalida todas las sesiones antes de liberar plaza. |
| Permisos | RLS, GRANT, SECURITY DEFINER, EXECUTE | Privilegios mínimos, search_path seguro, helpers no expuestos y owners verificados. |

## 4. Orden de implementación propuesto

### Fase 0 — Congelar y mapear la versión candidata
- Identificar el SHA exacto del código fuente que se pretende modificar.
- Localizar cada símbolo de la tabla anterior y todos sus callers transitivos.
- Registrar archivos, migraciones, Edge Functions, tests y dependencias.
- Comparar con la base de auditoría; toda diferencia se revisa antes de editar.
- Mantener intactas la rama preview y la rama documental.

**Salida:** mapa de archivos y dependencias revisado. No hay cambios funcionales.

### Fase 1 — Modelo físico y permisos
- Resolver el esquema de capacidad, invitaciones, principales y eventos contra migraciones existentes.
- Cerrar constraints, índices, triggers, RLS, owners, GRANT y EXECUTE.
- Confirmar semántica de generaciones, idempotencia, HMAC y auditoría.
- Revisar compatibilidad con versión PostgreSQL/Supabase objetivo, sin conectar servicios remotos.

**Salida:** migración aditiva propuesta y revisión estática. No aplicar hasta laboratorio autorizado.

### Fase 2 — Administración mínima
- Definir RPC para consultar cupo, crear/reinvitar, activar y revocar.
- Validar principal Auth vigente, permiso específico y MFA/frescura.
- Aplicar idempotencia persistente, locks, eventos append-only y errores no reveladores.
- Mantener fuera de alcance recuperación avanzada y exportación de auditoría.

**Salida:** implementación aislada y pruebas locales de administración; requiere laboratorio y autorización.

### Fase 3 — Bootstrap y sesiones
- Validar allowlist antes de cualquier upsert.
- Encapsular inicializadores dentro de bootstrap.
- Crear jugador, recursos y sesión en una transacción.
- Probar reintentos, límite de sesiones y rollback.

**Salida:** P0 de admisión/bootstrap demostrado en PostgreSQL local.

### Fase 4 — Autorización de mutaciones del juego
- Añadir validación transaccional a producción, compra de harina, pedidos, fulfillment, refresh y perfil.
- Auditar todos los callers y triggers transitivos.
- Preservar orden de locks; no añadir locks fuera del orden aprobado.
- Probar revocación concurrente frente a cada mutación.

**Salida:** P0 del ciclo principal demostrado en PostgreSQL local.

### Fase 5 — Revisión independiente y regresión
- Ejecutar los 32 escenarios P0, los escenarios administrativos aplicables y los 12 intercalados.
- Registrar SHA de código/migraciones, versión PostgreSQL, UTC, resultados, invariantes, logs redactados y limpieza.
- Revisar regresiones de compra al sistema, producción, pedidos, entregas y progreso.
- No habilitar marketplace P2P.

**Salida:** expediente de evidencias completo, revisado independientemente. Cualquier NOT RUN/BLOCKED impide GO.

### Fase 6 — Integración y Telegram
Solo después de aceptación local y autorización específica:
- preparar una rama aislada de integración;
- revisar PR y dependencias antes de cualquier merge;
- configurar un entorno de staging aprobado;
- verificar Telegram Mini App real desde móvil;
- ejecutar checklist GO/NO-GO sobre la misma versión candidata.

Esta fase no queda autorizada por completar las fases anteriores.

## 5. Criterios de aceptación no negociables

- `invited + active <= 10` bajo concurrencia.
- `invited` no inicia sesión ni bootstrap.
- Solo administrador autorizado activa.
- `revoked` invalida todas las sesiones y libera plaza en el mismo commit.
- Reinvitar crea nueva generación sin revivir sesiones.
- Bootstrap no deja recursos parciales ni duplicados.
- Cada mutación verifica invitación y jugador dentro de su transacción.
- Reintentos idénticos no duplican efectos; misma clave con distinta huella se rechaza.
- RLS/GRANT/EXECUTE no permiten saltarse RPC autorizadas.
- Sin conexión a servicios reales durante pruebas locales.
- Beta permanece cerrada hasta todas las puertas GO.

## 6. Registro de bloqueos y estado actual

| Elemento | Estado al 27-12-2026 |
|---|---|
| Especificación P0 | Documentada |
| Auditorías estáticas de locks, helpers, grants y callers | Documentadas; requieren reconciliación con SHA candidato |
| Mapa exacto de archivos por SHA candidato | Pendiente |
| Entorno PostgreSQL desechable aislado | BLOCKED |
| Adquisición/provisionamiento de equipo o VPS | No realizado |
| Implementación P0 | No iniciada en el SHA de referencia auditado |
| P0-01..P0-32 | NOT RUN |
| ADM-T01..ADM-T25 | NOT RUN |
| I-01..I-12 | NOT RUN |
| Telegram E2E | No verificado |
| Beta familiar | CERRADA / NO-GO |

## 7. Próximo paso seguro

El siguiente entregable documental debe ser el **mapa exacto de archivos y callers por SHA candidato**, obtenido al comparar la rama fuente y sus migraciones con las auditorías existentes. Solo después, y con entorno aislado aceptado y autorización específica, se podrá iniciar la primera modificación de código.

**Este documento no modifica código, SQL, migraciones, UI, Edge Functions, Auth, Supabase remoto, Telegram, Vercel, preview ni producción. No ejecuta pruebas y no autoriza gastos ni instalaciones.**
