class SakuraTreeEngine {
  constructor() {
    this.petals = [];
    this.ash = [];
    this.fireflies = [];
    this.treeSeed = [];
    this.initParticles();
    this.generateTreeStructure();
  }

  initParticles() {
    for (let i = 0; i < 65; i++) {
      this.petals.push({
        x: Math.random(),
        y: Math.random(),
        size: 3 + Math.random() * 5,
        speedX: 0.0004 + Math.random() * 0.0008,
        speedY: 0.0006 + Math.random() * 0.0012,
        rot: Math.random() * Math.PI * 2,
        rotSpeed: (Math.random() - 0.5) * 0.04,
        swayOffset: Math.random() * 10
      });
    }
    for (let i = 0; i < 45; i++) {
      this.ash.push({
        x: Math.random(),
        y: Math.random(),
        size: 1.5 + Math.random() * 2.5,
        speedY: -0.0003 - Math.random() * 0.0006,
        sway: Math.random() * 6
      });
    }
    for (let i = 0; i < 30; i++) {
      this.fireflies.push({
        x: Math.random(),
        y: 0.2 + Math.random() * 0.75,
        phase: Math.random() * Math.PI * 2,
        speed: 0.02 + Math.random() * 0.03,
        size: 1.5 + Math.random() * 2.5
      });
    }
  }

  generateTreeStructure() {
    let s = 4219;
    const rand = () => {
      s = (s * 16807) % 2147483647;
      return (s - 1) / 2147483646;
    };

    const buildBranch = (x, y, angle, length, width, depth) => {
      if (depth > 7) return null;
      const endX = x + Math.cos(angle) * length;
      const endY = y + Math.sin(angle) * length;
      const cpX = (x + endX) / 2 + (rand() - 0.5) * length * 0.22;
      const cpY = (y + endY) / 2 + (rand() - 0.5) * length * 0.22;

      const blossoms = [];
      if (depth >= 4) {
        const count = depth === 7 ? 7 : (depth === 6 ? 5 : 3);
        for (let i = 0; i < count; i++) {
          blossoms.push({
            ox: (rand() - 0.5) * (28 - depth * 2),
            oy: (rand() - 0.5) * (24 - depth * 2),
            radius: 3.5 + rand() * 5.5,
            threshold: 0.15 + rand() * 0.72,
            hueShift: (rand() - 0.5) * 18,
            hasGlow: rand() > 0.45
          });
        }
      }

      const spread = 0.34 + rand() * 0.16;
      const lenFactor = 0.73 + rand() * 0.1;

      const left = buildBranch(endX, endY, angle - spread, length * lenFactor, width * 0.68, depth + 1);
      const right = buildBranch(endX, endY, angle + spread * 0.9, length * lenFactor, width * 0.68, depth + 1);
      let mid = null;
      if (depth < 4 && rand() > 0.45) {
        mid = buildBranch(endX, endY, angle + (rand() - 0.5) * 0.2, length * 0.68, width * 0.55, depth + 2);
      }

      return { x, y, cpX, cpY, endX, endY, width, depth, blossoms, left, right, mid };
    };

    this.rootBranch = buildBranch(0, 0, -Math.PI / 2 - 0.06, 1, 1, 0);
  }

  lerp(a, b, t) {
    return a + (b - a) * Math.max(0, Math.min(1, t));
  }

  draw(ctx, w, h, progress, time) {
    const p = Math.max(0, Math.min(1, progress / 100));
    const bloomRatio = Math.min(1, p / 0.90);

    const baseX = w < 768 ? w * 0.82 : w * 0.84;
    const baseY = h * 0.96;
    const scale = Math.min(w, h) * (w < 768 ? 0.24 : 0.27);
    const baseWidth = Math.max(12, scale * 0.13);

    this.drawRootsAndAura(ctx, baseX, baseY, scale, bloomRatio, time);

    ctx.save();
    ctx.translate(baseX, baseY);
    this.renderBranch(ctx, this.rootBranch, scale, baseWidth, bloomRatio, time, false);
    this.renderBranch(ctx, this.rootBranch, scale, baseWidth, bloomRatio, time, true);
    ctx.restore();

    this.drawParticles(ctx, w, h, bloomRatio, time);
  }

  drawRootsAndAura(ctx, bx, by, scale, bloom, time) {
    if (bloom > 0.1) {
      const auraGrad = ctx.createRadialGradient(bx, by - scale * 1.6, 10, bx, by - scale * 1.6, scale * 2.4);
      auraGrad.addColorStop(0, `rgba(255, 77, 166, ${0.06 + bloom * 0.16})`);
      auraGrad.addColorStop(0.55, `rgba(0, 240, 255, ${bloom * 0.06})`);
      auraGrad.addColorStop(1, 'rgba(0, 0, 0, 0)');
      ctx.fillStyle = auraGrad;
      ctx.fillRect(0, 0, ctx.canvas.width, ctx.canvas.height);
    }

    ctx.save();
    ctx.strokeStyle = bloom < 0.35 ? '#1b161e' : '#2c1e2e';
    ctx.lineCap = 'round';
    for (let i = -3; i <= 3; i++) {
      if (i === 0) continue;
      ctx.lineWidth = Math.max(2, scale * 0.045);
      ctx.beginPath();
      ctx.moveTo(bx + i * 4, by - 6);
      ctx.quadraticCurveTo(bx + i * scale * 0.18, by + 4, bx + i * scale * 0.36, by + 18);
      ctx.stroke();
    }
    ctx.restore();
  }

  renderBranch(ctx, node, scale, width, bloom, time, blossomsOnly) {
    if (!node) return;
    if (node.depth > 5 && bloom < 0.25 && !blossomsOnly) return;

    const sway = Math.sin(time * 0.0014 + node.depth * 0.8) * (node.depth * 0.004) * (0.4 + bloom * 0.6);
    const x1 = node.x * scale;
    const y1 = node.y * scale;
    const cpX = (node.cpX + sway) * scale;
    const cpY = node.cpY * scale;
    const x2 = (node.endX + sway * 1.4) * scale;
    const y2 = node.endY * scale;

    if (!blossomsOnly) {
      const r = Math.round(this.lerp(28, 56, bloom));
      const g = Math.round(this.lerp(22, 30, bloom));
      const b = Math.round(this.lerp(30, 48, bloom));

      ctx.strokeStyle = `rgb(${r},${g},${b})`;
      ctx.lineWidth = Math.max(1.2, node.width * width);
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(x1, y1);
      ctx.quadraticCurveTo(cpX, cpY, x2, y2);
      ctx.stroke();

      if (bloom > 0.35 && node.depth <= 4) {
        ctx.strokeStyle = `rgba(255, 90, 175, ${(bloom - 0.35) * 0.35})`;
        ctx.lineWidth = Math.max(0.8, node.width * width * 0.25);
        ctx.beginPath();
        ctx.moveTo(x1 - 1.5, y1);
        ctx.quadraticCurveTo(cpX - 1.5, cpY, x2 - 1.5, y2);
        ctx.stroke();
      }
    } else if (node.blossoms.length > 0) {
      for (const fl of node.blossoms) {
        if (bloom < fl.threshold) continue;
        const localScale = Math.min(1, (bloom - fl.threshold) / 0.18);
        const rad = fl.radius * localScale * (scale / 210);
        if (rad < 0.8) continue;

        const fx = x2 + fl.ox * (scale / 220);
        const fy = y2 + fl.oy * (scale / 220);

        ctx.save();
        ctx.translate(fx, fy);
        if (fl.hasGlow && bloom > 0.5) {
          ctx.shadowColor = '#ff4da6';
          ctx.shadowBlur = 10 * bloom;
        }
        ctx.fillStyle = `hsla(${332 + fl.hueShift}, 95%, ${68 + localScale * 12}%, ${0.78 + localScale * 0.2})`;
        for (let k = 0; k < 5; k++) {
          const a = (k * Math.PI * 2) / 5 + time * 0.0003;
          ctx.beginPath();
          ctx.ellipse(Math.cos(a) * rad * 0.55, Math.sin(a) * rad * 0.55, rad * 0.58, rad * 0.34, a, 0, Math.PI * 2);
          ctx.fill();
        }
        ctx.fillStyle = '#fff0f7';
        ctx.beginPath();
        ctx.arc(0, 0, rad * 0.24, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      }
    }

    this.renderBranch(ctx, node.left, scale, width, bloom, time, blossomsOnly);
    this.renderBranch(ctx, node.right, scale, width, bloom, time, blossomsOnly);
    this.renderBranch(ctx, node.mid, scale, width, bloom, time, blossomsOnly);
  }

  drawParticles(ctx, w, h, bloom, time) {
    if (bloom < 0.55) {
      const ashAlpha = (0.55 - bloom) * 0.85;
      ctx.fillStyle = `rgba(170, 155, 175, ${ashAlpha})`;
      for (const a of this.ash) {
        a.y += a.speedY;
        a.x += Math.sin(time * 0.001 + a.sway) * 0.0003;
        if (a.y < 0) a.y = 1;
        ctx.beginPath();
        ctx.arc(a.x * w, a.y * h, a.size, 0, Math.PI * 2);
        ctx.fill();
      }
    }

    if (bloom > 0.2) {
      const activeCount = Math.floor(this.petals.length * bloom);
      for (let i = 0; i < activeCount; i++) {
        const pt = this.petals[i];
        pt.x -= pt.speedX * (0.7 + bloom * 0.6);
        pt.y += pt.speedY;
        pt.rot += pt.rotSpeed;
        if (pt.x < -0.05) pt.x = 1.05;
        if (pt.y > 1.05) {
          pt.y = -0.05;
          pt.x = 0.3 + Math.random() * 0.75;
        }

        const px = pt.x * w + Math.sin(time * 0.002 + pt.swayOffset) * 14;
        const py = pt.y * h;

        ctx.save();
        ctx.translate(px, py);
        ctx.rotate(pt.rot);
        ctx.fillStyle = `rgba(255, 115, 185, ${0.45 + bloom * 0.45})`;
        ctx.beginPath();
        ctx.ellipse(0, 0, pt.size, pt.size * 0.52, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      }
    }

    if (bloom > 0.65) {
      const ffCount = Math.floor(this.fireflies.length * ((bloom - 0.65) / 0.35));
      for (let i = 0; i < ffCount; i++) {
        const ff = this.fireflies[i];
        const pulse = 0.35 + 0.65 * Math.abs(Math.sin(time * 0.002 + ff.phase));
        const fx = ff.x * w + Math.cos(time * 0.001 + ff.phase) * 20;
        const fy = ff.y * h + Math.sin(time * 0.0015 + ff.phase) * 15;
        ctx.fillStyle = `rgba(0, 245, 212, ${pulse * 0.75})`;
        ctx.beginPath();
        ctx.arc(fx, fy, ff.size, 0, Math.PI * 2);
        ctx.fill();
      }
    }
  }
}

window.SakuraTreeEngine = SakuraTreeEngine;
