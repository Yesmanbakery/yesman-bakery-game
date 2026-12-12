# YESMAN BAKERY — especificación técnica de mejoras de equipos

**Versión:** diseño técnico 0.1  
**Estado:** propuesta para revisión; no implementa tablas, RPC, compras ni efectos en el juego.  
**Base funcional:** economía MVP, libro económico append-only, sesiones de jugador y progresión XP.

## 1. Objetivo y límites

Definir cómo incorporar mejoras de equipos sin permitir cobros duplicados, cambios retroactivos en producciones existentes ni decisiones de economía desde el cliente.

Esta especificación prepara una implementación posterior. No aprueba precios, requisitos de nivel, porcentajes de ahorro, duración, catálogo comercial ni la mejora Horno eficiente I. Esos parámetros permanecen pendientes de simulación y pruebas de juego.

Fuera de alcance: token PAN, wallets blockchain, pagos reales, depósitos, retiros, intercambios, compras con dinero real y cualquier ingreso automático.

## 2. Modelo conceptual

Separar cuatro conceptos:

1. **Definición de mejora:** qué mejora existe, para qué equipo sirve y qué efecto podría aplicar.
2. **Versión de definición:** conjunto inmutable de requisitos, costo y configuración del efecto aprobado para una versión concreta.
3. **Propiedad del jugador:** qué nivel de esa mejora tiene el jugador y desde qué versión se activó.
4. **Historial de adquisición:** cada intento exitoso de compra, con referencia al movimiento económico y a la versión exacta adquirida.

La definición no es propiedad; publicar una mejora en el catálogo nunca debe concederla automáticamente.

### 2.1 Catálogo versionado

Campos conceptuales mínimos:

- upgrade_code: identificador estable, único y legible.
- version: entero positivo; combinación única con upgrade_code.
- equipment_code: equipo al que pertenece.
- display_name y descripción localizada o clave de traducción.
- required_level: requisito de progresión, pendiente de balance.
- prerequisite_upgrade_code y versión/requisito, sólo si una cadena de mejoras lo necesita.
- cost_coins: costo ficticio no negativo; no se define en esta etapa.
- effect_type y effect_config: efecto tipado, validado por servidor y con unidades explícitas.
- status: draft, available o retired.
- fechas de vigencia y metadatos de auditoría.

Reglas:
- Una versión publicada no se edita en sitio. Cualquier cambio de costo, requisito o efecto crea una nueva versión.
- draft no se puede comprar. retired bloquea nuevas compras, pero no borra propiedad histórica.
- No usar JSON arbitrario enviado por el cliente. El servidor valida cada effect_type contra un esquema conocido y límites permitidos.
- No activar simultáneamente versiones incompatibles de una misma mejora salvo que una regla explícita lo permita.

### 2.2 Propiedad actual

La propiedad debe tener una fila por jugador y mejora, con:

- player_id, upgrade_code;
- versión adquirida y nivel/rango, si el diseño admite niveles;
- fecha de activación;
- referencia al evento de adquisición que la originó.

Restricciones:
- clave única (player_id, upgrade_code) para una mejora única;
- no aceptar niveles negativos, saltos de nivel ni propiedad enviada por el cliente;
- no borrar ni degradar silenciosamente propiedad adquirida;
- si se permite subir de rango, cada rango se compra como una operación separada, con sus propios requisitos y evento.

### 2.3 Historial de compras

Registro append-only de cada adquisición confirmada:

- identificador de evento;
- jugador y mejora/versión;
- costo debitado;
- idempotency_key;
- ledger_id y referencia a la operación;
- fecha y resultado confirmado.

Una compra exitosa debe poder reconstruirse desde el historial y el ledger. No se permite editar ni borrar compras confirmadas. Un error se corrige con una operación compensatoria auditable, nunca alterando el registro original.

## 3. Contrato de compra en servidor

La futura operación purchase-equipment-upgrade debe aceptar sólo el código de mejora y una clave de idempotencia. La identidad del jugador se obtiene de la sesión autenticada; el cliente no envía player_id, precio, nivel, efecto, saldo ni versión a activar.

Secuencia transaccional obligatoria:

1. Validar sesión, jugador activo y formato de clave de idempotencia.
2. Resolver la versión actualmente disponible del catálogo desde datos confiables del servidor.
3. Tomar bloqueos en un orden consistente: wallet del jugador, propiedad de la mejora y registros relacionados.
4. Comprobar que la versión está disponible, que el jugador cumple nivel y prerrequisitos, y que no posee ya la mejora única.
5. Comprobar saldo suficiente.
6. Debitar monedas mediante el mecanismo interno transaccional existente y registrar purchase negativo en economy_ledger.
7. Insertar el evento de adquisición y activar/actualizar la propiedad.
8. Confirmar todo junto; cualquier error revierte débito, ledger, evento y propiedad.

La función debe usar la misma transacción PostgreSQL para todos los pasos. No hacer una llamada HTTP a otra función entre el débito y la activación.

### 3.1 Idempotencia y concurrencia

- La clave se limita por jugador y operación, y debe tener unicidad en el historial o registro de operaciones.
- Si llega la misma clave con el mismo contenido, devolver el resultado original sin volver a debitar.
- Si se reutiliza con otro código de mejora o payload, rechazarla.
- Dos claves distintas intentando comprar una mejora única simultáneamente: sólo una puede confirmar; la otra debe recibir respuesta de “ya adquirida” sin cobro.
- Dos solicitudes simultáneas sobre el mismo saldo deben serializarse con bloqueo de wallet y nunca permitir saldo negativo.
- El débito del ledger y la propiedad no pueden quedar en estados parciales.
- El resultado de un reintento debe ser estable aunque el saldo actual del jugador haya cambiado después de la compra original.

## 4. Integración con la economía existente

El esquema actual usa economy_ledger append-only, con unicidad (player_id, idempotency_key). El tipo purchase ya representa un débito y el ledger conserva reference_id y reason.

Antes de implementar, verificar en el código vigente:
- firma y permisos de apply_coin_transaction_internal;
- restricciones de signo del tipo purchase;
- política de claves de idempotencia compartidas con compras de harina;
- forma de generar y validar referencias de operaciones;
- triggers, permisos y RLS vigentes.

La compra de equipo no debe escribir directamente en player_wallets ni insertar directamente en economy_ledger desde el cliente. Debe invocar la lógica interna desde una RPC SECURITY DEFINER de alcance mínimo, con search_path seguro, permisos revocados para roles públicos y ejecución sólo por el backend de confianza.

No reutilizar una clave de idempotencia de compra de harina para una mejora. Definir y documentar un espacio de nombres por operación.

## 5. Aplicación de efectos a producción

Una mejora nunca modifica trabajos ya creados, ni siquiera si siguen en cola.

Para cada trabajo nuevo, el servidor debe resolver y guardar una instantánea de las reglas efectivas en el momento de crear el trabajo, incluyendo como mínimo:
- versión de receta;
- costo operativo reservado;
- duración;
- cantidades de ingredientes;
- versión/configuración de mejora aplicada, si afecta el trabajo.

El trabajo en curso conserva esa instantánea hasta terminar. Una compra posterior o una actualización del catálogo sólo afecta trabajos creados después de la activación, según las reglas vigentes.

**Punto de revisión:** el esquema actual de production_jobs ya guarda receta/versión, costo operativo reservado, harina reservada y tiempos, pero no contiene todavía una referencia explícita a la versión de mejora aplicada. Antes de codificar se debe decidir si conviene añadir una columna de snapshot, una tabla hija de efectos aplicados o ampliar una instantánea estructurada. Elegir la opción más auditable y compatible con consultas; no implementar ambas.

## 6. API y experiencia de usuario

La pantalla de equipos debe distinguir claramente:
- mejoras disponibles;
- bloqueadas y el requisito que falta;
- ya adquiridas;
- retiradas/no disponibles para nuevas compras.

Antes de confirmar, mostrar costo, efecto exacto, unidad, requisitos y saldo restante estimado. El texto debe explicar que el efecto sólo aplica a trabajos nuevos cuando corresponda.

El cliente sólo solicita la compra y muestra la respuesta del servidor. No calcula el saldo autoritativo, no activa efectos, no cambia el nivel de equipo y no puede simular una compra exitosa. Ante timeout, conserva la misma clave para reintentar la misma operación.

La respuesta de estado puede incluir catálogo visible y propiedad del jugador, pero nunca exponer secretos ni conceder autoridad al cliente.

## 7. Seguridad, auditoría y privacidad

- RLS habilitado en tablas nuevas; sin acceso directo de anon ni authenticated.
- Sólo funciones de backend con privilegios mínimos pueden leer/escribir datos privados de adquisición.
- SECURITY DEFINER con search_path seguro y EXECUTE revocado a public, anon y authenticated.
- Validación estricta de códigos, versiones, unidades, costos y límites de efecto en servidor.
- No registrar tokens de sesión, initData, claves secretas ni datos personales innecesarios.
- Mantener el ledger y el historial como registros append-only.
- Limitar frecuencia de compra y registrar fallos relevantes sin filtrar información sensible.
- No confiar en precio, nivel, efecto o saldo enviados desde el navegador.

## 8. Pruebas de aceptación obligatorias

1. Compra válida: un débito, un ledger, un evento y una propiedad.
2. Saldo insuficiente: ningún cambio en wallet, ledger, historial o propiedad.
3. Nivel insuficiente: ningún cobro.
4. Prerrequisito ausente: ningún cobro.
5. Mejora en draft o retired: ningún cobro.
6. Doble toque con la misma clave: una sola compra y respuesta idempotente.
7. Misma clave con otro código/payload: rechazo sin segundo débito.
8. Dos claves simultáneas para una mejora única: una compra como máximo.
9. Dos compras simultáneas de mejoras distintas con saldo limitado: nunca saldo negativo.
10. Fallo simulado entre débito y activación: rollback completo.
11. Lectura/escritura directa desde anon y authenticated: denegada.
12. El cliente no puede alterar precio, requisito, efecto, jugador ni versión.
13. Compra después de iniciar un lote: no cambia ese lote.
14. Actualizar/retirar una versión: el historial y la propiedad anterior siguen siendo legibles.
15. Reintento después de que el servidor confirmó pero se perdió la respuesta: no cobra otra vez.

## 9. Decisiones pendientes antes de migraciones

- Si la primera mejora será Horno eficiente I u otra alternativa.
- Efecto exacto y unidad medible.
- Requisitos de nivel y prerrequisitos.
- Costo y protección del capital operativo mínimo.
- Si una mejora es única, acumulable o por rangos.
- Cómo se representa la instantánea de efectos en cada trabajo.
- Qué catálogo y datos se muestran en la Mini App.
- Pruebas de balance con sesiones reales o una simulación representativa.

## 10. Orden de implementación propuesto

1. Revisar esta especificación y cerrar las decisiones de modelo.
2. Completar simulaciones de economía y aprobar un único efecto inicial.
3. Diseñar migración mínima con catálogo versionado, propiedad e historial.
4. Añadir RPC transaccional e idempotente y pruebas de concurrencia/rollback.
5. Añadir snapshot de efecto a trabajos nuevos.
6. Añadir endpoint autenticado y lectura de estado.
7. Añadir interfaz de consulta y confirmación.
8. Probar en entorno aislado antes de cualquier despliegue.

**Regla de seguridad:** hasta completar y aprobar esas etapas, las mejoras siguen siendo documentación y simulación. No hay compras, efectos activos ni cambios en la economía ejecutable.
