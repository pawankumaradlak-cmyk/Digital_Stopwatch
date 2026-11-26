// Section 11: 3D Conceptual Hardware Breadboard Prototype
(function() {
  const container = document.getElementById('breadboard-canvas');
  if (!container || typeof THREE === 'undefined') return;

  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(38, container.clientWidth / container.clientHeight, 0.1, 100);
  camera.position.set(0, 10, 12);

  const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
  renderer.setSize(container.clientWidth, container.clientHeight);
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
  renderer.shadowMap.enabled = true;
  container.appendChild(renderer.domElement);

  let controls;
  if (typeof THREE.OrbitControls !== 'undefined') {
    controls = new THREE.OrbitControls(camera, renderer.domElement);
    controls.enableDamping = true;
    controls.dampingFactor = 0.05;
    controls.maxPolarAngle = Math.PI / 2.1;
    controls.minDistance = 6;
    controls.maxDistance = 22;
  }

  // Lighting
  const ambLight = new THREE.AmbientLight(0x102040, 2.0);
  scene.add(ambLight);

  const dirLight = new THREE.DirectionalLight(0xffffff, 1.6);
  dirLight.position.set(8, 14, 10);
  dirLight.castShadow = true;
  scene.add(dirLight);

  const cyanLight = new THREE.PointLight(0x00f3ff, 2.2, 16);
  cyanLight.position.set(0, 4, 2);
  scene.add(cyanLight);

  const bbGroup = new THREE.Group();
  scene.add(bbGroup);

  // 1. Breadboard Plastic Body
  const boardLength = 14.0;
  const boardWidth = 6.8;
  const boardThickness = 0.55;

  const boardGeo = new THREE.BoxGeometry(boardLength, boardThickness, boardWidth);
  const boardMat = new THREE.MeshStandardMaterial({
    color: 0x111c33,
    roughness: 0.4,
    metalness: 0.3
  });
  const board = new THREE.Mesh(boardGeo, boardMat);
  board.receiveShadow = true;
  bbGroup.add(board);

  // Power Bus Red and Blue Lines
  const railGeo = new THREE.BoxGeometry(boardLength * 0.94, 0.02, 0.08);
  const redMat = new THREE.MeshBasicMaterial({ color: 0xff3366 });
  const blueMat = new THREE.MeshBasicMaterial({ color: 0x0077ff });

  // Top rails (+5V and GND)
  const topRed = new THREE.Mesh(railGeo, redMat);
  topRed.position.set(0, boardThickness / 2 + 0.01, -boardWidth / 2 + 0.3);
  bbGroup.add(topRed);

  const topBlue = new THREE.Mesh(railGeo, blueMat);
  topBlue.position.set(0, boardThickness / 2 + 0.01, -boardWidth / 2 + 0.6);
  bbGroup.add(topBlue);

  // Bottom rails (+5V and GND)
  const botBlue = new THREE.Mesh(railGeo, blueMat);
  botBlue.position.set(0, boardThickness / 2 + 0.01, boardWidth / 2 - 0.6);
  bbGroup.add(botBlue);

  const botRed = new THREE.Mesh(railGeo, redMat);
  botRed.position.set(0, boardThickness / 2 + 0.01, boardWidth / 2 - 0.3);
  bbGroup.add(botRed);

  // Center Trough Divider
  const troughGeo = new THREE.BoxGeometry(boardLength * 0.95, 0.04, 0.35);
  const troughMat = new THREE.MeshStandardMaterial({ color: 0x060c1a });
  const trough = new THREE.Mesh(troughGeo, troughMat);
  trough.position.set(0, boardThickness / 2 + 0.01, 0);
  bbGroup.add(trough);

  // 2. DIP IC Chips seated across center trough
  const icGroup = new THREE.Group();
  bbGroup.add(icGroup);

  const icChipsConfig = [
    { name: 'NE555', x: -5.4, pins: 8, color: 0x18243b },
    { name: 'CD4011', x: -3.5, pins: 14, color: 0x18243b },
    { name: 'CD4518 (Sec)', x: -1.2, pins: 16, color: 0x18243b },
    { name: 'CD4081', x: 1.2, pins: 14, color: 0x18243b },
    { name: 'CD4518 (Min)', x: 3.4, pins: 16, color: 0x18243b },
    { name: 'CD4511 (x4)', x: 5.6, pins: 16, color: 0x18243b }
  ];

  icChipsConfig.forEach(cfg => {
    const len = (cfg.pins / 2) * 0.36;
    const body = new THREE.Mesh(
      new THREE.BoxGeometry(len, 0.35, 0.95),
      new THREE.MeshStandardMaterial({ color: cfg.color, metalness: 0.8, roughness: 0.25 })
    );
    body.position.set(cfg.x, boardThickness / 2 + 0.22, 0);
    body.castShadow = true;
    icGroup.add(body);

    // Label
    const cvs = document.createElement('canvas');
    cvs.width = 128;
    cvs.height = 64;
    const ctx = cvs.getContext('2d');
    ctx.fillStyle = '#18243b';
    ctx.fillRect(0, 0, 128, 64);
    ctx.font = 'bold 20px "Orbitron", monospace';
    ctx.fillStyle = '#00f3ff';
    ctx.textAlign = 'center';
    ctx.fillText(cfg.name, 64, 40);

    const tex = new THREE.CanvasTexture(cvs);
    const pMat = new THREE.MeshBasicMaterial({ map: tex });
    const lbl = new THREE.Mesh(new THREE.PlaneGeometry(len * 0.85, 0.7), pMat);
    lbl.rotation.x = -Math.PI / 2;
    lbl.position.set(cfg.x, boardThickness / 2 + 0.40, 0);
    icGroup.add(lbl);
  });

  // 3. Four 7-Segment Displays on top breadboard region
  const dispGroup = new THREE.Group();
  bbGroup.add(dispGroup);

  for (let i = 0; i < 4; i++) {
    const dX = -2.4 + i * 1.6;
    const dMesh = new THREE.Mesh(
      new THREE.BoxGeometry(1.2, 0.5, 1.6),
      new THREE.MeshStandardMaterial({ color: 0x050a16, metalness: 0.9, roughness: 0.2 })
    );
    dMesh.position.set(dX, boardThickness / 2 + 0.3, -2.0);
    dispGroup.add(dMesh);

    // Glowing face
    const fMat = new THREE.MeshStandardMaterial({
      color: 0x00f3ff,
      emissive: 0x00f3ff,
      emissiveIntensity: 0.7,
      roughness: 0.2
    });
    const face = new THREE.Mesh(new THREE.PlaneGeometry(1.0, 1.4), fMat);
    face.rotation.x = -Math.PI / 2;
    face.position.set(dX, boardThickness / 2 + 0.56, -2.0);
    dispGroup.add(face);
  }

  // 4. Color-Coded 3D Curved Jumper Wires
  const wireGroup = new THREE.Group();
  bbGroup.add(wireGroup);

  function makeCurvedWire(p1, p2, colorHex) {
    const midX = (p1.x + p2.x) / 2;
    const midZ = (p1.z + p2.z) / 2;
    const height = Math.max(0.6, Math.hypot(p2.x - p1.x, p2.z - p1.z) * 0.25);

    const curve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(p1.x, p1.y, p1.z),
      new THREE.Vector3(midX, p1.y + height, midZ),
      new THREE.Vector3(p2.x, p2.y, p2.z)
    ]);

    const geo = new THREE.TubeGeometry(curve, 20, 0.04, 8, false);
    const mat = new THREE.MeshStandardMaterial({ color: colorHex, roughness: 0.3, metalness: 0.4 });
    return new THREE.Mesh(geo, mat);
  }

  const wireDefs = [
    // VCC Power jumpers (Red)
    { p1: {x: -6.0, y: 0.3, z: -2.8}, p2: {x: -5.4, y: 0.3, z: -0.8}, color: 0xff3366 },
    { p1: {x: -4.0, y: 0.3, z: -2.8}, p2: {x: -3.5, y: 0.3, z: -0.8}, color: 0xff3366 },
    { p1: {x: -1.8, y: 0.3, z: -2.8}, p2: {x: -1.2, y: 0.3, z: -0.8}, color: 0xff3366 },
    { p1: {x: 2.8, y: 0.3, z: -2.8}, p2: {x: 3.4, y: 0.3, z: -0.8}, color: 0xff3366 },
    // GND Power jumpers (Blue)
    { p1: {x: -5.4, y: 0.3, z: 0.8}, p2: {x: -5.4, y: 0.3, z: 2.8}, color: 0x0077ff },
    { p1: {x: -3.5, y: 0.3, z: 0.8}, p2: {x: -3.5, y: 0.3, z: 2.8}, color: 0x0077ff },
    { p1: {x: -1.2, y: 0.3, z: 0.8}, p2: {x: -1.2, y: 0.3, z: 2.8}, color: 0x0077ff },
    // Signal Bus jumpers (Cyan)
    { p1: {x: -5.1, y: 0.3, z: 0.6}, p2: {x: -3.8, y: 0.3, z: 0.6}, color: 0x00f3ff }, // 555 Out to Latch
    { p1: {x: -3.2, y: 0.3, z: 0.6}, p2: {x: -1.5, y: 0.3, z: 0.6}, color: 0x00f3ff }, // Gated Clock to Sec
    { p1: {x: -0.8, y: 0.3, z: 0.6}, p2: {x: 0.8, y: 0.3, z: 0.6}, color: 0x00f3ff },  // Mod-6 to AND Gate
    { p1: {x: 1.6, y: 0.3, z: 0.6}, p2: {x: 3.0, y: 0.3, z: 0.6}, color: 0x00f3ff },  // AND Out to Min Clock
    // Reset Line (Amber)
    { p1: {x: 1.5, y: 0.3, z: -0.6}, p2: {x: -1.0, y: 0.3, z: -0.6}, color: 0xffaa00 }
  ];

  wireDefs.forEach(w => {
    wireGroup.add(makeCurvedWire(w.p1, w.p2, w.color));
  });

  // Layer filter controls
  window.filterBreadboardLayer = function(layer) {
    if (layer === 'all') {
      icGroup.visible = true;
      dispGroup.visible = true;
      wireGroup.visible = true;
    } else if (layer === 'power') {
      icGroup.visible = false;
      dispGroup.visible = false;
      wireGroup.visible = true;
    } else if (layer === 'logic') {
      icGroup.visible = true;
      dispGroup.visible = true;
      wireGroup.visible = false;
    } else if (layer === 'wires') {
      icGroup.visible = false;
      dispGroup.visible = false;
      wireGroup.visible = true;
    }
  };

  // Render loop
  function animate() {
    requestAnimationFrame(animate);
    if (controls) controls.update();
    renderer.render(scene, camera);
  }
  animate();

  function onResize() {
    if (!container) return;
    camera.aspect = container.clientWidth / container.clientHeight;
    camera.updateProjectionMatrix();
    renderer.setSize(container.clientWidth, container.clientHeight);
  }
  window.addEventListener('resize', onResize);
})();
