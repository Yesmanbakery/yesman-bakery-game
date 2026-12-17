# Clientes sentados — especificación de modelos 3D v0.1

Estado: preparación técnica; no implementado ni aprobado visualmente.

## Objetivo

Sustituir los cuatro clientes sentados de geometría procedural por cuatro personajes 3D completos, con calidad y lenguaje visual coherentes con la cajera, el mesero y el visitante actuales.

## Referencia de calidad del proyecto

Los personajes externos actuales se cargan como GLB mediante `GLTFLoader` en `src/BakeryScene.tsx`. Los assets de referencia de Mint están aproximadamente en el rango de 1.4–2.2 MB y 18–20 mil triángulos. El objetivo es mantener un presupuesto similar para no perjudicar la carga móvil.

## Requisitos obligatorios por personaje

- Archivo GLB con materiales y texturas incluidos.
- Licencia CC0 o permiso comercial explícito verificable.
- Apariencia 3D cartoon estilizada, redondeada y amable; evitar realismo humano, low-poly angular o anime.
- Personaje completo: cabeza, rostro legible, cabello, torso, brazos, manos, piernas y calzado.
- Pose sentada fija, con pelvis apoyada en el cojín; piernas dobladas hacia delante y pies visibles.
- Brazos en postura natural de cafetería, manos cerca de la mesa; no atravesar mesa, taza ni plato.
- Sin silla, mesa, suelo ni fondo incluidos: el mobiliario existente del juego se conserva.
- Escala y pivote documentados; pies/base y altura de asiento conocidos.
- Sin logos, marcas, texto ni accesorios flotantes.

## Diferenciación de los cuatro clientes

1. Cliente de abrigo violeta, cabello oscuro; silueta y peinado propios.
2. Cliente de abrigo coral, cabello castaño; silueta y peinado propios.
3. Cliente de abrigo verde, cabello castaño claro; silueta y peinado propios.
4. Cliente de abrigo azul, cabello oscuro; silueta y peinado propios.

No basta con cambiar el color del mismo modelo. Deben distinguirse también al menos por peinado, rostro, proporciones o accesorios discretos.

## Integración prevista

- Mantener las posiciones, orientación y escala de las cuatro sillas/mesas actuales.
- Reemplazar únicamente el contenido visual de cada grupo de cliente.
- Conservar una figura procedural como fallback si falla la descarga del GLB.
- No modificar cámara, mobiliario, colisiones, navegación, economía, marketplace ni otros personajes.
- Evitar animaciones de raíz que despeguen al cliente del cojín.
- Comprobar que las cuatro figuras cargan de forma independiente y se liberan correctamente al desmontar la escena.

## Validación antes de darlo por terminado

1. Verificar licencia, tamaño, triángulos, materiales y escala de cada archivo.
2. Inspeccionar los cuatro GLB en visor 3D antes de integrarlos.
3. Probar ajuste de pelvis, espalda, rodillas, zapatos y manos con las sillas y mesas actuales.
4. Comprobar solapamientos con platos, tazas, mesas y entre personajes.
5. Ejecutar build y pruebas automatizadas.
6. Revisar preview en móvil y escritorio; no declarar validación visual hasta inspeccionar la escena real.

## Restricciones

- No comprar packs ni usar créditos/servicios de pago.
- No incorporar modelos realistas de Innerscene como sustituto directo: sus modelos encontrados tienen aproximadamente 12–23 MB y 85–106 mil triángulos, además de una estética distinta.
- La colección estilizada de Mint sirve como referencia de presupuesto y licencia, pero sus personajes catalogados son mallas estáticas sin esqueleto; solo sirven si ya vienen en pose sentada adecuada.
- El generador de modelos de Mint anuncia una primera generación Low gratuita, pero no se ha ejecutado. No asumir que genera un resultado de calidad final ni que permite cuatro generaciones gratuitas.
- No desplegar producción ni mezclar la rama de trabajo.

