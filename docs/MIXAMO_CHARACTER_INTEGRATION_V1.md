# YESMAN BAKERY — Mixamo Character Integration Plan v1

## Purpose

Replace the current procedural human-shaped staff placeholders in `src/BakeryScene.tsx` with authored, rigged 3D characters and reusable animation clips. This document is a technical integration plan, not a claim that Mixamo assets have already been added.

## Current verified baseline

- The bakery scene is rendered with Three.js in `src/BakeryScene.tsx`.
- Staff and customers are currently assembled from primitive Three.js geometries.
- Scene activity is driven by game state props such as `isBaking`, `hasFreshBread`, `deliveredOrders`, and `breadCount`.
- Mixamo downloads are not yet present in the repository. The user has saved FBX files locally on an Android device, but has not been able to attach them to the development workflow.

## Asset handoff required

When file transfer is available, collect the FBX files and confirm which file contains the skinned character and which files contain the Walking, Running, and Talking clips. Do not assume that all files share the same skeleton until inspected.

Preferred asset organization after validation:

```
public/
  models/
    characters/
      baker/
        chad-character.fbx
        walking.fbx
        running.fbx
        talking.fbx
```

Do not commit assets until their provenance/licensing and file integrity have been checked. Avoid committing duplicate skinned meshes if animation-only FBX exports can be produced later.

## Integration approach

1. Inspect each FBX skeleton, mesh, scale, forward axis, animation names, and clip duration.
2. Use Three.js `FBXLoader` to load the character and clips, or convert validated assets to GLB with Blender when available. Prefer GLB for optimized web delivery once conversion is possible.
3. Use one shared character rig per compatible skeleton and an `AnimationMixer` per visible character instance.
4. Use `AnimationAction` cross-fades for idle, walking, running, and talking; never switch clips abruptly during normal play.
5. Connect animation state to actual gameplay events:
   - baker: idle by default; appropriate work/interaction clip only during a real production event;
   - cashier/customer: talking during a real order interaction;
   - server: walking during the real delivery handoff, then idle;
   - running: reserve for an explicit game event; do not play continuously.
6. Keep animation timing deterministic from scene/game events rather than unrelated looping timers.
7. Keep the existing primitive scene as a fallback if model loading fails or WebGL/device performance is constrained.

## Mobile performance and accessibility

- Load character assets lazily and avoid loading duplicate skeleton/texture data for every instance.
- Cap renderer pixel ratio on mobile and dispose mixers, geometries, materials, and textures on unmount.
- Respect `prefers-reduced-motion`; use a stable idle pose or reduced animation when enabled.
- Provide a visible fallback if an asset fails to load.
- Test on a real Android browser before considering the integration complete.

## Acceptance criteria

- At least one real skinned character renders correctly in the bakery scene.
- Idle, Walking, and Talking clips play on the intended character without mesh distortion or incorrect orientation.
- Animation changes are triggered by real game state/events, not decorative timers.
- The scene remains usable on a mid-range Android device.
- Existing economy, local save key, missions, delivery counters, notices, and gameplay behavior remain unchanged.
- Build, runtime, and mobile regression checks pass before the change is approved.

## Explicit non-goals

- No $PAN, wallet, payments, remote database, or production deployment.
- No merge to `main`.
- No claim of completed Mixamo integration until the FBX files are received, inspected, integrated, and tested.
