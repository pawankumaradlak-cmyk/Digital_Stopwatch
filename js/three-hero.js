// Hero Section 3D Scene (Floating Stopwatch, Rotating PCB, Orbiting ICs)
(function() {
  const container = document.getElementById('hero-3d-canvas');
  if (!container || typeof THREE === 'undefined') return;

  const scene = new THREE.Scene();
  scene.fog = new THREE.FogExp2(0x030611, 0.035);

  const camera = new THREE.PerspectiveCamera(45, container.clientWidth / container.clientHeight, 0.1, 100);
  camera.position.set(0, 0, 11);

  const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
  renderer.setSize(container.clientWidth, container.clientHeight);
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  container.appendChild(renderer.domElement);

  // Lighting
  const ambientLight = new THREE.AmbientLight(0x102040, 1.8);
  scene.add(ambientLight);

  const dirLight = new THREE.DirectionalLight(0xffffff, 1.2);
  dirLight.position.set(5, 10, 8);
  dirLight.castShadow = true;
  scene.add(dirLight);

  const cyanPoint = new THREE.PointLight(0x00f3ff, 3, 20);
  cyanPoint.position.set(-3, 2, 4);
  scene.add(cyanPoint);

  const bluePoint = new THREE.PointLight(0x0066ff, 3, 20);
  bluePoint.position.set(4, -3, 3);
  scene.add(bluePoint);

  // Main Group
  const heroGroup = new THREE.Group();
  scene.add(heroGroup);

  // 1. Rotating Circuit Board Background
  const pcbGeo = new THREE.CylinderGeometry(5.2, 5.2, 0.15, 64);
  const pcbMat = new THREE.MeshStandardMaterial({
    color: 0x071a2e,
    metalness: 0.85,
    roughness: 0.25,
    wireframe: false
  });
  const pcbMesh = new THREE.Mesh(pcbGeo, pcbMat);
  pcbMesh.rotation.x = Math.PI / 2.2;
  pcbMesh.position.set(0, 0, -2.5);
  heroGroup.add(pcbMesh);

  // PCB Circuit Ring & Tracks
  const ringGeo = new THREE.RingGeometry(3.5, 4.8, 48);
  const ringMat = new THREE.MeshBasicMaterial({
    color: 0x00f3ff,
    wireframe: true,
    transparent: true,
    opacity: 0.25
  });
  const ringMesh = new THREE.Mesh(ringGeo, ringMat);
  ringMesh.position.z = 0.08;
  pcbMesh.add(ringMesh);

  // 2. Realistic Floating 3D Stopwatch Model
  const stopwatchGroup = new THREE.Group();
  heroGroup.add(stopwatchGroup);

  // Chassis Body
  const bodyGeo = new THREE.BoxGeometry(4.8, 3.2, 0.9);
  const bodyMat = new THREE.MeshStandardMaterial({
    color: 0x0a1426,
    metalness: 0.9,
    roughness: 0.2,
    emissive: 0x020814
  });
  const bodyMesh = new THREE.Mesh(bodyGeo, bodyMat);
  bodyMesh.castShadow = true;
  stopwatchGroup.add(bodyMesh);

  // Metallic Bezel Outer Trim
  const bezelGeo = new THREE.BoxGeometry(4.4, 2.8, 0.2);
  const bezelMat = new THREE.MeshStandardMaterial({
    color: 0x182c4d,
    metalness: 0.95,
    roughness: 0.15
  });
  const bezelMesh = new THREE.Mesh(bezelGeo, bezelMat);
  bezelMesh.position.z = 0.46;
  stopwatchGroup.add(bezelMesh);

  // Beveled Glass Display Screen
  const screenGeo = new THREE.PlaneGeometry(3.9, 2.2);
  // Dynamic Canvas Texture for 7-Segment in 3D
  const displayCanvas = document.createElement('canvas');
  displayCanvas.width = 512;
  displayCanvas.height = 256;
  const dCtx = displayCanvas.getContext('2d');
  const displayTexture = new THREE.CanvasTexture(displayCanvas);

  const screenMat = new THREE.MeshStandardMaterial({
    map: displayTexture,
    emissive: 0x00f3ff,
    emissiveMap: displayTexture,
    emissiveIntensity: 0.9,
    roughness: 0.1,
    metalness: 0.3
  });
  const screenMesh = new THREE.Mesh(screenGeo, screenMat);
  screenMesh.position.z = 0.57;
  stopwatchGroup.add(screenMesh);

  // 3D Pushbuttons on top of stopwatch
  const btnStartGeo = new THREE.CylinderGeometry(0.24, 0.24, 0.4, 24);
  const btnStartMat = new THREE.MeshStandardMaterial({ color: 0x00ff9d, metalness: 0.7, roughness: 0.3 });
  const btnStartMesh = new THREE.Mesh(btnStartGeo, btnStartMat);
  btnStartMesh.position.set(-1.2, 1.7, 0);
  stopwatchGroup.add(btnStartMesh);

  const btnStopGeo = new THREE.CylinderGeometry(0.24, 0.24, 0.4, 24);
  const btnStopMat = new THREE.MeshStandardMaterial({ color: 0xff3366, metalness: 0.7, roughness: 0.3 });
  const btnStopMesh = new THREE.Mesh(btnStopGeo, btnStopMat);
  btnStopMesh.position.set(0, 1.7, 0);
  stopwatchGroup.add(btnStopMesh);

  const btnResetGeo = new THREE.CylinderGeometry(0.24, 0.24, 0.4, 24);
  const btnResetMat = new THREE.MeshStandardMaterial({ color: 0x00f3ff, metalness: 0.7, roughness: 0.3 });
  const btnResetMesh = new THREE.Mesh(btnResetGeo, btnResetMat);
  btnResetMesh.position.set(1.2, 1.7, 0);
  stopwatchGroup.add(btnResetMesh);

  // Render 7-Segment to Canvas Texture
  function update3DDisplay(text = "00:00") {
    dCtx.fillStyle = '#020612';
    dCtx.fillRect(0, 0, 512, 256);

    // Inner glow border
    dCtx.strokeStyle = 'rgba(0, 243, 255, 0.3)';
    dCtx.lineWidth = 4;
    dCtx.strokeRect(10, 10, 492, 236);

    // Header label
    dCtx.font = '16px "JetBrains Mono", monospace';
    dCtx.fillStyle = '#00f3ff';
    dCtx.fillText('MM : SS DIGITAL STOPWATCH', 120, 40);

    // Digits
    dCtx.font = 'bold 96px "Orbitron", monospace';
    dCtx.fillStyle = '#00f3ff';
    dCtx.shadowColor = '#00f3ff';
    dCtx.shadowBlur = 18;
    dCtx.textAlign = 'center';
    dCtx.fillText(text, 256, 150);
    dCtx.shadowBlur = 0;

    // Subtext status
    dCtx.font = '14px "JetBrains Mono", monospace';
    dCtx.fillStyle = '#38bdf8';
    dCtx.fillText('LOGIC GATES CORE • 1.05 Hz CLOCK', 256, 210);

    displayTexture.needsUpdate = true;
  }
  update3DDisplay("00:00");

  // Subscribe to stopwatch engine
  if (window.stopwatchEngine) {
    window.stopwatchEngine.subscribe(data => {
      update3DDisplay(data.formatted);
    });
  }

  // 3. Orbiting 3D IC Chips (NE555, CD4518, CD4081, CD4011, CD4511)
  const icChips = [];
  const chipNames = ['NE555', 'CD4518', 'CD4081', 'CD4011', 'CD4511'];
  
  function createICMesh(name) {
    const group = new THREE.Group();
    // IC Body (Epoxy plastic package)
    const icGeo = new THREE.BoxGeometry(1.2, 0.6, 0.28);
    const icMat = new THREE.MeshStandardMaterial({
      color: 0x121620,
      metalness: 0.6,
      roughness: 0.4
    });
    const icBody = new THREE.Mesh(icGeo, icMat);
    group.add(icBody);

    // Pins (Metallic leads)
    const pinGeo = new THREE.BoxGeometry(0.08, 0.16, 0.04);
    const pinMat = new THREE.MeshStandardMaterial({ color: 0xdde6ed, metalness: 0.95, roughness: 0.1 });
    for (let p = -4; p <= 4; p += 2) {
      const pinL = new THREE.Mesh(pinGeo, pinMat);
      pinL.position.set(p * 0.12, 0.36, -0.05);
      group.add(pinL);

      const pinR = new THREE.Mesh(pinGeo, pinMat);
      pinR.position.set(p * 0.12, -0.36, -0.05);
      group.add(pinR);
    }
    return group;
  }

  chipNames.forEach((name, i) => {
    const ic = createICMesh(name);
    const angle = (i / chipNames.length) * Math.PI * 2;
    const radius = 4.2;
    ic.position.set(Math.cos(angle) * radius, Math.sin(angle) * (radius * 0.55), Math.sin(angle) * 1.5);
    ic.userData = { angle, radius, speed: 0.005 + (i % 2) * 0.002, yOffset: (i - 2) * 0.5 };
    heroGroup.add(ic);
    icChips.push(ic);
  });

  // 4. Subtle Particles Field
  const particleCount = 120;
  const partGeo = new THREE.BufferGeometry();
  const partPositions = new Float32Array(particleCount * 3);
  for (let i = 0; i < particleCount * 3; i += 3) {
    partPositions[i] = (Math.random() - 0.5) * 16;
    partPositions[i + 1] = (Math.random() - 0.5) * 12;
    partPositions[i + 2] = (Math.random() - 0.5) * 10;
  }
  partGeo.setAttribute('position', new THREE.BufferAttribute(partPositions, 3));
  const partMat = new THREE.PointsMaterial({
    color: 0x00f3ff,
    size: 0.07,
    transparent: true,
    opacity: 0.6
  });
  const particles = new THREE.Points(partGeo, partMat);
  scene.add(particles);

  // Mouse Parallax
  let mouseX = 0, mouseY = 0;
  let targetX = 0, targetY = 0;
  window.addEventListener('mousemove', (e) => {
    mouseX = (e.clientX / window.innerWidth) * 2 - 1;
    mouseY = -(e.clientY / window.innerHeight) * 2 + 1;
  });

  // Animation Loop
  let clock = new THREE.Clock();

  function animate() {
    requestAnimationFrame(animate);
    const elapsedTime = clock.getElapsedTime();

    // Smooth camera tilt
    targetX += (mouseX * 0.8 - targetX) * 0.05;
    targetY += (mouseY * 0.5 - targetY) * 0.05;
    camera.position.x = targetX * 1.5;
    camera.position.y = targetY * 1.0;
    camera.lookAt(0, 0, 0);

    // Floating animation of stopwatch
    stopwatchGroup.position.y = Math.sin(elapsedTime * 1.5) * 0.18;
    stopwatchGroup.rotation.y = Math.sin(elapsedTime * 0.8) * 0.12;
    stopwatchGroup.rotation.x = Math.cos(elapsedTime * 0.6) * 0.08;

    // Rotate circuit board
    pcbMesh.rotation.z += 0.003;

    // Orbit IC Chips
    icChips.forEach(ic => {
      ic.userData.angle += ic.userData.speed;
      const a = ic.userData.angle;
      const r = ic.userData.radius;
      ic.position.x = Math.cos(a) * r;
      ic.position.y = Math.sin(a) * (r * 0.45) + Math.sin(elapsedTime + a) * 0.2;
      ic.position.z = Math.sin(a) * 1.8;
      ic.rotation.x += 0.01;
      ic.rotation.y += 0.015;
    });

    particles.rotation.y += 0.0008;

    renderer.render(scene, camera);
  }
  animate();

  // Resize Handling
  function onResize() {
    if (!container) return;
    camera.aspect = container.clientWidth / container.clientHeight;
    camera.updateProjectionMatrix();
    renderer.setSize(container.clientWidth, container.clientHeight);
  }
  window.addEventListener('resize', onResize);
})();
