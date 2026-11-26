// Section 7: Counter Working Animation (CD4518 BCD Dual Synchronous Up-Counter)
(function() {
  let secUnits = 0; // 0-9
  let secTens = 0;  // 0-5
  let minUnits = 0; // 0-9
  let minTens = 0;  // 0-5
  let autoTimer = null;

  const minTensEl = document.getElementById('cnt-min-10');
  const minUnitsEl = document.getElementById('cnt-min-1');
  const secTensEl = document.getElementById('cnt-sec-10');
  const secUnitsEl = document.getElementById('cnt-sec-1');

  const carryNotice = document.getElementById('cnt-carry-notice');

  function to4Bit(val) {
    return [(val >> 3) & 1, (val >> 2) & 1, (val >> 1) & 1, val & 1];
  }

  function updateLamps(prefix, val) {
    const bits = to4Bit(val);
    const bitNames = ['q3', 'q2', 'q1', 'q0'];
    bitNames.forEach((name, i) => {
      const lamp = document.getElementById(`${prefix}-${name}`);
      if (lamp) {
        if (bits[i] === 1) lamp.classList.add('active');
        else lamp.classList.remove('active');
      }
    });
  }

  function renderDisplays() {
    if (minTensEl) minTensEl.textContent = minTens;
    if (minUnitsEl) minUnitsEl.textContent = minUnits;
    if (secTensEl) secTensEl.textContent = secTens;
    if (secUnitsEl) secUnitsEl.textContent = secUnits;

    updateLamps('lamp-min-10', minTens);
    updateLamps('lamp-min-1', minUnits);
    updateLamps('lamp-sec-10', secTens);
    updateLamps('lamp-sec-1', secUnits);
  }

  function triggerPulse() {
    if (window.cyberAudio) window.cyberAudio.playClick('tick');
    let carrySecToMin = false;
    let fullRollover = false;

    secUnits++;
    if (secUnits > 9) {
      secUnits = 0;
      secTens++;
      if (secTens > 5) {
        // CD4081 AND gate detects Q2=1 & Q1=1 (0110_2 = 6), resets tens to 0 and sends carry pulse to minutes!
        secTens = 0;
        carrySecToMin = true;
        minUnits++;
        if (minUnits > 9) {
          minUnits = 0;
          minTens++;
          if (minTens > 5) {
            // Full 59:59 rollover!
            minTens = 0;
            fullRollover = true;
          }
        }
      }
    }

    if (carryNotice) {
      if (fullRollover) {
        carryNotice.textContent = '⚡ FULL 59:59 ROLLOVER DETECTED! ALL 4 BCD STAGES RESET TO 00:00';
        carryNotice.style.color = '#ffaa00';
      } else if (carrySecToMin) {
        carryNotice.textContent = '⚡ CARRY PULSE PROPAGATED: 00:59 → 01:00 (CD4081 AND Gate Detected Q2 & Q1 = 6)';
        carryNotice.style.color = '#00ff9d';
      } else if (secUnits === 0) {
        carryNotice.textContent = '→ Seconds Units Rolled Over (0-9 Modulo-10 Cascade to Tens)';
        carryNotice.style.color = '#38bdf8';
      } else {
        carryNotice.textContent = 'Clock Pulse Latched into CD4518 Dual BCD Up-Counter';
        carryNotice.style.color = 'var(--text-muted)';
      }
    }

    renderDisplays();
  }

  // Buttons
  const btnPulse = document.getElementById('btn-cnt-pulse');
  const btnAuto = document.getElementById('btn-cnt-auto');
  const btnJump58 = document.getElementById('btn-cnt-jump-58');
  const btnJumpRollover = document.getElementById('btn-cnt-jump-rollover');
  const btnReset = document.getElementById('btn-cnt-reset');

  if (btnPulse) {
    btnPulse.addEventListener('click', () => {
      triggerPulse();
    });
  }

  if (btnAuto) {
    btnAuto.addEventListener('click', () => {
      if (autoTimer) {
        clearInterval(autoTimer);
        autoTimer = null;
        btnAuto.innerHTML = '<i class="fas fa-play"></i> Continuous Clock Run';
        btnAuto.classList.remove('btn-cyber-primary');
        btnAuto.classList.add('btn-cyber-secondary');
      } else {
        autoTimer = setInterval(triggerPulse, 350);
        btnAuto.innerHTML = '<i class="fas fa-pause"></i> Pause Clock Run';
        btnAuto.classList.remove('btn-cyber-secondary');
        btnAuto.classList.add('btn-cyber-primary');
      }
    });
  }

  if (btnJump58) {
    btnJump58.addEventListener('click', () => {
      minTens = 0;
      minUnits = 0;
      secTens = 5;
      secUnits = 8;
      if (carryNotice) {
        carryNotice.textContent = 'Jumped to 00:58! Next 2 pulses will demonstrate 00:59 → 01:00 carry transition!';
        carryNotice.style.color = '#00f3ff';
      }
      renderDisplays();
    });
  }

  if (btnJumpRollover) {
    btnJumpRollover.addEventListener('click', () => {
      minTens = 5;
      minUnits = 9;
      secTens = 5;
      secUnits = 8;
      if (carryNotice) {
        carryNotice.textContent = 'Jumped to 59:58! Next 2 pulses will demonstrate complete 59:59 → 00:00 rollover!';
        carryNotice.style.color = '#ffaa00';
      }
      renderDisplays();
    });
  }

  if (btnReset) {
    btnReset.addEventListener('click', () => {
      minTens = 0;
      minUnits = 0;
      secTens = 0;
      secUnits = 0;
      if (carryNotice) {
        carryNotice.textContent = 'Asynchronous Reset: CD4518 Pins 7 & 15 Pulsed HIGH → All Registers 0000';
        carryNotice.style.color = 'var(--text-muted)';
      }
      renderDisplays();
    });
  }

  renderDisplays();
})();
