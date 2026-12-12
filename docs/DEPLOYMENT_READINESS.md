# YESMAN BAKERY — lista de preparación para entorno de pruebas

Este documento define los pasos necesarios para pasar de los fundamentos técnicos a una prueba controlada desde Telegram. **No autoriza ni realiza despliegues, conexiones remotas o gastos.**

## 1. Requisitos previos

- [ ] Revisar y aprobar por separado los PR del backend y del cliente Telegram.
- [ ] Crear un proyecto Supabase exclusivo para desarrollo/pruebas; no usar datos reales de jugadores.
- [ ] Crear el bot oficial en Telegram y configurar el dominio de la Mini App cuando exista una URL HTTPS estable.
- [ ] Elegir un dominio HTTPS para el cliente. No usar el dominio de producción para pruebas iniciales.
- [ ] Mantener desactivados pagos, wallets, depósitos, retiros y cualquier integración de $PAN.

## 2. Configuración privada del servidor

Configurar estos valores en los secretos del proyecto Supabase, nunca en Git:

| Variable | Uso |
| --- | --- |
| `TELEGRAM_BOT_TOKEN` | Verificar criptográficamente el `initData` firmado por Telegram. |
| `GAME_CORS_ORIGIN` | Origen exacto del cliente, por ejemplo `https://juego.example.com`; sin ruta ni barra final. |
| `SUPABASE_URL` | URL del proyecto Supabase, disponible para las funciones del servidor. |
| `SUPABASE_SERVICE_ROLE_KEY` | Sólo en el entorno privado de Edge Functions. Nunca en el navegador. |

El cliente necesita estas variables de compilación:

| Variable | Uso |
| --- | --- |
| `VITE_SUPABASE_URL` | URL del proyecto Supabase. |
| `VITE_SUPABASE_ANON_KEY` | Clave pública anon del proyecto; no sustituye la autorización del servidor. |

No guardar tokens, claves privadas ni archivos `.env` en el repositorio. Revisar los registros de CI y el bundle para confirmar que no se filtró ningún secreto.

## 3. Preparar la base de datos y las funciones

1. Revisar las migraciones pendientes contra una base de pruebas vacía.
2. Aplicar las migraciones con Supabase CLI al proyecto de pruebas aprobado.
3. Desplegar las Edge Functions del juego: `player-session`, `get-bakery-state`, `update-player-profile`, `enqueue-production`, `buy-flour`, `fulfill-order` y `logout-player`.
4. Configurar los secretos anteriores en el entorno Supabase.
5. Confirmar que las funciones usan la clave de servicio sólo en servidor y que las tablas económicas no permiten escrituras directas desde el cliente.
6. Confirmar que `GAME_CORS_ORIGIN` coincide exactamente con el origen HTTPS publicado.

## 4. Retención y protección contra abuso

- [ ] Configurar un programador confiable para ejecutar periódicamente `public.cleanup_security_retention()` con credenciales privadas. La función existe, pero **todavía no tiene una programación automática**.
- [ ] Supervisar errores y duración de la limpieza; cada ejecución está limitada a 1.000 sesiones antiguas y 1.000 ventanas de rate limit.
- [ ] Definir límites globales/IP en la infraestructura sólo cuando exista una fuente de IP confiable. No confiar ciegamente en encabezados reenviados por el cliente.
- [ ] Revisar alertas, registros y política de retención antes de abrir el acceso a más jugadores.

## 5. Prueba manual controlada desde Telegram

Realizar primero con una cuenta de prueba y sin dinero real:

1. Abrir la Mini App desde el bot oficial y confirmar que Telegram entrega `initData`.
2. Verificar que el servidor rechaza `initData` inválido, vencido o alterado.
3. Confirmar que el jugador recibe un perfil nuevo una sola vez y conserva su progreso al volver a entrar.
4. Comprar harina y comprobar que monedas e inventario cambian de forma atómica.
5. Iniciar producción, cerrar la Mini App, esperar el tiempo del lote y volver a abrirla; comprobar que el progreso se calcula desde el servidor.
6. Entregar un pedido y confirmar que el inventario y las monedas se actualizan una sola vez.
7. Cambiar el apodo, cerrar sesión y volver a entrar.
8. Probar errores de red, doble toque, reintento y límite de solicitudes.
9. Confirmar que el navegador no puede cambiar el ID, saldo, inventario ni progreso enviando peticiones directas.

Registrar resultados, versión probada y cualquier incidencia. No invitar jugadores externos hasta corregir y repetir las pruebas fallidas.

## 6. Criterios para considerar una prueba lista

- [ ] CI verde en los commits exactos que se van a probar.
- [ ] Revisión de seguridad de autenticación, sesiones, permisos, RLS y operaciones económicas.
- [ ] Migraciones y Edge Functions verificadas en un proyecto de pruebas aislado.
- [ ] Dominio HTTPS y origen CORS configurados.
- [ ] Limpieza automática de metadatos programada y monitorizada.
- [ ] Pruebas manuales desde Telegram completadas.
- [ ] Copia de seguridad y procedimiento de reversión comprobados.
- [ ] Aprobación explícita antes de desplegar o abrir el acceso.

## Límites actuales

La compilación y las pruebas automatizadas no equivalen a una prueba real dentro de Telegram. Aún no hay un proyecto Supabase remoto configurado, un dominio de Mini App publicado ni una integración activa del token $PAN. Este documento es una guía de preparación, no una afirmación de que esos pasos ya se hayan realizado.
