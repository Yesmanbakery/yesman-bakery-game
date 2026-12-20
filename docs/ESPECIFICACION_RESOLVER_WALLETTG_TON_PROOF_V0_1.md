# Especificación de resolución segura de WalletTg para TON Proof

**Versión:** 0.1  
**Estado:** especificación + adaptador de lectura aislado para testnet; no conectado al juego ni a una Edge Function.  
**Fecha:** 20 dic 2026  
**Alcance:** resolver la clave de firma vigente de WalletTg para una futura autenticación TON Proof de YESMAN BAKERY.

## 1. Objetivo y límites

Permitir que, en una etapa futura, el backend pueda verificar una prueba TON Proof firmada por una cuenta WalletTg incluso después de que su propietario haya rotado la clave de firma.

Esta especificación no habilita conexión de wallets, no genera desafíos, no consulta una red real, no registra direcciones y no cambia la interfaz. No incluye transferencias, aprobaciones, operaciones PAN ni acceso a claves privadas.

## 2. Hechos de protocolo que condicionan el diseño

- WalletTg conserva una dirección estable al rotar la clave de firma.
- El `StateInit` original conserva la clave ancla; después de una rotación esa clave puede no ser la clave que firma actualmente.
- La cuenta debe estar activa y su código debe coincidir con el trampoline WalletTg reconocido.
- Solo después de esas comprobaciones se permite ejecutar `get_public_key()`.
- La clave retornada por el getter es la clave de firma vigente y debe usarse para verificar la prueba actual.
- Si TON Connect incluye `publicKey`, debe coincidir con la clave obtenida del getter. Si no lo incluye, se puede continuar con la clave resuelta por el servidor.
- Una prueba restaurada de una sesión anterior no autentica una sesión nueva: se exige una prueba fresca.

## 3. Identificación estricta de WalletTg

Hash de código trampoline documentado por TON:

`9149ae51c1e4689710cebf7830297b16acfbadb363a920a537893e7ffeeca768`

El resolver debe:

1. Decodificar un único BOC `walletStateInit` válido.
2. Parsear `StateInit` y exigir código y datos presentes.
3. Derivar la dirección desde el `StateInit` y exigir igualdad exacta con la dirección raw declarada por TON Connect.
4. Calcular el hash del código de `StateInit` y compararlo en tiempo constante cuando sea aplicable con el hash WalletTg aprobado.
5. Si no coincide, no clasificar la wallet como WalletTg ni llamar a ningún getter.
6. Si coincide, continuar con la verificación de cuenta activa en la red indicada.

Un hash de `StateInit` por sí solo no prueba que la cuenta esté desplegada ni que su código actual siga siendo el esperado.

## 4. Resolución del estado en cadena

La consulta debe realizarse exclusivamente en el servidor mediante un cliente TON mantenido y una fuente RPC configurada por el operador. El cliente nunca elige libremente el endpoint ni aporta una respuesta de estado que el backend acepte como confiable.

Orden obligatorio:

1. Validar la red contra una allowlist explícita. Mainnet y testnet son contextos separados; nunca aceptar una red distinta de la asociada al desafío.
2. Consultar el estado de la dirección en la red seleccionada.
3. Rechazar si la cuenta no está `active`, no contiene código o la consulta falla.
4. Parsear el código activo como una única celda BOC.
5. Calcular su hash y exigir coincidencia exacta con el hash trampoline WalletTg aprobado.
6. Ejecutar `get_public_key()` solo después de los pasos anteriores.
7. Leer el resultado como entero sin signo de 256 bits; rechazar negativos, overflow, stack vacío, resultado mal formado o error del getter.
8. Convertirlo a exactamente 32 bytes, conservando ceros iniciales.
9. Si el objeto TON Connect contiene `publicKey`, validar formato hexadecimal de 32 bytes y exigir igualdad con la clave actual obtenida del getter.
10. Entregar esa clave al verificador TON Proof para esta solicitud y descartarla al terminar.

Cuando el proveedor soporte consultas fijadas a un bloque, estado y getter deben leerse contra el mismo bloque o snapshot para evitar inconsistencias durante una actualización. Si no puede garantizarse un snapshot coherente, la implementación debe documentar y mitigar esa limitación; no debe mezclar silenciosamente respuestas de bloques distintos.

## 5. Contrato interno propuesto

El futuro resolver será una función de servidor aislada, sin efectos de escritura:

`resolveWalletTgSigningKey({ network, address, walletStateInit, advertisedPublicKey?, rpcClient })`

Resultado válido:

- `address`: dirección raw normalizada y validada.
- `publicKey`: 32 bytes obtenidos de `get_public_key()`.
- `walletType`: valor fijo `wallet_tg`.
- `network`: red validada.
- `stateBlock`: identificador del bloque/snapshot usado, si el proveedor lo expone.

Cualquier error debe producir rechazo explícito y no una clave alternativa. No devolver detalles internos del RPC al cliente. El resolver no guarda la clave, no modifica la cuenta, no consume el desafío y no crea una sesión.

## 6. Integración futura con TON Proof

El orden de validación del endpoint futuro será:

1. Autenticar la sesión opaca del jugador creada por Telegram.
2. Cargar el desafío pendiente desde almacenamiento del servidor y comprobar jugador, sesión, red, dominio y expiración.
3. Validar dirección y derivación desde `walletStateInit`.
4. Clasificar wallet por código reconocido.
5. Para wallet estándar de clave fija, usar el parser versionado existente.
6. Para WalletTg, usar exclusivamente este resolver on-chain y la clave vigente del getter.
7. Verificar firma, dominio exacto, longitud UTF-8, timestamp y payload con el verificador TON Proof existente.
8. Consumir el desafío atómicamente y registrar la vinculación en una única operación transaccional.
9. Rechazar reintentos, desafíos consumidos, solicitudes concurrentes duplicadas y pruebas de sesiones restauradas.

El cliente no puede elegir jugador, sesión, dominio, clave pública de confianza, estado de cuenta, resultado de getter ni proveedor RPC.

## 7. Matriz mínima de pruebas

### StateInit y clasificación

- StateInit WalletTg válido y dirección derivada coincidente.
- Dirección declarada distinta de la derivada.
- BOC mal formado, vacío, excesivo o con más de una raíz.
- Código de StateInit desconocido o hash casi coincidente.
- Wallet estándar no clasificada erróneamente como WalletTg.

### Estado en cadena

- Cuenta activa con código WalletTg exacto.
- Cuenta `nonexist`, `uninit` o `frozen`.
- Cuenta activa sin código.
- Código activo distinto del trampoline.
- BOC de código inválido o con múltiples raíces.
- Timeout, respuesta RPC incompleta, error de proveedor y rate limit.
- Estado y getter con snapshot coherente.
- Getter ausente, revertido, stack vacío, entero negativo o mayor de 256 bits.
- Clave de 31 o 33 bytes después de normalización: rechazo.
- Clave válida con ceros iniciales: aceptación y longitud exacta de 32 bytes.
- `publicKey` del cliente ausente: continuar usando clave confiable del getter.
- `publicKey` del cliente mal formado o distinto: rechazo.

### Rotación y prueba

- Proof firmado por la clave actual: aceptación.
- Proof firmado por la clave ancla antigua después de rotación: rechazo.
- Rotación entre dos autenticaciones: segunda autenticación resuelve de nuevo el getter.
- No reutilizar ni cachear una clave entre pruebas.
- Prueba con red, dominio, payload o timestamp distintos: rechazo.
- Desafío expirado o consumido: rechazo.
- Dos solicitudes concurrentes con el mismo desafío: como máximo una vinculación.

## 8. Observabilidad y privacidad

- Registrar códigos de error internos categorizados, latencia y proveedor utilizado, sin registrar firmas completas, payloads secretos, tokens de sesión ni datos innecesarios.
- No exponer dirección, clave pública, IP o detalles del proveedor en logs públicos.
- Aplicar límites por jugador y límites globales al RPC; no bloquear por IP sola.
- Ante indisponibilidad del proveedor, fallar de forma cerrada y permitir reintento con un desafío nuevo. Nunca aceptar la clave ancla como fallback.
- No cachear la clave actual entre pruebas. Cualquier caché de estado de red deberá respetar el snapshot y la frescura exigida, y no podrá convertirse en fuente de la clave de firma.

## 9. Dependencias y condiciones previas

Antes de programar:

- Elegir una biblioteca cliente TON compatible y fijar versión exacta.
- Elegir proveedor RPC para testnet, revisar límites, privacidad, disponibilidad y coste; no usar un servicio de pago sin autorización.
- Definir allowlist de redes y configuración server-side, sin incluir secretos en variables `VITE_*`.
- Crear fixtures reproducibles de WalletTg activa, rotada, inactiva y con código incorrecto, preferiblemente en un emulador local.
- Verificar el formato real de la respuesta del getter con pruebas independientes.
- Revisar el contrato de la función, errores y límites de timeout antes de integrarlo en Edge Functions.

## 10. Criterio de salida

WalletTg no se considerará compatible hasta que todas las pruebas anteriores pasen en entorno local desechable, la clave se resuelva desde el estado activo de la cuenta, se pruebe el rechazo de firmas antiguas tras rotación y exista revisión de seguridad.

Hasta entonces, WalletTg permanece rechazado por el parser existente y la interfaz continúa mostrando únicamente el placeholder opcional. No se conecta Supabase remoto, no se crea configuración real, no se despliega a producción y no se realizan operaciones on-chain.

## Referencias oficiales

- TON Docs — [How to authenticate users with ton_proof](https://docs.ton.org/applications/ton-connect/how-to/ton-proof)
- TON Docs — [Integrate WalletTg](https://docs.ton.org/contracts/standard/wallets/telegram/integrate)
- TON Docs — [WalletTg overview](https://docs.ton.org/contracts/standard/wallets/telegram/overview)
- TON Docs — [Wallet history and code hashes](https://docs.ton.org/contracts/standard/wallets/history)


## Anexo A. Base oficial para pruebas reproducibles en emulador

Revisión del repositorio oficial `ton-blockchain/tg-wallet-contract` en el commit `1a29ae5d90e03c3d585d3e42e6ecef691d727a3c`:

- Su archivo `Acton.toml` fija la toolchain `acton = "1.2.0"`. Esta es la versión de referencia reproducible para esta revisión; no se debe sustituir automáticamente por la versión más reciente.
- El proyecto oficial documenta `acton build` y `acton test`.
- `wrappers/utils.tolk` define `setWalletBytecodeInConfig()`: compila WalletTg, obtiene la configuración del emulador, instala el bytecode en el parámetro de configuración `-123` y exige que `testing.setConfig` tenga éxito.
- Las pruebas despliegan el contrato mediante el wrapper `WalletTrampoline`, no como si el código de WalletTg estuviera directamente en la cuenta.
- `tests/get-methods.test.tolk` comprueba que `get_public_key()` devuelve la clave almacenada.
- `tests/change-key.test.tolk` cubre rotación, actualización del getter, rotaciones repetidas y rechazo de solicitudes firmadas con la clave antigua.
- `tests/e2e-happy-paths.test.tolk` cubre flujos de extremo a extremo con el bytecode WalletTg instalado en la configuración del emulador.

### Fijación verificable de Acton 1.2.0

La release oficial e inmutable `v1.2.0` publica binarios por arquitectura. Para el runner Linux x86_64 de GitHub Actions, el artefacto previsto es:

- URL: https://github.com/ton-blockchain/acton/releases/download/v1.2.0/acton-x86_64-unknown-linux-gnu.tar.gz
- SHA-256 publicado por la release: `c12c5ca622e1e41a26d7f7ebea024e4b8a716c65ee92ce7f9e220e7af0e08cd2`

Para ARM64 Linux, el artefacto oficial publica SHA-256 `ae44c81b54996f74cbc80cb88c765f0e22341b9e83294c82f603309fad1983de`.

La futura tarea de CI debe descargar la URL versionada, verificar el SHA-256 antes de extraer el archivo y comprobar `acton --version` = 1.2.0. No debe usar `releases/latest` ni instalar una versión flotante. La instalación por artefacto y checksum evita ejecutar un instalador remoto no fijado dentro del job.

### Adaptación mínima prevista para YESMAN BAKERY

1. Mantener este código de emulación en un fixture aislado, sin importarlo en las Edge Functions del juego.
2. Fijar Acton 1.2.0 y el commit upstream exacto; registrar hashes de los artefactos y fixtures usados.
3. Construir el bytecode WalletTg y configurar `-123` solo dentro del emulador local desechable.
4. Desplegar una cuenta trampoline sintética y comprobar el getter antes de rotar.
5. Rotar a una segunda clave en el emulador; comprobar que la dirección permanece estable y que el getter devuelve la nueva clave.
6. Verificar que una prueba firmada por la clave nueva pasa y que una prueba firmada por la clave antigua falla.
7. Repetir la lectura del getter después de una segunda rotación y probar errores de cuenta/código/getter sin permitir fallback a la clave ancla.

### Límites de esta validación

- Este anexo es un plan de pruebas; todavía no incorpora Acton al repositorio ni declara ejecutadas pruebas de emulador.
- No se debe añadir Acton al flujo CI principal hasta demostrar una instalación fijada y reproducible en un job aislado, con tiempo y artefactos acotados.
- Se añadió `.github/workflows/wallettg-emulator.yml` como job aislado: obtiene el repositorio oficial en el commit fijado, instala Acton 1.2.0 mediante la acción oficial fijada por SHA y ejecuta build, formato, lint y pruebas del emulador. Esta primera ejecución aún debe pasar antes de considerar reproducible la integración; el workflow no forma parte del CI principal del juego.
- No requiere proveedor RPC, endpoint externo, testnet, fondos, secretos, conexión de wallet ni operaciones on-chain.
- Las pruebas unitarias Node existentes que rechazan WalletTg siguen siendo obligatorias; el emulador complementará esas pruebas, no las reemplazará.

## Anexo B. Compatibilidad Deno y estrategia de pruebas locales

**Estado:** investigación documental; no implica integración ni ejecución de pruebas nuevas del resolver.

### Compatibilidad de dependencias en Supabase Edge Functions

La documentación vigente de Supabase confirma que Edge Functions admite módulos npm y APIs integradas de Node.js. También recomienda declarar dependencias en un `deno.json` específico para cada función, evitando depender de una configuración global.

Consecuencias para este proyecto:

- El uso de `node:buffer` en el parser actual no es, por sí solo, un bloqueo para Deno.
- `@ton/ton` puede evaluarse como dependencia npm fijada en una configuración Deno de la futura función que resuelva WalletTg.
- El hecho de que `@ton/ton@16.3.0` figure hoy en `devDependencies` no demuestra que esté disponible en runtime de Edge Functions. La función futura deberá declarar explícitamente la dependencia runtime y pasar una prueba real de resolución/importación con la versión exacta del Supabase Edge Runtime usado por CI.
- No se debe añadir la dependencia al runtime general del juego: debe quedar aislada en la función de verificación de wallet.

Referencias:
- Supabase — [Managing dependencies](https://supabase.com/docs/guides/functions/dependencies)
- Deno — [Node and npm compatibility](https://docs.deno.com/runtime/fundamentals/node/)

### Evaluación de TON Sandbox como banco de pruebas local

El proyecto oficial `ton-blockchain/sandbox` publica `@ton/sandbox`, un emulador local gratuito que puede ejecutar contratos TON y sus métodos getter desde TypeScript. Su API documenta configuración personalizada, sustitución controlada del estado de una cuenta y snapshots del estado del emulador.

Esto abre una vía de prueba local adicional, distinta del emulador Acton ya ejecutado:

1. Mantener Acton 1.2.0 como prueba oficial del contrato WalletTg, incluida la rotación de claves.
2. Evaluar un fixture de integración con el bytecode WalletTg generado por el repositorio upstream fijado y la configuración trampoline `-123`.
3. Adaptar el estado local del emulador a una interfaz mínima de lectura de cuenta y ejecución de getter, sin HTTP, RPC público ni secretos.
4. Ejecutar el resolver contra estados sintéticos activo/inactivo, código válido/incorrecto, getter válido/fallido y claves antes/después de rotación.
5. Comprobar que la clave antigua no verifica después de rotar y que el resolver vuelve a consultar el getter para cada prueba.

**Límites que no deben ocultarse:**

- TON Sandbox no es un nodo TON ni un endpoint RPC. No demuestra conectividad, autenticidad de respuestas de un proveedor ni estado de una cuenta en mainnet/testnet.
- Su documentación indica que no modela bloques ni sharding. Por tanto, no puede probar por sí solo la coherencia de un snapshot de bloque real.
- La compatibilidad del bytecode WalletTg generado por Acton, la configuración `-123` y el wrapper trampoline con `@ton/sandbox` sigue pendiente de una prueba de concepto. No se declara conseguida.
- No se debe sustituir la validación upstream de Acton por Sandbox; son pruebas complementarias.

Referencia:
- TON — [Testing smart contracts with Blueprint / TON Sandbox](https://docs.ton.org/contracts/blueprint/testing/overview)
- TON Sandbox — [Repositorio y API](https://github.com/ton-blockchain/sandbox)

### Decisión provisional

La ruta de menor riesgo es probar primero la compatibilidad Deno/npm en una función de prueba aislada y, en paralelo, validar si el bytecode oficial WalletTg puede ejecutarse en TON Sandbox con la configuración trampoline requerida. Solo si ambas pruebas pasan se implementará el adaptador de WalletTg con una interfaz inyectable para lectura de estado y getter.

La integración real seguirá bloqueada hasta elegir y revisar una fuente RPC server-side. No se selecciona proveedor, no se añaden secretos, no se conecta una wallet, no se consulta una red pública y no se ejecutan operaciones on-chain.

## Anexo C. Resultado de la prueba local del resolver WalletTg

**Estado:** prueba local aprobada en CI; no es una verificación de una cuenta de red.

### Prueba ejecutada

El workflow aislado `.github/workflows/wallettg-sandbox.yml`:

- Descarga el repositorio oficial WalletTg en el commit fijado `1a29ae5d90e03c3d585d3e42e6ecef691d727a3c`.
- Compila el bytecode WalletTg con Acton 1.2.0.
- Usa el BOC oficial del trampoline del mismo commit y comprueba su hash `9149ae51c1e4689710cebf7830297b16acfbadb363a920a537893e7ffeeca768`.
- Ejecuta el getter `get_public_key()` en `@ton/sandbox@0.45.0`, con `@ton/core@0.63.1` y `@ton/ton@16.3.0`.
- Inserta el bytecode WalletTg en el parámetro de configuración `-123`, como exige el trampoline.
- Crea una cuenta activa sintética y comprueba que el getter devuelve exactamente la clave pública de la fixture.

Resultado observado en GitHub Actions: **Sandbox getter aprobado**. No se utilizó RPC, testnet, mainnet, wallet real, secreto, fondos ni transacción on-chain.

### Adaptador desacoplado

Se añadió `supabase/functions/_shared/ton-wallet-tg-resolver.js` como frontera de validación con lectores inyectados. El adaptador:

- Exige dirección solicitada y dirección devuelta coincidentes.
- Exige estado `active` y hash exacto del trampoline oficial.
- Exige que lectura de cuenta y getter indiquen el mismo identificador de snapshot.
- Exige getter exitoso y clave pública hexadecimal de exactamente 32 bytes.
- Falla cerrado ante datos inválidos, discrepancias o errores del proveedor.
- No confía en claves anunciadas por el cliente ni extrae una clave antigua del almacenamiento del trampoline.

Las pruebas unitarias cubren cuenta inactiva, hash incorrecto, dirección incorrecta, snapshot discrepante, getter fallido, clave malformada y error del proveedor. Todas pasaron en el workflow local.

**Límite importante:** el identificador de snapshot del smoke test es sintético. La prueba acredita la ejecución del getter a través del trampoline real y la lógica fail-closed del adaptador; no acredita que un proveedor RPC entregue estado y getter del mismo bloque. El adaptador tampoco hace consultas de red por sí solo.

### Compatibilidad Deno y siguiente frontera

Supabase documenta soporte de paquetes npm y APIs Node integradas en Edge Functions, y recomienda un `deno.json` independiente por función. No existe todavía una configuración Deno de WalletTg ni una Edge Function de verificación; el helper actual no se importa desde una función de producción.

Antes de integrar el adaptador se deberá:
1. Crear una función aislada con su propio `deno.json` y la versión fijada de `@ton/ton`.
2. Comprobar la importación y ejecución dentro del Supabase Edge Runtime local, no solo en Node o Deno CLI.
3. Implementar un lector TON server-side que obtenga estado activo, hash de código y getter desde el mismo bloque identificado.
4. Probar la rotación de clave en Sandbox mediante una transacción WalletTg real emulada, y confirmar que el getter informa la nueva clave y rechaza la antigua.

Referencias oficiales:
- Supabase — https://supabase.com/docs/guides/functions/dependencies
- TON Sandbox — https://github.com/ton-blockchain/sandbox
- WalletTg — https://github.com/ton-blockchain/tg-wallet-contract

No se añade todavía proveedor RPC, secreto, función conectada al juego, wallet real ni operación on-chain.


## Anexo D. Adaptador TON Center API v2 de solo lectura — 20 dic 2026

Se añadió `supabase/functions/_shared/toncenter-v2-testnet.js` como adaptador aislado y no conectado. No se ejecuta ninguna llamada de red durante el build ni durante las pruebas unitarias: todas las respuestas se simulan con fixtures.

### Contrato de lectura

La implementación fija el host de testnet (`https://testnet.toncenter.com/api/v2`) y no permite que el cliente proporcione una URL. El flujo es:

1. `GET /getMasterchainInfo`: obtener el `last.seqno` de masterchain.
2. `POST /getAddressInformation`: consultar la dirección y pasar ese mismo `seqno`; exigir estado `active`, un único BOC de código válido y un `block_id` completo.
3. Calcular localmente el hash del código BOC y devolverlo al resolver WalletTg.
4. `POST /runGetMethod`: ejecutar `get_public_key` con stack vacío y el mismo masterchain `seqno`.
5. Exigir que el `block_id` devuelto por el getter coincida íntegramente con el del estado de cuenta (workchain, shard, seqno, root hash y file hash). Cualquier discrepancia, respuesta incompleta o error falla de forma cerrada.

El identificador de snapshot incluye el masterchain seqno y el bloque de shard completo. Por eso se amplió el límite interno de `snapshotId` de 128 a 512 caracteres; no se altera la validación criptográfica ni se almacena el identificador.

### Límites deliberados

- El cliente solo tiene base URL de testnet; no contiene ruta mainnet.
- Solo expone lectura de cuenta y getter. No incluye métodos para enviar BOC, firmar, transferir ni modificar contratos.
- La API key, si se configura en el futuro, se entrega al constructor desde configuración privada del servidor y se envía en el encabezado `X-API-Key`; nunca en URL ni en variables `VITE_*`.
- El timeout está acotado y las respuestas HTTP/API incompletas se rechazan.
- Cada instancia del cliente serializa sus solicitudes y espera por defecto 1.100 ms entre inicios de petición (`minRequestIntervalMs`), con un mínimo configurable de 1.000 ms. Esto es conservador para el límite documentado de una petición por segundo sin API key.
- El limitador vive en memoria dentro de una instancia del cliente. No coordina varias instancias/isolate ni otros servicios que compartan la misma IP; por tanto, no garantiza por sí solo el límite global de una Edge Function escalada. Antes de habilitar tráfico real habrá que elegir una estrategia compartida o un plan/API key con límites confirmados. No se ha creado clave ni contratado plan.
- La clave de getter se acepta únicamente como un entero TVM `num` de 256 bits, sin signo y con una única entrada en stack; se normaliza a 32 bytes conservando ceros iniciales. Se cubren representaciones numéricas decimal y hexadecimal.
- El adaptador acepta únicamente los códigos de terminación TVM exitosos `0` y `1`; normaliza el resultado al contrato interno de éxito y rechaza otros códigos, stack ausente o mal formado, además de discrepancias de bloque.
- La documentación actual de API v2 confirma que `runGetMethod` devuelve `exit_code`, `stack` y `block_id`, y que `seqno` fija la altura masterchain; la documentación de `getAddressInformation` confirma el parámetro histórico `seqno`. El esquema público describe el stack legacy como pares tipo/valor, por lo que la representación numérica concreta del getter aún debe confirmarse con una respuesta real de testnet antes de integrar el proveedor.
- El adaptador no se importa desde ninguna función desplegable, no está conectado a `player-session`, no consume desafíos y no vincula wallets.
- Las pruebas unitarias usan fetch simulado. No se ha contactado TON Center, ni testnet ni mainnet; no se ha creado una API key y no se ha contratado un servicio.

### Pruebas añadidas

- Solicitudes de estado y getter fijadas al mismo masterchain seqno.
- Separación mínima entre peticiones y serialización de llamadas concurrentes mediante reloj/sleep simulados; validación de intervalos seguros.
- Comparación estricta del bloque de shard retornado por ambas operaciones.
- Rechazo de bloque distinto, stack mal formado, valor negativo, overflow, envelope fallido y configuración no permitida.
- Inclusión de las pruebas en el workflow local de Supabase y en la comprobación de tipos Edge.

### Referencias oficiales de API

- TON Docs — [API v2 overview](https://docs.ton.org/api/v2/overview)
- TON Docs — [Get address information](https://docs.ton.org/api/v2/rpc/get-address-information)
- TON Docs — [Run get method](https://docs.ton.org/api/v2/run-method/run-get-method)
- TON Docs — [Get address state](https://docs.ton.org/api/v2/rpc/get-address-state)

Las páginas oficiales documentan el parámetro opcional `seqno` tanto para `getAddressInformation` como para `runGetMethod`, que permite consultar el estado en una altura masterchain concreta. El adaptador añade además la comparación del `block_id` resultante para no asumir coherencia solo porque ambas peticiones recibieron el mismo parámetro.
