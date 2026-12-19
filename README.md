# YESMAN BAKERY 🥖

Juego de simulación y administración de una panadería para Telegram Mini Apps.

## Visión

Cada jugador comienza con una pequeña panadería y progresa mediante producción, abastecimiento, pedidos, ventas, mejoras y nuevos productos. El progreso será individual y persistente en el servidor.

## Sistemas previstos

- Producción de panes y productos de repostería.
- Ingredientes, inventario y abastecimiento.
- Hornos, equipos e instalaciones mejorables.
- Empleados, recetas y administración del negocio.
- Pedidos, ventas e ingresos ficticios del juego.
- Misiones, objetivos, niveles y recompensas.
- Integración futura del token $PAN, después de diseñar y probar la economía.

## Plataforma y arquitectura

- Telegram Mini Apps para el acceso desde móviles.
- React, TypeScript y Vite para el cliente.
- Supabase PostgreSQL y Edge Functions para la persistencia y operaciones del servidor.
- GitHub Actions para compilación, comprobaciones y pruebas de base de datos.

## Estado de desarrollo

**Fase: fundamentos técnicos del MVP, en revisión.**

- Esquema económico y operaciones de servidor implementados en esta rama.
- Validación HMAC de Telegram, sesiones opacas, límites de solicitudes y límite de sesiones activas por jugador.
- Compras de harina, producción, pedidos y recompensas con transacciones e idempotencia.
- Función de limpieza limitada para sesiones y ventanas de rate limit antiguas; está implementada y probada, pero todavía no tiene un programador automático configurado.
- CI del backend aprobada: pruebas Node, comprobaciones Deno, migraciones en Supabase local, pruebas de base de datos y pruebas de economía concurrente.
- El cliente Telegram y la preparación de Mini App se revisan en el PR #56 (todavía en borrador y sin fusionar).
- Los cambios siguen en PR de borrador y todavía no se han fusionado en `main`.

## Seguridad y límites del MVP

- La identidad se valida con la firma de Telegram; el navegador no decide el ID del jugador.
- Las sesiones usan tokens opacos y el servidor conserva únicamente su hash.
- Las operaciones económicas se ejecutan en el servidor y en transacciones.
- El libro contable es append-only; las correcciones se hacen con movimientos compensatorios.
- Monedas, harina, producción y ventas son valores ficticios del juego.
- No hay depósitos, retiros, pagos, conexión de billeteras ni integración activa de $PAN.
- No hay una instancia remota de Supabase ni un entorno de producción conectado.
- La limpieza automática, los límites globales/IP y las pruebas manuales desde Telegram siguen pendientes antes de abrir una prueba controlada.

## Principios de desarrollo

1. Avanzar por etapas pequeñas y verificables.
2. Probar cada función antes de integrarla.
3. Proteger la identidad, las sesiones y la economía de cada jugador.
4. Mantener los costos bajos y evitar servicios innecesarios.
5. No habilitar operaciones financieras reales sin una revisión independiente.
6. No desplegar ni conectar servicios remotos sin revisión y autorización.

**Versión de trabajo:** 0.2
