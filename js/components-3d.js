// Section 5: Components 3D Electronics Lab
(function() {
  const container = document.getElementById('comp-3d-canvas');
  if (!container || typeof THREE === 'undefined') return;

  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(40, container.clientWidth / container.clientHeight, 0.1, 100);
  camera.position.set(0, 2.5, 6.5);

  const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
  renderer.setSize(container.clientWidth, container.clientHeight);
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
  renderer.shadowMap.enabled = true;
  container.appendChild(renderer.domElement);

  // OrbitControls
  let controls;
  if (typeof THREE.OrbitControls !== 'undefined') {
    controls = new THREE.OrbitControls(camera, renderer.domElement);
    controls.enableDamping = true;
    controls.dampingFactor = 0.05;
    controls.minDistance = 3;
    controls.maxDistance = 10;
  }

  // Lighting
  const ambLight = new THREE.AmbientLight(0x0e1c36, 2.2);
  scene.add(ambLight);

  const dirLight = new THREE.DirectionalLight(0xffffff, 1.5);
  dirLight.position.set(5, 10, 6);
  scene.add(dirLight);

  const cyanPoint = new THREE.PointLight(0x00f3ff, 2.5, 12);
  cyanPoint.position.set(-3, 3, 3);
  scene.add(cyanPoint);

  const compGroup = new THREE.Group();
  scene.add(compGroup);

  // Procedural 3D Models Builder
  const models = {};

  // 1. DIP IC Package Generator
  function makeDIP(numPins, labelText) {
    const group = new THREE.Group();
    const length = (numPins / 2) * 0.45;
    const width = 1.3;
    const height = 0.45;

    // Body
    const bodyGeo = new THREE.BoxGeometry(length, height, width);
    const bodyMat = new THREE.MeshStandardMaterial({
      color: 0x141a29,
      metalness: 0.7,
      roughness: 0.35
    });
    const body = new THREE.Mesh(bodyGeo, bodyMat);
    group.add(body);

    // Pin 1 Index Notch
    const notchGeo = new THREE.CylinderGeometry(0.12, 0.12, height + 0.02, 16, 1, false, 0, Math.PI);
    const notchMat = new THREE.MeshStandardMaterial({ color: 0x080e1a, roughness: 0.5 });
    const notch = new THREE.Mesh(notchGeo, notchMat);
    notch.rotation.y = Math.PI / 2;
    notch.position.set(-length / 2, 0, 0);
    group.add(notch);

    // Metallic Pins
    const pinGeo = new THREE.BoxGeometry(0.09, 0.35, 0.12);
    const pinMat = new THREE.MeshStandardMaterial({ color: 0xd8e2ec, metalness: 0.95, roughness: 0.1 });

    const pinCountPerSide = numPins / 2;
    for (let i = 0; i < pinCountPerSide; i++) {
      const x = -length / 2 + 0.25 + i * 0.42;

      // Bottom row pins
      const pinB = new THREE.Mesh(pinGeo, pinMat);
      pinB.position.set(x, -height / 2 - 0.1, width / 2 + 0.04);
      group.add(pinB);

      // Top row pins
      const pinT = new THREE.Mesh(pinGeo, pinMat);
      pinT.position.set(x, -height / 2 - 0.1, -width / 2 - 0.04);
      group.add(pinT);
    }

    // Label Plane
    const lCanvas = document.createElement('canvas');
    lCanvas.width = 256;
    lCanvas.height = 128;
    const lCtx = lCanvas.getContext('2d');
    lCtx.fillStyle = '#141a29';
    lCtx.fillRect(0, 0, 256, 128);
    lCtx.font = 'bold 36px "Orbitron", monospace';
    lCtx.fillStyle = '#00f3ff';
    lCtx.textAlign = 'center';
    lCtx.fillText(labelText, 128, 70);
    lCtx.font = '18px "JetBrains Mono", monospace';
    lCtx.fillStyle = '#94a3b8';
    lCtx.fillText('CMOS / TTL IC', 128, 105);

    const lTex = new THREE.CanvasTexture(lCanvas);
    const lMat = new THREE.MeshBasicMaterial({ map: lTex });
    const lPlane = new THREE.Mesh(new THREE.PlaneGeometry(length * 0.85, width * 0.7), lMat);
    lPlane.rotation.x = -Math.PI / 2;
    lPlane.position.y = height / 2 + 0.01;
    group.add(lPlane);

    return group;
  }

  // 2. 7-Segment Display 3D Module
  function make7Seg() {
    const group = new THREE.Group();
    // Plastic Package Body
    const bodyGeo = new THREE.BoxGeometry(2.0, 2.8, 0.6);
    const bodyMat = new THREE.MeshStandardMaterial({ color: 0x091021, metalness: 0.8, roughness: 0.2 });
    const body = new THREE.Mesh(bodyGeo, bodyMat);
    group.add(body);

    // Front Screen
    const sCanvas = document.createElement('canvas');
    sCanvas.width = 256;
    sCanvas.height = 384;
    const sCtx = sCanvas.getContext('2d');
    sCtx.fillStyle = '#030713';
    sCtx.fillRect(0, 0, 256, 384);
    sCtx.font = 'bold 220px "Orbitron", monospace';
    sCtx.fillStyle = '#00f3ff';
    sCtx.shadowColor = '#00f3ff';
    sCtx.shadowBlur = 24;
    sCtx.textAlign = 'center';
    sCtx.fillText('8', 128, 270);

    const sTex = new THREE.CanvasTexture(sCanvas);
    const sMat = new THREE.MeshStandardMaterial({ map: sTex, emissive: 0x00f3ff, emissiveMap: sTex, emissiveIntensity: 0.8 });
    const screen = new THREE.Mesh(new THREE.PlaneGeometry(1.8, 2.6), sMat);
    screen.position.z = 0.31;
    group.add(screen);

    // Pins on bottom
    const pinMat = new THREE.MeshStandardMaterial({ color: 0xd8e2ec, metalness: 0.95, roughness: 0.1 });
    for (let i = -2; i <= 2; i++) {
      const pin = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.04, 0.4), pinMat);
      pin.position.set(i * 0.35, -1.6, 0);
      group.add(pin);
    }
    return group;
  }

  // 3. Resistor
  function makeResistor() {
    const group = new THREE.Group();
    // Axial Leads
    const wireMat = new THREE.MeshStandardMaterial({ color: 0xd8e2ec, metalness: 0.95, roughness: 0.1 });
    const lead = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.04, 3.8, 16), wireMat);
    lead.rotation.z = Math.PI / 2;
    group.add(lead);

    // Ceramic Body
    const bodyGeo = new THREE.CylinderGeometry(0.35, 0.35, 1.4, 24);
    const bodyMat = new THREE.MeshStandardMaterial({ color: 0xc8ad7f, roughness: 0.5 }); // beige carbon film
    const body = new THREE.Mesh(bodyGeo, bodyMat);
    body.rotation.z = Math.PI / 2;
    group.add(body);

    // Color Bands (68kΩ: Blue, Grey, Orange, Gold)
    const bandMatBlue = new THREE.MeshBasicMaterial({ color: 0x0044ff });
    const bandMatGrey = new THREE.MeshBasicMaterial({ color: 0x888888 });
    const bandMatOrange = new THREE.MeshBasicMaterial({ color: 0xff6600 });
    const bandMatGold = new THREE.MeshBasicMaterial({ color: 0xffd700 });

    const bandGeo = new THREE.CylinderGeometry(0.36, 0.36, 0.1, 24);

    const b1 = new THREE.Mesh(bandGeo, bandMatBlue);
    b1.rotation.z = Math.PI / 2;
    b1.position.x = -0.4;
    group.add(b1);

    const b2 = new THREE.Mesh(bandGeo, bandMatGrey);
    b2.rotation.z = Math.PI / 2;
    b2.position.x = -0.15;
    group.add(b2);

    const b3 = new THREE.Mesh(bandGeo, bandMatOrange);
    b3.rotation.z = Math.PI / 2;
    b3.position.x = 0.1;
    group.add(b3);

    const b4 = new THREE.Mesh(bandGeo, bandMatGold);
    b4.rotation.z = Math.PI / 2;
    b4.position.x = 0.45;
    group.add(b4);

    return group;
  }

  // 4. Capacitor (Electrolytic Can)
  function makeCapacitor() {
    const group = new THREE.Group();
    // Aluminum Cylindrical Can
    const canGeo = new THREE.CylinderGeometry(0.7, 0.7, 1.8, 32);
    const canMat = new THREE.MeshStandardMaterial({ color: 0x0a1d38, metalness: 0.7, roughness: 0.3 });
    const can = new THREE.Mesh(canGeo, canMat);
    group.add(can);

    // Negative Stripe
    const stripeGeo = new THREE.CylinderGeometry(0.705, 0.705, 1.8, 32, 1, false, 0, Math.PI / 4);
    const stripeMat = new THREE.MeshBasicMaterial({ color: 0xcccccc });
    const stripe = new THREE.Mesh(stripeGeo, stripeMat);
    group.add(stripe);

    // Rubber base & leads
    const leadMat = new THREE.MeshStandardMaterial({ color: 0xd8e2ec, metalness: 0.95, roughness: 0.1 });
    const l1 = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.04, 0.8), leadMat);
    l1.position.set(-0.25, -1.3, 0);
    group.add(l1);

    const l2 = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.04, 0.6), leadMat);
    l2.position.set(0.25, -1.2, 0);
    group.add(l2);

    return group;
  }

  models['ne555'] = makeDIP(8, 'NE555');
  models['cd4518'] = makeDIP(16, 'CD4518');
  models['cd4081'] = makeDIP(14, 'CD4081');
  models['cd4011'] = makeDIP(14, 'CD4011');
  models['cd4511'] = makeDIP(16, 'CD4511');
  models['7segment'] = make7Seg();
  models['passives'] = makeResistor();

  let activeModel = models['ne555'];
  compGroup.add(activeModel);

  // Component metadata database
  const compData = {
    'ne555': {
      title: 'NE555 Precision Timer IC',
      role: 'Master 1.05 Hz Clock Pulse Generator',
      pkg: '8-Pin Dual In-Line Package (DIP-8)',
      desc: 'Configured in astable multivibrator mode with timing resistors R1 (1kΩ), R2 (68kΩ), and capacitor C (10µF) to generate steady clock pulses at ~1 Hz.',
      pinout: [
        ['Pin 1', 'GND', 'Ground Reference (0V)'],
        ['Pin 2', 'TRIG', 'Trigger input (1/3 VCC threshold)'],
        ['Pin 3', 'OUT', 'Square-wave clock output to logic latch'],
        ['Pin 4', 'RESET', 'Active-low reset connected to VCC (+5V)'],
        ['Pin 5', 'CTRL', 'Control voltage (bypassed with 0.01µF cap)'],
        ['Pin 6', 'THRESH', 'Threshold input (2/3 VCC threshold)'],
        ['Pin 7', 'DISCH', 'Open-collector discharge transistor pin'],
        ['Pin 8', 'VCC', 'Positive DC supply (+5V regulated)']
      ]
    },
    'cd4518': {
      title: 'CD4518 Dual BCD Up-Counter',
      role: 'Synchronous Decade (0-9) & Modulo-6 (0-5) Counters',
      pkg: '16-Pin CMOS DIP Package',
      desc: 'Contains two independent 4-bit synchronous decade counters. One IC handles Seconds (Units 0-9 & Tens 0-5), while a second IC handles Minutes (Units 0-9 & Tens 0-5).',
      pinout: [
        ['Pins 1, 9', 'CLK1, CLK2', 'Clock inputs (advances counter on transition)'],
        ['Pins 2, 10', 'EN1, EN2', 'Active-high enable / strobe pins'],
        ['Pins 3-6', 'Q0A-Q3A', '4-bit BCD output for Counter 1 (Units)'],
        ['Pins 7, 15', 'RST1, RST2', 'Asynchronous master reset inputs'],
        ['Pins 11-14', 'Q0B-Q3B', '4-bit BCD output for Counter 2 (Tens)'],
        ['Pins 8, 16', 'VSS, VDD', 'Ground (0V) and +5V VDD supply']
      ]
    },
    'cd4081': {
      title: 'CD4081 Quad 2-Input AND Gate',
      role: 'Modulo-6 Rollover & Carry Detection Logic',
      pkg: '14-Pin CMOS DIP Package',
      desc: 'Monitors the BCD outputs of the Seconds Tens counter. When the count reaches 6 (binary 0110: Q2=1 and Q1=1), the AND gate triggers an active-high reset and sends a carry pulse to Minutes.',
      pinout: [
        ['Pins 1, 2', 'INA, INB', 'Gate 1 inputs connected to Q2 and Q1'],
        ['Pin 3', 'OUT', 'Gate 1 output (resets tens & clocks minutes)'],
        ['Pins 5, 6, 4', 'G2', 'Gate 2 inputs and output'],
        ['Pins 8, 9, 10', 'G3', 'Gate 3 inputs and output'],
        ['Pins 12, 13, 11', 'G4', 'Gate 4 inputs and output'],
        ['Pins 7, 14', 'VSS, VDD', 'GND and +5V Power Supply']
      ]
    },
    'cd4011': {
      title: 'CD4011 Quad 2-Input NAND Gate',
      role: 'Bistable SR Latch & Master Clock Gating',
      pkg: '14-Pin CMOS DIP Package',
      desc: 'Two NAND gates form a cross-coupled SR flip-flop to debounce and latch Start and Stop pushbutton inputs. A third NAND gate gates the 1 Hz master clock into the counters.',
      pinout: [
        ['Pins 1, 2', 'START, STOP', 'Cross-coupled SR inputs from buttons'],
        ['Pin 3', 'RUN (Q)', 'Latched RUN state (1=Running, 0=Stopped)'],
        ['Pins 4, 5, 6', 'NAND 2', 'SR Inverted Q-bar feedback loop'],
        ['Pins 8, 9', 'CLK, RUN', 'Clock Gate inputs (1Hz Clock & RUN signal)'],
        ['Pin 10', 'GATED CLK', 'Output clock pulse stream to CD4518'],
        ['Pins 7, 14', 'VSS, VDD', 'GND and +5V Power Supply']
      ]
    },
    'cd4511': {
      title: 'CD4511 BCD-to-7-Segment Decoder',
      role: 'BCD Code to LED Segment Driver with High Current Drive',
      pkg: '16-Pin CMOS DIP Package',
      desc: 'Decodes 4-bit BCD input (D, C, B, A) from the CD4518 counter into 7 individual active-high outputs (a, b, c, d, e, f, g) to directly illuminate common-cathode LED segments.',
      pinout: [
        ['Pins 1, 2, 6, 7', 'B, C, D, A', '4-bit BCD data inputs from counter'],
        ['Pin 3', 'LT', 'Lamp Test input (active low)'],
        ['Pin 4', 'BI', 'Blanking input (active low)'],
        ['Pin 5', 'LE', 'Latch Enable strobe'],
        ['Pins 9-15', 'a, b, c, d, e, f, g', 'Segment outputs through 330Ω resistors'],
        ['Pins 8, 16', 'VSS, VDD', 'GND and +5V Power Supply']
      ]
    },
    '7segment': {
      title: 'Common-Cathode 7-Segment LED',
      role: 'Visual MM:SS Numeric Display Hardware',
      pkg: '0.56" Red/Cyan 10-Pin Display Module',
      desc: 'Contains 7 discrete bar LEDs arranged in a figure-8 pattern plus a decimal point. All LED cathodes are tied to GND; individual anodes are driven by the CD4511 decoder.',
      pinout: [
        ['Pins 3, 8', 'COM', 'Common Cathode connection tied to GND (0V)'],
        ['Pin 7', 'Seg A', 'Top horizontal segment'],
        ['Pin 6', 'Seg B', 'Top right vertical segment'],
        ['Pin 4', 'Seg C', 'Bottom right vertical segment'],
        ['Pin 2', 'Seg D', 'Bottom horizontal segment'],
        ['Pin 1', 'Seg E', 'Bottom left vertical segment'],
        ['Pin 9', 'Seg F', 'Top left vertical segment'],
        ['Pin 10', 'Seg G', 'Center horizontal crossbar segment']
      ]
    },
    'passives': {
      title: 'Discrete Passives & Electromechanical',
      role: 'Timing Network, Current Limiting, and Power',
      pkg: 'Axial Metal Film & Radial Can Packages',
      desc: 'Includes precision 1kΩ and 68kΩ timing resistors, 10µF low-leakage timing capacitor, 28x 330Ω LED current-limiting resistors, and momentary tactile pushbuttons.',
      pinout: [
        ['R1', '1 kΩ (1%)', '555 charge resistor (Pin 8 to Pin 7)'],
        ['R2', '68 kΩ (1%)', '555 charge/discharge resistor (Pin 7 to 6/2)'],
        ['C1', '10 µF (16V)', 'Astable timing capacitor (Pin 2/6 to GND)'],
        ['R_LED', '330 Ω (x28)', 'Current limiters for 7-segment display LEDs'],
        ['PB1-3', 'Tactile SW', 'Start, Stop, and Master Reset push buttons']
      ]
    }
  };

  function selectComponent(key) {
    const data = compData[key];
    if (!data) return;

    // Switch 3D Model
    compGroup.remove(activeModel);
    if (models[key]) {
      activeModel = models[key];
      compGroup.add(activeModel);
    }

    // Update Text Specs
    const titleEl = document.getElementById('comp-title');
    const roleEl = document.getElementById('comp-role');
    const pkgEl = document.getElementById('comp-pkg');
    const descEl = document.getElementById('comp-desc');
    const tableBody = document.getElementById('comp-pinout-body');

    if (titleEl) titleEl.textContent = data.title;
    if (roleEl) roleEl.textContent = data.role;
    if (pkgEl) pkgEl.textContent = data.pkg;
    if (descEl) descEl.textContent = data.desc;

    if (tableBody) {
      tableBody.innerHTML = '';
      data.pinout.forEach(([pin, name, func]) => {
        const row = document.createElement('tr');
        row.innerHTML = `<td><strong>${pin}</strong></td><td><span class="mono" style="color:var(--neon-cyan)">${name}</span></td><td>${func}</td>`;
        tableBody.appendChild(row);
      });
    }

    // Update menu button states
    const btns = document.querySelectorAll('.comp-item-btn');
    btns.forEach(b => {
      if (b.getAttribute('data-comp') === key) b.classList.add('active');
      else b.classList.remove('active');
    });
  }

  // Hook Menu Buttons
  const btns = document.querySelectorAll('.comp-item-btn');
  btns.forEach(b => {
    b.addEventListener('click', () => {
      const key = b.getAttribute('data-comp');
      if (window.cyberAudio) window.cyberAudio.playClick();
      selectComponent(key);
    });
  });

  // Animation Loop
  function animate() {
    requestAnimationFrame(animate);
    if (activeModel) {
      activeModel.rotation.y += 0.008;
    }
    if (controls) controls.update();
    renderer.render(scene, camera);
  }
  animate();

  selectComponent('ne555');

  function onResize() {
    if (!container) return;
    camera.aspect = container.clientWidth / container.clientHeight;
    camera.updateProjectionMatrix();
    renderer.setSize(container.clientWidth, container.clientHeight);
  }
  window.addEventListener('resize', onResize);
})();
