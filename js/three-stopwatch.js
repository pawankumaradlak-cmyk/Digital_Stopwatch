// Section 3: Interactive 3D Stopwatch Canvas
(function() {
  const container = document.getElementById('stopwatch-3d-canvas');
  if (!container || typeof THREE === 'undefined') return;

  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(40, container.clientWidth / container.clientHeight, 0.1, 100);
  camera.position.set(0, 1.2, 7.5);

  const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
  renderer.setSize(container.clientWidth, container.clientHeight);
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
  renderer.shadowMap.enabled = true;
  container.appendChild(renderer.domElement);

  // OrbitControls if available
  let controls;
  if (typeof THREE.OrbitControls !== 'undefined') {
    controls = new THREE.OrbitControls(camera, renderer.domElement);
    controls.enableDamping = true;
    controls.dampingFactor = 0.05;
    controls.maxPolarAngle = Math.PI / 1.7;
    controls.minDistance = 4;
    controls.maxDistance = 12;
  }

  // Lights
  const ambientLight = new THREE.AmbientLight(0x0e1c36, 2.0);
  scene.add(ambientLight);

  const dirLight = new THREE.DirectionalLight(0xffffff, 1.4);
  dirLight.position.set(4, 8, 6);
  scene.add(dirLight);

  const cyanLight = new THREE.PointLight(0x00f3ff, 2.5, 12);
  cyanLight.position.set(0, 0, 3.5);
  scene.add(cyanLight);

  // Stopwatch 3D Object Group
  const swGroup = new THREE.Group();
  scene.add(swGroup);

  // 1. Heavy Ruggedized Beveled Casing
  const caseGeo = new THREE.CylinderGeometry(2.8, 3.0, 0.8, 48);
  const caseMat = new THREE.MeshStandardMaterial({
    color: 0x091322,
    metalness: 0.9,
    roughness: 0.25
  });
  const caseMesh = new THREE.Mesh(caseGeo, caseMat);
  caseMesh.rotation.x = Math.PI / 2;
  swGroup.add(caseMesh);

  // Outer Cyan Accent Ring
  const ringGeo = new THREE.TorusGeometry(2.95, 0.08, 16, 64);
  const ringMat = new THREE.MeshStandardMaterial({
    color: 0x00f3ff,
    emissive: 0x00f3ff,
    emissiveIntensity: 0.8,
    roughness: 0.2
  });
  const ringMesh = new THREE.Mesh(ringGeo, ringMat);
  ringMesh.position.z = 0.38;
  swGroup.add(ringMesh);

  // Display Screen
  const screenGeo = new THREE.PlaneGeometry(4.2, 2.4);
  const dCanvas = document.createElement('canvas');
  dCanvas.width = 512;
  dCanvas.height = 256;
  const dCtx = dCanvas.getContext('2d');
  const dTexture = new THREE.CanvasTexture(dCanvas);

  const screenMat = new THREE.MeshStandardMaterial({
    map: dTexture,
    emissive: 0x00f3ff,
    emissiveMap: dTexture,
    emissiveIntensity: 0.95,
    roughness: 0.1
  });
  const screenMesh = new THREE.Mesh(screenGeo, screenMat);
  screenMesh.position.z = 0.42;
  swGroup.add(screenMesh);

  // Interactive 3D Push Buttons on Top Rim
  const btnStartGeo = new THREE.CylinderGeometry(0.28, 0.28, 0.4, 24);
  const btnStartMat = new THREE.MeshStandardMaterial({ color: 0x00ff9d, emissive: 0x00ff9d, emissiveIntensity: 0.3, metalness: 0.8, roughness: 0.2 });
  const btnStart3D = new THREE.Mesh(btnStartGeo, btnStartMat);
  btnStart3D.position.set(-1.4, 3.0, 0);
  btnStart3D.name = 'START_BTN';
  swGroup.add(btnStart3D);

  const btnStopGeo = new THREE.CylinderGeometry(0.28, 0.28, 0.4, 24);
  const btnStopMat = new THREE.MeshStandardMaterial({ color: 0xff3366, emissive: 0xff3366, emissiveIntensity: 0.3, metalness: 0.8, roughness: 0.2 });
  const btnStop3D = new THREE.Mesh(btnStopGeo, btnStopMat);
  btnStop3D.position.set(0, 3.1, 0);
  btnStop3D.name = 'STOP_BTN';
  swGroup.add(btnStop3D);

  const btnResetGeo = new THREE.CylinderGeometry(0.28, 0.28, 0.4, 24);
  const btnResetMat = new THREE.MeshStandardMaterial({ color: 0x00f3ff, emissive: 0x00f3ff, emissiveIntensity: 0.3, metalness: 0.8, roughness: 0.2 });
  const btnReset3D = new THREE.Mesh(btnResetGeo, btnResetMat);
  btnReset3D.position.set(1.4, 3.0, 0);
  btnReset3D.name = 'RESET_BTN';
  swGroup.add(btnReset3D);

  // Button Labels in 3D
  function updateStopwatchCanvas(text = "00:00", state = "STOPPED") {
    dCtx.fillStyle = '#02050e';
    dCtx.fillRect(0, 0, 512, 256);

    // Bezel border
    dCtx.strokeStyle = 'rgba(0, 243, 255, 0.4)';
    dCtx.lineWidth = 3;
    dCtx.strokeRect(12, 12, 488, 232);

    // System Header
    dCtx.font = '14px "JetBrains Mono", monospace';
    dCtx.fillStyle = '#38bdf8';
    dCtx.fillText('DIGITAL STOPWATCH  •  CD4518 BCD COUNTER', 80, 42);

    // Main 7-Segment Digits
    dCtx.font = 'bold 102px "Orbitron", monospace';
    dCtx.fillStyle = '#00f3ff';
    dCtx.shadowColor = '#00f3ff';
    dCtx.shadowBlur = 22;
    dCtx.textAlign = 'center';
    dCtx.fillText(text, 256, 155);
    dCtx.shadowBlur = 0;

    // Status Footer
    dCtx.font = 'bold 15px "JetBrains Mono", monospace';
    if (state === 'RUNNING') {
      dCtx.fillStyle = '#00ff9d';
      dCtx.fillText('● SYSTEM STATUS: RUNNING (1.05 Hz)', 256, 215);
    } else if (state === 'PAUSED') {
      dCtx.fillStyle = '#ffaa00';
      dCtx.fillText('❚❚ SYSTEM STATUS: PAUSED', 256, 215);
    } else {
      dCtx.fillStyle = '#64748b';
      dCtx.fillText('■ SYSTEM STATUS: STOPPED (READY)', 256, 215);
    }

    dTexture.needsUpdate = true;
  }
  updateStopwatchCanvas("00:00", "STOPPED");

  // Raycaster for clicking 3D buttons directly!
  const raycaster = new THREE.Raycaster();
  const mouse = new THREE.Vector2();

  container.addEventListener('pointerdown', (e) => {
    const rect = container.getBoundingClientRect();
    mouse.x = ((e.clientX - rect.left) / container.clientWidth) * 2 - 1;
    mouse.y = -((e.clientY - rect.top) / container.clientHeight) * 2 + 1;

    raycaster.setFromCamera(mouse, camera);
    const intersects = raycaster.intersectObjects([btnStart3D, btnStop3D, btnReset3D]);
    if (intersects.length > 0) {
      const clicked = intersects[0].object.name;
      // Animate button depression
      intersects[0].object.position.y -= 0.12;
      setTimeout(() => {
        intersects[0].object.position.y += 0.12;
      }, 150);

      if (clicked === 'START_BTN' && window.stopwatchEngine) {
        if (window.stopwatchEngine.state === 'PAUSED') window.stopwatchEngine.resume();
        else window.stopwatchEngine.start();
      } else if (clicked === 'STOP_BTN' && window.stopwatchEngine) {
        window.stopwatchEngine.stop();
      } else if (clicked === 'RESET_BTN' && window.stopwatchEngine) {
        window.stopwatchEngine.reset();
      }
    }
  });

  // Subscribe to stopwatch engine
  if (window.stopwatchEngine) {
    window.stopwatchEngine.subscribe(data => {
      updateStopwatchCanvas(data.formatted, data.state);
      updateHardwareSegmentDisplay(data.digits, data.state);
      updateTelemetry(data);
    });
  }

  // Update 2D Hardware LED 7-Segment SVG Segments
  const digitSvgMap = {
    0: ['a', 'b', 'c', 'd', 'e', 'f'],
    1: ['b', 'c'],
    2: ['a', 'b', 'g', 'e', 'd'],
    3: ['a', 'b', 'g', 'c', 'd'],
    4: ['f', 'g', 'b', 'c'],
    5: ['a', 'f', 'g', 'c', 'd'],
    6: ['a', 'f', 'g', 'e', 'c', 'd'],
    7: ['a', 'b', 'c'],
    8: ['a', 'b', 'c', 'd', 'e', 'f', 'g'],
    9: ['a', 'b', 'c', 'd', 'f', 'g']
  };

  function updateHardwareSegmentDisplay(digits, state) {
    const digitElements = [
      document.getElementById('seg-min-10'),
      document.getElementById('seg-min-1'),
      document.getElementById('seg-sec-10'),
      document.getElementById('seg-sec-1')
    ];

    digits.forEach((val, idx) => {
      const el = digitElements[idx];
      if (!el) return;
      const activeSegs = digitSvgMap[val] || [];
      const segments = el.querySelectorAll('.seg-segment');
      segments.forEach(seg => {
        const segLetter = seg.getAttribute('data-seg');
        if (activeSegs.includes(segLetter)) {
          seg.classList.add('active');
        } else {
          seg.classList.remove('active');
        }
      });
    });

    // Colon separator blink
    const colonDots = document.querySelectorAll('.colon-dot');
    colonDots.forEach(dot => {
      if (state === 'RUNNING') {
        dot.classList.toggle('active');
      } else {
        dot.classList.add('active');
      }
    });
  }

  function updateTelemetry(data) {
    const stateEl = document.getElementById('tel-state');
    const pulseEl = document.getElementById('tel-pulses');
    const bcdMinEl = document.getElementById('tel-bcd-min');
    const bcdSecEl = document.getElementById('tel-bcd-sec');

    if (stateEl) stateEl.textContent = data.state;
    if (pulseEl) pulseEl.textContent = data.pulses;
    if (bcdMinEl) {
      const m10 = data.bcd.minTens.join('');
      const m1 = data.bcd.minUnits.join('');
      bcdMinEl.textContent = `${m10} ${m1}`;
    }
    if (bcdSecEl) {
      const s10 = data.bcd.secTens.join('');
      const s1 = data.bcd.secUnits.join('');
      bcdSecEl.textContent = `${s10} ${s1}`;
    }
  }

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
