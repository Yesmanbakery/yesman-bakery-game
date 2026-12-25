# Política propuesta de minimización, retención y eliminación de auditoría — beta familiar máximo 10

**Fecha:** 25 de diciembre de 2026  
**Proyecto:** Bakery Dulce Linaje M&R  
**Rama:** `docs/catalogo-recetas-ficticias-v0-1`  
**Estado:** propuesta documental para revisión; no aprobada ni implementada.

## 1. Objetivo y alcance

Definir qué registros hacen falta para proteger la beta privada, resolver incidentes y demostrar las operaciones administrativas, evitando recopilar información personal o técnica que no sea necesaria.

Aplica al plano administrativo de invitaciones y a los registros de seguridad asociados. No sustituye el aviso de privacidad, la evaluación legal, las políticas del proveedor Auth ni las obligaciones aplicables al tratamiento de datos. Antes de producción o de invitar familiares, el responsable del proyecto debe validar la política con asesoría competente en las jurisdicciones pertinentes.

Este documento no crea tablas, logs, políticas de retención, jobs, backups, cuentas, secretos ni configuración. No modifica código, SQL, Auth, Supabase remoto, Telegram, preview o deployment.

## 2. Separación de clases de datos

No mezclar en una sola tabla o política todos los registros:

| Clase | Finalidad | Contenido permitido | Tratamiento |
|---|---|---|---|
| Eventos transaccionales de administración | Probar quién ejecutó una mutación y su resultado | Actor interno, acción, objetivo interno minimizado, generación, resultado, hora servidor, correlación e idempotencia protegida | Append-only durante el periodo aprobado; eliminación controlada al vencer |
| Eventos de seguridad | Investigar intentos denegados, fallos de sesión/MFA, abuso y revocación | Código de motivo, principal interno cuando sea necesario, resultado, origen reducido o categoría de red si se justifica | Separados de eventos de negocio; minimizar IP y datos de dispositivo |
| Telemetría operativa | Diagnóstico de disponibilidad y errores | Código de error, versión, entorno, latencia y correlación aleatoria | Sin payloads de jugador, identificadores Telegram ni tokens |
| Feedback voluntario de beta | Mejorar usabilidad y detectar problemas | Comentario voluntario, categoría y referencia seudónima opcional | Separado de auditoría; no usar como prueba de autorización |
| Backups y snapshots | Recuperación ante desastre | Copia cifrada de los datos estrictamente necesarios | Ciclo de vida propio; caducidad y purga documentadas |
| Evidencia de incidente o retención legal | Investigar un caso concreto o cumplir obligación verificada | Extracto mínimo y delimitado del caso | Acceso restringido, motivo y fecha de revisión; no retención indefinida |

## 3. Minimización: campos permitidos y prohibidos

### 3.1 Eventos administrativos

Campos propuestos:
- identificador aleatorio del evento y correlación;
- fecha/hora UTC del servidor;
- identificador interno seudónimo del actor y, cuando aplique, del segundo aprobador;
- acción/capacidad evaluada y resultado;
- identificador interno de objetivo, sin nombre visible si no es indispensable;
- generación/ciclo de invitación cuando sea necesario para distinguir re-invitaciones;
- código categorizado de motivo;
- versión de política y entorno lógico;
- huella criptográfica de la clave idempotente, no la clave original.

La tabla de auditoría no debe duplicar perfil, nombre, teléfono, correo, username, foto, texto libre de conversación ni información de compra del jugador.

### 3.2 Datos prohibidos en logs ordinarios

Nunca registrar:
- contraseñas, JWT, access/refresh tokens, cookies o cabeceras de autorización;
- secretos TOTP/MFA, códigos de recuperación o QR de enrolamiento;
- Telegram initData completo, hash de autenticación ni bot token;
- claves API, service_role, credenciales de base de datos o URLs con secretos;
- documentos de identidad, datos bancarios o contenido privado de mensajes;
- payloads completos de requests/responses cuando puedan contener datos personales o secretos.

Los errores deben usar códigos estables y mensajes redactados. Si una traza necesita contexto, registrar un identificador de correlación y un resumen técnico allowlisted, no volcar el payload.

### 3.3 Seudonimización

Usar identificadores internos aleatorios y separar la tabla que permite resolverlos. Seudonimizar no equivale a anonimizar: mientras exista una vía razonable de reidentificación, los datos deben tratarse como potencialmente personales y recibir controles de acceso, retención y seguridad equivalentes.

No usar hash simple de Telegram ID como seudónimo si puede probarse por enumeración. Si se requiere una referencia derivada, usar HMAC con clave gestionada fuera de los logs, rotación y acceso restringido; no almacenar la clave junto a los eventos.

## 4. Retención: criterio antes que plazo arbitrario

No se fija una duración numérica universal en esta versión. Cada clase de registro debe tener una ficha aprobada que indique:
1. finalidad específica;
2. necesidad de conservar el dato;
3. evento que inicia el cómputo;
4. plazo máximo propuesto y justificación;
5. responsable de aprobarlo;
6. mecanismo de purga y verificación;
7. tratamiento de backups;
8. excepciones legales o de incidente, con responsable y fecha de revisión.

La duración debe ser la mínima que permita cumplir la finalidad y obligaciones verificadas. La ventana de beta de al menos 30 días no significa que todos los logs deban conservarse 30 días ni autoriza una retención adicional automática.

### 4.1 Propuesta de decisión por clase

| Clase | Regla para definir duración | No hacer |
|---|---|---|
| Eventos transaccionales administrativos | Cubrir la operación de beta, el periodo razonable de revisión de incidentes y cualquier obligación aplicable que se confirme; aprobar un límite máximo antes de almacenar datos reales | Conservar indefinidamente “por si acaso” |
| Eventos de seguridad | Ventana corta, proporcional al riesgo de detección/investigación; revisar frecuencia de incidentes y falsos positivos | Guardar IP/dispositivo completos sin necesidad demostrada |
| Telemetría operativa | Retención corta para diagnóstico; agregar o anonimizar métricas cuando ya no se requiera detalle | Convertir telemetría en seguimiento individual |
| Feedback voluntario | Conservar mientras sea útil para la revisión de beta; separar datos de contacto y eliminar texto identificable al cerrar el caso | Reutilizar feedback para perfiles o marketing sin base y aviso |
| Backups | Retención técnica limitada, inventariada y con expiración automática verificable | Mantener copias huérfanas sin fecha de expiración |
| Evidencia de incidente/retención legal | Solo por caso, con alcance mínimo, autoridad responsable, motivo y fecha de revisión | Marcar “legal hold” sin responsable ni revisión |

Los plazos concretos permanecen **pendientes** hasta confirmar proveedor, arquitectura, aviso de privacidad, necesidad de operación y obligaciones aplicables. No se debe activar una captura de datos reales bajo una política de retención aún no aprobada.

## 5. Eliminación y ciclo de vida

1. Cada registro nace con clase, finalidad, fecha de creación y regla de expiración identificable.
2. Un proceso programado o procedimiento controlado identifica registros vencidos usando la política vigente.
3. Antes de purgar, comprueba si existe una retención de incidente/legal hold válida, delimitada y no vencida.
4. Elimina o anonimiza los datos vencidos de almacenamiento primario, índices, exportaciones y réplicas operativas según capacidades verificadas.
5. Los backups conservan un calendario separado: los registros purgados pueden persistir hasta la expiración normal de la copia; esa persistencia debe estar descrita y limitada. Al restaurar un backup, debe reaplicarse el registro de purgas pendientes antes de reabrir el servicio.
6. La verificación registra conteos y resultado de purga sin copiar el contenido eliminado.
7. No se edita silenciosamente un evento histórico. Para corregir errores se agrega un evento correctivo que referencia al original; la eliminación por expiración se ejecuta mediante un proceso privilegiado, acotado y auditado, con autorización y evidencia.

La exigencia append-only se aplica a las operaciones ordinarias y no debe convertirse en conservación eterna. La purga excepcional por política debe ser un proceso separado, de privilegio mínimo y con trazabilidad; cualquier excepción legal debe estar documentada.

## 6. Acceso, exportación y custodia

- No habilitar exportación en el MVP de invitaciones.
- El acceso de lectura de auditoría queda fuera del rol operativo ordinario.
- Consultas de auditoría deben ser limitadas por periodo, clase y caso; toda consulta privilegiada queda auditada.
- Exportación futura requiere capacidad separada, motivo, alcance, aprobación y evento de auditoría propio.
- Las exportaciones deben cifrarse, expirar y tener un destinatario autorizado; no enviarlas por chats ni adjuntarlas a feedback.
- Backups cifrados, acceso limitado, inventario de ubicaciones y pruebas periódicas de restauración en entorno aislado.
- Las claves de cifrado y HMAC se gestionan separadas de los datos y nunca aparecen en logs.

## 7. Incidentes y excepciones

Una retención extraordinaria debe:
- estar vinculada a un identificador de caso;
- indicar la clase y el rango de registros estrictamente necesario;
- registrar quién la autoriza y la base de la excepción;
- tener fecha de inicio, fecha de revisión y condición de cierre;
- impedir que la excepción se propague a todos los registros o a todas las copias;
- liberar los datos cuando la causa cese y se complete la revisión.

No crear un mecanismo de legal hold genérico sin responsable ni proceso de liberación.

## 8. Requisitos de privacidad y transparencia

Antes de invitar participantes:
- informar de manera clara qué datos se recogen, con qué finalidad, quién accede, cómo contactar al responsable y cómo solicitar ejercicio de derechos;
- separar participación en la beta de consentimiento para usos opcionales, como feedback identificable;
- recoger solo datos necesarios para operar el acceso privado;
- documentar proveedor/subencargados, ubicación y transferencias de datos cuando corresponda;
- establecer proceso para solicitudes de acceso, corrección y eliminación, y excepciones verificadas;
- revisar edad y autorización de participantes conforme a requisitos aplicables; no asumir que parentesco equivale a autorización.

La redacción final del aviso y las bases legales requieren revisión jurídica competente. Este documento no constituye una conclusión legal.

## 9. Criterios de aceptación futuros

No marcar PASS hasta probar en entorno local desechable:
- logs no contienen tokens, initData, secretos, credenciales ni payloads privados;
- eventos administrativos guardan solo los campos allowlisted;
- fallos de auditoría revierten la mutación;
- roles operativos no pueden UPDATE/DELETE eventos ni exportarlos;
- la consulta de auditoría queda registrada;
- una exportación no autorizada se deniega;
- registros vencidos se purgan de primario y se verifica el ciclo de backup;
- una restauración no resucita registros cuya purga ya venció;
- una retención extraordinaria tiene alcance, responsable y vencimiento;
- el proceso de purga no permite borrar eventos vigentes fuera de política.

Los casos siguen **NOT RUN**. No se ha ejecutado ninguna prueba ni purga.

## 10. Decisiones pendientes

- Aviso de privacidad y revisión jurídica aplicable.
- Proveedor y arquitectura efectiva de logs/backups.
- Plazo máximo por clase, con justificación y responsable.
- Método de seudonimización y custodia/rotación de claves.
- Ubicación y retención de backups, réplicas y exportaciones.
- Responsable de solicitudes de derechos y de incidentes.
- Política de edad/consentimiento aplicable a participantes.
- Mecanismo técnico de expiración, purga, verificación y restauración.

## 11. Recomendación

Aprobar primero las clases de datos y campos allowlisted; después decidir plazos con base en finalidad, arquitectura y revisión legal. Mantener exportación deshabilitada en la beta inicial, no registrar identificadores directos ni payloads, y no habilitar logs administrativos reales hasta tener política y aviso de privacidad aprobados.

## 12. Estado operativo

Solo documentación en la rama aislada. No se implementaron logs, tablas, jobs, purgas, backups ni configuración. No se modificó código, SQL, Auth, Supabase remoto, Telegram, preview o deployment. No se ejecutaron pruebas. No se crearon cuentas ni invitaciones. La beta familiar permanece cerrada.


## 13. Matriz de campos por evento de invitación — 25 de diciembre de 2026

Se creó `MATRIZ_CAMPOS_EVENTOS_AUDITORIA_INVITACIONES_BETA_MAX10_V0_1.md` como complemento. La matriz detalla los campos mínimos de creación, activación, revocación, reinvitación, lecturas privilegiadas y eventos administrativos.

Se aclara que la auditoría transaccional de éxito revierte junto con la operación. Los diagnósticos de rechazo/rollback, si se implementan, deben usar un canal separado, redactado y sin capacidad de mutar el estado. No registrar Telegram ID ni hashes simples enumerables. Esta separación no habilita logging real ni define plazos.
