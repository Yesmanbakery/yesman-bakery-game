# Revisión cruzada de coherencia — especificación P0 de implementación beta máximo 10 — V0.1

**Proyecto:** Bakery Dulce Linaje M&R  
**Fecha:** 24 de diciembre de 2026  
**Rama documental:** `docs/catalogo-recetas-ficticias-v0-1`  
**Rama de código de referencia:** `fix/telegram-resource-feedback-visual-v2`  
**Commit de referencia de código:** `42a03ef8e2af8bf67fdafe22ec04995008ff2abc`  
**Estado:** revisión documental completada; no implementación ni ejecución de pruebas.

## 1. Documentos comparados

1. `ESPECIFICACION_IMPLEMENTACION_P0_ALLOWLIST_BOOTSTRAP_REVOCACION_BETA_MAX10_V0_1.md`
2. `CONTRATO_CONSOLIDADO_ADMISION_AUTORIZACION_LOCKS_REVOCACION_BETA_MAX10_V0_2.md`
3. `ESPECIFICACION_FISICA_INVITACIONES_Y_ADMIN_BETA_MAX10_V0_2.md`
4. `AUDITORIA_ESTATICA_LOCKS_CICLO_PRINCIPAL_SIN_MARKETPLACE_BETA_MAX10_V0_1.md`
5. `MATRIZ_PRUEBAS_P0_ADMISION_BOOTSTRAP_REVOCACION_BETA_MAX10_V0_1.md`
6. `COMPARACION_AUTENTICACION_ADMINISTRATIVA_BETA_PRIVADA_MAX10_V0_1.md`
7. `REVISION_COHERENCIA_CONTRATOS_BETA_PRIVADA_MAX10_V0_1.md`

## 2. Resultado ejecutivo

**No se encontró una contradicción nueva que invalide la especificación P0 V0.1 frente al contrato consolidado y la especificación física V0.2.** Sus reglas centrales coinciden:

- `invited` reserva plaza, pero no inicia sesión ni juega;
- la transición `invited → active` es administrativa y explícita;
- bootstrap solo admite `active` y no cambia el estado de invitación;
- cupo global se bloquea al crear/re-invitar y revocar, no en activación ni bootstrap;
- bootstrap usa invitación → advisory de sesión → jugador;
- mutaciones ordinarias usan invitación → jugador → recursos;
- revocación total usa capacidad → invitación → advisory de sesión → jugador → sesiones;
- la plaza se libera solo al commit conjunto de revocación de invitación, sesiones y auditoría;
- marketplace P2P queda fuera de la beta;
- los 32 casos P0 permanecen NOT RUN.

La antigua revisión de coherencia V0.1 contiene referencias a propuestas anteriores que permitían activar durante el primer login. Esa contradicción ya está resuelta por el contrato consolidado V0.2, que expresamente prevalece sobre los borradores anteriores. No se debe reabrir esa alternativa.

## 3. Matriz de coherencia

| Tema | Especificación P0 V0.1 | Contrato / físico V0.2 | Resultado |
|---|---|---|---|
| Estados | invited / active / revoked | Misma máquina de estados | Coherente |
| Cupo | Máximo 10; capacidad singleton | invited + active ≤ 10 | Coherente |
| Activación | Acción administrativa explícita | Bloquea invitación; no cambia cupo | Coherente |
| Bootstrap | Solo active; transacción única | Solo active; sin lock global de cupo | Coherente |
| Re-invitación | Misma fila, nueva generación | Misma fila y vínculo histórico validado | Coherente |
| Revocación | Revoca sesiones y registra evento antes de liberar plaza | Misma transacción y mismo orden de locks | Coherente |
| Mutaciones | Invitación antes de jugador | Invitación antes de jugador | Coherente |
| Sesiones | Advisory antes de jugador | Advisory antes de jugador | Coherente |
| Economía | Orden interno por RPC; jugador serializa | Mismo principio; no orden inventado wallet/inventario | Coherente |
| Helpers | Encapsular inicializadores; proteger helpers de ledger | Misma necesidad identificada en auditoría | Coherente |
| Admin/MFA | Separado; claims y proveedor sin asumir | Auth separado preferido; AAL/frescura sin cerrar | Coherente, decisión abierta |
| Pruebas | Mapeo P0-01..P0-32 | Matriz con 32 casos NOT RUN | Coherente |
| Marketplace | Fuera de beta | Fuera de alcance P0 | Coherente |

## 4. Precisión técnica que debe mantenerse al implementar

### 4.1 Locks

No convertir el orden general en un orden rígido entre wallet e inventario. Las RPC existentes tienen secuencias internas distintas; el bloqueo común del jugador es el serializador solo si todos los callers y helpers pasan por la puerta invitación → jugador. Los helpers privilegiados que omiten el lock del jugador deben encapsularse o restringirse antes de habilitar el flujo.

La activación toma la fila de invitación y no capacidad. La revocación toma capacidad antes de invitación. No hay inversión si la activación no intenta adquirir capacidad después de bloquear invitación.

### 4.2 Re-invitación

La misma fila conserva el vínculo con el jugador histórico. Antes de abrir una nueva generación debe comprobarse que `beta_invitations.player_id`, `players.id` y `players.telegram_user_id` siguen correspondiendo. Ninguna sesión anterior vuelve a ser válida. La nueva generación no permite acceso hasta una nueva activación y bootstrap.

### 4.3 Revocación de invitación sin jugador

Una invitación `invited` puede revocarse y liberar su reserva aunque todavía no tenga jugador ni sesiones. En ese caso no se debe inventar un player ni intentar revocar sesiones inexistentes; la operación conserva el orden de capacidad → invitación → evento.

### 4.4 Bootstrap y helpers

El bootstrap debe evitar el upsert de jugador previo a allowlist que existe en la ruta Edge actual. Los inicializadores de wallet/inventario/pedidos deben ejecutarse dentro de la misma transacción y dejar de estar expuestos como operaciones separadas. El token de sesión solo se devuelve tras commit.

### 4.5 MFA y principal administrativo

No se puede convertir la recomendación de Supabase Auth separado en una configuración concreta hasta verificar versión, claims disponibles, nivel MFA y frescura en un entorno aislado. No hay administrador, cuenta, correo, dominio, proveedor MFA ni recuperación elegidos. No crear identidades administrativas todavía.

## 5. Bloqueos que siguen abiertos

1. Validar la especificación física mediante reconstrucción PostgreSQL local desechable; confirmar constraints, índices, owners, RLS y EXECUTE efectivos.
2. Cerrar proveedor/versión y prueba verificable de MFA/AAL/frescura para administración.
3. Definir el procedimiento seguro de asociación inicial de la identidad Telegram con la invitación, sin aceptar IDs declarados por el cliente.
4. Confirmar que no hay consumidores externos del wrapper privilegiado `apply_coin_transaction` antes de restringirlo o retirarlo.
5. Diseñar y ejecutar pruebas concurrentes del lock graph, incluidos triggers, constraints y rollback completo.
6. Resolver idempotencia y coordinación de logout voluntario con revocación total bajo carreras.
7. Obtener autorización específica antes de implementar o ejecutar pruebas, incluso en entorno local.

## 6. Estado de verificación

- Revisión de coherencia documental: completada.
- Código, SQL y migraciones: sin cambios.
- Supabase remoto: no consultado ni modificado.
- Pruebas: no ejecutadas; P0-01 a P0-32 NOT RUN.
- Administradores e invitaciones: ninguno creado.
- BotFather, dominio, Mini App y Telegram móvil: no configurados ni probados end-to-end.
- Preview: no modificado.
- Beta familiar: cerrada; no invitar participantes todavía.

**Conclusión:** la documentación P0 está suficientemente alineada para pasar a una fase de preparación técnica aislada, pero no demuestra seguridad implementada ni disponibilidad de la beta. La próxima actividad segura es preparar el protocolo de validación local (fixtures sintéticos, dos o más conexiones concurrentes, consultas de estado antes/después y evidencia por caso) y cerrar las decisiones de Auth/MFA; no tocar producción ni pedir datos personales por chat.
