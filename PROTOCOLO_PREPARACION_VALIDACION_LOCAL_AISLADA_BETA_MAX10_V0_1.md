# Protocolo de preparación para validación local aislada — beta privada máximo 10 — V0.1

**Proyecto:** Bakery Dulce Linaje M&R  
**Fecha:** 24 de diciembre de 2026  
**Rama documental:** `docs/catalogo-recetas-ficticias-v0-1`  
**Estado:** procedimiento propuesto; no ejecutado y no es autorización de implementación.

## 1. Propósito

Definir cómo demostrar los controles P0 de admisión, bootstrap, autorización, revocación y concurrencia en una instancia PostgreSQL desechable antes de conectar Telegram o abrir la beta familiar.

Este protocolo no valida el entorno local del usuario ni afirma que exista una instancia disponible. El conector GitHub no ejecuta comandos en el equipo local. No se ha confirmado un clon local, Docker, Supabase CLI ni variables de entorno.

## 2. Reglas de aislamiento

- Usar una instancia PostgreSQL/Supabase local desechable, sin credenciales ni conexión al proyecto remoto.
- No usar datos personales reales: fixtures sintéticos y Telegram IDs ficticios.
- No importar secretos reales ni archivos `.env` de producción.
- No ejecutar migraciones contra Supabase remoto.
- No utilizar `service_role` en navegador o herramientas cliente.
- No desplegar Edge Functions ni cambiar BotFather, dominios o URL de Mini App.
- Capturar evidencia técnica redactada: nombres de casos, resultado, SQLSTATE, conteos y hashes de artefactos; nunca tokens, initData, JWT, claves o datos personales.
- Destruir el entorno desechable al terminar y conservar únicamente resultados sin secretos.

## 3. Prerrequisitos de entrada

No comenzar la ejecución hasta verificar todos:

1. Autorización específica para preparar/ejecutar validación local aislada.
2. Migraciones del repositorio reconstruibles desde cero en una instancia desechable.
3. Versión PostgreSQL y Supabase CLI registradas.
4. Árbol exacto de migraciones y commit de código fijados.
5. Modelo físico de invitaciones y administración aprobado.
6. Mecanismo MFA administrativo seleccionado y sus claims probados en entorno aislado; si no puede verificarse, casos admin/MFA quedan BLOCKED.
7. Grants, owners, RLS y SECURITY DEFINER inspeccionados con consultas reproducibles.
8. RPC de bootstrap, autorización, perfil y revocación implementadas en rama aislada y revisadas.
9. Helpers de wallet/inventario/pedidos encapsulados; superficie de ledger privilegiada resuelta.
10. Fixtures deterministas, claves de idempotencia y procedimientos de limpieza preparados.

La ausencia de cualquier prerrequisito bloquea la ejecución dependiente. No sustituir evidencia ausente por revisión estática.

## 4. Fixtures sintéticos

Crear solo dentro del entorno desechable:
- once identidades Telegram sintéticas para comprobar el límite diez;
- invitaciones en estados invited, active y revoked;
- jugadores con y sin sesiones;
- jugador con varias sesiones activas hasta el límite cinco;
- wallet e inventario con saldos conocidos;
- pedidos y trabajos de producción en estados deterministas;
- principal administrativo sintético activo y otro revocado;
- contexto MFA válido, ausente y antiguo según el proveedor/versión verificados;
- eventos administrativos y claves idempotentes sintéticas.

Cada fixture debe poder recrearse desde cero. No copiar IDs, balances ni historiales de familiares reales.

## 5. Matriz de ejecución por grupos

| Grupo | Casos | Método | Evidencia mínima |
|---|---|---|---|
| Cupo y generaciones | P0-01 a P0-05 | Crear 10 reservas, rechazar 11, competir por última plaza, re-invitar | Conteo final, una sola fila por identidad, generación y eventos |
| Bootstrap | P0-06 a P0-09 | Probar invited/revoked/active y repetir bootstrap | Ausencia de efectos en denegación; filas y recursos exactos en éxito |
| Carreras admisión | P0-10 a P0-11 | Dos conexiones independientes para activar/revocar/bootstrap | Estado final serializable; cero sesiones válidas tras revocación |
| Mutaciones del juego | P0-12 a P0-15, P0-31, P0-32 | Competir revocación con compra, producción, fulfillment, perfil y refresh GET | Comparación antes/después de wallet, inventario, pedido, ledger, XP y perfil |
| Auditoría y rollback | P0-16 a P0-17, P0-26 | Forzar fallo de evento, revocación de sesión, ledger y triggers | Transacción completa revertida; cupo/sesiones sin estado parcial |
| Administración | P0-18 a P0-22 | Revocar principal, falsificar actor, variar MFA, repetir/conflictar clave | Denegación o resultado idempotente; actor derivado de auth.uid |
| Permisos y helpers | P0-23 a P0-25 | Intentos anon/authenticated y llamadas directas a helpers | EXECUTE/DML denegados; solo rutas autorizadas funcionan |
| Sesiones y concurrencia | P0-27 a P0-30 | Logout, revocación total, seis creaciones concurrentes, carreras cruzadas | Solo token voluntario revocado; máximo cinco; sin deadlock persistente ni descuadre |

## 6. Reglas de ejecución concurrente

- Usar conexiones independientes y barreras coordinadas para forzar las carreras; no simular concurrencia con llamadas secuenciales.
- Registrar orden de inicio, bloqueo, commit/rollback y SQLSTATE, con reloj del entorno de prueba.
- Ejecutar repetidamente las carreras de última plaza, bootstrap/revocación, mutación/revocación, logout/revocación y límite de sesiones.
- Comprobar invariantes en DB después de cada corrida, no solo códigos HTTP.
- Deadlock `40P01` o serialization failure `40001` no equivale automáticamente a fallo si la política definida permite reintento idempotente acotado; comprobar que no haya duplicación y que el estado final sea consistente.
- Un reintento no idempotente, una sesión superviviente, un saldo/inventario discrepante o un cupo superior a diez es FAIL.

## 7. Formato obligatorio de resultado

Cada caso tendrá:
- ID y descripción;
- commit y versión de esquema;
- fixture y precondiciones;
- pasos reproducibles;
- resultado esperado;
- resultado observado;
- conteos/consultas de verificación;
- SQLSTATE y número de reintentos, si aplica;
- estado PASS / FAIL / BLOCKED / NOT RUN;
- enlace o hash de evidencia redactada.

No usar PASS si solo se revisó código o documentación. BLOCKED significa que faltó una dependencia o entorno. NOT RUN significa que no se intentó ejecutar.

## 8. Puerta posterior a P0

Solo cuando P0-01 a P0-32 estén PASS y la regresión del ciclo principal esté aprobada:
1. revisión independiente de resultados y permisos;
2. prueba de Edge Functions en entorno aislado;
3. configuración de bot/dominio en entorno de prueba, con autorización independiente;
4. recorrido end-to-end real desde Telegram móvil con una identidad de prueba autorizada;
5. revisión de errores, revocación, feedback de recursos y persistencia;
6. autorización separada antes de cualquier preview compartido o acceso familiar.

La duración mínima de beta familiar se cuenta desde el primer recorrido funcional real de Telegram, no desde la preparación documental. No invitar familiares antes de esa puerta.

## 9. Estado

Este protocolo es documentación. No se creó entorno, no se ejecutaron comandos, SQL, migraciones o pruebas, no se conectó Supabase remoto y no se modificó código, preview, bot ni deployment. Los 32 casos P0 permanecen NOT RUN.
