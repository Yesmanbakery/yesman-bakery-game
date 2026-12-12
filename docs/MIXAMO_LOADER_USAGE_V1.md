# Mixamo loader — integración en Three.js

## Estado

Esta tarea añade infraestructura de carga; no incorpora todavía a Chad ni reemplaza los personajes actuales. Los archivos FBX del usuario siguen siendo necesarios para validar escala, orientación, esqueleto y clips reales.

## API

`src/characters/MixamoCharacter.tsx` exporta:

- `MixamoCharacter`: instancia independiente por empleado.
- `load()`: carga el FBX principal y los clips FBX opcionales.
- `setMotion("idle" | "walking" | "running" | "talking")`: cambia de clip con fundido corto.
- `update(deltaSeconds)`: avanza el mezclador; debe llamarse desde el bucle de render existente.
- `group`: grupo Three.js que se añade a la escena.
- `dispose()`: detiene acciones y libera geometrías/materiales.

## Integración prevista

```ts
const baker = new MixamoCharacter({
  modelUrl: "/characters/chad/chad.fbx",
  animations: {
    walking: "/characters/chad/walking.fbx",
    running: "/characters/chad/running.fbx",
    talking: "/characters/chad/talking.fbx",
  },
  position: [-2.8, 0, -0.2],
  scale: 0.01,
  onLoadError: (error) => console.error("Character asset:", error),
});

scene.add(baker.group);
void baker.load();

// Dentro del bucle de render:
baker.update(deltaSeconds);

// Al desmontar la escena:
scene.remove(baker.group);
baker.dispose();
```

Las rutas y la escala del ejemplo son ilustrativas: deben ajustarse después de inspeccionar los archivos reales. No se debe usar este ejemplo como confirmación de que esos assets ya existen.

## Reglas de integración

1. Mantener los personajes procedurales actuales como respaldo hasta validar el FBX real en móvil.
2. No iniciar una carga si no hay un archivo local disponible y revisado.
3. Cambiar a caminar/hablar/correr solo cuando el evento de juego correspondiente ocurra; no asignar animaciones al azar.
4. Cada empleado debe tener su propio `MixamoCharacter` y `AnimationMixer`.
5. Llamar `dispose()` al desmontar para liberar recursos GPU.
6. Probar en Android: carga, fluidez, memoria, escala, suelo, orientación y transiciones.
