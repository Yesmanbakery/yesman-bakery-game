# YESMAN BAKERY — progresión de niveles, mejoras y evolución visual

**Versión:** 1.0  
**Estado:** diseño acordado como dirección de producto; pendiente de balance, implementación y pruebas.  
**Rama:** `design/progression-roadmap-v1`

## 1. Objetivo

Diseñar una progresión de largo plazo que conecte la experiencia del jugador con el crecimiento de su panadería. Subir de nivel debe desbloquear contenido y cambios perceptibles, sin convertir el juego en una obligación de conectarse constantemente ni en una experiencia pay-to-win.

La progresión debe ser individual, persistente y calculada por el servidor. El cliente solo muestra el nivel, la barra de XP, las recompensas y los cambios visuales autorizados por el estado del jugador.

## 2. Meta general de niveles

- 100 niveles de jugador.
- Nivel 1 comienza con 0 XP.
- Nivel 100 se alcanza con 1.000.000 XP acumulados.
- La XP requerida aumenta gradualmente; los primeros niveles enseñan y recompensan con frecuencia, mientras que los niveles altos representan objetivos de largo plazo.
- El nivel máximo no debe bloquear el juego: se podrán seguir completando actividades, eventos y colecciones sin conceder niveles por encima del máximo.
- La cifra de 1.000.000 XP es una meta de diseño, no una fórmula implementada todavía.

### Hitos acumulados propuestos

| Nivel | XP acumulada |
|---:|---:|
| 1 | 0 |
| 10 | 10.000 |
| 20 | 40.000 |
| 30 | 100.000 |
| 40 | 190.000 |
| 50 | 310.000 |
| 60 | 460.000 |
| 70 | 630.000 |
| 80 | 790.000 |
| 90 | 920.000 |
| 100 | 1.000.000 |

Estos hitos son puntos de referencia. Antes de implementar la curva completa se debe definir el requisito exacto de XP para cada nivel y simular cuánto tarda cada tipo de jugador en avanzar.

## 3. Fuentes de experiencia

La XP debe premiar progreso real y verificable, no repetición artificial. Fuentes que se evaluarán:

- Completar una producción válida.
- Entregar un pedido válido.
- Completar misiones y objetivos.
- Desbloquear recetas y productos por primera vez.
- Mejorar equipos o ampliar áreas.
- Completar retos y eventos especiales.

Reglas obligatorias:

1. La XP se calcula y concede en el servidor.
2. Cada evento tiene un identificador único para impedir recompensas duplicadas.
3. Las acciones repetidas deben tener límites y rendimientos equilibrados.
4. No se concede XP por compras fallidas, pedidos rechazados ni acciones que no se hayan completado.
5. Los valores se calibran mediante simulaciones para jugadores casuales, frecuentes e intensivos.

## 4. Estado actual y brecha

La primera implementación técnica de progresión usa **10 XP por pedido completado** y **100 XP por nivel**. El nivel se calcula en la base de datos y el cliente Telegram muestra nivel, XP acumulada y barra al siguiente nivel.

Esta implementación es únicamente una prueba técnica. No corresponde a la progresión definitiva de 100 niveles y 1.000.000 XP.

Con el tablero inicial y su reposición limitada, la XP actual produciría un avance demasiado distinto al objetivo de largo plazo. No se debe cambiar el valor de XP a ciegas: primero se deben modelar las recompensas por producción, ventas, misiones y logros, y simular la duración de la progresión.

## 5. Mejoras y recompensas por nivel

La subida de nivel debe combinar recompensas automáticas y decisiones del jugador.

### Mejoras automáticas

Se pueden conceder beneficios pequeños y controlados, por ejemplo:

- Incrementos moderados de capacidad de producción o almacenamiento.
- Mejoras de eficiencia de equipos.
- Desbloqueo gradual de espacios o funciones.
- Recompensas puntuales de monedas ficticias o materiales, con presupuesto definido.

Los beneficios pasivos deben tener límites y no multiplicarse sin control. No se deben conceder monedas ilimitadas ni ventajas que rompan la economía.

### Mejoras elegidas por el jugador

El jugador podrá decidir en qué invertir sus recursos: horno, amasadora, vitrinas, almacenamiento, decoración, personal o nuevas áreas. Cada mejora debe mostrar precio, efecto, duración si aplica y saldo restante antes de confirmar.

Subir de nivel no debe gastar monedas automáticamente ni comprar mejoras sin consentimiento del jugador.

## 6. Evolución visual

Los niveles deben reflejarse gradualmente en la panadería:

- Etapa inicial: local pequeño, equipo esencial y catálogo reducido.
- Etapa intermedia: más vitrinas, productos, maquinaria, personal y decoración.
- Etapa avanzada: áreas adicionales, mayor variedad, instalaciones especializadas y una panadería más elaborada.
- Etapa superior: establecimiento amplio y distintivo, con contenido de alto nivel.

Los cambios visuales deben corresponder a elementos realmente desbloqueados. Ningún objeto debe aparecer flotando, atravesar muebles o tapar controles. Los cambios no deben reducir legibilidad ni rendimiento en móviles.

Los hitos visuales se definirán por etapas de niveles y se implementarán solo cuando existan los modelos, animaciones y pruebas correspondientes.

## 7. Productos, compras y precios

- Los precios base de ingredientes y productos serán claros y versionados.
- Comprar más unidades no debe elevar automáticamente el precio.
- Vender más no debe provocar inflación arbitraria ni castigar al jugador.
- Los cambios de precio solo se habilitarán mediante reglas explícitas de demanda o eventos, con límites y explicación visible.
- Los nuevos productos de mayor valor se desbloquearán por nivel, recetas, instalaciones o misiones, con costos y márgenes probados.
- Cada compra, producción, venta, recompensa y mejora debe informar recursos ganados o gastados y los saldos actualizados.

## 8. Actualizaciones de contenido

La arquitectura debe permitir añadir de forma gradual:

- Recetas y productos.
- Máquinas, mejoras y personal.
- Decoraciones y ampliaciones.
- Clientes, pedidos y misiones.
- Eventos temporales y colecciones.

Las actualizaciones no deben borrar el progreso legítimo ni modificar retroactivamente trabajos ya iniciados. Los cambios de recetas y precios deben versionarse.

## 9. Orden de implementación

1. Completar y probar el ciclo básico de compras, producción, inventario, pedidos y ventas.
2. Validar la persistencia individual y la integración real de Telegram en un entorno de pruebas autorizado.
3. Simular el balance económico y la duración de progresión por perfil de jugador.
4. Definir la tabla exacta de XP para los 100 niveles y los premios por actividad.
5. Implementar progresión y recompensas exclusivamente en el servidor.
6. Añadir mejoras automáticas y mejoras elegidas por el jugador.
7. Implementar desbloqueos y evolución visual por hitos.
8. Probar cada etapa antes de ampliar el contenido.

## 10. Criterios de aceptación

- Ningún cliente puede alterar XP, nivel o recompensas.
- Repetir una operación no duplica XP ni recompensas.
- La XP acumulada, nivel y barra coinciden en todos los dispositivos del jugador.
- La progresión llega a nivel 100 exactamente al umbral definido de 1.000.000 XP.
- Los beneficios automáticos se conceden una sola vez y respetan sus límites.
- Las mejoras elegidas requieren confirmación y muestran costo y efecto.
- Los cambios visuales solo aparecen cuando se desbloquean y se visualizan correctamente en móvil y escritorio.
- Los precios no cambian sin una regla versionada y visible.
- Las simulaciones no muestran inflación descontrolada ni una progresión inalcanzable para jugadores casuales.

## 11. Límites del proyecto

Este sistema usa exclusivamente XP, monedas y recursos ficticios del juego. No habilita pagos, depósitos, retiros, conexión de billeteras ni integración de $PAN. La progresión no debe depender de gastar dinero real ni prometer ganancias.
