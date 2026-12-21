# Plan de recuperación de Supabase para YESMAN BAKERY — V0.1

**Propósito:** definir una recuperación verificable para el entorno de pruebas antes de habilitar jugadores. Este documento es un procedimiento de preparación, no una autorización para ejecutar copias, restauraciones ni cambios remotos.

## 1. Entornos y principio de seguridad

- El proyecto hospedado `yesman-bakery-test` es un entorno dedicado de pruebas.
- Las pruebas automatizadas usan una base Supabase local desechable.
- Nunca ejecutar `supabase db reset` contra un proyecto hospedado. Ese comando recrea y borra la base local.
- Nunca restaurar encima del proyecto de origen. Restaurar siempre en un proyecto nuevo, aislado y previamente identificado.
- No incluir claves, tokens, contraseñas ni cadenas de conexión en Git, documentos compartidos o conversaciones.

## 2. Estado inicial y reconstrucción

Mientras el proyecto hospedado no tenga migraciones ni datos de jugadores, su reconstrucción prevista es:

1. Crear o seleccionar un proyecto dedicado de pruebas, con plan y costes confirmados.
2. Verificar referencia, organización, región y estado antes de cualquier operación.
3. Revisar el conjunto ordenado de migraciones y sus pruebas locales.
4. Aplicar migraciones únicamente tras aprobación expresa y confirmación de que el destino es el proyecto de pruebas correcto.
5. Desplegar funciones y secretos por separado, después de revisar sus permisos y variables.
6. Ejecutar pruebas funcionales con cuentas de prueba, nunca con datos personales reales.

La reconstrucción desde migraciones no reemplaza un backup cuando ya existen datos que deban conservarse.

## 3. Contenido mínimo de una copia recuperable

Antes de almacenar progreso valioso de jugadores, la copia debe cubrir y documentar por separado:

- **PostgreSQL:** esquema, datos y definiciones de roles/permisos necesarios.
- **Storage:** objetos binarios y su correspondencia con los metadatos de la base. Los backups de la base de datos no incluyen por sí solos los archivos almacenados mediante Storage API.
- **Auth:** configuración del proveedor, plantillas, URLs de redirección y ajustes relevantes. No exportar contraseñas ni secretos de usuarios.
- **Edge Functions:** código y versiones desplegadas.
- **Secretos:** inventario de nombres y responsables de rotación; los valores se vuelven a introducir desde el almacén seguro, nunca se copian al repositorio.
- **Configuración externa:** webhooks, Realtime, dominios, CORS, políticas de acceso y configuración de Telegram.

En el plan Free no debe suponerse que existe un backup administrado con restauración puntual equivalente a los planes superiores. Antes de datos relevantes, establecer exportaciones externas y confirmar sus límites.

## 4. Procedimiento de restauración controlada

1. Abrir un proyecto Supabase nuevo y vacío, dedicado exclusivamente a restauración.
2. Confirmar por escrito el ID, organización, región y plan del destino.
3. Restaurar roles y permisos requeridos, esquema y datos en el orden compatible con las dependencias.
4. Restaurar los objetos de Storage por separado y verificar sus rutas/IDs.
5. Reaplicar configuración de Auth, Realtime, webhooks, Edge Functions y secretos desde fuentes seguras.
6. Revisar RLS, políticas, grants, funciones SECURITY DEFINER, triggers y event triggers.
7. Ejecutar las pruebas automatizadas y las comprobaciones de reconciliación de economía.
8. Probar inicio de sesión, lectura de estado, inventario, producción, pedidos, logout y persistencia con cuentas sintéticas.
9. Comparar conteos y saldos contra el inventario del backup.
10. No cambiar tráfico ni invitar jugadores hasta aprobar el resultado de la restauración.

## 5. Ensayo obligatorio antes de datos reales

El ensayo debe demostrar que una copia puede restaurarse en un proyecto nuevo y que el juego funciona después de la restauración. Un archivo exportado sin ensayo de restauración no se considera recuperación comprobada.

Registrar en el informe del ensayo: fecha, proyecto de origen y destino, versión de migraciones, componentes incluidos/excluidos, resultados de pruebas, diferencias detectadas y aprobación responsable. No registrar secretos.

## 6. Acciones prohibidas sin aprobación expresa

- Aplicar migraciones al proyecto hospedado.
- Ejecutar restauraciones o sobrescribir bases.
- Cambiar configuración de Auth, Storage, Realtime, políticas o event triggers.
- Desplegar Edge Functions o cargar secretos.
- Programar tareas automáticas de limpieza.
- Conectar producción, datos reales, wallets o PAN.

**Estado:** plan documental inicial. No se ha ejecutado backup ni restauración y no se ha modificado la base hospedada.
