import { useEffect, useMemo, useRef } from "react";
import * as THREE from "three";
import { FBXLoader } from "three/examples/jsm/loaders/FBXLoader.js";

export type BakeryCharacterMotion = "idle" | "walking" | "running" | "talking";

type AnimationFiles = Partial<Record<BakeryCharacterMotion, string>>;

type MixamoCharacterProps = {
  modelUrl: string;
  animations?: AnimationFiles;
  motion?: BakeryCharacterMotion;
  position?: [number, number, number];
  rotationY?: number;
  scale?: number;
  onLoadError?: (error: Error) => void;
};

/**
 * Loads one skinned Mixamo FBX character and optional separate FBX animation
 * clips. Each instance owns its own mixer so staff can move independently.
 *
 * Keep the existing procedural character visible until the real asset files
 * have been added and tested on mobile.
 */
export default function MixamoCharacter({
  modelUrl,
  animations = {},
  motion = "idle",
  position = [0, 0, 0],
  rotationY = 0,
  scale = 1,
  onLoadError,
}: MixamoCharacterProps) {
  const root = useMemo(() => new THREE.Group(), []);
  const mixerRef = useRef<THREE.AnimationMixer | null>(null);
  const actionsRef = useRef<Partial<Record<BakeryCharacterMotion, THREE.AnimationAction>>>({});
  const activeActionRef = useRef<THREE.AnimationAction | null>(null);
  const errorHandlerRef = useRef(onLoadError);
  errorHandlerRef.current = onLoadError;

  const idleUrl = animations.idle;
  const walkingUrl = animations.walking;
  const runningUrl = animations.running;
  const talkingUrl = animations.talking;

  useEffect(() => {
    let cancelled = false;
    const loader = new FBXLoader();
    const loadedAnimationRoots: THREE.Group[] = [];

    root.position.set(...position);
    root.rotation.set(0, rotationY, 0);
    root.scale.setScalar(scale);

    const disposeObject = (object: THREE.Object3D) => {
      object.traverse((child) => {
        if (!(child instanceof THREE.Mesh)) return;
        child.geometry.dispose();
        const materials = Array.isArray(child.material) ? child.material : [child.material];
        materials.forEach((material) => material.dispose());
      });
    };

    const load = async () => {
      try {
        const character = await loader.loadAsync(modelUrl);
        if (cancelled) {
          disposeObject(character);
          return;
        }

        character.traverse((child) => {
          if (child instanceof THREE.Mesh) {
            child.castShadow = true;
            child.receiveShadow = true;
            child.frustumCulled = false;
          }
        });
        root.add(character);

        const mixer = new THREE.AnimationMixer(character);
        mixerRef.current = mixer;
        const files: [BakeryCharacterMotion, string | undefined][] = [
          ["idle", idleUrl],
          ["walking", walkingUrl],
          ["running", runningUrl],
          ["talking", talkingUrl],
        ];

        await Promise.all(files.map(async ([name, url]) => {
          if (!url) return;
          const animationRoot = await loader.loadAsync(url);
          loadedAnimationRoots.push(animationRoot);
          if (cancelled || animationRoot.animations.length === 0) return;
          const clip = animationRoot.animations[0];
          actionsRef.current[name] = mixer.clipAction(clip);
        }));

        if (cancelled) return;
        const initial = actionsRef.current.idle ?? actionsRef.current.walking ?? actionsRef.current.talking ?? actionsRef.current.running;
        if (initial) {
          initial.reset().fadeIn(0.2).play();
          activeActionRef.current = initial;
        }
      } catch (cause) {
        if (!cancelled) {
          const error = cause instanceof Error ? cause : new Error("No se pudo cargar el personaje 3D.");
          errorHandlerRef.current?.(error);
        }
      }
    };

    void load();

    return () => {
      cancelled = true;
      mixerRef.current?.stopAllAction();
      mixerRef.current?.uncacheRoot(root);
      mixerRef.current = null;
      actionsRef.current = {};
      activeActionRef.current = null;
      root.children.forEach(disposeObject);
      root.clear();
      loadedAnimationRoots.forEach(disposeObject);
    };
  }, [modelUrl, idleUrl, walkingUrl, runningUrl, talkingUrl, root, position[0], position[1], position[2], rotationY, scale]);

  useEffect(() => {
    const next = actionsRef.current[motion];
    if (!next || next === activeActionRef.current) return;
    next.reset().fadeIn(0.22).play();
    activeActionRef.current?.fadeOut(0.22);
    activeActionRef.current = next;
  }, [motion]);

  useEffect(() => {
    const mixer = mixerRef.current;
    if (!mixer) return;
    let frame = 0;
    let previous = 0;
    const tick = (time: number) => {
      frame = window.requestAnimationFrame(tick);
      if (previous) mixer.update(Math.min((time - previous) / 1000, 0.05));
      previous = time;
    };
    frame = window.requestAnimationFrame(tick);
    return () => window.cancelAnimationFrame(frame);
  }, [modelUrl]);

  return <primitive object={root} />;
}
