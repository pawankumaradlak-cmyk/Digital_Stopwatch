// Section 6: Clock Generation Animation & Oscilloscope (555 Astable Mode)
(function() {
  const canvas = document.getElementById('scope-canvas');
  if (!canvas) return;
  const ctx = canvas.getContext('2d');

  let r1Val = 1000;    // 1 kΩ
  let r2Val = 68000;   // 68 kΩ
  let cVal = 0.000010; // 10 µF

  const r1Slider = document.getElementById('slider-r1');
  const r2Slider = document.getElementById('slider-r2');
  const cSlider = document.getElementById('slider-c');

  const r1Display = document.getElementById('val-r1');
  const r2Display = document.getElementById('val-r2');
  const cDisplay = document.getElementById('val-c');
  const fDisplay = document.getElementById('val-freq');
  const dutyDisplay = document.getElementById('val-duty');

  function updateMath() {
    // 555 Astable Formulas:
    // T_high = 0.693 * (R1 + R2) * C
    // T_low = 0.693 * R2 * C
    // T = 0.693 * (R1 + 2*R2) * C
    // f = 1.44 / ((R1 + 2*R2) * C)
    const tHigh = 0.693 * (r1Val + r2Val) * cVal;
    const tLow = 0.693 * r2Val * cVal;
    const period = tHigh + tLow;
    const freq = 1.44 / ((r1Val + 2 * r2Val) * cVal);
    const dutyCycle = ((tHigh / period) * 100).toFixed(1);

    if (r1Display) r1Display.textContent = (r1Val / 1000).toFixed(1) + ' kΩ';
    if (r2Display) r2Display.textContent = (r2Val / 1000).toFixed(1) + ' kΩ';
    if (cDisplay) cDisplay.textContent = (cVal * 1e6).toFixed(1) + ' µF';
    if (fDisplay) fDisplay.textContent = freq.toFixed(3) + ' Hz';
    if (dutyDisplay) dutyDisplay.textContent = dutyCycle + ' %';

    return { tHigh, tLow, period, freq };
  }

  if (r1Slider) {
    r1Slider.addEventListener('input', (e) => {
      r1Val = parseFloat(e.target.value) * 1000;
      updateMath();
    });
  }
  if (r2Slider) {
    r2Slider.addEventListener('input', (e) => {
      r2Val = parseFloat(e.target.value) * 1000;
      updateMath();
    });
  }
  if (cSlider) {
    cSlider.addEventListener('input', (e) => {
      cVal = parseFloat(e.target.value) * 1e-6;
      updateMath();
    });
  }

  let phase = 0;
  function renderOscilloscope() {
    const width = canvas.width = canvas.clientWidth;
    const height = canvas.height = canvas.clientHeight;
    ctx.clearRect(0, 0, width, height);

    const { tHigh, tLow, period, freq } = updateMath();

    // Waveform speed based on frequency
    phase += (freq * 0.05);

    const midY = height / 2;
    const vccY = height * 0.22;
    const gndY = height * 0.78;
    const oneThirdY = height * 0.60;
    const twoThirdsY = height * 0.40;

    // Grid baseline markers
    ctx.strokeStyle = 'rgba(0, 243, 255, 0.15)';
    ctx.lineWidth = 1;
    ctx.setLineDash([4, 4]);

    ctx.beginPath();
    ctx.moveTo(0, twoThirdsY);
    ctx.lineTo(width, twoThirdsY);
    ctx.moveTo(0, oneThirdY);
    ctx.lineTo(width, oneThirdY);
    ctx.stroke();
    ctx.setLineDash([]);

    // Grid Labels
    ctx.font = '10px "JetBrains Mono", monospace';
    ctx.fillStyle = 'rgba(0, 243, 255, 0.5)';
    ctx.fillText('2/3 VCC (3.33V)', 8, twoThirdsY - 4);
    ctx.fillText('1/3 VCC (1.67V)', 8, oneThirdY + 12);
    ctx.fillText('VCC (5.0V)', 8, vccY - 4);
    ctx.fillText('GND (0.0V)', 8, gndY + 12);

    // 1. Draw Capacitor Voltage Waveform Vc (Exponential ramp)
    ctx.beginPath();
    ctx.strokeStyle = '#a855f7';
    ctx.lineWidth = 2.5;
    ctx.shadowColor = '#a855f7';
    ctx.shadowBlur = 8;

    const waveLength = 160;
    for (let x = 0; x < width; x++) {
      const cyclePos = ((x + phase * waveLength) % waveLength) / waveLength;
      const dutyFrac = tHigh / period;
      let y;

      if (cyclePos < dutyFrac) {
        // Charging from 1/3 Vcc to 2/3 Vcc
        const t = cyclePos / dutyFrac;
        y = oneThirdY - (oneThirdY - twoThirdsY) * (1 - Math.exp(-t * 2.2)) / (1 - Math.exp(-2.2));
      } else {
        // Discharging from 2/3 Vcc to 1/3 Vcc
        const t = (cyclePos - dutyFrac) / (1 - dutyFrac);
        y = twoThirdsY + (oneThirdY - twoThirdsY) * (1 - Math.exp(-t * 2.2)) / (1 - Math.exp(-2.2));
      }

      if (x === 0) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
    }
    ctx.stroke();

    // 2. Draw Output Square Wave Vout (0V - 5V)
    ctx.beginPath();
    ctx.strokeStyle = '#00f3ff';
    ctx.lineWidth = 3;
    ctx.shadowColor = '#00f3ff';
    ctx.shadowBlur = 12;

    for (let x = 0; x < width; x++) {
      const cyclePos = ((x + phase * waveLength) % waveLength) / waveLength;
      const dutyFrac = tHigh / period;
      const y = (cyclePos < dutyFrac) ? vccY : gndY;

      if (x === 0) ctx.moveTo(x, y);
      else {
        // Draw vertical transition edge
        const prevCyclePos = ((x - 1 + phase * waveLength) % waveLength) / waveLength;
        const prevY = (prevCyclePos < dutyFrac) ? vccY : gndY;
        if (prevY !== y) {
          ctx.lineTo(x, prevY);
        }
        ctx.lineTo(x, y);
      }
    }
    ctx.stroke();
    ctx.shadowBlur = 0;

    // Legend
    ctx.fillStyle = '#00f3ff';
    ctx.fillRect(width - 150, 16, 10, 10);
    ctx.fillStyle = '#ffffff';
    ctx.fillText('OUT: Pin 3 (Square Wave)', width - 134, 25);

    ctx.fillStyle = '#a855f7';
    ctx.fillRect(width - 150, 34, 10, 10);
    ctx.fillStyle = '#ffffff';
    ctx.fillText('VC: Pin 2/6 (Capacitor)', width - 134, 43);

    requestAnimationFrame(renderOscilloscope);
  }

  updateMath();
  window.addEventListener('DOMContentLoaded', () => {
    renderOscilloscope();
  });
})();
