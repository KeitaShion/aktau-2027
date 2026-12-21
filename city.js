window.CyberCityEngine = (function () {
  let buildings = [];
  let speeders = [];
  let smokeParticles = [];
  let sparks = [];
  let initialized = false;
  let lastW = 0;
  let lastH = 0;

  function seededRandom(seed) {
    let x = Math.sin(seed++) * 10000;
    return x - Math.floor(x);
  }

  function initCity(w, h) {
    lastW = w;
    lastH = h;
    buildings = [];
    speeders = [];
    smokeParticles = [];
    sparks = [];

    const layers = [
      { depth: 0, count: 16, minH: 0.35, maxH: 0.72, minW: 55, maxW: 110, baseColor: '#070812', neonAlpha: 0.35 },
      { depth: 1, count: 12, minH: 0.25, maxH: 0.56, minW: 70, maxW: 140, baseColor: '#0a0c1b', neonAlpha: 0.65 },
      { depth: 2, count: 8,  minH: 0.16, maxH: 0.40, minW: 90, maxW: 180, baseColor: '#0e1124', neonAlpha: 0.95 }
    ];

    let seed = 1337;
    const neonPalette = ['#ff2a85', '#00f3ff', '#ffb800', '#00ffa3', '#b829ff'];

    layers.forEach(layer => {
      let xCursor = -40;
      for (let i = 0; i < layer.count; i++) {
        const bw = layer.minW + seededRandom(seed++) * (layer.maxW - layer.minW);
        const bh = h * (layer.minH + seededRandom(seed++) * (layer.maxH - layer.minH));
        const ruinThreshold = 0.1 + seededRandom(seed++) * 0.85;
        const damageCut = 0.25 + seededRandom(seed++) * 0.45;
        const slant = (seededRandom(seed++) - 0.5) * 35;
        const neonColor = neonPalette[Math.floor(seededRandom(seed++) * neonPalette.length)];
        const hasSpire = seededRandom(seed++) > 0.45;
        const spireH = 25 + seededRandom(seed++) * 65;
        const hasHoloSign = layer.depth >= 1 && seededRandom(seed++) > 0.4;
        const signText = ['AKTAU//09', 'STCW-PRO', 'SAKURA', 'CYBER-77', 'FUTURE', 'NEON-X'][Math.floor(seededRandom(seed++) * 6)];

        const cols = Math.max(3, Math.floor((bw - 16) / 14));
        const rows = Math.max(5, Math.floor((bh - 20) / 18));
        const windows = [];
        for (let r = 0; r < rows; r++) {
          for (let c = 0; c < cols; c++) {
            windows.push({
              r, c,
              litThreshold: seededRandom(seed++),
              flickerSpeed: 0.5 + seededRandom(seed++) * 3,
              flickerOffset: seededRandom(seed++) * Math.PI * 2,
              isWarm: seededRandom(seed++) > 0.65
            });
          }
        }

        const debris = [];
        for (let d = 0; d < 6; d++) {
          debris.push({
            dx: seededRandom(seed++) * bw,
            dy: seededRandom(seed++) * 30,
            dw: 6 + seededRandom(seed++) * 14,
            dh: 4 + seededRandom(seed++) * 10,
            angle: (seededRandom(seed++) - 0.5) * 1.2
          });
        }

        buildings.push({
          depth: layer.depth,
          x: xCursor,
          w: bw,
          h: bh,
          baseColor: layer.baseColor,
          neonAlpha: layer.neonAlpha,
          neonColor,
          ruinThreshold,
          damageCut,
          slant,
          hasSpire,
          spireH,
          hasHoloSign,
          signText,
          cols,
          rows,
          windows,
          debris
        });

        xCursor += bw * (0.72 + seededRandom(seed++) * 0.35);
      }
    });

    for (let i = 0; i < 18; i++) {
      speeders.push({
        x: Math.random() * w,
        y: h * (0.15 + Math.random() * 0.55),
        vx: (Math.random() > 0.5 ? 1 : -1) * (1.2 + Math.random() * 2.8),
        size: 12 + Math.random() * 22,
        color: Math.random() > 0.4 ? '#00f3ff' : '#ff2a85',
        minProgress: 0.25 + Math.random() * 0.65
      });
    }

    for (let i = 0; i < 35; i++) {
      smokeParticles.push({
        x: Math.random() * w,
        y: h * (0.5 + Math.random() * 0.45),
        r: 18 + Math.random() * 45,
        vy: -(0.15 + Math.random() * 0.35),
        vx: (Math.random() - 0.5) * 0.3,
        alpha: 0.04 + Math.random() * 0.08
      });
    }

    initialized = true;
  }

  function render(ctx, w, h, progress, time) {
    if (!initialized || Math.abs(w - lastW) > 60 || Math.abs(h - lastH) > 60) {
      initCity(w, h);
    }

    const p = Math.max(0, Math.min(1, progress / 100));

    // Sky gradient transitions from polluted dark crimson/ash to vibrant cyber-indigo/magenta
    const skyGrad = ctx.createLinearGradient(0, 0, 0, h);
    if (p < 0.35) {
      skyGrad.addColorStop(0, '#07040a');
      skyGrad.addColorStop(0.55, '#160914');
      skyGrad.addColorStop(1, '#240c18');
    } else if (p < 0.75) {
      skyGrad.addColorStop(0, '#070716');
      skyGrad.addColorStop(0.55, '#16112e');
      skyGrad.addColorStop(1, '#281538');
    } else {
      skyGrad.addColorStop(0, '#05091c');
      skyGrad.addColorStop(0.5, '#12183d');
      skyGrad.addColorStop(1, '#2a1647');
    }
    ctx.fillStyle = skyGrad;
    ctx.fillRect(0, 0, w, h);

    // Cyber moon / orbital ring in the sky
    const moonX = w * 0.22;
    const moonY = h * 0.22;
    const moonR = Math.min(w, h) * 0.09;
    ctx.save();
    const moonGlow = ctx.createRadialGradient(moonX, moonY, moonR * 0.2, moonX, moonY, moonR * 2.4);
    if (p < 0.4) {
      moonGlow.addColorStop(0, 'rgba(255, 60, 90, 0.28)');
      moonGlow.addColorStop(1, 'rgba(255, 60, 90, 0)');
    } else {
      moonGlow.addColorStop(0, 'rgba(255, 110, 199, 0.35)');
      moonGlow.addColorStop(1, 'rgba(0, 243, 255, 0)');
    }
    ctx.fillStyle = moonGlow;
    ctx.beginPath();
    ctx.arc(moonX, moonY, moonR * 2.4, 0, Math.PI * 2);
    ctx.fill();

    // Cyber grid ring around moon appears as progress grows
    if (p > 0.2) {
      ctx.strokeStyle = `rgba(0, 243, 255, ${0.15 + p * 0.35})`;
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.ellipse(moonX, moonY, moonR * 1.75, moonR * 0.42, -0.25, 0, Math.PI * 2);
      ctx.stroke();
    }
    ctx.restore();

    // Render buildings by depth layer
    [0, 1, 2].forEach(depth => {
      buildings.filter(b => b.depth === depth).forEach(b => {
        const repairFactor = Math.max(0, Math.min(1, (p - (b.ruinThreshold - 0.35)) / 0.35));
        const currentH = b.h * (b.damageCut + (1 - b.damageCut) * repairFactor);
        const topY = h - currentH;

        ctx.save();
        ctx.fillStyle = b.baseColor;
        ctx.beginPath();
        ctx.moveTo(b.x, h);
        ctx.lineTo(b.x, topY);

        if (repairFactor < 0.92) {
          // Jagged ruined roofline
          const jagSteps = 5;
          const stepW = b.w / jagSteps;
          for (let j = 1; j <= jagSteps; j++) {
            const jx = b.x + j * stepW;
            const jagOffset = (1 - repairFactor) * ((j % 2 === 0 ? 18 : -14) + Math.sin(b.x + j) * 12);
            ctx.lineTo(jx, topY + jagOffset);
          }
        } else {
          ctx.lineTo(b.x + b.w, topY);
        }

        ctx.lineTo(b.x + b.w, h);
        ctx.closePath();
        ctx.fill();

        // Neon edge trim on repaired buildings
        if (repairFactor > 0.3) {
          ctx.strokeStyle = b.neonColor;
          ctx.globalAlpha = (repairFactor - 0.3) * 0.65 * b.neonAlpha;
          ctx.lineWidth = depth === 2 ? 2 : 1;
          ctx.beginPath();
          ctx.moveTo(b.x + 1, h);
          ctx.lineTo(b.x + 1, topY);
          ctx.lineTo(b.x + b.w - 1, topY);
          ctx.stroke();
          ctx.globalAlpha = 1;
        }

        // Spire / antenna
        if (b.hasSpire && repairFactor > 0.55) {
          const spireGrow = (repairFactor - 0.55) / 0.45;
          const sx = b.x + b.w * 0.5;
          const sy = topY - b.spireH * spireGrow;
          ctx.strokeStyle = '#334155';
          ctx.lineWidth = 2;
          ctx.beginPath();
          ctx.moveTo(sx, topY);
          ctx.lineTo(sx, sy);
          ctx.stroke();

          // Blinking beacon on top
          const blink = 0.5 + 0.5 * Math.sin(time * 4 + b.x);
          ctx.fillStyle = b.neonColor;
          ctx.globalAlpha = blink * spireGrow;
          ctx.beginPath();
          ctx.arc(sx, sy, 2.5, 0, Math.PI * 2);
          ctx.fill();
          ctx.globalAlpha = 1;
        }

        // Windows grid
        const padX = 8;
        const padY = 12;
        const cellW = (b.w - padX * 2) / b.cols;
        const cellH = (b.h - padY * 2) / b.rows;

        b.windows.forEach(win => {
          const wy = h - (win.r + 1) * cellH - 6;
          if (wy < topY + 12) return;

          const wx = b.x + padX + win.c * cellW + 2;
          const ww = Math.max(3, cellW - 5);
          const wh = Math.max(4, cellH - 7);

          const isLit = p >= win.litThreshold * 0.85;
          if (isLit) {
            const flicker = 0.78 + 0.22 * Math.sin(time * win.flickerSpeed + win.flickerOffset);
            ctx.fillStyle = win.isWarm ? '#ffd166' : b.neonColor;
            ctx.globalAlpha = flicker * (0.35 + p * 0.55) * b.neonAlpha;
            ctx.fillRect(wx, wy, ww, wh);
          } else {
            ctx.fillStyle = 'rgba(255, 255, 255, 0.03)';
            ctx.globalAlpha = 1;
            ctx.fillRect(wx, wy, ww, wh);
          }
        });
        ctx.globalAlpha = 1;

        // Holographic vertical/horizontal neon signs on repaired buildings
        if (b.hasHoloSign && repairFactor > 0.7) {
          const signAlpha = (repairFactor - 0.7) / 0.3;
          const sx = b.x + b.w * 0.15;
          const sy = topY + 26;
          if (sy + 18 < h - 30) {
            ctx.save();
            ctx.globalAlpha = signAlpha * (0.75 + 0.25 * Math.sin(time * 6 + b.x));
            ctx.strokeStyle = b.neonColor;
            ctx.fillStyle = 'rgba(5, 8, 20, 0.75)';
            ctx.lineWidth = 1.2;
            ctx.fillRect(sx, sy, b.w * 0.7, 16);
            ctx.strokeRect(sx, sy, b.w * 0.7, 16);

            ctx.fillStyle = b.neonColor;
            ctx.font = 'bold 9px monospace';
            ctx.fillText(b.signText, sx + 5, sy + 11);
            ctx.restore();
          }
        }

        // Exposed rebar / sparks on damaged buildings when progress is low
        if (repairFactor < 0.5 && Math.random() < 0.025 * (1 - repairFactor)) {
          sparks.push({
            x: b.x + Math.random() * b.w,
            y: topY + Math.random() * 10,
            vx: (Math.random() - 0.5) * 3,
            vy: -Math.random() * 2.5,
            life: 1.0
          });
        }

        ctx.restore();
      });

      // Smoke / ash haze in low progress
      if (depth === 1 && p < 0.65) {
        const hazeAlpha = (0.65 - p) / 0.65;
        smokeParticles.forEach(sp => {
          sp.x += sp.vx;
          sp.y += sp.vy;
          if (sp.y < h * 0.3) {
            sp.y = h * 0.95;
            sp.x = Math.random() * w;
          }
          ctx.fillStyle = `rgba(120, 105, 115, ${sp.alpha * hazeAlpha})`;
          ctx.beginPath();
          ctx.arc(sp.x, sp.y, sp.r, 0, Math.PI * 2);
          ctx.fill();
        });
      }
    });

    // Update and draw electrical sparks from ruins
    for (let i = sparks.length - 1; i >= 0; i--) {
      const s = sparks[i];
      s.x += s.vx;
      s.y += s.vy;
      s.vy += 0.15;
      s.life -= 0.04;
      if (s.life <= 0) {
        sparks.splice(i, 1);
        continue;
      }
      ctx.fillStyle = `rgba(255, 180, 50, ${s.life})`;
      ctx.fillRect(s.x, s.y, 2, 2);
    }

    // Flying cyber speeders / traffic lanes appear as city recovers
    speeders.forEach(sp => {
      if (p < sp.minProgress) return;
      sp.x += sp.vx * (0.7 + p * 0.8);
      if (sp.vx > 0 && sp.x > w + 60) sp.x = -60;
      if (sp.vx < 0 && sp.x < -60) sp.x = w + 60;

      const alpha = Math.min(1, (p - sp.minProgress) / 0.2);
      ctx.save();
      ctx.globalAlpha = alpha * 0.85;
      const grad = ctx.createLinearGradient(sp.x - sp.vx * 12, sp.y, sp.x, sp.y);
      grad.addColorStop(0, 'rgba(0,0,0,0)');
      grad.addColorStop(1, sp.color);
      ctx.strokeStyle = grad;
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(sp.x - sp.vx * 12, sp.y);
      ctx.lineTo(sp.x, sp.y);
      ctx.stroke();

      ctx.fillStyle = '#ffffff';
      ctx.fillRect(sp.x - 1, sp.y - 1, 3, 2);
      ctx.restore();
    });

    // Ground cyber highway glow at the bottom
    const groundGrad = ctx.createLinearGradient(0, h - 24, 0, h);
    groundGrad.addColorStop(0, 'rgba(5, 7, 18, 0.2)');
    groundGrad.addColorStop(1, p > 0.5 ? 'rgba(0, 243, 255, 0.18)' : 'rgba(255, 42, 133, 0.14)');
    ctx.fillStyle = groundGrad;
    ctx.fillRect(0, h - 24, w, 24);
  }

  return { render };
})();