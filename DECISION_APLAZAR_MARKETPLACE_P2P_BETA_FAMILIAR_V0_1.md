# Decisión técnica: aplazar el marketplace P2P fuera de la beta familiar

**Fecha:** 24 de diciembre de 2026  
**Repositorio:** `Yesmanbakery/yesman-bakery-game`  
**Rama de código inspeccionada (solo lectura):** `fix/telegram-resource-feedback-visual-v2`  
**Commit de referencia:** `42a03ef8e2af8bf67fdafe22ec04995008ff2abc`  
**Rama documental:** `docs/catalogo-recetas-ficticias-v0-1`  
**Estado:** recomendación de alcance para beta; no se deshabilitó ni eliminó código, rutas, tablas o migraciones.

## 1. Decisión recomendada

Excluir el marketplace entre jugadores del alcance de la primera beta privada de Bakery Dulce Linaje M&R. La beta debe validar el ciclo principal del juego: acceso privado, preparar la panadería, comprar recursos al sistema, producir, atender pedidos, recibir monedas y progresar.

El marketplace P2P no es necesario para validar ese ciclo. Se puede reconsiderar en una versión posterior, cuando el acceso privado, la economía base, la conciliación y la concurrencia estén probados.

Esta decisión significa **aplazar la función**, no borrar a ciegas su historial de migraciones ni eliminar componentes compartidos de economía.

## 2. Evidencia de que no es una función aislada de una sola pantalla

La lectura estática del commit de referencia identificó estas superficies:

| Capa | Elementos encontrados | Consecuencia |
|---|---|---|
| Cliente Telegram | `src/MarketplacePanel.tsx`; importación, navegación, botón y sección en `src/TelegramGame.tsx`; estilos en `src/telegram-game.css` | Ocultar solo el panel no basta si quedan navegación, accesos o estilos activos. |
| API cliente | `getMarketplaceListings`, `publishMarketplaceListing`, `cancelMarketplaceListing`, `buyMarketplaceListing` en `src/lib/api.ts` | Deben dejar de ser invocables desde el flujo de juego de beta. |
| Edge Function | `supabase/functions/marketplace/handler.js` y `index.ts` | La ruta de servidor debe quedar inaccesible o responder denegación explícita; quitar el botón no es control de seguridad. |
| Base de datos | Tablas `marketplace_tradeable_items`, `marketplace_listings`, `marketplace_purchases`; RPC `marketplace_publish`, `marketplace_cancel`, `marketplace_buy` | Existen objetos privilegiados con ejecución para `service_role`; su exposición debe controlarse en servidor. |
| Economía compartida | La migración P2P amplía restricciones del ledger para `marketplace_purchase` y `marketplace_sale`; las operaciones reservan/devolución de inventario y transfieren monedas | No se deben borrar ni alterar billetera, ledger, inventario, pedidos o producción para retirar P2P. |
| Pruebas | `supabase/tests/database/marketplace_transactions.test.sql` y pruebas de handler | Se pueden conservar como material histórico; no sustituyen pruebas del juego principal. |

La demo de navegador `src/BrowserMarketplaceDemo.tsx` es una simulación local distinta del flujo real de Telegram. Debe tratarse separadamente para no confundirla con una operación de servidor.

## 3. Por qué conviene aplazarlo

La compra P2P mueve simultáneamente:
- el saldo del comprador;
- el saldo del vendedor;
- el estado de la publicación;
- el inventario reservado y transferido;
- varias entradas del ledger;
- claves de idempotencia y resultados de reintento.

La auditoría estática anterior encontró que `marketplace_buy` bloquea comprador, publicación y wallets, pero lee al vendedor sin bloquear su fila de jugador. Al integrar la allowlist y revocación total, habrá que coordinar los bloqueos de ambos jugadores con invitaciones, sesiones, listing y wallets sin crear ciclos ni deadlocks. También falta evidencia de pruebas reales de dos sesiones concurrentes para compra, cancelación y revocación.

Por tanto, mantener el marketplace en P0 añadiría casos de concurrencia, recuperación y conciliación que no son necesarios para probar la experiencia principal con diez familiares.

## 4. Alcance mínimo de beta sin marketplace

La beta podrá avanzar con estas funciones, una vez que sus propias puertas P0 estén implementadas y probadas:
- autenticación Telegram y allowlist de invitaciones;
- cupo atómico de máximo diez;
- bootstrap y revocación total transaccionales;
- compra de harina/recursos al sistema conforme al modelo de economía que finalmente se apruebe;
- producción, inventario y pedidos;
- entrega de pedidos y recompensas del sistema;
- progreso del jugador y feedback.

Quedan fuera de beta:
- listar publicaciones de otros jugadores;
- publicar o reservar inventario para P2P;
- comprar a otro jugador;
- cancelar publicaciones P2P;
- transferir monedas entre jugadores;
- cualquier UI o endpoint que permita esas acciones.

La compra de recursos al sistema y la venta/entrega a pedidos del sistema **no son marketplace** y deben mantenerse si pertenecen al ciclo principal aprobado.

## 5. Estrategia técnica segura para retirarlo del alcance

Antes de tocar código, DB o despliegue se debe confirmar el estado real de migraciones y entornos. No se ha consultado Supabase remoto y no se sabe si la migración P2P fue aplicada en algún entorno.

Si se autoriza implementación posterior, la retirada debe hacerse en una rama aislada y por capas:

1. **Cliente:** quitar del recorrido de beta el elemento de navegación, botón de acceso, sección y panel P2P; no rediseñar otras pantallas.
2. **API/Edge:** impedir en servidor las acciones `list`, `publish`, `cancel` y `buy`; una interfaz oculta no basta. Mantener respuestas estables y no revelar datos de publicaciones.
3. **Base de datos:** primero verificar historial de migraciones por entorno. No editar migraciones históricas que puedan haberse aplicado. Si ya existen objetos P2P, preferir una migración aditiva/reversible para revocar exposición y permisos o mantenerlos inertes; no borrar tablas ni registros sin una política de retención y una revisión de dependencias.
4. **Economía compartida:** conservar billetera, ledger, inventario, producción, pedidos y XP. No quitar restricciones/operaciones del ledger por simple búsqueda textual: validar dependencias completas.
5. **Pruebas:** comprobar que el juego principal sigue funcionando y que las rutas P2P deniegan toda operación; revisar también que no haya enlaces residuales ni mutaciones P2P accesibles.
6. **Entornos:** probar solo en entorno local desechable. No consultar ni modificar Supabase remoto, preview o producción sin autorización independiente.

No se recomienda eliminar directamente archivos de migración del historial. La estrategia correcta depende de si se aplicaron y de cómo se construyen los entornos nuevos.

## 6. Condiciones para reconsiderar el marketplace en el futuro

Reabrir el alcance solo cuando:
- la beta del ciclo principal haya terminado sin bloqueos críticos;
- invitaciones, cupo diez, bootstrap y revocación estén validados;
- el contrato de locks incluya vendedor y comprador en orden determinista;
- compra, cancelación y revocación concurrentes tengan pruebas PostgreSQL reales;
- idempotencia, rollback y conciliación de wallet/inventario/ledger estén cubiertos;
- exista una decisión económica explícita sobre transferencias P2P y límites antiabuso.

La futura reactivación debe ser una fase separada; no se debe activar automáticamente al terminar la beta.

## 7. Estado y límites de esta revisión

Se inspeccionaron estáticamente el componente Telegram, el panel P2P, la API cliente, la Edge Function, las migraciones P2P y la suite pgTAP en el commit indicado. Los hallazgos describen el código versionado, no el estado de un servicio desplegado.

**No se modificó código, UI, CSS, API, Edge Functions, SQL, migraciones, pruebas, rama preview, configuración de Telegram, Supabase remoto ni deployment. No se ejecutaron pruebas ni migraciones. No se hizo merge ni despliegue. La beta sigue cerrada y no se ha invitado a familiares.**

**Conclusión:** aplazar el marketplace es una reducción razonable del alcance y del riesgo de la beta. No elimina la necesidad de asegurar las funciones centrales ni el cupo de diez; simplemente evita que el comercio P2P se convierta en otro bloqueo de lanzamiento.
