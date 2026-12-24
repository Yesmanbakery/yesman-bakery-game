# Plan de primera prueba controlada en Telegram — Bakery Dulce Linaje M&R — máximo 10 familiares — V0.1

**Fecha:** 23 de diciembre de 2026  
**Estado:** plan de prueba; NO es autorización para abrir beta.  
**Objetivo:** llegar a una primera prueba real de Mini App en Telegram con hasta 10 familiares, sin exponer la aplicación al público ni conceder recursos a cuentas no invitadas.

## 1. Regla de apertura

No se debe pedir a familiares que abran el bot ni compartir el enlace de la Mini App hasta que todas las puertas P0 de este documento estén verificadas con evidencia. Que una URL de preview cargue en un navegador no demuestra que la Mini App esté lista ni privada.

## 2. Puertas P0 — bloquean cualquier invitación

### P0.1 — Autorización de participantes

- Lista de invitaciones administrada en servidor, máximo 10 plazas reservadas.
- La plaza 11 se rechaza incluso bajo dos altas simultáneas.
- Una invitación pendiente no puede jugar.
- Una identidad sin invitación no puede crear jugador, wallet, inventario, pedidos ni sesión.
- La comprobación se realiza antes de cualquier efecto de alta.
- Fallos de lectura, errores y timeouts deniegan por defecto.

**Evidencia:** pruebas automatizadas positivas y negativas, incluida concurrencia real con datos sintéticos.

### P0.2 — Sesiones y revocación

- Resolver compartido verifica invitación activa en cada petición protegida.
- Revocar invalida todas las sesiones del jugador.
- Inicio de sesión concurrente con revocación no deja credenciales utilizables después de confirmar la revocación.
- Token antiguo, expirado o revocado es rechazado por todas las rutas protegidas.
- Errores al comprobar autorización no permiten continuar.

**Evidencia:** pruebas automatizadas de varias sesiones, revocación, concurrencia y denegación por defecto.

### P0.3 — Administración segura

- Existe un operador humano identificado y autorizado en servidor.
- Crear, activar y revocar invitaciones requiere autenticación administrativa real.
- No se utiliza CORS, una URL secreta ni la sesión normal de jugador como autorización.
- No se expone `service_role`, token de bot ni otro secreto al cliente.
- Hay registro de quién realizó cada cambio, cuándo y con qué resultado.
- El operador puede consultar cupo agregado sin revelar datos personales a los demás familiares.

**Evidencia:** revisión de permisos y prueba negativa de que una sesión normal no puede administrar invitaciones.

### P0.4 — Entorno de prueba aislado

- La primera prueba se realiza en un entorno de desarrollo/preview identificado, con proyecto de base de datos aislado y datos sintéticos.
- Confirmar inequívocamente el commit desplegado y que el deployment está READY.
- Confirmar que ninguna variable ni conexión apunta a producción.
- Migraciones revisadas, aplicadas únicamente al entorno aislado y con evidencia de versión.
- No usar balances, wallets, usuarios ni datos de producción.
- Disponer de una forma verificada de cerrar el acceso y revocar las sesiones de prueba.

**Evidencia:** identificador del deployment, commit, proyecto/entorno de base de datos y comprobación de configuración sin revelar secretos.

### P0.5 — Telegram Mini App

- Bot y URL Web App configurados por el propietario mediante el flujo oficial de Telegram.
- La URL apunta exclusivamente al entorno aislado aprobado.
- La apertura desde el botón/menú oficial del bot funciona en Telegram móvil.
- La aplicación valida initData en servidor; no confía en `initDataUnsafe` como identidad.
- Pruebas con initData válido, alterado, duplicado, expirado y ausente.
- Verificar navegación, carga inicial, errores de red y reintento sin duplicar recursos.

**Evidencia:** recorrido controlado del propietario y pruebas de validación de initData. No se publicará el enlace de invitación hasta completar esta puerta.

## 3. Puertas P1 — antes de ampliar más allá de la primera sesión

- Probar en Android y iOS si ambos están dentro del grupo de prueba.
- Probar retorno a la Mini App, cierre y reapertura, pérdida de red y expiración de sesión.
- Confirmar que el refresco de estado no duplica recompensas ni recursos.
- Comprobar registro operativo de errores sin datos sensibles, con identificador de correlación.
- Definir canal de feedback y explicar que es una beta experimental, sin valor monetario ni promesa de ganancias.
- Confirmar que hay un procedimiento sencillo para pausar invitaciones y revocar participantes.

## 4. Secuencia de prueba tras superar P0

1. El operador realiza la primera apertura con su cuenta de prueba autorizada.
2. Verifica pantalla inicial, estado del jugador y ausencia de errores críticos.
3. Ejecuta una sesión de juego de extremo a extremo en el entorno aislado.
4. Cierra y vuelve a abrir la Mini App; comprueba persistencia y sesión.
5. Revoca la cuenta de prueba y confirma que las rutas protegidas rechazan el token antiguo.
6. Solo después se habilitan invitaciones familiares, de forma gradual, sin superar 10 plazas.
7. Se conserva evidencia mínima de resultados, sin publicar IDs de Telegram ni datos personales.

## 5. Duración y seguimiento

La prueba familiar durará al menos 30 días desde el primer recorrido funcional confirmado. Se puede extender 15–30 días si hay poca participación, interrupciones o cambios relevantes. Recoger feedback semanal, separar fallos bloqueantes de sugerencias y no introducir cambios de economía durante la prueba sin revisión.

## 6. Lo que falta hoy

Según las auditorías estáticas documentadas:

- No se ha demostrado una allowlist efectiva antes del alta del jugador.
- El resolver de sesión no consulta invitación.
- El logout revoca solo la sesión presentada, no todas las sesiones.
- No está definida una autenticación administrativa reutilizable.
- El flujo de bootstrap actual distribuye el alta y la inicialización en varias operaciones.
- No se ha demostrado un límite transaccional global de 10.
- BotFather, URL Web App, entorno aislado, configuración de secretos y recorrido real en Telegram no han sido verificados.
- No hay pruebas concurrentes de aceptación ejecutadas para estas protecciones.

Por tanto, la primera prueba con familiares **no está autorizada todavía**. La preparación sigue siendo documental y de revisión estática.

## 7. Límites de este documento

No modifica código, SQL, migraciones, UI, configuración de Telegram, token, partida, preview ni deployment. No ejecuta pruebas, no conecta a Supabase remoto, no invita usuarios y no cambia datos. Cualquier futura implementación debe tener plan concreto, revisión y autorización antes de tocar código o base de datos.
