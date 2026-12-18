import { useEffect, useRef } from "react";
import * as THREE from "three";
import { FontLoader } from "three/examples/jsm/loaders/FontLoader.js";
import { TextGeometry } from "three/examples/jsm/geometries/TextGeometry.js";
import { GLTFLoader } from "three/examples/jsm/loaders/GLTFLoader.js";
import helvetikerBold from "three/examples/fonts/helvetiker_bold.typeface.json";
import { MixamoCharacter } from "./characters/MixamoCharacter";
import { loadMintOven } from "./oven/MintOven";

const bakeryFont = new FontLoader().parse(helvetikerBold as any);

function raisedText(label: string, size: number, color: THREE.ColorRepresentation, depth = 0.035) {
  const geometry = new TextGeometry(label, {
    font: bakeryFont,
    size,
    depth,
    curveSegments: 8,
    bevelEnabled: true,
    bevelThickness: 0.006,
    bevelSize: 0.004,
    bevelSegments: 2,
  });
  geometry.computeBoundingBox();
  const bounds = geometry.boundingBox;
  if (bounds) geometry.translate(-(bounds.max.x - bounds.min.x) / 2, 0, 0);
  const mesh = new THREE.Mesh(geometry, new THREE.MeshStandardMaterial({ color, metalness: 0.18, roughness: 0.42 }));
  mesh.castShadow = true;
  mesh.receiveShadow = true;
  return mesh;
}

function roundedBox(w: number, h: number, d: number, color: THREE.ColorRepresentation, radius = 0.06) {
  // Use a genuinely bevelled extrusion instead of a sharp BoxGeometry.
  // The bevel scales down for thin trim so small details keep their dimensions.
  const corner = Math.max(0.001, Math.min(radius, w * 0.22, h * 0.22));
  const shape = new THREE.Shape();
  shape.moveTo(-w / 2 + corner, -h / 2);
  shape.lineTo(w / 2 - corner, -h / 2);
  shape.quadraticCurveTo(w / 2, -h / 2, w / 2, -h / 2 + corner);
  shape.lineTo(w / 2, h / 2 - corner);
  shape.quadraticCurveTo(w / 2, h / 2, w / 2 - corner, h / 2);
  shape.lineTo(-w / 2 + corner, h / 2);
  shape.quadraticCurveTo(-w / 2, h / 2, -w / 2, h / 2 - corner);
  shape.lineTo(-w / 2, -h / 2 + corner);
  shape.quadraticCurveTo(-w / 2, -h / 2, -w / 2 + corner, -h / 2);
  const bevel = Math.min(radius * 0.28, w * 0.08, h * 0.08, d * 0.18);
  const geometry = new THREE.ExtrudeGeometry(shape, {
    depth: d,
    bevelEnabled: bevel > 0.0005,
    bevelSegments: 2,
    steps: 1,
    bevelSize: bevel,
    bevelThickness: bevel,
    curveSegments: 5,
  });
  geometry.translate(0, 0, -d / 2);
  geometry.computeVertexNormals();
  const material = new THREE.MeshStandardMaterial({ color, roughness: 0.72 });
  return new THREE.Mesh(geometry, material);
}



function tailoredPanel(w: number, h: number, d: number, color: THREE.ColorRepresentation) {
  // Soft tailored silhouette: curved shoulders, gently tapered sides and a rounded hem.
  // The beveled extrusion keeps the garment visibly dimensional from the isometric camera.
  const shape = new THREE.Shape();
  shape.moveTo(-w * 0.46, h * 0.5);
  shape.quadraticCurveTo(0, h * 0.56, w * 0.46, h * 0.5);
  shape.quadraticCurveTo(w * 0.53, h * 0.47, w * 0.5, h * 0.32);
  shape.lineTo(w * 0.42, -h * 0.28);
  shape.quadraticCurveTo(w * 0.39, -h * 0.48, w * 0.18, -h * 0.5);
  shape.quadraticCurveTo(0, -h * 0.55, -w * 0.18, -h * 0.5);
  shape.quadraticCurveTo(-w * 0.39, -h * 0.48, -w * 0.42, -h * 0.28);
  shape.lineTo(-w * 0.5, h * 0.32);
  shape.quadraticCurveTo(-w * 0.53, h * 0.47, -w * 0.46, h * 0.5);
  const bevel = Math.min(0.014, d * 0.18, w * 0.06, h * 0.04);
  const geometry = new THREE.ExtrudeGeometry(shape, {
    depth: d,
    bevelEnabled: true,
    bevelSegments: 3,
    steps: 1,
    bevelSize: bevel,
    bevelThickness: bevel,
    curveSegments: 8,
  });
  geometry.translate(0, 0, -d / 2);
  geometry.computeVertexNormals();
  const mesh = new THREE.Mesh(geometry, new THREE.MeshStandardMaterial({ color, roughness: 0.82 }));
  mesh.castShadow = true;
  mesh.receiveShadow = true;
  return mesh;
}

function disposeCharacterObject(root: THREE.Object3D) {
  root.traverse((object) => {
    if (!(object instanceof THREE.Mesh)) return;
    object.geometry.dispose();
    const materials = Array.isArray(object.material) ? object.material : [object.material];
    materials.forEach((material) => {
      if ("map" in material && material.map) material.map.dispose();
      material.dispose();
    });
  });
}

function replaceGroupWithCharacterAsset(
  group: THREE.Group,
  url: string,
  targetHeight: number,
  isDisposed: () => boolean,
  widthScale = 1,
  heightScale = 1,
  materialOverrides?: Record<string, THREE.ColorRepresentation>
) {
  new GLTFLoader().load(
    url,
    (gltf) => {
      const model = gltf.scene;
      if (isDisposed()) {
        disposeCharacterObject(model);
        return;
      }
      const bounds = new THREE.Box3().setFromObject(model);
      const size = new THREE.Vector3();
      const center = new THREE.Vector3();
      bounds.getSize(size);
      bounds.getCenter(center);
      const scale = targetHeight / Math.max(size.y, 0.001);
      // The source seated GLB is a static, unrigged mesh. Stretching the whole
      // model makes the legs unnaturally long, so lengthen only the upper body
      // and thigh region while preserving the lower legs and floor contact.
      model.updateMatrixWorld(true);
      const upperBodyStart = bounds.min.y + size.y * 0.28;
      model.traverse((object) => {
        if (!(object instanceof THREE.Mesh)) return;
        const geometry = object.geometry.clone();
        const positions = geometry.getAttribute("position");
        const inverseWorld = object.matrixWorld.clone().invert();
        const point = new THREE.Vector3();
        for (let vertex = 0; vertex < positions.count; vertex++) {
          point.fromBufferAttribute(positions, vertex).applyMatrix4(object.matrixWorld);
          if (point.y > upperBodyStart) {
            point.y = upperBodyStart + (point.y - upperBodyStart) * 1.18;
          }
          point.applyMatrix4(inverseWorld);
          positions.setXYZ(vertex, point.x, point.y, point.z);
        }
        positions.needsUpdate = true;
        geometry.computeVertexNormals();
        geometry.computeBoundingBox();
        geometry.computeBoundingSphere();
        object.geometry = geometry;
      });
      model.scale.set(scale * widthScale, scale, scale * widthScale);
      model.position.set(
        -center.x * scale * widthScale,
        -bounds.min.y * scale,
        -center.z * scale * widthScale
      );
      model.traverse((object) => {
        if (object instanceof THREE.Mesh) {
          if (materialOverrides) {
            const sourceMaterials = Array.isArray(object.material) ? object.material : [object.material];
            const variantMaterials = sourceMaterials.map((sourceMaterial) => {
              const material = sourceMaterial.clone();
              const override = materialOverrides[material.name];
              if (override && "color" in material) material.color.set(override);
              return material;
            });
            object.material = Array.isArray(object.material) ? variantMaterials : variantMaterials[0];
          }
          object.castShadow = true;
          object.receiveShadow = true;
          object.frustumCulled = false;
        }
      });
      for (const child of [...group.children]) {
        group.remove(child);
        disposeCharacterObject(child);
      }
      group.add(model);
    },
    undefined,
    (error) => console.warn("No se pudo cargar el personaje 3D; se conserva el modelo de respaldo.", error)
  );
}

function loaf(color = "#c9823e") {
  const group = new THREE.Group();
  const body = new THREE.Mesh(
    new THREE.SphereGeometry(0.34, 24, 18),
    new THREE.MeshStandardMaterial({ color, roughness: 0.78 })
  );
  body.scale.set(1.18, 0.68, 0.78);
  group.add(body);
  const crust = new THREE.MeshStandardMaterial({ color: "#f3c17a", roughness: 0.86 });
  for (let i = -1; i <= 1; i++) {
    const score = new THREE.Mesh(new THREE.TorusGeometry(0.17, 0.012, 6, 24, Math.PI * 0.72), crust);
    score.rotation.x = Math.PI / 2;
    score.rotation.z = -0.3;
    score.position.set(i * 0.16, 0.18, 0.02);
    score.scale.set(0.72, 0.72, 1);
    group.add(score);
  }
  // Toasted highlights and a subtle golden underside make each loaf read as
  // a baked, rounded object under the bakery lighting.
  const highlightMaterial = new THREE.MeshStandardMaterial({ color: "#f5d49a", roughness: 0.72 });
  for (const [x, z, scale] of [[-0.13, -0.075, 1], [0.02, -0.105, 0.82], [0.15, -0.04, 0.9]] as number[][]) {
    const highlight = new THREE.Mesh(new THREE.SphereGeometry(0.035, 10, 8), highlightMaterial);
    highlight.scale.set(scale, 0.34, 0.58);
    highlight.position.set(x, 0.218, z);
    group.add(highlight);
  }
  const underside = new THREE.Mesh(
    new THREE.SphereGeometry(0.29, 18, 12, 0, Math.PI * 2, Math.PI * 0.72, Math.PI * 0.25),
    new THREE.MeshStandardMaterial({ color: "#9b572e", roughness: 0.9 })
  );
  underside.scale.set(1.12, 0.68, 0.78);
  underside.position.y = -0.025;
  group.add(underside);
  return group;
}


export default function BakeryScene({ isBaking = false, hasFreshBread = false, deliveredOrders = 0, breadCount = 0 }: { isBaking?: boolean; hasFreshBread?: boolean; deliveredOrders?: number; breadCount?: number }) {
  const host = useRef<HTMLDivElement>(null);
  const cameraRef = useRef<THREE.PerspectiveCamera | null>(null);
  const adjustZoom = (factor: number) => {
    const camera = cameraRef.current;
    if (!camera) return;
    camera.zoom = THREE.MathUtils.clamp(camera.zoom * factor, 0.9, 2.4);
    camera.updateProjectionMatrix();
  };
  const resetView = () => {
    const camera = cameraRef.current;
    if (!camera) return;
    camera.zoom = 1;
    camera.updateProjectionMatrix();
  };
  const activity = useRef({ isBaking, hasFreshBread, deliveredOrders, breadCount });
  activity.current = { isBaking, hasFreshBread, deliveredOrders, breadCount };

  useEffect(() => {
    const container = host.current;
    if (!container) return;

    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true, powerPreference: "high-performance" });
    } catch {
      container.classList.add("bakery-3d-fallback");
      container.textContent = "Tu panadería está tomando forma…";
      return;
    }

    const width = Math.max(1, container.clientWidth);
    const height = Math.max(1, container.clientHeight);
    renderer.setSize(width, height);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.6));
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.02;
    renderer.domElement.className = "bakery-3d-canvas";
    renderer.domElement.setAttribute("aria-label", "Panadería tridimensional YESMAN BAKERY");
    container.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    scene.background = new THREE.Color("#b9e9df");
    scene.fog = new THREE.Fog("#d9eee2", 20, 36);

    const camera = new THREE.PerspectiveCamera(40, width / height, 0.1, 100);
    const cameraTarget = new THREE.Vector3(0, 1.2, 0.3);
    camera.position.set(8.8, 7.2, 11.8);
    camera.lookAt(cameraTarget);
    cameraRef.current = camera;

    const world = new THREE.Group();
    let sceneDisposed = false;
    let mintOvenRuntime: Awaited<ReturnType<typeof loadMintOven>> | null = null;
    scene.add(world);

    scene.add(new THREE.HemisphereLight("#fff2d6", "#245b57", 1.85));
    const key = new THREE.DirectionalLight("#fff0cf", 2.9);
    key.position.set(-5, 10, 7);
    key.castShadow = true;
    key.shadow.mapSize.set(1024, 1024);
    key.shadow.camera.left = -9;
    key.shadow.camera.right = 9;
    key.shadow.camera.top = 9;
    key.shadow.camera.bottom = -9;
    scene.add(key);
    const warm = new THREE.PointLight("#ff8b58", 2.35, 10);
    warm.position.set(-2.2, 2.2, 1.5);
    scene.add(warm);

    // Soft secondary illumination keeps seated guests, furniture and wall details
    // readable without flattening the warm bakery shadows.
    const cafeFill = new THREE.PointLight("#ffe2b8", 1.15, 8, 2);
    cafeFill.position.set(0.55, 3.1, 3.65);
    scene.add(cafeFill);
    const rearFill = new THREE.DirectionalLight("#d9f2e8", 0.62);
    rearFill.position.set(4.5, 5.5, -4.5);
    scene.add(rearFill);

    const floor = new THREE.Mesh(
      new THREE.PlaneGeometry(16, 13),
      new THREE.MeshStandardMaterial({ color: "#b98255", roughness: 0.9 })
    );
    floor.rotation.x = -Math.PI / 2;
    floor.position.y = -0.03;
    floor.receiveShadow = true;
    world.add(floor);

    // Individual beveled timber boards turn the flat floor into a dimensional
    // fitted wood surface. Their shallow height preserves the existing furniture
    // contact points and the open-front camera composition.
    const floorBoardPalette = ["#bd895d", "#c89465", "#b77e53", "#c18a5c"];
    for (let row = 0; row < 9; row++) {
      for (let col = 0; col < 8; col++) {
        const board = roundedBox(1.94, 0.035, 1.38, floorBoardPalette[(row * 3 + col) % floorBoardPalette.length]);
        board.position.set(-6.93 + col * 1.98, -0.004, -5.48 + row * 1.38);
        board.castShadow = false;
        board.receiveShadow = true;
        world.add(board);
      }
    }
    // The front timber threshold was removed to keep the entrance edge clear.

    // Back and side walls form a small open-front 3D bakery diorama.
    const backWall = roundedBox(12, 5.8, 0.28, "#f5ead7");
    backWall.position.set(0, 2.85, -3.65);
    backWall.castShadow = true;
    backWall.receiveShadow = true;
    world.add(backWall);
    const sideWall = roundedBox(0.28, 5.8, 7.3, "#70cfc4");
    sideWall.position.set(-6, 2.85, 0);
    sideWall.castShadow = true;
    sideWall.receiveShadow = true;
    world.add(sideWall);

    // Matching timber wainscoting wraps the visible inner side wall.
    // The panels sit below the clock and plaque, with a continuous base rail.
    const sideSkirting = roundedBox(0.075, 0.18, 7.05, "#98633f", 0.035);
    sideSkirting.position.set(-5.81, 0.12, 0);
    sideSkirting.castShadow = true;
    world.add(sideSkirting);
    const sideSkirtingCap = roundedBox(0.09, 0.045, 7.1, "#c18b57", 0.018);
    sideSkirtingCap.position.set(-5.79, 0.225, 0);
    world.add(sideSkirtingCap);
    for (const panelZ of [-2.55, -0.85, 0.85, 2.55]) {
      const sidePanelFrame = roundedBox(1.42, 0.42, 0.075, "#9a6846", 0.055);
      sidePanelFrame.rotation.y = Math.PI / 2;
      sidePanelFrame.position.set(-5.81, 0.49, panelZ);
      sidePanelFrame.castShadow = true;
      world.add(sidePanelFrame);
      const sidePanelInset = roundedBox(1.28, 0.28, 0.035, "#e6d2b3", 0.04);
      sidePanelInset.rotation.y = Math.PI / 2;
      sidePanelInset.position.set(-5.76, 0.49, panelZ);
      world.add(sidePanelInset);
      const sidePanelHighlight = roundedBox(1.14, 0.025, 0.018, "#c89b68", 0.01);
      sidePanelHighlight.rotation.y = Math.PI / 2;
      sidePanelHighlight.position.set(-5.735, 0.49, panelZ);
      world.add(sidePanelHighlight);
    }

    // Architectural timber crown and corner pilasters give the open bakery
    // a more complete, load-bearing 3D frame without closing the front view.
    const rearCrown = roundedBox(12.18, 0.22, 0.38, "#8d5b3b");
    rearCrown.position.set(0, 5.86, -3.58);
    rearCrown.castShadow = true;
    rearCrown.receiveShadow = true;
    world.add(rearCrown);
    const rearCrownCap = roundedBox(12.28, 0.075, 0.43, "#d0a16a");
    rearCrownCap.position.set(0, 6.005, -3.58);
    rearCrownCap.castShadow = true;
    world.add(rearCrownCap);
    const sideCrown = roundedBox(0.38, 0.22, 7.42, "#8d5b3b");
    sideCrown.position.set(-5.82, 5.86, 0);
    sideCrown.castShadow = true;
    world.add(sideCrown);
    const sideCrownCap = roundedBox(0.43, 0.075, 7.48, "#d0a16a");
    sideCrownCap.position.set(-5.82, 6.005, 0);
    sideCrownCap.castShadow = true;
    world.add(sideCrownCap);
    for (const x of [-5.78, 5.78]) {
      const pilaster = roundedBox(0.28, 5.48, 0.34, "#b98255");
      pilaster.position.set(x, 2.82, -3.43);
      pilaster.castShadow = true;
      pilaster.receiveShadow = true;
      world.add(pilaster);
      const pilasterFoot = roundedBox(0.42, 0.22, 0.46, "#d0a16a");
      pilasterFoot.position.set(x, 0.18, -3.4);
      pilasterFoot.castShadow = true;
      world.add(pilasterFoot);
      const pilasterHead = roundedBox(0.42, 0.2, 0.46, "#d0a16a");
      pilasterHead.position.set(x, 5.48, -3.4);
      pilasterHead.castShadow = true;
      world.add(pilasterHead);
    }

    // Low timber skirting finishes the rear wall and visually joins it to the floor.
    // It sits below the tiled backsplash and does not cover the window or work areas.
    const rearSkirting = roundedBox(11.72, 0.18, 0.075, "#98633f");
    rearSkirting.position.set(0, 0.12, -3.475);
    rearSkirting.castShadow = true;
    rearSkirting.receiveShadow = true;
    world.add(rearSkirting);
    const skirtingCap = roundedBox(11.76, 0.045, 0.09, "#c18b57");
    skirtingCap.position.set(0, 0.225, -3.47);
    skirtingCap.castShadow = true;
    world.add(skirtingCap);

    // Framed lower wall panelling gives the rear structure a finished, built-in base.
    // Panels sit below the ceramic backsplash and stay clear of the window opening.
    for (const panelX of [-4.75, -2.85, -0.95, 0.95, 2.85, 4.75]) {
      const panelFrame = roundedBox(1.48, 0.39, 0.075, "#9a6846", 0.055);
      panelFrame.position.set(panelX, 0.47, -3.465);
      panelFrame.castShadow = true;
      world.add(panelFrame);
      const panelInset = roundedBox(1.34, 0.25, 0.035, "#e6d2b3", 0.04);
      panelInset.position.set(panelX, 0.47, -3.415);
      world.add(panelInset);
      const panelHighlight = roundedBox(1.2, 0.025, 0.018, "#c89b68", 0.01);
      panelHighlight.position.set(panelX, 0.47, -3.39);
      world.add(panelHighlight);
    }

    // A continuous raised chair rail ties the rear wainscoting into one crafted wall assembly.
    const rearChairRail = roundedBox(11.78, 0.105, 0.13, "#8d5b3b", 0.035);
    rearChairRail.position.set(0, 0.79, -3.43);
    rearChairRail.castShadow = true;
    rearChairRail.receiveShadow = true;
    world.add(rearChairRail);
    const rearChairRailCap = roundedBox(11.86, 0.045, 0.15, "#e0b77f", 0.018);
    rearChairRailCap.position.set(0, 0.865, -3.42);
    rearChairRailCap.castShadow = true;
    world.add(rearChairRailCap);
    const rearChairRailShadow = roundedBox(11.72, 0.035, 0.075, "#68452f", 0.012);
    rearChairRailShadow.position.set(0, 0.705, -3.465);
    world.add(rearChairRailShadow);

    // The front column and lintel were removed to keep the bakery entrance fully open.

    // A wall-mounted bakery clock adds a useful, grounded detail to the side wall.
    // Its face points into the room and stays clear of the rear window and work areas.
    const wallClock = new THREE.Group();
    wallClock.position.set(-5.82, 4.35, 0.55);
    wallClock.rotation.y = Math.PI / 2;
    const clockRim = new THREE.Mesh(
      new THREE.TorusGeometry(0.48, 0.075, 12, 40),
      new THREE.MeshStandardMaterial({ color: "#b98245", metalness: 0.58, roughness: 0.34 })
    );
    wallClock.add(clockRim);
    const clockFace = new THREE.Mesh(
      new THREE.CircleGeometry(0.45, 40),
      new THREE.MeshStandardMaterial({ color: "#fff4dc", roughness: 0.72 })
    );
    clockFace.position.z = 0.012;
    wallClock.add(clockFace);
    const clockCenter = new THREE.Mesh(
      new THREE.SphereGeometry(0.045, 12, 10),
      new THREE.MeshStandardMaterial({ color: "#80563b", metalness: 0.35, roughness: 0.4 })
    );
    clockCenter.position.z = 0.055;
    wallClock.add(clockCenter);
    const hourHand = roundedBox(0.045, 0.24, 0.025, "#684a38");
    hourHand.position.set(0, 0.105, 0.05);
    hourHand.rotation.z = -0.45;
    wallClock.add(hourHand);
    const minuteHand = roundedBox(0.03, 0.32, 0.022, "#684a38");
    minuteHand.position.set(0.075, 0.025, 0.052);
    minuteHand.rotation.z = 0.95;
    wallClock.add(minuteHand);
    for (let mark = 0; mark < 12; mark++) {
      const angle = (mark / 12) * Math.PI * 2;
      const tick = roundedBox(0.025, mark % 3 === 0 ? 0.09 : 0.055, 0.018, "#9c7048");
      tick.position.set(Math.sin(angle) * 0.34, Math.cos(angle) * 0.34, 0.045);
      tick.rotation.z = -angle;
      wallClock.add(tick);
    }
    world.add(wallClock);

    // A compact wall plaque adds a bakery identity detail beside the clock.
    // It is mounted flush to the side wall and kept clear of the window and workstations.
    const welcomePlaque = new THREE.Group();
    welcomePlaque.position.set(-5.81, 3.05, -1.0);
    welcomePlaque.rotation.y = Math.PI / 2;
    const plaqueFrame = roundedBox(1.38, 0.82, 0.09, "#a87548");
    welcomePlaque.add(plaqueFrame);    const plaqueFace = roundedBox(1.22, 0.66, 0.035, "#315b53");    plaqueFace.position.z = 0.055;    welcomePlaque.add(plaqueFace);    const plaqueTopText = raisedText("PAN RECIÉN", 0.145, "#ffe6b5", 0.025);    plaqueTopText.position.set(0, 0.08, 0.079);    welcomePlaque.add(plaqueTopText);    const plaqueBottomText = raisedText("HECHO", 0.16, "#ffe6b5", 0.025);    plaqueBottomText.position.set(0, -0.16, 0.079);
    welcomePlaque.add(plaqueBottomText);
    world.add(welcomePlaque);

    // Individually bevelled, glazed ceramic tiles replace the flat backsplash blocks.
    // One shared rounded extrusion keeps the finish dimensional without multiplying geometry cost.
    const tileShape = new THREE.Shape();
    tileShape.moveTo(-0.31, -0.225);
    tileShape.lineTo(0.31, -0.225);
    tileShape.quadraticCurveTo(0.34, -0.225, 0.34, -0.195);
    tileShape.lineTo(0.34, 0.195);
    tileShape.quadraticCurveTo(0.34, 0.225, 0.31, 0.225);
    tileShape.lineTo(-0.31, 0.225);
    tileShape.quadraticCurveTo(-0.34, 0.225, -0.34, 0.195);
    tileShape.lineTo(-0.34, -0.195);
    tileShape.quadraticCurveTo(-0.34, -0.225, -0.31, -0.225);
    const tileGeometry = new THREE.ExtrudeGeometry(tileShape, {
      depth: 0.035,
      bevelEnabled: true,
      bevelSegments: 3,
      steps: 1,
      bevelSize: 0.012,
      bevelThickness: 0.008,
      curveSegments: 8,
    });
    tileGeometry.computeVertexNormals();
    const tileMaterials = ["#fff7e8", "#fff3df", "#fff9ef"].map((color) =>
      new THREE.MeshStandardMaterial({ color, roughness: 0.34, metalness: 0.015 })
    );
    for (let row = 0; row < 7; row++) {
      for (let col = 0; col < 15; col++) {
        const tile = new THREE.Mesh(tileGeometry, tileMaterials[(row + col) % tileMaterials.length]);
        tile.position.set(-5.05 + col * 0.72, 0.72 + row * 0.52, -3.47);
        tile.castShadow = true;
        tile.receiveShadow = true;
        world.add(tile);
      }
    }

    // Raised, extended turquoise-and-cream canopy spanning the oven-to-menu work area.
    const awning = new THREE.Group();
    awning.position.set(0.55, 5.56, -3.22);
    for (let stripe = 0; stripe < 18; stripe++) {
      const stripeColor = stripe % 2 === 0 ? "#27bfd0" : "#fff2dc";
      const localX = -4.515 + stripe * 0.43;
      const panel = roundedBox(0.43, 0.14, 0.62, stripeColor, 0.035);
      panel.position.set(localX, 0, 0.12);
      panel.rotation.x = -0.12;
      panel.castShadow = true;
      awning.add(panel);
      const scallop = new THREE.Mesh(
        new THREE.SphereGeometry(0.215, 16, 10),
        new THREE.MeshStandardMaterial({ color: stripeColor, roughness: 0.78 })
      );
      scallop.scale.set(1, 0.48, 0.58);
      scallop.position.set(localX, -0.085, 0.42);
      awning.add(scallop);
    }
    world.add(awning);

    // Three timber wall brackets visibly anchor the extended canopy to the rear wall.
    for (const bracketX of [-3.25, 0.55, 3.2]) {
      const wallPlate = roundedBox(0.2, 0.42, 0.1, "#98633f");
      wallPlate.position.set(bracketX, 5.17, -3.48);
      wallPlate.castShadow = true;
      world.add(wallPlate);
      const supportArm = roundedBox(0.14, 0.14, 0.56, "#98633f");
      supportArm.position.set(bracketX, 5.42, -3.22);
      supportArm.rotation.x = -0.34;
      supportArm.castShadow = true;
      world.add(supportArm);
    }

    // Wooden patisserie cabinet with glass, layered cakes and colorful pastries.
    const pastryCabinet = new THREE.Group();
    pastryCabinet.position.set(4.55, 0, -2.72);
    const cabinetWood = new THREE.MeshStandardMaterial({ color: "#b98255", roughness: 0.82 });
    const cabinetCream = new THREE.MeshStandardMaterial({ color: "#e8c99d", roughness: 0.78 });
    const cabinetBack = roundedBox(1.72, 2.55, 0.12, "#b98255", 0.055);
    cabinetBack.position.y = 1.52;
    cabinetBack.castShadow = true;
    cabinetBack.receiveShadow = true;
    pastryCabinet.add(cabinetBack);

    // Solid lower storage base, inset doors and brass hardware give the display
    // cabinet a complete piece of furniture rather than a floating shelf stack.
    const cabinetBase = roundedBox(1.94, 0.38, 0.94, "#b98255", 0.075);
    cabinetBase.position.set(0, 0.2, 0.04);
    cabinetBase.castShadow = true;
    cabinetBase.receiveShadow = true;
    pastryCabinet.add(cabinetBase);
    const cabinetToeKick = roundedBox(1.82, 0.1, 0.82, "#e8c99d", 0.035);
    cabinetToeKick.position.set(0, 0.07, 0.055);
    pastryCabinet.add(cabinetToeKick);
    for (const x of [-0.47, 0.47]) {
      const door = roundedBox(0.78, 0.23, 0.035, "#e8c99d", 0.025);
      door.position.set(x, 0.22, 0.53);
      pastryCabinet.add(door);
      const inset = roundedBox(0.66, 0.15, 0.018, "#c79b6b", 0.018);
      inset.position.set(x, 0.22, 0.553);
      pastryCabinet.add(inset);
      const handle = new THREE.Mesh(new THREE.SphereGeometry(0.035, 12, 10), new THREE.MeshStandardMaterial({ color: "#d6ad68", metalness: 0.72, roughness: 0.28 }));
      handle.position.set(x, 0.22, 0.59);
      pastryCabinet.add(handle);
    }
    for (const x of [-0.78, 0.78]) {
      const foot = roundedBox(0.22, 0.12, 0.72, "#98633f", 0.035);
      foot.position.set(x, 0.035, -0.02);
      pastryCabinet.add(foot);
    }
    const cabinetCrown = roundedBox(1.98, 0.13, 0.94, "#e8c99d", 0.045);
    cabinetCrown.position.set(0, 2.91, 0.05);
    cabinetCrown.castShadow = true;
    pastryCabinet.add(cabinetCrown);
    const crownGold = roundedBox(1.9, 0.035, 0.035, "#d6ad68", 0.012);
    crownGold.position.set(0, 2.91, 0.535);
    pastryCabinet.add(crownGold);

    for (let level = 0; level < 4; level++) {
      const shelf = roundedBox(1.82, 0.09, 0.78, "#e8c99d", 0.035);
      shelf.position.set(0, 0.48 + level * 0.64, 0.08);
      shelf.castShadow = true;
      pastryCabinet.add(shelf);
      const cake = new THREE.Mesh(
        new THREE.CylinderGeometry(0.34, 0.38, 0.23, 28),
        new THREE.MeshStandardMaterial({ color: ["#e6a65c", "#bd7048", "#f2c477", "#d98d55"][level], roughness: 0.68 })
      );
      cake.position.set(-0.43, 0.66 + level * 0.64, 0.02);
      pastryCabinet.add(cake);
      const icing = new THREE.Mesh(
        new THREE.CylinderGeometry(0.345, 0.37, 0.075, 28),
        new THREE.MeshStandardMaterial({ color: level % 2 ? "#fff4e5" : "#754536", roughness: 0.42 })
      );
      icing.position.set(-0.43, 0.79 + level * 0.64, 0.02);
      pastryCabinet.add(icing);
      const berry = new THREE.Mesh(new THREE.SphereGeometry(0.075, 12, 10), new THREE.MeshStandardMaterial({ color: "#df4c58", roughness: 0.45 }));
      berry.position.set(-0.39, 0.86 + level * 0.64, 0.02);
      pastryCabinet.add(berry);
      // Fine piped cream ring and a small cluster of fresh berries give each
      // display cake a crafted patisserie finish instead of a plain cylinder.
      const creamRing = new THREE.Mesh(
        new THREE.TorusGeometry(0.285, 0.025, 8, 40),
        new THREE.MeshStandardMaterial({ color: "#fff0d8", roughness: 0.38 })
      );
      creamRing.rotation.x = Math.PI / 2;
      creamRing.position.set(-0.43, 0.835 + level * 0.64, 0.02);
      pastryCabinet.add(creamRing);
      for (let fruit = 0; fruit < 5; fruit++) {
        const angle = fruit * Math.PI * 2 / 5 + level * 0.35;
        const raspberry = new THREE.Mesh(
          new THREE.SphereGeometry(0.043, 12, 10),
          new THREE.MeshStandardMaterial({ color: fruit % 2 ? "#b92e4a" : "#e85a62", roughness: 0.42 })
        );
        raspberry.position.set(-0.43 + Math.cos(angle) * 0.19, 0.87 + level * 0.64, 0.02 + Math.sin(angle) * 0.19);
        raspberry.scale.set(1, 0.82, 1);
        pastryCabinet.add(raspberry);
      }
      const mintLeaf = new THREE.Mesh(
        new THREE.SphereGeometry(0.055, 12, 10),
        new THREE.MeshStandardMaterial({ color: "#4d9a62", roughness: 0.72 })
      );
      mintLeaf.scale.set(0.55, 0.22, 1.35);
      mintLeaf.position.set(-0.43, 0.91 + level * 0.64, 0.12);
      mintLeaf.rotation.y = 0.65;
      pastryCabinet.add(mintLeaf);
      const smallCake = new THREE.Mesh(
        new THREE.CylinderGeometry(0.14, 0.17, 0.2, 18),
        new THREE.MeshStandardMaterial({ color: "#d99b5e", roughness: 0.7 })
      );
      smallCake.position.set(0.48, 0.6 + level * 0.64, 0.12);
      pastryCabinet.add(smallCake);
      const frosting = new THREE.Mesh(new THREE.SphereGeometry(0.16, 16, 12), new THREE.MeshStandardMaterial({ color: level % 2 ? "#f7d6e1" : "#fff1d8", roughness: 0.4 }));
      frosting.scale.y = 0.52;
      frosting.position.set(0.48, 0.73 + level * 0.64, 0.12);
      pastryCabinet.add(frosting);
      const frostingPeak = new THREE.Mesh(
        new THREE.SphereGeometry(0.075, 12, 10),
        new THREE.MeshStandardMaterial({ color: level % 2 ? "#f7d6e1" : "#fff1d8", roughness: 0.36 })
      );
      frostingPeak.scale.set(0.7, 1.35, 0.7);
      frostingPeak.position.set(0.48, 0.82 + level * 0.64, 0.12);
      pastryCabinet.add(frostingPeak);
      const cherry = new THREE.Mesh(
        new THREE.SphereGeometry(0.052, 12, 10),
        new THREE.MeshStandardMaterial({ color: "#c9364b", roughness: 0.34 })
      );
      cherry.position.set(0.48, 0.88 + level * 0.64, 0.12);
      pastryCabinet.add(cherry);
    }
    const cabinetGlass = new THREE.Mesh(
      new THREE.BoxGeometry(1.62, 2.42, 0.025),
      new THREE.MeshPhysicalMaterial({ color: "#e5f7f2", transparent: true, opacity: 0.16, roughness: 0.08, transmission: 0.45, thickness: 0.04 })
    );
    cabinetGlass.position.set(0, 1.55, 0.49);
    pastryCabinet.add(cabinetGlass);
    for (const x of [-0.84, 0.84]) {
      const post = roundedBox(0.09, 2.72, 0.12, "#b98255", 0.03);
      post.position.set(x, 1.48, 0.42);
      pastryCabinet.add(post);
    }
    pastryCabinet.scale.setScalar(1.06);
    world.add(pastryCabinet);


    // Cozy hanging pendant lamps with warm glass shades and brass details.
    const pendantLights: THREE.Group[] = [];
    for (const [x, z] of [[-4.8, -2.5], [-1.25, -1.95], [2.15, -1.95], [4.85, -1.4]] as number[][]) {
      const pendant = new THREE.Group();
      pendant.position.set(x, 4.9, z);
      const cord = new THREE.Mesh(new THREE.CylinderGeometry(0.018, 0.018, 0.62, 8), new THREE.MeshStandardMaterial({ color: "#77523a", metalness: 0.4, roughness: 0.55 }));
      cord.position.y = -0.31;
      pendant.add(cord);
      const cap = new THREE.Mesh(new THREE.CylinderGeometry(0.15, 0.2, 0.12, 20), new THREE.MeshStandardMaterial({ color: "#d6ad68", metalness: 0.62, roughness: 0.32 }));
      cap.position.y = -0.67;
      pendant.add(cap);
      const shade = new THREE.Mesh(new THREE.SphereGeometry(0.27, 20, 14, 0, Math.PI * 2, 0, Math.PI * 0.58), new THREE.MeshStandardMaterial({ color: "#f6dfad", roughness: 0.34, metalness: 0.08, emissive: "#ffca76", emissiveIntensity: 0.18, side: THREE.DoubleSide }));
      shade.position.y = -0.72;
      pendant.add(shade);
      const bulb = new THREE.Mesh(new THREE.SphereGeometry(0.09, 12, 10), new THREE.MeshBasicMaterial({ color: "#fff0b5" }));
      bulb.position.y = -0.77;
      pendant.add(bulb);
      const glow = new THREE.PointLight("#ffd18a", 0.5, 3.8);
      glow.position.y = -0.82;
      pendant.add(glow);
      world.add(pendant);
      pendantLights.push(pendant);
    }

    // A leafy floor plant and ceramic pot soften the corners of the bakery.
    const plant = new THREE.Group();
    plant.position.set(5.65, 0, 4.65);
    const plantPot = new THREE.Mesh(new THREE.CylinderGeometry(0.34, 0.25, 0.48, 20), new THREE.MeshStandardMaterial({ color: "#d9785e", roughness: 0.82 }));
    plantPot.position.y = 0.24;
    plant.add(plantPot);
    const soil = new THREE.Mesh(new THREE.CylinderGeometry(0.27, 0.27, 0.035, 20), new THREE.MeshStandardMaterial({ color: "#493527", roughness: 1 }));
    soil.position.y = 0.49;
    plant.add(soil);
    const plantLeaves: THREE.Mesh[] = [];
    for (let leaf = 0; leaf < 9; leaf++) {
      const angle = leaf * Math.PI * 2 / 9;
      const stem = new THREE.Mesh(new THREE.CylinderGeometry(0.018, 0.024, 0.78, 7), new THREE.MeshStandardMaterial({ color: "#477d4d", roughness: 0.9 }));
      stem.position.set(Math.cos(angle) * 0.14, 0.86, Math.sin(angle) * 0.14);
      stem.rotation.z = Math.cos(angle) * 0.42;
      stem.rotation.x = Math.sin(angle) * 0.42;
      plant.add(stem);
      const leafMesh = new THREE.Mesh(new THREE.SphereGeometry(0.19, 14, 10), new THREE.MeshStandardMaterial({ color: leaf % 2 ? "#65a96b" : "#3f8657", roughness: 0.78 }));
      leafMesh.scale.set(0.62, 1.45, 0.38);
      leafMesh.position.set(Math.cos(angle) * 0.31, 1.08 + (leaf % 3) * 0.08, Math.sin(angle) * 0.31);
      leafMesh.rotation.z = Math.cos(angle) * 0.55;
      leafMesh.rotation.x = Math.sin(angle) * 0.55;
      plant.add(leafMesh);
      plantLeaves.push(leafMesh);
    }
    plant.scale.setScalar(1.04);
    world.add(plant);

    // Physical chalkboard with individually extruded, raised 3D lettering.
    const menuFrame = roundedBox(1.92, 2.42, 0.14, "#a97649", 0.09);
    menuFrame.position.set(4.8, 4.25, -3.42);
    menuFrame.castShadow = true;
    world.add(menuFrame);
    const menuBoard = roundedBox(1.72, 2.22, 0.055, "#24483d");
    menuBoard.position.set(4.8, 4.25, -3.315);
    menuBoard.castShadow = true;
    world.add(menuBoard);
    const menuGoldRule = roundedBox(1.36, 0.025, 0.035, "#e8c477");
    menuGoldRule.position.set(4.8, 4.76, -3.27);
    world.add(menuGoldRule);
    const menuTitle = raisedText("MENÚ", 0.28, "#ffd982", 0.045);
    menuTitle.position.set(4.8, 4.92, -3.27);
    world.add(menuTitle);
    for (const [label, y] of [["Pan del día", 4.42], ["Croissant", 3.92], ["Café", 3.42]] as const) {
      const item = raisedText(label, 0.155, "#fff2d7", 0.035);
      item.position.set(4.8, y, -3.27);
      world.add(item);
    }

    // Saturated accent lighting gives the bakery a cheerful, toy-like storybook identity.
    const tealBounce = new THREE.PointLight("#4bd7c5", 0.9, 7);
    tealBounce.position.set(4.4, 2.6, -1.4);
    world.add(tealBounce);
    const berryBounce = new THREE.PointLight("#ff6f91", 0.65, 6);
    berryBounce.position.set(1.8, 2.4, 1.8);
    world.add(berryBounce);

    // Warm timber floor inlays.
    for (let z = -2.8; z <= 2.8; z += 0.8) {
      const seam = roundedBox(11.8, 0.018, 0.018, "#8c5b3c");
      seam.position.set(0, 0.005, z);
      world.add(seam);
    }

    // Large window and its sunlit panes.
    const windowFrame = roundedBox(2.65, 2.25, 0.16, "#e97850");
    windowFrame.position.set(-3.65, 3.35, -3.43);
    windowFrame.castShadow = true;
    windowFrame.receiveShadow = true;
    world.add(windowFrame);
    const windowSill = roundedBox(2.88, 0.16, 0.34, "#d4a06b");
    windowSill.position.set(-3.65, 2.19, -3.34);
    windowSill.castShadow = true;
    windowSill.receiveShadow = true;
    world.add(windowSill);
    const windowLintel = roundedBox(2.88, 0.16, 0.32, "#d4a06b");
    windowLintel.position.set(-3.65, 4.51, -3.34);
    windowLintel.castShadow = true;
    world.add(windowLintel);
    for (const x of [-4.91, -2.39]) {
      const jamb = roundedBox(0.13, 2.16, 0.28, "#f6e4c7");
      jamb.position.set(x, 3.35, -3.25);
      jamb.castShadow = true;
      world.add(jamb);
      const cap = roundedBox(0.22, 0.12, 0.34, "#e3b77c");
      cap.position.set(x, 4.48, -3.25);
      cap.castShadow = true;
      world.add(cap);
    }
    const windowGlass = new THREE.Mesh(
      new THREE.PlaneGeometry(2.42, 2.02),
      new THREE.MeshStandardMaterial({ color: "#76dce8", emissive: "#1b8795", emissiveIntensity: 0.28, roughness: 0.2 })
    );
    windowGlass.position.set(-3.65, 3.35, -3.33);
    world.add(windowGlass);
    const crossbar = roundedBox(2.48, 0.09, 0.12, "#f6e4c7");
    crossbar.position.set(-3.65, 3.35, -3.22);
    world.add(crossbar);
    const upright = roundedBox(0.09, 2.05, 0.12, "#f6e4c7");
    upright.position.set(-3.65, 3.35, -3.21);
    world.add(upright);

    // A layered timber surround gives the rear window a crafted, built-in finish.
    // All pieces sit in front of the existing frame and leave the glass unobstructed.
    const windowOuterHeader = roundedBox(2.98, 0.12, 0.2, "#98633f", 0.045);
    windowOuterHeader.position.set(-3.65, 4.66, -3.17);
    windowOuterHeader.castShadow = true;
    world.add(windowOuterHeader);
    const windowHeaderInlay = roundedBox(2.72, 0.035, 0.215, "#e5bd83", 0.014);
    windowHeaderInlay.position.set(-3.65, 4.735, -3.16);
    world.add(windowHeaderInlay);
    for (const x of [-5.08, -2.22]) {
      const windowSideTrim = roundedBox(0.105, 2.12, 0.17, "#98633f", 0.035);
      windowSideTrim.position.set(x, 3.35, -3.15);
      windowSideTrim.castShadow = true;
      world.add(windowSideTrim);
      const windowSideHighlight = roundedBox(0.028, 1.88, 0.19, "#e5bd83", 0.012);
      windowSideHighlight.position.set(x + (x < -3.65 ? 0.035 : -0.035), 3.35, -3.045);
      world.add(windowSideHighlight);
      const windowCapital = roundedBox(0.24, 0.13, 0.24, "#d0a16a", 0.045);
      windowCapital.position.set(x, 4.48, -3.13);
      windowCapital.castShadow = true;
      world.add(windowCapital);
      const windowBase = roundedBox(0.22, 0.11, 0.22, "#d0a16a", 0.04);
      windowBase.position.set(x, 2.22, -3.13);
      windowBase.castShadow = true;
      world.add(windowBase);
    }
    // Deep carved sill moulding and paired corbels make the rear window read
    // as a built-in architectural feature instead of a flat frame on the wall.
    const windowSillNosing = roundedBox(2.98, 0.055, 0.39, "#e5bd83", 0.025);
    windowSillNosing.position.set(-3.65, 2.285, -3.22);
    windowSillNosing.castShadow = true;
    windowSillNosing.receiveShadow = true;
    world.add(windowSillNosing);
    const corbelShape = new THREE.Shape();
    corbelShape.moveTo(-0.22, 0);
    corbelShape.lineTo(0.22, 0);
    corbelShape.lineTo(0.22, 0.11);
    corbelShape.quadraticCurveTo(0.21, 0.25, 0.035, 0.26);
    corbelShape.quadraticCurveTo(-0.055, 0.15, -0.22, 0.12);
    corbelShape.lineTo(-0.22, 0);
    const corbelGeometry = new THREE.ExtrudeGeometry(corbelShape, {
      depth: 0.18,
      bevelEnabled: true,
      bevelSegments: 3,
      steps: 1,
      bevelSize: 0.025,
      bevelThickness: 0.025,
      curveSegments: 10,
    });
    corbelGeometry.computeVertexNormals();
    for (const x of [-4.48, -2.82]) {
      const corbel = new THREE.Mesh(
        corbelGeometry,
        new THREE.MeshStandardMaterial({ color: "#98633f", roughness: 0.72 })
      );
      corbel.position.set(x, 1.88, -3.31);
      corbel.castShadow = true;
      corbel.receiveShadow = true;
      world.add(corbel);
      const corbelRosette = new THREE.Mesh(
        new THREE.SphereGeometry(0.055, 14, 12),
        new THREE.MeshStandardMaterial({ color: "#d9b477", metalness: 0.28, roughness: 0.5 })
      );
      corbelRosette.position.set(x, 2.055, -3.105);
      corbelRosette.scale.set(1, 0.72, 0.42);
      world.add(corbelRosette);
    }

    // A sculpted segmented arch crowns the window and gives the rear wall
    // a stronger, more finished architectural silhouette.
    const windowArchBed = new THREE.Mesh(
      new THREE.TorusGeometry(1.12, 0.065, 12, 64, Math.PI),
      new THREE.MeshStandardMaterial({ color: "#80543a", roughness: 0.68 })
    );
    windowArchBed.position.set(-3.65, 4.54, -3.12);
    windowArchBed.castShadow = true;
    windowArchBed.receiveShadow = true;
    world.add(windowArchBed);
    const windowArchInlay = new THREE.Mesh(
      new THREE.TorusGeometry(1.015, 0.024, 8, 64, Math.PI),
      new THREE.MeshStandardMaterial({ color: "#e5bd83", metalness: 0.22, roughness: 0.48 })
    );
    windowArchInlay.position.set(-3.65, 4.54, -3.035);
    world.add(windowArchInlay);
    for (let segment = 0; segment < 7; segment++) {
      const angle = Math.PI * (segment + 0.5) / 7;
      const voussoir = roundedBox(0.31, 0.17, 0.2, segment % 2 === 0 ? "#d9b17b" : "#b98255", 0.045);
      voussoir.position.set(
        -3.65 + Math.cos(angle) * 1.12,
        4.54 + Math.sin(angle) * 1.12,
        -3.035
      );
      voussoir.rotation.z = Math.PI / 2 - angle;
      voussoir.castShadow = true;
      voussoir.receiveShadow = true;
      world.add(voussoir);
    }
    const archKeystone = roundedBox(0.34, 0.28, 0.24, "#e5bd83", 0.075);
    archKeystone.position.set(-3.65, 5.64, -3.015);
    archKeystone.castShadow = true;
    archKeystone.receiveShadow = true;
    world.add(archKeystone);
    const archKeystoneInset = new THREE.Mesh(
      new THREE.SphereGeometry(0.065, 16, 12),
      new THREE.MeshStandardMaterial({ color: "#8d5b3b", roughness: 0.62 })
    );
    archKeystoneInset.position.set(-3.65, 5.65, -2.875);
    archKeystoneInset.scale.set(1, 1.18, 0.42);
    world.add(archKeystoneInset);
    for (const x of [-4.77, -2.53]) {
      const archImpost = roundedBox(0.28, 0.18, 0.24, "#d0a16a", 0.045);
      archImpost.position.set(x, 4.54, -3.04);
      archImpost.castShadow = true;
      world.add(archImpost);
    }

    const sun = new THREE.Mesh(new THREE.SphereGeometry(0.24, 20, 16), new THREE.MeshBasicMaterial({ color: "#ffe4a1" }));
    sun.position.set(-4.35, 3.95, -3.17);
    world.add(sun);

    // A compact flower box is fixed beneath the rear window, with brackets visibly supporting it.
    const windowPlanter = new THREE.Group();
    windowPlanter.position.set(-3.65, 1.88, -3.02);
    const planterBody = roundedBox(2.18, 0.3, 0.48, "#b8794b");
    planterBody.position.y = 0.12;
    windowPlanter.add(planterBody);
    const planterRim = roundedBox(2.24, 0.075, 0.53, "#e3b77c");
    planterRim.position.y = 0.29;
    windowPlanter.add(planterRim);
    const planterSoil = roundedBox(2.02, 0.035, 0.34, "#59402e");
    planterSoil.position.set(0, 0.335, 0);
    windowPlanter.add(planterSoil);
    for (const x of [-0.78, 0.78]) {
      const bracket = roundedBox(0.12, 0.34, 0.16, "#8d6043", 0.035);
      bracket.material = new THREE.MeshStandardMaterial({ color: "#8d6043", metalness: 0.18, roughness: 0.72 });
      bracket.position.set(x, -0.08, -0.17);
      windowPlanter.add(bracket);
    }
    const flowerColors = ["#e97882", "#f2c45e", "#a88bd5", "#f4eee0", "#e97882", "#f2c45e", "#a88bd5"];
    const planterLeaves: THREE.Mesh[] = [];
    for (let i = 0; i < 7; i++) {
      const x = -0.82 + i * 0.273;
      const stem = new THREE.Mesh(
        new THREE.CylinderGeometry(0.018, 0.024, 0.2, 7),
        new THREE.MeshStandardMaterial({ color: "#477d4d", roughness: 0.9 })
      );
      stem.position.set(x, 0.43, (i % 2 ? 0.04 : -0.06));
      windowPlanter.add(stem);
      const foliage = new THREE.Mesh(
        new THREE.SphereGeometry(0.105, 12, 10),
        new THREE.MeshStandardMaterial({ color: i % 2 ? "#65a96b" : "#3f8657", roughness: 0.82 })
      );
      foliage.scale.set(1.2, 0.72, 0.85);
      foliage.position.set(x - 0.055, 0.52, 0.02);
      windowPlanter.add(foliage);
      const bloom = new THREE.Mesh(
        new THREE.SphereGeometry(0.075, 12, 10),
        new THREE.MeshStandardMaterial({ color: flowerColors[i], roughness: 0.48 })
      );
      bloom.position.set(x + 0.035, 0.62, 0.055);
      windowPlanter.add(bloom);
      planterLeaves.push(foliage);
    }
    world.add(windowPlanter);

    // Brand plaque.
    const sign = roundedBox(4.8, 1.08, 0.2, "#e85d52");
    sign.position.set(1.45, 4.2, -3.38);
    world.add(sign);
    const signTopTrim = roundedBox(4.58, 0.045, 0.045, "#ffd36b");
    signTopTrim.position.set(1.45, 4.68, -3.245); world.add(signTopTrim);
    const signBottomTrim = roundedBox(4.58, 0.045, 0.045, "#ffd36b");
    signBottomTrim.position.set(1.45, 3.72, -3.245); world.add(signBottomTrim);
    const brandLetters = raisedText("YESMAN BAKERY", 0.46, "#ffd044", 0.055);
    brandLetters.position.set(1.45, 4.12, -3.245); world.add(brandLetters);
    const brandTagline = raisedText("FRESH FROM OUR OVEN", 0.105, "#fff0cf", 0.025);
    brandTagline.position.set(1.45, 3.87, -3.245); world.add(brandTagline);

    // Back shelves with baskets and bread.
    for (let y = 1.65; y <= 2.75; y += 1.1) {
      const shelf = roundedBox(3.25, 0.12, 0.72, "#9c6843");
      shelf.position.set(1.4, y, -2.95);
      world.add(shelf);
      for (let i = 0; i < 4; i++) {
        const basket = roundedBox(0.62, 0.2, 0.5, "#c28c55");
        basket.position.set(0.15 + i * 0.82, y + 0.15, -2.92);
        world.add(basket);
        const bread = loaf(i % 2 ? "#d28b43" : "#b96f36");
        bread.scale.setScalar(0.55);
        // Align each loaf base with the basket rim so it visibly rests on the display without clipping.
        bread.position.set(0.15 + i * 0.82, y + 0.377, -2.9);        world.add(bread);
      }    }
    // Oven with metal body, dark glass and glowing baking chamber.
    const ovenBase = roundedBox(2.05, 1.8, 1.55, "#77bdb2", 0.1);    ovenBase.position.set(-3.65, 0.98, -1.85);
    ovenBase.castShadow = true;    ovenBase.receiveShadow = true;
    world.add(ovenBase);    const ovenTrim = roundedBox(1.78, 1.42, 0.14, "#d7ad68");
    ovenTrim.position.set(-3.65, 1.05, -1.02);    world.add(ovenTrim);
    // Hinged oven door opens after a real bake cycle completes.
    const ovenDoorHinge = new THREE.Group();
    ovenDoorHinge.position.set(-4.39, 1.05, -0.94);
    const ovenDoor = roundedBox(1.48, 1.12, 0.08, "#183a3b", 0.085);
    ovenDoor.material = new THREE.MeshStandardMaterial({ color: "#183a3b", metalness: 0.38, roughness: 0.18, emissive: "#b84b16", emissiveIntensity: 0.12 });
    ovenDoor.position.x = 0.74;
    ovenDoorHinge.add(ovenDoor);
    world.add(ovenDoorHinge);
    const ovenWindow = new THREE.Mesh(
      new THREE.PlaneGeometry(1.12, 0.78),
      new THREE.MeshBasicMaterial({ color: "#ff9a3d", transparent: true, opacity: 0.28 })
    );
    ovenWindow.position.set(-3.65, 1.08, -0.885);
    world.add(ovenWindow);
    const handle = roundedBox(0.82, 0.105, 0.14, "#f1d69b");
    handle.position.set(-3.65, 1.72, -0.82);
    world.add(handle);

    // New mint-and-brass control fascia gives the replacement oven a distinct identity.
    const ovenDisplay = roundedBox(0.58, 0.22, 0.055, "#183b3a");
    ovenDisplay.position.set(-3.65, 1.82, -0.91);
    world.add(ovenDisplay);
    const ovenDisplayGlow = roundedBox(0.38, 0.075, 0.018, "#9ce6c9");
    ovenDisplayGlow.position.set(-3.65, 1.83, -0.875);
    world.add(ovenDisplayGlow);
    for (const knobX of [-4.28, -3.02]) {
      const knob = new THREE.Mesh(new THREE.CylinderGeometry(0.105, 0.105, 0.075, 24), new THREE.MeshStandardMaterial({ color: "#f2d69b", metalness: 0.62, roughness: 0.28 }));
      knob.rotation.x = Math.PI / 2;
      knob.position.set(knobX, 1.78, -0.91);
      world.add(knob);
      const knobCenter = new THREE.Mesh(new THREE.SphereGeometry(0.035, 12, 10), new THREE.MeshStandardMaterial({ color: "#805638", metalness: 0.3 }));
      knobCenter.position.set(knobX, 1.78, -0.855);
      world.add(knobCenter);
    }
    for (const footX of [-4.35, -2.95]) {
      const foot = roundedBox(0.34, 0.18, 0.34, "#76513a");
      foot.position.set(footX, 0.06, -1.82);
      world.add(foot);
    }
    // Raised side ventilation gives the oven a finished, mechanical 3D profile.
    // The grille is mounted on the exposed right side and stays within the oven footprint.
    const ovenSideDetails = new THREE.Group();
    const sidePanel = roundedBox(0.07, 0.78, 0.88, "#2f6662");
    sidePanel.position.set(-2.59, 1.12, -1.85);
    ovenSideDetails.add(sidePanel);
    const sidePanelTrim = roundedBox(0.035, 0.68, 0.78, "#d7ad68");
    sidePanelTrim.position.set(-2.545, 1.12, -1.85);
    ovenSideDetails.add(sidePanelTrim);
    for (let vent = 0; vent < 5; vent++) {
      const ventSlat = roundedBox(0.035, 0.045, 0.58, "#183b3a");
      ventSlat.position.set(-2.52, 1.32 - vent * 0.1, -1.85);
      ovenSideDetails.add(ventSlat);
    }
    const sideBadge = new THREE.Mesh(
      new THREE.CylinderGeometry(0.105, 0.105, 0.035, 24),
      new THREE.MeshStandardMaterial({ color: "#e8c477", metalness: 0.68, roughness: 0.3 })
    );
    sideBadge.rotation.z = Math.PI / 2;
    sideBadge.position.set(-2.515, 0.78, -1.85);
    ovenSideDetails.add(sideBadge);
    world.add(ovenSideDetails);

    const ovenFlame = new THREE.Mesh(
      new THREE.SphereGeometry(0.27, 16, 12),
      new THREE.MeshBasicMaterial({ color: "#ffad42", transparent: true, opacity: 0.85 })
    );
    ovenFlame.scale.set(1.5, 0.55, 0.45);
    ovenFlame.position.set(-3.65, 0.72, -0.82);
    world.add(ovenFlame);
    const ovenLight = new THREE.PointLight("#ff8a32", 1.4, 3.5);
    ovenLight.position.set(-3.65, 1.1, -0.35);
    world.add(ovenLight);

    // Original YESMAN rotary rack: three rotating trays visible through the oven window.
    const rotaryRack = new THREE.Group();
    rotaryRack.position.set(-3.65, 1.05, -1.12);
    world.add(rotaryRack);
    const rackMetal = new THREE.MeshStandardMaterial({ color: "#c6c9c3", metalness: 0.78, roughness: 0.3 });
    const rackDark = new THREE.MeshStandardMaterial({ color: "#555b57", metalness: 0.65, roughness: 0.42 });
    const axle = new THREE.Mesh(new THREE.CylinderGeometry(0.045, 0.045, 1.25, 16), rackMetal);
    rotaryRack.add(axle);
    const rotatingTrays: THREE.Group[] = [];
    for (let level = 0; level < 3; level++) {
      const tray = new THREE.Group();
      tray.position.y = (level - 1) * 0.38;
      const plate = new THREE.Mesh(new THREE.CylinderGeometry(0.48, 0.48, 0.045, 32), rackDark);
      plate.castShadow = true;
      tray.add(plate);
      for (let spoke = 0; spoke < 8; spoke++) {
        const angle = (spoke / 8) * Math.PI * 2;
        const rail = new THREE.Mesh(new THREE.BoxGeometry(0.88, 0.025, 0.035), rackMetal);
        rail.position.set(Math.cos(angle) * 0.02, 0.045, Math.sin(angle) * 0.02);
        rail.rotation.y = angle;
        tray.add(rail);
      }
      for (let item = 0; item < 4; item++) {
        const angle = (item / 4) * Math.PI * 2 + level * 0.35;
        const roll = loaf(item % 2 ? "#d18a43" : "#e4a85e");
        roll.scale.set(0.34, 0.31, 0.34);
        roll.position.set(Math.cos(angle) * 0.29, 0.11, Math.sin(angle) * 0.29);
        tray.add(roll);
      }
      rotaryRack.add(tray);
      rotatingTrays.push(tray);
    }

    const ovenFlames: THREE.Mesh[] = [];
    for (let i = 0; i < 4; i++) {
      const flame = new THREE.Mesh(
        new THREE.ConeGeometry(0.11 + (i % 2) * 0.035, 0.38 + (i % 3) * 0.08, 9),
        new THREE.MeshBasicMaterial({ color: i % 2 ? "#ffb52e" : "#ff6b24", transparent: true, opacity: 0.88 })
      );
      flame.position.set(-4.05 + i * 0.26, 0.52 + (i % 2) * 0.05, -1.0);
      world.add(flame);
      ovenFlames.push(flame);
    }

    // The Mint GLB is optional. The current procedural oven remains the fallback.
    const fallbackOvenParts: THREE.Object3D[] = [
      ovenBase, ovenTrim, ovenDoorHinge, ovenWindow, handle, ovenSideDetails, ovenFlame, ovenLight, rotaryRack, ...ovenFlames,
    ];
    const mintOvenUrl = import.meta.env.VITE_BAKERY_OVEN_GLB_URL;
    if (mintOvenUrl) {
      void loadMintOven(mintOvenUrl).then((runtime) => {
        if (sceneDisposed) {
          runtime.dispose();
          return;
        }
        runtime.group.position.set(-3.65, 0, -1.85);
        world.add(runtime.group);
        fallbackOvenParts.forEach((part) => { part.visible = false; });
        mintOvenRuntime = runtime;
      }).catch((error) => {
        console.warn("[YESMAN BAKERY] Mint oven GLB could not load; keeping procedural oven.", error);
      });
    }

    // Dough preparation island: mixing bowl, dough portions and a rolling pin.
    const prepIsland = new THREE.Group();
    prepIsland.position.set(-1.25, 0, -1.05);
    const prepTop = roundedBox(1.65, 0.16, 1.0, "#f4d59d");
    prepTop.position.y = 1.02; prepIsland.add(prepTop);
    const prepBody = roundedBox(1.48, 0.9, 0.86, "#4a9c91");
    prepBody.position.y = 0.5; prepIsland.add(prepBody);
    // Recessed front cabinetry gives the preparation island a finished, grounded 3D profile.
    const toeKick = roundedBox(1.22, 0.16, 0.12, "#76513a");
    toeKick.position.set(0, 0.13, 0.45); prepIsland.add(toeKick);
    const drawerFrame = roundedBox(1.08, 0.42, 0.065, "#d4a66d");
    drawerFrame.position.set(0, 0.62, 0.445); prepIsland.add(drawerFrame);
    const drawerFace = roundedBox(0.98, 0.32, 0.055, "#b77b4b");
    drawerFace.position.set(0, 0.62, 0.485); prepIsland.add(drawerFace);
    const drawerHandle = roundedBox(0.34, 0.055, 0.07, "#e8c477");
    drawerHandle.position.set(0, 0.62, 0.55); prepIsland.add(drawerHandle);
    for (const studX of [-0.43, 0.43]) {
      const drawerStud = new THREE.Mesh(
        new THREE.SphereGeometry(0.025, 10, 8),
        new THREE.MeshStandardMaterial({ color: "#f3d58f", metalness: 0.65, roughness: 0.3 })
      );
      drawerStud.position.set(studX, 0.62, 0.526); prepIsland.add(drawerStud);
    }
    const bowl = new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.24, 0.24, 24, 1, true), new THREE.MeshStandardMaterial({ color: "#d9e5e8", metalness: 0.35, roughness: 0.32, side: THREE.DoubleSide }));
    bowl.position.set(-0.28, 1.2, 0.02); prepIsland.add(bowl);
    const bowlRim = new THREE.Mesh(
      new THREE.TorusGeometry(0.285, 0.026, 10, 28),
      new THREE.MeshStandardMaterial({ color: "#eef4f2", metalness: 0.48, roughness: 0.26 })
    );
    bowlRim.rotation.x = Math.PI / 2;
    bowlRim.position.set(-0.28, 1.32, 0.02);
    prepIsland.add(bowlRim);
    const bowlFoot = new THREE.Mesh(
      new THREE.TorusGeometry(0.215, 0.025, 8, 24),
      new THREE.MeshStandardMaterial({ color: "#aebfc1", metalness: 0.58, roughness: 0.3 })
    );
    bowlFoot.rotation.x = Math.PI / 2;
    bowlFoot.position.set(-0.28, 1.09, 0.02);
    prepIsland.add(bowlFoot);
    const dough = new THREE.Mesh(new THREE.SphereGeometry(0.22, 20, 16), new THREE.MeshStandardMaterial({ color: "#f2d49a", roughness: 0.92 }));
    dough.scale.set(1.25, 0.55, 1); dough.position.set(-0.28, 1.28, 0.02); prepIsland.add(dough);
    const rollingPin = new THREE.Group();
    const pin = new THREE.Mesh(new THREE.CylinderGeometry(0.075, 0.075, 0.72, 16), new THREE.MeshStandardMaterial({ color: "#c58b56", roughness: 0.75 }));
    pin.rotation.z = Math.PI / 2; rollingPin.add(pin);
    for (const side of [-1,1]) {
      const grip = new THREE.Mesh(new THREE.CylinderGeometry(0.045,0.045,0.16,12), new THREE.MeshStandardMaterial({color:"#80523c"}));
      grip.rotation.z = Math.PI/2; grip.position.x = side * 0.42; rollingPin.add(grip);
    }
    rollingPin.position.set(0.38, 1.18, 0.08); prepIsland.add(rollingPin);
    const doughBall = new THREE.Mesh(new THREE.SphereGeometry(0.14, 16, 12), new THREE.MeshStandardMaterial({ color: "#f0cf8d" }));
    doughBall.scale.y = 0.7; doughBall.position.set(0.48, 1.2, -0.27); prepIsland.add(doughBall);

    // A compact pastry scraper rests on the free front-right corner of the worktop.
    // Its blade and wooden grip are separate solid meshes with no overlap with the rolling pin.
    const pastryScraper = new THREE.Group();
    pastryScraper.position.set(0.57, 1.115, 0.31);
    const scraperBlade = roundedBox(0.22, 0.025, 0.19, "#c8d3d2");
    scraperBlade.position.set(0, 0.012, 0);
    pastryScraper.add(scraperBlade);
    const scraperSpine = roundedBox(0.22, 0.035, 0.025, "#8d9b9a");
    scraperSpine.position.set(0, 0.036, -0.075);
    pastryScraper.add(scraperSpine);
    const scraperGrip = new THREE.Mesh(
      new THREE.CylinderGeometry(0.045, 0.05, 0.2, 14),
      new THREE.MeshStandardMaterial({ color: "#a96f43", roughness: 0.76 })
    );
    scraperGrip.rotation.x = Math.PI / 2;
    scraperGrip.position.set(0, 0.055, 0.16);
    pastryScraper.add(scraperGrip);
    const scraperRivet = new THREE.Mesh(
      new THREE.SphereGeometry(0.018, 10, 8),
      new THREE.MeshStandardMaterial({ color: "#d9b56f", metalness: 0.62, roughness: 0.3 })
    );
    scraperRivet.position.set(0, 0.057, 0.075);
    pastryScraper.add(scraperRivet);
    prepIsland.add(pastryScraper);

    world.add(prepIsland);

    // Oven-side bread rack with visible warm baked loaves.
    const coolingRack = new THREE.Group();
    coolingRack.position.set(-4.75, 0, 1.0);
    const coolingRackMetal = new THREE.MeshStandardMaterial({ color: "#647d82", metalness: 0.62, roughness: 0.34 });
    const rackTrim = new THREE.MeshStandardMaterial({ color: "#d6ad68", metalness: 0.55, roughness: 0.38 });
    // Solid tubular uprights and rails replace the old wireframe placeholder.
    for (const x of [-0.41, 0.41]) {
      for (const z of [-0.32, 0.32]) {
        const post = new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.04, 1.62, 12), coolingRackMetal);
        post.position.set(x, 0.84, z); coolingRack.add(post);
        const foot = new THREE.Mesh(new THREE.CylinderGeometry(0.055, 0.06, 0.09, 12), rackTrim);
        foot.position.set(x, 0.045, z); coolingRack.add(foot);
        const finial = new THREE.Mesh(new THREE.SphereGeometry(0.052, 10, 8), rackTrim);
        finial.position.set(x, 1.67, z); coolingRack.add(finial);
      }
    }
    for (const y of [0.18, 1.58]) {
      for (const z of [-0.32, 0.32]) {
        const rail = new THREE.Mesh(new THREE.BoxGeometry(0.82, 0.055, 0.055), coolingRackMetal);
        rail.position.set(0, y, z); coolingRack.add(rail);
      }
      for (const x of [-0.41, 0.41]) {
        const rail = new THREE.Mesh(new THREE.BoxGeometry(0.055, 0.055, 0.64), coolingRackMetal);
        rail.position.set(x, y, 0); coolingRack.add(rail);
      }
    }
    for (let level = 0; level < 3; level++) {
      const shelfY = 0.38 + level * 0.48;
      const shelf = roundedBox(0.92, 0.055, 0.76, "#b9c4bd", 0.025);
      shelf.position.y = shelfY;
      shelf.castShadow = true;
      shelf.receiveShadow = true;
      coolingRack.add(shelf);

      // Reinforced side runners sit directly beneath each tray and meet the uprights.
      for (const x of [-0.365, 0.365]) {
        const runner = roundedBox(0.075, 0.065, 0.62, "#526a70", 0.025);
        runner.position.set(x, shelfY - 0.052, 0);
        coolingRack.add(runner);
        const runnerCap = new THREE.Mesh(
          new THREE.CylinderGeometry(0.025, 0.025, 0.025, 12),
          rackTrim
        );
        runnerCap.rotation.z = Math.PI / 2;
        runnerCap.position.set(x + (x < 0 ? -0.041 : 0.041), shelfY - 0.052, 0.22);
        coolingRack.add(runnerCap);
      }

      // A low front retaining rail is attached to the tray edge, not suspended in space.
      const trayLip = roundedBox(0.82, 0.035, 0.045, "#8b9c98", 0.015);
      trayLip.position.set(0, shelfY + 0.039, 0.355);
      coolingRack.add(trayLip);
      for (const x of [-0.2, 0.2]) {
        const smallLoaf = loaf(x > 0 ? "#d68a42" : "#e6aa5d");
        smallLoaf.scale.set(0.48,0.43,0.48);
        smallLoaf.position.set(x, shelfY + 0.14, 0.02);
        coolingRack.add(smallLoaf);
      }
    }
    world.add(coolingRack);

    // Large floor-standing pastry showcase replaces the former solid service cabinet.
    // Keep the original footprint and counter height while making the lower cabinet a real display case.
    const counterShowcase = new THREE.Group();
    counterShowcase.position.set(0.75, 0, 0.95);
    const caseGlass = new THREE.MeshPhysicalMaterial({
      color: "#e4f7f2", transparent: true, opacity: 0.2, roughness: 0.08,
      metalness: 0.015, transmission: 0.48, thickness: 0.035, side: THREE.DoubleSide,
    });
    const caseWood = "#875638";
    const caseGold = "#d6ad78";
    const caseBase = roundedBox(6.0, 0.18, 1.25, "#a96f45", 0.09);
    caseBase.position.set(0, 0.11, 0); counterShowcase.add(caseBase);
    const caseToe = roundedBox(5.72, 0.09, 1.12, "#70472f", 0.04);
    caseToe.position.set(0, 0.045, 0); counterShowcase.add(caseToe);
    const caseFloor = roundedBox(5.72, 0.055, 1.02, "#f2dfc2", 0.025);
    caseFloor.position.set(0, 0.23, 0); counterShowcase.add(caseFloor);
    const caseBack = roundedBox(5.78, 0.82, 0.09, caseWood, 0.035);
    caseBack.position.set(0, 0.66, -0.55); counterShowcase.add(caseBack);
    const caseFrontGlass = new THREE.Mesh(new THREE.BoxGeometry(5.62, 0.78, 0.028), caseGlass);
    caseFrontGlass.position.set(0, 0.66, 0.565); counterShowcase.add(caseFrontGlass);
    // Sliding-door rails are fixed directly to the showcase frame, clarifying that the glass is a working cabinet door.
    const doorRailTop = roundedBox(5.58, 0.045, 0.075, caseGold, 0.018);
    doorRailTop.position.set(0, 1.055, 0.59); counterShowcase.add(doorRailTop);
    const doorRailBottom = roundedBox(5.58, 0.045, 0.075, caseGold, 0.018);
    doorRailBottom.position.set(0, 0.265, 0.59); counterShowcase.add(doorRailBottom);
    const doorSeam = roundedBox(0.025, 0.72, 0.035, "#b88958", 0.01);
    doorSeam.position.set(0, 0.66, 0.594); counterShowcase.add(doorSeam);
    // Paired brass pulls sit against the glass rather than floating in front of it.
    for (const x of [-0.075, 0.075]) {
      const pullMount = new THREE.Mesh(
        new THREE.SphereGeometry(0.038, 16, 12),
        new THREE.MeshStandardMaterial({ color: "#8b6040", metalness: 0.42, roughness: 0.38 })
      );
      pullMount.position.set(x, 0.67, 0.606); counterShowcase.add(pullMount);
      const pull = roundedBox(0.035, 0.19, 0.035, "#e4c184", 0.016);
      pull.position.set(x, 0.67, 0.63); counterShowcase.add(pull);
      const pullFoot = new THREE.Mesh(
        new THREE.SphereGeometry(0.027, 12, 10),
        new THREE.MeshStandardMaterial({ color: "#c99c61", metalness: 0.45, roughness: 0.4 })
      );
      pullFoot.position.set(x, 0.565, 0.63); counterShowcase.add(pullFoot);
      const pullHead = pullFoot.clone();
      pullHead.position.y = 0.775; counterShowcase.add(pullHead);
    }
    // A warm recessed light is mounted under the counter lip to illuminate the pastries.
    const caseLight = new THREE.Mesh(
      new THREE.BoxGeometry(5.25, 0.025, 0.035),
      new THREE.MeshBasicMaterial({ color: "#ffe2a6" })
    );
    caseLight.position.set(0, 1.025, 0.47); counterShowcase.add(caseLight);
    for (const side of [-1, 1]) {
      const sideGlass = new THREE.Mesh(new THREE.BoxGeometry(0.028, 0.78, 1.08), caseGlass);
      sideGlass.position.set(side * 2.94, 0.66, 0); counterShowcase.add(sideGlass);
      const upright = roundedBox(0.09, 0.84, 0.11, caseGold, 0.035);
      upright.position.set(side * 2.94, 0.66, 0.55); counterShowcase.add(upright);
      const backUpright = roundedBox(0.09, 0.84, 0.11, caseGold, 0.035);
      backUpright.position.set(side * 2.94, 0.66, -0.55); counterShowcase.add(backUpright);
    }
    for (const x of [-1.98, 0, 1.98]) {
      const mullion = roundedBox(0.065, 0.79, 0.07, caseGold, 0.025);
      mullion.position.set(x, 0.66, 0.57); counterShowcase.add(mullion);
    }
    const innerShelf = roundedBox(5.62, 0.065, 0.92, "#ead5b6", 0.025);
    innerShelf.position.set(0, 0.66, -0.02); counterShowcase.add(innerShelf);
    const counterTop = roundedBox(6.25, 0.16, 1.42, "#f1dfc4", 0.075);
    counterTop.position.set(0, 1.17, 0);
    counterShowcase.add(counterTop);
    const topTrim = roundedBox(6.12, 0.055, 1.34, "#d8b27e", 0.035);
    topTrim.position.set(0, 1.075, 0); counterShowcase.add(topTrim);
    // Individually placed pastries remain visible behind the front glass.
    for (let i = 0; i < 12; i++) {
      const caseBread = loaf(i % 3 === 0 ? "#e0a04d" : "#c67b39");
      caseBread.scale.set(0.47, 0.43, 0.47);
      caseBread.position.set(-2.45 + (i % 6) * 0.98, 0.34 + Math.floor(i / 6) * 0.37, i < 6 ? 0.22 : -0.28);
      counterShowcase.add(caseBread);
    }
    counterShowcase.traverse((object) => {
      if (object instanceof THREE.Mesh) { object.castShadow = true; object.receiveShadow = true; }
    });
    world.add(counterShowcase);

    // The upper glass display remains a separate, functional showcase on the counter.
    const glass = new THREE.Mesh(
      new THREE.BoxGeometry(5.5, 0.82, 0.88),
      new THREE.MeshPhysicalMaterial({ color: "#d9f1ed", transparent: true, opacity: 0.17, roughness: 0.08, metalness: 0.05, transmission: 0.45, thickness: 0.1 })
    );
    glass.position.set(0.75, 1.68, 0.88);
    world.add(glass);
    const displayShelf = roundedBox(5.35, 0.08, 0.76, "#ead5b6");
    displayShelf.position.set(0.75, 1.38, 0.91);
    world.add(displayShelf);

    const displayBreads: THREE.Group[] = [];
    for (let i = 0; i < 5; i++) {
      const item = loaf(i % 2 ? "#c67b39" : "#e0a04d");
      item.scale.set(0.74, 0.72, 0.74);
      item.position.set(-1.35 + i * 1.05, 1.59, 0.88);
      world.add(item);
      displayBreads.push(item);
    }

    // Soft steam wisps rise from fresh bread on the counter.
    const steam: THREE.Mesh[] = [];
    for (let i = 0; i < 9; i++) {
      const puff = new THREE.Mesh(
        new THREE.SphereGeometry(0.055 + (i % 3) * 0.018, 10, 8),
        new THREE.MeshBasicMaterial({ color: "#fff4df", transparent: true, opacity: 0 })
      );
      puff.position.set(-0.9 + (i % 5) * 0.48, 1.95 + (i % 3) * 0.12, 0.83 + (i % 2) * 0.1);
      puff.scale.set(0.7, 1.5, 0.7);
      world.add(puff);
      steam.push(puff);
    }

    // Original baker mascot, built from simple 3D forms and animated while the oven works.
    const baker = new THREE.Group();
    baker.position.set(3.45, 0, 1.45);
    world.add(baker);
    const uniform = new THREE.MeshStandardMaterial({ color: "#fffaf0", roughness: 0.88 });
    const apron = new THREE.MeshStandardMaterial({ color: "#694331", roughness: 0.84 });
    const skin = new THREE.MeshStandardMaterial({ color: "#d99a70", roughness: 0.82 });
    const dark = new THREE.MeshStandardMaterial({ color: "#49352b", roughness: 0.8 });
    // One continuous sculpted torso replaces the visibly stacked body spheres.
    const bakerTorsoProfile = [
      new THREE.Vector2(0.18, 0),
      new THREE.Vector2(0.25, 0.08),
      new THREE.Vector2(0.3, 0.22),
      new THREE.Vector2(0.31, 0.42),
      new THREE.Vector2(0.29, 0.62),
      new THREE.Vector2(0.33, 0.82),
      new THREE.Vector2(0.37, 1.0),
      new THREE.Vector2(0.34, 1.09),
      new THREE.Vector2(0.22, 1.16),
      new THREE.Vector2(0.14, 1.18),
    ];
    const bakerTorsoGeometry = new THREE.LatheGeometry(bakerTorsoProfile, 36);
    bakerTorsoGeometry.computeVertexNormals();
    const torso = new THREE.Mesh(bakerTorsoGeometry, uniform);
    torso.scale.set(0.9, 1, 0.82);
    torso.position.set(0, 0.48, 0);
    baker.add(torso);
    const apronFront = roundedBox(0.36, 0.48, 0.075, "#694331", 0.055);
    apronFront.position.set(0, 0.88, 0.22);
    baker.add(apronFront);
    const bakerBib = roundedBox(0.3, 0.19, 0.065, "#694331", 0.045);
    bakerBib.position.set(0, 1.19, 0.22); baker.add(bakerBib);
    for (const side of [-1, 1]) {
      const strap = roundedBox(0.055, 0.27, 0.05, "#694331", 0.018);
      strap.position.set(side * 0.13, 1.31, 0.205); strap.rotation.z = side * -0.1; baker.add(strap);
    }
    const bakerPocket = roundedBox(0.17, 0.12, 0.035, "#80543d", 0.025);
    bakerPocket.position.set(0, 0.83, 0.252); baker.add(bakerPocket);
    const bakerPocketTrim = roundedBox(0.18, 0.015, 0.012, "#d7b875", 0.005);
    bakerPocketTrim.position.set(0, 0.895, 0.269); baker.add(bakerPocketTrim);
    const bakerWaistBand = roundedBox(0.4, 0.055, 0.075, "#694331", 0.02);
    bakerWaistBand.position.set(0, 1.02, 0.225); baker.add(bakerWaistBand);
    const bakerBuckle = roundedBox(0.095, 0.065, 0.025, "#d7b875", 0.012);
    bakerBuckle.position.set(0, 1.02, 0.267); baker.add(bakerBuckle);
    // Raised piping and stitched details give the mascot's apron a tailored finish.
    const apronPiping = new THREE.MeshStandardMaterial({ color: "#d7b875", roughness: 0.58 });
    for (const side of [-1, 1]) {      const edge = roundedBox(0.022, 0.43, 0.018, "#d7b875", 0.006);
      edge.position.set(side * 0.185, 0.88, 0.251);
      baker.add(edge);      const bibEdge = roundedBox(0.018, 0.17, 0.016, "#d7b875", 0.005);
      bibEdge.position.set(side * 0.158, 1.19, 0.246);
      baker.add(bibEdge);      const stitch = roundedBox(0.012, 0.28, 0.012, "#d7b875", 0.004);
      stitch.position.set(side * 0.13, 0.88, 0.255);
      baker.add(stitch);    }
    for (const y of [0.72, 0.78, 0.84]) {
      const stitch = roundedBox(0.12, 0.012, 0.012, "#d7b875", 0.004);      stitch.position.set(0, y, 0.258);
      baker.add(stitch);
    }    const bakerNeckerchief = new THREE.Mesh(new THREE.ConeGeometry(0.105, 0.2, 4), new THREE.MeshStandardMaterial({ color: "#d7b875", roughness: 0.62 }));
    bakerNeckerchief.position.set(0, 1.31, 0.19); bakerNeckerchief.rotation.x = Math.PI; baker.add(bakerNeckerchief);
    const bakerHeadGeometry = new THREE.SphereGeometry(0.265, 32, 24);    const bakerHeadPositions = bakerHeadGeometry.attributes.position;
    for (let vertex = 0; vertex < bakerHeadPositions.count; vertex++) {
      const y = bakerHeadPositions.getY(vertex) / 0.265;      const jaw = THREE.MathUtils.clamp((y + 1) / 0.72, 0, 1);
      const cheek = 1 + 0.055 * Math.exp(-Math.pow((y + 0.12) / 0.32, 2));
      bakerHeadPositions.setX(vertex, bakerHeadPositions.getX(vertex) * (0.84 + jaw * 0.16) * cheek);
    }
    bakerHeadGeometry.computeVertexNormals();
    const head = new THREE.Mesh(bakerHeadGeometry, skin);
    head.position.y = 1.62;
    baker.add(head);
    const toqueProfile = [new THREE.Vector2(0.205, 0), new THREE.Vector2(0.22, 0.035), new THREE.Vector2(0.225, 0.13), new THREE.Vector2(0.245, 0.23), new THREE.Vector2(0.275, 0.34), new THREE.Vector2(0.29, 0.43), new THREE.Vector2(0.26, 0.51), new THREE.Vector2(0.18, 0.56), new THREE.Vector2(0.08, 0.58), new THREE.Vector2(0, 0.57)];
    const toque = new THREE.Mesh(new THREE.LatheGeometry(toqueProfile, 40), uniform);
    toque.position.set(0, 1.84, -0.012); toque.scale.set(1.08, 1, 0.92); toque.rotation.z = -0.075; baker.add(toque);
    const toqueBrim = new THREE.Mesh(new THREE.TorusGeometry(0.218, 0.035, 10, 36), new THREE.MeshStandardMaterial({ color: "#f4ead8", roughness: 0.9 }));
    toqueBrim.position.set(0, 1.875, 0); baker.add(toqueBrim);
    const eyeSocketMat = new THREE.MeshStandardMaterial({ color: "#bd795d", roughness: 0.88 });
    const eyeWhiteMat = new THREE.MeshStandardMaterial({ color: "#fffaf1", roughness: 0.32 });
    const irisMat = new THREE.MeshStandardMaterial({ color: "#5a382e", roughness: 0.42 });
    const pupilMat = new THREE.MeshStandardMaterial({ color: "#211b1a", roughness: 0.32 });
    const browMat = new THREE.MeshStandardMaterial({ color: "#684438", roughness: 0.86 });
    for (const side of [-1, 1]) {
      const socket = new THREE.Mesh(new THREE.SphereGeometry(0.067, 18, 14), eyeSocketMat); socket.scale.set(1.08, 1.12, 0.5); socket.position.set(side * 0.092, 1.66, 0.205); baker.add(socket);
      const whiteEye = new THREE.Mesh(new THREE.SphereGeometry(0.057, 20, 16), eyeWhiteMat); whiteEye.position.set(side * 0.092, 1.66, 0.23); baker.add(whiteEye);
      const iris = new THREE.Mesh(new THREE.SphereGeometry(0.034, 16, 12), irisMat); iris.position.set(side * 0.092, 1.655, 0.277); baker.add(iris);
      const pupil = new THREE.Mesh(new THREE.SphereGeometry(0.019, 12, 10), pupilMat); pupil.position.set(side * 0.092, 1.655, 0.301); baker.add(pupil);
      const glint = new THREE.Mesh(new THREE.SphereGeometry(0.01, 10, 8), new THREE.MeshBasicMaterial({ color: "#ffffff" })); glint.position.set(side * 0.092 - 0.009, 1.674, 0.315); baker.add(glint);
      const brow = new THREE.Mesh(new THREE.CapsuleGeometry(0.016, 0.08, 4, 10), browMat); brow.position.set(side * 0.092, 1.745, 0.224); brow.rotation.z = side * 0.16; baker.add(brow);
    }
    const bakerNose = new THREE.Mesh(new THREE.SphereGeometry(0.045, 12, 10), skin);
    bakerNose.scale.set(0.85, 0.72, 0.72); bakerNose.position.set(0, 1.57, 0.245); baker.add(bakerNose);
    for (const side of [-1, 1]) {
      const cheekVolume = new THREE.Mesh(new THREE.SphereGeometry(0.075, 18, 14), skin);
      cheekVolume.scale.set(1.08, 0.72, 0.48); cheekVolume.position.set(side * 0.18, 1.535, 0.215); baker.add(cheekVolume);
      const cheek = new THREE.Mesh(new THREE.SphereGeometry(0.058, 16, 12), new THREE.MeshBasicMaterial({ color: "#f28f83", transparent: true, opacity: 0.36 }));
      cheek.scale.set(1.08, 0.72, 0.35); cheek.position.set(side * 0.18, 1.535, 0.255); baker.add(cheek);
    }
    const bakerSmile = new THREE.Mesh(
      new THREE.TorusGeometry(0.075, 0.018, 8, 18, Math.PI),
      new THREE.MeshStandardMaterial({ color: "#9f3d3b", roughness: 0.48 })
    );
    bakerSmile.position.set(0, 1.48, 0.226);
    bakerSmile.rotation.z = Math.PI; baker.add(bakerSmile);
    const bakerFacialHair = new THREE.MeshStandardMaterial({ color: "#49352b", roughness: 0.9 });
    for (const side of [-1, 1]) {
      const moustacheWing = new THREE.Mesh(new THREE.SphereGeometry(0.082, 20, 16), bakerFacialHair);
      moustacheWing.scale.set(1.28, 0.48, 0.58); moustacheWing.position.set(side * 0.075, 1.535, 0.292); moustacheWing.rotation.z = side * -0.16; baker.add(moustacheWing);
    }
    const goatee = new THREE.Mesh(new THREE.SphereGeometry(0.09, 18, 14), bakerFacialHair);
    goatee.scale.set(0.72, 0.82, 0.52); goatee.position.set(0, 1.405, 0.235); baker.add(goatee);
    const bakerBrows = new THREE.MeshStandardMaterial({ color: "#684438", roughness: 0.86 });
    for (const side of [-1, 1]) {
      const brow = new THREE.Mesh(new THREE.CapsuleGeometry(0.014, 0.065, 3, 6), bakerBrows);
      brow.position.set(side * 0.09, 1.72, 0.218); brow.rotation.z = side * 0.18; baker.add(brow);
      const ear = new THREE.Mesh(new THREE.SphereGeometry(0.065, 12, 10), skin);
      ear.scale.set(0.62, 1, 0.5); ear.position.set(side * 0.235, 1.6, 0.015); baker.add(ear);
      const sleeveCuff = new THREE.Mesh(new THREE.CylinderGeometry(0.078, 0.078, 0.075, 14), apron);
      sleeveCuff.position.set(side * 0.29, 0.79, 0.015); sleeveCuff.rotation.z = side * -0.12; baker.add(sleeveCuff);
    }
    const bakerHair = new THREE.MeshStandardMaterial({ color: "#49352b", roughness: 0.9 });
    const hairBase = new THREE.Mesh(new THREE.SphereGeometry(0.22, 24, 18), bakerHair);
    hairBase.scale.set(1.05, 0.62, 0.82);
    hairBase.position.set(0, 1.79, 0.025);
    baker.add(hairBase);
    // Swept raised locks frame the forehead beneath the toque.
    for (const [x, y, sx, sy, angle] of [[-0.16, 1.78, 0.15, 0.085, -0.35], [-0.06, 1.84, 0.17, 0.105, -0.18], [0.06, 1.85, 0.17, 0.105, 0.12], [0.17, 1.8, 0.14, 0.085, 0.34]] as number[][]) {
      const lock = new THREE.Mesh(new THREE.SphereGeometry(0.1, 20, 16), bakerHair);
      lock.scale.set(sx / 0.1, sy / 0.1, 0.78);
      lock.position.set(x, y, 0.235);
      lock.rotation.z = angle;
      baker.add(lock);
    }

    const arms: THREE.Group[] = [];
    for (const side of [-1, 1]) {
      const arm = new THREE.Group();
      arm.position.set(side * 0.28, 1.12, 0);
      const shoulder = new THREE.Mesh(new THREE.SphereGeometry(0.105, 18, 14), uniform);
      shoulder.scale.set(1.08, 1.12, 1); shoulder.position.set(-side * 0.018, 0.015, 0); arm.add(shoulder);
      const upper = new THREE.Mesh(new THREE.CapsuleGeometry(0.078, 0.22, 6, 12), uniform);
      upper.position.set(0, -0.13, 0); arm.add(upper);
      const elbow = new THREE.Mesh(new THREE.SphereGeometry(0.073, 16, 12), uniform);
      elbow.position.set(side * 0.008, -0.255, 0.012); arm.add(elbow);
      const forearm = new THREE.Mesh(new THREE.CapsuleGeometry(0.067, 0.19, 6, 12), uniform);
      forearm.position.set(side * 0.012, -0.315, 0.018); forearm.rotation.z = side * 0.045; arm.add(forearm);
      const wrist = new THREE.Mesh(new THREE.CylinderGeometry(0.069, 0.073, 0.055, 16), uniform);
      wrist.position.set(side * 0.012, -0.39, 0.025); arm.add(wrist);
      const hand = new THREE.Mesh(new THREE.SphereGeometry(0.095, 18, 14), skin);
      hand.scale.set(0.95, 0.86, 1.12); hand.position.set(0, -0.425, 0.035); arm.add(hand);
      const thumb = new THREE.Mesh(new THREE.SphereGeometry(0.042, 14, 12), skin);
      thumb.position.set(side * 0.06, -0.405, 0.085); arm.add(thumb);
      for (let finger = 0; finger < 4; finger++) {
        const fingerX = -0.047 + finger * 0.031;
        const digit = new THREE.Mesh(new THREE.CapsuleGeometry(0.015, 0.052, 4, 9), skin);
        digit.position.set(fingerX, -0.49, 0.085); digit.rotation.z = (finger - 1.5) * 0.085; arm.add(digit);
      }
      baker.add(arm); arms.push(arm);
    }
    const legs: THREE.Group[] = [];
    const bakerTrouser = new THREE.MeshStandardMaterial({ color: "#514039", roughness: 0.84 });
    const bakerShoe = new THREE.MeshStandardMaterial({ color: "#49352d", roughness: 0.72 });
    for (const side of [-1, 1]) {
      const leg = new THREE.Group(); leg.position.set(side * 0.13, 0.62, 0);
      const upperTrouser = new THREE.Mesh(new THREE.CapsuleGeometry(0.09, 0.23, 6, 12), bakerTrouser);
      upperTrouser.position.set(0, -0.12, 0); leg.add(upperTrouser);
      const knee = new THREE.Mesh(new THREE.SphereGeometry(0.084, 16, 12), bakerTrouser);
      knee.position.set(0, -0.255, 0.012); leg.add(knee);
      const lowerTrouser = new THREE.Mesh(new THREE.CapsuleGeometry(0.073, 0.19, 6, 12), bakerTrouser);
      lowerTrouser.position.set(0, -0.315, 0.018); leg.add(lowerTrouser);
      const ankle = new THREE.Mesh(new THREE.CylinderGeometry(0.078, 0.078, 0.055, 16), uniform);
      ankle.position.set(0, -0.37, 0.025); leg.add(ankle);
      const shoe = new THREE.Mesh(new THREE.SphereGeometry(0.11, 18, 14), bakerShoe);
      shoe.scale.set(1.25, 0.62, 1.58); shoe.position.set(0, -0.405, 0.07); leg.add(shoe);
      const sole = new THREE.Mesh(new THREE.CylinderGeometry(0.105, 0.105, 0.035, 18), dark);
      sole.scale.set(1.18, 1, 1.5); sole.position.set(0, -0.455, 0.075); leg.add(sole);
      baker.add(leg); legs.push(leg);
    }
    const bakerShadow = new THREE.Mesh(new THREE.CircleGeometry(0.42, 24), new THREE.MeshBasicMaterial({ color: "#4a2d1d", transparent: true, opacity: 0.15 }));
    bakerShadow.rotation.x = -Math.PI / 2;
    bakerShadow.position.y = 0.015;
    baker.add(bakerShadow);

    // Replace the placeholder mascot with a complete CC0 stylized 3D chef model.
    // Keep the procedural baker as a safe fallback if the external asset is unavailable.
    const chefAssetLoader = new GLTFLoader();
    chefAssetLoader.load(
      "https://cdn.mint.gg/owned-artifacts/036f92dc8ac012d92c30bfd17df113ae08ac2978eec667818fb77af1baa93ab8",
      (gltf) => {
        if (sceneDisposed) {
          gltf.scene.traverse((object) => {
            if (object instanceof THREE.Mesh) {
              object.geometry.dispose();
              const materials = Array.isArray(object.material) ? object.material : [object.material];
              materials.forEach((material) => material.dispose());
            }
          });
          return;
        }
        const model = gltf.scene;
        // Remove the source utensil even when the GLB gives it no useful node name.
        // First hide named props, then detect a separate slim prop mesh held away from the torso.
        model.traverse((object) => {
          if (/spoon|ladle|fork|utensil|spatula|cuchara/i.test(object.name)) object.visible = false;
        });
        const bounds = new THREE.Box3().setFromObject(model);
        const size = new THREE.Vector3();
        const center = new THREE.Vector3();
        bounds.getSize(size);
        bounds.getCenter(center);
        const uniformScale = 2.28 / Math.max(size.y, 0.001);
        model.scale.setScalar(uniformScale);
        model.position.set(-center.x * uniformScale, -bounds.min.y * uniformScale, -center.z * uniformScale);
        model.updateMatrixWorld(true);
        model.traverse((object) => {
          if (object !== model && object.children.length > 0) {
            const propBounds = new THREE.Box3().setFromObject(object);
            const propSize = new THREE.Vector3();
            const propCenter = new THREE.Vector3();
            propBounds.getSize(propSize);
            propBounds.getCenter(propCenter);
            const dimensions = [propSize.x, propSize.y, propSize.z].sort((a, b) => a - b);
            const longest = dimensions[2];
            const thinnest = dimensions[0];
            const heldAwayFromBody = Math.abs(propCenter.x) > 0.22 || Math.abs(propCenter.z) > 0.28;
            const slimHeldProp = propCenter.y > 1.0 && propCenter.y < 2.05 &&
              longest > 0.12 && longest < 0.72 && thinnest < 0.055 &&
              longest / Math.max(thinnest, 0.001) > 3.2 && heldAwayFromBody;
            if (slimHeldProp) object.visible = false;
          }
          if (object instanceof THREE.Mesh) {
            object.castShadow = true;
            object.receiveShadow = true;
            object.frustumCulled = false;
          }
        });
        // Remove and release the old primitive-built mascot only after the real
        // model has loaded successfully, so a network failure never leaves an empty scene.
        for (const part of [...baker.children]) {
          baker.remove(part);
          part.traverse((object) => {
            if (!(object instanceof THREE.Mesh)) return;
            object.geometry.dispose();
            const materials = Array.isArray(object.material) ? object.material : [object.material];
            materials.forEach((material) => {
              if ("map" in material && material.map) material.map.dispose();
              material.dispose();
            });
          });
        }
        baker.add(model);

        // A bakery rolling pin sits across the chef's hands, replacing any loose utensil.
        const rollingPinProp = new THREE.Group();
        const pinWood = new THREE.MeshStandardMaterial({ color: "#c98b4e", roughness: 0.72 });
        const pinEnd = new THREE.MeshStandardMaterial({ color: "#e0ad70", roughness: 0.68 });
        const barrel = new THREE.Mesh(new THREE.CylinderGeometry(0.075, 0.075, 0.58, 24), pinWood);
        barrel.rotation.z = Math.PI / 2;
        rollingPinProp.add(barrel);
        for (const side of [-1, 1]) {
          const neck = new THREE.Mesh(new THREE.CylinderGeometry(0.043, 0.043, 0.09, 16), pinEnd);
          neck.rotation.z = Math.PI / 2;
          neck.position.x = side * 0.335;
          rollingPinProp.add(neck);
          const grip = new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.035, 0.18, 16), pinWood);
          grip.rotation.z = Math.PI / 2;
          grip.position.x = side * 0.46;
          rollingPinProp.add(grip);
          const cap = new THREE.Mesh(new THREE.SphereGeometry(0.039, 14, 10), pinEnd);
          cap.position.x = side * 0.555;
          rollingPinProp.add(cap);
        }
        rollingPinProp.position.set(0.02, 1.03, 0.42);
        rollingPinProp.rotation.z = -0.08;
        rollingPinProp.traverse((part) => {
          if (part instanceof THREE.Mesh) {
            part.castShadow = true;
            part.receiveShadow = true;
          }
        });
        baker.add(rollingPinProp);
      },
      undefined,
      (error) => {
        console.warn("No se pudo cargar el modelo 3D del panadero; se conserva el personaje de respaldo.", error);
        const rollingPinProp = new THREE.Group();
        const pinWood = new THREE.MeshStandardMaterial({ color: "#c98b4e", roughness: 0.72 });
        const barrel = new THREE.Mesh(new THREE.CylinderGeometry(0.075, 0.075, 0.58, 24), pinWood);
        barrel.rotation.z = Math.PI / 2;
        rollingPinProp.add(barrel);
        for (const side of [-1, 1]) {
          const grip = new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.035, 0.18, 16), pinWood);
          grip.rotation.z = Math.PI / 2;
          grip.position.x = side * 0.46;
          rollingPinProp.add(grip);
        }
        rollingPinProp.position.set(0.02, 0.96, 0.39);
        rollingPinProp.rotation.z = -0.08;
        baker.add(rollingPinProp);
      }
    );

    // A friendly customer waits by the counter; subtle idle motion makes the shop feel inhabited; subtle idle motion makes the shop feel inhabited.
    const customer = new THREE.Group();
    customer.position.set(-4.45, 0, 1.25);
    customer.rotation.y = -0.2;
    replaceGroupWithCharacterAsset(
      customer,
      "https://cdn.mint.gg/owned-artifacts/d22de429aaa7eb80047e714af87a6d0c5a9216f7ec32571c8f1629e92c9c6865",
      1.78,
      () => sceneDisposed
    );
    world.add(customer);
    const customerCoat = new THREE.MeshStandardMaterial({ color: "#397fce", roughness: 0.72 });
    const customerSkin = new THREE.MeshStandardMaterial({ color: "#c98761", roughness: 0.82 });
    const customerHair = new THREE.MeshStandardMaterial({ color: "#4b3028", roughness: 0.9 });
    // A continuous shaped jacket silhouette gives the customer the same
    // rounded, connected anatomy as the upgraded staff characters.
    const customerTorsoProfile = [
      new THREE.Vector2(0.18, 0),
      new THREE.Vector2(0.245, 0.08),
      new THREE.Vector2(0.295, 0.22),
      new THREE.Vector2(0.31, 0.42),
      new THREE.Vector2(0.285, 0.62),
      new THREE.Vector2(0.32, 0.82),
      new THREE.Vector2(0.365, 1.0),
      new THREE.Vector2(0.335, 1.09),
      new THREE.Vector2(0.22, 1.16),
      new THREE.Vector2(0.14, 1.18),
    ];
    const customerTorsoGeometry = new THREE.LatheGeometry(customerTorsoProfile, 36);
    customerTorsoGeometry.computeVertexNormals();
    const customerBody = new THREE.Mesh(customerTorsoGeometry, customerCoat);
    customerBody.scale.set(0.9, 1, 0.82);
    customerBody.position.set(0, 0.47, 0);
    customer.add(customerBody);
    const customerCollar = new THREE.Mesh(new THREE.ConeGeometry(0.19, 0.16, 4), new THREE.MeshStandardMaterial({ color: "#e8edf5", roughness: 0.78 }));
    customerCollar.rotation.y = Math.PI / 4; customerCollar.position.set(0, 1.22, 0.17); customer.add(customerCollar);
    const customerPocket = roundedBox(0.15, 0.17, 0.035, "#2b68ae", 0.025);
    customerPocket.position.set(0.13, 0.99, 0.225); customer.add(customerPocket);
    const customerPocketFlap = roundedBox(0.17, 0.055, 0.025, "#e8edf5", 0.018);
    customerPocketFlap.position.set(0.13, 1.07, 0.245); customer.add(customerPocketFlap);
    const jacketSeam = roundedBox(0.018, 0.54, 0.02, "#e8edf5", 0.008);
    jacketSeam.position.set(0, 0.94, 0.245); customer.add(jacketSeam);
    for (const side of [-1, 1]) {
      const lapel = roundedBox(0.13, 0.22, 0.035, "#e8edf5", 0.025);
      lapel.position.set(side * 0.09, 1.2, 0.215);
      lapel.rotation.z = side * -0.28;
      customer.add(lapel);
    }
    for (let i = 0; i < 3; i++) {
      const button = new THREE.Mesh(new THREE.SphereGeometry(0.022, 8, 8), new THREE.MeshStandardMaterial({ color: "#f2d18a", metalness: 0.25, roughness: 0.45 }));
      button.position.set(0, 1.08 - i * 0.13, 0.245); customer.add(button);
    }
    const customerHead = new THREE.Mesh(new THREE.SphereGeometry(0.235, 18, 14), customerSkin);
    customerHead.position.y = 1.58;
    customer.add(customerHead);
    const hairCap = new THREE.Mesh(new THREE.SphereGeometry(0.24, 24, 18), customerHair);
    hairCap.scale.set(1.02, 0.58, 1.02);
    hairCap.position.set(0, 1.72, -0.035);
    customer.add(hairCap);
    // Layered curls and a soft front fringe make the customer's hairstyle dimensional.
    for (const [x, y, z, scale] of [
      [-0.17, 1.76, 0.115, 0.9], [-0.06, 1.81, 0.13, 0.78],
      [0.07, 1.82, 0.13, 0.82], [0.18, 1.76, 0.105, 0.9],
    ] as number[][]) {
      const curl = new THREE.Mesh(new THREE.SphereGeometry(0.095, 14, 12), customerHair);
      curl.scale.set(scale, 0.72, 0.78);
      curl.position.set(x, y, z);
      customer.add(curl);
    }
    for (const side of [-1, 1]) {
      const sideLock = new THREE.Mesh(new THREE.SphereGeometry(0.09, 12, 10), customerHair);
      sideLock.scale.set(0.72, 1.45, 0.7);
      sideLock.position.set(side * 0.19, 1.59, 0.02); customer.add(sideLock);
      const ear = new THREE.Mesh(new THREE.SphereGeometry(0.06, 10, 8), customerSkin);
      ear.scale.set(0.62, 1, 0.55); ear.position.set(side * 0.225, 1.57, 0.015); customer.add(ear);
    }
    const customerScarf = new THREE.Mesh(new THREE.TorusGeometry(0.15, 0.045, 8, 20), new THREE.MeshStandardMaterial({ color: "#e9c16d", roughness: 0.7 }));
    customerScarf.position.set(0, 1.28, 0.015); customerScarf.rotation.x = Math.PI / 2; customer.add(customerScarf);
    const customerEyeWhite = new THREE.MeshStandardMaterial({ color: "#fffaf0", roughness: 0.45 });
    const customerPupil = new THREE.MeshStandardMaterial({ color: "#342d35", roughness: 0.45 });
    for (const side of [-1, 1]) {
      const eye = new THREE.Mesh(new THREE.SphereGeometry(0.052, 12, 10), customerEyeWhite);
      eye.position.set(side * 0.085, 1.6, 0.205); customer.add(eye);
      const pupil = new THREE.Mesh(new THREE.SphereGeometry(0.026, 10, 8), customerPupil);
      pupil.position.set(side * 0.085, 1.595, 0.25); customer.add(pupil);
      const brow = roundedBox(0.075, 0.014, 0.018, customerHair.color, 0.006);
      brow.position.set(side * 0.085, 1.68, 0.205); customer.add(brow);
    }
    const customerNose = new THREE.Mesh(new THREE.SphereGeometry(0.04, 10, 8), customerSkin);
    customerNose.position.set(0, 1.54, 0.235); customer.add(customerNose);
    const customerSmile = new THREE.Mesh(new THREE.TorusGeometry(0.055, 0.01, 6, 14, Math.PI), new THREE.MeshStandardMaterial({ color: "#8b514b" }));
    customerSmile.position.set(0, 1.49, 0.218); customerSmile.rotation.z = Math.PI; customer.add(customerSmile);
    const customerArms: THREE.Group[] = [];
    for (const side of [-1, 1]) {
      const arm = new THREE.Group();
      arm.position.set(side * 0.27, 1.12, 0);
      const sleeve = new THREE.Mesh(new THREE.CapsuleGeometry(0.075, 0.32, 6, 10), customerCoat);
      sleeve.position.y = -0.16;
      arm.add(sleeve);
      const elbow = new THREE.Mesh(new THREE.SphereGeometry(0.075, 14, 12), customerCoat);
      elbow.position.set(0, -0.29, 0);
      arm.add(elbow);
      const cuff = new THREE.Mesh(new THREE.CylinderGeometry(0.078, 0.078, 0.06, 16), new THREE.MeshStandardMaterial({ color: "#e8edf5", roughness: 0.7 }));
      cuff.position.y = -0.335;
      arm.add(cuff);
      const hand = new THREE.Mesh(new THREE.SphereGeometry(0.082, 16, 12), customerSkin);
      hand.scale.set(0.95, 0.84, 1.1);
      hand.position.set(0, -0.38, 0.025);
      arm.add(hand);
      const thumb = new THREE.Mesh(new THREE.SphereGeometry(0.035, 12, 10), customerSkin);
      thumb.position.set(0.052, -0.37, 0.07);
      arm.add(thumb);
      for (let finger = 0; finger < 3; finger++) {
        const digit = new THREE.Mesh(new THREE.CapsuleGeometry(0.014, 0.045, 3, 7), customerSkin);
        digit.position.set(-0.03 + finger * 0.03, -0.435, 0.075);
        digit.rotation.z = (finger - 1) * 0.1;
        arm.add(digit);
      }
      customer.add(arm);
      customerArms.push(arm);
    }
    const customerLegs: THREE.Group[] = [];
    for (const side of [-1, 1]) {
      const leg = new THREE.Group();
      leg.position.set(side * 0.12, 0.62, 0);
      const lower = new THREE.Mesh(new THREE.CapsuleGeometry(0.075, 0.32, 4, 8), dark);
      lower.position.y = -0.16;
      leg.add(lower);
      const shoeMat = new THREE.MeshStandardMaterial({ color: "#46342f", roughness: 0.82 });
      const shoe = new THREE.Mesh(new THREE.SphereGeometry(0.115, 18, 14), shoeMat);
      shoe.scale.set(1.22, 0.66, 1.55); shoe.position.set(0, -0.36, 0.07); leg.add(shoe);
      const sole = new THREE.Mesh(new THREE.CylinderGeometry(0.105, 0.105, 0.035, 18), new THREE.MeshStandardMaterial({ color: "#2f2929", roughness: 0.9 }));
      sole.scale.set(1.18, 1, 1.48); sole.position.set(0, -0.425, 0.075); leg.add(sole);
      const toe = new THREE.Mesh(new THREE.SphereGeometry(0.065, 12, 10), new THREE.MeshStandardMaterial({ color: "#6b5145", roughness: 0.68 }));
      toe.scale.set(1.2, 0.48, 0.72); toe.position.set(0, -0.34, 0.15); leg.add(toe);
      customer.add(leg);
      customerLegs.push(leg);
    }


    // Illustrated character builder: expressive eyes, cheeks, uniforms and articulated limbs.
    const makeStaff = (coatColor: string, apronColor: string, hairColor: string, hatColor?: string, styleVariant?: number, isGuest = false) => {
      const group = new THREE.Group();
      const coat = new THREE.MeshStandardMaterial({ color: coatColor, roughness: 0.78 });
      const apronMat = new THREE.MeshStandardMaterial({ color: apronColor, roughness: 0.76 });
      // Stable character variants keep the same role readable while avoiding cloned faces.
      const styleSeed = styleVariant === undefined ? Number.parseInt(coatColor.replace("#", "").slice(0, 2), 16) % 3 : Math.max(0, Math.min(2, Math.floor(styleVariant)));
      const skinTones = ["#e7ad83", "#c98562", "#f0c39a"];
      const skinMat = new THREE.MeshStandardMaterial({ color: skinTones[styleSeed], roughness: 0.82 });
      const hairMat = new THREE.MeshStandardMaterial({ color: hairColor, roughness: 0.9 });
      const white = new THREE.MeshStandardMaterial({ color: "#fff9ed", roughness: 0.65 });
      const pupil = new THREE.MeshStandardMaterial({ color: "#342d35", roughness: 0.4 });
      // A continuous sculpted torso replaces the stacked sphere silhouette.
      // The lathed profile creates a broad shoulder line, shaped waist and rounded hips.
      const torsoProfile = [
        new THREE.Vector2(0.19, 0.0),
        new THREE.Vector2(0.235, 0.035),
        new THREE.Vector2(0.275, 0.105),
        new THREE.Vector2(0.30, 0.22),
        new THREE.Vector2(0.305, 0.36),
        new THREE.Vector2(0.285, 0.49),
        new THREE.Vector2(0.30, 0.63),
        new THREE.Vector2(0.345, 0.79),
        new THREE.Vector2(0.385, 0.94),
        new THREE.Vector2(0.405, 1.015),
        new THREE.Vector2(0.385, 1.075),
        new THREE.Vector2(0.325, 1.125),
        new THREE.Vector2(0.235, 1.155),
        new THREE.Vector2(0.16, 1.16),
        new THREE.Vector2(0.12, 1.155),
      ];
      const torsoGeometry = new THREE.LatheGeometry(torsoProfile, 40);
      torsoGeometry.computeVertexNormals();
      const body = new THREE.Mesh(torsoGeometry, coat);
      body.scale.set([0.96, 1, 0.92][styleSeed], 1, 0.9);
      body.position.set(0, 0.47, 0);
      group.add(body);
      // Soft shirt-front panel gives uniforms a tailored fabric layer under the apron.
      if (!isGuest) {
        const shirtFront = roundedBox(0.255, 0.62, 0.028, "#fffaf0", 0.035);
        shirtFront.position.set(0, 1.0, 0.225);
        group.add(shirtFront);
        const shirtPlacket = roundedBox(0.045, 0.42, 0.022, "#eee4d5", 0.012);
        shirtPlacket.position.set(0, 1.02, 0.247);
        group.add(shirtPlacket);
        for (const y of [0.88, 1.02, 1.16]) {
          const shirtButton = new THREE.Mesh(new THREE.SphereGeometry(0.014, 10, 8), new THREE.MeshStandardMaterial({ color: "#d7c6aa", roughness: 0.7 }));
          shirtButton.position.set(0, y, 0.263);
          group.add(shirtButton);
        }
      }
      // Rounded shoulder caps blend the sculpted torso into the articulated arms.
      for (const side of [-1, 1]) {
        const shoulder = new THREE.Mesh(new THREE.SphereGeometry(0.225, 24, 18), coat);
        shoulder.scale.set(1.08, 0.84, 0.96);
        shoulder.position.set(side * 0.285, 1.195, 0.008);
        group.add(shoulder);
      }
      if (!isGuest) {
      const apronShape = tailoredPanel(0.43, 0.54, 0.075, apronColor);
      apronShape.position.set(0, 0.9, 0.245); group.add(apronShape);
      // Raised apron bib, shoulder straps, waist band and a practical front pocket.
      const apronBib = tailoredPanel(0.34, 0.2, 0.045, apronColor);
      apronBib.position.set(0, 1.22, 0.245); group.add(apronBib);
      for (const side of [-1, 1]) {
        const strap = roundedBox(0.065, 0.28, 0.055, apronColor, 0.025);
        strap.position.set(side * 0.145, 1.34, 0.235); strap.rotation.z = side * -0.12; group.add(strap);
      }
      const waistBand = roundedBox(0.47, 0.055, 0.09, apronColor, 0.022);
      waistBand.position.set(0, 1.02, 0.235); group.add(waistBand);
      const collarLeft = roundedBox(0.14, 0.11, 0.055, "#fff9ed", 0.025);
      collarLeft.position.set(-0.105, 1.32, 0.235); collarLeft.rotation.z = -0.28; if (!isGuest) group.add(collarLeft);
      const collarRight = roundedBox(0.14, 0.11, 0.055, "#fff9ed", 0.025);
      collarRight.position.set(0.105, 1.32, 0.235); collarRight.rotation.z = 0.28; if (!isGuest) group.add(collarRight);
      } else {
        // Civilian outfits use a layered shirt, contrasting tailored lapels and raised pockets.
        const guestAccents = ["#f2d5ad", "#c9e2d8", "#e9c5c0"];
        const guestTrim = new THREE.MeshStandardMaterial({ color: guestAccents[styleSeed], roughness: 0.78 });
        const jacketPlacket = roundedBox(0.062, 0.48, 0.04, "#fff4e4", 0.02);
        jacketPlacket.position.set(0, 0.96, 0.286); group.add(jacketPlacket);
        const shirtCollarLeft = roundedBox(0.15, 0.16, 0.045, "#fff7e9", 0.025);
        shirtCollarLeft.position.set(-0.09, 1.34, 0.238); shirtCollarLeft.rotation.z = -0.3; group.add(shirtCollarLeft);
        const shirtCollarRight = roundedBox(0.15, 0.16, 0.045, "#fff7e9", 0.025);
        shirtCollarRight.position.set(0.09, 1.34, 0.238); shirtCollarRight.rotation.z = 0.3; group.add(shirtCollarRight);
        const lapelLeft = tailoredPanel(0.14, 0.35, 0.05, guestAccents[styleSeed]);
        lapelLeft.position.set(-0.135, 1.18, 0.258); lapelLeft.rotation.z = -0.28; group.add(lapelLeft);
        const lapelRight = tailoredPanel(0.14, 0.35, 0.05, guestAccents[styleSeed]);
        lapelRight.position.set(0.135, 1.18, 0.258); lapelRight.rotation.z = 0.28; group.add(lapelRight);
        for (const side of [-1, 1]) {
          const pocket = roundedBox(0.16, 0.115, 0.035, guestTrim.color, 0.02);
          pocket.position.set(side * 0.17, 0.79, 0.278); group.add(pocket);
          const pocketLip = roundedBox(0.17, 0.025, 0.022, "#fff1dd", 0.01);
          pocketLip.position.set(side * 0.17, 0.85, 0.3); group.add(pocketLip);
          const pocketButton = new THREE.Mesh(new THREE.SphereGeometry(0.014, 10, 8), new THREE.MeshStandardMaterial({ color: "#d9b16e", metalness: 0.25, roughness: 0.5 }));
          pocketButton.position.set(side * 0.17, 0.805, 0.301); group.add(pocketButton);
        }
        for (const y of [0.78, 0.94, 1.1]) {
          const button = new THREE.Mesh(new THREE.SphereGeometry(0.024, 12, 10), new THREE.MeshStandardMaterial({ color: "#d9b16e", metalness: 0.25, roughness: 0.5 }));
          button.position.set(0.055, y, 0.31); group.add(button);
        }
        const jacketHem = roundedBox(0.55, 0.065, 0.04, guestTrim.color, 0.02);
        jacketHem.position.set(0, 0.69, 0.225); group.add(jacketHem);
        if (styleSeed === 2) {
          const scarf = new THREE.Mesh(new THREE.TorusGeometry(0.15, 0.035, 8, 24), guestTrim);
          scarf.position.set(0, 1.32, 0.06); scarf.rotation.x = Math.PI / 2; group.add(scarf);
          const scarfTail = roundedBox(0.085, 0.2, 0.035, guestAccents[styleSeed], 0.018);
          scarfTail.position.set(0.09, 1.17, 0.255); scarfTail.rotation.z = -0.18; group.add(scarfTail);
        }
      }
      // Shared neck and chin geometry keeps staff and civilian guests anatomically connected.
      const neck = new THREE.Mesh(new THREE.CylinderGeometry(0.105, 0.12, 0.2, 20), skinMat);
      neck.position.set(0, 1.43, 0.015);
      group.add(neck);
      const chin = new THREE.Mesh(new THREE.SphereGeometry(0.115, 18, 14), skinMat);
      chin.scale.set(1.08, 0.58, 0.72);
      chin.position.set(0, 1.475, 0.205);
      group.add(chin);
      // Sculpt the head silhouette with fuller cheeks and a gently tapered jaw.
      // The shared geometry keeps the same facial attachment points for every character.
      const headGeometry = new THREE.SphereGeometry(0.31, 32, 24);
      const headPositions = headGeometry.attributes.position;
      for (let vertex = 0; vertex < headPositions.count; vertex++) {
        const y = headPositions.getY(vertex) / 0.31;
        const jaw = THREE.MathUtils.clamp((y + 1) / 0.68, 0, 1);
        const cheek = 1 + 0.045 * Math.exp(-Math.pow((y + 0.08) / 0.34, 2));
        headPositions.setX(vertex, headPositions.getX(vertex) * (0.84 + jaw * 0.16) * cheek);
        headPositions.setZ(vertex, headPositions.getZ(vertex) * (0.96 + (cheek - 1) * 0.65));
      }
      headGeometry.computeVertexNormals();
      const head = new THREE.Mesh(headGeometry, skinMat);
      head.scale.set([1, 0.96, 1.05][styleSeed], [1.02, 1.1, 0.98][styleSeed], 1);
      head.position.y = 1.68; group.add(head);      for (const side of [-1, 1]) {
        const ear = new THREE.Mesh(new THREE.SphereGeometry(0.078, 18, 14), skinMat);
        ear.scale.set(0.76, 1.04, 0.62);
        ear.position.set(side * 0.285, 1.66, 0.005);        group.add(ear);
        const innerEar = new THREE.Mesh(new THREE.SphereGeometry(0.041, 14, 10), new THREE.MeshStandardMaterial({ color: "#b96f61", roughness: 0.88 }));
        innerEar.scale.set(0.55, 0.78, 0.34);
        innerEar.position.set(side * 0.292, 1.66, 0.044);
        group.add(innerEar);
      }      const hair = new THREE.Mesh(new THREE.SphereGeometry(0.3, 24, 18), hairMat);
      hair.scale.set([1.04, 1.12, 0.98][styleSeed], [0.58, 0.68, 0.52][styleSeed], [0.96, 0.9, 1.02][styleSeed]);
      hair.position.set([0, -0.035, 0.025][styleSeed], [1.83, 1.85, 1.82][styleSeed], -0.055);
      group.add(hair);
      // A different front hair silhouette for each uniform palette: swept fringe, curls or side part.
      if (styleSeed === 0) {
        const fringe = new THREE.Mesh(new THREE.SphereGeometry(0.13, 16, 12), hairMat);
        fringe.scale.set(1.45, 0.62, 0.72);        fringe.position.set(-0.11, 1.79, 0.19);
        fringe.rotation.z = -0.24;
        group.add(fringe);
      } else if (styleSeed === 1) {        for (const [x, y] of [[-0.15, 1.82], [0, 1.86], [0.15, 1.82]] as const) {
          const curl = new THREE.Mesh(new THREE.SphereGeometry(0.105, 14, 12), hairMat);
          curl.position.set(x, y, 0.18);
          group.add(curl);
        }
      } else {
        const sidePart = new THREE.Mesh(new THREE.SphereGeometry(0.16, 16, 12), hairMat);
        sidePart.scale.set(1.1, 0.62, 0.72);
        sidePart.position.set(0.12, 1.86, 0.12);
        sidePart.rotation.z = 0.2;
        group.add(sidePart);
      }
      // Fine raised hair grooves add a sculpted, strand-like finish to every character.
      // The curves sit on the upper fringe so they enrich the silhouette without covering eyes.
      const hairStrandMaterial = new THREE.MeshStandardMaterial({ color: hairColor, roughness: 0.88 });
      for (let strand = -1; strand <= 1; strand++) {
        const strandCurve = new THREE.CatmullRomCurve3([
          new THREE.Vector3(strand * 0.13 - 0.11, 1.91 + (styleSeed === 1 ? 0.025 : 0), 0.135),
          new THREE.Vector3(strand * 0.12 - 0.035, 1.965 + (styleSeed === 2 ? 0.018 : 0), 0.17),
          new THREE.Vector3(strand * 0.105 + 0.045, 1.955, 0.19),
          new THREE.Vector3(strand * 0.09 + 0.105, 1.91, 0.17),
        ]);
        const strandMesh = new THREE.Mesh(new THREE.TubeGeometry(strandCurve, 12, 0.012, 7, false), hairStrandMaterial);
        strandMesh.castShadow = true;
        group.add(strandMesh);
      }
      // Soft swept hair lobes give each head a more sculpted, toy-like outline.
      for (const side of [-1, 1]) {
        const hairLobe = new THREE.Mesh(new THREE.SphereGeometry(0.13, 16, 12), hairMat);
        hairLobe.scale.set(1.08, 0.78, 0.82);
        hairLobe.position.set(side * 0.17, 1.82, 0.075);
        group.add(hairLobe);
      }
      for (const side of [-1, 1]) {
        const sideburn = new THREE.Mesh(new THREE.SphereGeometry(0.075, 10, 8), hairMat);
        sideburn.scale.set(0.7, 1.45, 0.7); sideburn.position.set(side * 0.245, 1.64, 0.035); group.add(sideburn);
      }
      const neckerchief = new THREE.Mesh(new THREE.ConeGeometry(0.105, 0.17, 4), new THREE.MeshStandardMaterial({ color: "#e7c77f", roughness: 0.68 }));
      neckerchief.position.set(0, 1.29, 0.22); neckerchief.rotation.x = Math.PI; if (!isGuest) group.add(neckerchief);
      const nose = new THREE.Mesh(new THREE.SphereGeometry(0.052, 14, 10), skinMat);      nose.scale.set(0.82, 0.72, 0.72); nose.position.set(0, 1.61, 0.285); group.add(nose);
      const smile = new THREE.Mesh(new THREE.TorusGeometry(0.075, 0.012, 6, 18, Math.PI), new THREE.MeshStandardMaterial({ color: "#8b514b", roughness: 0.85 }));
      smile.position.set(0, 1.535, 0.268); smile.rotation.z = Math.PI; group.add(smile);
      // Guest eyewear was removed because it could read as detached at the scene camera angle.

      for (const side of [-1, 1]) {
        const brow = roundedBox(0.095, 0.018, 0.025, hairMat.color, 0.008);
        brow.position.set(side * 0.105, 1.79, 0.245); brow.rotation.z = side * 0.12; group.add(brow);        const eyeWhite = new THREE.Mesh(new THREE.SphereGeometry(0.075, 14, 12), white);
        eyeWhite.position.set(side * 0.105, 1.69, 0.245); group.add(eyeWhite);
        const eyePupil = new THREE.Mesh(new THREE.SphereGeometry(0.038, 14, 12), pupil);
        eyePupil.position.set(side * 0.105, 1.685, 0.307); group.add(eyePupil);
        const eyeGlint = new THREE.Mesh(new THREE.SphereGeometry(0.014, 10, 8), new THREE.MeshBasicMaterial({ color: "#ffffff" }));
        eyeGlint.position.set(side * 0.105 - 0.012, 1.704, 0.337); group.add(eyeGlint);
        const lowerLid = new THREE.Mesh(new THREE.TorusGeometry(0.066, 0.009, 5, 16, Math.PI), new THREE.MeshStandardMaterial({ color: skinTones[styleSeed], roughness: 0.86 }));
        lowerLid.position.set(side * 0.105, 1.676, 0.252);
        lowerLid.rotation.z = Math.PI;
        group.add(lowerLid);
        const cheekVolume = new THREE.Mesh(new THREE.SphereGeometry(0.078, 18, 14), skinMat);
        cheekVolume.scale.set(1.08, 0.72, 0.48);
        cheekVolume.position.set(side * 0.19, 1.555, 0.224);
        group.add(cheekVolume);
        const cheek = new THREE.Mesh(new THREE.SphereGeometry(0.058, 16, 12), new THREE.MeshBasicMaterial({ color: "#f18b83", transparent: true, opacity: 0.42 }));
        cheek.scale.set(1.08, 0.72, 0.35);
        cheek.position.set(side * 0.19, 1.555, 0.265); group.add(cheek);
      }
      if (hatColor) {
        // Tall soft toque with a rolled cloth brim, matching the bakery's lead baker.
        const toqueMaterial = new THREE.MeshStandardMaterial({ color: hatColor, roughness: 0.9 });
        const toqueProfile = [
          new THREE.Vector2(0.205, 0), new THREE.Vector2(0.22, 0.04),
          new THREE.Vector2(0.225, 0.14), new THREE.Vector2(0.25, 0.26),
          new THREE.Vector2(0.275, 0.38), new THREE.Vector2(0.27, 0.49),
          new THREE.Vector2(0.22, 0.56), new THREE.Vector2(0.13, 0.59),
          new THREE.Vector2(0.045, 0.59), new THREE.Vector2(0, 0.57),
        ];
        const toque = new THREE.Mesh(new THREE.LatheGeometry(toqueProfile, 36), toqueMaterial);
        toque.position.set(0, 1.91, -0.012);
        toque.scale.set(1.04, 0.9, 0.92);
        group.add(toque);
        const brim = new THREE.Mesh(new THREE.TorusGeometry(0.22, 0.032, 10, 36), new THREE.MeshStandardMaterial({ color: "#f4ead8", roughness: 0.9 }));
        brim.position.set(0, 1.93, 0);
        group.add(brim);
        for (const side of [-1, 1]) {
          const fold = new THREE.Mesh(new THREE.SphereGeometry(0.12, 16, 12), toqueMaterial);
          fold.scale.set(0.9, 1.25, 0.72);
          fold.position.set(side * 0.12, 2.18, 0.015);
          group.add(fold);
        }
      }
      const arms: THREE.Group[] = [];
      for (const side of [-1, 1]) {
        const arm = new THREE.Group(); arm.position.set(side * 0.325, 1.18, 0);
        // Separate upper arm and forearm volumes create a clearer elbow joint.
        const upperSleeve = new THREE.Mesh(new THREE.CapsuleGeometry(0.086, 0.22, 7, 14), coat);
        upperSleeve.position.set(0, -0.115, 0); arm.add(upperSleeve);
        const forearmSleeve = new THREE.Mesh(new THREE.CapsuleGeometry(0.073, 0.2, 7, 14), coat);
        forearmSleeve.position.set(side * 0.012, -0.285, 0.018);
        forearmSleeve.rotation.z = side * 0.055;
        arm.add(forearmSleeve);
        const elbow = new THREE.Mesh(new THREE.SphereGeometry(0.081, 18, 14), coat);
        elbow.position.set(0, -0.255, 0.005); arm.add(elbow);
        const cuff = new THREE.Mesh(new THREE.CylinderGeometry(0.088, 0.088, 0.065, 16), isGuest ? coat : apronMat);
        cuff.position.y = -0.34; arm.add(cuff);
        const cuffBand = new THREE.Mesh(new THREE.TorusGeometry(0.087, 0.012, 8, 18), new THREE.MeshStandardMaterial({ color: "#f1d49a", roughness: 0.62 }));
        cuffBand.rotation.x = Math.PI / 2; cuffBand.position.y = -0.34; arm.add(cuffBand);
        const hand = new THREE.Mesh(new THREE.SphereGeometry(0.095, 16, 14), skinMat);
        hand.scale.set(0.94, 0.86, 1.12);
        hand.position.set(0, -0.4, 0.025); arm.add(hand);
        const thumb = new THREE.Mesh(new THREE.SphereGeometry(0.045, 14, 12), skinMat);
        thumb.scale.set(0.9, 1.18, 0.9);
        thumb.position.set(side * 0.065, -0.39, 0.07); arm.add(thumb);
        // Three rounded fingers and tiny nail highlights give the palm a clearer hand silhouette.
        for (let finger = 0; finger < 3; finger++) {
          const fingerX = -0.035 + finger * 0.035;
          const digit = new THREE.Mesh(new THREE.CapsuleGeometry(0.018, 0.055, 4, 9), skinMat);
          digit.position.set(fingerX, -0.465, 0.078);
          digit.rotation.z = (finger - 1) * 0.12;
          arm.add(digit);
          const nail = new THREE.Mesh(new THREE.SphereGeometry(0.012, 10, 8), new THREE.MeshStandardMaterial({ color: "#f7d9c4", roughness: 0.68 }));
          nail.scale.set(0.9, 0.58, 0.34);
          nail.position.set(fingerX, -0.448, 0.096);
          arm.add(nail);
        }
        group.add(arm); arms.push(arm);
      }
      const legs: THREE.Group[] = [];
      const knees: THREE.Group[] = [];
      for (const side of [-1, 1]) {
        const leg = new THREE.Group(); leg.position.set(side * 0.15, 0.62, 0);
        const pantsMat = new THREE.MeshStandardMaterial({ color: isGuest ? (styleSeed === 0 ? "#46546a" : styleSeed === 1 ? "#57465c" : "#52634f") : apronColor, roughness: 0.82 });
        // The thigh and shin now pivot independently at a real knee joint.
        const upperTrouser = new THREE.Mesh(new THREE.CapsuleGeometry(0.096, 0.25, 7, 12), pantsMat);
        upperTrouser.position.set(0, -0.125, 0); leg.add(upperTrouser);
        const knee = new THREE.Mesh(new THREE.SphereGeometry(0.09, 18, 14), pantsMat);
        knee.scale.set(1, 0.9, 0.95);
        knee.position.set(0, -0.265, 0.018); leg.add(knee);
        const lowerLeg = new THREE.Group();
        lowerLeg.position.set(0, -0.265, 0.018);
        const lowerTrouser = new THREE.Mesh(new THREE.CapsuleGeometry(0.078, 0.2, 7, 12), pantsMat);
        lowerTrouser.position.set(0, -0.05, 0); lowerLeg.add(lowerTrouser);
        const ankleCuff = new THREE.Mesh(new THREE.CylinderGeometry(0.09, 0.09, 0.075, 16), coat);
        ankleCuff.position.set(0, -0.075, -0.013); lowerLeg.add(ankleCuff);
        const shoePalette = isGuest
          ? ["#493b42", "#554b45", "#3f4b55"]
          : ["#493b42", "#584638", "#3e4c4b"];
        const shoeColor = shoePalette[styleSeed];
        const shoe = new THREE.Mesh(new THREE.SphereGeometry(0.13, 22, 18), new THREE.MeshStandardMaterial({ color: shoeColor, roughness: 0.62 }));
        shoe.scale.set(1.28, 0.68, 1.58); shoe.position.set(0, -0.125, 0.057); lowerLeg.add(shoe);
        const sole = new THREE.Mesh(new THREE.CylinderGeometry(0.115, 0.115, 0.04, 20), new THREE.MeshStandardMaterial({ color: "#302a2c", roughness: 0.88 }));
        sole.scale.set(1.18, 1, 1.55); sole.position.set(0, -0.19, 0.062); lowerLeg.add(sole);
        const toeCap = new THREE.Mesh(new THREE.SphereGeometry(0.07, 16, 12), new THREE.MeshStandardMaterial({ color: styleSeed === 1 ? "#b18a61" : "#80604b", roughness: 0.58 }));
        toeCap.scale.set(1.25, 0.48, 0.72); toeCap.position.set(0, -0.105, 0.132); lowerLeg.add(toeCap);
        const shoeSeam = new THREE.Mesh(new THREE.TorusGeometry(0.073, 0.009, 5, 18, Math.PI), new THREE.MeshStandardMaterial({ color: "#c6a47a", roughness: 0.72 }));
        shoeSeam.position.set(0, -0.09, 0.142); shoeSeam.rotation.z = Math.PI; lowerLeg.add(shoeSeam);
        const laceMat = new THREE.MeshStandardMaterial({ color: "#ead8bd", roughness: 0.78 });
        for (let lace = 0; lace < 2; lace++) {
          const laceBar = new THREE.Mesh(new THREE.CapsuleGeometry(0.009, 0.045, 3, 7), laceMat);
          laceBar.rotation.z = lace === 0 ? -0.72 : 0.72;
          laceBar.position.set(lace === 0 ? -0.018 : 0.018, -0.08, 0.192);
          lowerLeg.add(laceBar);
        }
        leg.add(lowerLeg);
        group.add(leg); legs.push(leg); knees.push(lowerLeg);
      }
      return { group, arms, legs, knees };
    };

    // Move the chef to the opposite side of the oven door, keeping his face toward the open front.
    // Set the chef into the oven's side corner, close to the wall and turned toward the oven.
    baker.position.set(-5.28, 0, -1.28);
    baker.rotation.set(0, 1.9, 0.08);
    // Keep the height while reducing width and depth by 25%.
    baker.scale.set(0.765, 1.2, 0.765);

    // Full-size countertop bread showcase replaces the wooden checkout cabinet.
    // It keeps the footprint of the former wooden box and displays bread behind glass.
    const breadShowcase = new THREE.Group();
    breadShowcase.position.set(2.55, 1.25, 0.12);
    const showcaseGlass = new THREE.MeshPhysicalMaterial({
      color: "#e6f8f4", transparent: true, opacity: 0.2, roughness: 0.08,
      metalness: 0.02, transmission: 0.48, thickness: 0.035, side: THREE.DoubleSide,
    });
    const showcaseBase = roundedBox(2.05, 0.16, 0.88, "#b98255");
    showcaseBase.position.y = 0.08; breadShowcase.add(showcaseBase);
    const showcaseFloor = roundedBox(1.91, 0.055, 0.76, "#f4e4c9");
    showcaseFloor.position.set(0, 0.17, 0); breadShowcase.add(showcaseFloor);
    const showcaseBack = new THREE.Mesh(new THREE.BoxGeometry(1.94, 0.76, 0.03), showcaseGlass);
    showcaseBack.position.set(0, 0.57, -0.405); breadShowcase.add(showcaseBack);
    const showcaseFront = new THREE.Mesh(new THREE.BoxGeometry(1.94, 0.76, 0.03), showcaseGlass);
    showcaseFront.position.set(0, 0.57, 0.405); breadShowcase.add(showcaseFront);
    for (const side of [-1, 1]) {
      const pane = new THREE.Mesh(new THREE.BoxGeometry(0.03, 0.76, 0.82), showcaseGlass);
      pane.position.set(side * 0.97, 0.57, 0); breadShowcase.add(pane);
      const upright = roundedBox(0.07, 0.82, 0.075, "#a96f45");
      upright.position.set(side * 1.0, 0.54, 0); breadShowcase.add(upright);
    }
    const showcaseRoof = new THREE.Mesh(new THREE.BoxGeometry(2.0, 0.045, 0.9), showcaseGlass);
    showcaseRoof.position.set(0, 0.96, 0); breadShowcase.add(showcaseRoof);
    const showcaseTrim = roundedBox(2.12, 0.065, 0.94, "#d8b27e");
    showcaseTrim.position.y = 1.005; breadShowcase.add(showcaseTrim);
    for (let i = 0; i < 6; i++) {
      const caseLoaf = loaf(i % 2 ? "#c67b39" : "#e0a04d");
      caseLoaf.scale.set(0.56, 0.5, 0.56);
      caseLoaf.position.set(-0.76 + i * 0.3, 0.34 + (i % 2) * 0.015, i % 2 ? 0.16 : -0.16);
      breadShowcase.add(caseLoaf);
    }
    const showcaseFrontRail = roundedBox(2.05, 0.075, 0.085, "#d8b27e");
    showcaseFrontRail.position.set(0, 0.2, 0.45); breadShowcase.add(showcaseFrontRail);
    world.add(breadShowcase);

    // Separate cash register remains on the counter beside the display case.
    const register = new THREE.Group();
    register.position.set(0.45, 1.25, 0.12);
    // Turn the keypad and customer display toward the rear bakery wall/signage.
    const registerBase = roundedBox(0.72, 0.14, 0.56, "#4a766d");
    registerBase.position.y = 0.07; register.add(registerBase);
    const registerDrawer = roundedBox(0.62, 0.12, 0.48, "#c18b57");
    registerDrawer.position.set(0, 0.19, 0); register.add(registerDrawer);
    const registerScreenFrame = roundedBox(0.58, 0.38, 0.1, "#80543e");
    registerScreenFrame.position.set(0, 0.43, -0.13);
    registerScreenFrame.rotation.x = -0.16; register.add(registerScreenFrame);
    const registerScreen = roundedBox(0.49, 0.29, 0.025, "#254d4a");
    registerScreen.position.set(0, 0.44, -0.065);
    registerScreen.rotation.x = -0.16; register.add(registerScreen);
    const registerDisplay = new THREE.Mesh(new THREE.PlaneGeometry(0.43, 0.23), new THREE.MeshBasicMaterial({ color: "#a8e5ce" }));
    registerDisplay.position.set(0, 0.45, -0.048);
    registerDisplay.rotation.x = -0.16; register.add(registerDisplay);
    const keypad = roundedBox(0.4, 0.035, 0.22, "#e5d6bd");
    keypad.position.set(0, 0.29, 0.15); register.add(keypad);
    for (let row = 0; row < 3; row++) for (let col = 0; col < 3; col++) {
      const key = roundedBox(0.07, 0.018, 0.045, "#6d9c8d");
      key.position.set(-0.13 + col * 0.13, 0.315, 0.08 + row * 0.065);
      register.add(key);
    }
    register.rotation.y = Math.PI;
    world.add(register);


    // Animated paper bread bag travels from the cashier to the waiting customer after a sale.
    const saleBag = new THREE.Group();
    const bagBody = roundedBox(0.34, 0.42, 0.22, "#f6d58a");
    bagBody.position.y = 0.21; saleBag.add(bagBody);
    const bagFront = roundedBox(0.23, 0.18, 0.018, "#e97850");
    bagFront.position.set(0, 0.23, 0.12); saleBag.add(bagFront);
    const bagHandle = new THREE.Mesh(new THREE.TorusGeometry(0.075, 0.018, 8, 18, Math.PI), new THREE.MeshStandardMaterial({ color: "#9c6843" }));
    bagHandle.position.set(0, 0.43, 0); bagHandle.rotation.z = Math.PI; saleBag.add(bagHandle);
    saleBag.visible = false;
    world.add(saleBag);

    // A small brass service bell gives the cashier a visible interaction cue.
    const serviceBell = new THREE.Group();
    const bellBase = new THREE.Mesh(new THREE.CylinderGeometry(0.12, 0.15, 0.055, 18), new THREE.MeshStandardMaterial({ color: "#e8b94f", metalness: 0.72, roughness: 0.28 }));
    const bellDome = new THREE.Mesh(new THREE.SphereGeometry(0.12, 18, 12, 0, Math.PI * 2, 0, Math.PI / 2), new THREE.MeshStandardMaterial({ color: "#f6d36f", metalness: 0.7, roughness: 0.24 }));
    bellDome.position.y = 0.04; serviceBell.add(bellBase, bellDome);
    serviceBell.position.set(1.12, 1.34, 0.52);
    world.add(serviceBell);

    // Original order counter sign restored on its compact wooden foot.
    const orderBoard = roundedBox(1.38, 0.69, 0.075, "#315b59");
    orderBoard.position.set(2.65, 1.72, 1.64);
    world.add(orderBoard);
    const orderTitle = raisedText("PEDIDOS ENTREGADOS", 0.105, "#ffe9bd", 0.025);
    orderTitle.position.set(2.65, 1.83, 1.685);
    world.add(orderTitle);
    let orderCountText = raisedText(String(deliveredOrders), 0.29, "#ffffff", 0.04);
    orderCountText.position.set(2.65, 1.43, 1.685);
    world.add(orderCountText);
    const orderBoardStand = new THREE.Group();
    const signFoot = roundedBox(1.02, 0.07, 0.18, "#9a6541");
    signFoot.position.set(2.65, 1.29, 1.56);
    orderBoardStand.add(signFoot);
    for (const x of [2.22, 3.08]) {
      const support = roundedBox(0.075, 0.22, 0.075, "#9a6541");
      support.position.set(x, 1.39, 1.61);
      orderBoardStand.add(support);
    }
    world.add(orderBoardStand);

    const cashier = makeStaff("#fffaf0", "#694331", "#49352b", "#fff3d7", 0);
    cashier.group.position.set(0.45, 0, -0.55);
    // The cashier faces the room/front so the player can see her face. The register is
    // oriented separately toward the wall, keeping its screen and keys away from customers.
    cashier.group.rotation.y = 0;
    cashier.group.scale.setScalar(1.22);
    replaceGroupWithCharacterAsset(
      cashier.group,
      "https://cdn.mint.gg/owned-artifacts/f0638c45dff96496ecc044d8f048cd6f0a21a331bb7cfbb0fb7cdd41b9675eae",
      1.78,
      () => sceneDisposed
    );
    world.add(cashier.group);

    const server = makeStaff("#fffaf0", "#694331", "#49352b", "#fff3d7", 1);
    server.group.position.set(4.35, 0, 2.2);
    server.group.rotation.y = -0.42;
    server.group.scale.setScalar(1.16);
    replaceGroupWithCharacterAsset(
      server.group,
      "https://cdn.mint.gg/owned-artifacts/fdb93b332f6616afc66be989b4969a0ca5129643d62e475f2521c4990f8aea60",
      1.82,
      () => sceneDisposed
    );
    world.add(server.group);
    const tray = new THREE.Group();
    const trayPlate = new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.28, 0.045, 24), new THREE.MeshStandardMaterial({ color: "#d9e7f1", metalness: 0.25, roughness: 0.35 }));
    tray.add(trayPlate);
    const trayCup = new THREE.Mesh(new THREE.CylinderGeometry(0.075, 0.09, 0.17, 16), new THREE.MeshStandardMaterial({ color: "#fff6df" }));
    trayCup.position.set(0.08, 0.1, 0); tray.add(trayCup);
    // The tray is parented to the server's supporting forearm so it follows the hand,
    // instead of hovering independently beside the character.
    tray.position.set(0, -0.31, 0.19);
    server.arms[0].add(tray);

    // Café seating area: two larger round tables, colorful chairs and seated guests.
    const tables: THREE.Group[] = [];
    const chairs: THREE.Group[] = [];
    const seatedGuests: THREE.Group[] = [];
    for (const [tx, tz] of [[-1.45, 3.55], [2.0, 3.75]] as number[][]) {
      const table = new THREE.Group();
      // Sculpted tabletop with a softly rolled edge instead of a sharp cylinder.
      const tabletopProfile = [
        new THREE.Vector2(0, -0.08),
        new THREE.Vector2(0.74, -0.08),
        new THREE.Vector2(0.80, -0.065),
        new THREE.Vector2(0.825, -0.025),
        new THREE.Vector2(0.825, 0.035),
        new THREE.Vector2(0.80, 0.07),
        new THREE.Vector2(0.75, 0.08),
        new THREE.Vector2(0, 0.08),
      ];
      const tabletop = new THREE.Mesh(
        new THREE.LatheGeometry(tabletopProfile, 48),
        new THREE.MeshStandardMaterial({ color: "#ffcf70", roughness: 0.58 })
      );
      tabletop.position.y = 1.0;
      tabletop.castShadow = true;
      tabletop.receiveShadow = true;
      table.add(tabletop);
      const rim = new THREE.Mesh(new THREE.TorusGeometry(0.78, 0.035, 10, 48), new THREE.MeshStandardMaterial({ color: "#e87957", roughness: 0.52 }));
      rim.rotation.x = Math.PI / 2; rim.position.y = 1.055; table.add(rim);
      // One continuous turned pedestal blends the stem into a broad, stable floor base.
      const pedestalProfile = [
        new THREE.Vector2(0, 0.025),
        new THREE.Vector2(0.32, 0.025),
        new THREE.Vector2(0.405, 0.055),
        new THREE.Vector2(0.425, 0.105),
        new THREE.Vector2(0.405, 0.15),
        new THREE.Vector2(0.31, 0.19),
        new THREE.Vector2(0.17, 0.26),
        new THREE.Vector2(0.125, 0.34),
        new THREE.Vector2(0.125, 0.76),
        new THREE.Vector2(0.15, 0.83),
        new THREE.Vector2(0.19, 0.87),
        new THREE.Vector2(0.19, 0.91),
        new THREE.Vector2(0, 0.91),
      ];
      const pedestal = new THREE.Mesh(
        new THREE.LatheGeometry(pedestalProfile, 36),
        new THREE.MeshStandardMaterial({ color: "#8c5c47", roughness: 0.68 })
      );
      pedestal.castShadow = true;
      pedestal.receiveShadow = true;
      table.add(pedestal);
      const pedestalCollar = new THREE.Mesh(
        new THREE.TorusGeometry(0.145, 0.018, 8, 28),
        new THREE.MeshStandardMaterial({ color: "#d7b875", metalness: 0.35, roughness: 0.42 })
      );
      pedestalCollar.rotation.x = Math.PI / 2;
      pedestalCollar.position.y = 0.31;
      table.add(pedestalCollar);
      table.position.set(tx, 0, tz);
      // Soft round rug anchors each café table and visually separates the guest area.
      const rug = new THREE.Group();
      const rugBase = new THREE.Mesh(
        new THREE.CircleGeometry(1.38, 48),
        new THREE.MeshStandardMaterial({ color: tx < 0 ? "#d9b88e" : "#b7d8ce", roughness: 0.96 })
      );
      rugBase.rotation.x = -Math.PI / 2;
      rugBase.position.y = 0.012;
      rug.add(rugBase);
      const rugBorder = new THREE.Mesh(
        new THREE.TorusGeometry(1.27, 0.035, 8, 48),
        new THREE.MeshStandardMaterial({ color: tx < 0 ? "#9a6848" : "#3d8f83", roughness: 0.82 })
      );
      rugBorder.rotation.x = Math.PI / 2;
      rugBorder.position.y = 0.025;
      rug.add(rugBorder);
      const rugCenter = new THREE.Mesh(
        new THREE.CircleGeometry(0.34, 32),
        new THREE.MeshStandardMaterial({ color: tx < 0 ? "#f1d6a8" : "#e8c78e", roughness: 0.94 })
      );
      rugCenter.rotation.x = -Math.PI / 2;
      rugCenter.position.y = 0.018;
      rug.add(rugCenter);
      rug.position.set(tx, 0, tz);
      rug.scale.set(1.08, 1, 1.08);
      table.scale.set(1.14, 1, 1.14);
      world.add(rug);
      world.add(table); tables.push(table);
      for (const side of [-1, 1]) {
        const chair = new THREE.Group();
        const upholstery = side < 0 ? "#68cabb" : "#ed8b70";
        const wood = "#80543e";
        const seat = roundedBox(0.62, 0.13, 0.58, upholstery, 0.075);
        seat.position.y = 0.57; chair.add(seat);
        // A softly inflated ellipsoid gives the seat a genuinely padded,
        // rounded silhouette rather than another flat decorative slab.
        const seatCushion = new THREE.Mesh(
          new THREE.SphereGeometry(0.5, 32, 22),
          new THREE.MeshStandardMaterial({ color: side < 0 ? "#9ce3d8" : "#f5b09b", roughness: 0.86 })
        );
        seatCushion.scale.set(0.56, 0.11, 0.50);
        seatCushion.position.set(0, 0.665, 0.015);
        seatCushion.castShadow = true;
        seatCushion.receiveShadow = true;
        chair.add(seatCushion);
        const back = roundedBox(0.62, 0.68, 0.12, upholstery, 0.075);
        back.position.set(0, 0.91, -0.23); chair.add(back);
        // The backrest insert is also sculpted as a plump cushion, with a
        // shallow profile that remains inside the wooden/upholstered frame.
        const backInset = new THREE.Mesh(
          new THREE.SphereGeometry(0.5, 32, 22),
          new THREE.MeshStandardMaterial({ color: side < 0 ? "#9ce3d8" : "#f5b09b", roughness: 0.86 })
        );
        backInset.scale.set(0.23, 0.235, 0.055);
        backInset.position.set(0, 0.93, -0.145);
        backInset.castShadow = true;
        backInset.receiveShadow = true;
        chair.add(backInset);
        // Raised piping follows the upholstered backrest, giving the cushion a
        // tailored, padded silhouette instead of a flat inset panel.
        const backPiping = new THREE.Mesh(
          new THREE.TorusGeometry(0.205, 0.012, 8, 40),
          new THREE.MeshStandardMaterial({ color: side < 0 ? "#d5f4e9" : "#ffe0c5", roughness: 0.58 })
        );
        backPiping.scale.set(1, 1.04, 1);
        backPiping.position.set(0, 0.93, -0.088);
        chair.add(backPiping);
        // A double welt seam around the seat cushion adds visible depth and finish.
        const seatWelt = new THREE.Mesh(
          new THREE.TorusGeometry(0.245, 0.012, 8, 40),
          new THREE.MeshStandardMaterial({ color: side < 0 ? "#d5f4e9" : "#ffe0c5", roughness: 0.62 })
        );
        seatWelt.rotation.x = Math.PI / 2;
        seatWelt.scale.set(1, 0.88, 1);
        seatWelt.position.set(0, 0.705, 0.015);
        chair.add(seatWelt);
        const backButton = new THREE.Mesh(new THREE.SphereGeometry(0.035, 12, 10), new THREE.MeshStandardMaterial({ color: "#f5d58d", metalness: 0.3, roughness: 0.5 }));
        backButton.position.set(0, 0.94, -0.082); chair.add(backButton);
        for (const studX of [-0.235, 0.235]) {
          const upholsteryStud = new THREE.Mesh(
            new THREE.SphereGeometry(0.022, 12, 10),
            new THREE.MeshStandardMaterial({ color: "#d8b36f", metalness: 0.42, roughness: 0.42 })
          );
          upholsteryStud.position.set(studX, 0.94, -0.082);
          chair.add(upholsteryStud);
        }
        // Upholstered armrests turn the simple dining chairs into complete,
        // supportive café seats and visually frame the seated guests.
        for (const sideArm of [-1, 1]) {
          const armSupport = roundedBox(0.075, 0.25, 0.075, wood, 0.028);
          armSupport.position.set(sideArm * 0.275, 0.735, 0.015);
          chair.add(armSupport);
          const armPad = roundedBox(0.105, 0.085, 0.48, upholstery, 0.04);
          armPad.position.set(sideArm * 0.285, 0.865, 0.015);
          chair.add(armPad);
          const armPadTop = roundedBox(0.075, 0.018, 0.39, side < 0 ? "#9ce3d8" : "#f5b09b", 0.009);
          armPadTop.position.set(sideArm * 0.285, 0.914, 0.015);
          chair.add(armPadTop);
        }
        for (const lx of [-0.22, 0.22]) for (const lz of [-0.2, 0.2]) {
          const leg = roundedBox(0.075, 0.56, 0.075, wood, 0.025);
          leg.position.set(lx, 0.28, lz); chair.add(leg);
          const footCap = new THREE.Mesh(new THREE.CylinderGeometry(0.044, 0.044, 0.045, 12), new THREE.MeshStandardMaterial({ color: "#d2ad77", metalness: 0.32, roughness: 0.55 }));
          footCap.position.set(lx, 0.035, lz); chair.add(footCap);
        }
        const frontRail = roundedBox(0.42, 0.075, 0.065, "#986b4d", 0.025);
        frontRail.position.set(0, 0.34, 0.18); chair.add(frontRail);
        const backRail = roundedBox(0.42, 0.075, 0.065, "#986b4d", 0.025);
        backRail.position.set(0, 0.34, -0.18); chair.add(backRail);
        chair.position.set(tx + side * 1.28, 0, tz + 0.1);
        // Turn each chair inward toward its own table; the backrest faces away from it.
        chair.rotation.y = side < 0 ? Math.PI / 2 : -Math.PI / 2;
        chair.scale.set(1.12, 1, 1.12);
        world.add(chair); chairs.push(chair);
        // Four coordinated civilian designs prevent the café from showing cloned pairs.
        // Each guest keeps the same fully modeled body, face, hands, hair and articulated limbs.
        const guestDesigns = [
          { coat: "#8d82d7", hair: "#4c3441", style: 0 },
          { coat: "#f08d70", hair: "#49352b", style: 1 },
          { coat: "#6eaa92", hair: "#6b4734", style: 2 },
          { coat: "#5d91c9", hair: "#303846", style: 1 },
        ] as const;
        const guestDesign = guestDesigns[seatedGuests.length] ?? guestDesigns[0];
        const guest = makeStaff(guestDesign.coat, "#f2c86b", guestDesign.hair, undefined, guestDesign.style, true);
        // First seated customer uses the new fixed-pose GLB; the procedural model remains
        // visible as a fallback until the asset loads successfully.
        const guestIndex = seatedGuests.length;
        const isFirstGlbGuest = guestIndex === 0;
        const isSecondGlbGuest = guestIndex === 1;
        const isGlbGuest = isFirstGlbGuest || isSecondGlbGuest;
        if (isFirstGlbGuest) {
          replaceGroupWithCharacterAsset(
            guest.group,
            "/models/guests/create-one-complete-adult-v1.glb",
            1.62,
            () => sceneDisposed,
            1.6
          );
        } else if (isSecondGlbGuest) {
          // Experimental second customer: reuse the approved seated mesh with a
          // distinct clothing palette while keeping the first customer untouched.
          replaceGroupWithCharacterAsset(
            guest.group,
            "/models/guests/create-one-complete-adult-v1.glb",
            1.62,
            () => sceneDisposed,
            1.45,
            {
              Trousers_Mustard: "#40566f",
              Shoe_Coral: "#e6a15c",
              Sweater_Teal: "#e87957",
              Hair_Auburn: "#342d35",
              Button_Wood: "#e8c477"
            }
          );
        }
        // Keep the GLB guests grounded and move their hips slightly farther forward
        // over the cushion, clear of the backrest. Their height is increased independently
        // in the asset loader so the shoes remain at floor level.
        guest.group.position.set(
          tx + side * (isGlbGuest ? 0.78 : 1.28),
          isGlbGuest ? 0 : 0.36,
          tz + 0.1
        );
        guest.group.rotation.set(0, side < 0 ? Math.PI / 2 : -Math.PI / 2, 0);
        guest.group.scale.setScalar(isGlbGuest ? 1 : 0.88);
        // Fold the thighs toward the table and bring the shins back down,
        // leaving both knees and shoes visible in front of the chair.
        guest.legs.forEach((leg) => { leg.rotation.x = -0.92; });
        guest.knees.forEach((knee) => { knee.rotation.x = 1.05; });
        // Rest the arms forward over the table edge, with a slight outward elbow angle.
        guest.arms.forEach((arm, index) => {
          arm.position.z = 0.045;
          arm.rotation.x = -0.92;
          arm.rotation.z = index === 0 ? 0.12 : -0.12;
        });
        world.add(guest.group); seatedGuests.push(guest.group);
      }
    }
    // Small table details make the café area feel used and welcoming.
    for (const [x, z] of [[-1.45, 3.55], [2.0, 3.75]] as number[][]) {
      const plate = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.22, 0.025, 24), new THREE.MeshStandardMaterial({ color: "#fff9ec" }));
      plate.position.set(x - 0.12, 1.1, z);      world.add(plate);
      const pastry = loaf("#d98b45"); pastry.scale.set(0.35, 0.3, 0.35); pastry.position.set(x - 0.12, 1.22, z); world.add(pastry);
      const cup = new THREE.Mesh(new THREE.CylinderGeometry(0.09, 0.1, 0.16, 16), new THREE.MeshStandardMaterial({ color: "#f7f1e7" }));
      cup.position.set(x + 0.25, 1.18, z - 0.12); world.add(cup);
    }

    // Another guest waits near the entrance; idle gestures keep the shop lively.
    const waitingGuest = makeStaff("#83c5a4", "#e99b68", "#4b3430", undefined, 1, true);
    waitingGuest.group.position.set(-4.55, 0, 2.7);
    waitingGuest.group.rotation.y = 0.35;
    waitingGuest.group.scale.setScalar(1.04);
    // Replace the procedural placeholder with a complete stylized CC0 character model.
    // The original rig remains visible as a fallback if the model cannot be reached.
    replaceGroupWithCharacterAsset(
      waitingGuest.group,
      "https://cdn.mint.gg/owned-artifacts/1f599b54df2352202b997351e887b624b59ad53f0350a7014640c2c4baeea01d",
      1.78,
      () => sceneDisposed
    );
    world.add(waitingGuest.group);
    // A low woven welcome mat marks the entrance without narrowing the visitor path.
    const welcomeMat = new THREE.Group();
    welcomeMat.position.set(-4.55, 0, 3.72);
    const matBase = roundedBox(1.32, 0.045, 1.52, "#356f68");
    matBase.position.y = 0.025;
    welcomeMat.add(matBase);
    const matInset = roundedBox(1.18, 0.018, 1.38, "#d9b887");
    matInset.position.y = 0.055;
    welcomeMat.add(matInset);
    for (let stripe = 0; stripe < 5; stripe++) {
      const wovenStripe = roundedBox(0.92, 0.012, 0.055, stripe % 2 ? "#9c6848" : "#fff0d1");
      wovenStripe.position.set(0, 0.07, -0.48 + stripe * 0.24);
      welcomeMat.add(wovenStripe);
    }
    world.add(welcomeMat);

    // Optional real Mixamo visitor. When no FBX URLs are configured, the existing    // procedural visitor remains untouched as a safe fallback.
    const mixamoModelUrl = import.meta.env.VITE_BAKERY_MIXAMO_VISITOR_MODEL_URL;
    const mixamoWalkingUrl = import.meta.env.VITE_BAKERY_MIXAMO_VISITOR_WALKING_URL;
    const mixamoRunningUrl = import.meta.env.VITE_BAKERY_MIXAMO_VISITOR_RUNNING_URL;    const configuredScale = Number(import.meta.env.VITE_BAKERY_MIXAMO_VISITOR_SCALE);
    const mixamoScale = Number.isFinite(configuredScale) && configuredScale > 0 ? configuredScale : 0.01;
    let mixamoVisitorReady = false;
    const mixamoVisitor = mixamoModelUrl ? new MixamoCharacter({
      modelUrl: mixamoModelUrl,
      animations: {
        ...(mixamoWalkingUrl ? { walking: mixamoWalkingUrl } : {}),
        ...(mixamoRunningUrl ? { running: mixamoRunningUrl } : {}),
      },
      position: [-4.55, 0, 2.7],
      rotationY: 0.35,
      scale: mixamoScale,      onLoadError: (error) => console.warn("[YESMAN BAKERY] Mixamo visitor could not load; keeping procedural fallback.", error),
      onLoadWarning: (message, error) => console.warn("[YESMAN BAKERY] Mixamo animation warning:", message, error),
    }) : null;
    if (mixamoVisitor) {
      world.add(mixamoVisitor.group);
      void mixamoVisitor.load().then(() => {
        if (!sceneDisposed && mixamoVisitor.group.children.length > 0) {
          mixamoVisitorReady = true;
          waitingGuest.group.visible = false;
        }
      });
    }
    // Decorative pastry jars and small warm details on the counter.
    for (let i = 0; i < 3; i++) {
      const jar = new THREE.Mesh(
        new THREE.CylinderGeometry(0.12, 0.13, 0.3, 18),
        new THREE.MeshPhysicalMaterial({ color: "#f1d9b6", transparent: true, opacity: 0.52, roughness: 0.12, transmission: 0.35 })
      );
      jar.position.set(2.45 + i * 0.38, 1.42, 0.9);
      world.add(jar);
      const lid = new THREE.Mesh(new THREE.CylinderGeometry(0.13, 0.13, 0.045, 18), rackMetal);      lid.position.set(2.45 + i * 0.38, 1.59, 0.9);
      world.add(lid);
    }

    // Hanging warm pendant lamps.
    for (const x of [-2.2, 2.7]) {
      const cable = new THREE.Mesh(new THREE.CylinderGeometry(0.018, 0.018, 0.72), new THREE.MeshStandardMaterial({ color: "#725038" }));
      cable.position.set(x, 4.15, -0.35);
      world.add(cable);
      const shade = new THREE.Mesh(new THREE.ConeGeometry(0.36, 0.34, 32, 1, true), new THREE.MeshStandardMaterial({ color: "#d59a59", side: THREE.DoubleSide, metalness: 0.12, roughness: 0.5 }));
      shade.position.set(x, 3.72, -0.35);
      shade.rotation.x = Math.PI;
      world.add(shade);
      const lamp = new THREE.PointLight("#ffd18b", 1.1, 5);
      lamp.position.set(x, 3.55, -0.35);
      world.add(lamp);
    }

    // The rear display corner stays clear: the separate floor plant above is the single corner plant.
    // Removing this overlapping duplicate keeps foliage and pot out of the pastry cabinet and shelf.

    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const clock = new THREE.Clock();
    let frame = 0;
    let sceneVisible = !document.hidden;
    let targetX = 0;
    let targetY = 0;
    let previousBaking = activity.current.isBaking;
    let ovenOpenUntil = 0;
    let previousDeliveredOrders = activity.current.deliveredOrders;
    let saleStartedAt = -100;
    let saleUntil = -100;
    const activePointers = new Map<number, { x: number; y: number }>();
    let lastPinchDistance = 0;
    const getPinchDistance = () => {
      const points = Array.from(activePointers.values());
      if (points.length < 2) return 0;
      return Math.hypot(points[0].x - points[1].x, points[0].y - points[1].y);
    };
    const onPointerDown = (event: PointerEvent) => {
      activePointers.set(event.pointerId, { x: event.clientX, y: event.clientY });
      try { renderer.domElement.setPointerCapture(event.pointerId); } catch { /* Pointer capture may be unavailable in embedded browsers. */ }
      if (activePointers.size === 2) lastPinchDistance = getPinchDistance();
    };
    const onPointerMove = (event: PointerEvent) => {
      const previous = activePointers.get(event.pointerId);
      if (!previous) return;
      const dx = event.clientX - previous.x;
      const dy = event.clientY - previous.y;
      activePointers.set(event.pointerId, { x: event.clientX, y: event.clientY });
      if (activePointers.size >= 2) {
        const nextDistance = getPinchDistance();
        if (lastPinchDistance > 0 && nextDistance > 0) {
          const camera = cameraRef.current;
          if (camera) {
            camera.zoom = THREE.MathUtils.clamp(camera.zoom * (nextDistance / lastPinchDistance), 0.75, 3.2);
            camera.updateProjectionMatrix();
          }
        }
        lastPinchDistance = nextDistance;
        return;
      }
      // One-finger / mouse dragging orbits the bakery so every side of the
      // seated customers and their clothing can be inspected.
      const camera = cameraRef.current;
      if (camera) {
        const offset = camera.position.clone().sub(cameraTarget);
        const spherical = new THREE.Spherical().setFromVector3(offset);
        spherical.theta -= dx * 0.006;
        spherical.phi = THREE.MathUtils.clamp(
          spherical.phi - dy * 0.006,
          0.06,
          Math.PI - 0.06
        );
        camera.position.copy(cameraTarget).add(
          new THREE.Vector3().setFromSpherical(spherical)
        );
        camera.lookAt(cameraTarget);
      }
    };
    const onPointerUp = (event: PointerEvent) => {
      activePointers.delete(event.pointerId);
      try { if (renderer.domElement.hasPointerCapture(event.pointerId)) renderer.domElement.releasePointerCapture(event.pointerId); } catch { /* Ignore unsupported pointer capture. */ }
      lastPinchDistance = activePointers.size === 2 ? getPinchDistance() : 0;
    };
    renderer.domElement.style.touchAction = "none";
    container.addEventListener("pointerdown", onPointerDown);
    container.addEventListener("pointermove", onPointerMove);
    container.addEventListener("pointerup", onPointerUp);
    container.addEventListener("pointercancel", onPointerUp);

    const resize = () => {
      if (!container || !renderer) return;
      const w = Math.max(1, container.clientWidth);
      const h = Math.max(1, container.clientHeight);
      camera.aspect = w / h;
      // Keep the complete diorama in frame on phones and desktop from the first render.
      camera.fov = w < 430 ? 40 : 38;
      // A modest zoom makes the bakery and its staff easier to see without changing object placement.
      camera.zoom = w < 430 ? 1.12 : 1.15;
      camera.position.set(w < 430 ? 8.8 : 8.5, w < 430 ? 7.2 : 7.0, w < 430 ? 11.8 : 11.5).add(cameraTarget);
      camera.lookAt(cameraTarget);
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
      renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.6));
    };
    const observer = new ResizeObserver(resize);
    observer.observe(container);

    const animate = () => {
      if (!sceneVisible) return;
      frame = window.requestAnimationFrame(animate);
      const deltaSeconds = clock.getDelta();
      const t = clock.elapsedTime;
      if (!reducedMotion) mixamoVisitor?.update(deltaSeconds);
      const liveActivity = activity.current;
      if (previousBaking && !liveActivity.isBaking) ovenOpenUntil = t + 2.8;
      previousBaking = liveActivity.isBaking;
      if (liveActivity.deliveredOrders > previousDeliveredOrders) {
        saleStartedAt = t;
        saleUntil = t + 2.2;
        const nextOrderCountText = raisedText(String(liveActivity.deliveredOrders), 0.29, "#ffffff", 0.04);
        nextOrderCountText.position.set(2.65, 1.43, 1.685);
        world.remove(orderCountText);
        orderCountText.geometry.dispose();
        orderCountText = nextOrderCountText;
        world.add(orderCountText);
      }
      previousDeliveredOrders = liveActivity.deliveredOrders;
      mintOvenRuntime?.update(deltaSeconds, liveActivity.isBaking, t < ovenOpenUntil, !reducedMotion);
      ovenDoorHinge.rotation.y = THREE.MathUtils.damp(ovenDoorHinge.rotation.y, t < ovenOpenUntil ? -1.12 : 0, 5, 1 / 60);
      if (!reducedMotion) {
        world.rotation.y += (targetY - world.rotation.y) * 0.018;
        world.rotation.x += (targetX - world.rotation.x) * 0.018;
        ovenFlame.scale.y = 0.48 + Math.sin(t * 8) * 0.12;
        ovenFlame.scale.x = 1.35 + Math.sin(t * 5.2) * 0.18;
        ovenLight.intensity = 1.1 + Math.sin(t * 7) * 0.32;
        const active = liveActivity;
        const ovenSpeed = active.isBaking ? 1.45 : 0.42;
        rotaryRack.rotation.y += 0.012 * ovenSpeed;
        rotatingTrays.forEach((tray, i) => { tray.rotation.y = Math.sin(t * 0.8 + i) * 0.08; });
        ovenFlames.forEach((flame, i) => {
          flame.scale.y = 0.72 + Math.sin(t * 10 + i * 1.7) * 0.28;
          flame.scale.x = 0.82 + Math.sin(t * 7 + i) * 0.16;
          (flame.material as THREE.MeshBasicMaterial).opacity = active.isBaking ? 0.95 : 0.62;
        });
        arms[0].rotation.z = Math.sin(t * (active.isBaking ? 4.5 : 1.4)) * (active.isBaking ? 0.48 : 0.12) - 0.18;
        arms[1].rotation.z = -Math.sin(t * (active.isBaking ? 4.5 : 1.4) + 1) * (active.isBaking ? 0.42 : 0.1) + 0.18;
        baker.position.y = Math.sin(t * 2.1) * 0.025;
        // The prep island and rolling pin remain physically planted on the worktop.
        // Only the baker's arms animate; tools move only during an explicit rolling action.
        dough.scale.x = 1.25 + Math.sin(t * 1.8) * 0.06;
        // Dough rests on the worktop; it no longer bobs above the surface between actions.
        legs[0].rotation.x = Math.sin(t * (active.isBaking ? 5.2 : 1.5)) * (active.isBaking ? 0.18 : 0.035);
        legs[1].rotation.x = -legs[0].rotation.x;
        customer.position.y = Math.sin(t * 1.45 + 1.2) * 0.018;


        const serving = t < saleUntil;
        const deliveryProgress = serving ? THREE.MathUtils.clamp((t - saleStartedAt) / 1.65, 0, 1) : 0;
        saleBag.visible = serving;
        if (serving) {
          // Keep the order bag resting on the counter during the delivery feedback.
          saleBag.position.set(0.45, 1.27, 0.55);
          saleBag.rotation.set(0, 0, 0);
        }
        serviceBell.rotation.z = serving ? Math.sin((t - saleStartedAt) * 22) * 0.16 : 0;
        cashier.arms[0].rotation.z = serving ? Math.sin((t - saleStartedAt) * 12) * 0.52 - 0.48 : Math.sin(t * 1.7) * 0.22 - 0.15;
        cashier.arms[1].rotation.z = serving ? -0.52 : -Math.sin(t * 1.5 + 0.7) * 0.2 + 0.12;
        cashier.group.position.y = Math.sin(t * 1.6) * 0.018;
        customerArms[0].rotation.z = serving ? -0.42 : Math.sin(t * 1.1) * 0.07 - 0.12;
        customerArms[1].rotation.z = serving ? 0.42 : Math.sin(t * 0.9 + 1.5) * 0.06 + 0.1;
        customer.rotation.y = serving ? 0.16 : -0.2 + Math.sin(t * 0.65) * 0.035;
        server.arms[0].rotation.z = serving ? -0.62 : Math.sin(t * 2.2) * 0.32 - 0.28;
        server.arms[1].rotation.z = serving ? 0.24 : -Math.sin(t * 1.9 + 1) * 0.24 + 0.1;
        server.group.position.x = serving ? 3.0 + Math.sin((t - saleStartedAt) * 2.2) * 0.12 : 4.35 + Math.sin(t * 0.42) * 0.22;
        server.group.position.z = serving ? 2.85 : 2.2 + Math.sin(t * 0.65) * 0.34;
        server.group.rotation.y = serving ? -0.1 : -0.42 + Math.sin(t * 0.5) * 0.16;
        // Tray motion comes only from the server's arm, keeping it supported by the hand.
        pendantLights.forEach((pendant, i) => {
          pendant.rotation.z = Math.sin(t * 0.7 + i * 1.4) * 0.018;
          pendant.rotation.x = Math.cos(t * 0.6 + i) * 0.012;
          const glow = pendant.children.find((child) => child instanceof THREE.PointLight) as THREE.PointLight | undefined;
          if (glow) glow.intensity = 0.42 + Math.sin(t * 2.2 + i) * 0.08;
        });
        plantLeaves.forEach((leaf, i) => {
          leaf.rotation.z = Math.sin(t * 0.65 + i * 0.8) * 0.018;
          leaf.rotation.x = Math.cos(t * 0.55 + i * 0.6) * 0.014;
        });
        planterLeaves.forEach((leaf, i) => {
          leaf.rotation.z = Math.sin(t * 0.8 + i * 0.7) * 0.035;
          leaf.rotation.x = Math.cos(t * 0.65 + i * 0.55) * 0.025;
        });
        // Seated guests stay anchored to their chairs; no root bobbing that lifts them off the seat.
        seatedGuests.forEach((guest, i) => {
          guest.rotation.y = i % 2 === 0 ? Math.PI / 2 : -Math.PI / 2;
        });
        // A recurring customer walks into the bakery, waits, then leaves.
        const visitorCycle = t % 22;
        const entering = visitorCycle < 3.2;
        const waiting = visitorCycle >= 3.2 && visitorCycle < 15.5;
        const leaving = visitorCycle >= 15.5 && visitorCycle < 18.7;
        const walkIn = THREE.MathUtils.clamp(visitorCycle / 3.2, 0, 1);
        const walkOut = THREE.MathUtils.clamp((visitorCycle - 15.5) / 3.2, 0, 1);
        const visitorWalking = entering || leaving;
        waitingGuest.group.visible = visitorCycle < 18.7 && !mixamoVisitorReady;
        if (mixamoVisitor && mixamoVisitorReady) {
          mixamoVisitor.group.visible = visitorCycle < 18.7;
          mixamoVisitor.group.position.x = entering ? -5.8 + walkIn * 1.25 : leaving ? -4.55 - walkOut * 1.25 : -4.55;
          mixamoVisitor.group.position.y = waiting ? Math.sin(t * 1.6) * 0.018 : 0;
          mixamoVisitor.group.rotation.y = waiting ? 0.35 + Math.sin(t * 0.7) * 0.08 : 0.35;
          const motion = visitorWalking
            ? ((entering && visitorCycle < 1.1) || (leaving && visitorCycle > 17.6) ? "running" : "walking")
            : "talking";
          mixamoVisitor.setMotion(motion);
        }
        waitingGuest.group.position.x = entering ? -5.8 + walkIn * 1.25 : leaving ? -4.55 - walkOut * 1.25 : -4.55;
        waitingGuest.group.position.y = waiting ? Math.sin(t * 1.6) * 0.018 : 0;
        waitingGuest.legs.forEach((leg, i) => { leg.rotation.x = visitorWalking ? Math.sin(t * 9 + i * Math.PI) * 0.48 : 0; });
        waitingGuest.arms[0].rotation.z = visitorWalking ? Math.sin(t * 9) * 0.22 - 0.1 : Math.sin(t * 1.1) * 0.12 - 0.1;
        waitingGuest.arms[1].rotation.z = visitorWalking ? -Math.sin(t * 9) * 0.22 + 0.1 : Math.sin(t * 1.3 + 1) * 0.1 + 0.1;
        if (waiting) waitingGuest.group.rotation.y = 0.35 + Math.sin(t * 0.7) * 0.08;
        // Café tables remain fixed so chair alignment and tabletop props never drift.

        customerLegs[0].rotation.x = Math.sin(t * 1.8) * 0.025;
        customerLegs[1].rotation.x = -customerLegs[0].rotation.x;
        steam.forEach((puff, i) => {
          const material = puff.material as THREE.MeshBasicMaterial;
          material.opacity = active.hasFreshBread ? 0.34 + (Math.sin(t * 2.5 + i) + 1) * 0.12 : 0;
          puff.position.y = 1.95 + (i % 3) * 0.12 + ((t * 0.22 + i * 0.13) % 0.55);
          puff.position.x = -0.9 + (i % 5) * 0.48 + Math.sin(t * 1.2 + i) * 0.035;
        });
        displayBreads.forEach((bread, i) => { bread.visible = i < Math.min(5, Math.max(0, active.breadCount)); bread.position.y = 1.59 + Math.sin(t * 1.6 + i) * 0.018; });
      }
      renderer.render(scene, camera);
    };
    const onVisibilityChange = () => {
      sceneVisible = !document.hidden;
      if (sceneVisible) {
        // Avoid a large animation-time jump after returning from another app or tab.
        clock.getDelta();
        frame = window.requestAnimationFrame(animate);
      } else {
        window.cancelAnimationFrame(frame);
      }
    };
    document.addEventListener("visibilitychange", onVisibilityChange);
    animate();

    return () => {
      sceneDisposed = true;
      mixamoVisitor?.dispose();
      mintOvenRuntime?.dispose();
      window.cancelAnimationFrame(frame);
      document.removeEventListener("visibilitychange", onVisibilityChange);
      observer.disconnect();
      container.removeEventListener("pointerdown", onPointerDown);
      container.removeEventListener("pointermove", onPointerMove);
      container.removeEventListener("pointerup", onPointerUp);
      container.removeEventListener("pointercancel", onPointerUp);
      cameraRef.current = null;
      scene.traverse((object) => {
        if (object instanceof THREE.Mesh) {
          object.geometry.dispose();
          const materials = Array.isArray(object.material) ? object.material : [object.material];
          materials.forEach((material) => {
            if ("map" in material && material.map) material.map.dispose();
            material.dispose();
          });
        }
      });
      renderer.dispose();
      renderer.domElement.remove();
    };
  }, []);

  return (
    <div style={{ position: "absolute", inset: 0, width: "100%", height: "100%", zIndex: 0 }}>
      <div className="bakery-3d-stage" ref={host} role="img" aria-label="Panadería ilustrada. Arrastra con un dedo para mover la cámara y pellizca con dos dedos para acercar o alejar." style={{ touchAction: "none" }} />
      <div style={{ position: "absolute", right: 12, top: 12, display: "flex", flexDirection: "column", gap: 8, zIndex: 5 }}>
        <button type="button" aria-label="Acercar la vista" onClick={() => adjustZoom(1.25)} style={{ width: 42, height: 42, borderRadius: 12, border: "1px solid rgba(255,255,255,.8)", background: "rgba(55,39,29,.82)", color: "white", fontSize: 26, lineHeight: 1, fontWeight: 700 }}>+</button>
        <button type="button" aria-label="Alejar la vista" onClick={() => adjustZoom(0.8)} style={{ width: 42, height: 42, borderRadius: 12, border: "1px solid rgba(255,255,255,.8)", background: "rgba(55,39,29,.82)", color: "white", fontSize: 26, lineHeight: 1, fontWeight: 700 }}>−</button>
        <button type="button" aria-label="Restablecer encuadre" onClick={resetView} style={{ width: 42, height: 42, borderRadius: 12, border: "1px solid rgba(255,255,255,.8)", background: "rgba(55,39,29,.82)", color: "white", fontSize: 19, lineHeight: 1, fontWeight: 700 }}>↺</button>
      </div>
    </div>
  );
}