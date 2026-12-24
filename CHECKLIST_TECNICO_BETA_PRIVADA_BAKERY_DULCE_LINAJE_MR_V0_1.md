# Checklist técnico verificable — Bakery Dulce Linaje M&R — V0.1

**Fecha:** 23 de diciembre de 2026  
**Proyecto:** juego web / Telegram Mini App, anteriormente identificado como YESMAN BAKERY.  
**Destino:** beta privada de Telegram para un máximo de 10 familiares; no lanzamiento público. La regla de cupo y las puertas de aceptación consolidadas están en [PUERTAS_UNICAS_PREPARACION_BETA_PRIVADA_MAX10_V0_1.md](PUERTAS_UNICAS_PREPARACION_BETA_PRIVADA_MAX10_V0_1.md).  
**Modelo de juego vigente:** diez productos ficticios; abastecimiento limitado a harina y kits, según el documento V0.2. El símbolo previsto del token continúa siendo el pan.  
**Estado:** planificación documental. El cambio de nombre y el plan de beta no implican que la aplicación, el bot, el token o la economía ya hayan sido modificados.

## 1. Criterio general de beta

La beta solo comenzará cuando exista una versión aislada y verificable, con acceso restringido a los participantes elegidos, sin exponerla al público y sin afectar la partida ni la versión estable actual.

**Duración recomendada:** mínimo 30 días desde que el primer familiar complete el recorrido real dentro de Telegram. No contar días de preparación como días de prueba. Al día 30 se revisarán la cantidad de sesiones útiles, errores, bloqueos, progreso y respuestas de los participantes. Si la muestra es pequeña o hay cambios importantes durante la prueba, extenderla 15–30 días. La duración es una recomendación inicial, no una garantía estadística.

**Tamaño máximo autorizado para el diseño de beta:** 10 familiares. La cantidad real de participantes podrá ser menor si no hay suficientes voluntarios; nunca se superará el límite de 10 cuentas autorizadas simultáneamente. La muestra no permite afirmar que el juego esté equilibrado para todo tipo de público.

## 2. Checklist por componente

| Componente | Situación confirmada | Trabajo pendiente | Evidencia para cerrar |
|---|---|---|---|
| Identidad y nombre | El repositorio y documentos usan nombres históricos YESMAN BAKERY. El nuevo nombre solicitado es Bakery Dulce Linaje M&R. | Definir dónde aparece el nombre: título, encabezados, metadatos, pantalla inicial, textos del bot y documentación. Revisar colisiones y conservar identificadores técnicos internos cuando sea prudente. | Inventario de superficies y revisión visual completa en móvil/PC; nombre coherente sin romper rutas ni claves. |
| Símbolo y descripción del token | El símbolo conceptual seguirá siendo el pan. No se ha verificado qué plataforma o contrato administra el token ni si permite editar su descripción. | Identificar la plataforma y sus reglas públicas de metadatos; distinguir descripción editable de símbolo/ticker y de metadatos inmutables. | Capacidad confirmada por documentación oficial; propuesta de texto aprobada por el usuario. No firmar transacciones ni conectar wallets para esta revisión. |
| Cliente Telegram | Existe cliente Mini App en el repositorio y una versión web preview previamente marcada READY. | Revisar pantallas y acciones frente al nuevo catálogo harina + kits; mantener intacta la experiencia visual aprobada salvo cambios de identidad necesarios. | Recorrido funcional completo en viewport móvil y escritorio; sin errores de consola críticos. |
| Inicio y autenticación Telegram | Hay flujo de sesión Telegram en el código revisado y límites por jugador. | Revalidar autenticación, expiración, revocación, acceso no autorizado y regreso desde Telegram. | Pruebas positivas y negativas documentadas, sin exponer tokens ni datos personales. |
| Catálogo de diez productos | El modelo V0.2 está documentado; no está implementado en backend según la revisión previa. | Normalizar códigos, fichas, rendimientos, tiempos y unidades de salida sin reutilizar el flujo histórico BREAD_HOUSE. | Catálogo versionado y pruebas de consistencia entre cliente, API y servidor. |
| Inventario | El flujo histórico contiene inventario de harina; no hay inventario nuevo de kits en la versión inspeccionada. | Definir inventario mínimo: harina y kits solamente. Evitar desglose de componentes de kits. | Pruebas de saldo inicial, compra, consumo, insuficiencia, cancelación y conciliación. |
| Tienda de harina y kits | La compra histórica confirmada es harina; la compra transaccional de kits no existe en el flujo revisado. | Diseñar compra segura de kits y revisar precios, grants, límites y reintentos. Los valores siguen sin aprobarse. | Débito y acreditación atómicos, idempotencia, límites y ledger conciliados. |
| Producción | Hay pipeline histórico BREAD_HOUSE con cola y límites por jugador. | Añadir productos nuevos sin cambiar pedidos/lotes históricos; consumir un kit y la harina definida por lote. | Pruebas de cola, tiempos, inventario, concurrencia, cancelación y regresión histórica. |
| Pedidos y entregas | Hay tablero histórico de pedidos, entrega y recompensa para BREAD_HOUSE. | Diseñar pedidos para los diez productos, capacidad, rotación, elegibilidad y recompensa; sin alterar el comportamiento histórico accidentalmente. | Entrega válida una sola vez, lote correcto, stock correcto y ledger conciliado. |
| Economía y balance | Hay simulaciones documentales hipotéticas, no aprobadas ni telemetría real. | Cerrar costos, precios, recompensas, grants y límites usando escenarios 7/30/90 días y perfiles de actividad. | Conciliación y revisión de emisión/sumideros; no prometer ganancias ni valor externo. |
| Marketplace y progresión | Existen funciones históricas de marketplace y XP. | Decidir si entran en la beta nueva; si no son necesarias, mantenerlas fuera del alcance inicial para reducir riesgo. | Alcance de beta escrito y pruebas solo de las funciones incluidas. |
| Protección operativa | Hay límites por jugador; no se confirmó límite agregado global ni circuit breaker. | Definir métricas, umbrales, alertas, degradación segura y respuesta a abuso/carga. No usar IP como identidad ni bloquear familias por compartir red. | Revisión de amenazas y pruebas de límites; alertas verificadas antes de invitar familiares. |
| Privacidad y datos | No se ha aprobado un protocolo específico de beta familiar. | Minimizar datos, explicar qué se recopila, pedir consentimiento, limitar acceso y definir retención/borrado. No recolectar datos sensibles innecesarios. | Aviso simple para participantes, acceso privado comprobado y procedimiento para retirar participación. |
| Observabilidad y feedback | Hay eventos transaccionales históricos; no se ha confirmado instrumentación suficiente para sesiones activas y opiniones. | Preparar métricas agregadas de errores, sesiones útiles, producción, pedidos y economía; formulario breve de opinión voluntaria fuera del juego o dentro si se aprueba. | Informe semanal sin datos personales innecesarios y registro de incidencias reproducible. |
| Bot y publicación privada | La configuración final del bot, URL Web App y dominio no está verificada. | Verificar configuración y mecanismo de acceso restringido. No configurar BotFather ni publicar cambios sin autorización concreta. | Prueba desde cuentas invitadas, cuenta no invitada bloqueada y enlace no indexado/compartido públicamente. |
| Prueba end-to-end | No se ha confirmado un recorrido completo de la nueva economía dentro de Telegram móvil. | Probar instalación/apertura, sesión, compra, inventario, producción, pedido, entrega, persistencia y recuperación de errores. | Evidencia de cada paso en una versión de prueba aislada y READY. |
| Soporte y cierre de beta | No hay protocolo de beta familiar aprobado. | Preparar canal para reportar fallos, severidad, respuesta y calendario de revisión. | Registro de incidencias, resumen de feedback y decisión documentada: corregir, extender o cerrar. |

## 3. Fases propuestas

1. **Preparación documental:** nombre, catálogo, reglas, economía y alcance de beta.
2. **Implementación aislada:** solo en una rama nueva, nunca sobre la rama estable ni la partida actual.
3. **Validación técnica:** pruebas automatizadas y locales con datos sintéticos; regresión del flujo histórico.
4. **Preview privada:** deployment READY aislado, autenticación y acceso restringido comprobados.
5. **Piloto familiar:** hasta 10 participantes, invitación individual y recorrido guiado; el servidor debe reservar y hacer cumplir el cupo máximo de forma atómica.
6. **Observación mínima de 30 días:** registro semanal de métricas y opiniones.
7. **Evaluación:** corregir y extender si hace falta; no convertir automáticamente la beta en lanzamiento público.

## 4. Métricas mínimas para los 30 días

- Participantes invitados, participantes que aceptan y participantes activos (conteos agregados).
- Sesiones útiles y días distintos de actividad; no confundir refresh automático con uso real.
- Porcentaje que logra completar el primer ciclo de compra → producción → pedido → entrega.
- Errores, bloqueos, reintentos, pérdida de progreso y tiempo de recuperación.
- Saldo e inventario conciliados; compras y recompensas separadas.
- Opinión voluntaria sobre claridad, diversión, dificultad, tiempos y qué cambiarían.
- Incidencias críticas abiertas y tiempo hasta resolución.

No se debe interpretar una muestra de hasta 10 familiares como prueba estadística de mercado ni como validación de sostenibilidad económica.

## 5. Condiciones para invitar al primer familiar

- La nueva economía está implementada y probada de forma aislada.
- No hay defectos críticos conocidos en autenticación, inventario, producción, pedidos o persistencia.
- Acceso limitado a cuentas invitadas; una cuenta ajena no puede entrar.
- Existe una forma clara de reportar problemas y retirar acceso.
- La versión privada no afecta producción, la rama estable, la partida existente ni servicios reales.
- Los participantes saben que es una prueba, que puede haber errores y que no hay ganancias ni valor monetario prometido.

## 6. Límites y autorizaciones

Este documento no autoriza cambios de código, despliegues, publicación/configuración del bot, conexión a Supabase remoto, migraciones remotas, operaciones de token, wallet ni transacciones on-chain. Tampoco autoriza lanzamiento público.

La revisión de la descripción del token será primero documental. El usuario deberá identificar o confirmar la plataforma exacta si no puede determinarse de forma segura desde el proyecto. El símbolo del pan se conserva como decisión visual; no se asume que pueda editarse el ticker o el símbolo on-chain.

**Estado actual:** la base de Mini App existe, pero la nueva economía harina + kits, su validación end-to-end y el acceso privado familiar todavía no están listos. El límite acordado es de hasta 10 familiares. La lista consolidada y priorizada está en [PUERTAS_UNICAS_PREPARACION_BETA_PRIVADA_MAX10_V0_1.md](PUERTAS_UNICAS_PREPARACION_BETA_PRIVADA_MAX10_V0_1.md), que prevalece sobre referencias anteriores a 3–5 participantes. Esta checklist organiza el trabajo; no certifica que las puertas estén cerradas.
