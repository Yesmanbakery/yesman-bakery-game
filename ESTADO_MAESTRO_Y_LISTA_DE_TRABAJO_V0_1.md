# Estado maestro y lista de trabajo del proyecto — Bakery Dulce Linaje M&R V0.1

**Fecha de corte:** 22 de diciembre de 2026  
**Repositorio:** `Yesmanbakery/yesman-bakery-game`  
**Rama de este inventario:** `docs/catalogo-recetas-ficticias-v0-1`  
**Rama del preview de juego:** `fix/telegram-resource-feedback-visual-v2`  
**Commit del preview revisado:** `42a03ef8e2af8bf67fdafe22ec04995008ff2abc`  
**Estado:** inventario documental y técnico preliminar. No es una certificación integral de producción.

## 1. Para qué sirve este documento

Este es el punto de control del proyecto. Su propósito es evitar saltar de una tarea a otra, perder pendientes o confundir documentos de diseño con funciones realmente terminadas.

A partir de ahora cada etapa tendrá:
1. alcance definido;
2. entregables concretos;
3. revisión de coherencia;
4. pruebas adecuadas;
5. verificación del resultado;
6. estado actualizado en este inventario antes de empezar la siguiente etapa.

**Regla de avance:** no se abre una tarea nueva hasta cerrar la anterior o registrar explícitamente qué bloqueo impide cerrarla. Un documento escrito no convierte una función en implementada; una implementación sin pruebas tampoco se considera terminada.

## 2. Alcance y separación de proyectos

Este repositorio corresponde al **juego web Bakery Dulce Linaje M&R / Telegram Mini App**, una simulación ficticia de administración de panadería.

- No es el software comercial para administrar panaderías reales.
- La única receta real aportada para este juego es la mantecada.
- Las otras nueve recetas del catálogo son propuestas ficticias creadas para el juego.
- No importar el recetario de 14 fórmulas del otro proyecto ni mezclar sus costos, ingredientes o procesos.
- Las monedas internas son ficticias y no son COP ni PAN.
- PAN es un proyecto separado y futuro; no hay depósitos, retiros, pagos ni conexión de wallet habilitados en el juego.

## 3. Inventario del repositorio revisado

En la rama documental se inspeccionó el árbol Git completo:
- 224 entradas de árbol;
- 197 archivos versionados;
- 78 documentos Markdown;
- 38 archivos SQL;
- 36 archivos JavaScript;
- 13 archivos TypeScript;
- 11 archivos TSX;
- además de configuraciones, scripts, estilos, HTML y un recurso 3D.

El árbol no estaba truncado. Esto confirma el tamaño del repositorio en esa rama, no que cada archivo haya sido auditado línea por línea.

También se observaron **45 pull requests abiertos** en la consulta de GitHub; los resultados estaban marcados como borrador. Hay ramas y propuestas históricas de varias etapas visuales, frontend, backend y QA. No deben tratarse como 45 tareas vigentes: primero habrá que clasificarlas, identificar dependencias y descartar duplicaciones. No cerrar ni fusionar ninguna automáticamente.

## 4. Escala de estados

- **HECHO — DOCUMENTADO:** existe una especificación o análisis; no significa que esté programado.
- **IMPLEMENTADO EN RAMA:** hay código en una rama o PR, pero aún no está integrado en la rama principal.
- **CI VERIFICADA:** una ejecución identificada terminó correctamente; no sustituye pruebas reales en Telegram.
- **PRUEBA MANUAL CONFIRMADA:** existe confirmación de una prueba humana en el entorno indicado.
- **PENDIENTE DE VALIDAR:** falta una prueba o revisión necesaria.
- **NO INICIADO:** no hay implementación ni diseño suficiente.
- **BLOQUEADO / NO AUTORIZADO:** requiere decisión, acceso o autorización separada.

## 5. Estado general por áreas

### A. Identidad, alcance y visión del juego
**Estado: HECHO — DOCUMENTADO**

- Juego de simulación de una panadería propia por jugador.
- Experiencia principal prevista para Telegram Mini Apps y teléfonos.
- Progreso individual persistente en servidor como objetivo de arquitectura.
- Separación de la demo de navegador y el juego autenticado de Telegram.
- Separación de este juego frente al software comercial de panaderías.
- Reglas de no prometer ganancias, no depender de PAN y avanzar por etapas.

**Falta:** convertir el plan maestro antiguo en una hoja de ruta actualizada que refleje las diferencias entre demo local, preview y Mini App real. Este inventario inicia esa actualización, pero no reemplaza todos los documentos históricos.

### B. Prototipo web y experiencia visual
**Estado: IMPLEMENTADO EN RAMAS / PREVIEW DISPONIBLE; VALIDACIÓN DE LANZAMIENTO PENDIENTE**

- Existe una demo de navegador con partida local y reglas simplificadas.
- Existe un cliente separado para Telegram con llamadas al backend.
- Hay una dirección visual 3D de panadería y varias iteraciones de escena, cámara, mobiliario, personajes, animaciones y legibilidad.
- El usuario aprobó previamente la dirección visual y pidió no alterar la estética aprobada sin autorización.
- La rama de preview `fix/telegram-resource-feedback-visual-v2` está asociada al commit indicado arriba.
- En la revisión de GitHub de este corte, el commit `42a03ef...` tiene cuatro ejecuciones de Actions completadas con resultado `success`: validación de sandbox local WalletTg, build/publicación del prototipo web, validación de emulador upstream y pruebas de base de datos Supabase.

**Falta:**
- Mantener la estética aprobada sin cambios no solicitados.
- Prueba manual actualizada de rendimiento, encuadre y legibilidad en Android/Telegram sobre la versión exacta que se quiera abrir al público.
- Consolidar la cadena de PR visuales antiguos; varios siguen abiertos como borradores y no se deben asumir integrados.
- Confirmar en una revisión posterior el estado actual del deployment antes de declarar un preview listo. La CI exitosa no es, por sí sola, prueba de despliegue READY.

### C. Backend, identidad y persistencia
**Estado: IMPLEMENTADO EN RAMAS / CI DOCUMENTADA; INTEGRACIÓN Y PRUEBA REAL PENDIENTES**

La documentación y el código revisados describen:
- validación de identidad de Telegram mediante firma HMAC de `initData`;
- sesiones opacas y almacenamiento del hash del token;
- límites de frecuencia y límite de sesiones activas;
- billetera, inventario, recetas, producción, pedidos y ledger;
- operaciones económicas transaccionales, idempotencia y controles para evitar saldos negativos;
- funciones de servidor para compra de harina, producción y entrega de pedidos.

**Falta:**
- Revisar y cerrar de forma ordenada los PR de base de datos y frontend antes de cualquier integración.
- Preparar un entorno de prueba desechable y aislado.
- Probar el ciclo completo autenticado desde Telegram real con una instancia de prueba aprobada.
- Verificar persistencia entre dispositivos/sesiones y recuperación ante fallos.
- No conectar Supabase remoto, ejecutar migraciones remotas ni desplegar sin autorización específica.

### D. Producción, ingredientes, inventario y pedidos
**Estado: MVP DE PAN IMPLEMENTADO EN RAMAS; EXPANSIÓN MULTIPRODUCTO PENDIENTE**

Reglas actuales inspeccionadas para `BREAD_HOUSE`:
- lote de 2 kg de harina;
- costo operativo de 8 monedas;
- duración de 5 minutos;
- una unidad producida por lote;
- seis pedidos iniciales por jugador;
- recompensa de 25 monedas y 10 XP por entrega;
- reposición con reloj global de cuatro horas, hasta seis pedidos abiertos;
- cola máxima de seis trabajos activos, pero solo un trabajo en procesamiento a la vez;
- entrega transaccional que vincula pedido, lote e inventario y evita reutilizar lotes.

**Falta:**
- Definir y aprobar el catálogo final de productos.
- Resolver unidades de producción, presentación, inventario y abastecimiento de cada producto.
- Resolver recetas, ingredientes y costos bloqueantes.
- Recalcular márgenes y precios después de cerrar las fichas.
- Implementar y probar la producción multiingrediente y multiproducto en Telegram.
- Definir y probar cómo se asignan pedidos sin concentrarlos injustamente en el producto más rentable por minuto.
- No alterar la economía activa hasta aprobar el nuevo balance y su plan de migración.

### E. Catálogo de recetas
**Estado: BORRADOR DOCUMENTADO; NO APROBADO NI ACTIVO**

- Hay un catálogo de diez productos propuestos.
- La mantecada es la única receta real del juego.
- Los otros nueve productos son ficticios.
- Se han creado fichas, costeo preliminar, matrices de unidades y sensibilidad de costos.

**Falta:**
- Cotejar y aprobar las fichas de los nueve productos ficticios.
- Confirmar datos pendientes de la mantecada sin inventar equivalencias ni unidades.
- Resolver ingredientes, unidades de compra, unidades de consumo y rendimiento.
- Resolver presentaciones y empaques.
- Congelar una versión de catálogo coherente.
- Validar de nuevo costos y márgenes con datos de entrada revisados.
- Mantener desactivadas las recetas que no superen todos los bloqueos.

**Advertencia:** los valores de costeo y las recompensas de simulación son supuestos de juego, no precios de mercado confirmados ni balance final.

### F. Economía interna y marketplace
**Estado: AUDITORÍA DOCUMENTAL Y FUNDACIÓN TÉCNICA PARCIAL; BALANCE FINAL PENDIENTE**

Confirmado en el alcance de código inspeccionado:
- dotación inicial de 120 monedas;
- harina a 5 monedas/kg;
- costo operativo de 8 monedas por lote de pan;
- recompensa de 25 monedas por pedido inicial;
- XP separada de las monedas;
- marketplace de pan donde comprador y vendedor transfieren el mismo precio; comisión observada de 0%;
- el marketplace redistribuye saldo, no crea ingresos agregados para el sistema.

**Falta:**
- Validar el balance con todas las recetas y costos aprobados.
- Definir sumideros útiles, voluntarios y transparentes solo cuando exista una utilidad real para el jugador.
- Medir concentración de saldo, emisión, gastos, actividad y comportamiento de mercado.
- Ampliar el marketplace a productos y presentaciones solo después de aprobar unidades, inventario y seguridad.
- Completar pruebas de concurrencia, cancelación, rollback e idempotencia en entorno desechable.
- No introducir comisiones o cargos artificiales para destruir monedas.

### G. Progresión, niveles, mejoras, personal y misiones
**Estado: DISEÑO DOCUMENTADO Y PROGRESIÓN XP PARCIAL; SISTEMAS COMPLETOS PENDIENTES**

- Existe XP de servidor por entregas en el alcance inspeccionado.
- Hay propuestas de progresión hasta nivel 100 y documentos de desbloqueos.
- La demo de navegador contiene algunas mecánicas locales de misiones/mejoras, pero no debe confundirse con sistemas ya habilitados en Telegram.

**Falta:**
- Conciliar la curva de XP, ritmo de niveles y transición de jugadores existentes.
- Aprobar qué desbloquea cada nivel.
- Diseñar e implementar mejoras de hornos/equipos en servidor.
- Diseñar e implementar personal/empleados y sus límites.
- Definir misiones persistentes, criterios de reclamación e idempotencia.
- Probar que las ventajas no rompan el equilibrio económico ni obliguen a jugar continuamente.

### H. Comunidad, eventos y temporadas
**Estado: PRINCIPIOS Y PLAN DE COMUNIDAD DOCUMENTADOS; OPERACIÓN NO INICIADA**

Ya existe un plan de construcción comunitaria con:
- canal de anuncios;
- grupo de conversación y ayuda;
- recepción de sugerencias y errores;
- bienvenida y seguridad;
- moderación, apelaciones y transparencia;
- indicadores de salud comunitaria;
- apertura gradual y voluntaria.

**Falta:**
- Confirmar si ya existen canales oficiales y quién los administra.
- Aprobar reglas, responsables y capacidad de moderación.
- Diseñar el programa de eventos y temporadas.
- Diseñar el calendario y formatos de participación.
- Preparar mensajes oficiales y onboarding.
- Hacer un piloto pequeño y medirlo antes de abrir ampliamente.

**Importante:** no se han creado grupos, canales, bots, eventos ni premios mediante este trabajo documental.

### I. Recompensas y fondo de comunidad
**Estado: PROPUESTA DOCUMENTADA; SIN PRESUPUESTO NI PREMIOS ACTIVOS**

Se diseñó una escalera de valor: progreso interno, reputación, eventos, contribuciones con acuerdos y, mucho más adelante, posibles beneficios vinculados a PAN.

**Falta:**
- Definir responsable y jurisdicciones.
- Contar con ingresos externos cobrados y presupuesto disponible antes de ofrecer premios externos.
- Definir reglas, elegibilidad, controles y apelaciones.
- Revisar obligaciones legales, fiscales, laborales y de privacidad.
- No fijar un porcentaje de fondo comunitario sin estados financieros y reservas reales.

### J. Medición, analítica y retención
**Estado: AUDITORÍA Y DISEÑO MÍNIMO DOCUMENTADOS; INSTRUMENTACIÓN NUEVA NO IMPLEMENTADA**

- Hay registros transaccionales para parte de la actividad económica.
- Existe tabla de sesiones; la columna `last_used_at` no se observó actualizada en el flujo revisado.
- Se definieron por separado aperturas y actividad significativa, así como retención D1/D7/D30.
- Se recomendó no registrar pulsos constantes ni segundos conectados.

**Falta:**
- Validar localmente consultas agregadas y conciliación de fuentes.
- Elegir si basta un agregado diario de aperturas.
- Definir retención, privacidad y acceso.
- Aprobar cualquier instrumentación antes de implementarla.
- No conectar Supabase remoto ni recopilar datos nuevos en esta etapa.

### K. Seguridad y protección contra abuso
**Estado: CONTROLES BÁSICOS IMPLEMENTADOS EN RAMAS; REVISIÓN Y PRUEBAS COMPLETAS PENDIENTES**

- Se describen validación de Telegram, sesiones, rate limits, permisos del servidor, ledger e idempotencia.
- Hay políticas y documentos de cuentas/uso justo.
- PR #58 propone restringir permisos de ejecución de un helper automático de RLS y probarlo en un entorno local desechable.

**Falta:**
- Revisar PR #58 y confirmar sus pruebas en el contexto correcto.
- Completar revisión de permisos, políticas RLS y límites globales/IP.
- Verificar la limpieza programada de sesiones y rate limits; la limpieza está descrita como implementada, pero el programador automático sigue pendiente.
- Hacer pruebas de abuso, multicuentas, reintentos, concurrencia y recuperación.
- Revisar privacidad, retención y procedimientos de apelación.

### L. PAN y economía externa
**Estado: ARQUITECTURA Y SALVAGUARDAS DOCUMENTADAS; INTEGRACIÓN FINANCIERA NO INICIADA**

- PAN está separado de monedas y bienes virtuales.
- No se observó wallet conectada, depósito, retiro, pago ni circulación activa de PAN.
- Se definieron puertas económicas, operativas, de liquidez, seguridad y legales para una eventual evaluación.

**Falta:** demostrar utilidad, ingresos externos, reservas, liquidez, auditoría, cumplimiento legal y capacidad operativa. No es una tarea de la fase actual y no debe activarse por alcanzar una cantidad de usuarios.

### M. Pruebas, staging y lanzamiento
**Estado: CI PARCIALMENTE VERIFICADA; PRUEBA INTEGRAL Y LANZAMIENTO PENDIENTES**

- El commit del preview revisado tiene cuatro ejecuciones de Actions exitosas.
- La documentación de QA separa pruebas automatizadas de pruebas manuales.
- El README indica que los PR principales siguen en borrador y no se han fusionado en `main`.
- No hay confirmación en este inventario de un entorno remoto de producción configurado.

**Falta:**
- Elegir y revisar una rama de integración temporal.
- Preparar staging aislado y de bajo costo.
- Ejecutar pruebas de extremo a extremo desde Telegram real.
- Probar persistencia, concurrencia, seguridad, rendimiento y recuperación.
- Resolver fallos y obtener aceptación manual.
- Hacer revisión final de despliegue.
- Solo con aprobación explícita, decidir merge o despliegue; no se autoriza aquí.

## 6. Estado de pull requests que requieren atención especial

La consulta de GitHub encontró 45 PR abiertos, todos mostrados como borrador en los resultados. Esta lista no equivale a una aprobación para fusionar o cerrar.

| PR | Estado observado | Tratamiento |
|---|---|---|
| #56 — feedback de producción y pedidos | Abierto, borrador; head `fix/telegram-resource-feedback-visual-v2`, commit `42a03ef...` | Preview de referencia. Revisar y probar; no mergear todavía. |
| #59 — catálogo expandido | Abierto, borrador; head `feat/recipe-catalog-expansion-v1` | **Aislado y bloqueado:** contiene el recetario de 14 fórmulas del otro proyecto. No integrar, no usar como fuente del juego y no modificar sin decisión expresa. |
| #58 — permisos del helper RLS | Abierto, borrador | Revisar como tarea de seguridad separada; sus pruebas locales no certifican ACL remotas. |
| #54 y cadena visual anterior | Abiertos, borradores | Antecedentes de la rama de preview; no asumir que cada PR debe fusionarse por separado. Revisar la historia antes de cualquier integración. |
| #1–#3, #15–#16, #25–#26 y otros PR antiguos | Abiertos, borradores | Material de backend, frontend, QA y demo. Clasificar dependencias y duplicaciones antes de decidir su destino. |

**Regla:** no hacer merge, cerrar PR, cambiar ramas activas ni tocar el PR #59 como parte de esta auditoría.

## 7. Orden obligatorio de trabajo restante

Este orden evita construir funciones sobre decisiones todavía abiertas.

### Etapa 1 — Cerrar inventario y gobierno del proyecto
- [x] Inspeccionar el árbol versionado de la rama documental.
- [x] Revisar el plan maestro, README, mapa económico, catálogo, asignación de pedidos y plan comunitario.
- [x] Registrar qué está documentado, implementado, probado y pendiente.
- [x] Registrar los PR que requieren cuidado especial.
- [ ] Revisar y aprobar este inventario como referencia única de estado.
- [ ] Clasificar los 45 PR abiertos en activos, históricos, duplicados, bloqueados o descartables.

### Etapa 2 — Cerrar el diseño del juego antes de programar expansión
- [ ] Aprobar catálogo y fichas de productos.
- [ ] Cerrar unidades, rendimiento, presentaciones y abastecimiento.
- [ ] Recalcular costos, tiempos, precios y márgenes.
- [ ] Recalcular de forma reproducible las simulaciones de pedidos; no usar como prueba las cifras sintéticas que no hayan sido ejecutadas independientemente.
- [ ] Aprobar el modelo de asignación de pedidos y sus reglas de equidad.
- [ ] Cerrar la progresión y desbloqueos que dependan de productos y economía.

### Etapa 3 — Cerrar contrato técnico de expansión
- [ ] Completar el contrato de producción multiingrediente y multiproducto.
- [ ] Cerrar API, migración aditiva, unidades y reservas.
- [ ] Completar matriz de pruebas y reconciliación.
- [ ] Revisar compatibilidad histórica de `BREAD_HOUSE`.
- [ ] Preparar implementación solo en rama aislada, sin tocar el preview estable.

### Etapa 4 — Implementar y validar el ciclo de juego ampliado
- [ ] Implementar catálogo aprobado y producción.
- [ ] Implementar inventario y abastecimiento.
- [ ] Implementar pedidos y asignación.
- [ ] Implementar marketplace multiproducto si supera las pruebas.
- [ ] Probar idempotencia, concurrencia, rollback y límites.
- [ ] Completar pruebas manuales en entorno de Telegram aislado.

### Etapa 5 — Progresión y contenido de largo plazo
- [ ] Integrar niveles y desbloqueos aprobados.
- [ ] Integrar mejoras y personal.
- [ ] Integrar misiones persistentes.
- [ ] Probar equilibrio para jugadores ocasionales, regulares y frecuentes.

### Etapa 6 — Comunidad y temporadas
- [ ] Aprobar estructura, reglas y responsables.
- [ ] Diseñar eventos y temporadas.
- [ ] Preparar onboarding, anuncios y soporte.
- [ ] Ejecutar un piloto pequeño.
- [ ] Evaluar participación, retorno, equidad y carga de moderación.

### Etapa 7 — Medición y sostenibilidad
- [ ] Validar analítica mínima local.
- [ ] Aprobar privacidad y retención.
- [ ] Medir actividad y economía con datos suficientes.
- [ ] Revisar recompensas externas solo si hay fondos reales reservados.
- [ ] Mantener PAN fuera hasta cumplir sus puertas independientes.

### Etapa 8 — Preparación de lanzamiento
- [ ] Resolver seguridad, staging, QA y pruebas reales.
- [ ] Aceptación final de la experiencia móvil/Telegram.
- [ ] Revisar costos operativos y soporte.
- [ ] Presentar decisión de lanzamiento por separado.
- [ ] Merge y producción solo con aprobación explícita.

## 8. Trabajo de inventario completado y verificación

Completado:
- árbol Git completo de la rama documental inspeccionado, sin truncamiento;
- conteo de archivos y documentos registrado;
- README y plan maestro consultados;
- áreas funcionales clasificadas por estado;
- inventario actualizado con los 45 PR abiertos y su relación de ramas;
- CI del commit de preview `42a03ef...`: cuatro ejecuciones completadas con `success`;
- CI del PR #58: ejecución de base de datos completada con `success`;
- CI del PR #59: build y pruebas de base de datos completadas con `success`, pero el PR sigue bloqueado por mezclar fórmulas del proyecto comercial ajeno a este juego.

No se hizo merge, cierre de PR, despliegue, migración remota, conexión a Supabase remoto, cambio de código activo, creación de canales comunitarios, eventos, premios, wallets ni operaciones PAN.

## 9. Siguiente tarea obligatoria

La Etapa 1 (inventario y gobierno de ramas) queda **documentalmente clasificada**, pero no autoriza limpieza ni integración automática. La siguiente tarea es cerrar el diseño del juego: catálogo correcto (mantecada real + recetas ficticias aprobadas), unidades, presentaciones, abastecimiento, costos, simulaciones económicas y reglas de asignación de pedidos. No comenzar eventos/temporadas todavía; corresponden a una etapa posterior.

**Conclusión:** existen fundamentos técnicos, demo, preview y diseño documentado. El juego completo todavía no está terminado. Las brechas principales son cerrar el diseño de productos/economía, completar el contrato técnico multiingrediente/multiproducto, implementar y probar el ciclo ampliado, progresión, comunidad, medición, QA y staging.

## 10. Clasificación detallada de los 45 PR abiertos — corte 23 dic 2026

La consulta directa de GitHub devuelve 45 PR abiertos; los 45 están en estado `open` y `draft=true`. La tabla clasifica su función y el tratamiento recomendado. La clasificación no equivale a aprobar cambios ni a demostrar que todos los commits estén presentes en el preview.

| PR | Tema | Rama base → rama propuesta | Clasificación y tratamiento |
|---:|---|---|---|
| #1 | Esquema económico y backend inicial | `main` → `backend/schema-foundation` | Fundación backend. CI de build y base de datos pasó en su SHA. Mantener como base histórica pendiente de revisión e integración controlada; no mergear a `main`. |
| #2 | Cliente Telegram Mini App | `main` → `frontend/telegram-shell` | Fundación frontend. Build CI pasó en su SHA. Dependiente del backend y configuración de staging; mantener aislado. |
| #3 | Checklist de preparación Telegram | `main` → `docs/deployment-readiness` | Documentación QA/staging. Base de los documentos de preparación; conservar como referencia, no integrar sin revisión documental. |
| #8 | Progreso y cuenta regresiva de producción | `frontend/telegram-shell` → `frontend/production-progress-v2` | Feature dependiente de #2. No tratar como lista para integración; revisar si su funcionalidad está superada por la implementación actual. |
| #9 | Diseño de progresión y mejoras | `docs/deployment-readiness` → `design/progression-system` | Diseño de progresión. Provisional; consolidar con los documentos económicos actuales antes de implementar. |
| #10 | XP del jugador en servidor | `backend/schema-foundation` → `backend/progression-xp-v1` | Backend de progresión. Dependiente de #1; existe XP en el backend actual según auditoría, pero esta rama antigua no debe integrarse sin comparación de commits. |
| #11 | Visualización de nivel y XP | `frontend/telegram-shell` → `frontend/progression-display-v1` | Frontend dependiente de #2 y #10. Comparar con la rama actual; no integrar en paralelo. |
| #12 | Balance de primera mejora de horno | `design/progression-system` → `design/upgrade-balance-v1` | Simulación de diseño. Valores hipotéticos, no aprobados; conservar como referencia y recalcular con el modelo económico vigente. |
| #13 | Ritmo de progresión XP | `design/progression-system` → `design/xp-pace-analysis` | Simulación de diseño. Supuestos provisionales; recalcular después de cerrar pedidos y actividad. |
| #14 | Arquitectura segura de mejoras | `design/progression-system` → `design/upgrade-technical-spec-v1` | Especificación técnica documental. Útil como referencia; actualizar después de aprobar reglas y costos. |
| #15 | Manual QA del juego | `main` → `qa/full-gameplay-test-plan-v1` | QA documental. Conservar y reconciliar con el plan de pruebas maestro actual. |
| #16 | Guía de staging seguro | `main` → `qa/staging-environment-runbook-v1` | QA/staging documental. Conservar; no ejecutar configuración ni conectar servicios remotos sin aprobación específica. |
| #25 | Demo interactiva de navegador | `integration/validation-target-v1` → `integration/playable-bakery-v1` | Prototipo de navegador local. Rama histórica distinta del juego autenticado Telegram; no confundir ni usar como estado real del backend. |
| #26 | Informe de prueba manual de demo | `integration/playable-bakery-v1` → `docs/manual-playtest-findings-v1` | Documentación histórica de la demo. Conservar como evidencia contextual, no como aceptación del juego Telegram. |
| #27 | Navegación y feedback de demo | `integration/playable-bakery-v1` → `fix/ux-navigation-feedback-v1` | UX de demo antigua. No integrar en la rama Telegram ni modificar la estética aprobada. |
| #28 | Contadores y feedback de demo | `integration/playable-bakery-v1` → `fix/progress-and-feedback-v1` | UX de demo antigua. Comparar solo si una necesidad actual lo requiere; no integrar en paralelo. |
| #29 | Renovación visual fase 1 | `fix/progress-and-feedback-v1` → `design/visual-renewal-phase-1` | Inicio de cadena visual 3D antigua. Referencia histórica; no reabrir ni sustituir la estética aprobada. |
| #30 | Escena 3D de panadería | `design/visual-renewal-phase-1` → `design/true-3d-bakery-scene-v1` | Cadena visual histórica. No integrar por separado. |
| #31 | Horno rotatorio, fuego y mascota | `design/true-3d-bakery-scene-v1` → `design/animated-rotary-oven-v1` | Cadena visual histórica. No integrar por separado. |
| #32 | Mundo 3D ampliado | `design/animated-rotary-oven-v1` → `design/immersive-bakery-world-v2` | Cadena visual histórica. No integrar por separado. |
| #33 | Colores y atmósfera | `design/immersive-bakery-world-v2` → `design/vibrant-living-bakery-v3` | Cadena visual histórica. No integrar por separado. |
| #34 | Café ilustrado con personal | `design/vibrant-living-bakery-v3` → `design/illustrated-bakery-world-v4` | Cadena visual histórica. No integrar por separado. |
| #35 | Ciclos de trabajo y horno | `design/illustrated-bakery-world-v4` → `gameplay/animated-bakery-actions-v5` | Animación de demo/escena. No confundir con producción autoritativa del backend. |
| #36 | Atención al cliente y entrega animada | `gameplay/animated-bakery-actions-v5` → `gameplay/animated-customer-service-v6` | Animación de demo/escena. No integrar como lógica de pedidos. |
| #37 | Visitantes y stock visible | `gameplay/animated-customer-service-v6` → `gameplay/live-bakery-stock-v7` | Simulación visual. No equivale a inventario real persistente. |
| #38 | Contador de pedidos sobre caja | `gameplay/live-bakery-stock-v7` → `gameplay/live-order-counter-v8` | Fin de cadena de demo/escena. Mantener como antecedente; no asumir que es contador backend. |
| #39 | Pipeline de personajes Mixamo | `gameplay/live-order-counter-v8` → `docs/mixamo-character-integration-v1` | Documentación de assets. Conservar solo si se decide retomar personajes externos. |
| #40 | Cargador FBX Mixamo | `gameplay/live-order-counter-v8` → `integration/mixamo-fbx-loader-v1` | Integración técnica opcional. Requiere assets FBX reales y pruebas; no está aprobada para la escena vigente. |
| #41 | Pausar render 3D en segundo plano | `integration/mixamo-fbx-loader-v1` → `performance/pause-3d-when-hidden-v1` | Optimización de escena. Validación real en Android pendiente; candidata solo si se retoma esa cadena visual. |
| #42 | Resiliencia ante clips Mixamo fallidos | `performance/pause-3d-when-hidden-v1` → `fix/mixamo-optional-animation-resilience-v1` | Corrección de cargador. Requiere assets reales y pruebas; mantener aislada. |
| #43 | Animaciones Mixamo de visitantes | `fix/mixamo-optional-animation-resilience-v1` → `integration/mixamo-visitor-actor-v1` | Integración visual dependiente de FBX reales. No aprobar hasta disponer de assets y validar rendimiento móvil. |
| #44 | Horno GLB opcional | `integration/mixamo-visitor-actor-v1` → `integration/mint-oven-glb-v1` | Asset externo pendiente de URL/archivo real. El PR indica que el GLB no está alojado; no es funcionalmente aceptable todavía. |
| #45 | Zoom móvil de escena | `integration/mint-oven-glb-v1` → `fix/mobile-bakery-zoom-v1` | Control visual de cámara. Parte de la cadena visual antigua; no integrar aislado. |
| #46 | Visibilidad, encuadre y color | `fix/mobile-bakery-zoom-v1` → `fix/bakery-scene-framing-color-v1` | Corrección visual de cadena antigua; no reabrir contra la estética aprobada. |
| #47 | Dirección visual acogedora | `fix/bakery-scene-framing-color-v1` → `visual/cozy-bakery-coffeegarden-v1` | Cadena visual antigua; referencia, no tarea activa. |
| #48 | Asientos de cafetería | `visual/cozy-bakery-coffeegarden-v1` → `visual/cozy-bakery-seating-polish-v1` | Cadena visual antigua; referencia, no tarea activa. |
| #49 | Contraste de textos | `visual/cozy-bakery-seating-polish-v1` → `visual/bakery-contrast-fix-v1` | Cadena visual antigua; no aplicar sin solicitud explícita. |
| #50 | Pizarra de menú | `visual/bakery-contrast-fix-v1` → `visual/bakery-menu-board-v1` | Cadena visual antigua; referencia, no tarea activa. |
| #51 | Movimiento libre de cámara | `visual/bakery-menu-board-v1` → `fix/bakery-camera-pan-v1` | Cadena visual antigua; no integrar aislado. |
| #52 | Rediseño menú y horno | `fix/bakery-camera-pan-v1` → `visual/bakery-menu-oven-redesign-v1` | Cadena visual antigua; no sustituir visual aprobado. |
| #53 | Contraste de monedas | `visual/bakery-menu-oven-redesign-v1` → `fix/store-coin-contrast-and-ui-audit-v1` | Antecedente visual/UX de la cadena que llega a #54. No cherry-pick aislado. |
| #54 | Separación estantería y plantas | `fix/store-coin-contrast-and-ui-audit-v1` → `fix/bakery-shelf-plant-clearance-v1` | Antecedente inmediato de la rama preview. La rama actual #56 toma esta rama como base; no integrar #54 por separado ni modificar la escena aprobada. |
| #56 | Feedback de producción y pedidos | `fix/bakery-shelf-plant-clearance-v1` → `fix/telegram-resource-feedback-visual-v2` | Rama de preview vigente. Su SHA `42a03ef...` tiene cuatro workflows CI completados con `success` y el preview previamente verificado `READY`. Mantener como referencia estable; PR sigue draft y no mergear. |
| #58 | Restringir permisos del helper RLS | `fix/bakery-shelf-plant-clearance-v1` → `test/restrict-rls-auto-enable-ci` | QA/seguridad candidata para revisión controlada. CI de base de datos pasó; no demuestra ACL remota ni autoriza migración hosted. Mantener aislada hasta revisar diferencias y rollback. |
| #59 | Catálogo ampliado de recetas | `fix/telegram-resource-feedback-visual-v2` → `feat/recipe-catalog-expansion-v1` | **Bloqueado: no integrar.** Contiene 14 fórmulas del recetario comercial ajeno a este juego. Sus checks de build y base de datos pasaron, pero el éxito técnico no corrige la mezcla de proyectos. Mantener fuera del juego y no reutilizar su catálogo. |

### Resumen de tratamiento
- **Rama vigente:** #56. No mergear; conservar el preview actual.
- **Seguridad pendiente de revisión aislada:** #58. CI local aprobada, pero no aplicar migración remota.
- **Bloqueado por contaminación de proyecto:** #59. No integrar ni reutilizar sus fórmulas.
- **Fundaciones backend/frontend y documentación de staging:** #1–#3, #8–#16. Requieren reconciliación con el código actual antes de cualquier integración.
- **Prototipo de navegador y su cadena visual/gameplay:** #25–#54. Mayoritariamente históricos o dependientes; no mezclar con la Mini App Telegram ni reabrir visuales aprobados.
- **Assets/personajes externos:** #39–#44. Opcionales y pendientes de archivos reales, pruebas de rendimiento y decisión visual.

**Límite de esta clasificación:** se contrastaron estado, títulos, descripciones, ramas base/head y CI de los commits clave. No se realizó diff exhaustivo archivo por archivo de los 45 PR, ni comparación completa de ancestros para certificar que cada cambio esté contenido en el preview. Por eso ninguna fila autoriza merge, cierre, cherry-pick o eliminación de ramas.

## Actualización de avance — 23 de diciembre de 2026

- El usuario confirmó conservar los nueve productos ficticios como candidatos del catálogo. No aprobó todavía sus fichas, cantidades, rendimientos, costos, precios, unidades ni reglas de pedido.
- Se actualizó el catálogo maestro y la matriz de reconciliación para reflejar esa distinción.
- Se registraron propuestas no aprobadas para evitar colisiones con BREAD_HOUSE, unificar la ficha de galletas, tratar el aceite de churros sin doble conteo, representar brazo de reina y torta por porciones, mantener mantecada bloqueada mientras falten datos y contabilizar empaque de vasitos.
- No se modificó código, rama del preview, partida, economía activa, CI, despliegue ni Supabase remoto.

**Siguiente sub-tarea:** revisar y cerrar el modelo de costos ficticios (especialmente esencia y costos operativos) sin confundirlo con precios reales en COP. Después se simularán pedidos mixtos y perfiles de actividad antes de congelar las reglas.

## Actualización de avance — auditoría del costeo ganar-ganar — 23 de diciembre de 2026

- Se revisaron el catálogo maestro, el costeo consolidado V0.2, el costeo interno preliminar, el análisis por unidad y la sensibilidad de esencia.
- La comprobación independiente no encontró errores aritméticos materiales en las multiplicaciones y sumas publicadas; se identificaron diferencias menores de presentación por redondeo.
- Se documentó que el margen fijo aproximado de +7 monedas por lote no equivale a una recompensa equilibrada: los lotes tienen rendimientos de 12 a 92 unidades y tiempos de 5 a 15 minutos. El neto por minuto provisional varía de aproximadamente 0,53 a 1,42 monedas.
- Se registraron riesgos pendientes: precio ficticio de esencia dominante, costos operativos no medidos, posible doble conteo del aceite si no se separa de operación, empaque, merma, rendimiento y tratamiento de porciones de mantecada.
- Se creó `AUDITORIA_COSTEO_Y_CRITERIO_GANAR_GANAR_V0_1.md` con los principios de recuperación de costos, recompensa razonable y control de emisión global.
- Ningún precio, costo operativo, margen, receta ficticia o rendimiento queda aprobado. No se modificaron código, preview, partida, economía activa, PAN, Supabase remoto ni despliegue.
**Siguiente tarea:** comparar documentalmente tres modelos de recompensa (neto fijo por pedido, ajuste por tiempo/tamaño comercial y presupuesto global por periodo) bajo una demanda total constante; medir resultados para jugadores casuales, frecuentes e inactivos antes de proponer reglas.## Actualización de avance — comparación de modelos de recompensa — 23 de diciembre de 2026
- Se revisaron las simulaciones existentes de pedidos mixtos, actividad/inactividad, asignación de pedidos, especialización y reposición del tablero.
- Se compararon tres modelos de recompensa: neto fijo por pedido; neto proporcional al tiempo; presupuesto neto fijo para un bloque de seis pedidos distribuido por tiempo.
- En tres mezclas de seis pedidos, el neto fijo genera aproximadamente 44,50 🪙 en cada mezcla; el modelo proporcional al tiempo genera entre 35,00 y 50,83 🪙; el presupuesto por bloque conserva 44,50 🪙, pero el pago por pedido depende de la composición de la cesta.
- Se detectó que el presupuesto por bloque no controla por sí solo la emisión a lo largo del tiempo; para un límite diario habría que cambiar y aprobar expresamente la regla actual. Se mantiene la distinción entre seis espacios simultáneos y un supuesto límite diario.
- Se documentó que ninguno de los tres modelos puede aprobarse todavía: los tiempos/rendimientos ficticios y costos operativos siguen sin validación, y no debe penalizarse al jugador ocasional por periodos sin actividad.
- Nuevo documento: `SIMULACION_COMPARATIVA_MODELOS_RECOMPENSA_GANAR_GANAR_V0_1.md`.
- No se modificaron código, asignación activa, reloj de pedidos, partida, economía activa, PAN, Supabase remoto ni despliegue.

**Siguiente tarea:** preparar una simulación de perfiles casual, frecuente e intensivo que respete la reposición global real de cuatro horas, seis espacios simultáneos, producción secuencial y días sin actividad. El objetivo es medir la recompensa neta acumulada y la emisión sin inventar un límite diario.


## Actualización de avance — perfiles de actividad y emisión — 23 de diciembre de 2026

- Se preparó una simulación de 30 días respetando seis pedidos iniciales, seis espacios simultáneos, reloj global de cuatro horas, una reposición por consulta y producción secuencial.
- Perfiles hipotéticos: casual (20 días sin conexión, 10 activos, 1 visita/día: 10 reposiciones); frecuente (8 días sin conexión, 22 activos, 2 visitas/día: 44 reposiciones); intensivo (4 días sin conexión, 26 activos, 3 visitas/día: 78 reposiciones).
- Se separaron los seis pedidos iniciales `BREAD_HOUSE` de las reposiciones hipotéticas del futuro catálogo. La simulación no confunde seis espacios con un límite diario.
- Con el promedio preliminar de 8,9 minutos por lote, la producción secuencial acumulada estimada es 89, 392 y 694 minutos respectivamente; la carga media por día activo es 8,9, 17,8 y 26,7 minutos. Bajo los supuestos indicados, la producción no parece limitar estos perfiles.
- Se explicó el subsidio inicial: 12 kg de harina cubren los seis lotes iniciales `BREAD_HOUSE`; el +17 visible por lote usa harina gratuita y no equivale al +7 recurrente después de comprar harina.
- Nuevo documento: `SIMULACION_PERFILES_ACTIVIDAD_Y_EMISION_V0_1.md`.
- No se cambiaron reloj, pedidos, cola, código, partida, economía activa, PAN, Supabase remoto ni despliegue.

**Siguiente tarea documental:** revisar el conjunto de conclusiones y redactar una propuesta de balance preliminar que indique qué se puede conservar como principio, qué cifras deben seguir variables y qué datos bloquean la aprobación. No implementar ni activar productos.


## Actualización de avance — propuesta de balance preliminar — 23 de diciembre de 2026

- Se consolidaron los principios que pueden conservarse: recuperación transparente de costos, separación del subsidio inicial y la rentabilidad recurrente, inactividad sin deuda de pedidos, demanda global compartida, protección contra especialización, recompensa justa y medición conjunta de fuentes/sumideros.
- Se clasificaron como variables no aprobadas los precios internos, esencia, aceite, empaque, costos operativos, tiempos, rendimientos y neto objetivo.
- Se registraron los bloqueos específicos de mantecada, churros, vasitos, brazo de reina y torta sencilla.
- Se establecieron puertas de aprobación previas a cualquier implementación.
- Nuevo documento: `PROPUESTA_BALANCE_PRELIMINAR_GANAR_GANAR_V0_1.md`.
- La propuesta no aprueba ningún precio, receta, recompensa o límite nuevo y no modifica el juego activo.

**Siguiente tarea recomendada:** hacer una última revisión cruzada de los documentos de costeo, simulación y propuesta; corregir contradicciones de terminología o supuestos y dejar un único estado claro de qué está listo para decidir y qué sigue bloqueado. Después presentar al usuario una sola decisión concreta si realmente hace falta. No implementar todavía.


## Cierre de revisión cruzada del balance — 23 de diciembre de 2026

- Se contrastaron catálogo, costos, sensibilidad de esencia, simulaciones de pedidos mixtos, asignación, actividad, modelos de recompensa y propuesta ganar-ganar.
- Se confirmó que la aritmética de ingredientes publicada no presenta errores materiales; las cifras siguen siendo hipótesis y no validan precios ni recetas.
- Se aclaró que +7 por lote es solo un escenario, que seis espacios simultáneos no equivalen a seis pedidos diarios y que un presupuesto por bloque de seis no es un límite temporal de emisión.
- Se corrigió la premisa de la simulación de perfiles: la ventana de 30 días empieza después de completar los seis pedidos iniciales `BREAD_HOUSE` en la sesión de incorporación; las reposiciones son hipotéticas y posteriores.
- Se registraron como bloqueos: datos pendientes de mantecada, fichas/rendimientos ficticios, esencia, aceite, operación, empaque/merma, unidades de salida y precisión decimal monetaria.
- Nuevo documento: `REVISION_CRUZADA_BALANCE_GANAR_GANAR_V0_1.md`.
- No se modificó código, rama preview, pedidos activos, reloj, economía, partida, PAN, Supabase remoto ni despliegue.

**Resultado de esta fase:** diseño económico ordenado y documentado, pero no cerrado para implementación. El siguiente trabajo es una calibración por escenarios de esencia y operación, manteniendo todos los parámetros como variables y sin inventar precios reales.


## Actualización de avance — sensibilidad combinada de esencia y operación — 23 de diciembre de 2026

- Se comparó el costo total al combinar esencia a 5/10/15 🪙 por 10 ml con operación al 75/100/125 % del valor provisional.
- La mantecada es especialmente sensible: la variación de esencia cambia 60 🪙 por lote, mientras la prueba ±25 % de operación cambia 4 🪙.
- Galletas, brazo de reina, torta y vasitos también dependen materialmente del supuesto de esencia.
- Se aclaró que los rangos son escenarios matemáticos arbitrarios, no cotizaciones, intervalos probables ni precios aprobados.
- Nuevo documento: `SENSIBILIDAD_COMBINADA_ESENCIA_Y_OPERACION_V0_1.md`.
- No se cambiaron recetas, precios, costos activos, inventario, código ni despliegue.

**Siguiente decisión de diseño:** definir si la esencia se trata como un insumo ficticio común o si hay una razón demostrable para separar categorías. Antes de solicitar decisión, documentar el efecto sobre inventario, costos y simplicidad.


## Aclaración documental — vainilla y esencia de mantecada — 23 de diciembre de 2026

- La sensibilidad combinada confirma que la esencia es un parámetro de costo dominante, especialmente en mantecada.
- Se añadió una recomendación provisional: mantener «vainilla» de las recetas ficticias separada de «esencia de mantecada (tipo por confirmar)». El nombre real de la receta no autoriza a asumir que la esencia sea vainilla.
- El escenario de precios 5/10/15 🪙 por 10 ml para mantecada es únicamente sensibilidad matemática; no fija identidad, SKU, precio ni consumo.
- No se crea inventario nuevo ni se modifica ninguna receta o costo activo.
- Documento actualizado: `SENSIBILIDAD_COMBINADA_ESENCIA_Y_OPERACION_V0_1.md`.

**Siguiente paso:** cerrar la calibración documental de operación (qué incluye y qué excluye por producto), manteniendo aceite y empaque en una sola partida cada uno. No hace falta pedir al usuario que configure nada; la esencia de mantecada seguirá bloqueada hasta que haya dato suficiente.


## Actualización de avance — auditoría de operación y consumibles — 23 de diciembre de 2026

- Se comparó el costo operativo por minuto de las diez fichas; la relación provisional varía entre 0,80 y 1,60 monedas/minuto, sin desglose que explique las diferencias.
- Se propuso una frontera clara: ingredientes por cantidad física; aceite como consumible específico; vaso+tapa como empaque por unidad; operación sin duplicar consumibles; mano de obra del jugador fuera de un costo oculto; salarios futuros como partida separada.
- Para churros, la operación debe excluir expresamente los 4 🪙 de aceite imputado. Para vasitos, la operación debe excluir los 12 juegos de empaque.
- La operación de mantecada queda como escenario de juego sin desglosar, porque no se debe inventar un proceso real.
- Nuevo documento: `AUDITORIA_COSTO_OPERATIVO_Y_CONSUMIBLES_V0_1.md`.
- Ningún costo fue aprobado ni aplicado; no hubo cambios de código, economía activa, inventario o despliegue.

**Siguiente paso:** preparar la propuesta de parámetros que el usuario podrá revisar en una sola decisión: mantenerlos como hipótesis, reducir el alcance a productos con datos suficientes o pedir confirmación de los pocos datos bloqueantes. No solicitar datos todavía si la comparación puede completarse documentalmente.


## Actualización de avance — escenario máximo de emisión — 23 de diciembre de 2026

- Se amplió la simulación más allá de los perfiles de 1, 2 y 3 visitas diarias.
- Bajo el supuesto extremo de una reposición cada cuatro horas, espacio libre y pedido completado en cada ciclo, el máximo teórico es 6 reposiciones/día y 180 en 30 días.
- Con el promedio preliminar de 7,4161 🪙 netas y 8,9 minutos por lote, eso representa 1.334,90 🪙 netas y 1.602 minutos de producción por jugador en 30 días.
- Es un estrés matemático, no una regla configurada ni una predicción. El resultado muestra que el reloj de cuatro horas no basta para controlar la emisión agregada.
- Nuevo documento: `SIMULACION_ESCENARIO_MAXIMO_EMISION_V0_1.md`.
- Se añadió la referencia a la simulación de perfiles. No se cambió el backend, el reloj, los pedidos ni las recompensas.

**Conclusión de balance:** antes de habilitar más recetas se necesita medir emisión real y definir una salvaguarda que no castigue al jugador casual. El presupuesto de seis pedidos no controla por sí mismo la emisión a lo largo de múltiples bloques.


## Aclaración de emisión — ciclo activo frente al catálogo candidato — 23 de diciembre de 2026

- Se añadió al escenario de estrés la comparación separada con el BREAD_HOUSE activo: +7 🪙 netas recurrentes por pedido, hasta 1.260 🪙 por jugador en 30 días en el supuesto extremo de 180 entregas.
- El catálogo candidato, aún no aprobado, daría 1.334,90 🪙 en el mismo escenario usando el promedio matemático preliminar de 7,4161 🪙.
- Ambas cifras son máximos teóricos condicionados a liberar un espacio y completar un pedido en cada ciclo de cuatro horas; no son datos reales ni límites configurados.
- Se actualizó `PROPUESTA_BALANCE_PRELIMINAR_GANAR_GANAR_V0_1.md` para exigir una política de emisión antes de activar recetas nuevas, sin penalizar automáticamente la inactividad.


## Próximo punto de control — revisión de fichas antes de cualquier implementación

La fase de costeo y emisión queda documentada como análisis preliminar, no como balance aprobado.

Orden recomendado para el siguiente trabajo:
1. Preparar una revisión breve de las fichas ficticias que tienen conflictos con prototipos históricos: Pan de la casa y Galletas caseras.
2. Después revisar las fichas restantes por unidades, rendimientos, consumibles y presentación.
3. Mantener mantecada bloqueada hasta resolver sin inferencias la variante leche/agua y el dato de esencia aproximada.
4. Solo después de la aprobación explícita de fichas, cerrar el abastecimiento y el balance por lote.
5. No tocar la rama del preview, código activo, economía, partida, Supabase remoto, PAN ni despliegue.

**No se requiere ninguna acción técnica del usuario ahora.** La siguiente intervención del usuario solo será necesaria cuando haya una ficha concreta y resumida que deba aprobar o corregir.

## Actualización — revisión documental de Pan de la casa y Galletas (23 dic 2026)

Se creó `REVISION_FICHAS_PAN_CASA_Y_GALLETAS_V0_2.md` (commit inicial `8b7f583fe56bb940f4f894839d76832fd1b47792`; contenido verificado después de guardarse).

- **Pan de la casa:** ficha candidata 1.000 g de harina, ingredientes desglosados, 20 panes y 5 min de juego. Se mantiene separado del `BREAD_HOUSE` histórico (2.000 g, una unidad, 300 s y operación 8). Se detectó una contradicción textual en el catálogo: la lista detalla ingredientes, pero otra línea menciona «kit de masa básico». La revisión recomienda retirar esa referencia al kit y usar únicamente las seis líneas desglosadas. Código provisional recomendado en el nuevo documento: `BREAD_HOUSE_GAME_V1`; SKU `HOUSE_BREAD_PIECE`.
- **Galletas:** ficha candidata 500 g de harina, ingredientes desglosados, 20 galletas y 6 min. El prototipo histórico de 1 kg + kit queda solo como antecedente; no se suma el kit. Código provisional `COOKIES_HOME_V1`; SKU `HOME_COOKIE`.
- Costos simulados de referencia: Pan 15,905 monedas por lote; Galletas 19,881. Los precios de prueba y netos no están aprobados. El costo de vainilla depende de un supuesto ficticio.
- Ambas fichas requieren unidades `ml`, aún no admitidas por el esquema existente auditado, por lo que no están listas para activarse. También falta aprobación expresa de cantidades, rendimientos, tiempos y balance.
- No se tocó código, rama preview, economía activa, partida, pedidos, Supabase remoto, PAN, PR #59 ni despliegue. No se ejecutaron pruebas.

**Siguiente paso documental:** revisar Pan agridulce y Pan calentano con el mismo criterio. No se requiere acción técnica del usuario ahora.

## Actualización — propuesta integral de diez recetas y economía ganar-ganar (23 dic 2026)

Se creó `PROPUESTA_INTEGRAL_INTEGRACION_DIEZ_RECETAS_GANAR_GANAR_V0_1.md` (commit `65627962bc1828914868615c33e8233972c6df8f`; contenido verificado tras guardarse, 22.489 caracteres).

El documento consolida las diez recetas, sus salidas y decisiones recomendadas; estaciones de producción; unidades grams/ml/units; abastecimiento en paquetes; reservas multiingrediente atómicas; cola; pedidos; rotación; inventario por porciones; marketplace; progresión; métricas y puertas de prueba.

Principales criterios:
- No cambiar el `BREAD_HOUSE` histórico ni aumentar los seis pedidos abiertos o alterar el reloj de cuatro horas para añadir variedad.
- Mantener las galletas en ficha detallada de 500 g, sin sumar el kit histórico.
- Proponer salidas por porción para brazo de reina y torta; 12 vasitos con 12 juegos de empaque.
- Mantener churros con aceite imputado por lote hasta medir consumo, sin doble conteo.
- Mantener mantecada bloqueada por «leche/agua» y esencia aproximada.
- No aplicar +7 monedas netas por lote como regla universal; balancear por costo, rendimiento, unidad, tiempo, dificultad y telemetría.
- No ampliar marketplace hasta cerrar SKU y contrato de inventario.
- Incluir investigación pública de Unity, Game Developer, artículo académico y Lostgarden como metodología, no como validación numérica del juego.

**Estado:** propuesta integral documental, no aprobada ni implementada. No se tocó código, rama preview, partida, economía activa, Supabase remoto, PAN, PR #59, CI ni despliegue. No se ejecutaron pruebas.

**Siguiente trabajo:** continuar revisando las fichas restantes en orden: Pan agridulce y Pan calentano; luego Churros y Pan de queso; después Brazo de reina, Torta sencilla y Vasitos de crema. Consolidar unidades y economía después de resolver fichas. No se requiere acción técnica del usuario ahora.

## Actualización — revisión de Pan agridulce y Pan calentano (23 dic 2026)

Se creó `REVISION_FICHAS_PAN_AGRIDULCE_Y_CALENTANO_V0_2.md` (commit `2b0803b6a6a3b7eff0060a9fbcd58ca0c12bc668`).

- Pan agridulce: 1.000 g harina, 500 ml agua, 140 g azúcar, 80 g margarina, 12 g levadura, 15 g sal, 1 huevo; 20 unidades; 7 min. Costo interno simulado 17,578; neto de prueba 7,422.
- Pan calentano: 700 g harina de maíz precocida, 300 g harina trigo, 350 g queso, 450 ml leche, 80 g margarina, 2 huevos, 30 g azúcar, 12 g polvo, 8 g sal; 16 unidades; 8 min. Costo interno simulado 22,434; neto de prueba 7,566.
- Ambas fichas tienen ingredientes y rendimientos declarados; requieren aprobación, unidad ml, catálogo de insumos y validación de tiempos/costos. Los netos por lote parecidos no significan equilibrio por unidad o minuto.
- No se modificó código, rama preview, UI, partida, economía activa, pedidos, marketplace, Supabase remoto, PAN, PR #59 ni despliegue. No se ejecutaron pruebas.

**Siguiente revisión documental:** Churros y Pan de queso.


## Actualización documental — 23 de diciembre de 2026: churros y pan de queso

Se añadió `REVISION_FICHAS_CHURROS_Y_PAN_DE_QUESO_V0_2.md` a la rama documental.

- Churros: ficha ficticia de 20 unidades, 8 minutos; costo total simulado 16,548 🪙, precio de comparación 24 🪙 y neto aritmético 7,452 🪙. El aceite queda como costo imputado por lote, sin inventario medido, hasta definir consumo y evitar doble conteo.
- Pan de queso: ficha ficticia de 16 unidades, 8 minutos; costo total simulado 19,563 🪙, precio de comparación 27 🪙 y neto aritmético aproximado 7,44 🪙. Se identifican almidón de yuca y queso rallado como insumos que deben tener SKUs canónicos.
- Los dos productos muestran netos por minuto casi iguales en esta simulación (aprox. 0,93 🪙/min), pero no quedan aprobados: faltan abastecimiento, pruebas de pedidos mixtos, estación y validación de unidades.
- Se conserva el límite global de seis pedidos, la cola y las reglas actuales como supuestos de diseño; no se aumenta la demanda ni se modifica el juego.
- Sigue pendiente incorporar `ml` de forma aditiva y probarlo en entorno local aislado. No se ejecutó migración ni prueba remota.

**Siguiente trabajo:** revisión documental de brazo de reina, torta sencilla y vasitos de crema. No tocar código activo, preview, partida, economía activa, marketplace, PR #59, Supabase remoto, PAN ni despliegue.


## Actualización documental — 23 de diciembre de 2026: brazo de reina, torta y vasitos

Se añadió `REVISION_FICHAS_BRAZO_TORTA_Y_VASITOS_V0_2.md`.

- Brazo de reina: 1 rollo / 12 porciones, 12 minutos; costo simulado 25,170 🪙, precio comparador 33 🪙, neto aritmético 7,83 🪙 y neto aproximado 0,6525 🪙 por minuto.
- Torta sencilla: 1 torta / 12 porciones, 15 minutos; costo simulado 38,100 🪙, precio comparador 46 🪙, neto aritmético 7,90 🪙 y neto aproximado 0,5267 🪙 por minuto.
- Vasitos de crema: 12 vasitos, 10 minutos; costo simulado 30,660 🪙 incluyendo 12 juegos de vaso+tapa, precio comparador 38 🪙, neto aritmético 7,34 🪙 y neto aproximado 0,7340 🪙 por minuto.
- Se recomienda como diseño que brazo y torta generen 12 porciones inventariables por lote terminado, sin convertir cada porción en un trabajo separado. Sigue pendiente aprobación.
- Vasitos requiere descontar 12 juegos de empaque por lote. La galleta triturada necesita definir si se compra lista o se fabrica como producto intermedio. La esencia tiene un peso alto en el costo bajo el precio ficticio actual.
- No se aprobaron precios, costos, fichas ni recompensas. No se tocó código, preview, partida, economía activa, marketplace, PR #59, Supabase remoto, PAN ni despliegue.

**Siguiente paso:** consolidar las nueve recetas ficticias en una matriz comparativa, mostrar bloqueos comunes y preparar decisiones concretas de producto antes de una especificación técnica. La mantecada permanece bloqueada mientras sigan sin resolverse leche/agua, esencia aproximada y presentación del lote.



## Actualización — matriz comparativa de las nueve recetas ficticias — 23 de diciembre de 2026

Se creó y verificó `MATRIZ_COMPARATIVA_NUEVE_RECETAS_FICTICIAS_V0_1.md`.

- Consolida para las nueve recetas ficticias el rendimiento, tiempo, costo de ingredientes/consumibles, operación, costo total, precio comparador, neto por lote, neto por unidad y neto por minuto.
- La mantecada permanece excluida de la matriz y bloqueada como única receta real del proyecto.
- Se confirmó que el neto por lote de aproximadamente 7–8 monedas es un efecto de la fórmula comparadora `techo(costo + 7)`, no evidencia de equilibrio.
- El neto/minuto preliminar varía desde 0,5267 (torta sencilla) hasta 1,4190 (pan de la casa); por tanto, asignar pedidos libremente por rentabilidad podría incentivar especialización. Estas cifras siguen siendo hipótesis, no predicciones.
- La matriz identifica bloqueos de unidades `ml`, abastecimiento/SKUs, aceite de churros, empaques, galleta triturada, estaciones, presentaciones y precisión decimal.
- Recomendación documental: resolver primero bloqueos de estructura y consumibles; después simular pedidos mixtos y recompensas variables. No pedir todavía al usuario que elija precios o recompensas.
- No se modificó código, rama preview, UI, partida, economía activa, pedidos, marketplace, Supabase remoto, PAN, PR #59, CI ni despliegue. No se ejecutaron pruebas ni migraciones.

**Siguiente fase segura:** preparar una especificación documental de los bloqueos comunes de unidades/abastecimiento y de la medición necesaria para una simulación de pedidos mixtos. Mantener todas las nueve recetas como candidatas no aprobadas y no activas.


## Actualización — protocolo corregido de simulación — 23 de diciembre de 2026

Se creó `PROTOCOLO_SIMULACION_PEDIDOS_MIXTOS_NUEVE_RECETAS_V0_1.md` y se verificó en la rama documental.

- Corrige una simplificación de simulaciones anteriores: seis espacios abiertos no equivalen a seis pedidos diarios. El backend usa seis pedidos abiertos como capacidad, un reloj global de cuatro horas y como máximo una reposición materializada por consulta cuando hay espacio.
- Incluye el límite de seis trabajos activos y un solo trabajo procesándose a la vez.
- Separa los seis pedidos iniciales históricos `BREAD_HOUSE` del futuro tramo hipotético de recetas nuevas; no reinterpreta pedidos ni inventario histórico.
- Excluye expresamente la mantecada y contempla solo las nueve recetas ficticias.
- Define comparación de cinco modelos de asignación, perfiles sintéticos ocasional/regular/frecuente, horizontes de 7/30/90 días, escenarios de inactividad, abastecimiento, tablero lleno y cola ocupada.
- Exige medir compras reales de paquetes dentro del modelo, saldo e inventario por separado, neto recurrente después del abastecimiento, mediana/percentiles y concentración de recetas.
- La simulación todavía no se ejecutó. No se consultaron datos reales ni Supabase remoto. No se modificó código, preview, UI, partida, economía, pedidos, marketplace, PAN, PR #59 ni despliegue.

**Siguiente paso documental:** convertir los bloqueos de catálogo y abastecimiento en una tabla de decisiones con estado, dependencia y criterio de cierre. Después de cerrar esos datos se podrá ejecutar una simulación sintética reproducible. No activar recetas ni cambiar recompensas.


## Actualización — tabla de decisiones de catálogo y abastecimiento — 23 de diciembre de 2026

Se creó `TABLA_DECISIONES_BLOQUEOS_CATALOGO_ABASTECIMIENTO_V0_1.md` (commit `4aa542346a9a5ad37df43216a685b0bb254ca8ca`).

- Consolida 16 decisiones/bloqueos: aprobación de fichas; separación de BREAD_HOUSE histórico; unidad ml; catálogo canónico de insumos; paquetes de compra; aceite de churros; empaque y galleta triturada de vasitos; porciones de brazo/torta; estaciones y costos operativos; precisión monetaria; pedidos; asignación/desbloqueos; balance y pruebas locales.
- Distingue qué está definido documentalmente, qué está parcialmente definido, qué está bloqueado y qué tiene diseño técnico listo pero no implementado.
- Separa las decisiones de producto que requieren aprobación del usuario de las verificaciones técnicas/documentales que el asistente puede preparar.
- Orden de cierre: fichas y unidades de salida; SKU/unidades; presentaciones y consumibles; paquetes; costos; pedidos/progresión; simulación económica; pruebas locales aisladas.
- La tabla no aprueba ninguna receta, precio, costo, recompensa ni política. La mantecada queda excluida y separada.
- No se modificó código, rama preview, UI, partida, economía activa, pedidos, marketplace, PR #59, Supabase remoto, PAN, CI ni despliegue. No se ejecutaron pruebas ni migraciones.

**Siguiente trabajo documental recomendado:** reconciliar los códigos de insumo propuestos con el catálogo real del código y el esquema, identificando qué SKU ya existen y cuáles sí requieren alta futura. Mantener todas las recetas candidatas no activas.


## Actualización — reconciliación estática inicial de SKU y unidades — 23 de diciembre de 2026

Se amplió `TABLA_DECISIONES_BLOQUEOS_CATALOGO_ABASTECIMIENTO_V0_1.md` con evidencia acotada de las migraciones revisadas en `fix/telegram-resource-feedback-visual-v2`.

- Inventario inicial: la migración inspeccionada dota explícitamente `WHEAT_FLOUR` con 12.000 gramos.
- Receta de producción histórica: `BREAD_HOUSE` versión 1, 2.000 g de harina, salida de una unidad, operación 8 y duración 300 segundos.
- Inventario, ingredientes de receta y reservas restringen las unidades a `grams` y `units`; cantidades de ingredientes/reservas enteras. `ml` requiere extensión aditiva.
- Marketplace registra explícitamente `BREAD_HOUSE` como producto intercambiable en los archivos revisados.
- La reserva multiingrediente genérica ya tiene fundamento en el esquema, pero esto no demuestra que los nuevos SKU o recetas estén registrados.
- El alcance es estático y limitado a migraciones seleccionadas; no se declara que los demás SKU no existan en otras rutas del repositorio.
- No se modificó código ni base de datos; no se ejecutaron pruebas, migraciones ni consultas a Supabase remoto.

**Siguiente paso seguro:** completar la reconciliación de los SKU mediante búsqueda de seeds, catálogos y handlers relevantes en la rama estable, manteniendo la revisión solo de lectura. Después preparar el primer borrador de paquetes de abastecimiento, todavía sin fijar precios definitivos.


## Actualización — reconciliación de SKU y propuesta preliminar de abastecimiento — 23 de diciembre de 2026

Se creó `MATRIZ_RECONCILIACION_SKU_Y_PROPUESTA_PAQUETES_ABASTECIMIENTO_V0_1.md` (commit `7fa4eb1e0b88c72bd9b4ff8be8b99d60314c04ba`) y se amplió `TABLA_DECISIONES_BLOQUEOS_CATALOGO_ABASTECIMIENTO_V0_1.md` (commit de actualización `4eaf4c36e4b1af2edb6102cdc88eea14213db54f`).

- La lectura estática cubrió el árbol completo de 190 entradas del commit estable `42a03ef8e2af8bf67fdafe22ec04995008ff2abc`, además de migraciones, handlers, cliente Telegram, demo y tests relevantes.
- SKU operativo confirmado: `WHEAT_FLOUR`. Receta/producto backend confirmado: `BREAD_HOUSE` versión 1. Marketplace solo permite `BREAD_HOUSE`.
- Los códigos `COOKIE_BUTTER`, `COOKIE_SUGAR`, `TEST_COOKIE_FLOW` y `TEST_MULTI_INPUT` son fixtures SQL sintéticos; no deben convertirse en catálogo de jugadores.
- `COOKIES_HOME` aparece en demo local y como visualización en Telegram, pero el cliente Telegram actual envía `BREAD_HOUSE` versión 1 al endpoint de producción. No hay receta backend activa de galletas en las migraciones inspeccionadas.
- La compra actual solo abastece harina; no existe endpoint genérico de paquetes para los demás ingredientes.
- Se documentaron tamaños de paquete candidatos para simulación sin precios ni aprobación, y se comparó compra por insumo frente a kit de receta. Recomendación documental: compra por insumo como referencia de economía; kit opcional solo como onboarding, sin implementarlo todavía.
- La tabla maestra de decisiones pasó a 18 puntos, añadiendo compra genérica de ingredientes y separación entre demo, backend y fixtures.
- No se modificó código, rama preview, UI, partida, base de datos ni economía activa. No se consultó Supabase remoto, no se ejecutaron pruebas ni migraciones, no hubo merge ni despliegue.

**Siguiente fase segura:** convertir las cantidades candidatas de paquetes en escenarios de consumo y sobrantes por perfil de jugador, todavía sin asignar precios. Después podrá prepararse una propuesta de precios internos comparables, una vez que las fichas y los SKU se aprueben.


## Actualización — simulación de cobertura de paquetes — 23 de diciembre de 2026

Se creó `SIMULACION_COBERTURA_PAQUETES_UNO_LOTE_CADA_RECETA_V0_1.md` (commit `486c2eb283bc99386dada4588bf602bb28467c2e`) y se añadió su resultado a la tabla de decisiones.

- Escenario sintético: un lote de cada una de las nueve recetas ficticias; calcula demanda agregada, paquetes candidatos y sobrantes, sin precios ni rentabilidad.
- Harina: 4 × 1 kg dejan 20 g; 1 × 5 kg deja 1.020 g. Leche: 3 × 1 L dejan 570 ml. Huevos: 3 × 6 cubren 18 exactos.
- Fécula: 500 g dejan 380 g; almidón de yuca: 1 kg deja 400 g. El inventario sobrante se conserva en el escenario; no se simula caducidad/merma.
- Agua, aceite, esencia no identificada y azúcar pulverizada quedan pendientes de decisión y no se asigna paquete.
- No es simulación por perfiles, ni aprobación de tamaños, ni balance económico. Todas las cifras de paquete son propuestas internas sin precio.
- No se modificó código, rama preview, UI, partida, base de datos ni economía activa. No se consultó Supabase remoto ni se ejecutaron pruebas o migraciones.

**Siguiente paso:** preparar una simulación sintética de sobrantes persistentes para perfiles de actividad con supuestos explícitos, manteniendo los resultados como hipótesis hasta aprobar las fichas y las reglas de inventario.


## Actualización — perfiles sintéticos y sobrantes persistentes — 23 de diciembre de 2026

Se creó `SIMULACION_SOBRANTES_PERSISTENTES_PERFILES_ACTIVIDAD_V0_1.md` (commit `4a9bbcd954fda55641d84ce8fb8b7fc22a1bd3d4`) y se incorporó el resultado a la tabla de decisiones.

- Horizonte: nueve semanas. Mezcla neutral: un lote de cada una de las nueve recetas por ciclo de nueve lotes.
- Perfiles hipotéticos: ocasional 1 lote/semana (9 lotes); regular 3/semana (27); frecuente 9/semana (81).
- Sobrantes persisten y solo se considera el grant existente de 12 kg de harina. La harina inicial cubre ocasional y regular; el frecuente necesita 23,82 kg adicionales.
- Con paquetes de 1 kg, el frecuente compra 24 kg y termina con 180 g de harina. Con paquetes de 5 kg, compra 25 kg y termina con 1,18 kg.
- No se modela caducidad, precios, recompensas, pedidos, colas ni tiempo real. Los perfiles son hipótesis comparativas, no telemetría ni pronóstico.
- No se modificó código, rama preview, UI, partida, base de datos ni economía activa; no se consultó Supabase remoto ni se ejecutaron pruebas o migraciones.

**Siguiente fase:** comparar mezclas de especialización frente a mezcla neutral, porque los jugadores podrían no producir las nueve recetas por igual. Mantener todos los resultados como escenarios sintéticos y no aprobar precios ni recompensas.


## Actualización — especialización frente a variedad — 23 de diciembre de 2026

Se creó `SIMULACION_MEZCLAS_ESPECIALIZACION_VS_VARIEDAD_V0_1.md` (commit `f87977defbc66cc0483a0d5d85f7650664b85570`) y se incorporó a la tabla de decisiones.

- Compara Pan de casa, Galletas y Vasitos de crema como especializaciones frente a la mezcla neutral de nueve recetas, durante nueve semanas y con los mismos perfiles de actividad.
- El grant inicial de 12 kg de harina cubre 9 lotes de Pan de casa o 24 lotes de Galletas (con 12 kg exactos); no sirve para la especialización en Vasitos, que no consume harina en la ficha.
- Pan de casa regular (27 lotes) requiere 15 kg de harina adicionales; Galletas regular (27 lotes) requiere 1,5 kg de demanda adicional y compra 2 paquetes de 1 kg, quedando 500 g.
- Se documenta el riesgo de imponer cestas obligatorias y la necesidad de conservar sobrantes; kits opcionales no deben ocultar el inventario compartido.
- No se han fijado precios ni recompensas; no se han utilizado datos de jugadores ni se ha modificado código, preview, partida, base de datos o economía activa.

**Siguiente fase documental:** convertir estos hallazgos en opciones de abastecimiento inicial y elegibilidad de pedidos por receta, sin escoger todavía una política ni alterar el backend.


## Actualización — abastecimiento y elegibilidad de pedidos — 23 de diciembre de 2026

Se creó `PROPUESTA_OPCIONES_DOTACION_INICIAL_Y_ELEGIBILIDAD_PEDIDOS_V0_1.md` y se amplió `TABLA_DECISIONES_BLOQUEOS_CATALOGO_ABASTECIMIENTO_V0_1.md` con D-19 a D-21.

- La dirección de producto comunicada es mantener la compra de ingredientes individuales como vía principal, conservar la compra de harina existente y permitir kits opcionales. Los kits no deben ser obligatorios ni ocultar el inventario individual.
- La compra genérica de ingredientes y los kits siguen sin estar implementados; no se fijaron precios, tamaños ni composición definitiva.
- Se conserva como línea base la dotación existente: +120 monedas y 12 kg de harina por jugador, como apoyos separados. No se propone añadir una cesta inicial gratuita en esta fase.
- Se distingue elegibilidad de una receta por desbloqueo, existencia de rutas de abastecimiento y stock suficiente para producir ahora. La falta temporal de stock no equivale a receta bloqueada.
- Los pedidos nuevos solo deberían asignarse cuando la receta esté aprobada, desbloqueada, tenga SKU/unidades válidos y pueda abastecerse y producirse mediante flujos funcionales.
- Se mantienen intactas las reglas históricas de `BREAD_HOUSE`: seis pedidos iniciales, máximo seis abiertos, reloj global de cuatro horas y como máximo una reposición materializada por consulta.
- Las alternativas de dotación y los modelos de asignación siguen pendientes de simulación y aprobación. No se cambió código, UI, partida, preview, base de datos, economía activa ni Supabase remoto. No se ejecutaron pruebas o migraciones, no hubo merge ni despliegue, y no se tocó PAN ni PR #59.

**Siguiente paso seguro:** simular el acceso por especialización con compra individual frente a kits opcionales, manteniendo idéntico el presupuesto inicial y comparando sobrantes, compras necesarias y capacidad de recibir pedidos. No implementar hasta cerrar fichas, SKU, unidades y precios.


## Actualización — compra individual frente a kits por especialización — 23 de diciembre de 2026

Se creó `SIMULACION_COMPRA_INDIVIDUAL_VS_KITS_POR_ESPECIALIZACION_V0_1.md` (commit `861744cd03316e3c56cab5bfaa46391d4ba89964`) y se añadieron D-22 a D-24 a la tabla maestra.

- Se comparan tres modelos: compra individual, kit completo por receta y kit de reposición que acredita solo lo que falta en inventario.
- Se evaluaron tres especializaciones sintéticas: Pan de la casa, Galletas caseras y Vasitos de crema. Se conserva el grant actual de 120 monedas y 12 kg de harina como línea base, sin añadir grants.
- La compra individual sigue como sistema principal; los kits permanecen opcionales y deben acreditar los mismos SKU/unidades, sin ocultar ni duplicar inventario.
- El kit de reposición puede evitar volver a comprar ingredientes que el jugador ya tiene, pero requiere una operación transaccional protegida frente a compras/producción concurrentes.
- Sin precios aprobados de los nuevos SKU no es posible comparar gasto, saldo ni determinar qué cabe en 120 monedas. No se inventaron precios ni se estimó rentabilidad.
- La compra de harina existente, los pedidos históricos y el contrato de `BREAD_HOUSE` permanecen fuera de cambios.
- No se modificó código, UI, rama preview, partida, base de datos ni economía activa; no se consultó Supabase remoto ni se ejecutaron pruebas/migraciones. No hubo merge ni despliegue; no se tocó PAN ni PR #59.

**Siguiente trabajo documental:** preparar un inventario de decisiones mínimas de precio y unidades necesarias para poder ejecutar una comparación económica con presupuesto idéntico. No pedir ni fijar precios todavía; primero separar los SKU listos para costear de los bloqueados por identidad, unidad o presentación.


## Actualización — preparación de costeo de paquetes y kits — 23 de diciembre de 2026

Se creó `MATRIZ_PREPARACION_COSTEO_PAQUETES_Y_BLOQUEOS_V0_1.md` (commit `08a5c542241f505bc1df8011a85a337672681a06`) y se añadieron D-25 a D-27 a la tabla maestra.

- Se separó la harina, cuyo contrato de compra actual sí está confirmado, de los demás insumos candidatos que aún no tienen compra operativa.
- Se clasificaron ingredientes que pueden modelarse con hipótesis y bloqueos que impiden costeo fiable: soporte de ml; política de agua; galleta triturada; identidad de esencia de vasitos; azúcar pulverizada; aceite y presentación de vaso+tapa.
- Se definió la información mínima para comparar compras y kits: identidad de SKU, unidad canónica, presentación y precio interno por paquete, con redondeo documentado.
- No se inventaron precios ni se calculó gasto o rentabilidad. Sin precios aprobados no se puede afirmar qué cabe en la billetera de 120 monedas.
- Se conserva la línea base de 120 monedas y 12 kg de harina, sin ampliar dotación ni cambiar la compra existente.
- No se modificó código, UI, rama preview, partida, base de datos, economía activa ni Supabase remoto. No se ejecutaron pruebas ni migraciones, no hubo merge ni despliegue y no se tocó PAN ni PR #59.

**Siguiente trabajo seguro:** preparar una hoja de ruta de cierre por dependencias, separando decisiones de producto que requieren aprobación de las verificaciones técnicas que pueden prepararse después. Mantener precios y recompensas bloqueados hasta que las fichas y unidades estén aprobadas.


## Actualización — hoja de ruta priorizada y puertas de aprobación — 23 de diciembre de 2026

Se creó `HOJA_RUTA_PRIORIZADA_CIERRE_DISENO_ANTES_IMPLEMENTACION_V0_1.md` (commit `97952fe668c42d4639679dcbb89914d6f3443319`) y se amplió la tabla de decisiones con D-28 y D-29 (commit de tabla `d360ddd2782fe54b844eeae9ce494de182c22d5a`).

- Se ordenaron las dependencias: preservar el contrato actual; cerrar fichas; cerrar SKU/unidades; cerrar paquetes y kits; costear; definir elegibilidad/asignación de pedidos; cerrar balance; completar contrato técnico; y solo después evaluar implementación aislada.
- Se separaron las tareas documentales que pueden continuar sin decisiones nuevas de los puntos que requieren aprobación expresa.
- Se registraron bloqueos que impiden costear con rigor: unidades ml, política de agua, galleta triturada, esencia de vasitos, azúcar pulverizada, aceite y presentación vaso+tapa.
- Se establecieron criterios de equidad: compra individual suficiente, kits sin duplicación, sobrantes conservados, no sesgar por especialización y no asignar pedidos de recetas que no estén realmente abastecibles y producibles.
- La preferencia de abastecimiento se mantiene: compra individual como vía principal, harina existente sin cambios y kits opcionales. Los 120 monedas y 12 kg de harina siguen como grants separados de referencia.
- Precios, recompensas, recetas, grants, política de pedidos e implementación permanecen sin aprobar cuando corresponda.

**Siguiente paso seguro:** revisión cruzada de contradicciones entre fichas, SKU, paquetes y pedidos, documentando bloqueos concretos antes de proponer decisiones.

No se modificó código, UI, rama preview, partida, base de datos ni economía activa. No se consultó Supabase remoto, no se ejecutaron pruebas ni migraciones, no hubo merge ni despliegue; no se tocó PAN ni PR #59.


## Actualización — revisión cruzada de contradicciones — 23 de diciembre de 2026

Se creó `REVISION_CRUZADA_CONTRADICCIONES_FICHAS_SKU_PEDIDOS_V0_1.md` (commit `394ed79c7ebc4f292b9f970215092d9431b1c73b`) y se añadieron D-30 a D-32 a la tabla de decisiones (commit `20f4623f5eb2a97b06c6a0c6b67effe140a7c865`).

- Se registraron 12 hallazgos de consistencia entre catálogo, fichas, SKU, paquetes, presentaciones y asignación de pedidos.
- Hallazgos importantes: referencia residual a «kit de masa básico» que podría duplicar ingredientes de Pan de la casa; Pan de queso aparece erróneamente como posible consumidor de harina de trigo; el mapa de azúcar omite Pan de la casa y Pan calentano; nombres de Torta sencilla/Vasitos de crema no están normalizados en el catálogo maestro; existen dos códigos candidatos para Pan de la casa.
- Se señaló que la mantecada debe seguir visible como décimo producto, pero bloqueada para producción digital mientras «leche/agua» y esencia aproximada no tengan representación exacta acordada.
- Se registraron decisiones pendientes de unidad de salida de brazo/torta, tratamiento del aceite de churros, identidad de esencia de vasitos, modelo de empaque vaso+tapa y rotación de pedidos basada en el conjunto elegible versionado.
- Se detectó ambigüedad de formato numérico entre documentos y necesidad de una matriz única receta → SKU → unidad → paquete → consumo → salida.
- No se aplicaron aún correcciones a las fichas maestras para evitar convertir recomendaciones en decisiones aprobadas.

**Siguiente paso seguro:** aplicar únicamente las correcciones documentales inequívocas de nombres/mapas/kit residual y volver a verificar los documentos afectados. Las decisiones que requieren aprobación siguen abiertas.

No se modificó código, UI, rama preview, partida, base de datos ni economía activa. No se consultó Supabase remoto, no se ejecutaron pruebas ni migraciones, no hubo merge ni despliegue; no se tocó PAN ni PR #59.


## Actualización — primeras correcciones cruzadas verificadas — 23 de diciembre de 2026

Se corrigieron cuatro contradicciones documentales inequívocas y se registró el resultado en `REVISION_CRUZADA_CONTRADICCIONES_FICHAS_SKU_PEDIDOS_V0_1.md` y la tabla de decisiones (actualización de tabla, commit `b5bf3b739cc75c2f942a293af8f100c2e797fab3`).

- Catálogo maestro: eliminada la referencia de Pan de la casa a «kit de masa básico» como insumo adicional; la ficha queda con sus seis ingredientes individuales. Los kits se describen únicamente como compra opcional que acredita esos mismos ingredientes.
- Matriz SKU: Pan de queso se retiró del mapa de harina de trigo porque su ficha usa almidón de yuca.
- Matriz SKU: Pan de la casa y Pan calentano se añadieron al mapa de uso de azúcar blanca, conforme a sus fichas.
- Catálogo maestro: nombres normalizados a «Torta sencilla» y «Vasitos de crema».

X-05 a X-12 continúan pendientes o bloqueados. No se eligió un código definitivo para Pan de la casa; no se resolvieron unidades de salida, mantecada, aceite, esencia, empaque, formato numérico ni política de rotación. No se cambiaron cantidades, rendimientos, precios ni recompensas.

No se modificó código, UI, rama preview, partida, base de datos ni economía activa. No se consultó Supabase remoto, no se ejecutaron pruebas ni migraciones, no hubo merge ni despliegue; no se tocó PAN ni PR #59.


## Actualización — kits completos para los diez productos — 23 de diciembre de 2026

Se creó `MATRIZ_MAESTRA_TRAZABILIDAD_RECETA_SKU_UNIDAD_PAQUETE_SALIDA_V0_1.md` (commit `363fab05cf11ceb2fca0a822a40a9b18f32e34e2`) y se añadió D-33 a `TABLA_DECISIONES_BLOQUEOS_CATALOGO_ABASTECIMIENTO_V0_1.md`.

- Se registra un kit completo por cada uno de los diez productos, equivalente a las cantidades de ingredientes de un lote de su ficha.
- La harina se incluye cuando la receta la utiliza. No se agrega harina artificialmente a Vasitos de crema; Pan de queso utiliza almidón de yuca; Pan calentano utiliza harina de maíz precocida y harina de trigo.
- Los kits acreditarán los ingredientes a sus SKU/unidades individuales; no serán ingredientes abstractos ni productos terminados. La compra individual se conserva como alternativa.
- No se fijaron precios, descuentos ni tamaños comerciales, y los kits no están implementados.
- Mantecada sigue bloqueada para kit transaccional exacto por «leche/agua» y esencia aproximada; Churros por el tratamiento del aceite; Vasitos de crema por esencia, galleta triturada y presentación de empaque. También quedan pendientes las identidades SKU, soporte ml y aprobación de fichas/salidas.
- No se modificó código, UI, rama preview, partida, backend, base de datos ni economía activa. No se consultó Supabase remoto, no se ejecutaron pruebas ni migraciones, no hubo merge ni despliegue; no se tocó PAN ni PR #59.

**Siguiente paso documental:** completar la trazabilidad de los SKU y unidades candidatos contra el inventario/catálogo histórico sin activar nada; después preparar una propuesta de estructura de precios para los kits, manteniendo los bloqueos visibles.


## Actualización — simplificación del diseño de abastecimiento — 23 de diciembre de 2026

Se creó `MODELO_SIMPLIFICADO_HARINA_Y_KITS_DIEZ_PRODUCTOS_V0_2.md` (commit `07f201552b60066ef0b81c1d4ec0020006edf6ac`) y se registró D-34 en la tabla de decisiones.

**Nueva regla:** solo se compran harina y kits. Cada lote consume un kit de su producto y la cantidad de harina indicada. No se compran ni almacenan ingredientes individuales. Los complementos que aparecen en cada kit son descripciones temáticas, no SKU ni cantidades que el backend deba rastrear.

Los diez productos y kits ficticios se describen en el modelo V0.2. Mantecada deja de usar la fórmula real en el juego: se sustituye por una versión ficticia con 1.000 g de harina abstracta, `KIT_MANTECADA_V2`, 24 porciones y 10 minutos. No se conserva la fórmula real ni el rendimiento real de 92 porciones en la especificación vigente del juego. El nombre Mantecada puede permanecer como producto de juego, pero su fórmula es ficticia.

Los avisos de `CATALOGO_MAESTRO_RECETAS_JUEGO_V0_1.md` y `MATRIZ_MAESTRA_TRAZABILIDAD_RECETA_SKU_UNIDAD_PAQUETE_SALIDA_V0_1.md` fueron sustituidos para remitir al modelo V0.2. Los documentos de costeo y simulación V0.1 que dependen de ingredientes individuales o de la fórmula real de Mantecada quedan como archivo histórico, no como instrucciones de implementación. No se borran ni modifican las fórmulas reales de panadería ajenas al juego.

La auditoría previa confirmó que la receta histórica backend `BREAD_HOUSE` sigue existiendo por separado. No se modificó ni reutilizó. Los kits V0.2 aún no existen en el backend y el flujo activo de producción no se ha cambiado.

No se modificó código, UI, rama preview, partida, backend, base de datos ni economía activa. No se consultó Supabase remoto, no se ejecutaron pruebas ni migraciones, no hubo merge ni despliegue; no se tocó PAN ni PR #59.

**Siguiente trabajo seguro:** simular precios y balance usando solo harina + kit, sin reutilizar los costos V0.1 de ingredientes ni los costos de la antigua Mantecada real. Antes de implementación habrá que aprobar precios y realizar revisión técnica aislada.


## Actualización — simulación preliminar de balance harina + kits — 23 de diciembre de 2026

Se creó `SIMULACION_BALANCE_HARINA_KITS_V0_1.md` (commit `5eecf6a27c0e13ceb0daf0ff7eeb3e00a4d5e3ff`) y se registró D-35 en la tabla de decisiones (commit `cefdac8fadca7f7f2caa9fc3e232f55beb774bb7`).

- La simulación usa únicamente harina + un kit por lote y los diez productos ficticios del modelo V0.2.
- Se construyó un escenario numérico de sensibilidad: harina a 5 monedas/kg como referencia histórica no aprobada para el nuevo catálogo, precios de kits hipotéticos y excedente ilustrativo de 0,6 monedas por minuto. Ninguno de esos valores queda aprobado.
- Se compararon tres modelos: recuperación exacta de costos; recuperación más excedente por tiempo; y recuperación más un fondo limitado de recompensas.
- La recuperación exacta no genera excedente monetario recurrente, pero tampoco remunera el tiempo. El excedente por pedido sí emite monedas netas y no debe habilitarse sin control de emisión. El fondo limitado queda como candidato de estudio, pendiente de presupuesto real y métricas.
- Los perfiles ocasional, regular y frecuente se trataron como escenarios sintéticos, no como telemetría ni predicciones. La simulación no demuestra sostenibilidad ni habilita dinero real, PAN o retiros.
- No se fijaron precios de kits, recompensas, grants, límites ni presupuesto. No se reutilizaron costos antiguos ni la fórmula real de Mantecada.

**Estado:** trabajo documental preliminar completado; el balance sigue pendiente de decisiones y datos. No se modificó código, UI, rama preview, partida, backend, base de datos ni economía activa. No se consultó Supabase remoto, no se ejecutaron pruebas ni migraciones, no hubo merge ni despliegue; no se tocó PAN ni PR #59.

**Siguiente paso seguro:** revisar la simulación por riesgos de economía y preparar los criterios de medición necesarios antes de proponer cualquier valor definitivo.


## Actualización — revisión de riesgos y métricas del balance harina + kits — 23 de diciembre de 2026

Se creó `REVISION_RIESGOS_Y_METRICAS_BALANCE_HARINA_KITS_V0_1.md` (commit `4c56ad485f97ddfec38667487dbe1e9083095bbf`) y se registró D-36 en la tabla de decisiones (commit `95f20b6f377f8bcaf2b81e828ed7f42a6d9fdb85`).
- Se revisaron los riesgos de emisión neta, grants gratuitos, precios de kits, receta dominante, concentración de recompensas, transferencias del marketplace, cambios retroactivos, duplicación y falta de stock.- Se aclaró la diferencia entre costo económico imputado, gasto real de billetera y flujo monetario agregado. El inventario inicial o gratuito puede financiar un lote sin débito de monedas en ese momento.
- Las compras de harina/kits son sumideros internos, no ingresos externos del negocio. El marketplace transfiere monedas entre jugadores y no reduce el total.- La economía histórica `BREAD_HOUSE` (incluidos sus 25 de recompensa, 8 de operación y parámetros de harina) permanece separada; no se traslada automáticamente al catálogo nuevo.
- Se definió una propuesta de métricas agregadas: emisiones, sumideros, grants, saldos, inventario, compras/consumos por kit, recompensa por minuto, acceso por receta, concentración por cohortes y errores de integridad.- Las métricas no se instrumentaron y no se afirma que existan actualmente. Los umbrales de actividad y objetivos de balance quedan pendientes de datos observados.
- No se fijaron precios, recompensas, grants, límites ni presupuestos. No se modificó código, UI, rama preview, partida, backend, base de datos ni economía activa; no se consultó Supabase remoto, no se ejecutaron pruebas ni migraciones, no hubo merge ni despliegue. No se tocó PAN ni PR #59.
**Siguiente paso seguro:** preparar un plan de línea base observacional: qué archivos/eventos del sistema actual permiten medir cada métrica, qué datos faltan y qué puede comprobarse solo mediante lectura estática, sin instrumentar ni cambiar el juego.


## Actualización — plan de línea base observacional harina + kits — 23 de diciembre de 2026

Se creó `PLAN_LINEA_BASE_ECONOMIA_HARINA_KITS_V0_1.md` y se registró D-37 en la tabla de decisiones.

- La lectura estática del commit de referencia `42a03ef8e2af8bf67fdafe22ec04995008ff2abc` confirma fuentes transaccionales para billetera/ledger, inventario, producción, pedidos, XP y marketplace.
- Estas fuentes permiten medir buena parte de la economía histórica, sujeto a confirmar el esquema desplegado y la calidad de los registros mediante una consulta autorizada.
- El inventario gratuito de harina debe separarse de las compras; costo imputado no equivale a gasto real de billetera.
- El marketplace es P2P: no debe contabilizarse como ingreso externo ni como sumidero neto.
- Los kits y el catálogo de diez productos ficticios todavía no están implementados en el código revisado; por tanto, no hay datos reales de compra/consumo de kits.
- Las aperturas sin acción, el tiempo real en primer plano y la duración efectiva de sesión no se pueden deducir de la expiración del token ni de los refrescos automáticos.
- El siguiente paso seguro es diseñar fixtures y fórmulas de conciliación local con datos sintéticos. Las consultas a Supabase remoto siguen bloqueadas hasta recibir autorización específica y deberán ser agregadas y de solo lectura.

No se modificó código, UI, partida, backend, base de datos ni economía activa. No se consultó Supabase remoto, no se ejecutaron SQL, pruebas ni migraciones. No hubo despliegue ni merge, no se modificó la rama preview, PAN ni PR #59.


## Actualización — fixtures sintéticos de conciliación económica — 23 de diciembre de 2026

Se creó `FIXTURES_SINTETICOS_CONCILIACION_ECONOMIA_V0_1.md` y se registró D-38.

- Se definieron seis casos de prueba ficticios: grant e inventario inicial gratuito; compra de harina y kit, consumo y recompensa ilustrativa; marketplace P2P sin comisión; reserva y cancelación de publicación; reintento idempotente; separación entre XP y monedas.
- Se establecieron fórmulas de conciliación de saldo y de inventario, y criterios de aceptación para evitar doble conteo.
- Los precios y recompensas del fixture son exclusivamente valores de prueba. No se aprobaron ni trasladaron a la economía del juego.
- Los fixtures son especificación documental. No se ejecutaron contra código, tests ni base de datos; no se declara que la implementación los supere.
- El flujo histórico `BREAD_HOUSE` sigue separado del nuevo modelo harina + kits.

**Siguiente paso seguro:** revisión estática de funciones y restricciones para preparar una propuesta de pruebas locales, sin cambiar código ni consultar servicios remotos.

No se modificó código, UI, partida, backend, base de datos ni economía activa. No se consultó Supabase remoto, no se ejecutaron SQL, pruebas ni migraciones. No hubo merge ni despliegue; no se modificó la rama preview, PAN ni PR #59.


## Actualización — propuesta de pruebas locales de conciliación económica — 23 de diciembre de 2026

Se creó `PROPUESTA_PRUEBAS_LOCALES_CONCILIACION_ECONOMIA_V0_1.md` y se registró D-39 en la tabla de decisiones.

- Se revisaron estáticamente handlers, pruebas unitarias, RPC y restricciones de billetera/ledger, inventario, producción, pedidos, marketplace y XP en el commit de referencia `42a03ef8e2af8bf67fdafe22ec04995008ff2abc`.
- F-01 (grant e inventario inicial gratuito), F-03 (transferencia P2P), F-04 (reserva/devolución), F-05 (entrega idempotente) y F-06 (XP separada de monedas) pueden adaptarse a datos sintéticos y al contrato histórico.
- F-02 completo no es ejecutable con el backend actual: existe compra de harina, pero no compra ni consumo transaccional de kits. No se debe simular el kit ni reutilizar `BREAD_HOUSE` para ese modelo.
- Las pruebas `node:test` existentes de handlers usan mocks RPC; validan el contrato HTTP y los argumentos, pero no demuestran atomicidad ni restricciones SQL. El `package.json` revisado no declara script `test`.
- La propuesta separa pruebas de handlers, pruebas SQL en base local desechable y conciliación independiente. La ejecución queda pendiente de autorización concreta y de verificar un destino inequívocamente local.
- No se ejecutaron pruebas, SQL ni migraciones; no se instalaron dependencias ni se modificó código, UI, backend, base de datos, rama preview o partida. No se consultó Supabase remoto, no hubo merge ni despliegue; no se tocó PAN ni PR #59.

**Siguiente paso seguro:** revisar la propuesta y, si se aprueba, autorizar expresamente una ejecución solo local con datos sintéticos y entorno desechable. La cobertura del kit queda bloqueada hasta que exista un contrato futuro independiente.


## Actualización — runbook y puerta de ejecución local — 23 de diciembre de 2026

Se creó `RUNBOOK_PREPARACION_Y_PUERTA_EJECUCION_LOCAL_ECONOMIA_V0_1.md` y se registró D-40 en la tabla de decisiones.

- Se verificaron en el commit de referencia el `package.json`, `supabase/config.toml` y las migraciones de billetera/ledger, inventario inicial, compra de harina, producción, reservas genéricas, marketplace, entrega y XP.
- El proyecto no declara script `test`; las pruebas actuales usan `node:test` y mocks RPC. La ejecución prevista de handlers es `node --test`, pero no se ejecutó.
- La configuración local declara API 54321, PostgreSQL 54332 y Studio 54323; el seed está deshabilitado.
- Se documentaron comprobaciones previas de Node/npm/Supabase CLI/Docker, revisión exacta de Git, aislamiento de red y base desechable, así como el orden previsto de pruebas.
- El conector GitHub no permite inspeccionar el equipo local ni ejecutar comandos en un clon. No se afirma que las herramientas estén instaladas ni que exista una instancia local.
- No se clonó el repositorio, no se instalaron dependencias, no se inició Docker/Supabase, no se reinició base alguna, no se ejecutaron pruebas, SQL ni migraciones. No se consultó Supabase remoto ni se modificó código, UI, rama preview o partida. No hubo merge ni despliegue; no se tocó PAN ni PR #59.

**Estado:** documentación y runbook preparados; ejecución bloqueada hasta disponer de entorno local accesible, comprobar que es desechable y demostrar que no apunta a servicios remotos. No se requiere acción del usuario en este momento.


## Actualización — auditoría estática de límites y protección operativa — 23 de diciembre de 2026

Se creó `AUDITORIA_ESTATICA_LIMITES_Y_PROTECCION_OPERATIVA_V0_1.md` y se registró D-41 en la tabla de decisiones.

- Confirmados límites por jugador/acción para sesión, consulta de estado, producción, entrega, compra de harina y operaciones del marketplace; también existe un máximo de cinco sesiones activas por jugador.
- Los contadores usan hash SHA-256 del alcance lógico jugador/acción y actualización SQL atómica. No se usa IP para identificar jugadores.
- No se confirmó protección agregada global, presupuesto de capacidad/coste ni circuit breaker. La función de limpieza está definida, pero no se verificó un disparador programado.
- Los límites son constantes del código, no umbrales validados mediante telemetría o pruebas de carga.

**Conclusión:** la protección por jugador ya existe en las superficies inspeccionadas; la protección operativa global sigue pendiente de diseño y medición. No se modificó código, UI, base de datos, rama preview, partida ni economía activa; no se consultó Supabase remoto, no se ejecutaron pruebas ni migraciones, no hubo merge ni despliegue; no se tocó PAN ni PR #59.

**Siguiente trabajo seguro:** preparar una matriz de cobertura por endpoint y criterios para alertas/circuit breaker, sin instrumentar ni cambiar el juego.


## Actualización — mapa de preparación de la Mini App de Telegram — 23 de diciembre de 2026

Se creó `MAPA_ESTADO_Y_PUERTAS_MINI_APP_TELEGRAM_V0_1.md` y se registró D-42 en la tabla de decisiones.

**Respuesta de estado:** YESMAN BAKERY ya tiene una base de Mini App Telegram en el repositorio y un preview web de referencia previamente confirmado READY. No se empieza desde cero. Sin embargo, la nueva economía de diez productos ficticios con harina + kits no está implementada y el backend inspeccionado sigue en el flujo histórico `BREAD_HOUSE`.

Pendientes sustanciales: cerrar balance y reglas de pedidos; implementar catálogo/kits/compra/consumo/producción; ejecutar pruebas locales y regresión; diseñar protección global; verificar configuración del bot y recorrido end-to-end dentro de Telegram. No se certifica que el bot esté publicado ni que la nueva versión esté lista para beta.

No se modificó código, UI, partida, backend, base de datos, rama preview ni configuración del bot. No se consultó Supabase remoto, no se ejecutaron pruebas ni migraciones, no hubo merge ni despliegue; no se tocó PAN ni PR #59.

**Siguiente trabajo seguro:** convertir las puertas del mapa en una lista técnica verificable por componente, manteniendo bloqueadas las acciones de implementación y publicación hasta que se autoricen y prueben.


## Actualización — nombre Bakery Dulce Linaje M&R y beta privada familiar — 23 de diciembre de 2026

Se creó `CHECKLIST_TECNICO_BETA_PRIVADA_BAKERY_DULCE_LINAJE_MR_V0_1.md` y se registraron D-43 y D-44 en la tabla de decisiones.

- El nombre visible objetivo del proyecto pasa a ser **Bakery Dulce Linaje M&R**. El cambio todavía no está aplicado en código ni en configuración del bot.
- El símbolo conceptual del token seguirá siendo el pan. La posibilidad de editar su descripción no está verificada porque aún no se ha confirmado la plataforma/contrato y sus reglas de metadatos. La revisión será documental antes de cualquier operación externa.
- El objetivo de publicación es una beta privada con algunos familiares, no un lanzamiento público.
- Se recomienda empezar con 3–5 familiares voluntarios y mantener un mínimo de 30 días desde el primer recorrido completo dentro de Telegram. Al día 30 se evaluará si la muestra y los ciclos de uso son suficientes; podrá extenderse 15–30 días.
- Se documentaron las puertas técnicas, métricas, privacidad, acceso restringido, end-to-end y condiciones de invitación. La checklist es planificación, no certificación de que estén listas.
- La Mini App base existe, pero la nueva economía harina + kits, el control de acceso privado, la configuración final del bot y la validación end-to-end siguen pendientes.

No se modificó código, UI, backend, base de datos, rama preview, partida, configuración del bot ni token. No se consultó Supabase remoto, no se ejecutaron pruebas ni migraciones, no hubo merge ni despliegue. No se autorizó lanzamiento público.


## Actualización — protocolo de acceso privado y feedback familiar — 23 de diciembre de 2026

Se creó `PROTOCOLO_ACCESO_PRIVADO_Y_RECOLECCION_FEEDBACK_BETA_FAMILIAR_V0_1.md` y se registró D-45 en la tabla de decisiones.

- Se definió como criterio de privacidad una lista de cuentas permitidas comprobada en el servidor; un enlace privado por sí solo no protege la Mini App.
- Se propusieron validación de identidad Telegram en servidor, denegación por defecto, revocación de sesiones y pruebas con cuentas autorizadas y no autorizadas.
- Se definió un protocolo de datos mínimos, participación voluntaria, feedback semanal y clasificación de incidencias.
- Se mantiene la recomendación de 3–5 familiares y un mínimo de 30 días desde el primer recorrido funcional, ampliable 15–30 días si la muestra o el uso no son suficientes.
- No se ha verificado ni implementado el mecanismo de allowlist en el backend. No se invita a familiares todavía.
- No se modificó código, UI, backend, base de datos, rama preview, configuración del bot, token ni partida. No se consultó Supabase remoto, no se ejecutaron pruebas ni migraciones, no hubo merge ni despliegue.


## Actualización — auditoría estática de autenticación y sesiones Telegram — 23 de diciembre de 2026

Se creó `AUDITORIA_ESTATICA_AUTENTICACION_Y_SESIONES_TELEGRAM_BETA_PRIVADA_V0_1.md` y se registró D-46 en la tabla de decisiones.

- Confirmado: el cliente usa initData de Telegram; el servidor valida firma HMAC, campos y antigüedad máxima predeterminada de 300 segundos.
- Confirmado: sesión opaca aleatoria, hash SHA-256 almacenado, expiración solicitada de 24 horas, revocación y token en memoria del cliente (no localStorage/sessionStorage/URL).
- Confirmado: el handler limita solicitudes de inicio a 5 por jugador cada 10 minutos y revisa el estado active del jugador.
- Riesgo pendiente: el handler hace upsert del jugador y no muestra una comprobación explícita de allowlist antes de inicializar recursos/crear sesión. El acceso de una cuenta nueva depende también del default/triggers de players.status, aún no verificados. Por tanto, la privacidad de la beta NO está demostrada.
- Próxima verificación: localizar migración de players.status y revisar todas las rutas de autenticación; después diseñar pruebas negativas y una allowlist server-side. No invitar familiares todavía.
- La auditoría fue estática. No se consultó Supabase remoto, no se ejecutaron pruebas ni SQL/migraciones, y no se modificó código, UI, backend, bot, token, partida, preview o rama estable.


## Actualización — creación de jugadores y rutas de beta privada — 23 de diciembre de 2026

Se creó `ADDENDUM_AUDITORIA_CREACION_JUGADORES_Y_RUTAS_BETA_PRIVADA_V0_1.md`.

- Confirmado en la migración inicial: `players.status` tiene `DEFAULT 'active'`.
- Confirmado en `player-session/handler.js`: el upsert ocurre antes de revisar el estado; después se inicializan wallet, inventario y pedidos y finalmente se crea sesión. No aparece comprobación explícita de invitación en esa secuencia.
- Confirmado por inspección estática: `buy-flour`, `enqueue-production`, `fulfill-order`, `get-bakery-state`, `marketplace` y `update-player-profile` usan `resolvePlayerSession` antes de sus operaciones protegidas.
- Riesgo confirmado en el código: una identidad Telegram válida nueva puede ser insertada con estado activo por el default y superar el chequeo de estado. Esto no prueba el comportamiento del Supabase desplegado.
- No se encontró en el listado de migraciones de la rama una migración posterior que cambie el default o añada allowlist. No descarta configuración externa o diferencias del entorno remoto.
- Recomendación: comprobar invitación activa en servidor antes del upsert y de inicializar recursos; la revocación debe invalidar sesiones existentes. No se ha implementado.
- No hubo cambios de código/DB, pruebas, Supabase remoto, BotFather, token, partida, preview ni despliegue. No invitar familiares todavía.


## Actualización — revocación de sesiones y allowlist — 23 de diciembre de 2026

La auditoría adicional de migraciones y resolver confirmó:
- `player_sessions` guarda hashes, tiene RLS y restringe acceso a `service_role`.
- `resolvePlayerSession` valida token, expiración, revocación y `players.status = active`, pero no verifica invitación.
- `logout-player` revoca solo el token presentado; la limpieza de retención conserva filas antiguas durante una gracia de 30 días y no revoca acceso.
- Por tanto, una allowlist segura debe consultarse tanto antes del upsert/inicialización como al resolver cada sesión. La revocación también debe invalidar sesiones activas existentes.
- Se amplió el addendum documental. No se modificó código ni base de datos, no se ejecutaron pruebas y no se consultó Supabase remoto.


## Actualización — consolidación de puertas de beta privada para máximo 10 familiares — 23 de diciembre de 2026

Se creó `PUERTAS_UNICAS_PREPARACION_BETA_PRIVADA_MAX10_V0_1.md` y se actualizaron la checklist, el protocolo de acceso y los documentos de diseño de allowlist/administración.

- Decisión actual: beta privada de Telegram para **hasta 10 familiares**, con máximo de 10 plazas autorizadas simultáneamente.
- Las plazas `invited` y `active` cuentan para el límite; el servidor debe impedir atómicamente una undécima plaza, incluso ante altas concurrentes.
- Una plaza revocada solo puede reutilizarse después de completar la revocación de las sesiones anteriores y registrar la operación administrativa.
- Se consolidaron puertas P0 (bloqueantes), P1 (operación) y P2 (evaluación), con criterios y evidencias de aceptación.
- Se corrigieron referencias anteriores a 3–5 participantes en la checklist, protocolo de acceso, propuesta de allowlist y addendum administrativo. El nuevo límite de 10 prevalece.
- Bloqueos actuales: allowlist antes de crear jugadores/recursos, cupo atómico de 10, revocación de todas las sesiones, autenticación administrativa y pruebas negativas/concurrentes no están implementados ni verificados.
- No se modificó código, SQL, UI, rama preview, partida, bot, token ni deployment. No se consultó Supabase remoto ni se ejecutaron pruebas o migraciones. No se invitó a familiares.

**Estado:** decisión y criterios documentados; beta todavía cerrada hasta superar las puertas P0 y contar con evidencia en entorno aislado.


## 2026-12-23 — Consolidación de bloqueos de beta privada máximo 10

Se creó y verificó `MATRIZ_CONSOLIDADA_CORRECCIONES_Y_PRUEBAS_BETA_PRIVADA_MAX10_V0_1.md` en esta rama documental.

- Commit de creación: `1fb82d6d5c7fe2c7eb5d74867e8702c84f5b957d`.
- Blob SHA verificado: `ec10b6460b219ee5a643e9ed98419452629dc522`.
- Documento: [Matriz consolidada de correcciones y pruebas](https://github.com/Yesmanbakery/yesman-bakery-game/blob/docs/catalogo-recetas-ficticias-v0-1/MATRIZ_CONSOLIDADA_CORRECCIONES_Y_PRUEBAS_BETA_PRIVADA_MAX10_V0_1.md).

La matriz separa correcciones P0 bloqueantes, controles P1 y mejoras P2; identifica archivos/rutas afectadas, dependencias, criterios de terminado, pruebas concurrentes T-01 a T-11 y puertas G0 a G4. Reitera que la beta permanece cerrada: no hay allowlist/cupo máximo 10 implementado ni verificado, el bootstrap y la revocación transaccionales siguen pendientes, y las pruebas locales no se han ejecutado.

**Siguiente etapa segura:** revisar coherencia entre la matriz, el contrato RPC de bootstrap/revocación, el contrato de concurrencia y la especificación de cupo. Cualquier implementación o ejecución de pruebas requiere una autorización específica y un entorno local desechable verificado. No modificar la rama de preview, no consultar Supabase remoto, no mergear ni desplegar.


## 2026-12-23 — Resolución de coherencia de contratos beta privada máximo 10

Se creó y verificó `REVISION_COHERENCIA_CONTRATOS_BETA_PRIVADA_MAX10_V0_1.md` (commit `1806b6003a8ce6c3e3b4df0d8483a99e6e1b31f4`; blob SHA `2e3d75943f7a95777ff0fa83e00206c7a7942572`).

Se identificó y resolvió documentalmente la contradicción entre la especificación de cupo y la propuesta RPC: `invited` reserva plaza, pero no permite login ni bootstrap; solo una acción administrativa explícita puede activar la invitación. El bootstrap acepta exclusivamente `active` y no cambia estados. La revocación invalida todas las sesiones y libera la plaza solo al commit completo. La re-invitación de una identidad revocada requiere acción administrativa explícita y cupo disponible.

Se añadió esta resolución como addendum autoritativo a la propuesta RPC, propuesta allowlist y matriz consolidada. La especificación atómica de cupo ya expresaba esta regla y no requiere cambio semántico.

Pendientes P0 de diseño: elegir autenticación administrativa independiente y cerrar el grafo real de bloqueos con advisory locks, triggers y RPC P2P. No se implementó código/SQL, no se ejecutaron pruebas, no se consultó Supabase remoto, no se tocó rama preview, bot, token, wallets ni deployment. La beta sigue cerrada.


## 2026-12-24 — Contrato consolidado de admisión, autorización, locks y revocación

Se creó y verificó `CONTRATO_CONSOLIDADO_ADMISION_AUTORIZACION_LOCKS_REVOCACION_BETA_MAX10_V0_2.md` en la rama documental.

- Commit de creación: `010fccfbf3812df3beae47abe50c7dc2e1ed0cbb`.
- El documento consolida los estados `invited` / `active` / `revoked`, el cupo máximo de diez, el bootstrap atómico, autorización transaccional por mutación, revocación total y coordinación P2P.
- Prevalece sobre cualquier borrador anterior contradictorio: `invited` reserva plaza pero no inicia sesión; solo administración activa. Bootstrap nunca activa invitaciones.
- Se propone un orden canónico de locks, pero queda pendiente de validación completa contra todas las RPC, helpers, triggers, constraints e índices. En particular, `create_player_session` deberá adaptarse para respetar invitación → advisory lock de sesión → jugador.
- La autenticación administrativa y el diseño físico de allowlist/cupo siguen sin decidirse.
- No se implementó código/SQL, no se ejecutaron pruebas, no se consultó Supabase remoto, no se tocó la rama preview, bot, token, wallets ni deployment. No se invitó a familiares.

**Siguiente etapa segura:** auditar constraints, índices únicos, triggers y dependencias transitivas de las RPC frente al orden consolidado. La beta continúa cerrada hasta implementar y probar todas las puertas P0 en entorno local aislado.


## 2026-12-24 — Auditoría de constraints, índices y triggers de beta privada máximo 10

Se creó y verificó `AUDITORIA_ESTATICA_CONSTRAINTS_INDICES_TRIGGERS_BETA_MAX10_V0_1.md` (commit `2716e9d6115bb0f2e95bdd0d985b6ebbe4f78a0b`).

Hallazgos relevantes:
- `players.telegram_user_id` ya es UNIQUE, pero no existe allowlist ni cupo de diez; el estado inicial sigue teniendo DEFAULT `active`.
- El cap de cinco sesiones depende del advisory lock de `create_player_session`, no de una constraint única.
- El trigger de inserción de producción crea `production_job_inputs` dentro de la transacción.
- El trigger de entrega de pedidos crea un evento XP y actualiza `player_progress`; ambos efectos deben incluirse en el grafo de bloqueos y en rollback.
- Las claves únicas existentes ayudan a idempotencia, pero no sustituyen autorización transaccional ni control de cupo.

Se actualizó `CONTRATO_CONSOLIDADO_ADMISION_AUTORIZACION_LOCKS_REVOCACION_BETA_MAX10_V0_2.md` con estos efectos transitivos (commit `3149fadc47cfadb377f9739f8c7e3c2aeb61cfd4`).

**Estado:** auditoría documental estática solamente. No se ejecutó SQL, no se consultó Supabase remoto, no se modificó código ni se abrió la beta. Próxima etapa segura: completar el grafo transitivo de cada RPC/helper, con especial atención a fulfillment/XP, producción/inputs, marketplace y sesiones; después revisar diseño físico de invitaciones y autenticación administrativa.


## 2026-12-24 — Decisión de aplazar marketplace P2P de la beta familiar

Se creó `DECISION_APLAZAR_MARKETPLACE_P2P_BETA_FAMILIAR_V0_1.md` en la rama documental.

- Se inspeccionaron estáticamente el panel P2P, su navegación y acceso desde `TelegramGame`, API cliente, Edge Function, migraciones, RPC y suite pgTAP en el commit de referencia `42a03ef8e2af8bf67fdafe22ec04995008ff2abc`.
- El marketplace atraviesa UI, API, servidor y base de datos; no es solo una pantalla. La compra P2P modifica billeteras de ambos jugadores, publicación, inventario y ledger.
- La RPC de compra bloquea al comprador y la publicación, pero lee al vendedor sin bloquear su fila. Integrar invitación/revocación exige corregir y probar el grafo de locks de ambos participantes.
- Se recomienda aplazar marketplace fuera de la beta familiar y validar primero el ciclo principal: acceso, recursos del sistema, producción, pedidos, entregas, monedas y progreso.
- Deben mantenerse separadas las ventas a pedidos del sistema y compras a la tienda del juego: esas funciones no son marketplace P2P.
- La retirada no se ha implementado. Antes de modificar nada hay que confirmar el historial de migraciones de cada entorno; no editar migraciones históricas ni eliminar billeteras, ledger, inventario, producción o pedidos. La Edge Function y las RPC privilegiadas deben quedar inaccesibles si se aprueba deshabilitar la función.
- El marketplace podrá reconsiderarse como fase futura independiente cuando el cupo diez, allowlist, bootstrap y revocación estén probados y existan pruebas reales de concurrencia, idempotencia, rollback y conciliación P2P.

**Estado operativo:** documentación y auditoría estática únicamente. No se modificó código/UI/API/DB, no se consultó Supabase remoto, no se ejecutaron pruebas ni migraciones, no se modificó rama preview, BotFather, token, wallets o deployment. La beta continúa cerrada y no se ha invitado a familiares.


## 2026-12-24 — Contrato operativo de administración de invitaciones beta máximo 10

Se creó `CONTRATO_OPERATIVO_ADMINISTRACION_INVITACIONES_BETA_MAX10_V0_1.md` en la rama documental.

- Se especificaron operaciones mínimas: consultar cupo, crear invitación, activar invitación, revocar con invalidación de todas las sesiones y re-invitar mediante nuevo ciclo explícito.
- Se separó la identidad administrativa de Telegram/jugador; la opción provisional continúa siendo Supabase Auth separado con MFA, sin seleccionar proveedor, operador ni cuenta.
- Cada mutación debe validar sesión y rol vigentes, MFA reciente, permiso específico, CSRF/replay cuando aplique, rate limit e idempotencia persistente.
- El evento de auditoría se escribe dentro de la misma transacción; si falla auditoría o invalidación de sesiones, toda la operación revierte.
- Se añadieron pruebas requeridas para admin sin MFA, jugador sin rol, rol revocado con JWT antiguo, doble solicitud, última plaza concurrente, bootstrap/revocación y rollback.
- No se crearon administradores ni invitaciones, no se configuró Auth/MFA, no se implementó código ni SQL, no se consultó Supabase remoto y no se ejecutaron pruebas.

**Siguiente trabajo seguro:** revisar coherencia del contrato operativo con el diseño físico de tablas/RLS/GRANT y el orden canónico de locks; consolidar decisiones abiertas de administración sin recopilar datos personales ni secretos. La beta sigue cerrada.


## 2026-12-24 — Revisión de coherencia de invitaciones y administración

Se creó `REVISION_COHERENCIA_DISENO_FISICO_Y_ADMIN_INVITACIONES_BETA_MAX10_V0_1.md`.

- Se confirmó coherencia de estados, cupo diez, bootstrap, revocación y separación de identidad administrativa.
- Se aclaró la re-invitación: una sola fila vigente por identidad; cada re-invitación abre un nuevo ciclo lógico/generación y conserva el historial append-only, sin revivir sesiones anteriores.
- El contrato operativo de administración recibió un addendum con esta semántica y con idempotencia vinculada a actor, operación, objetivo y ciclo.
- Permanecen abiertos el principal administrativo, MFA/frescura, constraints de idempotencia, retención de auditoría, CSRF/replay y grafo definitivo de locks.
- La opción preferida sigue siendo Supabase Auth separado con MFA, sin elegir cuenta ni crear administrador.
- No se modificó código ni SQL, no se crearon identidades, no se consultó Supabase remoto, no se ejecutaron pruebas ni migraciones. La beta continúa cerrada.

**Siguiente paso seguro:** consolidar la especificación física de invitaciones, ciclo de vida, principal administrativo, permisos y auditoría; después realizar revisión estática final del grafo de locks.


## 2026-12-24 — Nombre oficial y especificación física consolidada beta

**Nombre oficial del proyecto:** Bakery Dulce Linaje M&R.  
El nombre técnico del repositorio GitHub se mantiene por ahora como `Yesmanbakery/yesman-bakery-game`; esto no significa que la interfaz, el bot, el dominio ni los metadatos externos ya se hayan renombrado.

Se creó `ESPECIFICACION_FISICA_INVITACIONES_Y_ADMIN_BETA_MAX10_V0_2.md` en la rama documental.

- Consolida tablas propuestas `beta_capacity`, `beta_invitations`, `beta_admin_principals` y `beta_invitation_events`.
- Define una sola fila vigente por identidad Telegram, generaciones de re-invitación e historial append-only.
- Recomienda identidad administrativa Supabase Auth separada, autorización basada en `auth.uid()` y principal/rol consultado en servidor, sin aceptar actor arbitrario ni confiar en claims antiguos.
- Define MFA verificable, idempotencia vinculada a actor/acción/clave/huella, RLS/GRANT restrictivos y operaciones atómicas.
- Ajusta el orden de locks al alcance beta sin marketplace P2P.
- Incluye 18 pruebas P0 requeridas; ninguna se ha ejecutado.
- Marketplace P2P queda aplazado y fuera del alcance de la beta; compra de recursos al sistema, producción, pedidos y entregas siguen siendo parte del juego.

**Estado operativo:** solo documentación. No se modificó código, SQL, migraciones, Supabase remoto, UI, BotFather, token, wallets, preview ni deployment. No se crearon cuentas/invitaciones ni se ejecutaron pruebas. La beta continúa cerrada.


## 2026-12-24 — Auditoría del grafo de locks del ciclo principal sin marketplace

Se creó `AUDITORIA_ESTATICA_LOCKS_CICLO_PRINCIPAL_SIN_MARKETPLACE_BETA_MAX10_V0_1.md` y se añadió una precisión al diseño físico V0.2.

Hallazgos confirmados por lectura del commit de referencia:
- El bootstrap Telegram realiza upsert de jugador y después inicializaciones separadas de wallet, inventario, pedidos y sesión; no es atómico ni comprueba invitación.
- Wallet e inventario iniciales no bloquean jugador de forma común; deben convertirse en helpers internos del bootstrap autorizado.
- Refresh de producción y pedidos bloquean jugador y pueden mutar estado; la futura invitación debe bloquearse antes del jugador, incluso cuando el refresh es llamado por un GET o desde producción.
- El perfil se actualiza por REST fuera de una transacción común de autorización.
- La compra de harina bloquea wallet antes de inventario, mientras producción reserva inventario antes de wallet; el lock común de jugador serializa operaciones del mismo jugador, pero cualquier helper que omita ese lock rompe la garantía.
- La RPC genérica `apply_coin_transaction` tiene EXECUTE para `service_role` y no bloquea jugador; se requiere revisar callers y restringirla si no tiene uso legítimo.
- El trigger de fulfillment que genera XP y el trigger de inputs de producción forman parte del grafo transitivo.
- Marketplace P2P queda fuera del alcance P0.

**Bloqueos P0:** bootstrap atómico, invitación antes de cada lock/mutación, helpers protegidos, perfil por RPC, refresh transaccional, grants mínimos y pruebas locales concurrentes.

No se ejecutaron tests ni SQL, no se consultó Supabase remoto, no se modificó código ni rama preview, y no se desplegó nada. Beta cerrada.

## 2026-12-24 — Revisión final de coherencia de especificación y locks
Se creó `REVISION_COHERENCIA_FINAL_ESPECIFICACION_Y_LOCKS_BETA_MAX10_V0_1.md` y se corrigió la sección 7 de `ESPECIFICACION_FISICA_INVITACIONES_Y_ADMIN_BETA_MAX10_V0_2.md`.

- Se contrastaron especificación física, contrato operativo, contrato consolidado, revisión previa y auditoría estática del ciclo principal.
- Se corrigió el orden de locks: no hay secuencia universal inventario → wallet. Compra de harina bloquea wallet antes de inventario; producción y fulfillment tienen secuencias diferentes.
- El lock de jugador es el serializador común únicamente si todos los callers/helpers lo adquieren primero y validan invitación. Los helpers privilegiados que lo omitan rompen esa garantía.
- Se mantienen P0 abiertos: bootstrap atómico, invitación antes de toda mutación, inicializadores internos, refresh transaccional, perfil por RPC, revisión de callers/grants/owners y pruebas locales concurrentes/rollback.
- MFA, claims AAL/frescura y permisos efectivos deben verificarse con la versión real del proveedor antes de implementar.

**Estado operativo:** documentación solamente. No se modificó código, UI, API, SQL, migraciones, Supabase remoto, bot, PAN, wallets, rama preview ni deployment. No se ejecutaron pruebas ni hubo merge/despliegue. La beta permanece cerrada.

**Siguiente trabajo seguro:** auditoría estática de callers, grants y propietarios de helpers privilegiados y preparación de una matriz de pruebas P0 locales.

## 2026-12-24 — Auditoría de helpers privilegiados y grants
Se creó `AUDITORIA_ESTATICA_HELPERS_PRIVILEGIADOS_Y_GRANTS_BETA_MAX10_V0_1.md`.

- Se verificó estáticamente que wallet e inventario inicial tienen EXECUTE para `service_role` y no toman lock de jugador; pedidos sí bloquea jugador, pero la inicialización completa continúa fragmentada.
- `apply_coin_transaction` es un wrapper SECURITY DEFINER con EXECUTE para `service_role`; protege wallet/ledger mediante helper interno, pero no bloquea jugador ni valida invitación. Se debe inventariar todo caller antes de restringirlo.
- `create_player_session` toma advisory lock antes de la fila jugador; bootstrap/revocación deben validar y bloquear invitación antes de ese paso.
- El resolver de sesión no consulta invitación; el perfil se actualiza por REST y logout revoca solo el token presentado.
- Se mantiene como P0 el bootstrap atómico y la autorización dentro de cada transacción; no basta con validación en Edge handler.

**Estado operativo:** auditoría estática y documentación. No se modificó código, SQL, UI, Edge Functions, rama preview, Supabase remoto, bot, PAN, wallets ni deployment. No se ejecutaron pruebas ni hubo merge/despliegue. Beta cerrada.

**Siguiente trabajo seguro:** cerrar inventario de callers/owners/grants de funciones privilegiadas y construir matriz ejecutable de pruebas P0 para PostgreSQL local desechable.

## 2026-12-24 — Matriz P0 de admisión, bootstrap y revocación
Se creó `MATRIZ_PRUEBAS_P0_ADMISION_BOOTSTRAP_REVOCACION_BETA_MAX10_V0_1.md` con 32 escenarios de aceptación.

- Incluye cupo concurrente, invitaciones, re-invitación, bootstrap, revocación total, carreras con compra/producción/fulfillment/perfil, auditoría/rollback, MFA, idempotencia, grants, helpers privilegiados, logout, cap de sesiones, refresh GET y triggers.
- Cada escenario se clasifica PASS, FAIL, BLOCKED o NOT RUN. Actualmente todos están NOT RUN; no se presenta la matriz como evidencia de ejecución.
- La ejecución futura exige autorización específica y PostgreSQL local desechable sin conexión remota.

**Estado operativo:** solo documentación. No se ejecutaron pruebas, SQL ni migraciones; no se tocó código, UI, rama preview, Supabase remoto, bot, PAN, wallets ni deployment. La beta permanece cerrada.

## 2026-12-24 — Inventario de callers de helpers privilegiados
Se creó `ADDENDUM_INVENTARIO_CALLERS_HELPERS_PRIVILEGIADOS_BETA_MAX10_V0_1.md`.

- Los inicializadores de wallet/inventario/pedidos y creación de sesión son llamados por separado desde `player-session`.
- Refresh de estado/pedidos se invoca desde `get-bakery-state`; producción llama refresh internamente.
- Compra de harina y fulfillment usan Edge Functions dedicadas.
- No se encontró caller versionado del wrapper `apply_coin_transaction`; el permiso declarado es exclusivo de `service_role`, no de clientes. Se documenta como superficie privilegiada disponible, no como ruta activa conocida.
- Se encontraron callers SQL transitivos de `apply_coin_transaction_internal` desde wallet inicial, producción, compra de harina y fulfillment.
- No se encontró caller versionado de `consume_ton_proof_challenge`.

**Estado operativo:** inventario estático del commit de referencia; no se modificó código/SQL, no se consultó Supabase remoto ni se ejecutaron pruebas. La beta sigue cerrada. Falta descartar procesos externos, comprobar grants efectivos en local y cerrar las puertas P0.

## 2026-12-24 — Cobertura estática de tests existentes
Se creó `AUDITORIA_COBERTURA_TESTS_EXISTENTES_VS_P0_BETA_MAX10_V0_1.md`.

- Se confirmó que existen pruebas SQL para economía, ledger, inventario, compra de harina, producción, pedidos/fulfillment, sesiones/cap de cinco, RLS y search_path, además de unit tests de Edge handlers.
- No se encontró cobertura para cupo global de diez concurrente, allowlist y generaciones, bootstrap atómico, revocación total y sus carreras, MFA/admin, auditoría administrativa o concurrencia/rollback integral.
- Los tests fueron inspeccionados, no ejecutados. No se declara PASS.

**Estado operativo:** documentación solamente. Sin cambios de código/SQL/UI, sin Supabase remoto, sin despliegue y sin merge. Beta cerrada.


## 2026-12-24 — Especificación de implementación P0 allowlist/bootstrap/revocación

Se creó y verificó `ESPECIFICACION_IMPLEMENTACION_P0_ALLOWLIST_BOOTSTRAP_REVOCACION_BETA_MAX10_V0_1.md`.

- Commit de creación: `3d64556536394fbb8036491f282adfb60a06dd75`; blob SHA verificado: `8db2e3b09e3868a2395c55cbb3be24c99d4a1024`.
- Convierte los contratos y auditorías previos en fronteras transaccionales, responsabilidades, checklist de RLS/GRANT y secuencia de implementación propuesta.
- Incluye bootstrap atómico, autorización en cada mutación, perfil por RPC, refresh mutador, revocación total, logout separado y tratamiento de helpers privilegiados.
- Corrige expresamente que no existe un orden universal inventario→wallet; el lock de jugador solo serializa si todos los helpers/callers lo adquieren primero.
- Mapea los 32 casos P0 existentes a requisitos concretos; todos siguen NOT RUN.
- Marketplace P2P y TON/PAN quedan fuera de alcance de esta beta.

**Estado operativo:** documentación solamente. No se modificó código, SQL, UI, Edge Functions, Supabase remoto, rama preview, bot, wallets ni deployment. No se ejecutaron pruebas ni migraciones, no se crearon administradores/invitaciones y la beta permanece cerrada.

**Siguiente paso seguro:** revisión cruzada de coherencia de esta especificación con contratos, esquema físico, matriz P0 y auditorías de callers/locks antes de solicitar cualquier autorización de implementación local.


## 2026-12-24 — Revisión cruzada de especificación P0

Se creó `REVISION_CRUZADA_ESPECIFICACION_P0_BETA_MAX10_V0_1.md` (commit `180a7e33c38d6cb6bf558208fd1411d6f5033cf3`). La revisión comparó especificación de implementación, contrato consolidado V0.2, esquema físico V0.2, auditoría de locks, matriz P0, autenticación administrativa y revisión histórica de coherencia.

**Resultado:** no se encontró contradicción nueva frente al contrato consolidado y esquema físico V0.2. La vieja contradicción de activación automática durante primer login está resuelta por el contrato consolidado; prevalece activación administrativa explícita. Se precisan condiciones para locks, re-invitación, revocación de invitación sin jugador, bootstrap y MFA pendiente.

**Bloqueos abiertos:** prototipo PostgreSQL local desechable y revisión de grants/RLS efectivos; proveedor/claims MFA y frescura; procedimiento seguro de asociación Telegram-invitación; consumidores externos del wrapper `apply_coin_transaction`; pruebas concurrentes/rollback; carreras logout-revocación.

Sin cambios de código/SQL/UI/Edge, Supabase remoto, preview, bot o deployment. No se ejecutaron pruebas; P0-01..P0-32 siguen NOT RUN. No hay administradores ni invitaciones; beta cerrada.


## 2026-12-24 — Protocolo de preparación de validación local aislada

Se creó `PROTOCOLO_PREPARACION_VALIDACION_LOCAL_AISLADA_BETA_MAX10_V0_1.md` (commit `f82a1460c469084b21a8d7d3506674d3f8da33bc`). Define prerequisitos, aislamiento, fixtures sintéticos, grupos P0-01..P0-32, concurrencia, evidencia y puertas previas a Telegram móvil.

No se creó ni confirmó entorno local; no se ejecutaron comandos, SQL, migraciones o pruebas. Los 32 casos siguen NOT RUN. No se modificó código, Supabase remoto, preview, bot ni deployment; no hay administradores ni invitaciones y la beta sigue cerrada.


## 2026-12-24 — Auditoría estática de brechas P0 en código y puertas beta

Se creó `AUDITORIA_ESTADO_IMPLEMENTACION_P0_Y_PUERTAS_BETA_MAX10_V0_1.md` (commit `bf5c3d071715b41893bb0b70ab7c53b3d2b7d56c`). La inspección directa de la rama `fix/telegram-resource-feedback-visual-v2` confirmó: player-session hace upsert antes de validar allowlist y llama inicializadores/sesión en operaciones separadas; el resolver de sesión no consulta invitación/generación; el perfil usa UPDATE directo; no aparece función administrativa ni configuración Auth/MFA en el árbol inspeccionado; las Edge Functions del juego usan sesiones propias con `verify_jwt=false`; package.json no declara script test; no se verificó Telegram móvil.

Se conserva como positivo el initData validado en servidor, token opaco aleatorio almacenado como hash y rate limits existentes. No se ejecutaron tests ni workflows, ni se modificó código, SQL, Supabase remoto, preview, bot o deployment. P0-01..P0-32 siguen NOT RUN; beta cerrada.

## 2026-12-24 — Matriz de decisiones operativas de Auth/MFA, vinculación y recuperación

Se creó `MATRIZ_DECISIONES_OPERATIVAS_ADMIN_AUTH_MFA_RECUPERACION_V0_1.md` en la rama documental.

- Se organizaron nueve decisiones abiertas: proveedor Auth, cantidad de administradores, factor MFA, frescura MFA, interfaz, vinculación Telegram-invitación, recuperación, auditoría/retención y aislamiento de entornos.
- Supabase Auth separado sigue siendo la opción preferida provisional, no una decisión final ni una configuración existente.
- Se compararon Supabase Auth separado, identidad basada en Telegram, operación manual en Dashboard y secreto compartido. El secreto compartido queda descartado; Dashboard no se recomienda como flujo ordinario.
- Se documentó un flujo candidato donde la identidad Telegram se obtiene solo de initData validado en servidor y la solicitud nunca crea jugador, recursos o sesión ni activa por sí misma una invitación.
- Se evaluaron vías de recuperación sin compartir cuentas ni permitir bypass de MFA o cambios manuales de rol.
- Quedan pendientes verificaciones oficiales de MFA/assurance, refresh, expiración, revocación y recuperación en la versión real del proveedor, además de decisiones del operador y método concreto.

**Estado operativo:** documentación solamente. No se crearon identidades, administradores, invitaciones, códigos ni secretos. No se configuró Auth/MFA, no se conectó Supabase remoto, no se modificó código/SQL/RLS/GRANT, no se ejecutaron pruebas ni se tocó preview, BotFather o deployment. La beta continúa cerrada.

**Siguiente paso seguro:** revisar documentación oficial vigente de Supabase Auth/MFA y convertir los requisitos de assurance, frescura, refresh y recuperación en criterios verificables, sin configurar el proyecto ni crear identidades.

## 2026-12-24 — Verificación oficial de Supabase Auth/MFA y refinamiento de criterios

Se actualizó `MATRIZ_DECISIONES_OPERATIVAS_ADMIN_AUTH_MFA_RECUPERACION_V0_1.md` con verificación de documentación oficial vigente.

- Se confirmó que `aal2` indica segundo factor verificado, pero no define por sí solo cuán reciente fue la verificación. El claim `amr` contiene método y timestamp; se requiere definir una ventana de frescura y exigir TOTP reciente en el servidor.
- La documentación advierte que retirar un factor puede reflejarse en el JWT después del refresh; las operaciones administrativas deben comprobar estado actual del factor y forzar renovación/revalidación cuando corresponda.
- Cada JWT contiene `session_id` correlacionable con `auth.sessions`. El cierre global invalida refresh tokens, pero un access token ya emitido puede seguir siendo válido hasta expirar; para revocación estricta se exige comprobar la sesión vigente en operaciones sensibles.
- MFA debe aplicarse en servidor/API/RLS; el paso visual no es un control suficiente.
- Algunos límites de sesión (duración máxima, inactividad y sesión única) dependen de planes Pro o superiores; no se asume disponibilidad en el proyecto actual.

**Conclusión técnica refinada:** Auth separado sigue como candidato, pero las operaciones administrativas deben exigir AAL2, TOTP reciente, principal/rol vigente y sesión vigente. La matriz incluye las fuentes oficiales y los casos que deberán probarse localmente.

**Estado operativo:** documentación y consulta de documentación pública únicamente. No se conectó Supabase remoto, no se configuró Auth/MFA, no se crearon cuentas, no se ejecutaron pruebas ni se modificó código/SQL/preview/deployment. Beta cerrada.

## 2026-12-24 — Matriz de aceptación administrativa Auth/MFA, vinculación y recuperación

Se creó `MATRIZ_PRUEBAS_ADMIN_AUTH_MFA_VINCULACION_RECUPERACION_V0_1.md` con 25 escenarios ADM-T01..ADM-T25.

- Cubre sesión ausente, usuario sin principal, principal/rol revocado con JWT antiguo, AAL1, AAL2 sin TOTP reciente, frescura vencida, factor retirado, sesión revocada, fallo al consultar Auth, permisos granulares y replay.
- Cubre initData inválido/manipulado, ID Telegram declarado por cliente, solicitud pendiente sin bootstrap, activación no autorizada y re-invitación sin revivir sesiones anteriores.
- Cubre recuperación independiente, pérdida de factor, autoasignación de rol, auditoría atómica, rollback, aislamiento de entorno y ausencia de secretos en logs.
- Complementa, no reemplaza, la matriz P0 de 32 escenarios de admisión/bootstrap/revocación.
- Los 25 casos están NOT RUN; no se ejecutó ninguna prueba ni se creó evidencia de PASS.
- La ventana de frescura MFA, el proveedor, el método de recuperación y la vinculación concreta Telegram-invitación permanecen como decisiones abiertas.

**Estado operativo:** documentación solamente. Sin código/SQL/RLS/GRANT/Edge changes, sin Auth configurado, sin Supabase remoto, sin cuentas ni invitaciones, sin tests ni despliegue. La beta familiar permanece cerrada.

**Siguiente paso seguro:** revisar que los 25 escenarios y los 32 P0 existentes no se contradigan, detectar duplicaciones y producir un único índice de aceptación con referencias cruzadas, manteniendo todos los estados NOT RUN.

## 2026-12-24 — Revisión cruzada de matrices P0 y administración Auth/MFA

Se creó `REVISION_CRUZADA_MATRICES_P0_Y_ADMIN_AUTH_MFA_V0_1.md`.

- Se compararon los 32 casos P0 de admisión/bootstrap/revocación con los 25 casos ADM-T01..ADM-T25.
- Se identificaron solapamientos parciales y directos sin eliminar casos ni confundir sus criterios de aceptación.
- Se aclaró que P0-18 no sustituye la comprobación de sesión Auth vigente; P0-20 debe comprobar AAL, método y frescura MFA; P0-19 no sustituye validación de initData; idempotencia no sustituye anti-replay.
- Se registraron gaps específicos de recuperación/factor perdido, aislamiento de entorno, secretos en logs y validación explícita de initData/ID Telegram.
- Se recomienda conservar ambas matrices separadas y usar fixtures comunes solo cuando cada ID mantenga sus asserts y evidencia individual.
- Los 57 IDs nominales siguen NOT RUN; hay solapamientos, por lo que no representan 57 pruebas independientes.

**Estado operativo:** revisión documental solamente. No se ejecutaron pruebas, SQL, migraciones ni workflows. No se modificó código, Auth, Supabase remoto, preview, bot o deployment. La beta familiar sigue cerrada.

**Siguiente paso seguro:** actualizar la lista de bloqueos y dependencias de administración con los gaps concretos identificados, para que no se pierdan entre las matrices ni se confundan con decisiones ya cerradas.

## 2026-12-24 — Registro de bloqueos refinados de administración

Se añadió a `TABLA_DECISIONES_BLOQUEOS_CATALOGO_ABASTECIMIENTO_V0_1.md` un registro ADM-B01..ADM-B08 para principal administrativo, assurance/frescura MFA, revocación de sesión, vinculación Telegram, recuperación, entorno aislado, privacidad de logs y trazabilidad de las matrices.

- Todos los bloqueos permanecen ABIERTO; no se convierten en decisiones cerradas por documentar pruebas.
- Se mantiene el total de 32 casos P0 y 25 casos ADM, con solapamientos documentados y evidencia individual.
- La revisión cruzada no encontró contradicción documental evidente y conserva ambas matrices separadas.
- Los 57 IDs nominales siguen NOT RUN.

**Estado operativo:** documentación únicamente. No hubo cambios de código, SQL, Auth, Supabase remoto, pruebas, bot, preview o deployment. No se crearon administradores/invitaciones. La beta continúa cerrada.


## 2026-12-24 — Propuesta de recuperación administrativa

Se creó y vinculó `PROPUESTA_PROCEDIMIENTO_RECUPERACION_ADMINISTRATIVA_BETA_MAX10_V0_1.md`.

- Se propone evaluar dos principales individuales e independientes, cada uno con MFA propio y canales/dispositivos separados; no se comparten cuentas ni factores.
- La recuperación de una identidad no restaura automáticamente sus permisos. La reincorporación requiere verificación independiente y doble aprobación.
- La pérdida de factor suspende privilegios; no existe bypass por Telegram ni secreto maestro.
- Si ambos principales se pierden, las mutaciones administrativas quedan bloqueadas hasta una recuperación fuera de banda con dos verificadores distintos. La espera propuesta de 24–48 horas queda abierta.
- Se aclararon los criterios de ADM-T19..ADM-T21 sin cambiar sus estados NOT RUN y se amplió ADM-B05, que permanece ABIERTO.
- Siguen sin decidirse las personas, el proveedor, los canales, los verificadores, la evidencia y la retención.

**Estado operativo:** documentación solamente en la rama `docs/catalogo-recetas-ficticias-v0-1`. No se crearon cuentas, principales, factores, invitaciones o secretos. No se modificó código, SQL, Auth, Supabase remoto, BotFather, Telegram, preview o deployment. No se ejecutaron pruebas. La beta familiar permanece cerrada.

**Siguiente trabajo seguro:** revisar la coherencia de esta propuesta con el modelo de permisos administrativos granulares y la política de auditoría/retención, sin seleccionar personas ni configurar servicios.


## 2026-12-25 — Matriz de permisos administrativos y política de auditoría

Se creó y verificó `MATRIZ_PROPUESTA_PERMISOS_ADMINISTRATIVOS_GRANULARES_BETA_MAX10_V0_1.md`.

- Se propuso un catálogo separado para consultar cupo/estado, crear, activar, revocar y reinvitar; suspender y revocar sesiones administrativas; restaurar principales/cambiar permisos; leer y exportar auditoría.
- Se definió doble aprobación para restaurar principales y cambiar privilegios. La revocación urgente se limita a reducir acceso.
- Se detallaron eventos, campos mínimos, append-only, atomicidad, separación lectura/exportación y redacción de secretos.
- La retención, la asignación de capacidades y el método concreto de autorización permanecen abiertos.
- Se añadieron ADM-B09 y ADM-B10, ambos ABIERTO. No se crearon roles ni se ejecutaron pruebas.

**Estado operativo:** documentación solamente en la rama `docs/catalogo-recetas-ficticias-v0-1`. Sin cambios de código, SQL, RLS, GRANT, Auth, Supabase remoto, bot, preview o deployment. Sin cuentas, principales, invitaciones o secretos. La beta familiar sigue cerrada.

**Siguiente trabajo seguro:** realizar una revisión cruzada de consistencia entre el contrato de invitaciones, la propuesta de recuperación, el catálogo de permisos y los requisitos de auditoría, sin seleccionar personas ni configurar servicios.


## 2026-12-25 — Revisión cruzada de permisos, recuperación y auditoría

Se creó `REVISION_CRUZADA_PERMISOS_RECUPERACION_AUDITORIA_CONTRATOS_BETA_MAX10_V0_1.md`.

- Se contrastaron contrato operativo, contrato consolidado, addendum de administración, propuesta de recuperación, matriz granular, decisiones Auth/MFA y matriz de aceptación.
- Se confirmó coherencia de estados invited/active/revoked, cupo máximo 10, activación explícita, bootstrap, reinvitación y revocación de sesiones.
- Se acotó un posible exceso de alcance: el MVP conserva cuatro permisos operativos (consultar cupo, crear, activar y revocar). Las capacidades avanzadas de principales, recuperación y exportación de auditoría quedan separadas.
- La doble aprobación se reserva para cambios de privilegios y recuperación de principales; no se añade automáticamente a cada operación de invitación.
- Se añadió ADM-B11, que permanece ABIERTO. ADM-B01..ADM-B10 y las decisiones ADM-01..ADM-09 continúan abiertos según corresponda.
- Los 32 escenarios P0 y 25 ADM siguen NOT RUN.

**Estado operativo:** revisión y documentación solamente en la rama `docs/catalogo-recetas-ficticias-v0-1`. No se modificó código, SQL, RLS, GRANT, Auth, Supabase remoto, bot, preview o deployment. No se crearon principales ni invitaciones. No se ejecutaron pruebas. La beta continúa cerrada.

**Siguiente trabajo seguro:** revisión final de la política de auditoría para especificar minimización, retención, eliminación y respaldo sin fijar plazos arbitrarios ni almacenar datos personales innecesarios.


## 2026-12-25 — Política propuesta de minimización, retención y eliminación de auditoría

Se creó y verificó `POLITICA_PROPUESTA_MINIMIZACION_RETENCION_ELIMINACION_AUDITORIA_BETA_MAX10_V0_1.md`.

- Se separaron eventos transaccionales administrativos, seguridad, telemetría, feedback, backups y evidencia de incidentes.
- Se definieron campos allowlisted y datos prohibidos: JWT/tokens, cookies, TOTP, secretos MFA, initData completo, credenciales, documentos y payloads privados.
- Se propuso seudonimización con clave separada; se aclara que seudónimo no equivale a anonimización.
- No se fijaron plazos arbitrarios. Cada clase requiere finalidad, necesidad, evento inicial, máximo justificado, responsable, purga, ciclo de backup y tratamiento de excepciones.
- La ventana de beta de al menos 30 días no determina la retención de logs.
- Se detalló purga controlada, verificación de backups y reaplicación de purgas tras restauración. Append-only no significa retención eterna.
- Exportación queda fuera del MVP. Aviso de privacidad y revisión jurídica siguen pendientes.
- ADM-B07 y ADM-B10 continúan ABIERTO. No se implementó logging, purga, backup ni prueba.

**Estado operativo:** documentación solamente en la rama `docs/catalogo-recetas-ficticias-v0-1`. Sin cambios de código, SQL, Auth, Supabase remoto, Telegram, preview o deployment. No se crearon cuentas ni invitaciones. La beta familiar permanece cerrada.

**Siguiente trabajo seguro:** revisar si el contrato operativo de invitaciones exige algún dato de auditoría que contradiga la minimización propuesta y preparar una tabla final de campos por evento, sin implementar ni recolectar datos reales.


## 2026-12-25 — Matriz de campos por evento de auditoría de invitaciones

Se creó y verificó `MATRIZ_CAMPOS_EVENTOS_AUDITORIA_INVITACIONES_BETA_MAX10_V0_1.md`.

- Se definió sobre común: event_id, hora UTC, event_type, actor interno, objetivo opaco, generación, resultado, motivo categorizado, huella de idempotencia, correlación, versión de política y entorno.
- Se mapearon eventos de crear, activar, revocar, reinvitar, lecturas privilegiadas y operaciones administrativas.
- Se prohibió incluir Telegram ID, hashes simples enumerables, nombres, tokens, initData completo, credenciales o payloads.
- Se corrigió la semántica de rollback: el evento transaccional de éxito revierte junto con la mutación; diagnósticos de fallos requieren canal separado y redactado que no puede mutar el estado.
- La retención se hereda de la política por clases; no se fijan plazos.
- ADM-B07 y ADM-B10 siguen ABIERTO. No se crearon tablas, eventos, logs, jobs ni claves; no se ejecutaron pruebas.

**Estado operativo:** documentación solamente en la rama `docs/catalogo-recetas-ficticias-v0-1`. No se modificó código, SQL, Auth, Supabase remoto, Telegram, preview o deployment. No se crearon cuentas ni invitaciones. La beta sigue cerrada.

**Siguiente trabajo seguro:** hacer una verificación final de que las reglas de idempotencia, generación y auditoría no permitan duplicar eventos de éxito ni exponer la identidad Telegram en errores, sin ejecutar pruebas ni implementar.


## 2026-12-26 — Revisión de idempotencia, generaciones y auditoría

Se creó y verificó `REVISION_COHERENCIA_IDEMPOTENCIA_GENERACIONES_AUDITORIA_BETA_MAX10_V0_1.md`.

- Se detectó ambigüedad entre el ámbito de idempotencia del contrato y el índice de la especificación física.
- Se propuso ámbito único actor + tipo de operación + digest HMAC de clave; fingerprint separado liga objetivo, invitación, generación/estado esperado y parámetros.
- La misma clave con fingerprint distinto se rechaza incluso si cambia objetivo o generación. Toda operación nueva, incluida reinvitación, exige clave nueva.
- Se detectó que la especificación permite actor nullable y almacena request_key en claro, mientras el contrato exige actor verificado y la política prohíbe persistir la clave original.
- Se propuso actor Auth NOT NULL para las cuatro mutaciones, digest HMAC sin clave original y fingerprint canónico separado.
- Se precisó que generación y estado esperado se validan bajo lock; idempotencia no sustituye máquina de estados ni concurrencia.
- Se añadieron addenda de armonización a la especificación física, contrato operativo y matriz de eventos.
- ADM-B12 queda ABIERTO. No se implementó código/SQL, no se crearon claves ni se ejecutaron pruebas.

**Estado operativo:** documentación solamente en la rama `docs/catalogo-recetas-ficticias-v0-1`. Sin cambios de código, SQL, Auth, Supabase remoto, Telegram, preview o deployment. No se crearon administradores ni invitaciones. La beta sigue cerrada.

**Siguiente paso seguro:** revisar el catálogo de transiciones por generación (created/activated/revoked/reinvited), la unicidad de eventos y los errores de reintento para asegurar que una clave antigua nunca pueda operar sobre un ciclo nuevo.


## 2026-12-26 — Matriz de transiciones y reintentos por generación

Se creó y verificó `MATRIZ_TRANSICIONES_GENERACIONES_Y_REINTENTOS_INVITACIONES_BETA_MAX10_V0_1.md`.

- Se definieron las secuencias por generación: created/reinvited, activated opcional y revoked opcional.
- El evento reinvited pertenece a la generación nueva; la revocación anterior permanece en la generación previa.
- Un reintento exacto y autorizado devuelve el resultado histórico sin repetir efecto, aunque el estado actual haya cambiado después.
- Una clave antigua no puede ejecutar operaciones sobre una nueva generación.
- Se propone evaluar unicidad adicional por invitación + generación + tipo de evento, sin aprobarla todavía.
- Se identificaron como pendientes las carreras de misma clave contra objetivos distintos, el orden de locks y el manejo de conflictos; requieren prototipo y pruebas locales.
- ADM-B12 continúa ABIERTO. Todos los casos nuevos siguen NOT RUN.

**Estado operativo:** documentación solamente en la rama `docs/catalogo-recetas-ficticias-v0-1`. Sin cambios de código, SQL, Auth, Supabase remoto, Telegram, preview o deployment. No se crearon administradores, invitaciones, claves ni secretos. La beta sigue cerrada.

**Siguiente paso seguro:** revisión documental del contrato de errores y respuestas para diferenciar conflicto de estado, clave reutilizada con huella distinta, reintento exacto y fallo transitorio sin filtrar información sobre otras identidades.


## 2026-12-26 — Contrato de respuestas, errores y reintentos

Se creó y verificó `CONTRATO_RESPUESTAS_ERRORES_REINTENTOS_ADMIN_INVITACIONES_BETA_MAX10_V0_1.md`.

- Se diferenciaron autorización/MFA, permiso, objetivo no disponible, conflicto de estado, conflicto de generación, clave reutilizada con huella distinta, falta de cupo, rate limit y fallo transitorio.
- Un replay idéntico y autorizado devuelve el resultado confirmado sin repetir mutación ni evento.
- Ante timeout o 5xx ambiguo se conserva la misma clave; nunca se genera otra automáticamente.
- Los errores no revelan identidad Telegram, objetivo original, clave/fingerprint, tokens, initData, SQL ni payload.
- Fallo de auditoría o invalidación implica rollback; no se afirma rollback si el commit es ambiguo.
- Los códigos HTTP son orientativos y la reconciliación de claves conflictivas sigue pendiente.
- ADM-B12 continúa ABIERTO. Los escenarios permanecen NOT RUN.

**Estado operativo:** documentación solamente en la rama `docs/catalogo-recetas-ficticias-v0-1`. Sin cambios de código, SQL, Auth, Supabase remoto, Telegram, preview o deployment. No se crearon administradores, invitaciones, claves ni secretos. La beta sigue cerrada.

**Siguiente paso seguro:** revisión cruzada final de los tres documentos de idempotencia, transiciones y errores para eliminar contradicciones antes de considerar un prototipo local aislado, que requerirá autorización específica.


## 2026-12-26 — Revisión cruzada final de idempotencia, transiciones y errores

Se creó y verificó `REVISION_CRUZADA_FINAL_IDEMPOTENCIA_TRANSICIONES_ERRORES_BETA_MAX10_V0_1.md`.

- Se contrastaron siete documentos de idempotencia, generaciones, errores, esquema físico y auditoría.
- Se armonizó la sección original de la tabla de eventos: actor Auth NOT NULL para mutaciones, digest HMAC en vez de clave original y fingerprint separado.
- No se encontró contradicción conceptual restante entre los contratos después de la armonización.
- Siguen sin resolver bajo concurrencia: misma clave contra objetivos distintos, orden de locks, replay tras transición posterior, unicidad candidata por generación, rotación HMAC y timeout/commit ambiguo.
- Se recomienda prototipo transaccional local desechable antes de migración/código; requiere autorización específica. No se ejecutaron pruebas.
- ADM-B12 continúa ABIERTO. Beta familiar cerrada.

**Estado operativo:** documentación solamente en la rama `docs/catalogo-recetas-ficticias-v0-1`. No se modificó código, SQL, Auth, Supabase remoto, Telegram, preview o deployment. No se crearon administradores, invitaciones, claves ni secretos.

**Siguiente paso seguro:** preparar únicamente el diseño técnico del prototipo local aislado (tablas sintéticas, transacciones, locks, fallos inducidos y casos concurrentes), sin ejecutarlo hasta autorización expresa.


## 2026-12-26 — Diseño del prototipo local aislado de idempotencia

Se creó y verificó `DISENO_PROTOCOLO_PROTOTIPO_LOCAL_IDEMPOTENCIA_INVITACIONES_BETA_MAX10_V0_1.md`.

- Se preparó laboratorio conceptual con tablas sintéticas de cupo, invitaciones, solicitudes idempotentes, eventos y sesiones.
- Se comparan dos estrategias: evento como registro idempotente y claim separado con índice único antes de locks de negocio.
- La hipótesis para experimentar primero es el claim separado, sin aprobar arquitectura ni orden de locks.
- Se definieron casos de misma clave/mismo objetivo, misma clave/distintos objetivos, generaciones, transiciones concurrentes, rollback, fallo de auditoría, timeout/commit ambiguo y rotación HMAC.
- Se definieron puertas obligatorias: PostgreSQL desechable, cero conexión remota demostrable, red externa bloqueada, fixtures sintéticos, sin CI/GitHub Actions.
- No se creó entorno, base, SQL ni pruebas. La ejecución requiere autorización específica.
- ADM-B12 permanece ABIERTO. La beta familiar sigue cerrada.

**Estado operativo:** documentación únicamente en `docs/catalogo-recetas-ficticias-v0-1`. No se modificó código, SQL, Auth, Supabase remoto, Telegram, preview o deployment. No se crearon administradores, invitaciones, claves ni secretos.

**Siguiente paso:** esperar autorización específica antes de ejecutar el laboratorio. Mientras tanto, no se necesita ninguna acción del usuario ni se deben tocar servicios o ramas operativas.


## 2026-12-26 — Addendum de semántica PostgreSQL para idempotencia y revocación

Se creó y verificó documentalmente `ADDENDUM_SEMANTICA_POSTGRESQL_CLAIM_IDEMPOTENTE_Y_REVOCACION_ADMIN_BETA_MAX10_V0_1.md`.

- Se precisó el caso concurrente de `INSERT ... ON CONFLICT DO NOTHING`: bajo READ COMMITTED, la lectura del claim conflictivo debe hacerse en una sentencia posterior independiente; no depender de un CTE de una sola sentencia.
- Se distinguieron rollback del claim, replay tras commit, timeout/commit ambiguo, deadlock y error de serialización; si cambia el nivel de aislamiento, el reintento debe abarcar la transacción completa.
- Se añadió la necesidad de definir el punto de linealización entre mutación y revocación del principal en DB, sin confundirlo con la revocación externa de Auth.
- Se advirtió que la rotación HMAC no puede permitir dos claims para una misma clave lógica.
- Se añadieron intercalados concretos para el futuro laboratorio. No se ejecutó ninguno y no se declara PASS.
- ADM-B12 continúa ABIERTO. El prototipo sigue sin autorización de ejecución.

**Estado operativo:** documentación únicamente en `docs/catalogo-recetas-ficticias-v0-1`. No se modificó código, SQL, migraciones, Auth, Supabase remoto, Telegram, Vercel, preview ni producción. No se crearon secretos, administradores o invitaciones. La beta familiar sigue cerrada.


## 2026-12-26 — Registro central de evidencias para aceptación de beta máximo 10

Se creó `REGISTRO_EVIDENCIAS_PRUEBAS_P0_ADM_INTERCALADOS_BETA_MAX10_V0_1.md` (commit `fd0e13cd0227fb34b3c4ebbe42e025ff00465cc9`). Centraliza 69 escenarios: P0-01..P0-32, ADM-T01..ADM-T25 e I-01..I-12. Define estados NOT RUN/BLOCKED/PASS/FAIL, ficha obligatoria por intento, evidencia de versión/entorno, invariantes, limpieza, revisión independiente y reglas para que los solapamientos no transfieran aprobaciones.

**Estado inicial:** los 32 P0, 25 ADM y 12 intercalados permanecen NOT RUN. La puerta de ejecución del laboratorio permanece BLOCKED porque el entorno disponible no tiene PostgreSQL/Docker/Podman y no permite demostrar aislamiento de red. El registro no autoriza ejecución. Beta familiar CERRADA; resultado global NO-GO.

No se modificó código, SQL, UI, Edge Functions, Supabase remoto, Auth, BotFather, Telegram, PAN, wallets, rama preview ni producción. No se ejecutaron pruebas, no hubo merge ni deployment.


## 2026-12-26 — Guía de habilitación del laboratorio aislado

Se creó `GUIA_HABILITACION_Y_ACEPTACION_LABORATORIO_AISLADO_BETA_MAX10_V0_1.md` (commit `fb06f505ae300029612eff0d2d80b0b63ce7982f`). Define fases de preparación offline del artefacto, aislamiento de red, PostgreSQL desechable, pruebas, evidencia y destrucción. Incluye diez puertas L-01..L-10, todas BLOCKED salvo autorización específica PENDIENTE.

La opción preferida es VM/equipo desechable dedicado con PostgreSQL local, red aislada demostrable, fixtures sintéticos y destrucción verificable. No se instalaron servicios ni se creó entorno. P0-01..32, ADM-T01..25 e I-01..12 siguen NOT RUN. Beta CERRADA; NO-GO.

No se modificó código, SQL, UI, Edge Functions, Supabase remoto, Auth, BotFather, Telegram, PAN, wallets, rama preview ni producción.


## 2026-12-26 — Reconciliación de fases y autorización del laboratorio

Se creó `ADDENDUM_RECONCILIACION_FASES_AUTORIZACION_LABORATORIO_BETA_MAX10_V0_1.md` para armonizar el protocolo de preparación, la guía de aceptación del laboratorio y el checklist GO/NO-GO. Se distingue preparación documental, adquisición/congelación del artefacto, aislamiento, provisionamiento de PostgreSQL, ejecución y destrucción. La autorización se exige antes de cada acción concreta y no se hereda entre fases ni grupos de pruebas.

**Estado:** aclaración documental únicamente. El laboratorio sigue BLOCKED; L-01..L-09 BLOCKED y L-10 PENDIENTE. P0-01..P0-32, ADM-T01..ADM-T25 e I-01..I-12 siguen NOT RUN. No se instaló software, no se creó VM/base, no se ejecutaron comandos/SQL/migraciones/pruebas y no se modificó código, preview, Supabase remoto, Telegram, PAN ni producción. Beta cerrada.


## 2026-12-26 — Comparación de alternativas de laboratorio

Se creó `DECISION_ALTERNATIVAS_ENTORNO_LABORATORIO_AISLADO_BETA_MAX10_V0_1.md` con comparación documental de equipo físico dedicado desconectado, VM sobre host dedicado, VM en equipo personal, VM alojada y contenedor. Recomendación provisional: evaluar primero equipo físico dedicado existente; en segundo lugar VM sobre host dedicado con aislamiento comprobado. VM alojada requiere revisión de egress/metadatos y aprobación de coste. Equipo personal diario y contenedor no se aceptan como prueba suficiente de aislamiento.

**Estado:** ninguna alternativa seleccionada ni provisionada. No se compró/alquiló/configuró recurso, no se instaló software ni se transfirieron/ejecutaron artefactos. L-01..L-09 siguen BLOCKED, L-10 PENDIENTE; P0/ADM/I siguen NOT RUN. Beta cerrada.


## 2026-12-27 — Actualización de estado: preparación del PC y mapa técnico P0

Se actualiza el corte documental del estado maestro al **27 de diciembre de 2026**, sin reescribir los registros históricos anteriores.

### Documentos añadidos y verificados
- `PLAN_EJECUCION_TECNICA_P0_BETA_MAX10_V0_1.md`: ordena el trabajo futuro desde congelación de versión y revisión de esquema/permisos hasta admin, bootstrap, mutaciones, regresión y Telegram.
- `MAPA_ARCHIVOS_Y_DEPENDENCIAS_IMPLEMENTACION_P0_BETA_MAX10_V0_1.md`: mapa estático del cliente, Edge Functions, migraciones y pruebas sobre el SHA de referencia `42a03ef8e2af8bf67fdafe22ec04995008ff2abc`.
- `LISTA_VERIFICACION_PRIMER_DIA_PC_LABORATORIO_BETA_MAX10_V0_1.md`: inspección inicial no invasiva del PC y puertas PC-G01..PC-G06.
- `ADDENDUM_PREPARACION_PC_Y_MAPA_P0_CORTE_2026-12-27_V0_1.md`: registro del corte y sus entregables.
- `CONTROL_CONTINUIDAD_DOCUMENTAL_PC_Y_P0_CORTE_2026-12-27_V0_1.md`: límites y punto de reanudación para la siguiente sesión.
- `REVISION_COHERENCIA_DOCUMENTAL_PC_LABORATORIO_P0_CORTE_2026-12-27_V0_1.md`: revisión cruzada de ocho documentos y secuencia consolidada.

### Hallazgos técnicos estáticos que deben conservarse
- El flujo `player-session` hace upsert del jugador y después llama inicializadores de wallet/inventario/pedidos y creación de sesión en RPC separadas; se requiere resolver bootstrap atómico y autorización previa.
- El resolver de sesión no comprueba allowlist/invitación; el perfil usa actualización REST directa; el refresh del estado puede producir efectos laterales; logout revoca el token presentado, no todas las sesiones.
- Los inicializadores de wallet/inventario deben quedar internos al bootstrap autorizado.
- Las pruebas existentes cubren partes de economía, producción, pedidos y sesiones, pero no prueban cupo global 10, invitaciones/generaciones, bootstrap allowlist, revocación global ni intercalados P0.
- El repositorio usa pruebas `node:test`, aunque `package.json` no declara un script `test`; esto no equivale a ausencia de pruebas.

### Secuencia consolidada y límites
A) Inspección no invasiva del PC. B) Decidir si el equipo y el diseño de aislamiento son aptos. C) Congelar/obtener artefactos únicamente con autorización específica. D) Aislar y acreditar las diez puertas L-01..L-10. E) Ejecutar grupos de pruebas solo con autorización específica y evidencia reproducible. F) Aceptación GO/NO-GO de beta.

La inspección inicial del PC **no se ha realizado** y no se conoce aún si el equipo es dedicado, prestado o de uso diario. No se instalaron herramientas, no se clonó el repositorio, no se alteró la red y no se ejecutaron pruebas ni migraciones. El runtime previamente inspeccionado sigue sin PostgreSQL/Docker/Podman y no permite demostrar aislamiento de red.

**Estado vigente:** beta familiar CERRADA; máximo 10 participantes; resultado global NO-GO. Los 32 escenarios P0, 25 ADM y 12 intercalados (69 en total) siguen NOT RUN. Laboratorio BLOCKED; L-01..L-09 BLOCKED y L-10 pendiente de autorización concreta. No hay administradores ni invitaciones creados.

**Siguiente paso:** cuando el PC esté disponible, realizar únicamente inventario no invasivo según la lista del primer día. No instalar, clonar, configurar aislamiento ni ejecutar nada hasta cerrar las puertas y obtener autorización específica para cada fase.

**Límites reafirmados:** solo documentación aislada en esta rama. Sin cambios de código, SQL, UI, Edge Functions, Supabase remoto, Auth, BotFather, Telegram, PAN, wallets, preview, CI, PR #59, merge ni deployment.
