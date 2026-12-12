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

## Plataforma

Telegram Mini Apps. La identidad del jugador se obtiene de los datos firmados de Telegram y se valida en el servidor.

## Estado de desarrollo

**Fase: fundamentos técnicos del MVP, en revisión.**

- Cliente inicial de Telegram Mini App: implementado en la rama `frontend/telegram-shell`.
- Backend, esquema económico y funciones de servidor: implementados en la rama `backend/schema-foundation`.
- Pruebas automatizadas de compilación, autenticación, migraciones, base de datos y operaciones concurrentes: aprobadas en los commits revisados.
- Las dos ramas están propuestas mediante pull requests en borrador y todavía no se han fusionado en `main`.
- No hay una instancia remota de Supabase configurada ni una versión de producción conectada.
- La interfaz de Telegram necesita configuración de entorno y un backend desplegado antes de poder probarse desde el bot.

## Seguridad y límites del MVP

- La identidad se valida con la firma de Telegram; el navegador no decide el ID del jugador.
- Las sesiones usan tokens opacos y el servidor conserva únicamente su hash.
- Las operaciones económicas se ejecutan en el servidor y en transacciones.
- Monedas, harina, producción y ventas son valores ficticios del juego.
- No hay depósitos, retiros, pagos, conexión de billeteras ni integración activa de $PAN.
- No publicar, desplegar ni conectar servicios remotos sin revisión y autorización.

## Principios de desarrollo

1. Avanzar por etapas pequeñas y verificables.
2. Probar cada función antes de integrarla.
3. Proteger la identidad, las sesiones y la economía de cada jugador.
4. Mantener los costos bajos y evitar servicios innecesarios.
5. No habilitar operaciones financieras reales sin una revisión independiente.

**Versión de trabajo:** 0.1
