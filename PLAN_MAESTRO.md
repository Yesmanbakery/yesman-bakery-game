PLAN MAESTRO — YESMAN BAKERY 🥖

1. Visión del proyecto

Crear un juego de simulación y administración de panaderías para Telegram Mini Apps. Cada jugador comienza con una pequeña panadería y puede convertirla progresivamente en una empresa panadera.

El juego debe ser atractivo, entretenido, visualmente cuidado y suficientemente profundo para mantener el interés de los jugadores.

2. Experiencia del jugador

- Cada jugador tendrá su propia panadería.
- Comenzará con recursos y equipos iniciales.
- Producirá diferentes alimentos.
- Venderá sus productos para obtener monedas del juego.
- Contratará empleados.
- Mejorará hornos, equipos e instalaciones.
- Desbloqueará recetas, productos y nuevas áreas.
- Cumplirá misiones y objetivos.
- Subirá de nivel y ampliará su negocio.

3. Sistemas del juego

Panadería

Administración del establecimiento, instalaciones, niveles y mejoras.

Producción

Fabricación de panes, pasteles, galletas y otros productos mediante recetas.

Inventario

Control de ingredientes, productos terminados y capacidad de almacenamiento.

Equipamiento

Hornos, amasadoras, mesas de trabajo y otros equipos mejorables.

Personal

Contratación y mejora de empleados con funciones específicas.

Economía interna

Monedas, costos de producción, ventas, recompensas y mejoras.

Misiones

Retos diarios, objetivos de progreso y recompensas.

Progresión

Experiencia, niveles, desbloqueos y expansión del negocio.

4. Integración con Telegram

- Acceso mediante el bot oficial YESMAN BAKERY.
- Identificación de cada jugador mediante Telegram.
- Interfaz adaptada a teléfonos móviles.
- Guardado del progreso individual en una base de datos.
- Protección contra pérdidas y manipulaciones sencillas de datos.

5. Token $PAN

El token $PAN ya existe y forma parte de la visión futura del proyecto.

Su integración se realizará por etapas, después de diseñar y probar una economía sostenible.

No se prometerán ganancias, rentabilidad ni retiros garantizados.

No se habilitarán depósitos o transferencias reales hasta completar las revisiones técnicas y de seguridad necesarias.

6. Dirección visual

- Diseño 3D atractivo y pulido.
- Colores vivos y elegantes.
- Panadería con personalidad propia.
- Productos visualmente reconocibles.
- Paneles claros y cómodos para móviles.
- Animaciones y efectos que mejoren la experiencia sin perjudicar el rendimiento.

7. Tecnología y arquitectura

- Aplicación web compatible con Telegram Mini Apps.
- Código organizado y mantenible.
- Repositorio GitHub para controlar versiones.
- Base de datos para guardar el progreso de cada jugador.
- Backend para validar producción, ventas, recompensas y operaciones.
- Seguridad y protección de los datos de los usuarios.

Tecnologías elegidas para el primer prototipo: React, TypeScript y Vite para el cliente; Supabase PostgreSQL y Edge Functions para el backend; Telegram Mini Apps para el acceso; GitHub Actions para las verificaciones automáticas. La infraestructura remota y el dominio todavía no están configurados.

8. Etapas de desarrollo

1. Planificación y diseño del juego.
2. Diseño de pantallas y experiencia móvil.
3. Construcción del primer prototipo jugable.
4. Producción, inventario y ventas.
5. Mejoras, empleados y progresión.
6. Base de datos y guardado permanente.
7. Integración con Telegram.
8. Pruebas y lanzamiento.
9. Evaluación e integración futura de $PAN.

9. Reglas del proyecto

- Avanzar por etapas pequeñas y verificables.
- No eliminar ni modificar los proyectos anteriores.
- No implementar funciones incompletas como si estuvieran terminadas.
- Probar cada sistema antes de continuar.
- Mantener los costos controlados.
- Documentar los cambios importantes.
- Priorizar una experiencia divertida, estable y segura.

10. Estado actual

Repositorio: https://github.com/Yesmanbakery/yesman-bakery-game
Rama principal: main
Versión de planificación: 0.2
Estado: fundamentos técnicos y primer ciclo de juego en revisión.

Construido en ramas de trabajo:

- Esquema de base de datos para jugadores, sesiones, billetera ficticia, inventario, recetas, producción, pedidos y libro contable.
- Operaciones económicas transaccionales e idempotentes para comprar harina, producir y entregar pedidos.
- Validación HMAC de la identidad Telegram en servidor, sesiones opacas y límites de solicitudes.
- Cliente móvil conectado a las funciones del servidor para mostrar recursos, producir, comprar harina y entregar pedidos.
- Pruebas automáticas del backend: migraciones locales, pruebas de base de datos y concurrencia aprobadas.
- Compilación de producción del cliente aprobada, incluida la pantalla de recuperación ante errores inesperados.
- Documentación de preparación para pruebas y de economía inicial del MVP.

Cambios abiertos para revisión, todavía sin integrar en main:

- PR #1: https://github.com/Yesmanbakery/yesman-bakery-game/pull/1 — backend y economía.
- PR #2: https://github.com/Yesmanbakery/yesman-bakery-game/pull/2 — cliente Telegram.
- PR #3: https://github.com/Yesmanbakery/yesman-bakery-game/pull/3 — preparación de pruebas y parámetros económicos.
- La recuperación ante errores inesperados y el aviso de demo local quedaron incorporados directamente en el PR #2 para mantener los cambios del cliente en una sola revisión.

Pendiente antes de una prueba real desde Telegram:

1. Revisar e integrar los cambios por etapas, con aprobación del propietario.
2. Configurar un proyecto Supabase exclusivo de pruebas y sus secretos privados.
3. Configurar el bot oficial y un dominio HTTPS para la Mini App.
4. Programar y supervisar la limpieza de metadatos de seguridad.
5. Ejecutar pruebas manuales de registro, persistencia, compras ficticias, producción offline y pedidos.

Límites actuales:

- No hay despliegue remoto ni entorno Supabase conectado.
- No hay dominio HTTPS publicado ni bot configurado para pruebas.
- No hay pagos, conexiones de wallets, depósitos, retiros ni integración de $PAN.
- Los parámetros económicos son provisionales y se ajustarán después de observar pruebas reales.
- No se ha integrado ningún PR en main.