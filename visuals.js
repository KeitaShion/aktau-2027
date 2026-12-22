(function () {
  function startEnhancedVisuals() {
    const oldCanvas = document.getElementById("bg-canvas");
    if (!oldCanvas) return;

    const canvas = oldCanvas.cloneNode(false);
    oldCanvas.parentNode.replaceChild(canvas, oldCanvas);
    const ctx = canvas.getContext("2d");

    let w = (canvas.width = window.innerWidth);
    let h = (canvas.height = window.innerHeight);
    let time = 0;

    const farBuildings = [];
    const midBuildings = [];
    const frontBuildings = [];
    const petals = [];
    const sparks = [];
    const speeders = [];
    const neonSigns = ["АКТАУ", "2027", "СВОБОДА", "КАСПИЙ", "未来", "桜"];

    function seedRandom(seed) {
      const x = Math.sin(seed * 9999.91) * 10000;
      return x - Math.floor(x);
    }

    function buildCity() {
      farBuildings.length = 0;
      midBuildings.length = 0;
      frontBuildings.length = 0;

      const farCount = Math.ceil(w / 90) + 2;
      for (let i = 0; i < farCount; i++) {
        farBuildings.push({
          x: i * 90 - 20,
          w: 75 + seedRandom(i + 1) * 35,
          h: h * (0.28 + seedRandom(i + 11) * 0.28),
          repairThreshold: Math.floor(seedRandom(i + 21) * 75)
        });
      }

      const midCount = Math.ceil(w / 75) + 2;
      for (let i = 0; i < midCount; i++) {
        midBuildings.push({
          x: i * 75 - 15,
          w: 58 + seedRandom(i + 31) * 28,
          h: h * (0.22 + seedRandom(i + 41) * 0.25),
          repairThreshold: Math.floor(seedRandom(i + 51) * 85),
          hasAntenna: seedRandom(i + 61) > 0.45,
          sign: seedRandom(i + 71) > 0.65 ? neonSigns[i % neonSigns.length] : null
        });
      }

      const frontCount = Math.ceil(w / 110) + 2;
      for (let i = 0; i < frontCount; i++) {
        frontBuildings.push({
          x: i * 110 - 10,
          w: 84 + seedRandom(i + 81) * 36,
          h: h * (0.14 + seedRandom(i + 91) * 0.2),
          repairThreshold: Math.floor(seedRandom(i + 101) * 92),
          jagged: [
            seedRandom(i + 111) * 22,
            -seedRandom(i + 121) * 18,
            seedRandom(i + 131) * 25
          ]
        });
      }
    }

    function initParticles() {
      petals.length = 0;
      for (let i = 0; i < 85; i++) {
        petals.push({
          x: Math.random() * w,
          y: Math.random() * h,
          size: 3 + Math.random() * 5,
          vx: -0.5 - Math.random() * 1.1,
          vy: 0.5 + Math.random() * 1.2,
          rot: Math.random() * Math.PI * 2,
          vRot: (Math.random() - 0.5) * 0.05,
          sway: Math.random() * Math.PI * 2
        });
      }

      sparks.length = 0;
      for (let i = 0; i < 32; i++) {
        sparks.push({
          x: Math.random() * w,
          y: h * (0.55 + Math.random() * 0.4),
          vx: (Math.random() - 0.5) * 2.2,
          vy: -0.8 - Math.random() * 2.4,
          life: Math.random() * 60
        });
      }

      speeders.length = 0;
      for (let i = 0; i < 9; i++) {
        const dir = i % 2 === 0 ? 1 : -1;
        speeders.push({
          x: Math.random() * w,
          y: h * (0.22 + (i % 5) * 0.1),
          speed: dir * (2.2 + Math.random() * 3.2),
          len: 28 + Math.random() * 45,
          color: dir > 0 ? "#00f0ff" : "#ff2a85"
        });
      }
    }

    function resize() {
      w = canvas.width = window.innerWidth;
      h = canvas.height = window.innerHeight;
      buildCity();
      initParticles();
    }

    window.addEventListener("resize", resize);
    resize();

    function drawSky(pct) {
      const grad = ctx.createLinearGradient(0, 0, 0, h);
      if (pct < 35) {
        grad.addColorStop(0, "#05040a");
        grad.addColorStop(0.6, "#0d0918");
        grad.addColorStop(1, "#180b18");
      } else if (pct < 70) {
        grad.addColorStop(0, "#070614");
        grad.addColorStop(0.55, "#150e2b");
        grad.addColorStop(1, "#26122c");
      } else {
        grad.addColorStop(0, "#07091c");
        grad.addColorStop(0.5, "#171136");
        grad.addColorStop(1, "#2e1238");
      }
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, w, h);

      // Cyber Moon / Horizon Halo
      const moonX = w * 0.24;
      const moonY = h * 0.24;
      const moonR = Math.min(w, h) * 0.11;
      const halo = ctx.createRadialGradient(moonX, moonY, moonR * 0.2, moonX, moonY, moonR * 2.6);
      if (pct < 35) {
        halo.addColorStop(0, "rgba(255, 42, 85, 0.22)");
        halo.addColorStop(1, "rgba(255, 42, 85, 0)");
      } else if (pct < 70) {
        halo.addColorStop(0, "rgba(255, 184, 0, 0.24)");
        halo.addColorStop(1, "rgba(255, 184, 0, 0)");
      } else {
        halo.addColorStop(0, "rgba(255, 77, 148, 0.34)");
        halo.addColorStop(0.5, "rgba(0, 240, 255, 0.14)");
        halo.addColorStop(1, "rgba(0, 240, 255, 0)");
      }
      ctx.fillStyle = halo;
      ctx.beginPath();
      ctx.arc(moonX, moonY, moonR * 2.6, 0, Math.PI * 2);
      ctx.fill();
    }

    function drawBuildingLayer(list, pct, baseColor, neonColor, windowDensity) {
      list.forEach((b, idx) => {
        const repaired = pct >= b.repairThreshold;
        const bh = repaired ? b.h : b.h * 0.64;
        const by = h - bh;

        ctx.fillStyle = baseColor;
        ctx.fillRect(b.x, by, b.w, bh);

        if (!repaired) {
          // Ruined roof profile & exposed rebar
          ctx.fillStyle = "#06050b";
          ctx.beginPath();
          ctx.moveTo(b.x, by);
          ctx.lineTo(b.x + b.w * 0.32, by + 16);
          ctx.lineTo(b.x + b.w * 0.68, by + 6);
          ctx.lineTo(b.x + b.w, by + 22);
          ctx.lineTo(b.x + b.w, by);
          ctx.closePath();
          ctx.fill();

          ctx.strokeStyle = "rgba(255, 42, 85, 0.35)";
          ctx.lineWidth = 1.2;
          ctx.beginPath();
          ctx.moveTo(b.x + 8, by + 10);
          ctx.lineTo(b.x + 8, by - 8);
          ctx.moveTo(b.x + b.w - 12, by + 14);
          ctx.lineTo(b.x + b.w - 10, by - 6);
          ctx.stroke();
        } else {
          // Neon outline & antenna
          ctx.strokeStyle = neonColor;
          ctx.lineWidth = 1;
          ctx.strokeRect(b.x + 0.5, by + 0.5, b.w - 1, bh);

          if (b.hasAntenna) {
            ctx.beginPath();
            ctx.moveTo(b.x + b.w * 0.5, by);
            ctx.lineTo(b.x + b.w * 0.5, by - 26);
            ctx.stroke();
            const pulse = 0.4 + 0.6 * Math.sin(time * 0.08 + idx);
            ctx.fillStyle = `rgba(255, 42, 85, ${pulse})`;
            ctx.beginPath();
            ctx.arc(b.x + b.w * 0.5, by - 28, 2.2, 0, Math.PI * 2);
            ctx.fill();
          }

          // Lit windows
          for (let wy = by + 14; wy < h - 18; wy += 18) {
            for (let wx = b.x + 8; wx < b.x + b.w - 12; wx += 14) {
              if (seedRandom(wx * 0.13 + wy * 0.27 + idx) < windowDensity) {
                ctx.fillStyle =
                  pct >= 70
                    ? idx % 2 === 0
                      ? "rgba(0, 240, 255, 0.34)"
                      : "rgba(0, 255, 157, 0.28)"
                    : "rgba(255, 184, 0, 0.28)";
                ctx.fillRect(wx, wy, 7, 9);
              }
            }
          }

          // Holographic signs when repaired and pct >= 45
          if (b.sign && pct >= 45) {
            ctx.save();
            ctx.fillStyle = "rgba(255, 42, 133, 0.22)";
            ctx.fillRect(b.x + 6, by + 16, 18, b.sign.length * 14 + 8);
            ctx.strokeStyle = "rgba(255, 77, 148, 0.75)";
            ctx.strokeRect(b.x + 6, by + 16, 18, b.sign.length * 14 + 8);
            ctx.fillStyle = "#ff85ba";
            ctx.font = "bold 11px monospace";
            for (let c = 0; c < b.sign.length; c++) {
              ctx.fillText(b.sign[c], b.x + 11, by + 30 + c * 13);
            }
            ctx.restore();
          }
        }
      });
    }

    function drawSpeeders(pct) {
      if (pct < 25) return;
      const activeCount = Math.min(speeders.length, Math.ceil(((pct - 20) / 80) * speeders.length));
      for (let i = 0; i < activeCount; i++) {
        const s = speeders[i];
        s.x += s.speed;
        if (s.speed > 0 && s.x > w + 80) s.x = -80;
        if (s.speed < 0 && s.x < -80) s.x = w + 80;

        const grad = ctx.createLinearGradient(s.x, s.y, s.x - s.speed * 14, s.y);
        grad.addColorStop(0, s.color);
        grad.addColorStop(1, "rgba(0,0,0,0)");
        ctx.strokeStyle = grad;
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.moveTo(s.x, s.y);
        ctx.lineTo(s.x - s.speed * 14, s.y);
        ctx.stroke();
      }
    }

    function drawBlossom(x, y, radius, alpha) {
      ctx.save();
      ctx.translate(x, y);
      ctx.fillStyle = `rgba(255, 95, 162, ${alpha})`;
      for (let p = 0; p < 5; p++) {
        ctx.rotate((Math.PI * 2) / 5);
        ctx.beginPath();
        ctx.ellipse(0, -radius * 0.65, radius * 0.42, radius * 0.72, 0, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.fillStyle = `rgba(255, 225, 240, ${Math.min(1, alpha + 0.2)})`;
      ctx.beginPath();
      ctx.arc(0, 0, radius * 0.28, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }

    function drawSakuraBranch(x, y, len, angle, depth, pct, branchSeed) {
      if (depth <= 0) return;
      const sway = Math.sin(time * 0.018 + branchSeed) * (0.015 * (9 - depth));
      const curAngle = angle + sway;
      const x2 = x + Math.cos(curAngle) * len;
      const y2 = y + Math.sin(curAngle) * len;

      ctx.beginPath();
      ctx.moveTo(x, y);
      ctx.lineTo(x2, y2);
      ctx.lineWidth = Math.max(1.2, depth * 1.9);
      ctx.lineCap = "round";

      if (pct < 30) {
        ctx.strokeStyle = "#1c1724";
      } else if (pct < 70) {
        ctx.strokeStyle = "#331d36";
      } else {
        ctx.strokeStyle = "#472145";
      }
      ctx.stroke();

      // Subtle neon rim light on main trunk & branches at high progress
      if (pct >= 60 && depth >= 4) {
        ctx.strokeStyle = "rgba(255, 77, 148, 0.28)";
        ctx.lineWidth = 1.2;
        ctx.stroke();
      }

      // Flowers bloom progressively up to 90%
      const bloomRatio = Math.min(1, Math.max(0, (pct - 8) / 82));
      if (depth <= 4 && bloomRatio > 0) {
        const threshold = seedRandom(branchSeed * 17.3);
        if (threshold < bloomRatio) {
          const r = 3.2 + bloomRatio * 4.2;
          const alpha = 0.35 + bloomRatio * 0.55;
          drawBlossom(x2, y2, r, alpha);
          if (depth <= 2 && bloomRatio > 0.55) {
            drawBlossom(x2 + 6, y2 - 4, r * 0.8, alpha * 0.85);
            drawBlossom(x2 - 5, y2 + 5, r * 0.75, alpha * 0.85);
          }
        }
      }

      drawSakuraBranch(x2, y2, len * 0.77, curAngle - 0.38, depth - 1, pct, branchSeed + 1.3);
      drawSakuraBranch(x2, y2, len * 0.75, curAngle + 0.33, depth - 1, pct, branchSeed + 2.7);
    }

    function drawParticles(pct) {
      // Sparks in ruined phase (0-45%)
      if (pct < 55) {
        const sparkFactor = 1 - pct / 55;
        sparks.forEach((sp) => {
          sp.x += sp.vx;
          sp.y += sp.vy;
          sp.life -= 1;
          if (sp.life <= 0) {
            sp.x = Math.random() * w;
            sp.y = h * (0.6 + Math.random() * 0.38);
            sp.life = 35 + Math.random() * 45;
          }
          ctx.fillStyle = `rgba(255, 80, 60, ${0.55 * sparkFactor})`;
          ctx.fillRect(sp.x, sp.y, 2, 2);
        });
      }

      // Falling ash -> blooming sakura petals
      const visibleCount = Math.max(12, Math.round((0.15 + (pct / 100) * 0.85) * petals.length));
      for (let i = 0; i < visibleCount; i++) {
        const p = petals[i];
        p.sway += 0.03;
        p.x += p.vx + Math.sin(p.sway) * 0.45;
        p.y += p.vy;
        p.rot += p.vRot;

        if (p.y > h + 12) {
          p.y = -12;
          p.x = Math.random() * w;
        }
        if (p.x < -12) p.x = w + 12;

        ctx.save();
        ctx.translate(p.x, p.y);
        ctx.rotate(p.rot);
        if (pct < 22) {
          ctx.fillStyle = "rgba(150, 145, 165, 0.32)";
          ctx.fillRect(-2, -2, 3, 3);
        } else {
          const glow = pct >= 75 ? 0.82 : 0.55;
          ctx.fillStyle = `rgba(255, 92, 165, ${glow})`;
          ctx.beginPath();
          ctx.ellipse(0, 0, p.size * 1.35, p.size * 0.72, 0, 0, Math.PI * 2);
          ctx.fill();
        }
        ctx.restore();
      }
    }

    function render() {
      time += 1;
      const pct = Number(window.currentEvolutionPct || 0);

      drawSky(pct);
      drawBuildingLayer(farBuildings, pct, "rgba(10, 9, 22, 0.85)", "rgba(0, 240, 255, 0.16)", 0.25);
      drawSpeeders(pct);
      drawBuildingLayer(midBuildings, pct, "rgba(14, 12, 30, 0.92)", "rgba(0, 240, 255, 0.32)", 0.42);
      drawBuildingLayer(frontBuildings, pct, "rgba(19, 15, 38, 0.96)", "rgba(255, 77, 148, 0.38)", 0.55);

      // Detailed Procedural Sakura Tree on the right
      const trunkBaseX = w > 768 ? w * 0.87 : w * 0.84;
      const trunkLen = Math.min(145, h * 0.19);
      drawSakuraBranch(trunkBaseX, h + 6, trunkLen, -Math.PI / 2 - 0.14, 8, pct, 1);

      drawParticles(pct);
      requestAnimationFrame(render);
    }

    render();
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", () => setTimeout(startEnhancedVisuals, 150));
  } else {
    setTimeout(startEnhancedVisuals, 150);
  }
})();
