# Revisión de coherencia de contratos — beta privada Telegram máximo 10 — V0.1

**Fecha:** 23 de diciembre de 2026  
**Rama documental:** `docs/catalogo-recetas-ficticias-v0-1`  
**Rama de código auditada:** `fix/telegram-resource-feedback-visual-v2`  
**Commit de referencia:** `42a03ef8e2af8bf67fdafe22ec04995008ff2abc`  
**Estado:** revisión documental; no implementación, pruebas ni validación de entorno.

## 1. Conclusión

Los contratos comparten las invariantes principales —máximo diez plazas, autorización en servidor, denegación por defecto, bootstrap transaccional y revocación de todas las sesiones—, pero todavía no forman una especificación única implementable.

Se identificó una contradicción P0 sobre el significado de `invited` y el momento de activación. También hay decisiones incompletas sobre re-invitación, bloqueo de cupo durante bootstrap y autenticación administrativa.

**Recomendación:** adoptar una sola máquina de estados y actualizar los documentos dependientes antes de autorizar código o migraciones. La beta permanece cerrada.

## 2. Contradicción bloqueante: `invited` frente a bootstrap

Los documentos no dicen lo mismo:

- `ESPECIFICACION_ATOMICA_CUPO_10_INVITACIONES_BETA_V0_1.md`: `invited` reserva plaza, pero no permite iniciar sesión; solo `active` permite acceso.
- `PROPUESTA_CONTRATO_RPC_BOOTSTRAP_AUTORIZACION_REVOCACION_BETA_MAX10_V0_1.md`: el primer bootstrap puede usar una invitación `invited`, cambiarla a `active` y crear jugador, recursos y sesión en la misma transacción.
- `PROPUESTA_TECNICA_ALLOWLIST_BETA_FAMILIAR_V0_1.md`: la secuencia descrita comprueba una invitación y continúa al bootstrap, pero no fija de forma inequívoca si el estado requerido es `invited` o `active`.

Estas reglas son incompatibles si no se define una transición y un actor autorizados.

### Resolución recomendada

Adoptar activación administrativa explícita:

| Estado | Reserva plaza | Puede iniciar sesión | Puede jugar |
|---|---:|---:|---:|
| `invited` | Sí | No | No |
| `active` | Sí | Sí | Sí |
| `revoked` | No, tras commit completo | No | No |

- Crear invitación: reserva una plaza en estado `invited`.
- Activar: acción administrativa explícita después de verificar por un canal privado que la invitación corresponde a la persona prevista.
- Bootstrap: acepta únicamente `active`; nunca cambia estados administrativos.
- Revocar: cambia a `revoked` e invalida todas las sesiones en una sola transacción.
- Reactivar: nunca por login ni reintento; requiere una nueva acción administrativa explícita.

**Motivo:** separa la decisión de admitir a una persona de su primer acceso técnico. Evita que conocer o probar el enlace convierta una reserva pendiente en una cuenta activa.

## 3. Cupo global y bootstrap

La especificación de cupo y el contrato de bootstrap asignan bloqueo global a operaciones algo distintas.

### Regla recomendada

El bloqueo global de cupo debe ser obligatorio para las transiciones que cambian el número de plazas reservadas: crear invitación, re-invitar y completar revocación/liberación. La activación `invited → active` no cambia el total y puede tomar el mismo bloqueo por simplicidad inicial, si se mantiene un orden uniforme.

El bootstrap de una invitación ya `active` no crea ni libera una plaza. Por tanto, no necesita bloquear el contador global: debe bloquear la invitación y el jugador en el orden canónico, validar ambos y crear recursos/sesión atómicamente. Debe coordinarse con revocación mediante esos mismos bloqueos.

Si se decide mantener el bloqueo global también en bootstrap, debe justificarse y documentarse como decisión de serialización, no como requisito del conteo. No debe introducirse una inversión con advisory locks o locks existentes.

## 4. Re-invitación y unicidad

Los documentos establecen una sola invitación por identidad Telegram y también permiten una nueva invitación explícita después de revocar, pero no precisan el modelo de historial.

### Regla recomendada

- Mantener una sola plaza vigente por identidad Telegram.
- Una identidad con estado `revoked` puede recibir una nueva invitación solo mediante acción administrativa explícita y si hay cupo.
- Registrar cada transición administrativa en un historial append-only mínimo (actor, acción, fecha, resultado y motivo categorizado), sin tokens, initData ni secretos.
- No crear una segunda plaza activa para la misma identidad.
- Definir una clave idempotente para operaciones administrativas, especialmente crear/re-invitar y revocar.

La forma física (actualizar una fila vigente más historial de eventos, o un modelo versionado) queda pendiente de revisar con constraints e índices reales.

## 5. Autorización de bootstrap y sesiones

Con la resolución recomendada:

1. Validar criptográficamente `initData` en servidor.
2. Aplicar rate limit.
3. Ejecutar una única operación transaccional que localice y bloquee la invitación `active`, bloquee/recupere el jugador asociado, confirme que ambos estados y la asociación son válidos, inicialice recursos idempotentemente y cree la sesión.
4. Confirmar todo junto.
5. Entregar el token al cliente solo después del commit.

Una identidad sin invitación, `invited`, `revoked`, bloqueada o con error/estado desconocido no debe crear jugador, wallet, inventario, pedidos, ledger ni sesión.

El resolver HTTP es defensa temprana. Cada RPC que muta datos debe validar autorización bajo el bloqueo transaccional que mantiene hasta el commit de la mutación.

## 6. Revocación y cupo

La revocación solo libera plaza cuando la misma transacción:
- adquiere los bloqueos en el orden aprobado;
- bloquea invitación y jugador;
- invalida todas las sesiones del jugador;
- cambia la invitación a `revoked`;
- registra el evento administrativo;
- confirma todo junto.

Si cualquier paso falla, rollback completo y la plaza sigue ocupada. Un reintento debe ser idempotente. El logout normal de una sesión no sustituye la revocación administrativa de todas las sesiones.

## 7. Administración: decisión aún pendiente

Los documentos coinciden en que CORS y una sesión normal de jugador no autentican administradores, y que la administración no debe estar expuesta en la Mini App.

Antes de implementar hay que elegir y documentar:
- quién administra las diez plazas;
- cómo se autentica esa persona de forma independiente y fuerte;
- cómo se protegen las operaciones contra CSRF/replay cuando aplique;
- cómo se conserva una auditoría mínima;
- cómo se pausa la beta y se revoca a una persona o a todos.

No se recomienda escoger ahora una herramienta o identidad administrativa sin una decisión explícita. No guardar credenciales en el repositorio ni en el cliente.

## 8. Orden de bloqueos: condición de diseño, no receta automática

Los documentos proponen bloqueo global de cupo → invitación → jugador → sesiones → recursos; para P2P proponen ambas invitaciones y jugadores en orden estable antes de publicación y billeteras.

Este orden es una hipótesis de diseño, no se debe copiar a ciegas. Debe reconciliarse con:
- advisory lock y row lock de `create_player_session`;
- las RPC existentes que bloquean jugador, pedido, inventario o wallet;
- triggers y helpers indirectos;
- marketplace con dos participantes;
- inicializadores de wallet e inventario.

Antes de implementar se necesita un grafo real de bloqueos por función, orden determinista para dos jugadores y pruebas con conexiones independientes. Si no puede garantizarse el mismo punto de serialización, esa mutación debe permanecer deshabilitada para la beta.

## 9. Matriz de aceptación que debe quedar unificada

1. `invited` no inicia sesión ni crea jugador/recursos.
2. `active` inicia sesión con bootstrap atómico e idempotente.
3. Identidad inexistente, revocada, bloqueada o estado desconocido deniega sin efectos laterales.
4. Diez invitaciones reservadas se aceptan; la undécima se rechaza incluso con solicitudes concurrentes.
5. Dos altas simultáneas para la última plaza producen exactamente una reserva.
6. Revocar invalida todas las sesiones y libera plaza solo tras commit completo.
7. Bootstrap, mutación de juego y compra P2P concurrentes con revocación respetan el orden de serialización.
8. Fallo al consultar autorización, crear recursos o invalidar sesiones revierte y deniega.
9. Reintentos y respuestas perdidas no duplican plazas, recursos, sesiones lógicas ni movimientos económicos.
10. Sesión normal de jugador no puede invocar administración.
11. Re-invitación de una identidad revocada es explícita, idempotente y sujeta al cupo.
12. Pruebas verifican filas y balances antes/después, no solo respuestas HTTP.

## 10. Cambios documentales siguientes

Antes de implementar:
1. Actualizar la especificación de cupo para reflejar activación administrativa explícita.
2. Actualizar el contrato RPC de bootstrap para aceptar solo `active` y retirar la transición automática desde `invited`.
3. Alinear la propuesta de allowlist con la misma secuencia.
4. Consolidar el orden real de bloqueos por función, incluyendo advisory locks y marketplace.
5. Registrar la decisión sobre autenticación administrativa como bloqueo pendiente, no inventarla.
6. Actualizar la matriz consolidada de correcciones y el estado maestro.

## 11. Límites

Esta revisión solo lee y escribe documentación en la rama `docs/catalogo-recetas-ficticias-v0-1`. No modifica código, UI, SQL, migraciones, pruebas, rama preview, configuración de Telegram, Supabase remoto, PAN, wallets ni despliegues. No se ejecutaron pruebas.

**Estado final:** contratos parcialmente coherentes; contradicción P0 identificada y resolución recomendada. No implementar ni invitar familiares hasta armonizar documentos y completar pruebas en un entorno local desechable.
