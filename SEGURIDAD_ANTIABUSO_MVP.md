# YESMAN BAKERY — Seguridad y controles antiabuso del MVP

Estado: implementación en revisión dentro de `backend/schema-foundation`. No desplegado.

## Objetivo

Reducir abuso accidental o automatizado sin exigir CAPTCHA ni añadir fricción al inicio del juego. Los límites se aplican en el servidor; el navegador no puede decidir su identidad ni aumentar sus propios cupos.

## Límites iniciales

| Operación | Límite por jugador | Ventana |
|---|---:|---:|
| Crear sesión desde Telegram | 5 solicitudes | 10 minutos |
| Consultar estado de panadería | 60 solicitudes | 1 minuto |
| Encolar producción | 20 solicitudes | 1 minuto |
| Completar pedido | 20 solicitudes | 1 minuto |
| Comprar harina | 10 solicitudes | 1 minuto |
| Cambiar apodo | 5 solicitudes | 1 hora |

Son valores iniciales conservadores que se deben observar y ajustar con pruebas de uso real. Superar un límite devuelve HTTP 429 y un encabezado `Retry-After`.

## Diseño técnico

- Cada sesión se resuelve en el servidor; el ID de jugador nunca se acepta desde el cuerpo del cliente.
- Cada jugador puede mantener hasta cinco sesiones activas. Al crear una sexta, una función SQL transaccional revoca las sesiones expiradas y la más antigua antes de guardar la nueva.
- La creación de sesiones se serializa mediante un bloqueo transaccional por jugador para evitar que dos inicios de sesión simultáneos superen el límite.
- La sesión de Telegram se crea solo después de validar la firma HMAC y la vigencia de `initData`.
- Los contadores se guardan en `rate_limit_buckets`, protegida con RLS y sin permisos para `anon` ni `authenticated`.
- Las Edge Functions calculan un SHA-256 del ámbito de límite. No se guarda el ID de Telegram ni el ID de jugador como clave de contador.
- `consume_rate_limit` es una función SQL transaccional, con bloqueo por ámbito, ventana fija y ejecución exclusiva de `service_role`.
- Si el servicio de límites falla, la solicitud se rechaza de forma segura con error del servidor; no se omite el control.
- Los endpoints de economía siguen validando idempotencia y ejecutando los cambios económicos de forma atómica. El rate limit es una capa adicional, no reemplaza esas garantías.

## Límites conocidos y trabajo pendiente

- Los límites actuales son por cuenta/jugador verificado. No constituyen todavía un límite global por dirección IP ni una defensa completa contra granjas de cuentas.
- No se confía en cabeceras de IP reenviadas por el cliente sin confirmar primero cuáles añade y protege la infraestructura de ejecución.
- La tabla conserva un contador por ámbito y ventana reciente; antes de crecer a gran escala se debe añadir una política de limpieza programada y monitoreo.
- Los límites se deben revisar con telemetría real para evitar bloquear a jugadores legítimos.
- La limpieza automática de sesiones expiradas y revocadas sigue pendiente; el límite de cinco sesiones activas no elimina todavía las filas históricas.
- Aún faltan pruebas de carga y concurrencia contra un entorno de pruebas controlado.
- No se añade CAPTCHA en esta etapa; primero se medirá si hace falta.

## Estado de despliegue

Esta implementación solo está en la rama de revisión. No se ha conectado Supabase remoto, no se ha aplicado ninguna migración a producción y no se ha habilitado un servicio público nuevo.
