# Preparación y puerta de ejecución local — conciliación económica — V0.1

**Fecha:** 23 de diciembre de 2026  
**Estado:** runbook documental; entorno no inspeccionado ni pruebas ejecutadas.  
**Commit de código de referencia:** `42a03ef8e2af8bf67fdafe22ec04995008ff2abc`.

## 1. Resultado de la preparación

La revisión del código confirma que el repositorio tiene pruebas de handlers basadas en `node:test`, pero `package.json` no declara un script de pruebas. El proyecto incluye `supabase/config.toml` con puertos locales explícitos:

- API local: 54321
- PostgreSQL local: 54332
- Studio local: 54323
- Seed automático: deshabilitado

Las pruebas de handlers no requieren una base de datos porque usan clientes RPC simulados. Para verificar funciones SQL, restricciones, triggers, transacciones y conciliación real se necesita una instancia local de PostgreSQL/Supabase compatible y desechable.

**Limitación actual:** la conexión de GitHub permite leer el repositorio, pero no inspeccionar el equipo del usuario ni ejecutar comandos en un clon local. Por eso no es posible afirmar que Node, Supabase CLI o Docker estén instalados, ni que exista una base local preparada. No se intentó conectar a un servicio remoto.

## 2. Comprobación previa requerida

Cuando exista un entorno de ejecución local autorizado, comprobar en terminal:

```sh
node --version
npm --version
supabase --version
docker --version
docker info
```

Si cualquiera de los componentes requeridos no está instalado o Docker no está disponible, detenerse y documentar el bloqueo; no instalar herramientas ni cambiar configuración automáticamente.

Comprobar el repositorio y la revisión exacta:

```sh
git rev-parse --show-toplevel
git rev-parse HEAD
git status --short
```

La revisión debe coincidir con el commit de referencia indicado. Si no coincide, no adaptar ni ejecutar la suite sobre otra revisión sin revisar diferencias.

## 3. Puerta de seguridad para la base de datos

Antes de iniciar Supabase:

1. Confirmar que el repositorio usa el `supabase/config.toml` inspeccionado.
2. Confirmar que no hay variables de entorno ni archivos de configuración que redirijan CLI o clientes a un proyecto remoto.
3. No copiar ni solicitar claves, tokens, URLs de proyectos alojados o credenciales.
4. No ejecutar `supabase link`, `supabase db push`, `supabase migration up` contra remoto, ni usar dashboard remoto.
5. La única base admitida es la instancia local desechable asociada a los puertos del archivo de configuración.
6. Si no puede demostrarse que el destino es local, detenerse sin ejecutar migraciones ni SQL.

La inicialización de la base local debe considerarse destructiva para cualquier dato que ya exista en esa instancia. Solo continuar si se confirma que es desechable y no contiene una partida u otros datos que deban conservarse.

## 4. Orden de pruebas previsto

### A. Pruebas HTTP con mocks

Una vez confirmado el clon y la revisión, ejecutar:

```sh
node --test
```

Esto ejecuta pruebas nativas de Node detectables en el repositorio. No demuestra que las funciones SQL o la base de datos funcionen; los handlers de economía mockean las respuestas RPC.

### B. Preparación de PostgreSQL local

Solo tras superar la puerta de seguridad:

```sh
supabase start
supabase status
```

Comprobar que los servicios reportados son locales y corresponden a los puertos declarados. Después, y únicamente en una base desechable confirmada:

```sh
supabase db reset
```

Este comando reinicia la base local y aplica las migraciones del proyecto; no se debe ejecutar si el destino no es inequívocamente local. El seed está deshabilitado en la configuración revisada.

### C. Casos SQL con datos sintéticos

Ejecutar en aislamiento y registrar evidencia para:

- F-01: inicialización de billetera + inventario de harina gratuita, repetida para comprobar idempotencia.
- F-03: marketplace entre dos jugadores sintéticos; comprobar débito/crédito y delta agregado cero.
- F-04: publicar una cantidad y cancelar; comprobar reserva y devolución de inventario, sin variación de monedas.
- F-05: entregar pedido con trabajo completado; repetir la misma solicitud y comprobar un único pago/entrega.
- F-06: comprobar un único evento de 10 XP al completar el pedido y distinguirlo del ledger monetario.
- Subcaso de F-02: compra de harina solamente, conforme al precio histórico de 5 monedas/kg; no interpretarlo como aprobación del precio futuro.

F-02 completo permanece bloqueado: no existe todavía el contrato transaccional de compra/consumo de kits del modelo simplificado.

## 5. Diferencias que debe respetar la suite

- El inventario genérico y las reservas de receta admiten `grams` y `units`, no existe un SKU/stock de kits en el contrato de producción actual.
- `enqueue_production` y `reserve_recipe_inputs_internal` conservan el flujo histórico de receta versionada y sus reservas de ingredientes. No convertir un kit en ingrediente ficticio de `BREAD_HOUSE`.
- La publicación del marketplace descuenta unidades del inventario y registra un ajuste monetario cero; la cancelación las devuelve. El stock publicado no vive en un campo separado de inventario reservado.
- La compra P2P transfiere monedas entre comprador y vendedor; el total agregado debe conservarse.
- La entrega actual requiere pedido abierto del mismo jugador, lote completado compatible y claves/idempotencia correctas.
- La XP se concede mediante trigger de transición de pedido abierto a cumplido y tiene unicidad por jugador/fuente/pedido.

## 6. Evidencia que debe guardarse

Para cada caso, registrar:

- revisión exacta del código y estado limpio/sucio del árbol antes de ejecutar;
- confirmación de entorno local y puertos;
- resultado y salida del comando;
- valores iniciales y finales de billetera/inventario;
- filas relevantes del ledger, pedido, trabajo, publicación y XP;
- resultado de repetición idempotente;
- rollback/limpieza de la base desechable.

No registrar tokens, claves, URLs privadas ni datos personales. No adjuntar volcados completos de la base.

## 7. Estado y decisión

Este runbook no se ha ejecutado. No se ha clonado el repositorio, instalado software, iniciado Docker, iniciado Supabase, reiniciado ninguna base, aplicado migraciones ni ejecutado pruebas. La revisión fue estática y documental.

**Puerta siguiente:** disponer de un entorno local de ejecución accesible y confirmar que es desechable. Hasta entonces, no se puede certificar preparación operativa ni declarar pruebas pasadas. No se requiere ninguna acción del usuario ahora.
