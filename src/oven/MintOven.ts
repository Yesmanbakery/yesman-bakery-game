import * as THREE from "three";
import { GLTFLoader } from "three/examples/jsm/loaders/GLTFLoader.js";

export type MintOvenRuntime = {
  group: THREE.Group;
  update: (deltaSeconds: number, isBaking: boolean, doorOpen: boolean, allowAmbientMotion: boolean) => void;
  dispose: () => void;
};

const DOOR_NODE = /^Oven_Door(?:_|$)/;
const ROTATING_NODE = /^(Tray_Rack|Bread_Rolls|Baking_Tray_|Rack_Rotor|Turntable)/;

/**
 * Loads the Mint Modeler oven as an optional replacement for the procedural oven.
 * The original GLB is kept intact; pivots are added only to the in-memory scene.
 */
export async function loadMintOven(url: string): Promise<MintOvenRuntime> {
  const gltf = await new GLTFLoader().loadAsync(url);
  const model = gltf.scene;

  model.traverse((object) => {
    if (object instanceof THREE.Mesh) {
      object.castShadow = true;
      object.receiveShadow = true;
      object.frustumCulled = true;
    }
  });

  // Give the tray rack and bread a shared pivot while preserving their authored transforms.
  const rotatingParts: THREE.Object3D[] = [];
  model.traverse((object) => {
    if (object !== model && ROTATING_NODE.test(object.name)) rotatingParts.push(object);
  });

  const rotatingBounds = new THREE.Box3();
  rotatingParts.forEach((part) => rotatingBounds.expandByObject(part));
  const rotorPivot = new THREE.Group();
  if (rotatingParts.length > 0 && !rotatingBounds.isEmpty()) {
    const center = rotatingBounds.getCenter(new THREE.Vector3());
    model.add(rotorPivot);
    rotorPivot.position.set(center.x, rotatingBounds.min.y, center.z);
    rotatingParts.forEach((part) => rotorPivot.attach(part));
  }

  // Mint exports the door as separate meshes. A hinge pivot lets it open in the scene.
  const doorParts: THREE.Object3D[] = [];
  model.traverse((object) => {
    if (object !== model && DOOR_NODE.test(object.name)) doorParts.push(object);
  });

  const doorBounds = new THREE.Box3();
  doorParts.forEach((part) => doorBounds.expandByObject(part));
  const doorPivot = new THREE.Group();
  if (doorParts.length > 0 && !doorBounds.isEmpty()) {
    model.add(doorPivot);
    doorPivot.position.set(doorBounds.min.x, doorBounds.min.y, doorBounds.max.z);
    doorParts.forEach((part) => doorPivot.attach(part));
  }

  // The downloaded asset is authored standing on y=0. Normalize to a readable scene scale.
  const originalBounds = new THREE.Box3().setFromObject(model);
  const dimensions = originalBounds.getSize(new THREE.Vector3());
  const scale = dimensions.x > 0 ? 1.9 / dimensions.x : 1;
  model.scale.setScalar(scale);
  model.position.y = -originalBounds.min.y * scale;

  const group = new THREE.Group();
  group.add(model);

  const chamberGlow = new THREE.PointLight("#ff8a32", 1.15, 3.8);
  chamberGlow.position.set(0, 1.0, 0.78);
  group.add(chamberGlow);

  return {
    group,
    update(deltaSeconds, isBaking, doorOpen, allowAmbientMotion) {
      if (doorParts.length > 0) {
        doorPivot.rotation.y = THREE.MathUtils.damp(doorPivot.rotation.y, doorOpen ? -1.08 : 0, 5, deltaSeconds);
      }
      if (rotatingParts.length > 0 && allowAmbientMotion) {
        rotorPivot.rotation.y += deltaSeconds * (isBaking ? 1.15 : 0.28);
      }
      chamberGlow.intensity = isBaking
        ? 1.25 + Math.sin(performance.now() * 0.008) * 0.22
        : 0.62;
    },
    dispose() {
      group.removeFromParent();
    },
  };
}
