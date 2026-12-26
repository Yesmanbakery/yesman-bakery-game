# REVISION CRUZADA CHECKLIST GO-NO-GO Y EVIDENCIAS BETA TELEGRAM MAX10 V0.1

**Fecha:** 26 de diciembre de 2026  
**Proyecto:** Bakery Dulce Linaje M&R  
**Rama:** `docs/catalogo-recetas-ficticias-v0-1`  
**Alcance:** revisión documental; no es auditoría dinámica ni certificación de seguridad.

## 1. Conclusión

El checklist `CHECKLIST_ACEPTACION_GO_NO_GO_BETA_TELEGRAM_MAX10_V0_1.md` es coherente con las matrices y protocolos existentes. Las siete puertas están respaldadas por documentos de diseño o procedimientos, pero **no están superadas**.

La documentación define buena parte de lo que debe probarse. No demuestra que el código ya aplique los controles ni que las pruebas hayan pasado.

**Decisión actual: NO-GO. Beta cerrada.**

## 2. Correspondencia entre puertas y evidencia existente

| Puerta del checklist | Documentos de respaldo | Estado real |
|---|---|---|
| 0. Entorno aislado | `PROTOCOLO_PREPARACION_VALIDACION_LOCAL_AISLADA_BETA_MAX10_V0_1.md`; `DISENO_PROTOCOLO_PROTO TIPO_PROTOCOLO_LOCAL_IDEMPOTENCIA_INVITACIONES_BETA_MAX10_V0_1.md` (nombre de referencia debe verificarse en el repositorio) | BLOQUEADA: no se ha demostrado PostgreSQL desechable ni bloqueo de red externa. |
| 1. Admisión, cupo y sesiones | `CONTRATO_OPERATIVO_ADMINISTRACION_INVITACIONES_BETA_MAX10_V0_1.md`; `ESPECIFICACION_FISICA_INVITACIONES_Y_ADMIN_BETA_MAX10_V0_2.md`; matriz P0 de 32 casos; auditorías estáticas de rutas, locks, grants y helpers | NO IMPLEMENTADA en el commit de código auditado; P0-01..P0-32 NOT RUN. |
| 2. Administración y MFA | `MATRIZ_DECISIONES_OPERATIVAS_ADMIN_AUTH_MFA_RECUPERACION_V0_1.md`; `COMPARACION_AUTENTICACION_ADMINISTRATIVA_BETA_PRIVADA_MAX10_V0_1.md`; propuesta de recuperación; matriz ADM de 25 casos; matriz granular de permisos | DISEÑO PARCIAL; decisiones operativas aún abiertas; ADM-T01..ADM-T25 NOT RUN; no hay principales/factores configurados. |
| 3. Idempotencia y concurrencia | revisión de coherencia; matriz de transiciones; contrato de errores/reintentos; addendum semántica PostgreSQL; diseño del prototipo; protocolo I-01..I-12 | ESPECIFICADO DOCUMENTALMENTE; no implementado ni ejecutado; quedan hipótesis de arquitectura por validar. |
| 4. Auditoría, privacidad y operación | matriz de campos/eventos; política propuesta de minimización/retención; matriz de permisos; revisión cruzada permisos/recuperación/auditoría | DISEÑO DOCUMENTAL; retención y operación aún requieren cierre; no hay evidencia dinámica de redacción de logs ni atomicidad. |
| 5. Integración y regresión | auditoría de estado P0; inventario maestro; estado conocido de CI/preview | PARCIAL: Vercel success observado en SHA de referencia no prueba admisión ni Telegram. La ejecución Supabase database tests observada para ese SHA fue CANCELLED, no PASS. |
| 6. Telegram y prueba móvil | checklist GO/NO-GO; protocolo de primera prueba controlada Telegram; protocolo de acceso privado y feedback | NO VERIFICADA: no hay recorrido end-to-end móvil acreditado; BotFather, dominio y URL Mini App no constan configurados y probados. |
| 7. Beta familiar | checklist GO/NO-GO; protocolo de primera prueba controlada; protocolo de acceso privado y feedback | NO INICIADA: máximo 10; mínimo recomendado 30 días desde primer recorrido funcional real, solo después del GO. |

## 3. Precisiones y correcciones de alcance

### 3.1 La matriz P0 es el gate técnico principal de admisión

Los 32 casos cubren cupo, duplicados, generaciones, bootstrap, revocación frente a operaciones del juego, auditoría/rollback, principal administrativo, MFA, idempotencia, grants, helpers privilegiados, ledger, logout, límite de sesiones, locks, refresh GET y triggers.

No se debe reducir esta matriz a una prueba de login. P0-12..P0-15 y P0-31..P0-32 protegen el ciclo principal después de admitir al jugador.

### 3.2 ADM incluye escenarios que exceden las cuatro operaciones ordinarias

El MVP administrativo ordinario permanece acotado a consultar cupo, crear invitación, activar y revocar invitación. ADM-T19..T21 documentan recuperación de principales/factores como controles de contingencia; no habilitan un panel de administración más amplio ni justifican implementar funciones avanzadas antes de tiempo.

Antes del GO debe existir un procedimiento de recuperación seguro y probado o una decisión explícita y revisada de cómo se suspenderá toda mutación administrativa mientras no haya recuperación segura. No se debe resolver mediante cuenta compartida, secreto maestro o bypass MFA.

### 3.3 Idempotencia y concurrencia no son un apéndice opcional

Los escenarios I-01..I-12 complementan P0 y ADM. En particular deben resolverse misma clave con objetivos distintos, reintento histórico tras cambios posteriores, revocación contra mutación, auditoría/invalidez fallida, deadlock y respuesta perdida después de commit. El diseño B de claim separado sigue siendo hipótesis, no arquitectura aprobada.

### 3.4 Preview no equivale a Telegram privado

Un preview web accesible y un check de Vercel exitoso no demuestran validación de initData en el flujo real, allowlist, bloqueo de usuarios no invitados, revocación de sesiones ni límite de diez.

## 4. Brechas de evidencia que deben cerrarse antes de GO

1. **Entorno:** demostrar de forma reproducible aislamiento de red, base desechable, fixtures sintéticos y destrucción. Actualmente bloqueado.
2. **Implementación P0:** la auditoría estática del commit de referencia confirmó que la admisión privada aún no está implementada.
3. **Decisiones Auth/MFA:** cerrar proveedor, principal(es), factor, frescura, vinculación, recuperación, entorno, permisos y auditoría sin crear cuentas hasta tener un plan aprobado.
4. **Pruebas:** ejecutar las 32 P0, 25 ADM y 12 intercalados con evidencia por ID. Los IDs solapados no son pruebas independientes adicionales; mantener las matrices separadas y no inferir PASS entre ellas.
5. **Regresión:** build, pruebas de base de datos y flujos del ciclo principal sobre el mismo SHA candidato. No aceptar una ejecución cancelada como PASS.
6. **Telegram:** acreditar configuración HTTPS/BotFather y recorrido real desde Telegram móvil, incluyendo no invitado, invited, active, revoked y sesión abierta durante revocación.
7. **Operación beta:** preparar canal de feedback, política de pausa, revocación y seguimiento; no invitar a familiares antes de la decisión GO.

## 5. Paquete mínimo de evidencia por puerta

Cada resultado PASS debe incluir:
- identificador exacto del criterio o escenario;
- SHA de código y SHA/versión de migraciones probadas;
- entorno y versión de PostgreSQL/runtime;
- fecha y hora UTC;
- resultado observado y esperado;
- invariantes antes/después (cupo, sesiones, wallet, inventario, pedido, ledger, XP cuando aplique);
- logs redactados y sin secretos;
- referencia a evidencia reproducible;
- revisión independiente y defectos asociados.

Para Telegram móvil, añadir versión de la app/dispositivo, sistema operativo, bot/entorno de prueba sin exponer identificadores personales, pasos reproducibles y resultado. No guardar initData completo, JWT, cookies, códigos MFA ni datos privados de participantes.

## 6. Secuencia de trabajo resultante

1. Mantener beta cerrada y no tocar servicios remotos.
2. Resolver el bloqueo de entorno seguro mediante un entorno desechable cuya red aislada pueda demostrarse; no instalar ni improvisar en el runtime actual.
3. Una vez satisfechas las condiciones del laboratorio, revisar y aprobar el diseño de prototipo antes de ejecutar SQL o pruebas.
4. Implementar P0 únicamente después de revisión y autorización específica; no mezclarlo con marketplace P2P.
5. Ejecutar P0, ADM e intercalados, corregir defectos y repetir regresión.
6. Configurar Telegram en entorno de prueba y completar recorrido móvil real.
7. Convocar beta privada de hasta diez familiares solo tras decisión GO documentada.

## 7. Registro de estado

- Checklist GO/NO-GO: creado y verificado en rama documental.
- Esta revisión cruzada: documento de trazabilidad; no cambia estados técnicos.
- P0-01..P0-32: NOT RUN.
- ADM-T01..ADM-T25: NOT RUN.
- I-01..I-12: no ejecutados.
- Entorno aislado: BLOQUEADO.
- Implementación allowlist/bootstrap/revocación: pendiente.
- Telegram e2e: no verificado.
- Beta familiar: CERRADA.
- Marketplace P2P: aplazado fuera de la beta.
- Sin cambios en código, SQL, UI, Edge Functions, Supabase remoto, Auth, BotFather, PAN, wallets, preview o producción.

**Regla final:** no convertir documentación completa en una afirmación de preparación. GO exige implementación, pruebas aprobadas y evidencia reproducible en la misma versión candidata.
