# Addendum — administración mínima de invitaciones para beta familiar — V0.1

**Fecha:** 23 de diciembre de 2026  
**Rama:** `docs/catalogo-recetas-ficticias-v0-1`  
**Base de código:** `fix/telegram-resource-feedback-visual-v2`, commit `42a03ef8e2af8bf67fdafe22ec04995008ff2abc`.  
**Tipo:** diseño y controles; no implementación.

## 1. Conclusión

La propuesta de allowlist exige administración exclusivamente del lado servidor, pero todavía no define un procedimiento operativo concreto para alta, activación y revocación. Para una beta de hasta 10 familiares no se justifica crear ahora un panel administrativo dentro del juego. El cupo máximo de 10 plazas simultáneas debe imponerse de forma atómica en servidor; los criterios consolidados están en `PUERTAS_UNICAS_PREPARACION_BETA_PRIVADA_MAX10_V0_1.md`.

La recomendación es mantener la administración fuera de la Mini App y fuera del bundle del navegador. La opción técnica exacta debe elegirse después de revisar las capacidades existentes del repositorio y del entorno aislado.

## 2. Flujo administrativo mínimo recomendado

Cada operación debe ser explícita y auditable:

1. **Crear invitación:** registrar el identificador Telegram verificado como texto, con estado inicial `invited`; no crear jugador ni recursos.
2. **Activar invitación:** cambiar el estado a `active` mediante una operación administrativa controlada. La activación es el único paso que concede acceso.
3. **Revocar invitación:** cambiar a `revoked` e invalidar todas las sesiones del jugador en una operación atómica.
4. **Consultar estado:** devolver únicamente el estado necesario al operador autorizado; nunca publicar la lista ni exponerla a jugadores.
5. **Reactivar:** si se permite, debe ser una acción explícita, registrada y equivalente a una nueva concesión de acceso. No reactivar automáticamente una invitación revocada.

No debe existir auto-registro, auto-activación, endpoint público de invitación ni privilegio administrativo en el cliente.

## 3. Opciones de implementación a evaluar (sin elegir todavía)

### Opción A — herramienta administrativa fuera del juego

Un procedimiento o herramienta ejecutada por una persona autorizada en un entorno controlado, que llama una operación de servidor protegida. Las credenciales privilegiadas permanecen en el entorno seguro y nunca se incluyen en código cliente, repositorio o mensajes.

**Ventajas:** no añade interfaz pública ni superficie administrativa a la Mini App.  
**Riesgos a revisar:** custodia de credenciales, autenticación del operador, trazabilidad, manejo de errores y prevención de ejecución accidental contra producción.

### Opción B — endpoint administrativo protegido

Una función de servidor separada, con autenticación administrativa fuerte y autorización independiente de la sesión normal de jugador.

**Ventajas:** operación repetible y auditable.  
**Riesgos a revisar:** aumenta la superficie de ataque; debe impedir invocación por jugadores, validar cada acción y no depender únicamente de CORS, URL secreta o conocimiento de un identificador.

### Opción C — panel dentro de la Mini App

**No recomendado para la beta inicial.** Aumenta complejidad y riesgo de exposición; solo se reconsideraría si existe una necesidad real y un sistema de roles administrativos ya probado.

## 4. Controles obligatorios, cualquiera que sea la opción

- Privilegio mínimo: la operación solo puede administrar invitaciones y revocar las sesiones necesarias.
- Ninguna clave `service_role` ni secreto del bot en navegador, bundle, logs, documentación compartida o historial de chat.
- Autenticación y autorización administrativa verificadas en servidor; no confiar en ocultar botones, rutas o URLs.
- Validar formato y unicidad del identificador Telegram; tratarlo como texto para evitar pérdida de precisión.
- Operaciones idempotentes: repetir alta/activación/revocación no debe duplicar jugadores, recursos ni sesiones.
- Revocación atómica de invitación y sesiones.
- Respuestas genéricas a usuarios no autorizados; evitar enumeración de cuentas.
- Registro de auditoría con acción, fecha y resultado, evitando incluir tokens, initData o identificadores completos innecesarios.
- Entorno objetivo explícito y protección contra ejecutar accidentalmente una operación administrativa sobre producción.
- Pruebas de autorización: operador permitido, operador no permitido, jugador normal, credencial ausente/incorrecta, error de base de datos y solicitudes concurrentes.

## 5. Decisiones todavía abiertas

No están decididos:
- quién será el operador administrativo;
- qué método de autenticación administrativa existe y puede reutilizarse;
- si la primera implementación usará una herramienta externa o un endpoint protegido;
- si se permitirá reactivar invitaciones;
- qué mecanismo de auditoría ya existe y qué retención corresponde.

No se deben inventar usuarios administrativos ni almacenar identificadores reales de familiares en documentos de diseño. Los participantes se incorporarán solo después de que el usuario decida y autorice el procedimiento.

## 6. Próxima revisión técnica segura

Antes de programar, inspeccionar en la rama base únicamente:
1. convenciones existentes de Edge Functions y autenticación de operadores;
2. patrón de uso de secretos de servidor y permisos SQL;
3. inicialización transaccional de jugador, wallet, inventario y pedidos;
4. mecanismo de auditoría/logs sin datos sensibles;
5. configuración de entornos para garantizar que las pruebas no alcancen producción.

Si no existe una vía administrativa segura reutilizable, presentar una comparación técnica y pedir autorización concreta antes de crearla.

## 7. Estado y límites

Solo documentación. No se modificó código, SQL, migraciones, UI, base de datos, configuración del bot, token, partida ni preview. No se consultó Supabase remoto, no se ejecutaron pruebas, no se crearon participantes ni se activaron invitaciones.

**Bloqueo vigente:** beta cerrada hasta que la allowlist, la administración y la revocación se implementen y prueben en entorno aislado.
