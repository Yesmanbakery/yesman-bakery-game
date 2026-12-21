# Plan de programación de limpieza de retención — v0.1

Estado: propuesta operativa; no configurada ni ejecutada en ningún proyecto Supabase alojado.

## Hallazgo

La función `public.cleanup_security_retention()` ya existe y está limitada por llamada:
- Elimina como máximo 1.000 sesiones cuya expiración o revocación tenga más de 30 días.
- Elimina como máximo 1.000 buckets de rate limit expirados hace más de un día.
- Su ejecución está concedida a `service_role`; no está expuesta como Edge Function pública.
- Las pruebas locales de base de datos ya pasaron en GitHub Actions para el commit que contiene esta función y sus pruebas de lotes.

El repositorio no contiene un trabajo programado para esta limpieza. `supabase/README.md` también declara que la programación queda pendiente antes de producción.

## Opción preferida para cuando exista un proyecto alojado

Usar **Supabase Cron (`pg_cron`) para llamar directamente a la función SQL**, en vez de crear una Edge Function pública o usar GitHub Actions para conectarse a la base de datos.

Motivos:
1. La limpieza opera únicamente sobre tablas de la misma base de datos.
2. No necesita una llamada HTTP, `pg_net`, un endpoint adicional ni una clave de servicio guardada para esa llamada.
3. Supabase Cron permite programar y revisar ejecuciones desde el Dashboard o mediante SQL.
4. El comando invoca la función ya acotada; no amplía sus permisos ni su alcance.

Documentación oficial consultada:
- https://supabase.com/docs/guides/cron
- https://supabase.com/docs/guides/cron/quickstart
- https://supabase.com/kb/troubleshooting/revoking-privileges-on-storage-pg_cron-vault-and-extension-objects-has-no-effect-916576

## Cadencia propuesta

Una ejecución diaria es suficiente como punto de partida: la función elimina hasta 1.000 registros de cada tabla por llamada y puede alcanzar los registros pendientes en ejecuciones sucesivas. No hay motivo para ejecutarla cada minuto.

Horario propuesto: diariamente a las 03:30 UTC, sujeto a confirmar zona horaria operativa y carga real del proyecto.

SQL de referencia — **no ejecutar todavía**:

```sql
select cron.schedule(
  'yesman-security-retention-cleanup',
  '30 3 * * *',
  $$select * from public.cleanup_security_retention();$$
);
```

En Supabase, los trabajos Cron se ejecutan con el rol que los programa. La documentación de Supabase indica que `postgres` es el rol que tiene acceso al esquema `cron` de forma predeterminada. Antes de crear el trabajo, verificar en el proyecto alojado:
- que `pg_cron` esté disponible y habilitado;
- que el trabajo se programe desde el rol `postgres`;
- que ese rol pueda ejecutar `public.cleanup_security_retention()`;
- que no exista ya un trabajo con el mismo nombre.

## Verificación posterior a una futura activación

Consultar el trabajo:

```sql
select jobid, jobname, username, schedule, active
from cron.job
where jobname = 'yesman-security-retention-cleanup';
```

Revisar sus ejecuciones:

```sql
select jobid, status, start_time, end_time, return_message
from cron.job_run_details
where jobid = (
  select jobid
  from cron.job
  where jobname = 'yesman-security-retention-cleanup'
)
order by start_time desc
limit 10;
```

También se debe confirmar que la función informa cantidades eliminadas y que no toca sesiones activas ni registros dentro de los períodos de gracia. Conservar la política de lotes de 1.000 por tabla y vigilar fallos repetidos o acumulación de registros antiguos.

## Límites y seguridad

- No programar mediante una migración en esta etapa: no hay proyecto alojado conectado y no se quiere activar el job automáticamente en cada entorno o rama.
- No crear una Edge Function pública para esta tarea.
- No guardar claves de servicio en GitHub Actions ni en el repositorio.
- No habilitar `pg_net` ni Vault para esta limpieza SQL directa; no hacen falta.
- No ejecutar el SQL de referencia en local, preview o producción durante esta etapa.
- No aplicar migraciones remotas, conectar Supabase ni desplegar funciones.
- La activación futura requiere una revisión del proyecto alojado, confirmación de permisos y autorización explícita.

## Decisión

**Recomendación:** mantener la función actual sin cambios y, cuando exista un proyecto Supabase alojado aprobado para producción, programarla una vez al día con Supabase Cron desde el Dashboard/SQL Editor, verificando el rol y el historial de ejecuciones. Hasta entonces, la limpieza sigue siendo manual/no programada y el backend no debe considerarse listo para producción.
