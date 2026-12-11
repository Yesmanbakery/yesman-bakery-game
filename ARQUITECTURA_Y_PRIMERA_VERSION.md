# Arquitectura y primera versión — YESMAN BAKERY

## Objetivo
Construir desde cero un juego web de simulación y administración de una panadería, integrado como Telegram Mini App. Este proyecto es independiente de los juegos, sitios y sistemas anteriores de YESMAN BAKERY.

## Principios
- Avanzar por etapas pequeñas; construir, probar y aprobar antes de continuar.
- Priorizar una experiencia móvil clara, atractiva y fácil de usar.
- Mantener bajos los costos y revisar límites de los servicios antes de desplegar.
- No guardar secretos en el frontend ni en el repositorio.
- Las monedas del MVP son ficticias, internas y no canjeables.
- No incluir billeteras, depósitos, retiros ni transferencias reales en el MVP.

## Arquitectura inicial propuesta
- Frontend: React + TypeScript + Vite.
- Interfaz: CSS modular y componentes reutilizables; arte 3D estilizado, cálido y legible en pantallas pequeñas.
- Telegram: Telegram Mini Apps SDK.
- Backend y base de datos: Supabase (PostgreSQL y Edge Functions), sujeto a revisar costos y cuotas.
- Seguridad: validar los datos de inicio de Telegram en el servidor; no confiar en `initDataUnsafe`; aplicar Row Level Security y validar en servidor las operaciones de inventario, producción, ventas y recompensas.
- Código y versiones: GitHub.
- Hosting: elegirlo al preparar el despliegue; no reutilizar la URL antigua de Netlify.

## Alcance del primer prototipo jugable (MVP)
1. Pantalla principal de la panadería con nivel, monedas internas y estado.
2. Dos productos iniciales.
3. Recetas, ingredientes y tiempos de producción.
4. Inventario de ingredientes y productos.
5. Producción por lotes.
6. Ventas con reglas calculadas y validadas en servidor.
7. Una mejora inicial del horno o de la capacidad.
8. Una misión tutorial.
9. Guardado de progreso individual en la base de datos.
10. Interfaz adaptable a móvil.

## Orden de construcción
1. Crear la estructura del proyecto y la navegación visual.
2. Definir el modelo de datos y las reglas de juego.
3. Implementar inventario, recetas, producción y ventas.
4. Añadir la mejora inicial y la misión tutorial.
5. Integrar validación de Telegram y guardado seguro.
6. Probar los flujos completos en móvil y corregir errores.

## Criterios para considerar terminado el MVP
- Un jugador puede entrar, jugar el ciclo básico de producción y venta, mejorar el horno y completar la misión tutorial.
- El progreso se conserva al cerrar y volver a abrir el juego.
- Las operaciones importantes se validan en el servidor.
- Se han probado los casos normales y los errores previsibles.
- No hay funciones simuladas presentadas como si fueran reales.

## Token $PAN
El token $PAN queda fuera del MVP. Su posible integración se estudiará después de que el juego funcione y la economía interna sea sostenible, con reglas, seguridad y revisión técnica y legal. No se prometen ganancias ni retiros.

## Regla de trabajo
No ampliar el alcance mientras falten funciones esenciales. Cada etapa debe construirse, probarse y aprobarse antes de iniciar la siguiente.
