window.CyberCity = (function() {
  const buildings = [];
  const speeders = [];
  const sparks = [];
  let inited = false;

  function init(w, h) {
    buildings.length = 0;
    speeders.length = 0;
    sparks.length = 0;
    const cols = Math.max(14, Math.floor(w / 55));
    for (let i = 0; i < cols; i++) {
      const bw = (w / cols) * (0.75 + Math.random() * 0.45);
      const bx = i * (w / cols);
      const bh = h * (0.28 + Math.random() * 0.46);
      const layer = i % 3;
      const windows = [];
      const rows = Math.floor(bh / 16);
      const wCols = Math.max(2, Math.floor(bw / 14));
      for (let r = 1; r < rows - 1; r++) {
        for (let c = 0; c < wCols; c++) {
          windows.push({
            rx: (c + 0.35) / wCols,
            ry: r / rows,
            seed: Math.random(),
            color: Math.random() > 0.35 ? '#00f0ff' : (Math.random() > 0.5 ? '#ff2a85' : '#ffb800')
          });
        }
      }
      buildings.push({
        x: bx,
        w: bw,
        h: bh,
        layer,
        ruinDepth: 0.15 + Math.random() * 0.25,
        hasSpire: Math.random() > 0.55,
        hasSign: Math.random() > 0.62,
        signText: ['AKTAU', 'CYBER', '2027', 'STCW', 'NEON', 'HOPE'][i % 6],
        signColor: i % 2 === 0 ? '#00f0ff' : '#ff2a85',
        windows
      });
    }
    for (let i = 0; i < 14; i++) {
      speeders.push({
        x: Math.random() * w,
        y: h * (0.15 + Math.random() * 0.5),
        vx: (Math.random() > 0.5 ? 1 : -1) * (1.2 + Math.random() * 2.5),
        color: Math.random() > 0.5 ? '#00f0ff' : '#ff2a85',
        len: 18 + Math.random() * 26
      });
    }
    for (let i = 0; i < 35; i++) {
      sparks.push({
        x: Math.random() * w,
        y: h * (0.3 + Math.random() * 0.7),
        vy: -0.4 - Math.random() * 1.1,
        vx: (Math.random() - 0.5) * 0.8,
        alpha: Math.random()
      });
    }
    inited = true;
  }

  function draw(ctx, w, h, pct, time) {
    if (!inited || buildings.length === 0) init(w, h);
    const p = Math.max(0, Math.min(100, pct)) / 100;
    const repair = Math.min(1, p / 0.85);

    const skyGrad = ctx.createLinearGradient(0, 0, 0, h);
    if (p < 0.31) {
      skyGrad.addColorStop(0, '#05060b');
      skyGrad.addColorStop(0.65, '#120914');
      skyGrad.addColorStop(1, '#1a0a12');
    } else if (p < 0.7) {
      skyGrad.addColorStop(0, '#070a18');
      skyGrad.addColorStop(0.65, '#16132b');
      skyGrad.addColorStop(1, '#261724');
    } else {
      skyGrad.addColorStop(0, '#061024');
      skyGrad.addColorStop(0.6, '#122242');
      skyGrad.addColorStop(1, '#1f1638');
    }
    ctx.fillStyle = skyGrad;
    ctx.fillRect(0, 0, w, h);

    // Cyber moon / sun halo
    const sunR = Math.min(w, h) * 0.16;
    const sunX = w * 0.75;
    const sunY = h * 0.24;
    const sunGrad = ctx.createRadialGradient(sunX, sunY, sunR * 0.1, sunX, sunY, sunR * 1.6);
    if (p < 0.31) {
      sunGrad.addColorStop(0, 'rgba(255, 51, 85, 0.35)');
      sunGrad.addColorStop(1, 'rgba(255, 51, 85, 0)');
    } else if (p < 0.7) {
      sunGrad.addColorStop(0, 'rgba(255, 184, 0, 0.42)');
      sunGrad.addColorStop(1, 'rgba(255, 184, 0, 0)');
    } else {
      sunGrad.addColorStop(0, 'rgba(0, 240, 255, 0.45)');
      sunGrad.addColorStop(0.5, 'rgba(255, 42, 133, 0.22)');
      sunGrad.addColorStop(1, 'rgba(0, 240, 255, 0)');
    }
    ctx.fillStyle = sunGrad;
    ctx.beginPath();
    ctx.arc(sunX, sunY, sunR * 1.6, 0, Math.PI * 2);
    ctx.fill();

    // Buildings sorted by layer
    for (let layer = 0; layer < 3; layer++) {
      for (const b of buildings) {
        if (b.layer !== layer) continue;
        const intactH = b.h * (1 - b.ruinDepth * (1 - repair));
        const topY = h - intactH;

        ctx.fillStyle = layer === 0 ? '#090c17' : (layer === 1 ? '#0c1020' : '#10162b');
        ctx.beginPath();
        ctx.moveTo(b.x, h);
        ctx.lineTo(b.x, topY);
        if (repair < 0.92) {
          const jag = (1 - repair) * 26;
          ctx.lineTo(b.x + b.w * 0.25, topY + jag);
          ctx.lineTo(b.x + b.w * 0.5, topY + jag * 0.3);
          ctx.lineTo(b.x + b.w * 0.75, topY + jag * 1.1);
          ctx.lineTo(b.x + b.w, topY + jag * 0.4);
        } else {
          ctx.lineTo(b.x + b.w, topY);
        }
        ctx.lineTo(b.x + b.w, h);
        ctx.closePath();
        ctx.fill();

        // Building outline glow
        ctx.strokeStyle = p > 0.65 ? 'rgba(0, 240, 255, 0.22)' : 'rgba(255, 255, 255, 0.05)';
        ctx.lineWidth = 1;
        ctx.stroke();

        // Spire when repaired > 50%
        if (b.hasSpire && repair > 0.45) {
          const spireH = 28 * ((repair - 0.45) / 0.55);
          ctx.strokeStyle = '#00f0ff';
          ctx.beginPath();
          ctx.moveTo(b.x + b.w * 0.5, topY);
          ctx.lineTo(b.x + b.w * 0.5, topY - spireH);
          ctx.stroke();
          ctx.fillStyle = '#ff2a85';
          ctx.beginPath();
          ctx.arc(b.x + b.w * 0.5, topY - spireH, 2.2, 0, Math.PI * 2);
          ctx.fill();
        }

        // Lit windows proportional to progress
        const litThreshold = 0.08 + p * 0.85;
        for (const win of b.windows) {
          if (win.seed > litThreshold) continue;
          const wy = h - b.h + win.ry * b.h;
          if (wy < topY + 8) continue;
          const wx = b.x + win.rx * b.w;
          const flicker = 0.65 + 0.35 * Math.sin(time * 2 + win.seed * 20);
          ctx.fillStyle = win.color;
          ctx.globalAlpha = flicker * (0.35 + p * 0.55);
          ctx.fillRect(wx, wy, 5, 7);
        }
        ctx.globalAlpha = 1;

        // Hologram neon signs when p > 0.35
        if (b.hasSign && p > 0.35 && layer >= 1) {
          const signAlpha = Math.min(1, (p - 0.35) / 0.4);
          ctx.save();
          ctx.globalAlpha = signAlpha * (0.75 + 0.25 * Math.sin(time * 4));
          ctx.fillStyle = b.signColor;
          ctx.font = 'bold 10px monospace';
          ctx.fillText(b.signText, b.x + 8, topY + 24);
          ctx.restore();
        }
      }
    }

    // Ash/sparks when ruined (p < 0.6)
    if (p < 0.6) {
      const ashFactor = 1 - p / 0.6;
      for (const s of sparks) {
        s.y += s.vy;
        s.x += s.vx + Math.sin(time + s.y * 0.02) * 0.3;
        if (s.y < 0) { s.y = h; s.x = Math.random() * w; }
        ctx.fillStyle = `rgba(255, 85, 60, ${0.45 * ashFactor * s.alpha})`;
        ctx.fillRect(s.x, s.y, 2, 2);
      }
    }

    // Flying neon speeders when p > 0.25
    if (p > 0.25) {
      const activeCount = Math.floor(speeders.length * Math.min(1, (p - 0.25) / 0.6));
      for (let i = 0; i < activeCount; i++) {
        const sp = speeders[i];
        sp.x += sp.vx * (0.8 + p * 0.8);
        if (sp.x > w + 50) sp.x = -50;
        if (sp.x < -50) sp.x = w + 50;
        ctx.strokeStyle = sp.color;
        ctx.globalAlpha = 0.55;
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.moveTo(sp.x, sp.y);
        ctx.lineTo(sp.x - Math.sign(sp.vx) * sp.len, sp.y);
        ctx.stroke();
      }
      ctx.globalAlpha = 1;
    }
  }

  return { init, draw };
})();
