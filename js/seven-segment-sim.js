// Section 9: Giant Interactive 7-Segment Display & CD4511 BCD Decoder Simulator
(function() {
  const segmentMap = {
    0: { segs: ['a', 'b', 'c', 'd', 'e', 'f'], bcd: [0, 0, 0, 0] },
    1: { segs: ['b', 'c'], bcd: [0, 0, 0, 1] },
    2: { segs: ['a', 'b', 'g', 'e', 'd'], bcd: [0, 0, 1, 0] },
    3: { segs: ['a', 'b', 'g', 'c', 'd'], bcd: [0, 0, 1, 1] },
    4: { segs: ['f', 'g', 'b', 'c'], bcd: [0, 1, 0, 0] },
    5: { segs: ['a', 'f', 'g', 'c', 'd'], bcd: [0, 1, 0, 1] },
    6: { segs: ['a', 'f', 'g', 'e', 'c', 'd'], bcd: [0, 1, 1, 0] },
    7: { segs: ['a', 'b', 'c'], bcd: [0, 1, 1, 1] },
    8: { segs: ['a', 'b', 'c', 'd', 'e', 'f', 'g'], bcd: [1, 0, 0, 0] },
    9: { segs: ['a', 'b', 'c', 'd', 'f', 'g'], bcd: [1, 0, 0, 1] }
  };

  let currentDigit = 8;

  function renderDigit(digit) {
    currentDigit = digit;
    const config = segmentMap[digit];
    if (!config) return;

    // Update Segments
    const segments = ['a', 'b', 'c', 'd', 'e', 'f', 'g', 'dp'];
    segments.forEach(seg => {
      const el = document.getElementById(`large-seg-${seg}`);
      if (el) {
        if (config.segs.includes(seg)) {
          el.classList.add('active');
        } else {
          el.classList.remove('active');
        }
      }
    });

    // Update BCD inputs (D, C, B, A)
    const [d, c, b, a] = config.bcd;
    const bcdEl = document.getElementById('bcd-input-code');
    if (bcdEl) {
      bcdEl.textContent = `D=${d}  C=${c}  B=${b}  A=${a}   [ Binary: ${d}${c}${b}${a} ]`;
    }

    // Update CD4511 Output pins
    const cdPins = document.getElementById('cd4511-output-pins');
    if (cdPins) {
      const pinStates = ['a', 'b', 'c', 'd', 'e', 'f', 'g'].map(s => {
        return `${s.toUpperCase()}:${config.segs.includes(s) ? '1' : '0'}`;
      }).join('  ');
      cdPins.textContent = pinStates;
    }

    // Highlight digit picker button
    const buttons = document.querySelectorAll('.digit-pick-btn');
    buttons.forEach(btn => {
      if (parseInt(btn.getAttribute('data-digit')) === digit) {
        btn.classList.add('active');
      } else {
        btn.classList.remove('active');
      }
    });

    // Highlight Truth Table Row
    const rows = document.querySelectorAll('#cd4511-tt-body tr');
    rows.forEach(r => {
      if (parseInt(r.getAttribute('data-digit')) === digit) {
        r.classList.add('active-row');
      } else {
        r.classList.remove('active-row');
      }
    });
  }

  // Setup Digit Buttons
  const buttons = document.querySelectorAll('.digit-pick-btn');
  buttons.forEach(btn => {
    btn.addEventListener('click', () => {
      const d = parseInt(btn.getAttribute('data-digit'));
      if (window.cyberAudio) window.cyberAudio.playClick();
      renderDigit(d);
    });
  });

  // Segment Inspection Clicks
  const segElements = document.querySelectorAll('.large-seg-path');
  const inspectorText = document.getElementById('seg-inspector-info');
  segElements.forEach(seg => {
    seg.addEventListener('click', (e) => {
      const segId = seg.getAttribute('data-seg').toUpperCase();
      if (inspectorText) {
        inspectorText.innerHTML = `<strong>Segment ${segId} Inspected:</strong> Driven by CD4511 Pin output. Active for digits: <em>${getDigitsForSeg(segId.toLowerCase()).join(', ')}</em>.`;
      }
      if (window.cyberAudio) window.cyberAudio.playClick();
    });
  });

  function getDigitsForSeg(s) {
    const list = [];
    for (let d = 0; d <= 9; d++) {
      if (segmentMap[d].segs.includes(s)) list.push(d);
    }
    return list;
  }

  window.addEventListener('DOMContentLoaded', () => {
    renderDigit(0);
  });
})();
