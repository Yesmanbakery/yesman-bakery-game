# Auditoría estática de permisos EXECUTE y SECURITY DEFINER — beta privada máximo 10 — V0.1

**Fecha:** 23 de diciembre de 2026  
**Rama revisada:** `fix/telegram-resource-feedback-visual-v2`  
**Commit de referencia:** `42a03ef8e2af8bf67fdafe22ec04995008ff2abc`  
**Estado:** lectura de migraciones versionadas; no es inspección de ACL efectiva en una base desplegada.

## 1. Resultado

En las migraciones revisadas, las funciones privilegiadas de juego suelen revocar ejecución de `PUBLIC`, `anon` y `authenticated`, y conceder ejecución a `service_role`. Helpers internos y funciones de trigger se revocan también a `service_role` cuando no deben invocarse directamente.

No se encontró en el conjunto de migraciones revisado una concesión deliberada de las funciones principales de economía/marketplace a `anon` o `authenticated`. Esto es una lectura del SQL versionado, no una verificación de los permisos efectivos del proyecto remoto.

**La restricción de EXECUTE no corrige los problemas de autorización transaccional:** un handler de servidor con `service_role` sigue teniendo capacidad para llamar funciones privilegiadas. Las funciones deben aplicar internamente sus invariantes y no depender exclusivamente de que el handler las llame en el orden correcto.

## 2. Patrones observados

| Área | Patrón de permisos versionado | Observación |
|---|---|---|
| Economía y ledger | `apply_coin_transaction_internal` revocada incluso a service_role; wallet init, transacción pública de servidor y fulfillment concedidos a service_role | Buen aislamiento de helper interno; las funciones todavía requieren autorización transaccional del jugador. |
| Inventario inicial | Inicializador concedido a service_role; acceso directo a tabla de inventario restringido | La función de inicialización debe sincronizarse con revocación y allowlist. |
| Producción | `refresh_bakery_state` y `enqueue_production` concedidas a service_role | No se observó ejecución para roles cliente en la migración revisada. |
| Pedidos | Inicialización, refresh y fulfillment concedidos a service_role | Las funciones deben validar invitación dentro de su transacción. |
| Compra de harina | Concedida a service_role | Depende de handler confiable, además de su validación interna. |
| Sesiones | `create_player_session` concedida a service_role; tabla protegida frente a roles cliente | No consulta invitación actualmente. |
| Marketplace | publicar, cancelar y comprar concedidas a service_role | El bloqueo incompleto del vendedor en compra P2P sigue siendo un riesgo aunque solo el servidor invoque la función. |
| Rate limits | tabla protegida; `consume_rate_limit` concedida a service_role | Límite por scope; no resuelve autorización beta. |
| Retención | limpieza concedida a service_role | No equivale a revocación inmediata. |
| Reserva genérica de insumos | helper interno revocado a roles cliente y service_role; invocado desde función privilegiada de producción | Patrón apropiado para helper no invocable directamente, sujeto a revisar ACL efectiva. |
| XP y triggers | función trigger de XP revocada a roles cliente y service_role | La ejecución por trigger no requiere conceder EXECUTE al cliente. |
| TON proof challenge | tabla protegida; consumo de reto concedido a service_role | No equivale a wallet ni a pagos PAN. |

## 3. Requisitos antes de implementación

1. Obtener una salida de ACL efectiva en PostgreSQL local desechable, incluyendo `has_function_privilege` para `anon`, `authenticated` y `service_role`, sin conectar a remoto.
2. Revisar privilegios por defecto del esquema y propietario de funciones, no solo los `GRANT/REVOKE` visibles en migraciones.
3. Mantener funciones auxiliares internas sin ejecución directa cuando solo se usan desde otras funciones `SECURITY DEFINER`.
4. Confirmar que cada función ejecutable por `service_role` valida autorización del jugador y participa del bloqueo canónico.
5. Revisar triggers, funciones de mantenimiento y cualquier ruta administrativa separadamente.
6. No añadir grants amplios para resolver errores de integración.

## 4. Archivos revisados

Se revisaron las migraciones de esquema inicial, economía/ledger, sesiones, inventario, producción, pedidos, compra de harina, rate limits, límite de sesiones, retención, progresión XP, reservas de insumos, fulfillment genérico, marketplace, idempotencia de cancelación, TON proof challenges y endurecimiento de `search_path`.

## 5. Límites

No se consultó Supabase remoto, no se ejecutó SQL, no se inspeccionaron ACL efectivas ni configuraciones del proyecto, no se ejecutaron pruebas, no se modificó código ni base de datos y no se desplegó nada.

**Estado:** patrón de permisos versionado razonablemente restrictivo; verificación efectiva pendiente. La beta continúa cerrada hasta completar allowlist, cupo atómico, bootstrap, revocación, bloqueos y pruebas concurrentes.
