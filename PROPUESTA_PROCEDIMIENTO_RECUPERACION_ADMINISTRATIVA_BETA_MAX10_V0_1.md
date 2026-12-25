# Propuesta de recuperación administrativa — beta familiar máximo 10

**Fecha:** 24 de diciembre de 2026  
**Proyecto:** Bakery Dulce Linaje M&R  
**Rama:** `docs/catalogo-recetas-ficticias-v0-1`  
**Estado:** propuesta documental; no aprobada ni implementada.

## 1. Objetivo y límites

Definir cómo conservar o recuperar el acceso administrativo si se pierde una cuenta, un dispositivo o un factor MFA, sin permitir autoasignación de privilegios, bypass de MFA ni cambios silenciosos de roles.

Esta propuesta no elige personas, correos, teléfonos, proveedores ni dispositivos. No crea cuentas, factores, secretos, códigos de recuperación, invitaciones o configuraciones. No modifica código, SQL, Auth, Supabase remoto ni servicios externos.

## 2. Modelo recomendado para evaluar

**Dos principales administrativos individuales e independientes**, cada uno con:
- identidad propia en el proveedor Auth separado del jugador;
- factor MFA propio, verificado y no compartido;
- dispositivo y canal de recuperación separados del otro principal;
- permisos mínimos y auditables;
- procedimiento de revocación individual.

No usar una cuenta compartida, un buzón común como único factor, ni un secreto maestro guardado en la Mini App. La segunda identidad reduce el punto único de fallo, pero también aumenta la superficie privilegiada: ambas deben estar protegidas y revisadas.

Para operaciones ordinarias de invitaciones, un principal activo puede ejecutar únicamente los permisos que tenga asignados. La recuperación de una identidad privilegiada no debe conceder permisos nuevos automáticamente.

## 3. Estados y reglas de seguridad

1. **Operación normal:** el principal conserva sesión vigente, MFA exigido por política y permiso específico.
2. **Sospecha de compromiso o pérdida:** congelar temporalmente las operaciones administrativas del principal afectado; no cambiar roles ni invitaciones desde una sesión dudosa.
3. **Contención:** revocar sesiones/factores comprometidos y verificar el estado real del principal desde un canal independiente.
4. **Recuperación:** restablecer acceso mediante el proveedor y un proceso de verificación fuera de banda previamente aprobado. La recuperación de la cuenta no equivale a restaurar su rol.
5. **Reincorporación:** exigir enrolamiento y verificación de un factor nuevo, sesión nueva, comprobación de assurance/frescura y aprobación independiente antes de restaurar permisos.
6. **Cierre:** registrar el resultado y revisar que las sesiones y factores anteriores ya no permitan operaciones.

Si no puede comprobarse identidad, sesión, factor, autorización o auditoría, se deniega la operación. La beta permanece cerrada durante una recuperación no resuelta.

## 4. Flujos propuestos

### A. Un principal pierde su dispositivo, pero conserva el segundo factor seguro

- Suspender el dispositivo perdido y sus sesiones.
- El otro principal verifica el incidente por canal independiente.
- El propietario recupera su identidad usando el procedimiento del proveedor, nunca compartiendo códigos o contraseñas.
- Registrar un factor nuevo y verificarlo.
- Invalidar sesiones antiguas; comprobar que el factor anterior ya no autoriza.
- Restaurar permisos solo tras aprobación independiente y verificación de MFA reciente.

### B. Pérdida o compromiso del factor MFA

- No permitir un bypass temporal ni sustituir TOTP por Telegram/initData.
- Suspender las operaciones privilegiadas del principal afectado.
- Usar el procedimiento de recuperación del proveedor, si sus garantías se han verificado.
- Si el proveedor no ofrece recuperación segura, mantener el principal suspendido y escalar a la contingencia fuera de banda.
- Reenrolar MFA y validar sesión/factor vigentes antes de cualquier reactivación.

### C. Principal primario inaccesible; segundo principal disponible

- El segundo principal mantiene la continuidad solo con sus propios permisos y su MFA.
- No hereda ni cambia automáticamente el rol del principal ausente.
- Puede suspender el principal afectado si su permiso lo contempla; la reactivación requiere el proceso de reincorporación.
- Toda acción queda auditada con actor, objetivo, motivo categorizado, resultado y fecha.

### D. Ambos principales inaccesibles

- Bloquear todas las mutaciones administrativas; no usar un endpoint secreto ni editar filas manualmente.
- Activar un procedimiento fuera de banda con dos verificaciones independientes de identidad y titularidad del proyecto.
- Exigir una espera de seguridad propuesta de 24–48 horas para restaurar privilegios, salvo una contingencia documentada que justifique mantener el bloqueo.
- La recuperación del proveedor restaura acceso a una identidad; no crea ni eleva el principal administrativo.
- La reincorporación de un principal debe aprobarse desde un mecanismo de control independiente y dejar evidencia append-only.
- Si no hay dos verificadores independientes o evidencia suficiente, no se recupera el privilegio; se mantiene el bloqueo y se busca soporte formal del proveedor.

La ventana de 24–48 horas es una propuesta para decisión, no una configuración ni una regla aprobada.

## 5. Separación de responsabilidades y doble control

- No compartir credenciales, dispositivos MFA ni códigos de recuperación.
- Ningún principal puede autoasignarse un rol, elevar su propio permiso o aprobar su propia reincorporación.
- Para recuperar o crear un principal privilegiado, se propone doble aprobación de dos personas autorizadas y distintas del titular afectado.
- La doble aprobación debe ser una operación de servidor atómica, con identidad y MFA vigentes de ambos aprobadores; nunca dos clics del mismo usuario ni dos sesiones de una misma identidad.
- La revocación urgente de un principal comprometido puede ejecutarse por un principal independiente con permiso específico; no debe esperar a la doble aprobación.
- Los permisos temporales, si se llegaran a admitir, deben tener vencimiento explícito y auditoría. No se recomienda habilitarlos para la beta inicial.

## 6. Evidencia y auditoría

Registrar de forma append-only y transaccional:
- actor y segundo aprobador, cuando aplique;
- principal objetivo y acción solicitada;
- categoría de motivo (pérdida de dispositivo, factor, sospecha de compromiso, indisponibilidad);
- resultado, fecha, identificador de correlación y versión de política;
- revocación de sesiones/factores y resultado de verificación.

No registrar contraseñas, JWT, refresh tokens, códigos TOTP, secretos MFA, códigos de recuperación, initData completo ni documentos de identidad. La evidencia de verificación fuera de banda debe reducirse a un identificador de caso y resultado; no almacenar copias de documentos salvo política legal y de privacidad aprobada.

Si falla la escritura de auditoría o la invalidación de sesiones, la operación de recuperación no se completa. Debe evitarse que un fallo parcial deje privilegios restaurados.

## 7. Dependencias aún abiertas

Antes de aprobar el procedimiento se debe decidir y verificar:
- proveedor Auth y método de recuperación soportado;
- número de personas y asignación de principales;
- canal fuera de banda y custodia independiente;
- evidencia aceptable para acreditar titularidad;
- quiénes pueden ser verificadores y cómo se evita que sean la misma persona;
- periodo de espera y tratamiento de emergencias;
- permisos de suspensión, revocación y reincorporación;
- retención de auditoría y política de privacidad;
- comprobación efectiva de sesión/factor tras recuperación;
- entorno local desechable para probar los escenarios.

No recopilar estos datos por chat ni escogerlos por inferencia.

## 8. Criterios de aceptación vinculados

- **ADM-T19:** el principal alterno conserva solo sus permisos; la recuperación del primario no restaura rol automáticamente; doble control y auditoría quedan demostrados.
- **ADM-T20:** intentos de autoasignación, aprobación propia, doble sesión de una misma identidad o recuperación sin verificadores independientes son denegados.
- **ADM-T21:** pérdida de factor suspende privilegios; no hay bypass; sesiones/factores antiguos dejan de autorizar; reenrolamiento requiere verificación y aprobación independiente.
- **ADM-T22/T23:** cualquier fallo de auditoría, revocación o commit produce rollback completo.
- **ADM-T25:** no aparecen secretos ni datos de recuperación en logs.

Todos los escenarios siguen **NOT RUN** hasta que el diseño se apruebe y exista autorización expresa para pruebas locales sintéticas.

## 9. Recomendación

Adoptar como base de discusión dos principales individuales con MFA independiente, recuperación del proveedor más verificación fuera de banda y doble aprobación para crear/restaurar privilegios. Mantener el fail-closed cuando ambos principales se pierdan. No implementar ni crear identidades hasta cerrar las decisiones ADM-01..ADM-09 y las dependencias ADM-B01..ADM-B08.

## 10. Estado operativo

Solo se añadió esta propuesta documental en la rama aislada. No se crearon cuentas, principales, factores, secretos, invitaciones ni códigos. No se modificó código, SQL, Auth, Supabase remoto, BotFather, Telegram, preview o deployment. No se ejecutaron pruebas. La beta continúa cerrada.


## 12. Revisión complementaria de permisos y auditoría — 25 de diciembre de 2026

Se creó `MATRIZ_PROPUESTA_PERMISOS_ADMINISTRATIVOS_GRANULARES_BETA_MAX10_V0_1.md` para concretar el principio de mínimo privilegio.

- Se separan capacidades de lectura, creación, activación, revocación y re-invitación; administrar invitaciones no concede administración de principales.
- Restaurar principales o cambiar permisos requiere doble aprobación de identidades distintas; la revocación urgente solo puede reducir acceso.
- La auditoría propuesta registra actor, aprobador, operación, objetivo minimizado, resultado, entorno y correlación; prohíbe secretos y payloads sensibles.
- La retención y la asignación de capacidades siguen abiertas. La matriz no asigna permisos a personas ni implementa roles.
