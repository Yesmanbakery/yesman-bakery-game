# Estado maestro y lista de trabajo del proyecto — YESMAN BAKERY V0.1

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

Este repositorio corresponde al **juego web YESMAN BAKERY / Telegram Mini App**, una simulación ficticia de administración de panadería.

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

## 8. Qué queda terminado en esta sesión

**Tarea actual: inventario general y estado del proyecto.**

Completado en esta sesión:
- árbol Git completo de la rama documental inspeccionado, sin truncamiento;
- conteo de archivos y documentos registrado;
- README y plan maestro consultados;
- áreas funcionales clasificadas por estado;
- PR abiertos y los PR #56, #58 y #59 revisados;
- CI del commit de preview `42a03ef...` consultada: cuatro ejecuciones completadas con `success`;
- bloqueos y orden de trabajo documentados.

**No se ha hecho en esta sesión:** cambios de código, merge, cierre de PR, despliegue, migración, conexión a Supabase remoto, creación de canales comunitarios, eventos, premios, wallets ni operaciones PAN.

## 9. Próxima tarea — todavía no iniciada

Una vez aprobado y cerrado este inventario, la siguiente tarea documental será **diseñar el programa de eventos y temporadas**. No se debe comenzar hasta cerrar esta tarea de inventario y, antes de implementar cualquier evento, cerrar las reglas, responsables y capacidad de moderación.

**Criterio de cierre del inventario:** este documento queda verificado como referencia de trabajo; la clasificación de los 45 PR es un subpendiente separado y no bloquea el diseño del contenido del juego, pero sí bloquea cualquier limpieza o integración de ramas.

**Conclusión:** hay fundamentos técnicos, una demo, un preview y una cantidad importante de diseño documentado. El juego completo todavía no está terminado. Las brechas más importantes son cerrar las decisiones del catálogo/economía, probar el ciclo real en Telegram, completar progresión y contenido, preparar comunidad y temporadas, y terminar QA/staging antes de lanzar.
