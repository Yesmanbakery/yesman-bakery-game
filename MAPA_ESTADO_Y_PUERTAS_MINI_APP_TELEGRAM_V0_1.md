# Mapa de estado y puertas para la Mini App de Telegram — V0.1

**Fecha:** 23 de diciembre de 2026  
**Proyecto:** YESMAN BAKERY — juego web / Telegram Mini App.  
**Rama de código de referencia:** `fix/telegram-resource-feedback-visual-v2`.  
**Commit de código revisado:** `42a03ef8e2af8bf67fdafe22ec04995008ff2abc`.  
**Rama documental:** `docs/catalogo-recetas-ficticias-v0-1`.  
**Tipo:** evaluación de preparación basada en documentación y lectura estática; no es certificación de lanzamiento.

## 1. Respuesta ejecutiva

**La Mini App no parte de cero:** el repositorio ya contiene una aplicación Telegram, una interfaz de juego, endpoints de backend y un preview web cuyo deployment de referencia fue confirmado anteriormente como `READY`.

**Pero la nueva versión del juego todavía no está lista para abrirse al público.** El backend inspeccionado conserva el flujo histórico `BREAD_HOUSE`; el modelo futuro de diez productos ficticios con harina + kits no está implementado. Tampoco se ha certificado el entorno de pruebas local ni se ha verificado la configuración final de un bot de Telegram para lanzamiento.

Por tanto, el estado correcto es: **base existente; nueva economía y lanzamiento pendientes**. No sería honesto decir que solo faltan unos detalles, ni que hay que construir toda la aplicación desde cero.

## 2. Matriz de preparación

| Área | Estado | Evidencia / pendiente |
|---|---|---|
| Aplicación Telegram en el repositorio | EXISTE | Hay cliente Telegram y flujo de juego en el código revisado. |
| Backend de juego | EXISTE, versión histórica | Producción, pedidos, harina, billetera, XP y marketplace históricos; no equivalen al modelo nuevo. |
| Preview web | DISPONIBLE COMO REFERENCIA | Deployment anterior confirmado READY; no demuestra que el bot esté publicado ni que la nueva economía exista. |
| Autenticación/sesión Telegram | IMPLEMENTADA EN EL CÓDIGO REVISADO | Hay validación de sesión y límites por jugador; se requiere regresión antes de cambios. |
| Diez productos ficticios | DISEÑO DOCUMENTAL | No están activos como diez recetas backend. |
| Abastecimiento harina + kits | DISEÑO DOCUMENTAL | Harina existe en el flujo histórico; los kits, compra y consumo transaccional aún no existen. |
| Producción de los diez productos | PENDIENTE | El flujo activo inspeccionado solo expone `BREAD_HOUSE`. |
| Pedidos para productos nuevos | PENDIENTE | No hay política aprobada de elegibilidad, asignación, rotación y recompensas para el nuevo catálogo. |
| Precios, recompensas y grants | BLOQUEADO POR BALANCE | Hay simulaciones hipotéticas; no son decisiones aprobadas ni parámetros activos. |
| Pruebas locales de transacciones | NO EJECUTADAS | Hay runbook; el entorno local no se ha podido inspeccionar desde el conector GitHub. |
| Protección global/circuit breaker | PENDIENTE | Existen límites por jugador/acción; no se confirmó protección agregada global. |
| Configuración de lanzamiento del bot | NO VERIFICADA | No se ha certificado BotFather, URL final de Web App, dominio, variables de entorno ni prueba end-to-end desde Telegram real. |
| Prueba final móvil/Telegram | PENDIENTE | El preview de referencia no sustituye una prueba completa del flujo nuevo dentro de Telegram. |

## 3. Qué falta realmente para una primera beta privada

### Puerta A — cerrar el producto mínimo
- Confirmar el diseño final de los diez productos y sus kits.
- Definir precios de harina/kits, grants, recompensas y límites con simulaciones prudentes.
- Definir qué pedidos pueden aparecer y cómo se desbloquean/rotan.
- Mantener separada la economía histórica mientras se construye el nuevo contrato.

### Puerta B — construir la nueva economía en rama aislada
- Crear catálogo versionado de kits y productos.
- Implementar compra y consumo atómico de kit + harina.
- Implementar producción, inventario de salida, pedidos y entrega para los nuevos productos.
- Mantener idempotencia, concurrencia, ledger y compatibilidad histórica.
- No reutilizar ni alterar silenciosamente el contrato `BREAD_HOUSE`.

### Puerta C — probar antes de conectar usuarios
- Ejecutar pruebas de handlers y SQL en entorno local desechable.
- Probar compras duplicadas, inventario insuficiente, dos acciones simultáneas, cancelación, reintentos, entregas y conciliación.
- Verificar protección por jugador y diseñar umbrales globales a partir de mediciones.
- Probar regresión del juego histórico y conservar evidencia.

### Puerta D — conectar y probar Telegram
- Verificar configuración del bot y URL pública de la Mini App.
- Confirmar dominio, HTTPS, validación de datos de inicio de Telegram y variables de entorno sin exponer secretos.
- Ejecutar recorrido completo desde Telegram en móvil: abrir, sesión, abastecer, producir, recibir pedido y cobrar.
- Hacer beta privada primero; no abrir al público ni activar economía real por esta prueba.

## 4. Qué no es necesario rehacer desde cero

La estructura de Mini App, el cliente Telegram, el backend base, el sistema histórico de sesiones, la billetera/ledger, inventario, producción, pedidos y marketplace ya existen en la referencia inspeccionada. La estrategia debe ser una ampliación aislada y compatible, no reemplazar todo el proyecto.

Esto no significa que cada componente esté certificado para producción: se requiere regresión y pruebas sobre la versión que finalmente se vaya a publicar.

## 5. Orden recomendado y criterio de salida

1. Cerrar el diseño y balance mínimo de harina + kits.
2. Especificar contrato técnico del catálogo, compra, consumo, producción y pedidos.
3. Implementar solo en una rama aislada, sin tocar preview estable.
4. Probar localmente con datos sintéticos y verificar regresión.
5. Preparar protecciones globales y observabilidad.
6. Desplegar un preview de beta y verificar que esté READY.
7. Conectar/configurar Telegram y ejecutar prueba privada end-to-end.
8. Decidir lanzamiento público solo después de revisar resultados.

**No se recomienda lanzar todavía la nueva economía.** La aplicación base está adelantada; la integración del nuevo modelo y su validación siguen siendo trabajo sustancial. No se asigna una fecha ni un porcentaje de avance sin ejecución y pruebas.

## 6. Límites de esta evaluación

Solo se creó este documento en la rama documental. No se modificó código, UI, partida, backend, base de datos, rama preview ni configuración del bot. No se consultó Supabase remoto, no se ejecutaron pruebas ni migraciones, no hubo merge ni despliegue; no se tocó PAN ni PR #59.
