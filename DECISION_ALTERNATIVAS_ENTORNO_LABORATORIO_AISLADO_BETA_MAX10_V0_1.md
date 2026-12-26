# Decisión comparativa — alternativas para laboratorio aislado de beta máximo 10

**Proyecto:** Bakery Dulce Linaje M&R  
**Fecha:** 26 de diciembre de 2026  
**Estado:** evaluación documental; alternativa no seleccionada y ningún recurso provisionado.

## 1. Objetivo y límites

Comparar opciones para ejecutar en el futuro PostgreSQL desechable y las pruebas P0/ADM/intercalados sin alcanzar Supabase remoto, preview, producción, Telegram real ni datos personales.

Esta evaluación no autoriza comprar, alquilar, instalar, configurar, crear cuentas, provisionar máquinas, transferir artefactos ni ejecutar código. Tampoco demuestra que exista hardware disponible.

## 2. Comparación

| Alternativa | Aislamiento potencial | Ventajas | Riesgos / condiciones | Coste y operación |
|---|---|---|---|---|
| Equipo físico dedicado y desconectado | Alto si no tiene conectividad activa y se controla el medio de transferencia | Límite físico sencillo de explicar; no comparte el sistema diario; fácil destruir/reinstalar | Debe ser realmente dedicado; controlar USB/medios, firmware, cuentas, discos y cualquier adaptador inalámbrico; demostrar desconexión | Puede aprovechar equipo existente; requiere acceso físico y mantenimiento |
| VM local en un host dedicado al laboratorio | Alto solo con red virtual sin uplink y host bajo control | Snapshots, reconstrucción y destrucción más cómodos; recursos reutilizables | El host puede conservar rutas, VPN, proxy, DNS, sockets o acceso a carpetas/credenciales; un firewall dentro del guest no demuestra por sí solo aislamiento | Puede aprovechar hardware existente; exige validar host, hipervisor y red virtual |
| VM local en el equipo personal de uso diario | Incierto / difícil de demostrar | Conveniente y sin equipo adicional | Comparte host, credenciales, red, VPN, carpetas, portapapeles y otros servicios; errores de configuración pueden permitir salida o acceso lateral | Coste directo bajo, pero mayor complejidad y superficie de riesgo; no recomendada |
| VM alojada en nube/VPC privada | Potencialmente alto si egress está denegado y no hay rutas a recursos externos | Entorno reproducible; recursos separados; acceso administrativo controlable | Hay plano de control del proveedor, metadatos, IAM, DNS, endpoints de servicio, logs y posibles rutas administradas; se debe probar que nada permite salida. No equivale a aislamiento físico | Puede generar cargos recurrentes; requiere cuenta, configuración y revisión del proveedor; no seleccionar sin autorización |
| Contenedor en el equipo actual | No suficiente por sí solo | Rápido y ligero | Comparte kernel/red del host; redes internas de contenedor no prueban aislamiento del host ni ausencia de egress; daemon y mounts amplían superficie | Bajo coste, pero no satisface por sí solo la puerta de aislamiento |

## 3. Criterios no negociables para cualquier opción

1. Entorno desechable, dedicado y sin credenciales personales.
2. Ausencia demostrable de rutas a Internet, redes corporativas/compartidas, Supabase remoto y servicios de producción.
3. Egress denegado por defecto y verificado desde el entorno y su capa anfitriona/virtual.
4. Sin DNS, proxy, VPN, túneles, sockets, endpoints de metadatos ni variables que permitan conectividad no prevista.
5. PostgreSQL escucha solo en loopback o red privada interna del laboratorio.
6. Artefactos identificados por SHA y congelados antes de aislar; no se ejecuta nada durante la fase de transferencia.
7. Fixtures sintéticos, recursos limitados, procedimiento de reset y destrucción comprobable.
8. Evidencia redactada; nunca incluir secretos, tokens, datos personales o identificadores reales.

Si no se pueden verificar todos los criterios, la alternativa queda descartada para esta validación.

## 4. Recomendación provisional

Orden de preferencia para evaluar, no para provisionar:

1. Equipo físico dedicado existente y desconectado, si está disponible y puede reconstruirse/destruirse.
2. VM sobre un host dedicado al laboratorio, con adaptador virtual sin uplink y controles comprobables en host e invitado.
3. VM privada alojada solo si la política de red permite demostrar egress cero, se revisan explícitamente metadatos y endpoints administrados, y existe aprobación de coste y proveedor.

No usar el equipo personal diario ni un contenedor como sustituto de aislamiento demostrable. Si no existe una de las dos primeras opciones y no se aprueba formalmente una alternativa alojada, mantener el trabajo en estado BLOCKED; no improvisar un entorno menos seguro.

## 5. Decisiones todavía no tomadas

- Disponibilidad de equipo físico dedicado o host dedicado.
- Capacidad de hardware y responsable operativo.
- Si se permite una alternativa alojada y quién asumiría el coste.
- Tecnología de virtualización, distribución PostgreSQL y procedimiento de transferencia.
- Aprobación específica para preparar/adquirir artefactos y, por separado, para provisionar y ejecutar.

No se infiere ninguna de estas decisiones a partir de la autorización para continuar documentación.

## 6. Estado

NO-GO / BLOCKED. Esta comparación no acredita L-01..L-09 ni concede L-10. No se creó cuenta, VM, equipo, red, base de datos ni servicio; no se instaló software, transfirió artefacto ni ejecutó comandos, SQL, migraciones o pruebas. Los 32 P0, 25 ADM y 12 intercalados siguen NOT RUN. Beta familiar cerrada.
