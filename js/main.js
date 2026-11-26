// Main Application Orchestrator & UI Interactions
document.addEventListener('DOMContentLoaded', () => {
  // 1. Audio Toggle
  const btnAudioToggle = document.getElementById('btn-audio-toggle');
  if (btnAudioToggle && window.cyberAudio) {
    btnAudioToggle.addEventListener('click', () => {
      const isMuted = window.cyberAudio.toggleMute();
      btnAudioToggle.innerHTML = isMuted 
        ? '<i class="fas fa-volume-mute"></i>' 
        : '<i class="fas fa-volume-up"></i>';
      btnAudioToggle.title = isMuted ? 'Unmute Audio' : 'Mute Audio';
    });
  }

  // 2. Stopwatch Controls Binding
  const btnStart = document.getElementById('btn-sw-start');
  const btnStop = document.getElementById('btn-sw-stop');
  const btnReset = document.getElementById('btn-sw-reset');
  const btnStep = document.getElementById('btn-sw-step');
  const speedBtns = document.querySelectorAll('.btn-speed');

  if (btnStart && window.stopwatchEngine) {
    btnStart.addEventListener('click', () => {
      if (window.stopwatchEngine.state === 'PAUSED') window.stopwatchEngine.resume();
      else window.stopwatchEngine.start();
    });
  }

  if (btnStop && window.stopwatchEngine) {
    btnStop.addEventListener('click', () => {
      window.stopwatchEngine.stop();
    });
  }

  if (btnReset && window.stopwatchEngine) {
    btnReset.addEventListener('click', () => {
      window.stopwatchEngine.reset();
    });
  }

  if (btnStep && window.stopwatchEngine) {
    btnStep.addEventListener('click', () => {
      window.stopwatchEngine.stepOnce();
    });
  }

  speedBtns.forEach(btn => {
    btn.addEventListener('click', () => {
      speedBtns.forEach(b => b.classList.remove('active'));
      btn.classList.add('active');
      const spd = parseFloat(btn.getAttribute('data-speed'));
      if (window.stopwatchEngine) window.stopwatchEngine.setSpeed(spd);
      if (window.cyberAudio) window.cyberAudio.playClick();
    });
  });

  // 3. Architecture Flow Modules Inspector
  const archModules = [
    {
      id: 'arch-555',
      title: 'Stage 1: NE555 Clock Pulse Generator',
      chip: 'NE555 Timer IC (Astable Mode)',
      desc: 'Generates a continuous square wave oscillating at approximately 1.05 Hz. Built with precision timing resistors R1 (1kΩ), R2 (68kΩ), and capacitor C (10µF), this stage provides the fundamental reference heartbeat for the entire stopwatch.',
      inSig: 'DC Regulated +5.0V VCC Supply',
      outSig: '1.05 Hz Square Wave (0V to 5V digital clock pulses)',
      graphic: '⚡ [1.05 Hz Heartbeat Output] ───→'
    },
    {
      id: 'arch-latch',
      title: 'Stage 2: Control Logic & Clock Gating',
      chip: 'CD4011 Quad 2-Input NAND Gate',
      desc: 'Accepts Start and Stop inputs via cross-coupled NAND gates configured as a debounced SR latch. A third NAND gate acts as a clock pass gate, permitting the 1 Hz pulses to travel to the counters only when RUN = 1.',
      inSig: '1.05 Hz Clock from 555, Start SW, Stop SW',
      outSig: 'Gated 1.05 Hz Clock Stream (Enabled/Inhibited)',
      graphic: '⧉ [NAND SR Latch (RUN=1/0)] ───→'
    },
    {
      id: 'arch-sec-cnt',
      title: 'Stage 3: Seconds Synchronous BCD Counter',
      chip: 'CD4518 Dual BCD Up-Counter + CD4081 AND Gate',
      desc: 'Counter 1 counts seconds units from 0 to 9 (Modulo-10). On each 10th pulse, it clocks Counter 2 (Seconds Tens) from 0 to 5. When Tens hits 6 (0110), the CD4081 AND gate detects Q2=1 & Q1=1, resets Tens to 0, and triggers a carry pulse to Minutes.',
      inSig: 'Gated 1.05 Hz Clock Stream',
      outSig: '8-Bit BCD (00 to 59 Seconds) + Minute Carry Pulse',
      graphic: '🔢 [Modulo-10 & Modulo-6 Cascade] ───→'
    },
    {
      id: 'arch-min-cnt',
      title: 'Stage 4: Minutes Synchronous BCD Counter',
      chip: 'CD4518 Dual BCD Up-Counter + CD4081 AND Gate',
      desc: 'Driven by the carry pulse emitted by the Seconds stage every 60 seconds. Counter 1 counts Minutes Units (0 to 9), and Counter 2 counts Minutes Tens (0 to 5). Rollover occurs at 59:59 back to 00:00.',
      inSig: 'Minute Carry Pulse (1 pulse per 60 seconds)',
      outSig: '8-Bit BCD (00 to 59 Minutes)',
      graphic: '⏱ [Minutes Units 0-9 & Tens 0-5] ───→'
    },
    {
      id: 'arch-drivers',
      title: 'Stage 5: BCD-to-7-Segment Decoders',
      chip: '4x CD4511 CMOS Latched Decoder / Drivers',
      desc: 'Takes the four separate 4-bit BCD outputs (Minutes Tens, Minutes Units, Seconds Tens, Seconds Units) and decodes each into 7 independent high-current active-high signals (a, b, c, d, e, f, g).',
      inSig: '16 BCD lines (4 bits × 4 stages)',
      outSig: '28 Segment drive lines (7 lines × 4 digits)',
      graphic: '🔀 [BCD-to-7-Segment Matrix Decode] ───→'
    },
    {
      id: 'arch-display',
      title: 'Stage 6: Common-Cathode 7-Segment Displays',
      chip: '4x Common-Cathode 0.56" LED Displays',
      desc: 'Four physical common-cathode LED modules displaying time in MM:SS format. Current-limiting resistors (330Ω) protect each LED segment from excessive current and guarantee sharp, crisp luminescence.',
      inSig: '28 Active-high segment drive signals',
      outSig: 'Illuminated Numeric Digits (00:00 to 59:59)',
      graphic: '💡 [Glowing Physical LED MM:SS Readout]'
    }
  ];

  const archCards = document.querySelectorAll('.arch-module-card');
  const inspTitle = document.getElementById('insp-title');
  const inspChip = document.getElementById('insp-chip');
  const inspDesc = document.getElementById('insp-desc');
  const inspInSig = document.getElementById('insp-in-sig');
  const inspOutSig = document.getElementById('insp-out-sig');
  const inspGraphic = document.getElementById('insp-graphic-text');

  function selectArchStage(idx) {
    const data = archModules[idx];
    if (!data) return;

    archCards.forEach((c, i) => {
      if (i === idx) c.classList.add('active');
      else c.classList.remove('active');
    });

    if (inspTitle) inspTitle.textContent = data.title;
    if (inspChip) inspChip.textContent = data.chip;
    if (inspDesc) inspDesc.textContent = data.desc;
    if (inspInSig) inspInSig.textContent = data.inSig;
    if (inspOutSig) inspOutSig.textContent = data.outSig;
    if (inspGraphic) inspGraphic.textContent = data.graphic;
  }

  archCards.forEach((card, idx) => {
    card.addEventListener('click', () => {
      if (window.cyberAudio) window.cyberAudio.playClick();
      selectArchStage(idx);
    });
  });

  selectArchStage(0);

  // 4. Breadboard Layer Filter Buttons
  const bbFilterBtns = document.querySelectorAll('.btn-bb-filter');
  bbFilterBtns.forEach(btn => {
    btn.addEventListener('click', () => {
      bbFilterBtns.forEach(b => b.classList.remove('active'));
      btn.classList.add('active');
      const layer = btn.getAttribute('data-layer');
      if (window.filterBreadboardLayer) window.filterBreadboardLayer(layer);
      if (window.cyberAudio) window.cyberAudio.playClick();
    });
  });

  // 5. Scrollspy Navigation
  const navLinks = document.querySelectorAll('.cyber-nav .nav-link');
  const sections = document.querySelectorAll('section[id]');

  window.addEventListener('scroll', () => {
    let current = '';
    const scrollY = window.pageYOffset;

    sections.forEach(sec => {
      const top = sec.offsetTop - 140;
      const height = sec.offsetHeight;
      if (scrollY >= top && scrollY < top + height) {
        current = sec.getAttribute('id');
      }
    });

    navLinks.forEach(link => {
      link.classList.remove('active');
      if (link.getAttribute('href') === `#${current}`) {
        link.classList.add('active');
      }
    });
  });
});
