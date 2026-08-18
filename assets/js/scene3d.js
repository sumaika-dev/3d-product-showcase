// Interactive 3D headphone model — procedural geometry, no external assets required.
import * as THREE from 'three';

const canvas = document.getElementById('scene3d-canvas');
if (canvas) {
  const scene = new THREE.Scene();

  const camera = new THREE.PerspectiveCamera(38, 1, 0.1, 100);
  camera.position.set(0, 0.15, 5.2);

  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));

  // Lighting — warm key light + cool fill, matching the studio-hardware palette
  scene.add(new THREE.AmbientLight(0xffffff, 0.55));

  const key = new THREE.DirectionalLight(0xffe0b0, 1.4);
  key.position.set(3, 4, 5);
  scene.add(key);

  const rim = new THREE.DirectionalLight(0x9fd9c2, 0.8);
  rim.position.set(-4, -2, -3);
  scene.add(rim);

  const fill = new THREE.PointLight(0xe0a458, 0.6, 20);
  fill.position.set(-2, 1, 3);
  scene.add(fill);

  // ---- Build the headphone out of primitives ----
  const rig = new THREE.Group();
  scene.add(rig);

  let bodyMaterial = new THREE.MeshStandardMaterial({
    color: 0x17130f,
    metalness: 0.35,
    roughness: 0.42,
  });

  const accentMaterial = new THREE.MeshStandardMaterial({
    color: 0xe0a458,
    metalness: 0.6,
    roughness: 0.3,
  });

  const cushionMaterial = new THREE.MeshStandardMaterial({
    color: 0x0c0a08,
    metalness: 0.05,
    roughness: 0.9,
  });

  // Headband — a partial torus arcing over the top
  const headband = new THREE.Mesh(
    new THREE.TorusGeometry(1.55, 0.09, 24, 64, Math.PI * 1.05),
    bodyMaterial
  );
  headband.rotation.z = Math.PI / 2 + (Math.PI - Math.PI * 1.05) / 2;
  headband.position.y = 0.15;
  rig.add(headband);

  // Slim accent strip along the headband
  const headbandAccent = new THREE.Mesh(
    new THREE.TorusGeometry(1.55, 0.02, 8, 64, Math.PI * 1.05),
    accentMaterial
  );
  headbandAccent.rotation.copy(headband.rotation);
  headbandAccent.position.copy(headband.position);
  headbandAccent.position.z = 0.09;
  rig.add(headbandAccent);

  function buildEarCup(sideSign) {
    const cup = new THREE.Group();

    // Yoke connecting headband to the cup
    const yoke = new THREE.Mesh(
      new THREE.CapsuleGeometry(0.055, 0.55, 4, 8),
      bodyMaterial
    );
    yoke.position.set(sideSign * 1.5, -0.35, 0);
    cup.add(yoke);

    // Outer housing
    const housing = new THREE.Mesh(
      new THREE.CylinderGeometry(0.62, 0.62, 0.42, 32),
      bodyMaterial
    );
    housing.rotation.z = Math.PI / 2;
    housing.position.set(sideSign * 1.62, -0.62, 0);
    cup.add(housing);

    // Accent ring on the housing face (visible "dial" detail)
    const ring = new THREE.Mesh(
      new THREE.TorusGeometry(0.5, 0.03, 12, 40),
      accentMaterial
    );
    ring.rotation.y = Math.PI / 2;
    ring.position.set(sideSign * (1.62 + sideSign * 0.21), -0.62, 0);
    cup.add(ring);

    // Ear cushion (inner face)
    const cushion = new THREE.Mesh(
      new THREE.TorusGeometry(0.47, 0.16, 20, 40),
      cushionMaterial
    );
    cushion.rotation.y = Math.PI / 2;
    cushion.position.set(sideSign * (1.62 - sideSign * 0.22), -0.62, 0);
    cup.add(cushion);

    return cup;
  }

  rig.add(buildEarCup(-1));
  rig.add(buildEarCup(1));

  rig.rotation.x = 0.08;
  rig.rotation.y = 0.5;

  // ---- Resize handling ----
  function resize() {
    const rect = canvas.getBoundingClientRect();
    const w = Math.max(rect.width, 1);
    const h = Math.max(rect.height, 1);
    renderer.setSize(w, h, false);
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
  }
  window.addEventListener('resize', resize);
  resize();

  // ---- Drag-to-rotate ----
  let isDragging = false;
  let lastX = 0;
  let lastY = 0;
  let velocityY = 0.0022;
  let userInteracted = false;

  function pointerDown(x, y) {
    isDragging = true;
    userInteracted = true;
    lastX = x;
    lastY = y;
  }
  function pointerMove(x, y) {
    if (!isDragging) return;
    const dx = x - lastX;
    const dy = y - lastY;
    rig.rotation.y += dx * 0.008;
    rig.rotation.x += dy * 0.006;
    rig.rotation.x = Math.max(-0.6, Math.min(0.6, rig.rotation.x));
    velocityY = dx * 0.0006;
    lastX = x;
    lastY = y;
  }
  function pointerUp() {
    isDragging = false;
  }

  canvas.addEventListener('pointerdown', (e) => { canvas.setPointerCapture(e.pointerId); pointerDown(e.clientX, e.clientY); });
  canvas.addEventListener('pointermove', (e) => pointerMove(e.clientX, e.clientY));
  window.addEventListener('pointerup', pointerUp);

  canvas.addEventListener('touchstart', (e) => { const t = e.touches[0]; pointerDown(t.clientX, t.clientY); }, { passive: true });
  canvas.addEventListener('touchmove', (e) => { const t = e.touches[0]; pointerMove(t.clientX, t.clientY); }, { passive: true });
  canvas.addEventListener('touchend', pointerUp);

  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  function animate() {
    requestAnimationFrame(animate);
    if (!isDragging) {
      const spin = reducedMotion ? 0 : (userInteracted ? velocityY * 0.96 : 0.0026);
      rig.rotation.y += spin;
      if (userInteracted) velocityY *= 0.96;
    }
    renderer.render(scene, camera);
  }
  animate();

  // Expose a recolor hook for the color picker in main.js
  window.__auraSetColor = function (hex) {
    const c = new THREE.Color(hex);
    bodyMaterial.color.copy(c);
    // Keep cushions dark regardless of shell color; brighten accent contrast
    if (c.getHSL({}).l > 0.65) {
      accentMaterial.color.set(0x17130f);
    } else {
      accentMaterial.color.set(0xe0a458);
    }
  };
}
