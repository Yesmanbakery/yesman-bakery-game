# Ficha de inspección inicial del PC — laboratorio beta máximo 10

**Proyecto:** Bakery Dulce Linaje M&R  
**Fecha de preparación:** 27 de diciembre de 2026  
**Rama:** `docs/catalogo-recetas-ficticias-v0-1`  
**Estado:** plantilla documental; no es autorización para instalar, configurar o ejecutar.

## 1. Objetivo de la primera sesión

Determinar si el computador merece una evaluación de aislamiento más profunda. La primera sesión es únicamente de inventario no invasivo. No se clona ni modifica el repositorio, no se instalan herramientas, no se ejecutan scripts, SQL, migraciones o pruebas y no se conectan servicios reales.

## 2. Datos mínimos que se deben recopilar

Registrar únicamente datos técnicos generales:

| Campo | Dato |
|---|---|
| Tipo de equipo | Propio dedicado / prestado dedicado / equipo personal de uso diario / compartido |
| Sistema operativo y versión | |
| Arquitectura | x64 / ARM64 / otra |
| Procesador | Modelo general y núcleos, si está visible |
| Memoria RAM | GB |
| Espacio libre | GB y unidad/disco |
| Virtualización | Disponible / no disponible / no se sabe |
| Permisos | Usuario estándar / administrador / no se sabe |
| Uso habitual | Exclusivo para laboratorio / también uso personal o laboral |
| Conectividad | Ethernet / Wi-Fi / ambas |
| VPN, proxy o túneles | Sí / no / no se sabe; no registrar nombres de cuentas ni credenciales |

No registrar ni compartir: contraseñas, tokens, claves SSH, cookies, códigos MFA, correos personales, números de serie, direcciones MAC, IP pública, nombres de usuario, rutas que contengan nombres personales, identificadores de cuentas o capturas con información privada.

## 3. Reglas para clasificar el equipo

### Candidato a evaluación
- Equipo dedicado o prestado exclusivamente para este laboratorio.
- Capacidad suficiente para una VM desechable y PostgreSQL local, pendiente de dimensionamiento.
- Virtualización disponible.
- Posibilidad verificable de bloquear salida de red IPv4 e IPv6, DNS, proxy, VPN, túneles y rutas alternativas.
- No contiene secretos ni datos personales que puedan exponerse.
- Se puede destruir el entorno y verificar su eliminación.

### No apto por ahora
- Es el computador personal o laboral de uso diario y no se puede aislar de forma demostrable.
- No hay permisos o capacidad para crear y destruir un entorno desechable.
- No se puede bloquear y verificar toda salida de red.
- Hay credenciales personales, datos sensibles o servicios reales accesibles desde el entorno.
- Alguna condición crítica es desconocida y no puede verificarse.

**Importante:** disponer de una VM o de un firewall no demuestra por sí solo aislamiento. Se debe verificar también IPv6, DNS, proxy, VPN, túneles, rutas y cualquier interfaz alternativa.

## 4. Secuencia de la primera sesión

1. Confirmar si el equipo es dedicado, prestado o de uso diario.
2. Identificar sistema operativo, versión y arquitectura desde la configuración del sistema.
3. Consultar CPU, RAM y espacio libre mediante las pantallas normales del sistema.
4. Confirmar si la virtualización está disponible, sin cambiar BIOS/UEFI ni activar opciones.
5. Identificar si se tienen permisos de administrador, sin elevar permisos ni cambiar políticas.
6. Registrar conectividad y presencia conocida de VPN/proxy, sin abrir ni copiar configuraciones que contengan secretos.
7. Clasificar cada puerta como PASS, BLOCKED o NOT VERIFIED.
8. Detenerse y documentar el resultado. No instalar ni ejecutar nada en esta sesión.

## 5. Registro de puertas

| Puerta | Evidencia mínima | Estado inicial |
|---|---|---|
| PC-01 — uso dedicado | Confirmación de uso exclusivo | NOT VERIFIED |
| PC-02 — capacidad | SO, arquitectura, CPU, RAM y espacio libre | NOT VERIFIED |
| PC-03 — virtualización | Disponibilidad comprobada sin modificar firmware | NOT VERIFIED |
| PC-04 — aislamiento de red | Diseño y verificación de bloqueo IPv4/IPv6 y rutas alternativas | BLOCKED |
| PC-05 — ausencia de secretos | Confirmación sin inspeccionar ni copiar credenciales | NOT VERIFIED |
| PC-06 — destrucción verificable | Método de eliminación del entorno y evidencia posterior | NOT VERIFIED |
| PC-07 — autorización específica | Aprobación explícita para la siguiente fase concreta | PENDING |

Un PASS requiere evidencia verificable; una suposición, una captura parcial o una opción de configuración no bastan. Cualquier puerta crítica BLOCKED o NOT VERIFIED mantiene el laboratorio en NO-GO.

## 6. Formato breve para comunicar el resultado

Se puede responder con este formato, sin capturas:

- Tipo de equipo:
- Sistema operativo y versión:
- Arquitectura:
- CPU:
- RAM:
- Espacio libre:
- Virtualización:
- Permisos:
- Uso exclusivo:
- Conectividad:
- VPN/proxy/túneles conocidos:

Si un dato no aparece o no se conoce, escribir **“no sé”**. No adivinar ni instalar herramientas para obtenerlo.

## 7. Qué no se autoriza con esta inspección

Esta ficha no autoriza instalar PostgreSQL, Docker, Podman, una VM o herramientas de desarrollo; descargar artefactos; clonar o modificar el repositorio; configurar firewall; cambiar BIOS/UEFI; ejecutar comandos de aislamiento; ejecutar pruebas o migraciones; usar Supabase remoto; configurar Auth/MFA, BotFather, Telegram, Vercel, ni abrir la beta.

Cada fase posterior requiere primero que se satisfagan sus puertas técnicas y luego una autorización específica. La beta familiar permanece CERRADA / NO-GO.
