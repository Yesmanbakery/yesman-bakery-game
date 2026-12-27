# Lista de verificación del primer día con el computador — laboratorio beta máximo 10

**Proyecto:** Bakery Dulce Linaje M&R  
**Fecha de preparación:** 27 de diciembre de 2026  
**Estado:** guía previa; no se ha ejecutado ni autoriza por sí sola instalaciones o pruebas.

## 1. Objetivo de la primera sesión

La primera sesión con el computador no consiste en instalar todo ni en ejecutar el juego. Su objetivo es comprobar si el equipo puede convertirse en un laboratorio aislado, sin poner en riesgo datos, cuentas o servicios reales.

**Resultado permitido de esta primera revisión:** inventario del equipo y decisión GO/BLOCKED para preparar el entorno. No se necesita instalar software para lograrlo.

## 2. Antes de comenzar

- No abrir ni copiar archivos `.env`, credenciales, tokens, claves SSH, archivos de configuración con secretos ni respaldos reales.
- No iniciar sesión en Supabase, Vercel, Telegram BotFather ni wallets desde el entorno de laboratorio.
- No ejecutar comandos de instalación, scripts del repositorio, migraciones SQL, tests, builds o workflows.
- No conectar el laboratorio a un proyecto Supabase remoto.
- No desactivar protecciones del computador principal ni cambiar la configuración de red del hogar/oficina.
- Si el computador es prestado, confirmar que su propietario permite dedicarlo a este propósito y que no contiene información que deba conservarse.

## 3. Datos técnicos que se revisarán primero

Registrar únicamente datos no sensibles:

| Dato | Qué comprobar |
|---|---|
| Tipo de equipo | Escritorio o portátil; dedicado, prestado o de uso diario |
| Sistema operativo | Nombre y versión |
| Arquitectura | x86_64/AMD64 o ARM64 |
| Procesador | Modelo y núcleos disponibles |
| Memoria RAM | Total y disponible aproximada |
| Almacenamiento | Espacio libre disponible |
| Virtualización | Si CPU/firmware la soportan y si está habilitada |
| Red | Ethernet/Wi-Fi; posibilidad de aislar el entorno sin afectar otros dispositivos |
| Permisos | Si el propietario autoriza uso dedicado y administración del equipo |

No enviar contraseñas, números de serie, direcciones IP públicas, nombres de usuario, datos de cuenta ni capturas que puedan revelar información privada.

## 4. Puertas de decisión

### PC-G01 — Uso dedicado
PASS solo si el equipo puede reservarse para el laboratorio durante el periodo acordado y no comparte sesiones/archivos personales.

### PC-G02 — Capacidad
Evaluar memoria y almacenamiento reales antes de escoger la arquitectura. No asumir que 4 GB de RAM o cualquier capacidad específica es suficiente sin comprobar PostgreSQL, herramientas y margen operativo.

### PC-G03 — Aislamiento
PASS solo si se puede bloquear de forma verificable todo tráfico saliente no permitido desde el entorno de pruebas, incluyendo IPv4 e IPv6, DNS, proxy, VPN, túneles y rutas alternativas. El aislamiento debe comprobarse desde el propio entorno y desde la configuración de red; no basta con desconectar el Wi-Fi durante unos minutos ni con confiar en una regla local no revisada.

### PC-G04 — Sin credenciales reales
PASS solo si el entorno no contiene credenciales personales, secretos de Supabase, tokens de Telegram, llaves de despliegue ni wallets.

### PC-G05 — Destrucción verificable
PASS solo si la máquina virtual/entorno puede eliminarse y comprobar que no quedan discos, snapshots, volúmenes ni datos del laboratorio. No borrar el sistema operativo ni datos del propietario.

### PC-G06 — Autorización específica
PASS solo cuando el usuario autorice expresamente la fase concreta: preparar/adquirir artefactos, provisionar entorno, instalar herramientas o ejecutar un grupo de pruebas. La autorización general para continuar documentación no habilita estas acciones.

**Regla:** si cualquier puerta es BLOCKED o no verificable, no instalar ni ejecutar. Volver al plan y evaluar VPS u otra alternativa.

## 5. Secuencia si el equipo supera la revisión

1. Congelar la versión exacta del repositorio y comprobar SHA contra el mapa documental.
2. Diseñar el aislamiento antes de descargar dependencias o código ejecutable.
3. Crear un entorno desechable sin credenciales y con red externa denegada.
4. Verificar el bloqueo de salida con pruebas técnicas controladas y evidencia registrada.
5. Solo después de aceptar el laboratorio, obtener/reconstruir los artefactos exactos y PostgreSQL local.
6. Cargar únicamente fixtures sintéticos.
7. Ejecutar pruebas por grupos, con autorización específica, y registrar cada resultado.
8. Destruir el entorno según procedimiento y verificar la limpieza.

## 6. Información mínima que debe devolverse al asistente

Puedes comunicarlo como texto simple, sin capturas:

- Tipo de computador y si será dedicado o de uso diario.
- Sistema operativo y versión.
- Arquitectura.
- RAM total.
- Espacio libre aproximado.
- Si tiene virtualización disponible.
- Si es tuyo o prestado y si puede reservarse para el laboratorio.

No incluir datos identificativos del equipo ni secretos.

## 7. Estado inicial

Todas las puertas PC-G01..PC-G06 están PENDIENTES. El equipo no ha sido inspeccionado. No se ha instalado software, creado VM, configurado firewall, creado PostgreSQL ni ejecutado prueba alguna.

**Esta lista prepara la inspección inicial. No declara el equipo seguro y no autoriza por sí misma cambios en el computador.**
