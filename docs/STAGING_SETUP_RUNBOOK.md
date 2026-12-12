# YESMAN BAKERY — guía para preparar el entorno de prueba

**Versión:** 1.0  
**Estado:** guía de preparación; no despliega ni conecta servicios.  
**Público:** primera prueba técnica en un entorno aislado.

## 1. Antes de empezar

La prueba completa requiere acceso a un computador. El teléfono servirá después para abrir la Mini App desde Telegram.

Instalar y comprobar:

- Git.
- Node.js 20.
- Docker Desktop en ejecución.
- Supabase CLI 3.6.0.
- Una cuenta de prueba de Telegram y un bot creado para pruebas.
- Un proyecto Supabase separado, sólo si se va a probar en la nube.

No usar el proyecto de producción de ningún servicio. No compartir claves, tokens, archivos `.env`, códigos de inicio de sesión ni capturas que los muestren.

## 2. Descargar el proyecto

Clonar únicamente el repositorio nuevo:

```sh
git clone https://github.com/Yesmanbakery/yesman-bakery-game.git
cd yesman-bakery-game
```

Las funciones de backend y la interfaz están actualmente en ramas/PR separados. Antes de ejecutar una prueba integrada, el responsable técnico debe preparar una rama de integración temporal con las versiones revisadas de backend y frontend. No asumir que `main` ya contiene todos los PR abiertos.

## 3. Comprobar el backend local

Con Docker abierto y desde la raíz del repositorio, usar la versión revisada de la rama de backend:

```sh
supabase --version
supabase start -x studio,imgproxy,mailpit
supabase db reset
supabase test db
supabase stop
```

Advertencia: `supabase db reset` destruye y reconstruye la base de datos local. Nunca ejecutar ese comando apuntando a un proyecto remoto.

La guía oficial del proyecto indica que estas pruebas requieren Supabase CLI 3.6.0 y Docker. Si una orden falla, detenerse y conservar el mensaje de error; no improvisar comandos contra un proyecto remoto.

## 4. Configuración del cliente web

La interfaz reconoce dos variables públicas de compilación:

- `VITE_SUPABASE_URL`
- `VITE_SUPABASE_ANON_KEY`

Crear un archivo local `.env.local` en la raíz del proyecto integrado, con los valores del proyecto de pruebas:

```dotenv
VITE_SUPABASE_URL=https://TU-PROYECTO-DE-PRUEBAS.supabase.co
VITE_SUPABASE_ANON_KEY=TU_CLAVE_PUBLICA_ANON
```

Sustituir los textos de ejemplo por los valores reales. No enviar esos valores al chat ni publicarlos en GitHub. La clave anon es pública por diseño, pero debe corresponder al proyecto de pruebas; nunca poner aquí una clave service-role ni el token del bot.

Después:

```sh
npm install
npm run build
```

Para abrir el cliente en el navegador durante una comprobación visual no autenticada:

```sh
npm run dev
```

La demo de navegador es ficticia y local. No prueba el acceso real de Telegram ni la economía persistida en Supabase.

## 5. Secretos exclusivos del backend

En el almacén de secretos del proyecto Supabase de pruebas deben existir:

- `TELEGRAM_BOT_TOKEN`
- `GAME_CORS_ORIGIN`
- `SUPABASE_URL` (proporcionado por Supabase)
- `SUPABASE_SERVICE_ROLE_KEY` (proporcionado por Supabase)

`GAME_CORS_ORIGIN` debe ser el origen HTTPS exacto de la Mini App, sólo esquema y dominio, sin ruta ni barra final. Ejemplo ilustrativo: `https://juego.ejemplo.com`.

El token del bot y la clave service-role nunca deben aparecer en variables `VITE_*`, código del navegador, repositorio, capturas o mensajes. No desplegar Edge Functions hasta revisar los secretos y confirmar que el dominio de pruebas está controlado por el equipo.

## 6. Preparación de Telegram

1. Crear o seleccionar un bot dedicado a pruebas.
2. Configurar un dominio HTTPS de pruebas bajo control del equipo.
3. Registrar ese dominio como dominio permitido para la Mini App del bot.
4. Configurar el mismo origen exacto en `GAME_CORS_ORIGIN`.
5. Abrir la Mini App desde el botón del bot dentro de Telegram, no desde una pestaña normal del navegador.

El backend valida el `initData` firmado de Telegram. El nombre o ID que la interfaz muestre sin esa validación no constituye autenticación.

## 7. Orden seguro de despliegue a un proyecto de pruebas

Sólo después de revisar la rama de integración y confirmar que el proyecto Supabase es de pruebas:

1. Verificar URL y nombre del proyecto en el panel de Supabase.
2. Revisar la lista y el orden de migraciones que se van a aplicar.
3. Aplicar migraciones al proyecto de pruebas.
4. Configurar secretos del servidor en el panel de Supabase.
5. Desplegar las siete Edge Functions desde la misma versión revisada.
6. Configurar la URL y la clave anon del proyecto en el entorno web de pruebas.
7. Publicar la web en un dominio HTTPS de pruebas.
8. Configurar el dominio en Telegram y comprobar CORS.
9. Ejecutar el plan `TEST_PLAYBOOK_V1.md` con una cuenta nueva.

No ejecutar migraciones, despliegues ni cambios de secretos en un proyecto real durante esta ronda.

## 8. Lista de bloqueo antes de la primera sesión real

- [ ] Proyecto Supabase identificado como PRUEBAS.
- [ ] Rama de integración revisada y con commits registrados.
- [ ] Migraciones inspeccionadas y aplicadas sólo a pruebas.
- [ ] Siete funciones desplegadas desde la misma revisión.
- [ ] Secretos guardados sólo en Supabase.
- [ ] Dominio HTTPS controlado por el equipo.
- [ ] CORS configurado con el origen exacto.
- [ ] Bot de Telegram dedicado a pruebas.
- [ ] Cliente configurado con URL y clave anon de pruebas.
- [ ] Cuenta de Telegram de prueba disponible.
- [ ] Confirmado que no hay pagos, wallet, PAN, depósitos ni retiros.
- [ ] Plan de aceptación listo y evidencia sin secretos.

## 9. Lo que no se debe hacer todavía

- No fusionar los PR de funcionalidad a `main` como atajo para probar.
- No publicar en un dominio de producción.
- No usar claves service-role en el frontend.
- No compartir el token de Telegram con nadie.
- No conectar wallets ni activar $PAN.
- No activar compras de mejoras de equipos: siguen en diseño y simulación.
- No declarar aprobada la prueba hasta verificar también los datos persistidos y el ledger.

## 10. Criterio de salida

El entorno está listo cuando una cuenta nueva puede abrir la Mini App desde Telegram, autenticarse con initData verificado, recibir recursos iniciales una sola vez y consultar el estado desde Supabase. Después se ejecutan todas las pruebas de producción, ventas, progresión y seguridad del playbook.
