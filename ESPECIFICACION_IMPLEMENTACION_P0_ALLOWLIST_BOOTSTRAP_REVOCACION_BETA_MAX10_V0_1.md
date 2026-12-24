# Especificación de implementación P0 — allowlist, bootstrap y revocación beta máximo 10

**Proyecto:** Bakery Dulce Linaje M&R  
**Fecha:** 24 de diciembre de 2026  
**Repositorio:** `Yesmanbakery/yesman-bakery-game`  
**Rama documental:** `docs/catalogo-recetas-ficticias-v0-1`  
**Base de auditoría:** `fix/telegram-resource-feedback-visual-v2`, commit `42a03ef8e2af8bf67fdafe22ec04995008ff2abc`  
**Estado:** especificación de diseño para revisión. No es autorización ni implementación. No se modificó código, SQL, migraciones o configuración.

## 1. Objetivo y límites

Convertir los contratos y auditorías previos en una secuencia implementable y verificable para la beta familiar cerrada de máximo diez participantes.

Incluye exclusivamente:
- reserva de cupo e invitaciones `invited`, `active`, `revoked`;
- identidad administrativa separada de Telegram;
- bootstrap transaccional de jugador, recursos iniciales y sesión;
- autorización transaccional de cada mutación del ciclo principal;
- revocación total de sesiones;
- permisos, idempotencia, auditoría, errores y pruebas P0.

Fuera de alcance: marketplace P2P, PAN/TON, wallets externas, despliegue, BotFather, producción y beta abierta. Marketplace P2P permanece aplazado; compra de harina al sistema, producción, pedidos, entregas y progreso sí forman parte del ciclo principal.

Esta especificación se subordina a:
- `CONTRATO_CONSOLIDADO_ADMISION_AUTORIZACION_LOCKS_REVOCACION_BETA_MAX10_V0_2.md`;
- `ESPECIFICACION_FISICA_INVITACIONES_Y_ADMIN_BETA_MAX10_V0_2.md`;
- `CONTRATO_OPERATIVO_ADMINISTRACION_INVITACIONES_BETA_MAX10_V0_1.md`;
- `AUDITORIA_ESTATICA_LOCKS_CICLO_PRINCIPAL_SIN_MARKETPLACE_BETA_MAX10_V0_1.md`;
- `AUDITORIA_ESTATICA_HELPERS_PRIVILEGIADOS_Y_GRANTS_BETA_MAX10_V0_1.md`;
- `ADDENDUM_INVENTARIO_CALLERS_HELPERS_PRIVILEGIADOS_BETA_MAX10_V0_1.md`;
- `MATRIZ_PRUEBAS_P0_ADMISION_BOOTSTRAP_REVOCACION_BETA_MAX10_V0_1.md`.

Si se detecta contradicción, prevalecen los invariantes del contrato consolidado y la especificación física V0.2. Una discrepancia nueva debe documentarse y resolverse antes de implementar; no se debe escoger silenciosamente una interpretación.

## 2. Invariantes de aceptación

1. `invited + active <= 10`, contando reservas en servidor bajo serialización transaccional.
2. Una identidad Telegram verificada tiene una sola fila vigente de invitación.
3. `invited` reserva plaza, pero no permite bootstrap, sesión ni juego.
4. Solo administración autorizada puede cambiar `invited → active`.
5. `active` es el único estado que permite bootstrap y operaciones del juego.
6. `revoked` deniega acceso. La plaza solo se libera cuando la invalidación de todas las sesiones y el evento de auditoría confirman en el mismo commit.
7. Re-invitar requiere acción explícita, cupo y una generación nueva en la misma fila; no revive sesiones anteriores.
8. Telegram ID procede únicamente de initData validado criptográficamente en servidor; nunca de un parámetro cliente autoritativo.
9. Bootstrap crea o recupera jugador, wallet, inventario, pedidos y sesión en una sola transacción.
10. Cada operación con efectos laterales vuelve a bloquear y validar invitación y jugador dentro de su transacción.
11. Los errores de identidad, autorización, MFA, capacidad, idempotencia, locks, escritura o auditoría fallan cerrados y revierten todos los efectos de la operación.
12. No se exponen claves privilegiadas, initData, tokens, JWT completos ni códigos/secretos MFA.
13. Logout voluntario revoca solo el token presentado; revocación administrativa invalida todas las sesiones del jugador.
14. Los datos económicos históricos del jugador no se borran al revocar o re-invitar.

## 3. Modelo de datos objetivo

Se mantiene el modelo físico propuesto en V0.2, sujeto a prototipo y revisión local antes de una migración:

| Tabla | Responsabilidad | Restricción crítica |
|---|---|---|
| `beta_capacity` | Fila singleton que serializa altas, re-invitaciones y liberación de plazas | Una sola fila con `id = 1`, `max_slots = 10` |
| `beta_invitations` | Estado actual y generación de cada identidad Telegram | `telegram_user_id UNIQUE`; estados permitidos; vínculo único a jugador |
| `beta_admin_principals` | Principales administrativos separados de jugadores | `auth_user_id` único; estado y rol consultados en servidor |
| `beta_invitation_events` | Historial append-only e idempotencia administrativa | clave única por actor/operación/clave; huella de solicitud |

### 3.1 Reglas de persistencia

- No mantener un contador de plazas mutable si se puede derivar el total de filas `invited + active` bajo lock de la fila singleton.
- La ausencia de `beta_capacity(id=1)` es error cerrado; ninguna ruta de jugador puede crearla automáticamente.
- La fila de invitación se conserva a través de generaciones. Re-invitar exige estado anterior `revoked`, incrementa `generation`, reinicia únicamente los campos operativos del ciclo actual y conserva el vínculo histórico coherente con el mismo jugador.
- El historial de eventos nunca se actualiza ni elimina mediante roles de aplicación.
- La idempotencia se vincula a actor, tipo de operación, clave y huella. Misma clave/huella devuelve resultado ya confirmado; misma clave con otra huella se rechaza; rollback no deja resultado consumido.
- Los nombres exactos de constraints, índices, tipos y políticas deben cerrarse contra las migraciones existentes en un prototipo PostgreSQL local. Este documento no autoriza crear ni aplicar migraciones.

## 4. Fronteras de confianza y permisos

### 4.1 Jugador / Telegram

1. Edge Function valida firma, antigüedad y reglas vigentes de initData.
2. Extrae Telegram ID únicamente del resultado validado.
3. No hace upsert ni crea recursos antes de la autorización transaccional.
4. Llama la única RPC de bootstrap con identidad ya verificada y datos mínimos normalizados.
5. Token de sesión opaco solo se entrega al cliente después del commit; en DB se conserva únicamente su hash.

La validación temprana en Edge no sustituye la comprobación de invitación dentro de la transacción.

### 4.2 Administrador

- Identidad administrativa separada de Telegram y del jugador.
- Opción preferida para revisión: Supabase Auth separado con MFA; no se ha elegido operador, cuenta, proveedor, dominio ni recuperación.
- RPC administrativa deriva actor de `auth.uid()` y consulta `beta_admin_principals` en cada operación. No acepta `actor_id` cliente como autoridad.
- Principal debe estar activo, tener permiso específico y satisfacer el nivel/frescura MFA aprobados.
- No asumir nombre ni disponibilidad de claims AAL/MFA. Verificar la versión real de Supabase Auth y los claims en un entorno local de prueba antes de codificar. Si no puede demostrarse el nivel requerido, denegar.
- Recomendación de revisión: bloquear la fila del principal durante la transacción administrativa para que una revocación de principal y una operación administrativa queden serializadas. Confirmar el modo de lock y la compatibilidad con el flujo real antes de implementar.
- No conceder `service_role` al navegador ni usarlo como sustituto de la identidad del administrador.

### 4.3 RLS, GRANT y funciones privilegiadas

- RLS habilitado en las cuatro tablas administrativas.
- Sin DML directo desde `anon`, `authenticated` o clientes.
- Las RPC administrativas son la única superficie operativa y verifican identidad, principal, permiso, MFA, idempotencia y auditoría.
- Helpers internos no reciben EXECUTE desde roles de cliente.
- Toda función `SECURITY DEFINER` requiere owner controlado, `search_path = ''`, referencias cualificadas, validación de parámetros y EXECUTE mínimo explícito; revocar PUBLIC por defecto.
- La matriz final de EXECUTE/owners debe comprobarse en PostgreSQL local reconstruido, no inferirse solo de los GRANT declarados en migraciones.
- No modificar permisos desplegados ni consultar Supabase remoto en esta fase.

## 5. Contratos transaccionales

### 5.1 Crear invitación / re-invitar

Precondiciones: administrador activo, permiso `beta.invitation.create`, MFA/frescura verificables, objetivo normalizado y clave idempotente.

Orden:
1. validar contexto Auth y principal administrativo;
2. bloquear `beta_capacity(id=1)`;
3. bloquear la fila de invitación objetivo si existe;
4. comprobar unicidad, estado y coherencia de vínculo con jugador;
5. contar `invited + active`; rechazar si el total ya es diez;
6. crear fila `invited` generación 1 o re-invitar desde `revoked` incrementando generación;
7. insertar evento y huella idempotente;
8. commit.

No enviar invitación pública que conceda acceso por sí sola. No crear jugador, wallet, inventario, pedidos ni sesión.

### 5.2 Activar invitación

1. validar principal, permiso `beta.invitation.activate`, MFA/frescura e idempotencia;
2. bloquear invitación;
3. exigir estado `invited`;
4. cambiar a `active`, incrementar versión y fijar timestamp del ciclo;
5. insertar evento append-only;
6. commit.

No cambia el contador de plazas y no crea recursos ni sesión.

### 5.3 Bootstrap atómico

1. Edge valida initData y obtiene Telegram ID verificado.
2. La RPC bloquea la fila de invitación correspondiente.
3. Exige `active`; ausencia, `invited`, `revoked` o asociación incoherente abortan antes de cualquier upsert.
4. Adquiere advisory lock de sesiones del jugador cuando corresponda.
5. Bloquea o crea jugador de forma coherente y comprueba que Telegram ID, invitación y player_id se corresponden.
6. Ejecuta inicializadores de wallet, inventario y pedidos como helpers internos no invocables por separado desde Edge.
7. Crea sesión respetando el límite existente de cinco sesiones activas.
8. Commit único; solo entonces devuelve token de sesión en claro al cliente.

Bootstrap repetido debe ser idempotente: un jugador lógico, sin grants ni recursos iniciales duplicados, y sesiones dentro del cap. No toma lock global de capacidad porque no crea ni libera reserva.

Fallo en cualquier paso implica rollback total: jugador nuevo, wallet, inventario, pedidos, ledger, eventos y sesión quedan como antes de la operación.

### 5.4 Autorización de cada mutación

Cada operación con efectos laterales debe empezar, dentro de la misma transacción, por:
1. bloquear invitación;
2. verificar estado `active` y vínculo exacto con Telegram/player;
3. bloquear jugador;
4. verificar `players.status = 'active'`;
5. ejecutar el flujo de negocio y sus helpers/triggers sin liberar locks hasta commit.

Aplicar a compra de harina al sistema, producción, refresh de producción/pedidos, fulfillment, actualización de perfil y creación/renovación de sesiones. Nuevas rutas que muten wallet, ledger, inventario, pedidos, producción, perfil o progreso heredan el requisito.

Un resolver HTTP compartido es defensa temprana, no autorización suficiente. El GET de estado no es necesariamente lectura pura: si dispara refresh, las RPC mutadoras invocadas deben revalidar dentro de su transacción.

### 5.5 Perfil

Eliminar conceptualmente la ruta de UPDATE REST directo como frontera de escritura. El cambio de perfil debe pasar por una RPC transaccional que bloquee invitación y jugador, valide sesión/estado y aplique solo campos permitidos. No aceptar player_id arbitrario como autoridad.

### 5.6 Refresh y producción

- `get-bakery-state` llama refresh con efectos laterales; refresh debe validar invitación antes de bloquear jugador y mutar.
- `enqueue_production` invoca refresh antes de su lock explícito actual. La autorización debe estar dentro de refresh o en una frontera transaccional que se ejecute antes de cualquier efecto.
- `refresh_customer_orders` también es mutador y exige la misma puerta.
- Mantener efectos de producción, inputs, ledger, fulfillment, XP y progreso dentro de la transacción que los origina.

### 5.7 Revocación administrativa total

1. validar principal activo, permiso `beta.invitation.revoke`, MFA/frescura e idempotencia;
2. bloquear fila singleton de capacidad;
3. bloquear invitación;
4. si hay jugador, adquirir advisory lock de sesiones;
5. bloquear jugador;
6. bloquear y revocar todas las sesiones activas en orden estable;
7. cambiar invitación a `revoked` e incrementar versión;
8. insertar evento append-only;
9. commit.

La plaza se libera únicamente en el mismo commit que invalida todas las sesiones y registra auditoría. Si falla cualquier invalidación o auditoría, rollback completo. Toda solicitud posterior con token antiguo debe denegarse.

### 5.8 Logout voluntario

Logout revoca solo el token presentado. No cambia estado de invitación, no libera plaza y no sustituye revocación administrativa. Debe ser seguro ante carreras con revocación total y no reactivar sesiones.

## 6. Orden de locks y grafo transitivo

### 6.1 Orden de admisión

Para operaciones que cambian reserva: capacidad → invitación. Para revocación, continuar: advisory de sesión → jugador → sesiones. Para bootstrap, sin lock global: invitación → advisory de sesión → jugador.

### 6.2 Orden del ciclo de juego

Después de bloquear invitación y jugador, cada RPC mantiene su secuencia específica de recursos. No existe un orden universal inventariado → wallet:

| Operación auditada | Secuencia observada después del lock de jugador |
|---|---|
| `purchase_flour` | wallet → inventario → ledger |
| `enqueue_production` | trabajo de producción → inventario → wallet/ledger |
| `fulfill_customer_order` | pedido → trabajo → inventario → ledger/wallet y efectos XP |

La fila de jugador es el serializador común solo si todos los callers y helpers la bloquean primero. No se debe cambiar el orden interno de estas operaciones por intuición ni añadir un lock de invitación después de un lock de jugador.

Reglas adicionales:
- no adquirir un lock de nivel anterior después de adquirir uno posterior;
- filas de inventario múltiples por `item_code` ascendente;
- wallets múltiples por UUID ascendente;
- triggers de inputs de producción, ledger, XP y progreso forman parte del grafo transitivo;
- marketplace P2P no se incluye en esta beta;
- revisar también índices únicos, constraints y locks implícitos de escritura.

### 6.3 Helpers privilegiados y callers conocidos

| Helper/ruta | Hallazgo estático | Tratamiento requerido |
|---|---|---|
| `initialize_player_wallet` | Caller separado desde `player-session`; no bloquea jugador | Encapsular dentro de bootstrap y retirar EXECUTE independiente |
| `initialize_player_inventory` | Caller separado; valida status pero no bloquea jugador | Encapsular dentro de bootstrap y retirar EXECUTE independiente |
| `initialize_player_orders` | Bloquea jugador, pero hoy se llama en transacción HTTP separada | Encapsular en bootstrap |
| `create_player_session` | Advisory lock antes de player | Adaptar para que la invitación se bloquee antes del advisory |
| `refresh_bakery_state` | Mutador llamado desde GET y producción | Validar invitación dentro de su transacción |
| `refresh_customer_orders` | Mutador llamado desde GET | Validar invitación dentro de su transacción |
| `update-player-profile` | UPDATE REST directo | Sustituir por RPC transaccional |
| `apply_coin_transaction` | Wrapper service_role-only; sin caller versionado encontrado | No afirmar que esté en uso; descartar consumidores externos y, si no existen, revocar/eliminar aditivamente |
| `apply_coin_transaction_internal` | Callers SQL en inicialización wallet, producción, compra harina y fulfillment | Mantener interno; cada caller debe haber validado invitación y bloqueado jugador |
| `consume_ton_proof_challenge` | Sin caller versionado encontrado | Fuera del flujo beta; no habilitar TON/PAN |

El inventario cubre el árbol versionado inspeccionado, no procesos externos ni grants efectivos desplegados. No cambiar permisos del wrapper sin cerrar ese inventario.

### 6.4 Errores concurrentes

Documentar manejo de PostgreSQL `40P01` (deadlock) y `40001` (serialization failure). Solo se permite reintento acotado cuando la operación es idempotente y conserva la misma clave/huella. No reintentar a ciegas operaciones con efectos no idempotentes. La respuesta al cliente no debe filtrar detalles internos ni secretos.

## 7. Matriz de responsabilidades por frontera

| Frontera | Responsable de verificar | Debe ocurrir dentro de la transacción |
|---|---|---|
| Telegram initData | Edge verifier | No reemplaza allowlist |
| Identidad/invitación | RPC de bootstrap o RPC de negocio | Sí, bloquear invitación |
| Estado del jugador | RPC de negocio | Sí, bloquear jugador |
| Sesiones | RPC de bootstrap/logout/revocación | Sí, hash, expiración, revocación y advisory cuando corresponda |
| Recursos iniciales | Helpers internos | Sí, misma transacción de bootstrap |
| Economía/ledger | RPC de negocio y helpers internos | Sí, con lock común de jugador |
| Perfil | RPC específica | Sí |
| Administración | RPC administrativa | Principal vigente, permiso, MFA/frescura, idempotencia y evento |
| Capacidad | RPC create/reinvite/revoke | Fila singleton bloqueada y conteo transaccional |
| Auditoría | RPC administrativa | Evento append-only antes del commit |

## 8. RLS, grants y superficie de ejecución — checklist de revisión

Antes de implementar:
- reconstruir migraciones exactas en PostgreSQL local desechable;
- listar owner, SECURITY DEFINER, search_path y EXECUTE efectivo de cada función;
- comprobar RLS y permisos de tablas/vistas expuestas;
- asegurar que ningún helper de inicialización puede invocarse por separado;
- verificar que helpers de ledger solo se alcanzan desde callers autorizados con lock de jugador;
- confirmar que `service_role` no aparece en cliente y que solo servicios previstos pueden poseerlo;
- no asumir que grants de migraciones equivalen a permisos efectivos de un proyecto desplegado;
- no consultar ni modificar Supabase remoto en esta fase.

## 9. Mapeo de pruebas P0-01 a P0-32

Los 32 casos existentes siguen NOT RUN. Esta tabla indica qué parte de esta especificación debe demostrar cada uno:

| Prueba | Requisito que debe satisfacer |
|---|---|
| P0-01 | Rechazar la undécima reserva |
| P0-02 | Serializar dos altas sobre la última plaza |
| P0-03 | Unicidad de identidad y ausencia de plaza duplicada |
| P0-04 | Re-invitación en misma fila y generación incrementada |
| P0-05 | Sesiones antiguas permanecen revocadas tras re-invitar |
| P0-06 | Bootstrap invited denegado antes de upsert/recursos |
| P0-07 | Bootstrap revoked denegado sin efectos |
| P0-08 | Bootstrap active crea todo en una transacción |
| P0-09 | Bootstrap repetido idempotente |
| P0-10 | Activación/revocación serializables |
| P0-11 | Revocación/bootstrap no deja sesión sobreviviente |
| P0-12 | Revocación/compra de harina serializadas |
| P0-13 | Revocación/producción/refresh serializadas |
| P0-14 | Revocación/fulfillment concilian pedido, inventario, wallet, ledger y XP |
| P0-15 | Perfil no se modifica tras revocación |
| P0-16 | Fallo de auditoría revierte toda la operación |
| P0-17 | Fallo de invalidación revierte revocación y reserva |
| P0-18 | Principal admin revocado no opera con JWT anterior |
| P0-19 | Actor no puede falsificarse desde cliente |
| P0-20 | MFA ausente o antiguo denegado |
| P0-21 | Misma clave/huella idempotente no duplica efectos |
| P0-22 | Misma clave con huella distinta se rechaza |
| P0-23 | DML/EXECUTE cliente denegados según matriz |
| P0-24 | Ningún helper privilegiado omite autorización/lock de jugador |
| P0-25 | Inicializadores no se invocan fuera del bootstrap |
| P0-26 | Fallo de ledger/trigger revierte operación completa |
| P0-27 | Logout revoca solo el token presentado |
| P0-28 | Revocación total invalida todas las sesiones antes de liberar plaza |
| P0-29 | Cap concurrente de cinco sesiones se conserva |
| P0-30 | Concurrencia cruzada no produce deadlock persistente ni descuadre |
| P0-31 | Refresh llamado por GET vuelve a validar invitación |
| P0-32 | Fallo de trigger de inputs/XP revierte producción/fulfillment |

### Cobertura existente

La auditoría estática identificó pruebas de economía, ledger, inventario, compra de harina, producción, pedidos/fulfillment, sesiones/cap de cinco, search_path, grants seleccionados y unit tests de Edge handlers. No encontró cobertura de cupo diez concurrente, generaciones, bootstrap atómico, revocación total y carreras, MFA/admin, idempotencia/auditoría administrativa o concurrencia/rollback integral. Ningún test se ejecutó y no se declara PASS.

## 10. Secuencia de implementación propuesta — no autorizada

Solo después de revisión y autorización específica, la secuencia técnica recomendada sería:

1. Confirmar un entorno PostgreSQL local desechable sin conexión remota y reconstrucción limpia de migraciones.
2. Prototipar tablas, constraints, índices, RLS, owners y grants de invitaciones/admin; revisar los permisos efectivos.
3. Prototipar RPC administrativas y validar Supabase Auth/MFA/claims con la versión real, sin crear administradores reales.
4. Diseñar/implementar bootstrap transaccional y encapsular inicializadores.
5. Adaptar resolver de sesión y todas las mutaciones, incluidos refresh y perfil.
6. Implementar revocación total y coordinación con logout/bootstrap.
7. Resolver el wrapper genérico de transacciones de monedas después de descartar consumidores externos.
8. Ejecutar pruebas P0 en PostgreSQL local desechable con fixtures sintéticos y conexiones concurrentes.
9. Ejecutar regresión del ciclo económico y revisar cada resultado; registrar PASS/FAIL/BLOCKED/NOT RUN con evidencia.
10. Solo tras P0, preparar recorrido controlado real de Telegram móvil. La beta familiar no se abre antes de esa puerta.

Esta secuencia no autoriza ningún paso de ejecución.

## 11. Decisiones abiertas que no deben inventarse

- administrador(es), cuenta y procedimiento de provisión;
- proveedor/versión de Auth y MFA, claim verificable y ventana de frescura;
- recuperación y revocación de administradores;
- método seguro para asociar identidad del familiar con Telegram ID durante la invitación;
- retención, respaldo y consulta del historial administrativo;
- política de reintentos y límites concretos;
- confirmación de consumidores externos de helpers privilegiados;
- detalles físicos finales después del prototipo local.

No pedir por chat ID Telegram, correos, contraseñas, tokens, secretos ni capturas. No incluir datos personales en el repositorio.

## 12. Estado operativo y puertas

- Solo lectura y documentación hasta nueva autorización específica.
- No se modificó código, SQL, migraciones, UI, Edge Functions, rama preview, partida, bot, PAN, wallets, Supabase remoto ni deployment.
- No se ejecutaron pruebas ni migraciones.
- No se crearon administradores ni invitaciones.
- Los 32 casos P0 permanecen NOT RUN.
- No invitar familiares; beta cerrada.

**Conclusión:** esta especificación organiza el trabajo P0 y conecta cada frontera con sus pruebas. No demuestra que la solución esté implementada ni lista. La siguiente revisión segura es comprobar coherencia cruzada de este documento con los contratos existentes y cerrar cualquier ambigüedad antes de solicitar autorización de implementación local aislada.
