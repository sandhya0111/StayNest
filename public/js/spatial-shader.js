(() => {
  'use strict';

  const container = document.getElementById('threeHeroCanvas');
  if (!container || typeof THREE === 'undefined') return;

  const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(45, 1, 0.1, 100);
  camera.position.z = 3.2;

  const renderer = new THREE.WebGLRenderer({ alpha: true, antialias: true, powerPreference: 'high-performance' });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
  container.appendChild(renderer.domElement);

  // Outer architectural wireframe globe
  const sphereGeo = new THREE.IcosahedronGeometry(1.12, 3);
  const wireMat = new THREE.MeshBasicMaterial({
    color: 0xc89b54,
    wireframe: true,
    transparent: true,
    opacity: 0.22,
  });
  const wireGlobe = new THREE.Mesh(sphereGeo, wireMat);
  scene.add(wireGlobe);

  // Glowing destination particle shell
  const count = 520;
  const positions = new Float32Array(count * 3);
  const colors = new Float32Array(count * 3);
  const c1 = new THREE.Color(0xe84838); // vermilion
  const c2 = new THREE.Color(0xc89b54); // champagne gold
  const c3 = new THREE.Color(0xfaf8f5); // ivory

  for (let i = 0; i < count; i++) {
    const phi = Math.acos(1 - (2 * (i + 0.5)) / count);
    const theta = Math.PI * (1 + Math.sqrt(5)) * i;
    const r = 1.16 + (i % 5 === 0 ? 0.08 : 0);
    positions[i * 3] = r * Math.sin(phi) * Math.cos(theta);
    positions[i * 3 + 1] = r * Math.cos(phi);
    positions[i * 3 + 2] = r * Math.sin(phi) * Math.sin(theta);

    const pick = i % 7 === 0 ? c1 : i % 3 === 0 ? c2 : c3;
    colors[i * 3] = pick.r;
    colors[i * 3 + 1] = pick.g;
    colors[i * 3 + 2] = pick.b;
  }

  const ptsGeo = new THREE.BufferGeometry();
  ptsGeo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
  ptsGeo.setAttribute('color', new THREE.BufferAttribute(colors, 3));

  const ptsMat = new THREE.PointsMaterial({
    size: 0.036,
    vertexColors: true,
    transparent: true,
    opacity: 0.9,
  });
  const pointsMesh = new THREE.Points(ptsGeo, ptsMat);
  scene.add(pointsMesh);

  // Tilted orbital ring
  const ringGeo = new THREE.TorusGeometry(1.48, 0.008, 8, 96);
  const ringMat = new THREE.MeshBasicMaterial({
    color: 0xe84838,
    transparent: true,
    opacity: 0.45,
  });
  const orbitalRing = new THREE.Mesh(ringGeo, ringMat);
  orbitalRing.rotation.x = Math.PI / 2.6;
  orbitalRing.rotation.y = 0.35;
  scene.add(orbitalRing);

  let targetRotX = 0.15;
  let targetRotY = 0;

  container.addEventListener(
    'pointermove',
    (e) => {
      const rect = container.getBoundingClientRect();
      const nx = (e.clientX - rect.left) / Math.max(rect.width, 1) - 0.5;
      const ny = (e.clientY - rect.top) / Math.max(rect.height, 1) - 0.5;
      targetRotY = nx * 0.9;
      targetRotX = 0.15 + ny * 0.6;
    },
    { passive: true }
  );

  function resize() {
    const w = Math.max(container.clientWidth, 240);
    const h = Math.max(container.clientHeight, 240);
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
    renderer.setSize(w, h, false);
  }

  resize();
  window.addEventListener('resize', resize, { passive: true });

  let baseSpin = 0;
  function animate() {
    if (!prefersReducedMotion) {
      baseSpin += 0.0032;
    }
    wireGlobe.rotation.y = baseSpin + targetRotY;
    wireGlobe.rotation.x += (targetRotX - wireGlobe.rotation.x) * 0.05;
    pointsMesh.rotation.y = wireGlobe.rotation.y;
    pointsMesh.rotation.x = wireGlobe.rotation.x;
    orbitalRing.rotation.z += prefersReducedMotion ? 0 : 0.004;

    renderer.render(scene, camera);
    if (!prefersReducedMotion) {
      requestAnimationFrame(animate);
    }
  }

  animate();
})();
