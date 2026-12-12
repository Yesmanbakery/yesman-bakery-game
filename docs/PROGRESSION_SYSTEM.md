# YESMAN BAKERY — sistema de progresión y crecimiento

**Versión:** diseño 0.1  
**Estado:** propuesta funcional para revisión; no modifica todavía la economía ejecutable.  
**Dependencia:** economía MVP documentada en `docs/MVP_ECONOMY.md`.

## 1. Objetivo

Dar al jugador una razón clara para volver, mejorar su panadería y desbloquear nuevas posibilidades. El crecimiento debe sentirse gradual: primero dominar la producción básica, después ampliar la capacidad y finalmente administrar una panadería más completa.

La progresión no debe permitir que comprar mejoras genere monedas por sí solo ni que los jugadores nuevos queden bloqueados por decisiones irreversibles.

## 2. Pilares de diseño

1. **Progreso visible:** nivel, experiencia, siguiente objetivo y mejoras disponibles siempre deben ser fáciles de entender.
2. **Recompensa por jugar:** la experiencia se obtiene por acciones válidas completadas, no por pulsar botones ni por repetir solicitudes.
3. **Economía coherente:** cada mejora tiene un costo explícito y un beneficio medible. No se crean monedas sin una fuente económica definida.
4. **Desbloqueos graduales:** recetas, equipos y espacios se habilitan por hitos de progreso, no todos desde el comienzo.
5. **Servidor como autoridad:** nivel, experiencia, compras y atributos de equipos se validan y guardan en backend.
6. **Sin ventajas por pagar:** el diseño inicial no depende de $PAN, pagos, compras reales ni ventajas compradas con dinero.
7. **Decisiones reversibles cuando sea posible:** las mejoras básicas no deben castigar permanentemente a quien está aprendiendo.

## 3. Estructura de progresión

La primera versión utiliza niveles de panadería. El nivel representa la experiencia acumulada del negocio, no el saldo de monedas.

| Etapa | Identidad | Enfoque de juego |
| --- | --- | --- |
| 1. Panadería de barrio | Inicio | Aprender a comprar harina, producir pan y completar pedidos. |
| 2. Taller en crecimiento | Primeras mejoras | Mejorar el área de trabajo y ampliar gradualmente la producción. |
| 3. Panadería establecida | Más variedad | Desbloquear nuevas recetas, equipos y pedidos con requisitos mayores. |
| 4. Panadería reconocida | Expansión | Preparar una segunda línea de productos y sistemas de personal. |

Los nombres son orientativos y pueden cambiar con la identidad visual. Los umbrales de experiencia y las recompensas de cada nivel quedan pendientes de simulación; no se fijan números arbitrarios en esta etapa.

## 4. Experiencia (XP)

### Fuentes válidas propuestas

- Completar por primera vez un pedido válido.
- Completar pedidos posteriores, con una recompensa de XP definida por tipo y dificultad.
- Alcanzar hitos de progreso que el servidor registre una sola vez.
- Completar objetivos o misiones cuando ese sistema exista.

### Acciones que no conceden XP

- Abrir o cerrar la Mini App.
- Consultar o actualizar la pantalla.
- Iniciar una solicitud que falla o se revierte.
- Repetir una operación con la misma clave de idempotencia.
- Comprar recursos por sí sola, salvo que una misión futura lo indique expresamente y tenga límites.

### Reglas técnicas

- La XP se acredita en la misma transacción que confirma la acción que la genera, o mediante un evento idempotente con restricción única.
- El cliente nunca envía la cantidad de XP a conceder.
- Los eventos de XP guardan su origen (pedido, misión o hito), fecha y clave única.
- La XP acumulada no disminuye al gastar monedas ni al comprar mejoras.
- Si se corrige un error, se registra un ajuste auditable; no se reescribe silenciosamente el historial.

## 5. Mejoras de instalaciones y equipos

Las mejoras deben tener efectos concretos y comprobables. No se debe vender una mejora que solo cambie un número decorativo.

| Equipo o área | Función futura | Restricción de diseño |
| --- | --- | --- |
| Mesa de trabajo | Aumentar capacidad de preparación o habilitar recetas | No crear producto ni monedas automáticamente. |
| Horno | Habilitar productos y, cuando se balancee, mejorar tiempos | Los cambios no alteran lotes ya iniciados. |
| Almacenamiento | Aumentar capacidad de ingredientes o producto terminado | La capacidad se valida en servidor. |
| Mostrador | Habilitar más tipos de pedidos o clientes | No generar ingresos sin pedido atendido. |
| Amasadora | Habilitar recetas de mayor complejidad | Requiere ingredientes y costos propios de cada receta. |

Cada mejora debe definir antes de implementarse:

- código único y versión;
- nivel y requisitos previos;
- costo en monedas ficticias y materiales, si aplica;
- efecto exacto y unidad de medida;
- si el efecto es permanente o depende de mantenimiento;
- límites máximos;
- reglas para cambios de balance.

Las mejoras se compran mediante una operación atómica del servidor: validar requisitos, descontar costo, registrar el movimiento económico y activar el nivel de mejora. Un reintento no puede cobrar dos veces.

## 6. Recetas y catálogo de productos

El pan de la casa permanece como receta inicial. Las siguientes recetas se incorporarán de una en una, después de documentar su ficha económica:

- ingredientes y cantidades en unidades enteras (por ejemplo, gramos);
- producto y cantidad resultante;
- tiempo de preparación y horneado;
- costo operativo;
- equipo requerido;
- nivel o hito necesario;
- precio/recompensa de pedido;
- margen de contribución y límites de disponibilidad.

No se habilita una receta solo porque el jugador alcance cierto nivel: también debe contar con el equipo requerido y los ingredientes necesarios.

## 7. Misiones y objetivos (etapa posterior)

Las misiones pueden orientar al jugador sin convertir el juego en una lista repetitiva de clics.

Tipos propuestos:
- **Tutoriales permanentes:** enseñan una mecánica una sola vez.
- **Hitos:** objetivos de largo plazo, como completar cierta cantidad de pedidos.
- **Diarias:** tareas renovables con límites y recompensas controladas.
- **De temporada:** se añadirán solo cuando exista capacidad de operación y reglas claras.

Toda misión debe especificar condiciones verificadas por servidor, ventana temporal, límite de repetición, recompensa y clave de idempotencia. Las misiones diarias no forman parte del primer ciclo funcional.

## 8. Orden recomendado de implementación

1. Mantener estable el ciclo actual de harina, producción, inventario y pedidos.
2. Incorporar perfil de progresión: nivel y XP acumulada.
3. Conceder XP por pedidos completados con eventos únicos y pruebas de concurrencia.
4. Mostrar nivel, barra de progreso y siguiente hito en la interfaz.
5. Diseñar y simular una primera mejora de equipo antes de crear tablas o cobrar monedas.
6. Implementar compra de mejora en backend, con historial y pruebas de doble solicitud.
7. Incorporar recetas adicionales una a una.
8. Diseñar misiones después de validar el ritmo de progresión.

## 9. Qué queda fuera de la primera implementación

- Empleados y nómina.
- Sucursales o expansión a otros locales.
- Automatización de producción sin conexión.
- Bonificaciones aleatorias o cajas de recompensa.
- Competencias entre jugadores y clasificaciones.
- Token $PAN, wallets, depósitos, retiros o pagos reales.
- Mejoras que se compren con dinero real.

Estos sistemas se evaluarán después de probar el ciclo económico principal y medir su impacto.

## 10. Criterios de aceptación

- El nivel y la XP sobreviven al cierre y reapertura de Telegram.
- Una entrega de pedido válida acredita XP una sola vez.
- Doble toque, reintento y solicitudes simultáneas no duplican XP.
- Las consultas de estado no generan experiencia.
- El cliente no puede asignarse XP, cambiar su nivel ni alterar requisitos.
- El avance hacia el siguiente nivel es comprensible y visible.
- Los costos y beneficios de una mejora se pueden auditar.
- Cambiar una receta o mejora no altera trabajos ya iniciados.
- Ningún valor de progresión se presenta como definitivo antes de una simulación económica.

## 11. Decisiones pendientes antes de programar

- Curva de XP y cantidad de niveles de la primera temporada.
- Recompensas de XP por pedido y por hito.
- Primera mejora que se ofrecerá y su beneficio cuantificable.
- Costos, tiempos y requisitos de recetas posteriores.
- Si las misiones diarias se necesitan en el MVP o se posponen.

**Regla de cierre:** primero se valida el ciclo económico base; después se agregan progresión y mejoras en incrementos pequeños. Este documento define la dirección, no afirma que esos sistemas ya estén implementados.
