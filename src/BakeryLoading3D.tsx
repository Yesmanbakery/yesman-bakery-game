import { useEffect, useRef } from "react";
import * as THREE from "three";

function material(color: number, roughness = 0.72, metalness = 0) {
  return new THREE.MeshStandardMaterial({ color, roughness, metalness });
}

export default function BakeryLoading3D() {
  const host = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const root = host.current;
    if (!root) return;
    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({ alpha: true, antialias: true });
    } catch {
      return;
    }
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.7));
    renderer.setSize(root.clientWidth, root.clientHeight);
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.18;
    renderer.domElement.setAttribute("aria-hidden", "true");
    root.prepend(renderer.domElement);

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(33, root.clientWidth / root.clientHeight, 0.1, 100);
    camera.position.set(8.8, 7.1, 12.5);
    camera.lookAt(0, 2.05, 0);

    scene.add(new THREE.HemisphereLight(0xfff1d8, 0x6c8a70, 2.05));
    const sun = new THREE.DirectionalLight(0xffe0ad, 3.2);
    sun.position.set(-5, 10, 7);
    sun.castShadow = true;
    sun.shadow.mapSize.set(1024, 1024);
    sun.shadow.camera.left = -9; sun.shadow.camera.right = 9;
    sun.shadow.camera.top = 9; sun.shadow.camera.bottom = -7;
    scene.add(sun);
    const fill = new THREE.DirectionalLight(0xb8f1e9, 1.15);
    fill.position.set(7, 5, -5);
    scene.add(fill);

    const wall = material(0xf2d9ad);
    const trim = material(0xffedcf);
    const wood = material(0x865337);
    const darkWood = material(0x573626);
    const teal = material(0x0b8d83);
    const glass = new THREE.MeshPhysicalMaterial({ color: 0x9bded5, roughness: 0.16, metalness: 0.05, transparent: true, opacity: 0.48, transmission: 0.18 });
    const gold = material(0xd9a64f, 0.48, 0.12);
    const floor = new THREE.Mesh(new THREE.PlaneGeometry(30, 24), material(0xc69b61));
    floor.rotation.x = -Math.PI / 2; floor.position.y = -0.08; floor.receiveShadow = true; scene.add(floor);

    function block(w: number, h: number, d: number, x: number, y: number, z: number, mat: THREE.Material, bevel = false) {
      let geometry: THREE.BufferGeometry;
      if (bevel && Math.min(w, h, d) > 0.09) {
        const b = Math.min(0.075, w * 0.12, h * 0.12, d * 0.18);
        const shape = new THREE.Shape();
        shape.moveTo(-w / 2 + b, -h / 2);
        shape.lineTo(w / 2 - b, -h / 2); shape.quadraticCurveTo(w / 2, -h / 2, w / 2, -h / 2 + b);
        shape.lineTo(w / 2, h / 2 - b); shape.quadraticCurveTo(w / 2, h / 2, w / 2 - b, h / 2);
        shape.lineTo(-w / 2 + b, h / 2); shape.quadraticCurveTo(-w / 2, h / 2, -w / 2, h / 2 - b);
        shape.lineTo(-w / 2, -h / 2 + b); shape.quadraticCurveTo(-w / 2, -h / 2, -w / 2 + b, -h / 2);
        geometry = new THREE.ExtrudeGeometry(shape, { depth: Math.max(0.02, d - b * 2), bevelEnabled: true, bevelSegments: 3, steps: 1, bevelSize: b * 0.42, bevelThickness: b * 0.42, curveSegments: 5 });
        geometry.translate(0, 0, -(d - b * 2) / 2);
      } else geometry = new THREE.BoxGeometry(w, h, d);
      const mesh = new THREE.Mesh(geometry, mat);
      mesh.position.set(x, y, z); mesh.castShadow = true; mesh.receiveShadow = true;
      scene.add(mesh); return mesh;
    }
    function sphere(x: number, y: number, z: number, sx: number, sy: number, sz: number, mat: THREE.Material) {
      const mesh = new THREE.Mesh(new THREE.SphereGeometry(1, 18, 14), mat);
      mesh.position.set(x, y, z); mesh.scale.set(sx, sy, sz); mesh.castShadow = true; mesh.receiveShadow = true; scene.add(mesh); return mesh;
    }

    // Thick masonry shop body and layered foundation.
    block(8.2, 4.9, 0.62, 0, 2.42, -0.52, wall);
    block(8.45, 0.28, 0.86, 0, 0.2, -0.36, wood);
    block(8.35, 0.12, 0.9, 0, 0.39, -0.34, trim);
    for (let i = -3; i <= 3; i++) block(0.035, 3.95, 0.035, i * 1.08, 2.48, -0.18, material(0xd3b184));
    // Roof with true thickness, fascia and raised ridge.
    const roof = new THREE.Mesh(new THREE.BoxGeometry(9.3, 0.34, 5.0), material(0x754630));
    roof.position.set(0, 5.16, -0.45); roof.rotation.z = 0.12; roof.castShadow = true; scene.add(roof);
    const roofCap = new THREE.Mesh(new THREE.BoxGeometry(9.45, 0.16, 5.1), material(0x9b6343));
    roofCap.position.set(0, 5.37, -0.45); roofCap.rotation.z = 0.12; roofCap.castShadow = true; scene.add(roofCap);
    for (let i = -4; i <= 4; i++) {
      const seam = block(0.055, 0.045, 4.75, i * 1.02, 5.48 + Math.abs(i) * -0.012, -0.45, material(0xb77c54));
      seam.rotation.z = 0.12;
    }
    // Fine masonry courses and warm timber details give the facade real construction depth.
    const mortar = material(0xd9bd94);
    for (let y = 0.78; y < 3.72; y += 0.48) {
      block(8.08, 0.025, 0.035, 0, y, -0.17, mortar);
      for (let x = -3.65; x < 4; x += 0.9) block(0.025, 0.43, 0.035, x + ((Math.round(y * 10) % 2) ? 0.42 : 0), y + 0.22, -0.16, mortar);
    }
    // Shop window, deep timber frame and reflective glass.
    block(3.45, 2.35, 0.24, -2.15, 2.25, 0.0, darkWood);
    block(3.22, 2.12, 0.08, -2.15, 2.25, 0.16, glass);
    block(0.12, 2.18, 0.16, -2.15, 2.25, 0.23, trim);
    block(3.38, 0.14, 0.18, -2.15, 1.17, 0.24, wood);
    block(0.1, 2.1, 0.15, -2.15, 2.25, 0.28, trim);
    block(0.09, 2.05, 0.14, -3.78, 2.25, 0.27, trim);
    block(0.09, 2.05, 0.14, -0.52, 2.25, 0.27, trim);
    block(0.08, 2.02, 0.14, -2.15, 2.25, 0.29, wood);
    block(3.35, 0.11, 0.15, -2.15, 3.31, 0.25, trim);
    // Deep window sill, pane dividers and warm interior shelf.
    block(3.58, 0.16, 0.38, -2.15, 1.02, 0.25, wood, true);
    block(0.055, 2.0, 0.09, -3.22, 2.25, 0.34, gold);
    block(0.055, 2.0, 0.09, -1.08, 2.25, 0.34, gold);
    block(3.0, 0.055, 0.08, -2.15, 2.62, 0.35, trim);
    // Door with inset panes and brass hardware.
    block(1.72, 3.52, 0.28, 2.15, 1.96, 0.03, darkWood);
    block(1.47, 3.25, 0.09, 2.15, 1.98, 0.2, wood);
    block(1.2, 1.58, 0.06, 2.15, 2.77, 0.27, glass);
    block(0.07, 1.55, 0.08, 2.15, 2.77, 0.33, trim);
    block(1.18, 0.07, 0.08, 2.15, 2.77, 0.34, trim);
    sphere(2.72, 1.55, 0.38, 0.075, 0.075, 0.075, gold);
    // Raised door panels, inset lower panel and brass kick plate.
    block(1.12, 1.15, 0.055, 2.15, 1.15, 0.29, darkWood, true);
    block(1.02, 0.045, 0.04, 2.15, 1.73, 0.34, gold);
    block(1.02, 0.045, 0.04, 2.15, 0.58, 0.34, gold);
    block(0.92, 0.08, 0.035, 2.15, 0.42, 0.36, gold, true);
    // Rounded canopy and individually segmented teal awning.
    block(8.55, 0.2, 0.78, 0, 4.0, 0.38, wood);
    for (let i = 0; i < 9; i++) {
      const panel = block(0.91, 0.18, 0.83, -3.64 + i * 0.91, 3.88, 0.53, i % 2 === 0 ? teal : material(0x08766f));
      panel.rotation.x = -0.12;
      const scallop = sphere(-3.64 + i * 0.91, 3.77, 0.92, 0.45, 0.16, 0.12, i % 2 === 0 ? teal : material(0x08766f));
    }
    // Layered roof shingles, fascia trim and rounded end caps.
    const tileMat = material(0x8d5638);
    for (let row = 0; row < 3; row++) {
      for (let col = 0; col < 13; col++) {
        const tile = new THREE.Mesh(new THREE.BoxGeometry(0.66, 0.075, 1.42), tileMat);
        tile.position.set(-3.9 + col * 0.65 + (row % 2) * 0.2, 5.44 - row * 0.09, -1.85 + row * 1.25);
        tile.rotation.z = 0.12; tile.castShadow = true; scene.add(tile);
      }
    }
    block(9.45, 0.22, 0.18, 0, 5.13, 2.0, darkWood, true);
    // Bread display counter with baked goods visible through glass.
    block(2.35, 1.32, 0.62, -2.12, 1.0, 0.58, wood);
    block(2.25, 0.82, 0.48, -2.12, 1.42, 0.93, glass);
    block(2.45, 0.14, 0.72, -2.12, 1.92, 0.58, trim);
    const loafMat = material(0xc77a35, 0.82);
    for (let i = 0; i < 4; i++) {
      const loaf = sphere(-2.82 + i * 0.46, 1.34, 1.02, 0.25, 0.17, 0.19, loafMat);
      loaf.rotation.z = -0.12;
      for (let cut = -1; cut <= 1; cut++) {
        const score = new THREE.Mesh(new THREE.BoxGeometry(0.025, 0.11, 0.012), material(0xf2c17c));
        score.position.set(loaf.position.x + cut * 0.075, 1.46, 1.19); score.rotation.z = -0.25; scene.add(score);
      }
    }
    // Rounded timber counter feet, drawer fronts and brass pulls.
    for (const x of [-2.95, -1.3]) {
      block(0.12, 0.34, 0.14, x, 0.28, 0.72, darkWood, true);
      sphere(x, 0.93, 0.91, 0.035, 0.035, 0.035, gold);
    }
    block(2.18, 0.06, 0.06, -2.12, 1.02, 0.91, gold);
    // Planters, leaves and soil.
    for (const x of [-4.45, 4.45]) {
      block(0.8, 0.62, 0.72, x, 0.48, 0.72, wood);
      for (let j = 0; j < 5; j++) {
        const leaf = new THREE.Mesh(new THREE.ConeGeometry(0.13, 1.05, 7), material(j % 2 ? 0x57945b : 0x79ad65));
        leaf.position.set(x + (j - 2) * 0.13, 1.35 + (j % 2) * 0.1, 0.7); leaf.rotation.z = (j - 2) * 0.22; leaf.castShadow = true; scene.add(leaf);
      }
    }
    // Foreground wheat field: stems and clustered golden kernels.
    const stalkMat = material(0x9d6c2d);
    const grainMat = material(0xe4b957, 0.56);
    for (let row = 0; row < 3; row++) {
      for (let i = 0; i < 15; i++) {
        const x = -6.1 + i * 0.87 + (row % 2) * 0.28;
        const z = 2.0 + row * 1.05;
        const height = 0.72 + (i % 4) * 0.12;
        const stem = new THREE.Mesh(new THREE.CylinderGeometry(0.018, 0.026, height, 6), stalkMat);
        stem.position.set(x, height / 2 - 0.02, z); stem.rotation.z = (i % 2 ? -0.13 : 0.13); stem.castShadow = true; scene.add(stem);
        for (let k = 0; k < 5; k++) {
          const kernel = sphere(x + (k % 2 ? 0.09 : -0.09), height - 0.12 - k * 0.105, z, 0.075, 0.12, 0.065, grainMat);
          kernel.rotation.z = k % 2 ? -0.38 : 0.38;
        }
      }
    }
    // Procedural woven-linen texture: real surface variation without external assets.
    const clothCanvas = document.createElement("canvas");
    clothCanvas.width = 256; clothCanvas.height = 256;
    const clothContext = clothCanvas.getContext("2d");
    if (clothContext) {
      clothContext.fillStyle = "#e7d4ae"; clothContext.fillRect(0, 0, 256, 256);
      for (let i = 0; i < 256; i += 4) {
        clothContext.strokeStyle = i % 8 === 0 ? "rgba(125,91,54,.17)" : "rgba(255,248,225,.24)";
        clothContext.lineWidth = 1;
        clothContext.beginPath(); clothContext.moveTo(i, 0); clothContext.lineTo(i, 256); clothContext.stroke();
        clothContext.beginPath(); clothContext.moveTo(0, i); clothContext.lineTo(256, i); clothContext.stroke();
      }
      for (let i = 0; i < 180; i++) {
        clothContext.fillStyle = i % 2 ? "rgba(126,92,55,.10)" : "rgba(255,255,255,.16)";
        clothContext.fillRect((i * 73) % 256, (i * 139) % 256, 2, 3);
      }
    }
    const clothTexture = new THREE.CanvasTexture(clothCanvas);
    clothTexture.colorSpace = THREE.SRGBColorSpace;
    clothTexture.wrapS = clothTexture.wrapT = THREE.RepeatWrapping;
    clothTexture.repeat.set(2, 1.4);
    const clothMaterial = new THREE.MeshStandardMaterial({ color: 0xffffff, map: clothTexture, roughness: 0.96, bumpMap: clothTexture, bumpScale: 0.035 });
    // Three-dimensional flour sacks with gathered cloth, stitched seams and stamped wheat marks.
    for (const x of [-3.7, 3.7]) {
      const sack = new THREE.Mesh(new THREE.CylinderGeometry(0.42, 0.55, 1.05, 32, 8), clothMaterial);
      sack.position.set(x, 0.53, 2.65); sack.castShadow = true; sack.receiveShadow = true; scene.add(sack);
      const gathered = new THREE.Mesh(new THREE.SphereGeometry(0.25, 24, 16), clothMaterial);
      gathered.scale.set(1, 0.7, 1); gathered.position.set(x, 1.06, 2.65); gathered.castShadow = true; scene.add(gathered);
      const tie = new THREE.Mesh(new THREE.TorusGeometry(0.2, 0.035, 8, 24), wood);
      tie.position.set(x, 1.02, 2.65); tie.rotation.x = Math.PI / 2; scene.add(tie);
      const seamPoints = [];
      for (let i = 0; i <= 12; i++) seamPoints.push(new THREE.Vector3(x + Math.cos(i / 12 * Math.PI * 2) * 0.48, 0.2 + i * 0.012, 2.65 + Math.sin(i / 12 * Math.PI * 2) * 0.48));
      const seam = new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(seamPoints), 36, 0.012, 5, false), material(0xb49a70));
      seam.castShadow = true; scene.add(seam);
      const stamp = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.28, 0.025), material(0xb48a53));
      stamp.position.set(x, 0.55, 3.17); scene.add(stamp);
      const wheatMark = new THREE.Mesh(new THREE.ConeGeometry(0.045, 0.19, 7), material(0xf3e2bf));
      wheatMark.position.set(x, 0.56, 3.19); wheatMark.rotation.z = 0.2; scene.add(wheatMark);
    }

    // Soft baked-clay paving slabs and subtle joints in the foreground.
    const paving = material(0xd5b47f);
    for (let row = 0; row < 4; row++) {
      for (let col = 0; col < 9; col++) {
        const slab = block(1.28, 0.055, 0.82, -5.15 + col * 1.3 + (row % 2) * 0.2, -0.015, 1.8 + row * 0.88, paving, true);
        slab.receiveShadow = true;
      }
    }

    const clock = new THREE.Clock();
    let frame = 0;
    const animate = () => {
      frame = window.requestAnimationFrame(animate);
      const t = clock.getElapsedTime();
      scene.rotation.y = Math.sin(t * 0.22) * 0.025;
      renderer.render(scene, camera);
    };
    animate();

    const resize = () => {
      if (!root.isConnected) return;
      const w = Math.max(1, root.clientWidth), h = Math.max(1, root.clientHeight);
      camera.aspect = w / h; camera.updateProjectionMatrix(); renderer.setSize(w, h);
    };
    const observer = new ResizeObserver(resize);
    observer.observe(root);
    return () => {
      window.cancelAnimationFrame(frame);
      observer.disconnect();
      scene.traverse((object) => {
        if (object instanceof THREE.Mesh) {
          object.geometry.dispose();
          const mats = Array.isArray(object.material) ? object.material : [object.material];
          mats.forEach((m) => m.dispose());
        }
      });
      renderer.dispose();
      renderer.domElement.remove();
    };
  }, []);

  return (
    <div className="yb-loading-art yb-loading-art-3d" ref={host} role="img" aria-label="Panadería tridimensional con fachada, trigo y sacos de harina">
      <div className="yb-3d-sign"><span>PAN RECIÉN HECHO</span></div>
      <span className="yb-art-glow" />
    </div>
  );
}
