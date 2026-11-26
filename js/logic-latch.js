// Section 8: Start / Stop / Reset Control Logic (CD4011 Quad 2-Input NAND SR Latch)
(function() {
  const canvas = document.getElementById('nand-canvas');
  if (!canvas) return;
  const ctx = canvas.getContext('2d');

  let sInput = 1; // Start (Active Low button: normally HIGH = 1, pressed = 0)
  let rInput = 1; // Stop (Active Low button: normally HIGH = 1, pressed = 0)
  let qState = 0; // RUN output: 0 = Stopped, 1 = Running
  let qBar = 1;   // Inverted output
  let clockPulse = 0;

  // Clock oscillation for gate 3 visualization
  setInterval(() => {
    clockPulse = clockPulse === 0 ? 1 : 0;
  }, 500);

  function evaluateLatch() {
    // SR Latch with NAND gates (Active Low inputs S' and R'):
    // S'=0, R'=1 => Q=1 (SET / RUN)
    // S'=1, R'=0 => Q=0 (RESET / STOP)
    // S'=1, R'=1 => Latch holds current Q
    if (sInput === 0 && rInput === 1) {
      qState = 1;
      qBar = 0;
    } else if (sInput === 1 && rInput === 0) {
      qState = 0;
      qBar = 1;
    }

    updateTruthTable();
  }

  function updateTruthTable() {
    const rows = [
      document.getElementById('tt-row-hold'),
      document.getElementById('tt-row-set'),
      document.getElementById('tt-row-reset'),
      document.getElementById('tt-row-invalid')
    ];
    rows.forEach(r => r && r.classList.remove('active-row'));

    if (sInput === 0 && rInput === 1) {
      if (rows[1]) rows[1].classList.add('active-row');
    } else if (sInput === 1 && rInput === 0) {
      if (rows[2]) rows[2].classList.add('active-row');
    } else if (sInput === 1 && rInput === 1) {
      if (rows[0]) rows[0].classList.add('active-row');
    } else {
      if (rows[3]) rows[3].classList.add('active-row');
    }

    const stateBadge = document.getElementById('latch-state-badge');
    if (stateBadge) {
      if (qState === 1) {
        stateBadge.textContent = 'RUN STATE: ACTIVE (Q = 1, CLOCK GATED ON)';
        stateBadge.className = 'badge-tag green';
      } else {
        stateBadge.textContent = 'STOP STATE: INHIBITED (Q = 0, CLOCK BLOCKED)';
        stateBadge.className = 'badge-tag amber';
      }
    }
  }

  // Draw schematic and animated logic lines
  function drawSchematic() {
    const width = canvas.width = canvas.clientWidth;
    const height = canvas.height = canvas.clientHeight;
    ctx.clearRect(0, 0, width, height);

    // Gate 1 (Top NAND - SET)
    const g1X = width * 0.38, g1Y = height * 0.28;
    // Gate 2 (Bottom NAND - RESET)
    const g2X = width * 0.38, g2Y = height * 0.72;
    // Gate 3 (Right NAND/AND - Clock Gating)
    const g3X = width * 0.76, g3Y = height * 0.45;

    function drawNAND(x, y, label) {
      ctx.beginPath();
      ctx.strokeStyle = '#00f3ff';
      ctx.lineWidth = 2;
      ctx.fillStyle = '#08142b';

      // Flat back
      ctx.moveTo(x - 30, y - 24);
      ctx.lineTo(x - 30, y + 24);
      // Top line
      ctx.lineTo(x, y + 24);
      // Curved front
      ctx.arc(x, y, 24, Math.PI / 2, -Math.PI / 2, true);
      ctx.lineTo(x - 30, y - 24);
      ctx.fill();
      ctx.stroke();

      // Inversion bubble
      ctx.beginPath();
      ctx.arc(x + 28, y, 4.5, 0, Math.PI * 2);
      ctx.fillStyle = '#020611';
      ctx.fill();
      ctx.stroke();

      // Label
      ctx.font = '10px "Orbitron", monospace';
      ctx.fillStyle = '#38bdf8';
      ctx.textAlign = 'center';
      ctx.fillText(label, x - 10, y + 4);
    }

    function drawWire(p1, p2, isHigh, label = '') {
      ctx.beginPath();
      ctx.strokeStyle = isHigh ? '#00f3ff' : '#1e3357';
      ctx.lineWidth = isHigh ? 2.5 : 1.5;
      if (isHigh) {
        ctx.shadowColor = '#00f3ff';
        ctx.shadowBlur = 8;
      }
      ctx.moveTo(p1.x, p1.y);
      ctx.lineTo(p2.x, p2.y);
      ctx.stroke();
      ctx.shadowBlur = 0;

      if (label) {
        ctx.font = '10px "JetBrains Mono", monospace';
        ctx.fillStyle = isHigh ? '#00f3ff' : '#64748b';
        ctx.fillText(label, (p1.x + p2.x) / 2, (p1.y + p2.y) / 2 - 6);
      }
    }

    // Input Start (S') to Gate 1
    drawWire({x: 20, y: g1Y - 12}, {x: g1X - 30, y: g1Y - 12}, sInput === 1, `START' = ${sInput}`);
    // Input Stop (R') to Gate 2
    drawWire({x: 20, y: g2Y + 12}, {x: g2X - 30, y: g2Y + 12}, rInput === 1, `STOP' = ${rInput}`);

    // Cross coupling: Gate 1 output to Gate 2 lower input
    drawWire({x: g1X + 33, y: g1Y}, {x: g1X + 70, y: g1Y}, qState === 1);
    drawWire({x: g1X + 70, y: g1Y}, {x: g1X - 50, y: g2Y - 12}, qState === 1);
    drawWire({x: g1X - 50, y: g2Y - 12}, {x: g2X - 30, y: g2Y - 12}, qState === 1);

    // Cross coupling: Gate 2 output to Gate 1 lower input
    drawWire({x: g2X + 33, y: g2Y}, {x: g2X + 70, y: g2Y}, qBar === 1);
    drawWire({x: g2X + 70, y: g2Y}, {x: g2X - 50, y: g1Y + 12}, qBar === 1);
    drawWire({x: g2X - 50, y: g1Y + 12}, {x: g1X - 30, y: g1Y + 12}, qBar === 1);

    // Q Output to Gate 3 input
    drawWire({x: g1X + 70, y: g1Y}, {x: g3X - 30, y: g3Y - 12}, qState === 1, `RUN (Q=${qState})`);

    // Clock Input to Gate 3
    const gatedOutput = (qState === 1 && clockPulse === 1) ? 1 : 0;
    drawWire({x: width * 0.55, y: g3Y + 12}, {x: g3X - 30, y: g3Y + 12}, clockPulse === 1, `CLK 1Hz`);

    // Gated Clock Output from Gate 3 to Counters
    drawWire({x: g3X + 33, y: g3Y}, {x: width - 20, y: g3Y}, gatedOutput === 1, `GATED CLOCK`);

    // Draw Gates
    drawNAND(g1X, g1Y, 'NAND 1');
    drawNAND(g2X, g2Y, 'NAND 2');
    drawNAND(g3X, g3Y, 'GATE 3');

    // Output Pulse Status Indicator
    ctx.fillStyle = gatedOutput ? '#00ff9d' : '#081a2e';
    ctx.beginPath();
    ctx.arc(width - 25, g3Y, 6, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#00f3ff';
    ctx.stroke();

    requestAnimationFrame(drawSchematic);
  }

  // Interactive buttons for SR Latch
  const btnStartLatch = document.getElementById('btn-latch-start');
  const btnStopLatch = document.getElementById('btn-latch-stop');
  const btnResetLatch = document.getElementById('btn-latch-reset');

  if (btnStartLatch) {
    btnStartLatch.addEventListener('mousedown', () => {
      sInput = 0; // Momentary press
      evaluateLatch();
    });
    window.addEventListener('mouseup', () => {
      sInput = 1;
      evaluateLatch();
    });
  }

  if (btnStopLatch) {
    btnStopLatch.addEventListener('mousedown', () => {
      rInput = 0; // Momentary press
      evaluateLatch();
    });
    window.addEventListener('mouseup', () => {
      rInput = 1;
      evaluateLatch();
    });
  }

  if (btnResetLatch) {
    btnResetLatch.addEventListener('click', () => {
      qState = 0;
      qBar = 1;
      evaluateLatch();
    });
  }

  evaluateLatch();
  window.addEventListener('DOMContentLoaded', () => {
    drawSchematic();
  });
})();
