# Diseño mínimo de medición de actividad y retención — V0.1

**Fecha:** 22 de diciembre de 2026  
**Proyecto:** YESMAN BAKERY / Telegram Mini App — `Yesmanbakery/yesman-bakery-game`  
**Rama de código de referencia:** `fix/telegram-resource-feedback-visual-v2`  
**Rama documental:** `docs/catalogo-recetas-ficticias-v0-1`  
**Estado:** propuesta técnica para revisión. No implementada ni aprobada para recopilar nuevos datos.

## 1. Objetivo

Cubrir la brecha entre las operaciones que ya quedan registradas en el servidor y el uso del juego que no produce una transacción: aperturas, retornos y actividad sin compra, producción o entrega.

La primera versión debe responder:
- Cuántas cuentas abren el juego y cuántas realizan acciones significativas.
- Cuántas vuelven al día siguiente, a los 7 días y a los 30 días.
- Qué proporción de actividad corresponde a juego económico real.
- Si los jugadores ocasionales y frecuentes progresan de forma razonable.

No se pretende medir cada clic, cada pantalla ni el tiempo exacto que una persona mira el juego.

## 2. Principios no negociables

1. **Servidor como autoridad:** los registros transaccionales existentes siguen siendo la fuente de verdad para monedas, inventario, pedidos, producción, XP y marketplace.
2. **No duplicar economía:** la nueva medición no crea ni modifica saldos, recompensas, XP, inventario, pedidos o producción.
3. **No contar ruido:** polling de estado cada 30 segundos, reintentos de red, notificaciones y refrescos automáticos no cuentan como actividad humana.
4. **Minimización:** guardar solo un identificador interno seudónimo, fecha, tipo de evento y datos técnicos estrictamente necesarios.
5. **Sin vigilancia invasiva:** no registrar ubicación, contactos, mensajes, contenido de pantallas, huellas del dispositivo ni movimientos detallados de navegación.
6. **No pagar por conectarse:** aperturas, sesiones y segundos de pantalla nunca generan monedas, XP, premios ni ventajas.
7. **Implementación posterior y controlada:** este documento no autoriza cambios de código, migraciones ni consultas a Supabase remoto.

## 3. Qué podemos medir sin instrumentación nueva

A partir de los registros ya identificados en la auditoría, se pueden preparar reportes de solo lectura sobre:
- Cuentas registradas y fecha de creación.
- Acciones económicas confirmadas en ledger.
- Compras de harina y costos operativos registrados.
- Producción iniciada y completada, cuando las transiciones estén persistidas.
- Pedidos ofrecidos, abiertos y entregados.
- Operaciones del marketplace.
- XP otorgada por entregas.

Esto permite medir **actividad significativa económica**, con las limitaciones de la auditoría parcial. No permite contar de forma fiable a quien abre el juego y no realiza ninguna operación.

No usar `players.updated_at` como último acceso: también cambia al editar el perfil. Tampoco usar `player_sessions.last_used_at` como señal de actividad hasta que se diseñe y verifique explícitamente su actualización.

## 4. Definiciones de métricas

Se recomienda publicar dos indicadores separados, nunca mezclarlos:

### A. Actividad de uso

- **Open DAU:** cuentas únicas que abrieron voluntariamente la Mini App al menos una vez durante el día.
- **Open WAU / Open MAU:** cuentas únicas con una apertura voluntaria en los últimos 7 / 30 días.
- Una apertura repetida dentro de una misma sesión no crea una nueva sesión por cada render o refresco.

### B. Actividad significativa

Una cuenta cuenta como activa significativa cuando completa al menos una acción válida confirmada por el servidor durante el periodo, por ejemplo:
- iniciar una producción aceptada;
- completar una entrega de pedido;
- completar una compra válida de ingredientes;
- completar una operación válida del marketplace.

Una simple consulta, apertura, clic sin resultado, intento fallido o refresco no cuenta.

- **Meaningful DAU / WAU / MAU:** cuentas únicas con al menos una acción significativa confirmada durante el día / últimos 7 / últimos 30 días.
- **Jugadores económicos:** cuentas con al menos una operación económica válida en el periodo. Se puede derivar de las categorías confirmadas del ledger y del marketplace, cuidando de no sumar dos veces el mismo intercambio.

Los reportes deben mostrar por separado Open DAU y Meaningful DAU. Así no se presenta una apertura como si fuera una sesión de juego productiva.

## 5. Retención

Definir cohortes por la fecha de primera apertura registrada, cuando la instrumentación exista. Mientras tanto, solo se podrá calcular una retención parcial basada en la primera acción significativa observada.

Propuesta:
- **Retención D1:** porcentaje de cuentas de una cohorte que vuelve a abrir en el día calendario siguiente.
- **Retención D7:** porcentaje que vuelve a abrir durante el día calendario 7.
- **Retención D30:** porcentaje que vuelve a abrir durante el día calendario 30.

Publicar también una variante de retención significativa: retorno con una acción significativa en esas ventanas. No mezclar ambas.

Las ventanas, zona horaria y tratamiento de eventos tardíos deben quedar fijos y versionados. Para reportes de comunidad se recomienda usar UTC como base técnica y mostrar la zona horaria elegida en el panel. Antes de comparar cohortes, documentar cualquier cambio de definición.

## 6. Instrumentación mínima propuesta

### Evento 1 — `app_open`

Registrar una vez cuando la Mini App se inicia voluntariamente y la sesión válida queda establecida. No registrar por cada render, petición de estado o reintento.

Campos conceptuales:
- identificador interno seudónimo del jugador;
- fecha/hora del servidor;
- identificador aleatorio de sesión o clave de idempotencia;
- versión de la aplicación;
- origen técnico general, solo si es necesario para distinguir Mini App de entorno de prueba.

No incluir token de sesión, Telegram ID, username, IP, ubicación, URL completa ni datos del dispositivo.

### Evento 2 — `meaningful_action`

No crear un evento duplicado desde el cliente si la acción ya está confirmada en una tabla transaccional. Preferir derivar esta señal desde los registros del servidor y clasificar los tipos válidos en una vista o consulta de solo lectura.

Si en algún caso se necesita un evento explícito, debe escribirse en la misma operación atómica o mediante un patrón fiable que no permita que el evento confirme una acción fallida.

### No incluir inicialmente — `heartbeat` y segundos en primer plano

No se recomienda registrar pulsos periódicos ni duración exacta de pantalla en V0.1:
- añaden escrituras y complejidad;
- pueden confundir una aplicación abierta en segundo plano con atención real;
- no son necesarios para DAU/WAU/MAU ni retención básica;
- pueden incentivar métricas de tiempo conectado que no equivalen a diversión.

Si más adelante una pregunta concreta exige medir duración aproximada, deberá presentarse como decisión independiente, con intervalos gruesos, límites de frecuencia, consentimiento/transparencia y retención corta. No medir teclas, toques ni navegación detallada.

## 7. Dónde guardar la señal de apertura

La auditoría confirmó que existe `player_sessions`, con hash del token y marcas de tiempo, pero el flujo revisado no actualiza `last_used_at`. Esa tabla está orientada a autenticación y seguridad; no debe convertirse automáticamente en analítica.

Dos alternativas que deben evaluarse antes de implementar:

**Opción A — Registro mínimo de aperturas**
- Tabla dedicada de eventos de apertura con jugador seudónimo, fecha del servidor y clave idempotente.
- Permite reconstruir cohortes y sesiones con una regla explícita.
- Requiere política de retención y volumen controlado.

**Opción B — Agregado diario por jugador**
- Una fila por jugador y día con primera apertura, última apertura y contador acotado.
- Reduce volumen y facilita DAU/retención.
- Pierde detalle para reconstruir sesiones y corregir algunas incidencias.

**Recomendación preliminar:** elegir agregado diario por jugador si solo se necesitan DAU/WAU/MAU y retención. Elegir eventos de apertura con retención corta si se necesita auditar sesiones o recalcular definiciones. No crear ambas estructuras de entrada.

La decisión final depende de verificar el volumen esperado, las políticas de borrado y las capacidades de consulta del esquema actual. No se ha creado ninguna tabla.

## 8. Sesiones y deduplicación

Para el indicador de aperturas:
- iniciar una sesión analítica al recibir un inicio voluntario autenticado;
- considerar la misma sesión si la aplicación reintenta la inicialización con la misma clave idempotente;
- no crear sesiones por las consultas de estado cada 30 segundos;
- definir un periodo de inactividad para separar aperturas posteriores, sin usarlo como tiempo exacto de atención;
- limitar la frecuencia de escrituras por jugador;
- rechazar eventos de sesiones revocadas o expiradas.

El identificador de sesión analítica debe ser aleatorio y separado del token de autenticación. Nunca almacenar tokens crudos ni hashes de tokens en el sistema analítico.

## 9. Seguridad, acceso y retención

Antes de implementar:
- mantener RLS y acceso de escritura restringido al servidor mediante permisos mínimos;
- no exponer tablas analíticas directamente al cliente;
- validar jugador y sesión en el servidor;
- aplicar idempotencia y límites de frecuencia;
- evitar que una apertura genere recompensas o efectos económicos;
- definir plazo de conservación y borrado, con revisión de copias de seguridad;
- agregar los reportes y ocultar segmentos demasiado pequeños;
- documentar finalidad, base legal, aviso de privacidad y derechos aplicables en Colombia y mercados objetivo.

La analítica no debe incluir datos sensibles, IP, identificadores publicitarios, ubicación precisa, contactos, mensajes ni huellas digitales.

## 10. Panel mínimo

Primera vista semanal:
1. Open DAU, Open WAU y Open MAU.
2. Meaningful DAU, Meaningful WAU y Meaningful MAU.
3. Retención D1, D7 y D30 de aperturas.
4. Retención D1, D7 y D30 de actividad significativa.
5. Jugadores económicos.
6. Pedidos entregados, producción completada y operaciones de marketplace.
7. Calidad de datos: eventos duplicados, rechazados y fallos de conciliación.

Mostrar siempre periodo, zona horaria, definición y fecha de actualización. No mostrar métricas estimadas como si fueran datos observados.

## 11. Fases seguras

**Fase 0 — Solo documentación (actual):** definir métricas, fuentes, privacidad y decisión de almacenamiento. No modificar el juego.

**Fase 1 — Validación local:** diseñar consultas de solo lectura sobre una base local o desechable con datos ficticios. Comprobar deduplicación y conciliación.

**Fase 2 — Propuesta de implementación:** preparar cambios de código y migración local aislada, con pruebas de idempotencia, permisos, carga y regresión. Requiere aprobación expresa antes de tocar el repositorio de código.

**Fase 3 — Revisión de entorno:** revisar CI y resultados; cualquier conexión, migración o consulta a Supabase remoto requiere autorización específica previa.

**Fase 4 — Observación:** habilitar solo después de revisión de privacidad y aprobación. No modificar recompensas ni economía con una muestra insuficiente.

## 12. Decisiones pendientes antes de programar

1. Confirmar si se quiere medir aperturas voluntarias además de acciones significativas. La recomendación es sí, separadas.
2. Elegir agregado diario o eventos de apertura. La recomendación inicial es agregado diario si basta con retención básica.
3. Aprobar la definición de sesión y las ventanas D1/D7/D30.
4. Confirmar política de conservación y aviso de privacidad.
5. Autorizar por separado cualquier implementación local, migración, despliegue o activación remota.

Estas decisiones no se consideran aprobadas por el hecho de que exista este documento.

## 13. Fuera de alcance

Este diseño no autoriza ni propone:
- cambiar recompensas, costos, recetas, pedidos o marketplace;
- medir o premiar horas conectadas;
- crear PAN, wallet, depósitos, retiros o pagos on-chain;
- conectar Supabase remoto o ejecutar migraciones remotas;
- desplegar a producción, hacer merge o modificar la rama del preview;
- importar recetas o datos de otros proyectos.

**Conclusión:** primero aprovechar los registros transaccionales actuales; añadir únicamente una señal mínima de apertura para medir retornos sin acción económica. Mantener separados uso, actividad significativa y economía. La instrumentación queda pendiente de decisiones y autorización expresa.
