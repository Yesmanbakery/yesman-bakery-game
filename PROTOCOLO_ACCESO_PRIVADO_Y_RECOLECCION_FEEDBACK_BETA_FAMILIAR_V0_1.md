# Protocolo de acceso privado y recolección de opiniones — Bakery Dulce Linaje M&R — V0.1

**Fecha:** 23 de diciembre de 2026  
**Proyecto:** juego web / Telegram Mini App.  
**Objetivo:** beta privada limitada a familiares invitados; no lanzamiento público.  
**Estado:** propuesta documental. No se ha implementado ni probado el control de acceso.

## 1. Principio de privacidad

La beta se considerará privada únicamente cuando el servidor impida iniciar o utilizar una sesión de juego a cualquier cuenta que no esté autorizada. No basta con ocultar el enlace, compartirlo por mensaje privado o confiar en que los participantes no lo reenvíen.

## 2. Control de acceso recomendado

1. Mantener una lista explícita y pequeña de cuentas de Telegram autorizadas, administrada por el responsable del proyecto.
2. Validar en el servidor los datos de inicio de Telegram y su autenticidad antes de aceptar la identidad del participante.
3. Comprobar la autorización en el servidor en cada creación o renovación de sesión; no confiar en un identificador enviado libremente por el navegador.
4. Denegar por defecto las cuentas que no estén en la lista. La retirada de una cuenta debe revocar sus sesiones activas.
5. No usar la dirección IP como identidad ni como criterio para bloquear familias que compartan Wi-Fi o redes móviles.
6. No mostrar la lista de participantes ni sus identificadores a otros jugadores.
7. No considerar una URL secreta o un enlace de invitación como mecanismo de seguridad suficiente.

**Puerta de seguridad:** no invitar familiares hasta que exista una prueba positiva con una cuenta autorizada y pruebas negativas con una cuenta no autorizada, incluyendo sesión ya creada y revocación.

## 3. Invitación y participación

- La beta podrá admitir hasta 10 familiares voluntarios. El límite de plazas autorizadas simultáneamente es 10 y se hace cumplir en servidor; la lista consolidada de puertas P0/P1/P2 está en `PUERTAS_UNICAS_PREPARACION_BETA_PRIVADA_MAX10_V0_1.md` y prevalece sobre referencias anteriores a 3–5 participantes.
- Explicar que es una versión de prueba, que puede contener errores y que el progreso o los datos podrían reiniciarse al corregir problemas.
- Aclarar que las monedas son elementos ficticios del juego, sin promesa de ganancias, retiros ni valor monetario.
- Compartir el acceso individualmente; pedir que no reenvíen el enlace.
- Facilitar una vía directa para reportar un problema y solicitar que se retire su acceso.
- La participación debe ser voluntaria. No condicionar favores, pagos ni relaciones familiares a participar.

## 4. Datos mínimos y consentimiento

Antes de empezar, explicar en lenguaje sencillo:
- qué datos técnicos se registran (por ejemplo, acciones del juego, errores, compras ficticias, producción y entregas);
- para qué se usan (corregir errores y evaluar claridad, diversión y equilibrio);
- quién puede revisarlos;
- durante cuánto tiempo se conservarán y cómo solicitar que se deje de participar.

Preferir métricas agregadas y seudónimas. No pedir documentos, dirección, fecha de nacimiento, ubicación precisa, contactos, información financiera real ni datos sensibles. No grabar audio ni recopilar conversaciones privadas. Si se necesitan citas de comentarios, pedir permiso y quitar nombres.

## 5. Rutina de observación de 30 días

**Día 0:** confirmar consentimiento, acceso, dispositivo/Telegram compatible y recorrido inicial. El reloj de la beta empieza cuando el primer participante completa el recorrido funcional dentro de Telegram, no durante la preparación.

**Cada semana:** recopilar, de forma voluntaria y breve:
- ¿Pudiste entrar y entender qué hacer?
- ¿Qué fue lo más fácil y lo más confuso?
- ¿Encontraste errores o perdiste progreso?
- ¿La producción y los pedidos te parecieron claros y razonables?
- ¿Qué cambiarías primero?

Registrar además conteos agregados de participantes activos, días de uso, ciclos compra → producción → pedido → entrega completados, errores y bloqueos. No confundir refrescos automáticos del estado con sesiones activas.

**Día 30:** evaluar si hay suficiente uso repetido para identificar problemas. Si participaron muy pocas personas, hubo interrupciones prolongadas o se realizaron cambios importantes durante la prueba, extender 15–30 días y separar los resultados antes y después de cada cambio.

## 6. Clasificación y respuesta a incidencias

- **Crítica:** acceso no autorizado, pérdida/corrupción de progreso o saldo, exposición de datos o transacciones duplicadas. Suspender la beta y corregir antes de continuar.
- **Alta:** función central bloqueada para varios participantes o errores repetibles que impiden completar el ciclo principal. Pausar nuevas invitaciones y priorizar corrección.
- **Media:** confusión, problemas visuales o fallos con alternativa temporal. Registrar y revisar semanalmente.
- **Baja:** sugerencias estéticas o mejoras no urgentes. Agrupar para la revisión de producto.

No pedir a los familiares que envíen contraseñas, códigos de Telegram, claves, seed phrases ni datos bancarios para reportar fallos.

## 7. Condiciones para abrir la beta

- Nueva versión desplegada en entorno aislado y con estado READY verificado.
- Lista de permitidos aplicada y comprobada en servidor.
- Cuenta no autorizada rechazada y sesiones revocables.
- Datos de beta separados de la partida estable y de producción.
- Autenticación, inventario, compra de harina/kits, producción, pedidos, entrega y persistencia probados.
- Errores críticos y altos resueltos.
- Aviso de participación y privacidad presentado.
- Canal de feedback y responsable de incidencias definidos.

Si cualquiera de estas condiciones falla, la beta no se abre todavía.

## 8. Límites de este protocolo

Este documento no cambia código, configuración del bot, listas reales de usuarios, base de datos ni despliegues. No autoriza conexión a Supabase remoto, migraciones, publicación, operaciones de token o wallet. No se ha verificado todavía qué mecanismo de allowlist ofrece el backend actual; deberá comprobarse mediante revisión técnica y pruebas aisladas.

La descripción del token se revisará por separado cuando se identifique la plataforma o contrato. La decisión actual solo conserva el símbolo conceptual del pan; no implica que el símbolo/ticker ni los metadatos on-chain sean editables.

**Estado actual:** protocolo propuesto, pendiente de implementación y verificación técnica. No hay autorización para invitar participantes todavía.
