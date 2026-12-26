# Guía de habilitación y aceptación del laboratorio aislado — beta máximo 10

**Proyecto:** Bakery Dulce Linaje M&R  
**Fecha:** 26 de diciembre de 2026  
**Rama documental:** docs/catalogo-recetas-ficticias-v0-1  
**Estado:** GUÍA DOCUMENTAL; laboratorio NO DISPONIBLE / NO ACEPTADO.

## 1. Decisión operativa

El entorno actual no dispone de PostgreSQL, Docker ni Podman y no permite demostrar el bloqueo de conectividad externa. Por tanto, no se instalarán servicios ni se intentará ejecutar el prototipo desde ese entorno.

La opción preferida es una máquina virtual o equipo de laboratorio desechable, dedicado y aislado, con PostgreSQL local. La tecnología concreta puede variar, pero debe demostrar todas las puertas de esta guía. Docker/Podman no son requisitos por sí mismos y no sustituyen el aislamiento de red.

No se utilizará Supabase remoto, proyectos compartidos, producción, GitHub Actions/CI, preview, deployment, credenciales o secretos reales, identidades Telegram reales, familiares, wallets, PAN ni dinero real.

## 2. Separación de fases

### Fase A — Preparación del artefacto (con red, antes del aislamiento)

1. Identificar la versión candidata exacta de código y migraciones.
2. Obtener el artefacto desde el repositorio autorizado y verificar sus SHA.
3. Revisar configuración buscando URLs, hosts, claves o referencias a servicios remotos. No copiar ni registrar valores secretos.
4. Preparar fixtures sintéticos y scripts del laboratorio; inspeccionarlos antes de ejecutarlos.
5. Registrar versiones y hashes de PostgreSQL, extensiones, herramientas y artefactos.
6. Apagar o desconectar la red de la máquina virtual antes de cargar datos y comenzar la ejecución.

La preparación no autoriza ejecutar código ni migraciones. Los artefactos deben quedar congelados y verificables antes de iniciar las pruebas.

### Fase B — Aislamiento demostrable (antes de crear la base)

Deben cumplirse todas estas condiciones:

- Máquina/VM dedicada, desechable y sin credenciales personales.
- Adaptador de red desconectado o red virtual privada sin ruta a Internet ni a redes corporativas/compartidas.
- Política de salida denegada por defecto; no basta con asumir que el firewall está activo.
- No existen rutas, DNS, proxy, túneles, VPN, sockets o variables de entorno que permitan llegar a servicios remotos.
- PostgreSQL escucha únicamente en loopback o en una interfaz privada interna del laboratorio.
- La configuración no contiene endpoint remoto ni credenciales reutilizables.
- El operador demuestra el aislamiento con evidencia observable antes y después de la prueba.
- Si cualquiera de estas condiciones no puede verificarse, el resultado es BLOCKED y no se crea ni se inicia la base de pruebas.

### Fase C — Base de datos desechable

1. Crear una instancia PostgreSQL nueva y local dentro del entorno aislado.
2. Registrar versión exacta, extensiones, configuración y nivel de aislamiento.
3. Aplicar exclusivamente las migraciones de la versión candidata identificada.
4. Usar datos sintéticos sin correspondencia con personas reales.
5. Crear dos o más conexiones independientes para los intercalados.
6. Configurar límites de CPU, memoria, almacenamiento y tiempo de ejecución.
7. Establecer un mecanismo de reinicio desde estado limpio y destrucción final.
8. Verificar que no hay conexiones inesperadas ni transacciones abiertas antes de cada caso.

No reutilizar una base de datos con datos desconocidos. No apuntar herramientas a un proyecto remoto para comparar.

### Fase D — Pruebas y evidencia

- Ejecutar únicamente escenarios autorizados de las matrices P0, ADM e I.
- Empezar por inspección de esquema, constraints, índices, RLS, owners y GRANT.
- Continuar con cupo/invitaciones, bootstrap, sesiones, revocación y helpers privilegiados.
- Ejecutar después Auth/MFA local cuando exista un proveedor de laboratorio compatible y comprobable.
- Ejecutar los intercalados con barreras reproducibles y conexiones independientes.
- Guardar por intento el SHA de código/migraciones, versión PostgreSQL, fixture, salida, SQLSTATE, snapshots, invariantes y limpieza.
- Redactar toda evidencia; nunca guardar secretos, tokens o datos personales.
- Un timeout, error de entorno o ausencia de evidencia no es PASS.

### Fase E — Destrucción

1. Detener todos los procesos y conexiones.
2. Confirmar que no quedan transacciones, listeners o procesos del laboratorio.
3. Destruir la VM/instancia y sus discos temporales o restaurar una imagen limpia verificable.
4. Conservar solo el informe redactado y hashes no sensibles aprobados.
5. Confirmar que no se generaron archivos, backups o logs con datos no permitidos.

## 3. Lista de aceptación previa

| Puerta | Evidencia exigida | Estado actual |
|---|---|---|
| L-01 Artefacto exacto | SHA código, migraciones y fixtures congelados | BLOCKED |
| L-02 Entorno desechable | Identificador de VM/equipo y procedimiento de destrucción | BLOCKED |
| L-03 Red aislada | Evidencia de interfaz/rutas y denegación de salida | BLOCKED |
| L-04 Sin endpoints remotos | Revisión de configuración y ausencia de conectividad remota | BLOCKED |
| L-05 PostgreSQL local | Versión, configuración, extensiones y listener local | BLOCKED |
| L-06 Datos sintéticos | Inventario de fixtures y confirmación de no contener datos reales | BLOCKED |
| L-07 Concurrencia | Dos o más conexiones independientes y barreras verificadas | BLOCKED |
| L-08 Límites | CPU, memoria, almacenamiento y timeouts definidos | BLOCKED |
| L-09 Limpieza | Procedimiento de destrucción y evidencia de prueba | BLOCKED |
| L-10 Autorización | Autorización específica para la ejecución concreta | PENDIENTE |

Todas las puertas L-01 a L-10 deben estar aceptadas antes de ejecutar el primer test. La autorización general para continuar el trabajo documental no sustituye la autorización específica para iniciar una ejecución.

## 4. Paquete de evidencia del operador

El expediente debe contener ID de expediente y responsable; fecha/hora UTC; identificador y configuración no sensible de la VM/equipo; evidencia de aislamiento antes y después; versiones y SHA de artefactos; confirmación de ausencia de endpoints/credenciales remotos; versión/configuración PostgreSQL; hash de fixtures sintéticos; límites y timeouts; IDs de escenarios y fichas del registro central; snapshots y logs redactados; resultado de limpieza/destrucción; y revisión independiente.

No adjuntar secretos, archivos de entorno, JWT, claves, tokens, códigos MFA, initData, datos de familiares ni capturas que los expongan.

## 5. Qué no habilita la aceptación del laboratorio

Aceptar el laboratorio solo permite comenzar pruebas locales autorizadas. No significa que P0, ADM o intercalados hayan pasado; que el código de admisión o revocación esté implementado; que Auth/MFA esté decidido o configurado; que Supabase remoto esté listo; que BotFather, dominio o URL de Mini App estén configurados; que Telegram móvil haya sido probado; ni que la beta familiar esté autorizada.

La beta solo podrá recibir GO después de superar las puertas del checklist general, las pruebas aplicables y el recorrido real de Telegram.

## 6. Estado al crear esta guía

NO-GO / BLOCKED. El entorno disponible en esta sesión no tiene PostgreSQL, Docker ni Podman y no demuestra aislamiento de red. Esta guía no instala herramientas, no crea una VM/base de datos, no ejecuta SQL ni pruebas y no modifica código.

Se mantienen los 32 P0, 25 ADM y 12 intercalados en NOT RUN. La beta privada continúa cerrada y limitada a un máximo previsto de diez participantes cuando llegue a aprobarse.
