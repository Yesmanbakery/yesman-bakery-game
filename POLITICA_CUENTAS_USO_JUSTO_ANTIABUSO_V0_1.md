# Política de cuentas, uso justo y protección antiabuso

**Versión:** 0.1  
**Estado:** propuesta de diseño para revisión; no activa como mecanismo automático.

## 1. Propósito

Proteger la estabilidad del juego, la economía interna y la futura comunidad PAN sin penalizar a jugadores legítimos que comparten hogar, dispositivo o conexión a Internet.

## 2. Reglas fundamentales

1. **Una cuenta principal por persona.** No se permite crear o utilizar cuentas adicionales para duplicar recompensas, manipular rankings, evadir sanciones o explotar promociones. Las cuentas legítimas de distintos familiares sí pueden participar.
2. **Una IP compartida no equivale a una persona.** Varias cuentas desde la misma IP pública, hogar, empresa, red móvil o Wi-Fi no constituyen por sí solas una infracción.
3. **Prohibido el bloqueo automático por IP.** La coincidencia de IP nunca será, por sí sola, causa suficiente para bloquear, suspender, descalificar o retirar beneficios a una cuenta.
4. **La IP es una señal auxiliar.** Solo podrá combinarse con indicadores independientes y verificables de abuso. No se presumirá fraude por compartir red, ubicación aproximada o dispositivo.
5. **Límites por jugador y por operación.** Los límites ordinarios se aplicarán primero a la cuenta y a la acción concreta. Los límites globales protegerán la infraestructura y podrán ralentizar temporalmente una operación, sin sancionar indiscriminadamente a todos los usuarios de una red.
6. **Medidas proporcionales.** Ante actividad anómala se priorizarán medidas reversibles y de menor impacto: limitar temporalmente la acción sospechosa, solicitar una comprobación razonable o poner una recompensa en revisión. Una suspensión requerirá evidencia suficiente y revisión.
7. **Revisión y apelación.** Toda restricción individual relevante deberá tener un motivo registrado, duración o condición de levantamiento y un canal de revisión. Los casos de familiares que comparten conexión deberán poder explicarse sin exigir que contraten otra conexión.
8. **Privacidad por diseño.** No se mostrarán IP ni señales internas de riesgo a otros jugadores. No se solicitarán IP privadas del dispositivo. Cualquier dato técnico recogido deberá ser necesario, protegido, de acceso restringido y conservarse solo durante un plazo documentado y justificado.
9. **Reglas públicas y consistentes.** Los criterios de elegibilidad, límites, sanciones y revisión se publicarán en lenguaje claro y se aplicarán de manera coherente, sin privilegios secretos.
10. **PAN separado del juego.** Estas reglas no activan PAN ni crean derecho a recibirlo, venderlo o retirarlo. Cualquier utilidad, distribución o retiro futuro necesitará reglas específicas, financiación sostenible, revisión técnica y legal y aprobación expresa.

## 3. Señales y decisiones antiabuso

- Evaluar patrones de comportamiento y operaciones, no solo coincidencias técnicas.
- Distinguir entre uso familiar legítimo y coordinación artificial para duplicar beneficios.
- No usar huellas invasivas del dispositivo ni técnicas ocultas de identificación sin evaluación de necesidad, privacidad y legalidad.
- No revelar umbrales internos que faciliten evadir controles, pero sí explicar al jugador la regla infringida y cómo solicitar revisión.
- Registrar las decisiones de moderación para permitir auditoría y detectar falsos positivos.

## 4. Requisitos antes de implementar controles

- Definir límites por acción, jugador y sistema mediante pruebas de carga y escenarios reales.
- Documentar la fuente confiable de cualquier señal de IP en el entorno de servidor; nunca confiar en encabezados arbitrarios enviados por el cliente.
- Si se utiliza una IP para seguridad, minimizarla y preferir un identificador derivado con secreto del servidor; definir acceso, finalidad y caducidad antes de almacenar datos.
- Probar expresamente hogares con varios jugadores, redes móviles con IP compartida, empresas, VPN y cambios de IP.
- Añadir pruebas que garanticen que la coincidencia de IP por sí sola no genera sanción.
- Probar revisión, apelación, expiración de límites y recuperación de falsos positivos.

## 5. Ejemplos de aplicación

| Situación | Tratamiento |
|---|---|
| Tres familiares juegan desde el mismo Wi-Fi | Permitido; no se bloquean por compartir IP. |
| Varias cuentas comparten IP móvil o de operador | No es prueba de abuso. |
| Una cuenta intenta repetir operaciones para duplicar recompensas | Se limita o revisa la operación con evidencia registrada. |
| Un patrón coordinado busca multiplicar beneficios mediante cuentas falsas | Se investiga el comportamiento y se aplican medidas proporcionales con revisión. |
| Una IP genera muchas solicitudes y afecta al servicio | Se puede proteger temporalmente el servicio o limitar solicitudes, sin declarar culpables a todas las cuentas de esa IP. |

## 6. Estado y alcance

Esta política establece criterios de diseño. No implementa detección, recopilación de IP, sanciones, verificación de identidad ni cambios en cuentas existentes. Antes de activar controles, se requieren especificación técnica, pruebas automatizadas, revisión de privacidad y seguridad, y publicación de las reglas definitivas.
