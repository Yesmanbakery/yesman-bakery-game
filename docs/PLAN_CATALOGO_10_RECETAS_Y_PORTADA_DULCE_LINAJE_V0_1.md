# Expansión del catálogo de recetas y renovación de identidad
## Bakery Dulce Linaje M&R — plan técnico v0.1
**Estado:** planificación de implementación; todavía no habilita recetas ni cambia partidas existentes.

## 1. Decisión de catálogo

El objetivo es llegar a **10 recetas**, conservando las dos recetas que ya existen en la demo:

1. **Pan de la casa** — receta existente; producto base y primera fuente de pedidos.
2. **Galletas caseras** — receta existente; segundo producto y tutorial de producción/entrega.
3. **Mantecada** — única receta basada en un producto real del proyecto. Su fórmula física no se modifica ni se inventa aquí.
4. **Brazo de reina** — producto de repostería enrollado; producción por lote y pedidos de mayor valor.
5. **Pan agridulce** — pan de variedad; permite pedidos mixtos y una ruta de producción alternativa.
6. **Pan calentano** — pan regional; producto de volumen para pedidos frecuentes.
7. **Tortas** — producto de celebración; lotes más lentos y recompensas superiores.
8. **Postres** — categoría de postres individuales; variedad y pedidos especiales.
9. **Pan de queso** — producto salado; alternativa al pan base y pedidos de merienda.
10. **Churros** — producto de preparación rápida; lotes pequeños y rotación ágil.

Las recetas 3–10 son contenido ficticio de juego salvo la mantecada, que es el único producto real. No importar fórmulas de otros proyectos ni los recetarios de YESMAN BAKERY físico.

## 2. Reglas para conservar las dos recetas existentes

- Mantener los códigos actuales `BREAD_HOUSE` y `COOKIES_HOME` donde ya existan.
- No reiniciar ni sobrescribir el progreso guardado de los jugadores.
- No cambiar cantidades, costos, tiempos, XP o recompensas actuales sin una migración y una prueba de compatibilidad.
- La receta Pan de la casa debe seguir funcionando como ruta inicial.
- Galletas caseras debe conservar su tutorial, kit de ingredientes, inventario y entrega en la demo de navegador.
- En Telegram, la implementación actual de producción/pedidos está centrada en `BREAD_HOUSE`; el soporte genérico de ingredientes no significa que las ocho recetas nuevas o `COOKIES_HOME` estén ya habilitadas para jugadores. Cada una necesita catálogo, validación de servidor, inventario, pedidos y pruebas propias.
- Si durante la implementación aparece un conflicto entre la receta antigua y el nuevo catálogo, se conserva la receta antigua y se documenta una migración compatible; no se borra ni se renombra silenciosamente.

## 3. Función de juego propuesta

La siguiente tabla define la función de cada receta. Los niveles son hitos iniciales sugeridos para el diseño; no están conectados todavía al sistema real de desbloqueos.

| Receta | Desbloqueo propuesto | Papel en el juego | Diferenciador |
|---|---:|---|---|
| Pan de la casa | Nivel 1 | Producto inicial | Producción sencilla y pedidos básicos |
| Galletas caseras | Nivel 2 | Segundo producto/tutorial | Lote de unidades y kit específico |
| Mantecada | Nivel 3 | Producto especial | Primera receta real; insignia de tradición |
| Pan calentano | Nivel 5 | Volumen | Pedidos frecuentes y lotes grandes |
| Pan de queso | Nivel 7 | Variedad salada | Pedidos de merienda y demanda alternativa |
| Churros | Nivel 10 | Rotación rápida | Lotes pequeños y ciclo corto |
| Pan agridulce | Nivel 13 | Producto mixto | Pedidos variados y combinación de recursos |
| Brazo de reina | Nivel 17 | Repostería premium | Producción más lenta y recompensa mayor |
| Postres | Nivel 22 | Catálogo de especialidades | Varias presentaciones de juego |
| Tortas | Nivel 28 | Producto de celebración | Pedidos especiales, lote lento y mayor valor |

## 4. Ingredientes y balance: reglas antes de programar

Los ingredientes y costos que siguen deben tratarse como **recursos abstractos del juego**, no como recetas físicas ni fórmulas culinarias. La fórmula real de la mantecada debe tomarse únicamente de la fuente aprobada del proyecto si está disponible; no se debe reconstruir ni inventar.

Recursos abstractos iniciales que puede usar el catálogo:
- Harina.
- Azúcar.
- Huevos.
- Leche.
- Grasa/mantequilla.
- Queso.
- Aceite.
- Levadura.
- Crema.
- Fruta o relleno.

No todas las recetas necesitan todos los recursos. La receta debe indicar cantidades de juego, unidad, rendimiento por lote, duración de producción, costo operativo, XP y recompensa de entrega. El balance debe respetar estas reglas:

1. Ningún ciclo puede crear monedas sin una fuente económica documentada.
2. El costo total de ingredientes y operación debe ser visible antes de confirmar la producción.
3. La recompensa de venta no debe ser siempre mayor que el costo de forma que permita una explotación ilimitada; simular costos, compras y frecuencia de pedidos.
4. El jugador debe poder progresar con actividad razonable, sin depender de pagos, PAN o de nuevos jugadores.
5. No usar el precio del token PAN ni valor monetario externo para balancear recetas.
6. Las cantidades de producción deben expresarse en unidades de juego; no equivalen a rendimientos de panadería real.
7. Los lotes deben reservar ingredientes atómicamente y devolverlos si la operación falla, según las reglas del backend.

## 5. Funciones que debe tener cada receta en la interfaz

Cada ficha de receta debe mostrar:
- Nombre e ilustración/ícono.
- Estado: bloqueada, disponible, en producción o lista.
- Nivel requerido y condición de desbloqueo.
- Ingredientes de juego requeridos y cantidad disponible.
- Rendimiento esperado del lote.
- Tiempo estimado de producción.
- Costo operativo y costo de ingredientes.
- Botón de producción deshabilitado cuando falten recursos o la cola esté llena.
- Progreso de lote y acción de reclamar/entregar cuando corresponda.
- Inventario terminado, pedidos compatibles y recompensa estimada.
- Mensajes claros de confirmación, error y resultado.

La ficha debe adaptarse al teléfono, mantener botones táctiles y conservar la escena 3D de la panadería.

## 6. Secuencia segura de implementación

### Fase A — catálogo y compatibilidad
- Definir códigos estables para las diez recetas y sus salidas de inventario.
- Crear catálogo versionado y datos de ingredientes de juego.
- Mapear Pan de la casa y Galletas caseras a sus códigos actuales.
- Añadir pruebas de compatibilidad para partidas y pedidos ya existentes.

### Fase B — backend autoritativo
- Habilitar cada receta explícitamente en el servidor, no solo en el cliente.
- Validar desbloqueo, inventario, costos, capacidad de cola y pedido desde el servidor.
- Reservar y consumir ingredientes en una transacción atómica.
- Rechazar recetas bloqueadas aunque el cliente manipule la interfaz.
- Registrar costos, productos y recompensas en el ledger correspondiente.
- Añadir pruebas de insuficiencia de recursos, reintentos idempotentes, concurrencia y rollback.

### Fase C — interfaz y progresión
- Añadir las diez fichas y el selector de recetas.
- Conectar inventario, tienda, producción, pedidos, entregas y XP.
- Mostrar las recetas bloqueadas con su requisito, sin permitir producirlas.
- Conservar la navegación y la escena 3D existentes.
- No activar ventas o premios ficticios que no estén conectados a una operación válida del servidor.

### Fase D — validación
- Ejecutar build y pruebas automáticas.
- Probar cada receta de principio a fin en base local desechable.
- Probar persistencia, dos acciones simultáneas, reintentos y falta de ingredientes.
- Verificar que las partidas antiguas mantienen sus saldos, inventarios, XP y pedidos.
- No aplicar migraciones a Supabase remoto, desplegar funciones ni publicar a producción sin autorización separada.

## 7. Portada y marca

Nombre visible previsto: **Bakery Dulce Linaje M&R**.

La portada familiar debe ser una pantalla de bienvenida independiente, a pantalla completa y adaptable a móvil, inspirada en la composición vertical de la referencia de juego de vacas. No debe reemplazar ni rediseñar la escena 3D de la panadería que ya fue aprobada.

La portada final necesita el archivo exacto de la imagen familiar elegida. No sustituirla por una imagen parecida ni reconstruirla por suposición. Hasta incorporar el archivo correcto, mantener la pantalla actual sin publicar un reemplazo provisional.

La moneda PAN aprobada se usará como recurso gráfico PNG transparente en los lugares de identidad del token, con proporción conservada y sin confundirla con las monedas internas del juego. El recurso gráfico no implica conectar una wallet, mostrar saldo real ni habilitar transacciones. La referencia compartida anteriormente es:
https://i.postimg.cc/d3FxRLk6/PAN-TON-icon-1024.png

Antes de empaquetar el PNG en el repositorio, verificar que el archivo se pueda obtener y que conserve transparencia. No depender de un enlace remoto sin validar su disponibilidad.

## 8. Límites de alcance

- No conectar PAN al inventario, las recetas, las recompensas o las monedas internas.
- No conectar wallets ni efectuar operaciones on-chain.
- No activar el marketplace P2P ni retiros.
- No modificar Supabase remoto, secretos, BotFather, Vercel ni producción.
- No alterar los modelos 3D aprobados.
- No importar fórmulas físicas ni recetas de otros proyectos.
- Este documento es un plan de trabajo, no una declaración de que las diez recetas estén implementadas.

## 9. Estado de esta versión

La rama contiene únicamente esta especificación. No se han cambiado componentes, estilos, base de datos, migraciones, datos de jugadores ni despliegues. La implementación deberá continuar por fases, con build y pruebas antes de solicitar revisión.
