# Revisión de coherencia final de especificación física y locks — beta máximo 10

**Proyecto:** Bakery Dulce Linaje M&R  
**Fecha:** 24 de diciembre de 2026  
**Rama:** `docs/catalogo-recetas-ficticias-v0-1`  
**Base técnica de referencia:** `fix/telegram-resource-feedback-visual-v2`, commit `42a03ef8e2af8bf67fdafe22ec04995008ff2abc`  
**Estado:** revisión documental/estática; no es aprobación de implementación.

## 1. Documentos contrastados

- `ESPECIFICACION_FISICA_INVITACIONES_Y_ADMIN_BETA_MAX10_V0_2.md`
- `CONTRATO_OPERATIVO_ADMINISTRACION_INVITACIONES_BETA_MAX10_V0_1.md`
- `CONTRATO_CONSOLIDADO_ADMISION_AUTORIZACION_LOCKS_REVOCACION_BETA_MAX10_V0_2.md`
- `REVISION_COHERENCIA_DISENO_FISICO_Y_ADMIN_INVITACIONES_BETA_MAX10_V0_1.md`
- `AUDITORIA_ESTATICA_LOCKS_CICLO_PRINCIPAL_SIN_MARKETPLACE_BETA_MAX10_V0_1.md`
- `AUDITORIA_ESTATICA_CONSTRAINTS_INDICES_TRIGGERS_BETA_MAX10_V0_1.md`

## 2. Coherencia confirmada

- Cupo: máximo diez plazas reservadas por estados `invited + active`; la reserva/liberación debe serializarse en una fila global.
- Invitación: `invited` reserva, pero no habilita juego; únicamente `active` autoriza bootstrap y mutaciones.
- Re-invitación: una fila por identidad Telegram, nuevo ciclo/generación sobre la misma fila, historial append-only y sesiones anteriores permanentemente invalidadas.
- Bootstrap: debe validar identidad Telegram verificada e invitación activa y completar jugador, recursos iniciales y sesión en una única transacción.
- Revocación: invalida todas las sesiones y escribe auditoría en la misma transacción; cualquier fallo revierte y no libera plaza.
- Administración: separada de identidad Telegram/jugador; actor derivado de `auth.uid()`, principal/permiso vigentes consultados en servidor. Supabase Auth con MFA sigue siendo propuesta pendiente de validar, no una decisión de proveedor ni una configuración existente.
- Marketplace P2P: aplazado y excluido del ciclo P0; compras al sistema, producción, pedidos y entregas permanecen dentro del alcance funcional.

## 3. Corrección de locks

La versión anterior de la sección 7 de la especificación sugería un orden universal inventario → wallet. Eso no coincide con las RPC inspeccionadas. La auditoría registra:
- compra de harina: jugador → wallet → inventario → ledger;
- producción: jugador → trabajo → inventario → wallet/ledger;
- fulfillment: jugador → pedido → trabajo → inventario → ledger/wallet y efectos XP.

La especificación V0.2 fue corregida para no imponer un orden global falso. El lock común de jugador puede serializar las operaciones del mismo jugador solo si todas las rutas y helpers lo adquieren primero y validan invitación. Los helpers privilegiados que lo omitan siguen siendo un riesgo P0.

El orden de admisión/sesión propuesto queda: capacidad global cuando cambie cupo → invitación → advisory de sesión cuando aplique → jugador → recursos de negocio → recursos financieros/inventario según secuencia específica → ledger y triggers. No se declara probado hasta pruebas concurrentes locales.

## 4. Riesgos P0 que permanecen abiertos

1. Bootstrap actual fragmentado, con upsert y varias inicializaciones separadas.
2. Falta puerta de invitación antes de la primera mutación/lock de jugador.
3. Inicializadores de wallet e inventario deben convertirse en helpers internos del bootstrap.
4. Refresh de estado/pedidos tiene efectos laterales y debe autorizar dentro de su transacción, incluso si se invoca desde GET o producción.
5. Perfil se actualiza por REST fuera de una transacción de autorización y necesita RPC protegida.
6. `apply_coin_transaction` debe tener callers, grants y propietario revisados; no puede ser una vía privilegiada que omita lock de jugador.
7. Triggers de inputs de producción y XP/progreso deben incluirse en el grafo y en pruebas de rollback.
8. MFA/AAL, frescura de autenticación, RLS/GRANT efectivos, claves de idempotencia y recuperación administrativa deben validarse en el entorno local/versiones reales antes de fijar el diseño de implementación.

## 5. Puertas antes de abrir beta

- Diseño de implementación aprobado por revisión de código y migraciones históricas.
- Cambios aislados en rama de trabajo expresamente autorizada.
- PostgreSQL local desechable demostrado, sin conexión remota.
- Pruebas P0 positivas, negativas, concurrentes y de rollback.
- Verificación de límite técnico de diez, invitación, activación, revocación total y re-invitación.
- Recorrido real de la Mini App desde Telegram móvil y rechazo de una identidad no autorizada.
- Preview READY y configuración de bot verificados por evidencia actual antes de cualquier invitación.
- Beta limitada a diez familiares; no abrir al público.

## 6. Estado operativo

Esta revisión y la corrección de la especificación son documentales. No se modificó código, UI, API, Edge Functions, SQL, migraciones, base de datos remota, bot, PAN, wallets, rama preview ni deployment. No se ejecutaron pruebas, no se crearon administradores/invitaciones, no hubo merge y la beta permanece cerrada.

**Conclusión:** los documentos de diseño quedan alineados a nivel documental, pero la beta todavía no está lista. El siguiente trabajo seguro es completar revisión de callers/grants/owners de helpers y preparar una matriz ejecutable de pruebas locales P0; cualquier implementación o ejecución técnica queda fuera de esta autorización documental.
