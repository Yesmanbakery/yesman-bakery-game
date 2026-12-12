# Mixamo visitor actor setup

This branch can replace the recurring procedural entrance visitor with the downloaded Chad FBX while preserving the procedural visitor as a fallback.

## Files to add when available

Place the user's original Mixamo FBX exports in the public folder (do not rename or overwrite the originals outside the repository):

- `public/characters/chad-talking.fbx` — skinned Chad export with the Talking animation; this is the base model and supplies the embedded Talking clip.
- `public/characters/chad-walking.fbx` — Walking animation export.
- `public/characters/chad-running.fbx` — Running animation export.

The actual files are not included in this code change yet. The app does not request missing files unless the model URL is configured.

## Vercel Preview environment variables

Set these only after the FBX files have been added to the repository:

- `VITE_BAKERY_MIXAMO_VISITOR_MODEL_URL=/characters/chad-talking.fbx`
- `VITE_BAKERY_MIXAMO_VISITOR_WALKING_URL=/characters/chad-walking.fbx`
- `VITE_BAKERY_MIXAMO_VISITOR_RUNNING_URL=/characters/chad-running.fbx`
- `VITE_BAKERY_MIXAMO_VISITOR_SCALE=0.01`

Use Preview scope for the playtest deployment, not Production. Vite variables are public build-time values and must never contain secrets.

## Expected behavior

- The procedural entrance visitor remains visible while the FBX loads or if loading fails.
- Once the model loads, it replaces only that recurring visitor.
- Talking plays while the visitor waits; Walking plays while entering/leaving; Running plays briefly at the beginning/end of the walk cycle.
- Missing optional animation files do not prevent the model or other clips from loading.
- The existing baker, cashier, server, customers, gameplay, economy, and local save remain unchanged.

## Acceptance checks

1. Build succeeds with no Mixamo variables configured.
2. Preview loads with the existing procedural visitor when no FBX files are present.
3. With the FBX files configured, Chad appears at the entrance and the procedural duplicate is hidden.
4. Talking, Walking, and Running transitions work on desktop and a mobile browser.
5. Returning from a hidden browser tab does not create duplicate animation loops.
