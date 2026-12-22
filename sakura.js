window.SakuraEngine = (function() {
  let branches = [];
  let blossoms = [];
  let petals = [];
  let fireflies = [];
  let w = 0, h = 0;

  function buildTree(width, height) {
    w = width;
    h = height;
    branches = [];
    blossoms = [];
    petals = [];
    fireflies = [];

    const startX = w * 0.84;
    const startY = h;
    const trunkLen = Math.min(h * 0.24, 195);

    function grow(x, y, len, angle, depth, thick) {
      const endX = x + Math.cos(angle) * len;
      const endY = y + Math.sin(angle) * len;
      branches.push({
        x1: x, y1: y, x2: endX, y2: endY,
        depth: depth,
        thick: thick,
        unlockPct: Math.max(0, (depth - 1) * 11)
      });

      if (depth >= 4) {
        const count = depth === 6 ? 4 : 2;
        for (let i = 0; i < count; i++) {
          blossoms.push({
            x: endX + (Math.random() - 0.5) * 26,
            y: endY + (Math.random() - 0.5) * 26,
            size: 3.5 + Math.random() * 4.5,
            threshold: Math.random() * 88,
            phase: Math.random() * Math.PI * 2,
            isNeon: Math.random() > 0.65
          });
        }
      }

      if (depth < 6) {
        const spread = 0.34 + Math.random() * 0.16;
        grow(endX, endY, len * (0.74 + Math.random() * 0.08), angle - spread, depth + 1, thick * 0.68);
        grow(endX, endY, len * (0.74 + Math.random() * 0.08), angle + spread * 0.85, depth + 1, thick * 0.68);
        if (depth === 2 || depth === 3) {
          grow(endX, endY, len * 0.65, angle + (Math.random() - 0.5) * 0.25, depth + 1, thick * 0.55);
        }
      }
    }

    grow(startX, startY, trunkLen, -Math.PI / 2 - 0.14, 1, 16);

    for (let i = 0; i < 65; i++) {
      petals.push({
        x: Math.random() * w,
        y: Math.random() * h,
        vx: -0.6 - Math.random() * 1.1,
        vy: 0.5 + Math.random() * 1.2,
        size: 3 + Math.random() * 4,
        rot: Math.random() * Math.PI * 2,
        vrot: (Math.random() - 0.5) * 0.05,
        minPct: (i / 65) * 85
      });
    }

    for (let i = 0; i < 30; i++) {
      fireflies.push({
        x: w * 0.55 + Math.random() * w * 0.45,
        y: h * 0.25 + Math.random() * h * 0.7,
        r: 1.5 + Math.random() * 2,
        phase: Math.random() * Math.PI * 2
      });
    }
  }

  function render(ctx, width, height, pct, time) {
    if (width !== w || height !== h || branches.length === 0) {
      buildTree(width, height);
    }

    const vitality = Math.min(1, pct / 90);

    // Roots glow
    ctx.save();
    for (let i = 0; i < branches.length; i++) {
      const b = branches[i];
      if (pct < b.unlockPct * 0.5 && b.depth > 4) continue;

      const sway = b.depth > 3 ? Math.sin(time * 0.0015 + b.depth) * (b.depth * 0.45) : 0;
      ctx.beginPath();
      ctx.moveTo(b.x1, b.y1);
      ctx.lineTo(b.x2 + sway, b.y2);

      if (vitality < 0.3) {
        ctx.strokeStyle = '#1b1622';
        ctx.shadowBlur = 0;
      } else if (vitality < 0.75) {
        ctx.strokeStyle = '#2d1c2e';
        ctx.shadowColor = 'rgba(255, 42, 133, 0.25)';
        ctx.shadowBlur = 6;
      } else {
        ctx.strokeStyle = '#3b2038';
        ctx.shadowColor = 'rgba(255, 90, 165, 0.45)';
        ctx.shadowBlur = 10;
      }
      ctx.lineWidth = b.thick;
      ctx.lineCap = 'round';
      ctx.stroke();
    }

    // Blossoms
    for (let i = 0; i < blossoms.length; i++) {
      const bl = blossoms[i];
      if (pct < bl.threshold) continue;
      const bloomScale = Math.min(1, (pct - bl.threshold + 8) / 14);
      const pulse = 1 + Math.sin(time * 0.003 + bl.phase) * 0.12;
      const sway = Math.sin(time * 0.0015 + 5) * 2.5;
      const r = bl.size * bloomScale * pulse;

      ctx.beginPath();
      ctx.arc(bl.x + sway, bl.y, r, 0, Math.PI * 2);
      if (bl.isNeon) {
        ctx.fillStyle = 'rgba(255, 70, 155, 0.92)';
        ctx.shadowColor = '#ff2a85';
        ctx.shadowBlur = 12;
      } else {
        ctx.fillStyle = 'rgba(255, 185, 215, 0.88)';
        ctx.shadowColor = '#ff85b8';
        ctx.shadowBlur = 7;
      }
      ctx.fill();
    }

    // Falling petals or ash
    for (let i = 0; i < petals.length; i++) {
      const p = petals[i];
      p.x += p.vx + Math.sin(time * 0.001 + i) * 0.35;
      p.y += p.vy;
      p.rot += p.vrot;
      if (p.x < -20) p.x = w + 10;
      if (p.y > h + 20) { p.y = -10; p.x = Math.random() * w; }

      ctx.save();
      ctx.translate(p.x, p.y);
      ctx.rotate(p.rot);
      ctx.beginPath();
      if (pct >= p.minPct && pct > 12) {
        ctx.ellipse(0, 0, p.size, p.size * 0.55, 0, 0, Math.PI * 2);
        ctx.fillStyle = 'rgba(255, 120, 180, 0.78)';
        ctx.shadowColor = '#ff2a85';
        ctx.shadowBlur = 6;
      } else {
        ctx.rect(-1.5, -1.5, 3, 3);
        ctx.fillStyle = 'rgba(130, 120, 140, 0.35)';
      }
      ctx.fill();
      ctx.restore();
    }

    // Cyber fireflies at > 35%
    if (pct > 35) {
      const alpha = Math.min(0.85, (pct - 35) / 65);
      for (let i = 0; i < fireflies.length; i++) {
        const f = fireflies[i];
        const fx = f.x + Math.sin(time * 0.0012 + f.phase) * 14;
        const fy = f.y + Math.cos(time * 0.001 + f.phase) * 10;
        const glow = (0.4 + 0.6 * Math.sin(time * 0.004 + f.phase)) * alpha;
        ctx.beginPath();
        ctx.arc(fx, fy, f.r, 0, Math.PI * 2);
        ctx.fillStyle = `rgba(0, 255, 170, ${glow})`;
        ctx.shadowColor = '#00ff88';
        ctx.shadowBlur = 10;
        ctx.fill();
      }
    }

    ctx.restore();
  }

  return { render };
})();
