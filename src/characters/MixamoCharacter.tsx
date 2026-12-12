import * as THREE from "three";
import { FBXLoader } from "three/examples/jsm/loaders/FBXLoader.js";

export type BakeryCharacterMotion = "idle" | "walking" | "running" | "talking";
export type BakeryCharacterAnimationFiles = Partial<Record<BakeryCharacterMotion, string>>;

export type MixamoCharacterOptions = {
  modelUrl: string;
  animations?: BakeryCharacterAnimationFiles;
  position?: [number, number, number];
  rotationY?: number;
  scale?: number;
  onLoadError?: (error: Error) => void;
  onLoadWarning?: (message: string, error?: Error) => void;
};

/**
 * Imperative Mixamo FBX loader for the existing Three.js scene.
 * One instance owns one skeleton and mixer, allowing staff to animate
 * independently. Call update(deltaSeconds) from the scene's render loop.
 */
export class MixamoCharacter {
  readonly group = new THREE.Group();
  private readonly loader = new FBXLoader();
  private readonly mixer: THREE.AnimationMixer;
  private readonly actions: Partial<Record<BakeryCharacterMotion, THREE.AnimationAction>> = {};
  private activeAction: THREE.AnimationAction | null = null;
  private desiredMotion: BakeryCharacterMotion = "idle";
  private disposed = false;
  private animationRoots: THREE.Group[] = [];

  constructor(private readonly options: MixamoCharacterOptions) {
    const { position = [0, 0, 0], rotationY = 0, scale = 1 } = options;
    this.group.position.set(...position);
    this.group.rotation.y = rotationY;
    this.group.scale.setScalar(scale);
    this.mixer = new THREE.AnimationMixer(this.group);
  }

  async load(): Promise<void> {
    try {
      const character = await this.loader.loadAsync(this.options.modelUrl);
      if (this.disposed) {
        this.disposeObject(character);
        return;
      }

      character.traverse((child) => {
        if (child instanceof THREE.Mesh) {
          child.castShadow = true;
          child.receiveShadow = true;
          child.frustumCulled = false;
        }
      });
      this.group.add(character);
      // The base FBX may already contain the Talking clip (the current Chad export does).
      // Reuse it instead of requiring a duplicate animation-only download.
      if (character.animations.length > 0) {
        this.actions.talking = this.mixer.clipAction(character.animations[0]);
      }

      const entries = Object.entries(this.options.animations ?? {}) as [BakeryCharacterMotion, string][];
      // Animation files are optional: a missing clip must not prevent the
      // character model or its other working animations from loading.
      await Promise.all(entries.map(async ([motion, url]) => {
        try {
          const animationRoot = await this.loader.loadAsync(url);
          if (this.disposed) {
            this.disposeObject(animationRoot);
            return;
          }
          if (animationRoot.animations.length === 0) {
            this.disposeObject(animationRoot);
            this.options.onLoadWarning?.(`El archivo de animación "${motion}" no contiene clips.`);
            return;
          }
          this.animationRoots.push(animationRoot);
          this.actions[motion] = this.mixer.clipAction(animationRoot.animations[0]);
        } catch (cause) {
          const error = cause instanceof Error ? cause : new Error(`No se pudo cargar la animación "${motion}".`);
          this.options.onLoadWarning?.(`No se pudo cargar la animación opcional "${motion}".`, error);
        }
      }));

      if (this.disposed) return;
      const firstAvailable = this.actions.idle ?? this.actions.talking ?? this.actions.walking ?? this.actions.running;
      if (firstAvailable) this.play(firstAvailable);
      this.setMotion(this.desiredMotion);
    } catch (cause) {
      if (!this.disposed) {
        const error = cause instanceof Error ? cause : new Error("No se pudo cargar el personaje 3D.");
        this.options.onLoadError?.(error);
      }
    }
  }

  setMotion(motion: BakeryCharacterMotion): void {
    this.desiredMotion = motion;
    const next = this.actions[motion];
    if (!next || next === this.activeAction) return;
    this.play(next);
  }

  update(deltaSeconds: number): void {
    if (!this.disposed) this.mixer.update(Math.min(Math.max(deltaSeconds, 0), 0.05));
  }

  dispose(): void {
    if (this.disposed) return;
    this.disposed = true;
    this.mixer.stopAllAction();
    this.mixer.uncacheRoot(this.group);
    this.group.traverse((object) => {
      if (object instanceof THREE.Mesh) {
        object.geometry.dispose();
        const materials = Array.isArray(object.material) ? object.material : [object.material];
        materials.forEach((material) => {
          if ("map" in material && material.map) material.map.dispose();
          material.dispose();
        });
      }
    });
    this.animationRoots.forEach((root) => this.disposeObject(root));
    this.animationRoots = [];
    this.actions.idle = undefined;
    this.actions.walking = undefined;
    this.actions.running = undefined;
    this.actions.talking = undefined;
    this.activeAction = null;
    this.group.clear();
  }

  private play(next: THREE.AnimationAction): void {
    next.reset().fadeIn(0.22).play();
    this.activeAction?.fadeOut(0.22);
    this.activeAction = next;
  }

  private disposeObject(object: THREE.Object3D): void {
    object.traverse((child) => {
      if (!(child instanceof THREE.Mesh)) return;
      child.geometry.dispose();
      const materials = Array.isArray(child.material) ? child.material : [child.material];
      materials.forEach((material) => material.dispose());
    });
  }
}
