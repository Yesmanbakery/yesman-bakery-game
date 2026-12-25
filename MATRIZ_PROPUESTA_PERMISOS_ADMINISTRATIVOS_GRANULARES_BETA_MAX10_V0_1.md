# Matriz propuesta de permisos administrativos granulares — beta familiar máximo 10

**Fecha:** 25 de diciembre de 2026  
**Proyecto:** Bakery Dulce Linaje M&R  
**Rama documental:** docs/catalogo-recetas-ficticias-v0-1  
**Estado:** propuesta para revisión; no aprobada ni implementada.

## 1. Propósito y límites

Separar las capacidades administrativas para que una identidad Auth válida no obtenga automáticamente acceso total. La autorización debe derivarse de la identidad autenticada y de permisos vigentes consultados en servidor; nunca de campos enviados por el navegador, metadatos editables por el usuario o la identidad Telegram del jugador.

Este documento no crea cuentas, roles, tablas, RPC, políticas RLS, invitaciones ni secretos. No modifica código, SQL, Auth, Supabase remoto, bot, preview o deployment.

## 2. Principios obligatorios

- **Denegar por defecto:** ausencia de permiso, fallo de consulta o contexto inconsistente significa denegación.
- **Mínimo privilegio:** cada principal recibe solo las capacidades necesarias.
- **Separación de funciones:** leer no implica escribir; invitar no implica activar; administrar jugadores no implica administrar principales.
- **Identidad individual:** nunca cuentas administrativas compartidas.
- **Autorización por operación:** validar principal activo, permiso específico, sesión Auth vigente, assurance/frescura MFA y entorno permitido en cada operación sensible.
- **No confiar en el cliente:** el servidor obtiene el actor de la sesión autenticada (auth.uid() si se confirma Supabase Auth); ignora actor_id, rol o permisos declarados por el navegador.
- **Sin privilegios implícitos:** ser segundo principal o tener MFA no concede permisos adicionales.
- **Atomicidad:** mutación, idempotencia y evento de auditoría deben completarse en la misma transacción lógica; ante fallo, rollback.

## 3. Catálogo de capacidades

| Código propuesto | Capacidad | Alcance |
|---|---|---|
| ADM_READ_CAPACITY | Consultar ocupación agregada | Ver plazas ocupadas/disponibles, sin revelar identidades innecesarias |
| ADM_READ_INVITATION_STATUS | Consultar estado de una invitación | Ver estado y generación; acceso a identificador minimizado |
| ADM_CREATE_INVITATION | Crear o reservar invitación | Crear estado invited; nunca activa acceso |
| ADM_ACTIVATE_INVITATION | Activar invitación | Cambiar invited a active tras revisión explícita |
| ADM_REVOKE_INVITATION | Revocar invitación | Revocar acceso y sesiones relacionadas atómicamente |
| ADM_REINVITE | Reinvitar identidad revocada | Nuevo ciclo/generación; no rehabilitar sesiones anteriores |
| ADM_SUSPEND_PRINCIPAL | Suspender principal administrativo | Bloquear nuevas operaciones del principal objetivo |
| ADM_REVOKE_PRINCIPAL_SESSIONS | Invalidar sesiones administrativas | Revocación efectiva comprobada en servidor |
| ADM_RESTORE_PRINCIPAL | Restaurar acceso/permiso de un principal | Requiere doble aprobación independiente y MFA vigente de ambos |
| ADM_CHANGE_PERMISSION | Conceder, retirar o cambiar capacidades | Requiere doble aprobación; nunca autoasignación |
| ADM_READ_AUDIT | Consultar eventos de auditoría | Lectura restringida y redactada |
| ADM_EXPORT_AUDIT | Exportar auditoría | Capacidad separada; requiere justificación y registro de la exportación |

Los códigos son nombres de diseño, no claims, roles ni permisos existentes.

## 4. Matriz de separación propuesta

| Operación | Principal operativo A | Principal operativo B | Condición especial |
|---|---:|---:|---|
| Consultar cupo agregado | Sí, si se concede | Sí, si se concede | No mostrar datos personales completos |
| Consultar estado de invitación | Sí, si se concede | Sí, si se concede | Consultas auditadas cuando revelen identidad |
| Crear invitación invited | Sí, si se concede | Sí, si se concede | No activa ni crea jugador/recursos |
| Activar invitación | Sí, si se concede | Sí, si se concede | Revisión explícita; actor y resultado auditados |
| Revocar invitación | Sí, si se concede | Sí, si se concede | Revocación de sesiones y plaza en transacción |
| Reinvitar | Sí, si se concede | Sí, si se concede | Nueva generación; sesiones antiguas permanecen inválidas |
| Suspender principal comprometido | Sí, si se concede | Sí, si se concede | Un principal independiente puede ejecutar contención urgente |
| Restaurar principal | No por sí mismo | No por sí mismo | Doble aprobación de dos identidades distintas |
| Cambiar permisos | No por sí mismo | No por sí mismo | Doble aprobación; el beneficiario no puede aprobar |
| Leer auditoría | Solo si se concede | Solo si se concede | Acceso mínimo y redactado |
| Exportar auditoría | No por defecto | No por defecto | Permiso independiente, motivo y evento de exportación |

A/B son etiquetas abstractas, no personas seleccionadas. No se asignan capacidades en este documento. La tabla expresa una distribución posible y no una configuración.

## 5. Reglas de doble aprobación

Aplicar doble aprobación, como mínimo, a:
- crear o restaurar un principal administrativo;
- conceder, ampliar o cambiar permisos;
- reincorporar a un principal después de pérdida o compromiso;
- cambiar la política de MFA o recuperación;
- cambiar la política de auditoría/retención o el destino de exportación.

Condiciones:
1. Dos identidades autenticadas distintas y dos principales activos distintos.
2. Ambos con sesión vigente y MFA conforme a la política de frescura.
3. El beneficiario de la modificación no puede ser uno de los aprobadores.
4. No se aceptan dos sesiones, navegadores o dispositivos de la misma identidad como dos aprobaciones.
5. La propuesta debe tener identificador, alcance, expiración y nonce de un solo uso.
6. Las dos aprobaciones deben quedar ligadas a la misma versión exacta de la propuesta.
7. Cualquier cambio de alcance invalida las aprobaciones previas.
8. La ejecución final es atómica y registra ambos actores.
9. Si una aprobación caduca, una identidad se suspende o Auth no puede verificarse, se cancela la operación.

La revocación urgente de un principal comprometido debe poder realizarla un principal independiente con permiso específico, sin esperar doble aprobación. Esa excepción solo permite reducir privilegios, nunca concederlos.

## 6. Operaciones expresamente prohibidas

- Autoasignarse permisos, restaurar el propio principal o aprobar la propia reincorporación.
- Usar service_role, claves secretas o un endpoint oculto como identidad administrativa del navegador.
- Conceder acceso por ser familiar, jugador, titular del bot o usuario de Telegram.
- Cambiar directamente filas de invitaciones/principales desde Dashboard como flujo ordinario.
- Activar invitaciones desde el cliente o durante bootstrap.
- Usar un permiso de lectura para exportar datos.
- Convertir una recuperación de cuenta en recuperación automática de rol.
- Hacer cambios de privilegio si auditoría, sesión, MFA o entorno no pueden verificarse.

## 7. Política propuesta de auditoría

### 7.1 Eventos obligatorios

Registrar como mínimo:
- autenticación administrativa aceptada/denegada y motivo categorizado;
- lectura de información sensible de invitaciones o principales;
- creación, activación, revocación y re-invitación;
- suspensión, revocación de sesiones y reincorporación de principales;
- propuesta, aprobación, rechazo, caducidad y ejecución de cambios de permisos;
- fallos de idempotencia, concurrencia, rollback y controles de entorno;
- lectura/exportación de auditoría y cambios de política.

### 7.2 Campos mínimos

- identificador único del evento y de correlación;
- fecha/hora UTC del servidor;
- actor autenticado y, si aplica, segundo aprobador;
- capacidad/permisos evaluados;
- tipo de operación y objetivo con identificador interno minimizado;
- ciclo/generación de invitación cuando corresponda;
- resultado y código de motivo no sensible;
- entorno lógico y versión de política;
- clave idempotente en forma no reversible o huella, nunca el secreto original.

No registrar JWT, refresh tokens, cookies, TOTP, secretos MFA, códigos de recuperación, initData completo, contraseñas, claves API ni documentos personales. Los logs técnicos no deben duplicar payloads sensibles.

### 7.3 Integridad y acceso

- El registro debe ser append-only para los roles operativos; sin UPDATE/DELETE ordinarios.
- La escritura del evento requerido y la mutación protegida deben pertenecer a la misma transacción.
- Fallo al escribir auditoría equivale a fallo de la operación.
- La consulta y exportación tienen permisos separados.
- Exportar genera a su vez un evento de auditoría.
- Las trazas de aplicación deben usar redacción y correlación, no payloads completos.
- El acceso de emergencia a auditoría debe ser excepcional, justificado y también auditado.

### 7.4 Retención y privacidad

La duración de retención sigue **abierta**. Antes de aprobarla se debe definir finalidad, necesidad operativa, obligaciones legales aplicables, minimización, acceso, eliminación al vencer el plazo y tratamiento de respaldos. No conservar indefinidamente por defecto. No incluir datos personales innecesarios en el log para facilitar una retención larga.

## 8. Escenarios adicionales para aceptación

Agregar al plan futuro, sin marcar como ejecutados:
- intento de activar invitación con permiso solo de creación;
- intento de exportar auditoría con permiso solo de lectura;
- principal A intenta autoaprobar un cambio de su propio rol;
- dos sesiones de una misma identidad intentan satisfacer doble aprobación;
- aprobación sobre versión antigua de una propuesta;
- cambio de alcance entre primera y segunda aprobación;
- segundo aprobador revocado o con MFA fuera de ventana;
- fallo de escritura de auditoría durante cada mutación;
- intento de UPDATE/DELETE de eventos por rol operativo;
- exportación de auditoría sin permiso específico;
- logs con payloads maliciosos que contengan tokens ficticios, verificando redacción;
- fallo al consultar permisos o estado de Auth, verificando denegación.

Todos los casos permanecen **NOT RUN**. No se asignan números definitivos hasta integrarlos cuidadosamente con las matrices P0 y ADM existentes.

## 9. Decisiones abiertas

- Confirmar si se adopta Supabase Auth separado.
- Seleccionar número y distribución de principales.
- Aprobar capacidades exactas de cada principal.
- Definir cuáles operaciones de invitación requieren una o dos aprobaciones.
- Definir el método de doble aprobación y su expiración.
- Definir campos minimizados, retención, acceso y exportación de auditoría.
- Verificar el comportamiento de sesión/MFA y atomicidad en entorno local desechable.

## 10. Recomendación

Usar el catálogo de capacidades como base, mantener la lectura separada de la escritura, reservar doble aprobación para cambios de privilegios y recuperación, y permitir una revocación urgente únicamente como operación reductora de acceso. Mantener la retención y asignación de personas abiertas hasta revisión de privacidad y operación.

## 11. Estado operativo

Solo documentación en la rama aislada. No se modificó código, SQL, RLS, GRANT, Auth, Supabase remoto, BotFather, Telegram, preview o deployment. No se crearon principales, invitaciones ni secretos. No se ejecutaron pruebas. La beta permanece cerrada.


## 12. Acotación del MVP tras revisión cruzada — 25 de diciembre de 2026

La revisión con el contrato operativo de invitaciones confirma que la primera beta debe conservar únicamente cuatro capacidades funcionales: consultar cupo, crear invitación, activar invitación y revocar invitación.

Las capacidades de suspensión/restauración de principales, cambio de permisos y administración/exportación de auditoría pertenecen al plano de seguridad administrativa; no amplían el panel operativo de invitaciones ni se habilitan por defecto. No introducir roles múltiples, delegación ni permisos temporales en la beta inicial.

La propuesta de dos principales no implica que ambos reciban automáticamente todas las capacidades. La asignación concreta sigue pendiente y debe respetar mínimo privilegio. La doble aprobación se reserva para creación/restauración de principales, cambios de privilegios y reincorporación tras compromiso; no se añade como requisito automático a cada operación rutinaria de invitación.


## 13. Política detallada de minimización y ciclo de vida — 25 de diciembre de 2026

Se creó `POLITICA_PROPUESTA_MINIMIZACION_RETENCION_ELIMINACION_AUDITORIA_BETA_MAX10_V0_1.md`.

La auditoría se separa por clases (eventos transaccionales, seguridad, telemetría, feedback, backups y evidencia de incidente). Se limitan campos a identificadores internos seudónimos, acción, resultado, hora servidor, correlación y contexto mínimo. Quedan prohibidos tokens, initData completo, secretos MFA, credenciales, documentos personales y payloads completos.

No se fija un plazo universal: cada clase necesita finalidad, necesidad, inicio de cómputo, máximo justificado, responsable, purga, backups y excepciones. La ventana de beta de 30 días no se convierte automáticamente en plazo de logs. Exportación permanece deshabilitada para el MVP. La purga será separada, privilegiada y auditada; los backups tendrán expiración propia y reaplicación de purgas después de restaurar.

La política y el aviso de privacidad siguen pendientes de aprobación y revisión jurídica; no se habilita recolección real bajo esta propuesta.
