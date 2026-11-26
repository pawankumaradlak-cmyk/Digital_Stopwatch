// Animated Ambient Circuit Canvas
(function() {
  const canvas = document.getElementById('ambient-circuit-canvas');
  if (!canvas) return;
  const ctx = canvas.getContext('2d');
  let width, height;
  let particles = [];
  let traces = [];

  function resize() {
    width = canvas.width = window.innerWidth;
    height = canvas.height = window.innerHeight;
    initCircuit();
  }

  function initCircuit() {
    traces = [];
    particles = [];
    const numTraces = Math.floor(width / 90);

    for (let i = 0; i < numTraces; i++) {
      const startX = (i + 0.5) * (width / numTraces);
      let x = startX;
      let y = 0;
      const points = [{x, y}];

      while (y < height) {
        y += 40 + Math.random() * 80;
        if (Math.random() > 0.4) {
          x += (Math.random() > 0.5 ? 1 : -1) * (20 + Math.random() * 40);
        }
        points.push({x, y});
      }
      traces.push(points);

      // Add 1-2 particles per trace
      for (let p = 0; p < 2; p++) {
        particles.push({
          traceIdx: i,
          progress: Math.random(),
          speed: 0.0006 + Math.random() * 0.0012,
          size: 2 + Math.random() * 2,
          color: Math.random() > 0.3 ? '#00f3ff' : '#0077ff'
        });
      }
    }
  }

  function getPointOnTrace(points, t) {
    if (!points || points.length < 2) return {x: 0, y: 0};
    const totalSegments = points.length - 1;
    const scaledT = t * totalSegments;
    const segIdx = Math.min(Math.floor(scaledT), totalSegments - 1);
    const segT = scaledT - segIdx;
    const p1 = points[segIdx];
    const p2 = points[segIdx + 1];
    return {
      x: p1.x + (p2.x - p1.x) * segT,
      y: p1.y + (p2.y - p1.y) * segT
    };
  }

  function render() {
    ctx.clearRect(0, 0, width, height);

    // Draw static traces
    ctx.lineWidth = 1;
    ctx.strokeStyle = 'rgba(0, 243, 255, 0.06)';
    traces.forEach(points => {
      ctx.beginPath();
      ctx.moveTo(points[0].x, points[0].y);
      for (let i = 1; i < points.length; i++) {
        ctx.lineTo(points[i].x, points[i].y);
      }
      ctx.stroke();

      // Draw junction dots
      points.forEach(pt => {
        ctx.fillStyle = 'rgba(0, 243, 255, 0.12)';
        ctx.fillRect(pt.x - 1.5, pt.y - 1.5, 3, 3);
      });
    });

    // Draw flowing particles
    particles.forEach(p => {
      p.progress += p.speed;
      if (p.progress > 1) p.progress = 0;

      const pos = getPointOnTrace(traces[p.traceIdx], p.progress);
      ctx.shadowBlur = 8;
      ctx.shadowColor = p.color;
      ctx.fillStyle = p.color;
      ctx.beginPath();
      ctx.arc(pos.x, pos.y, p.size, 0, Math.PI * 2);
      ctx.fill();
    });

    ctx.shadowBlur = 0;
    requestAnimationFrame(render);
  }

  window.addEventListener('resize', resize);
  window.addEventListener('DOMContentLoaded', () => {
    resize();
    render();
  });
})();
