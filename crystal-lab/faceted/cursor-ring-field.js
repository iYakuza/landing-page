(() => {
  'use strict';

  const stage = document.getElementById('stage');
  const canvas = document.getElementById('cursor-ring-canvas');
  if (!stage || !canvas) return;

  const ctx = canvas.getContext('2d', { alpha: true });
  if (!ctx) return;

  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
  const clamp = (value, min, max) => Math.max(min, Math.min(max, value));
  const particles = [];
  const spacing = 38;
  const pointer = { x: -1000, y: -1000, targetX: -1000, targetY: -1000, active: false, lastMove: 0, pulseAt: -10000 };
  let width = 1;
  let height = 1;
  let dpr = 1;
  let raf = 0;
  let lastFrame = 0;
  let visible = !document.hidden;

  function seeded(x, y) {
    const value = Math.sin(x * 127.1 + y * 311.7) * 43758.5453;
    return value - Math.floor(value);
  }

  function rebuild() {
    dpr = Math.min(1.5, window.devicePixelRatio || 1);
    width = Math.max(1, stage.clientWidth);
    height = Math.max(1, stage.clientHeight);
    canvas.width = Math.round(width * dpr);
    canvas.height = Math.round(height * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    particles.length = 0;
    const columns = Math.ceil(width / spacing) + 2;
    const rows = Math.ceil(height / spacing) + 2;
    for (let y = -1; y < rows; y++) {
      for (let x = -1; x < columns; x++) {
        const seed = seeded(x, y);
        particles.push({
          x: x * spacing + (seed - .5) * 11,
          y: y * spacing + (seeded(y, x) - .5) * 11,
          phase: seeded(x + 19, y - 7) * Math.PI * 2,
          length: 5 + seeded(x + 5, y + 13) * 2.5
        });
      }
    }
    render(performance.now());
  }

  function movePointer(event) {
    const rect = stage.getBoundingClientRect();
    const x = event.clientX - rect.left;
    const y = event.clientY - rect.top;
    const moved = Math.hypot(x - pointer.targetX, y - pointer.targetY);
    pointer.targetX = x;
    pointer.targetY = y;
    pointer.active = true;
    pointer.lastMove = performance.now();
    if (reduceMotion.matches) { pointer.x = x; pointer.y = y; }
    if (moved > 8) pointer.pulseAt = pointer.lastMove;
    if (reduceMotion.matches) render(pointer.lastMove);
    else start();
  }

  function render(now) {
    if (!ctx) return;
    ctx.clearRect(0, 0, width, height);

    // A restrained dotted field gives the moving particles a stable spatial reference.
    ctx.fillStyle = 'rgba(238, 216, 177, 0.075)';
    for (let y = spacing / 2; y < height; y += spacing) {
      for (let x = spacing / 2; x < width; x += spacing) {
        ctx.fillRect(x, y, 1, 1);
      }
    }

    const idle = pointer.active ? clamp(1 - (now - pointer.lastMove) / 1800) : 0;
    const pulseAge = (now - pointer.pulseAt) / 1000;
    const pulse = pulseAge >= 0 && pulseAge < 1.35 ? 1 - pulseAge / 1.35 : 0;
    const ringRadius = 34 + Math.max(0, pulseAge) * 205;
    const px = pointer.x;
    const py = pointer.y;

    for (const particle of particles) {
      const dx = particle.x - px;
      const dy = particle.y - py;
      const distance = Math.hypot(dx, dy);
      const near = idle * Math.exp(-(distance * distance) / (2 * 155 * 155));
      const ringDistance = Math.abs(distance - ringRadius);
      const wave = pulse * Math.exp(-(ringDistance * ringDistance) / (2 * 25 * 25));
      const angle = Math.atan2(dy, dx);
      const push = near * 19 + wave * 13;
      const x = particle.x + Math.cos(angle) * push;
      const y = particle.y + Math.sin(angle) * push;
      const length = particle.length + near * 5 + wave * 8;
      const thickness = 1.35 + near * 1.3 + wave * 1.2;
      const alpha = .12 + near * .28 + wave * .58;
      const warm = near * .7 + wave;
      const color = warm > .25 ? '247, 220, 166' : '194, 154, 96';

      ctx.save();
      ctx.translate(x, y);
      ctx.rotate(angle + Math.PI / 2 + Math.sin(now / 1700 + particle.phase) * .035 * (reduceMotion.matches ? 0 : 1));
      ctx.fillStyle = 'rgba(' + color + ', ' + alpha + ')';
      ctx.beginPath();
      ctx.roundRect(-thickness / 2, -length / 2, thickness, length, thickness / 2);
      ctx.fill();
      ctx.restore();
    }

    if (pulse > 0) {
      const gradient = ctx.createRadialGradient(px, py, Math.max(0, ringRadius - 28), px, py, ringRadius + 28);
      gradient.addColorStop(0, 'rgba(231, 189, 100, 0)');
      gradient.addColorStop(.48, 'rgba(231, 189, 100, ' + (.14 * pulse) + ')');
      gradient.addColorStop(.55, 'rgba(247, 230, 196, ' + (.24 * pulse) + ')');
      gradient.addColorStop(1, 'rgba(231, 189, 100, 0)');
      ctx.strokeStyle = gradient;
      ctx.lineWidth = 1.2;
      ctx.beginPath();
      ctx.arc(px, py, ringRadius, 0, Math.PI * 2);
      ctx.stroke();
    }
  }

  function frame(now) {
    raf = 0;
    if (!visible || reduceMotion.matches) return;
    const dt = Math.min(64, now - (lastFrame || now));
    lastFrame = now;
    const ease = 1 - Math.exp(-dt / 58);
    pointer.x += (pointer.targetX - pointer.x) * ease;
    pointer.y += (pointer.targetY - pointer.y) * ease;
    render(now);
    if (pointer.active && now - pointer.lastMove > 1800 && now - pointer.pulseAt > 1500) {
      pointer.active = false;
      pointer.targetX = pointer.targetY = pointer.x = pointer.y = -1000;
      render(now);
      return;
    }
    raf = requestAnimationFrame(frame);
  }

  function start() {
    if (!visible || reduceMotion.matches || raf) return;
    lastFrame = performance.now();
    raf = requestAnimationFrame(frame);
  }

  stage.addEventListener('pointermove', movePointer, { passive: true });
  stage.addEventListener('pointerdown', event => {
    pointer.pulseAt = performance.now();
    movePointer(event);
  }, { passive: true });
  stage.addEventListener('pointerleave', () => {
    pointer.lastMove = performance.now() - 1800;
    if (reduceMotion.matches) render(performance.now());
  }, { passive: true });

  document.addEventListener('visibilitychange', () => {
    visible = !document.hidden;
    if (!visible && raf) {
      cancelAnimationFrame(raf);
      raf = 0;
    } else if (visible) start();
  });

  reduceMotion.addEventListener?.('change', () => {
    if (raf) cancelAnimationFrame(raf);
    raf = 0;
    if (reduceMotion.matches) render(performance.now());
    else start();
  });

  window.addEventListener('resize', rebuild, { passive: true });
  rebuild();
  if (!reduceMotion.matches) start();
})();