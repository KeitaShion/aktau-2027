(function () {
  function applyFallbackMode() {
    if (typeof state === "undefined" || typeof APP_DATA === "undefined") return;

    const fbIds = APP_DATA.fallbacks.map((f) => f.id);
    let activeId = fbIds.find((id) => state.activeFallbacks && state.activeFallbacks[id]) || null;

    // Enforce single active fallback protocol at a time
    if (activeId) {
      let changed = false;
      fbIds.forEach((id) => {
        if (id !== activeId && state.activeFallbacks[id]) {
          state.activeFallbacks[id] = false;
          changed = true;
        }
      });
      if (changed && typeof scheduleSave === "function") scheduleSave();
    }

    const modulesContainer = document.getElementById("modules-container");
    const fallbacksContainer = document.getElementById("fallbacks-container");
    if (!modulesContainer || !fallbacksContainer) return;

    let banner = document.getElementById("plan-a-frozen-banner");
    if (!banner) {
      banner = document.createElement("div");
      banner.id = "plan-a-frozen-banner";
      banner.style.cssText =
        "display:none; padding:14px 18px; margin-bottom:14px; border-radius:14px; " +
        "background:rgba(255,184,0,0.1); border:1px dashed rgba(255,184,0,0.55); " +
        "color:#ffd166; font-size:0.88rem; justify-content:space-between; align-items:center; gap:12px; flex-wrap:wrap;";
      modulesContainer.parentNode.insertBefore(banner, modulesContainer);
    }

    if (activeId) {
      const fbObj = APP_DATA.fallbacks.find((f) => f.id === activeId);
      modulesContainer.style.display = "none";
      banner.style.display = "flex";
      banner.innerHTML = `
        <div>
          <b>🔒 ОСНОВНОЙ ПЛАН А СВЕРНУТ И ЗАМОРОЖЕН</b>
          <div style="font-size:0.78rem; color:#d8cbb8; margin-top:2px;">
            Сейчас активен аварийный сценарий: <b>${fbObj ? fbObj.title : activeId}</b>
          </div>
        </div>
        <button id="btn-restore-plan-a" class="btn-ghost" style="border-color:rgba(255,184,0,0.6); color:#ffd166;">
          ↺ Вернуться к Плану А
        </button>
      `;

      const restoreBtn = document.getElementById("btn-restore-plan-a");
      if (restoreBtn) {
        restoreBtn.onclick = () => {
          fbIds.forEach((id) => (state.activeFallbacks[id] = false));
          if (typeof playBeep === "function") playBeep(480, 0.1);
          if (typeof scheduleSave === "function") scheduleSave();
          if (typeof renderModulesOnly === "function") renderModulesOnly();
          if (typeof updateHeroUI === "function" && typeof calcMetrics === "function") {
            updateHeroUI(calcMetrics());
          }
          applyFallbackMode();
        };
      }

      // Recalculate main hero ring based on the active fallback protocol
      if (fbObj && fbObj.tasks && fbObj.tasks.length) {
        let sum = 0;
        let done = 0;
        fbObj.tasks.forEach((t) => {
          const v = Number((state.progress && state.progress[t.id]) || 0);
          sum += v;
          if (v >= 100) done += 1;
        });
        const fbPct = Math.min(100, Math.max(0, sum / fbObj.tasks.length));
        const color = typeof getColorByPercent === "function" ? getColorByPercent(fbPct) : "#ffb800";

        const ring = document.getElementById("main-ring-progress");
        if (ring) {
          const circumference = 477.5;
          ring.style.strokeDashoffset = circumference - (fbPct / 100) * circumference;
          ring.style.stroke = color;
          ring.style.filter = `drop-shadow(0 0 10px ${color})`;
        }

        const pctText = document.getElementById("main-percent");
        if (pctText) {
          pctText.textContent = `${fbPct.toFixed(1)}%`;
          pctText.style.color = color;
        }

        const stageEl = document.getElementById("evolution-stage");
        if (stageEl) {
          stageEl.textContent = `РЕЗЕРВНЫЙ РЕЖИМ (${fbObj.title.split(":")[0]})`;
          stageEl.style.color = color;
        }

        const counterEl = document.getElementById("tasks-counter");
        if (counterEl) {
          counterEl.textContent = `${done} / ${fbObj.tasks.length}`;
        }

        window.currentEvolutionPct = fbPct;
      }

      // Hide inactive fallback cards so only the chosen emergency plan stays expanded
      const fbCards = fallbacksContainer.querySelectorAll(".module-card");
      fbCards.forEach((card, idx) => {
        const cardFb = APP_DATA.fallbacks[idx];
        if (cardFb && cardFb.id !== activeId) {
          card.style.opacity = "0.55";
        } else {
          card.style.opacity = "1";
          card.style.boxShadow = "0 0 24px rgba(255, 184, 0, 0.22)";
        }
      });
    } else {
      modulesContainer.style.display = "flex";
      banner.style.display = "none";
      const fbCards = fallbacksContainer.querySelectorAll(".module-card");
      fbCards.forEach((card) => {
        card.style.opacity = "1";
        card.style.boxShadow = "";
      });
    }

    // Intercept fallback toggle switches so turning one ON automatically turns others OFF
    document.querySelectorAll("[data-fb-toggle]").forEach((chk) => {
      if (chk.dataset.fbBound === "1") return;
      chk.dataset.fbBound = "1";
      chk.addEventListener("change", (e) => {
        const targetId = chk.getAttribute("data-fb-toggle");
        if (e.target.checked) {
          fbIds.forEach((id) => {
            state.activeFallbacks[id] = id === targetId;
          });
        } else {
          state.activeFallbacks[targetId] = false;
        }
        if (typeof scheduleSave === "function") scheduleSave();
        if (typeof renderModulesOnly === "function") renderModulesOnly();
        if (typeof updateHeroUI === "function" && typeof calcMetrics === "function") {
          updateHeroUI(calcMetrics());
        }
        setTimeout(applyFallbackMode, 20);
      });
    });
  }

  // Hook into DOM changes on modules/fallbacks containers and initial load
  window.addEventListener("DOMContentLoaded", () => {
    setTimeout(applyFallbackMode, 350);
    setTimeout(applyFallbackMode, 1100);

    const target = document.getElementById("fallbacks-container");
    if (target) {
      const obs = new MutationObserver(() => {
        setTimeout(applyFallbackMode, 10);
      });
      obs.observe(target, { childList: true });
    }
  });
})();
