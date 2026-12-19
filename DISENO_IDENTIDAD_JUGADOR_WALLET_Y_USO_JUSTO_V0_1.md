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

