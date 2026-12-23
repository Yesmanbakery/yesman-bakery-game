# Addendum — brechas de diseño de allowlist antes de implementar — V0.1

**Fecha:** 23 de diciembre de 2026  
**Rama de documentación:** `docs/catalogo-recetas-ficticias-v0-1`  
**Base de código revisada:** `fix/telegram-resource-feedback-visual-v2`, commit `42a03ef8e2af8bf67fdafe22ec04995008ff2abc`.  
**Tipo:** revisión documental de la propuesta; no es implementación ni prueba.

## 1. Resultado

La propuesta de allowlist define correctamente los principios principales: identidad Telegram validada antes de confiar en ella, autorización en servidor antes de crear recursos, denegación por defecto, comprobación durante la vida de la sesión y revocación de sesiones existentes.

Antes de implementarla conviene cerrar cinco detalles para evitar una solución ambigua o vulnerable a carreras.

## 2. Brechas que deben resolverse en el diseño

### A. Estados de invitación ambiguos

La propuesta enumera `invited`, `active` y `revoked`, pero no define formalmente sus transiciones. En el flujo de inicio dice rechazar si la invitación no existe o está revocada, mientras que después indica que solo una invitación activa permite continuar.

**Decisión recomendada para aprobación:**
- `invited`: invitación creada, pero todavía no habilitada para entrar.
- `active`: autorización vigente; permite iniciar y mantener sesiones.
- `revoked`: autorización retirada; impide nuevas sesiones y debe invalidar las existentes.

Si se desea que la invitación permita entrar desde el primer momento, el proceso administrativo debe crearla directamente en `active`, o existir una transición explícita de aceptación. No debe quedar esa interpretación implícita en el handler.

### B. Carrera entre inicio de sesión y revocación

Comprobar una invitación y crear una sesión son pasos separados si no se protegen dentro de una operación transaccional. Una revocación simultánea podría ocurrir entre la lectura de autorización y la inserción de la sesión.

**Decisión recomendada:** diseñar una operación transaccional para crear sesión que vuelva a comprobar la invitación activa al momento de emitirla y coordine el bloqueo/orden de lectura con la operación de revocación. La revocación debe cambiar el estado y revocar todas las sesiones del jugador en una única transacción. El resolver debe volver a comprobar el estado de invitación en cada solicitud protegida. Definir y probar el resultado esperado cuando una solicitud ya estaba en curso al comenzar la revocación.

### C. Ciclo de vida administrativo incompleto

La propuesta indica que las invitaciones serán administradas en servidor, pero no especifica la operación concreta para crear, activar y revocar una invitación ni cómo se protege.

**Decisión recomendada:** documentar una superficie administrativa mínima, no pública, autenticada y limitada a `service_role` o a un mecanismo administrativo equivalente ya existente y verificado. No añadir panel público, auto-registro, endpoint invocable por el cliente ni IDs de participantes en el bundle. No decidir todavía quién tendrá acceso administrativo ni cómo se gestionarán credenciales.

### D. Integridad y privacidad de los datos

Antes de la migración deben quedar especificados:
- unicidad de `telegram_user_id` y formato textual para evitar pérdida de precisión;
- estados permitidos mediante restricción de base de datos;
- timestamps de creación, activación y revocación;
- política de acceso: sin lectura/escritura para `anon` y `authenticated`, acceso mínimo para operaciones de servidor;
- mensajes de rechazo genéricos que no permitan enumerar si una cuenta está invitada;
- no registrar el identificador Telegram ni tokens en logs ordinarios.

Si se usa una función SQL privilegiada, revisar permisos de ejecución y `search_path` seguro conforme al patrón de seguridad ya usado por el repositorio.

### E. Fallos y consistencia del resolver

El resolver de sesión debe denegar por defecto si no puede consultar la invitación, si hay un estado desconocido o si el registro no existe. No debe aceptar una sesión por fallback ante timeout, error RPC o dato incompleto.

Debe comprobarse que todas las rutas protegidas siguen usando el resolver compartido y que no existe una ruta alternativa que acepte directamente un `player_id` o un token sin validación.

## 3. Matriz mínima de aceptación propuesta

| Caso | Resultado exigido |
|---|---|
| Invitación `active` + cuenta nueva | Sesión válida; recursos inicializados una sola vez. |
| Invitación `invited` | Rechazo, salvo que se apruebe expresamente otra semántica. |
| Sin invitación | Rechazo antes de insertar jugador o recursos. |
| Invitación `revoked` | Rechazo antes de crear sesión. |
| Jugador `blocked` + invitación `active` | Rechazo. |
| Error/timeout al consultar invitación | Rechazo; sin fallback permisivo. |
| Revocación con varias sesiones activas | Todas quedan inutilizables en todas las rutas protegidas. |
| Inicio y revocación concurrentes | No queda una sesión válida creada después de completarse la revocación. |
| Dos inicios concurrentes | Sin duplicar wallet, inventario, pedidos ni datos de invitación. |
| Token expirado, revocado o manipulado | Rechazo. |
| InitData inválido, duplicado o caducado | Rechazo sin modificar datos. |
| Usuario no autorizado intenta enumerar estados | Respuesta genérica, sin revelar si existe invitación. |
| Ruta protegida sin resolver sesión | La revisión detecta y bloquea el caso antes de beta. |

La matriz es una propuesta de aceptación; no se han ejecutado estas pruebas.

## 4. Orden seguro de trabajo cuando exista autorización

1. Confirmar el contrato de estados y la semántica de activación.
2. Revisar las funciones SQL existentes de inicialización y sesión para determinar dónde puede garantizarse atomicidad.
3. Diseñar migración aditiva con restricciones y permisos mínimos.
4. Implementar en una rama aislada nueva, sin modificar la rama preview estable.
5. Añadir pruebas unitarias y de integración con datos sintéticos.
6. Ejecutar únicamente en entorno local desechable confirmado.
7. Revisar resultados y diferencias antes de considerar cualquier preview aislado.

Ninguno de estos pasos autoriza conexión a Supabase remoto, migraciones remotas, configuración de Telegram/BotFather, publicación, merge o despliegue.

## 5. Estado

**Solo revisión documental.** No se modificó código, SQL, migraciones, UI, base de datos, configuración del bot, token, partida ni preview. No se ejecutaron pruebas ni se consultó Supabase remoto.

**Bloqueo vigente:** no invitar familiares hasta implementar y probar la autorización privada y la revocación en un entorno aislado.
