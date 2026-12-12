# YESMAN BAKERY — plan maestro de pruebas del juego

**Versión:** QA 1.0  
**Estado:** plan de aceptación; no despliega servicios ni cambia la economía.  
**Objetivo:** comprobar el recorrido de un jugador desde el primer acceso hasta producción, ventas y progresión, y separar claramente lo implementado de lo que aún es diseño.

## 1. Reglas para esta ronda

- Usar un proyecto Supabase de pruebas y un bot/dominio de Telegram de pruebas; nunca datos de producción.
- No usar dinero real, wallets, depósitos, retiros ni el token PAN.
- Crear un jugador de prueba nuevo para validar el paquete inicial. No reutilizar una cuenta con historial.
- El servidor es la autoridad de saldo, inventario, pedidos, producción y XP.
- No considerar una prueba manual aprobada sólo porque la interfaz muestre un mensaje: verificar también estado persistido y ledger.
- Registrar resultado, fecha, commit probado y evidencia sin incluir tokens, initData ni datos privados.

## 2. Estado verificado de automatización

En los commits consultados de las ramas actuales:

| Área | Verificación | Resultado |
| --- | --- | --- |
| Esquema y economía backend (PR #1) | CI: Supabase database tests | Éxito |
| Cliente Telegram (PR #2) | CI: frontend build | Éxito |
| Progreso de producción (PR #8) | CI: frontend build | Éxito |
| XP en servidor (PR #10) | CI: Supabase database tests | Éxito |
| Indicador de nivel/XP (PR #11) | CI: frontend build | Éxito |
| Simulador de mejora de horno (PR #12) | 2 pruebas locales Node | Éxito local; no equivale a CI |
| Simulador de ritmo XP (PR #13) | 2 pruebas locales Node | Éxito local; no equivale a CI |

Estos resultados validan compilación o pruebas automatizadas concretas; no demuestran todavía una sesión real completa dentro de Telegram. Los PR siguen siendo borradores independientes y no se han fusionado.

## 3. Preparación del entorno de prueba

Antes de la prueba manual se necesita:

1. Aplicar las migraciones de backend en un proyecto Supabase de pruebas.
2. Desplegar las Edge Functions de la misma rama/versión del esquema.
3. Configurar los secretos requeridos en Supabase, incluido el secreto del bot de Telegram y el origen HTTPS exacto permitido por CORS.
4. Configurar en el cliente la URL y la clave pública/anon del proyecto de pruebas.
5. Registrar el dominio HTTPS de la Mini App en el bot de pruebas.
6. Confirmar que la limpieza de sesiones y límites de frecuencia tiene un programador confiable configurado antes de cualquier prueba prolongada.

**Bloqueo actual:** estas credenciales, el proyecto Supabase remoto y el bot/dominio de pruebas no están configurados aquí. Por tanto, no se debe afirmar que la Mini App ya está lista para jugarse en Telegram.

## 4. Recorrido principal de aceptación

Los valores de esta sección son ficticios y corresponden al balance provisional MVP 0.1.

| ID | Acción | Resultado esperado |
| --- | --- | --- |
| G-01 | Abrir por primera vez con una cuenta Telegram nueva | Se crea una sesión válida y un jugador propio. |
| G-02 | Consultar estado inicial | 120 monedas, 12.000 g de harina y 6 pedidos abiertos. |
| G-03 | Cerrar y volver a abrir la Mini App | No se repiten monedas, harina ni pedidos iniciales. |
| G-04 | Iniciar un pan de la casa | Se reservan 2.000 g de harina y 8 monedas; se crea un lote de 300 s. |
| G-05 | Iniciar otros lotes | Se respeta el máximo de 6 lotes activos y el procesamiento secuencial. |
| G-06 | Cerrar Telegram durante la producción | El servidor conserva el tiempo; al volver, el progreso se calcula con marcas de tiempo del servidor. |
| G-07 | Completar un lote | Se acredita exactamente 1 pan terminado en inventario. |
| G-08 | Entregar un pedido con un pan terminado | Se consume 1 pan y se acreditan 25 monedas una sola vez. |
| G-09 | Consultar el tablero después de entregar | Se respeta el máximo de 6 pedidos abiertos y la regla de reposición de 4 horas. |
| G-10 | Comprar 1 kg de harina | Se descuentan 5 monedas y se acreditan 1.000 g. |
| G-11 | Actualizar el apodo | Sólo cambia el perfil del jugador autenticado. |
| G-12 | Cerrar sesión | La sesión queda revocada; una petición posterior con ese token se rechaza. |

## 5. Pruebas de integridad y abuso

Estas pruebas deben ejecutarse con cuentas de prueba y verificar tanto respuesta como base de datos:

- Repetir una petición de compra, producción o entrega con la misma clave de idempotencia: no debe duplicar el débito, inventario, producto ni ingreso.
- Reutilizar una clave con parámetros distintos: debe rechazarse.
- Intentar comprar harina sin saldo suficiente: no debe cambiar saldo, inventario ni ledger.
- Intentar producir sin harina o con cola llena: no debe crear un lote ni cobrar.
- Intentar entregar sin producto terminado o entregar el mismo pedido dos veces: no debe pagar dos veces.
- Enviar el ID de otro jugador en el cuerpo de una petición: no debe permitir operar sobre ese jugador.
- Usar un token revocado, vencido o inventado: debe rechazarse.
- Intentar leer o modificar tablas económicas directamente con anon/authenticated: debe denegarse.
- Enviar cantidades fuera de rango, campos inesperados o claves inválidas: debe rechazarse sin cambios parciales.
- Simular solicitudes simultáneas de la misma operación: debe conservarse la unicidad y no haber saldo negativo.
- Confirmar que los registros del ledger no pueden editarse ni borrarse.

## 6. Progresión de jugador

La regla técnica provisional actual otorga 10 XP al pasar un pedido de abierto a entregado; el nivel se calcula con 100 XP por nivel.

| Prueba | Resultado esperado |
| --- | --- |
| Jugador nuevo | Nivel 1 y 0 XP. |
| Entregar un pedido | +10 XP una sola vez. |
| Repetir actualización del mismo pedido ya entregado | No vuelve a otorgar XP. |
| Acumular 100 XP | Nivel 2. |
| Consultar estado desde el cliente | La interfaz muestra el nivel y el avance recibido del servidor. |
| Intentar modificar XP desde el cliente | No puede alterar la progresión autoritativa. |

El ritmo de 10 XP por pedido y 100 XP por nivel es provisional. Debe probarse con sesiones reales antes de aprobarlo como balance final.

## 7. Mejoras de equipos: todavía no activas

El diseño técnico de mejoras define requisitos de compra segura, catálogo versionado, historial auditable, idempotencia y efectos aplicados sólo a trabajos nuevos. La mejora del horno y sus precios/ahorros son escenarios de simulación, no compras disponibles.

No marcar como aprobadas estas funciones hasta que exista implementación y pruebas específicas:

- Catálogo de mejoras disponible/bloqueado/adquirido.
- Compra transaccional con saldo insuficiente y rollback.
- Doble toque y solicitudes simultáneas.
- Registro de propiedad e historial.
- Instantánea del efecto aplicado a un nuevo trabajo.
- Confirmación de que comprar una mejora no altera lotes ya iniciados.
- Verificación de que el cliente no puede cambiar precio, nivel, efecto o jugador.

## 8. Balance provisional que debe observarse

- Primer paquete: 120 monedas y 12 kg de harina.
- Seis panes con harina inicial: 48 monedas de operación y hasta 150 monedas de ingresos; resultado neto de monedas +102, antes de otros costos y usando harina inicial gratuita.
- Ciclo recurrente con harina comprada: 10 monedas de harina + 8 de operación = 18 de costo directo; venta de 25; contribución provisional de 7 monedas por pan.
- No interpretar esa contribución como ganancia real: faltan costos detallados de energía, mantenimiento, salarios, empaques, transporte y otros gastos.

## 9. Criterio para declarar la ronda aprobada

La ronda sólo se declara aprobada cuando:

1. Todos los casos G-01 a G-12 pasan en un entorno de pruebas real.
2. Las pruebas de abuso no producen cambios parciales ni duplicados.
3. Saldo, inventario, pedidos, producción y ledger concuerdan después de cada operación.
4. La progresión XP coincide con los eventos únicos de pedidos entregados.
5. No hay errores críticos en consola ni en logs del servidor.
6. Las mejoras de equipos se mantienen etiquetadas como pendientes hasta que su implementación tenga su propia batería de pruebas.

## 10. Próxima secuencia técnica

1. Preparar el entorno aislado de Supabase y Telegram de pruebas.
2. Confirmar configuración y despliegue seguro de backend.
3. Ejecutar primero G-01 a G-12 con una cuenta nueva.
4. Ejecutar pruebas de integridad y abuso.
5. Revisar resultados y ajustar sólo los defectos reproducibles.
6. Implementar las mejoras de equipos después de cerrar la ronda económica base y aprobar su balance.

**No se fusionan PR ni se despliega a producción como parte de este plan.**
