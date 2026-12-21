# Identidad del jugador y verificación opcional de wallet

**Estado:** diseño técnico propuesto; no habilitado en producción.  
**Alcance:** YESMAN BAKERY, juego de Telegram.

## Objetivo

Reducir abuso de cuentas múltiples y facilitar que el juego reconozca sesiones y cuentas de jugador, sin exigir identidad civil, pagos, compra de PAN ni posesión de criptomonedas.

La conexión de una wallet no demuestra que exista una persona única ni que sea una persona real. Solo demuestra, mediante una prueba criptográfica validada, que quien realiza el proceso controla una dirección concreta.

## Capas de identidad

1. **Identidad de acceso — Telegram.** El backend valida el `initData` firmado por Telegram y vincula la sesión opaca del juego al identificador de Telegram. El cliente nunca debe decidir la identidad usando `initDataUnsafe`.
2. **Vinculación opcional — wallet.** TON Connect puede demostrar control de una dirección TON. La prueba debe validarse en el servidor con un nonce de un solo uso, dominio/origen esperado, expiración y verificación criptográfica de la wallet. No se solicitarán transferencias, aprobaciones de gasto ni firmas de transacciones.
3. **Señales de uso justo.** Límites por cuenta y operación, patrones de abuso y señales técnicas minimizadas. La IP será solo una señal auxiliar: una red compartida no significa una persona ni justifica sanción.
4. **Revisión humana y apelación.** Las señales no deben producir bloqueos definitivos automáticos. Las medidas serán proporcionales, explicables, reversibles y revisables.

## Reglas de privacidad y acceso

- Registro seudónimo; no exigir nombre real, correo, teléfono, documentos ni biometría.
- Wallet opcional. El juego debe seguir funcionando si el jugador no conecta una.
- No exigir saldo de TON, PAN ni ningún otro token.
- No guardar claves privadas, frases de recuperación ni secretos de wallet.
- La dirección pública de wallet es dato seudónimo y puede revelar historial público; explicar esto antes de vincularla.
- Guardar solo la dirección necesaria, estado de verificación, fecha y evidencia mínima de la prueba; definir retención y mecanismo de desvinculación.
- No usar una wallet compartida o varias wallets como prueba concluyente de fraude.
- No exponer direcciones de jugadores en perfiles públicos ni rankings.

## Flujo propuesto

1. El jugador entra con Telegram y recibe su sesión habitual.
2. En la sección de activos aparece **“Verificar wallet (opcional)”**.
3. Antes de abrir TON Connect se explica que vincular una wallet acredita control de esa dirección, no humanidad ni unicidad.
4. El backend emite un nonce aleatorio, de un solo uso y con expiración corta.
5. TON Connect solicita la prueba de propiedad de la wallet para el dominio/origen esperado.
6. El backend valida firma, nonce, dominio, tiempo y dirección; consume el nonce y vincula la dirección al jugador.
7. La interfaz informa qué se verificó y permite desvincular la wallet conforme a reglas públicas.

## Prueba de humanidad

La wallet NO es una prueba de humanidad. No incorporar ahora proveedores de identidad, documentos, reconocimiento facial, biometría ni pagos. Si en el futuro se necesita una señal adicional, debe evaluarse por separado, ser voluntaria, respetar privacidad y ofrecer una alternativa accesible.

## Implementación por etapas

- **Etapa A — actual:** mantener la conexión deshabilitada y mostrar su carácter opcional. La autenticación real del juego sigue siendo Telegram validado por servidor.
- **Etapa B — diseño y pruebas locales:** definir tabla de wallets vinculadas, nonces de un solo uso, restricciones de unicidad justificadas, desvinculación, pruebas de replay, firma inválida, origen incorrecto, expiración y concurrencia.
- **Etapa C — integración de TON Connect:** solo después de revisar el flujo y probarlo en entorno local; sin transacciones ni permisos de gasto.
- **Etapa D — uso justo:** usar la vinculación como señal adicional, nunca como prueba definitiva de persona única; documentar revisión y apelación.

## Límites de activación

No conectar Supabase remoto, no activar el marketplace, no habilitar transacciones, no hacer cambios on-chain ni desplegar a producción como parte de este diseño. Cualquier integración futura debe pasar pruebas y revisión antes de activarse.

## Situación técnica observada en el código (19 dic 2026)

- La función `player-session` valida el `initData` de Telegram en servidor y obtiene el identificador de Telegram verificado.
- La tabla `players` mantiene `telegram_user_id` como identificador único del jugador del juego.
- El backend crea sesiones opacas; la base almacena el hash del token y aplica límites de sesiones activas.
- El token de sesión del cliente se mantiene en memoria del módulo y no se escribe en `localStorage`, `sessionStorage` ni parámetros URL.
- Las pruebas de `player_sessions` ya comprueban RLS y privilegios para roles públicos y de servicio.
- No existe todavía una integración de wallet ni una prueba de humanidad. No se debe presentar el identificador de Telegram como verificación de identidad civil.

## Criterios mínimos de aceptación para la futura vinculación de wallet

- Firma de un mensaje de autenticación no transaccional; nunca solicitar firma de transferencia o aprobación de gasto.
- Nonce criptográficamente aleatorio, ligado al jugador, a la dirección y al dominio/origen esperado; uso único y caducidad corta.
- El servidor valida la prueba criptográfica, no basta con recibir una dirección desde el navegador.
- Pruebas negativas: firma incorrecta, nonce expirado, nonce repetido, dominio/origen distinto, wallet de otra red y solicitud manipulada.
- Pruebas de concurrencia: dos solicitudes que intentan consumir el mismo nonce o vincular simultáneamente la misma dirección.
- Política explícita de wallet ya vinculada a otra cuenta; no transferir la vinculación ni bloquear automáticamente a nadie.
- Desvinculación autenticada, registro mínimo de auditoría y borrado/retención documentados.
- La wallet no se usa como identificador civil ni como prueba de humanidad.

## Especificación de prueba TON Connect (basada en protocolo oficial)

La futura integración debe usar el elemento `ton_proof`, no confiar únicamente en `ton_addr`. La respuesta de la wallet incluye timestamp, dominio y longitud UTF-8 del dominio, firma y payload. El backend debe reconstruir exactamente el mensaje del protocolo y verificar la firma Ed25519 con una clave pública validada contra el estado de la wallet.

Comprobaciones obligatorias antes de vincular:

1. El backend genera un payload aleatorio e impredecible de al menos 32 bytes y lo almacena como desafío de un solo uso.
2. El desafío queda asociado al jugador autenticado por Telegram, a la sesión de juego, al dominio esperado y a la red permitida; nunca se acepta un identificador de jugador o intento enviado libremente por el cliente.
3. Validar timestamp dentro de una ventana corta (máximo recomendado: 10 minutos), dominio exacto, longitud UTF-8, payload coincidente y red esperada.
4. Verificar que la dirección corresponde al `walletStateInit`; obtener la clave pública de una implementación de wallet reconocida y validar su correspondencia con la dirección antes de verificar la firma.
5. Verificar criptográficamente la firma y consumir el desafío de forma atómica. Dos solicitudes simultáneas con el mismo desafío deben permitir como máximo una vinculación.
6. No aceptar wallets o formatos de contrato desconocidos hasta añadir y probar explícitamente su soporte. No confiar en `publicKey` o `address` enviados por el cliente sin contrastarlos con el estado de la wallet.
7. Registrar la red junto a la dirección; la firma `ton_proof` no sustituye la validación de red.
8. Rechazar solicitudes fuera del origen esperado. No emitir sesiones autenticadas nuevas basadas en una conexión restaurada sin una prueba fresca.

**Importante:** conectar una wallet y firmar `ton_proof` no envía una transacción, pero sí revela al juego la dirección pública y prueba el control de esa cuenta. La interfaz debe explicar esto y permitir cancelar. Nunca solicitar `sendTransaction`, aprobaciones de gasto ni frases de recuperación para esta función.

## Decisiones pendientes antes de programar

- Confirmar si inicialmente se aceptará solo TON mainnet o también testnet (para desarrollo se debe preferir testnet).
- Definir el dominio final del juego y alojar un `tonconnect-manifest.json` estable antes de solicitar pruebas de firma.
- Seleccionar y fijar versiones compatibles de SDK y librerías de verificación; probar la validación en servidor con wallets soportadas.
- Definir qué ocurre si la misma dirección ya está vinculada a otra cuenta. Por defecto, no reasignar ni sancionar automáticamente: mostrar un error neutro y ofrecer revisión.
- Acordar el proceso de desvinculación y la retención mínima de registros antes de habilitar la función.

Fuentes de protocolo consultadas:
- TON Docs, “How to authenticate users with ton_proof”: https://docs.ton.org/applications/ton-connect/how-to/ton-proof
- TON Connect specification: https://github.com/ton-blockchain/ton-connect/blob/main/spec/connect.md

## Base de almacenamiento preparada (19 dic 2026)

Se añadieron en la rama de trabajo, pendientes de CI, una migración y pruebas locales:

- `supabase/migrations/20261219000100_ton_proof_challenges.sql`
- `supabase/tests/database/ton_proof_challenges.test.sql`

La tabla almacena únicamente el hash SHA-256 del payload, junto al jugador, la sesión, la red y la caducidad. RLS está activo y el acceso queda limitado al backend de servicio. La función `consume_ton_proof_challenge` elimina el desafío en una sola operación SQL, de modo que solo una solicitud concurrente puede consumirlo.

Esta es únicamente la base de almacenamiento: todavía no genera desafíos, no verifica firmas TON, no registra wallets y no está aplicada a Supabase remoto. Las pruebas de base de datos deben pasar en CI antes de considerar validada esta base.


## Resultado de validación local CI (19 dic 2026)

La ejecución GitHub Actions **50463534498** sobre el commit `530cc746a0418325cefd689f76cdf0a5a2864c2f` finalizó correctamente.

- La migración `20261219000100_ton_proof_challenges.sql` se aplicó en Supabase local.
- La suite completa de base de datos pasó: **379 pruebas en 16 archivos**, incluida `ton_proof_challenges.test.sql`.
- Pasaron validación Telegram initData, compilación frontend y comprobación de tipos de Edge Functions.
- El diagnóstico de conciliación pasó con fixtures sintéticos coherentes e intencionalmente inconsistentes.
- Pasaron las tres pruebas concurrentes de economía y las tres de marketplace.

Este resultado valida migraciones y pruebas en infraestructura local desechable. **No** valida Supabase remoto, una Mini App real de Telegram, ni la verificación criptográfica TON Proof. La tabla sigue siendo solo almacenamiento/consumo atómico de desafíos; no se generan desafíos ni se verifica una firma, y no se registra ninguna wallet.

Siguiente etapa técnica: diseñar y probar de forma aislada la generación segura de desafíos y el verificador criptográfico TON Proof, con pruebas de replay, firma inválida, dominio, timestamp, red y concurrencia. No conectar wallets ni activar nada remoto hasta completar esa revisión.


## Compatibilidad de wallets TON: matriz y tratamiento de WalletTg (20 dic 2026)

La revisión de la documentación oficial de TON Connect confirma que no todas las wallets pueden resolverse usando únicamente la clave inicial de `walletStateInit`.

### Compatibilidad actual del parser local

Se aceptan únicamente estas wallets estándar de clave fija, con comparación exacta del código, parser de datos por versión y validación de que la dirección se deriva del StateInit:

- V1R1, V1R2, V1R3
- V2R1, V2R2
- V3R1, V3R2
- V4R2
- V5R1

V4R1, WalletTg y cualquier código no reconocido se rechazan. El campo `publicKey` anunciado por el cliente solo puede servir como comprobación adicional; nunca es la fuente de confianza.

### WalletTg: no compatible todavía

WalletTg es usado por la cartera integrada de Telegram y puede rotar la clave de firma sin cambiar la dirección. Su `walletStateInit` conserva la clave ancla inicial, que puede dejar de ser la clave que firma pruebas nuevas.

Para soportarlo correctamente, una futura implementación deberá, como mínimo:

1. Reconocer WalletTg mediante el hash de código trampoline aprobado y compararlo tanto con el código de `walletStateInit` como con el código de la cuenta activa en cadena.
2. Consultar el estado actual de la cuenta y rechazar cuentas inactivas, código ausente, código distinto o errores de consulta.
3. Ejecutar `get_public_key()` solo después de confirmar que la cuenta activa es WalletTg.
4. Validar que la clave devuelta tiene exactamente 32 bytes y usar esa clave actual para verificar `ton_proof`; no usar la clave ancla como sustituto después de una rotación.
5. Si el cliente anuncia `publicKey`, exigir que coincida con la clave actual obtenida de la cuenta.
6. No cachear la clave actual entre pruebas de autenticación; cada prueba debe resolverla de nuevo.

No se debe implementar una consulta genérica a `get_public_key()` para cualquier wallet desconocida. Para wallets no estándar, solo se considerará soporte tras revisar y permitir explícitamente su implementación y código activo.

### Decisión de alcance

En esta etapa, el soporte limitado a wallets estándar de clave fija es deliberado. WalletTg permanecerá rechazado hasta que exista un resolver on-chain aislado, pruebas reproducibles para cuenta activa/inactiva, código no coincidente, getter fallido y rotación de clave, además de una revisión de seguridad.

No se añade ahora proveedor RPC, endpoint de red, clave API, integración TON Connect, consulta de cadena ni wallet linking. No se conecta Supabase remoto ni se habilitan transacciones. La interfaz de verificación continúa siendo solo un placeholder.

Fuentes oficiales consultadas el 20 dic 2026:
- TON Docs, autenticación con ton_proof: https://docs.ton.org/applications/ton-connect/how-to/ton-proof
- TON Docs, integración de WalletTg: https://docs.ton.org/contracts/standard/wallets/telegram/integrate
- TON Docs, descripción de WalletTg: https://docs.ton.org/contracts/standard/wallets/telegram/overview
