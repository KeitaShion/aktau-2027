(function () {
  function initAddons() {
    if (typeof state === "undefined" || typeof APP_DATA === "undefined") {
      setTimeout(initAddons, 120);
      return;
    }

    if (!Array.isArray(state.customTasks)) state.customTasks = [];
    if (!state.departureDate) state.departureDate = "2027-06-20";
    if (!state.focusTaskId) state.focusTaskId = "";
    if (!state.taskDeadlines || typeof state.taskDeadlines !== "object") state.taskDeadlines = {};
    if (typeof state.nikitaCollapsed !== "boolean") state.nikitaCollapsed = false;

    function syncCustomTasksToAppData() {
      APP_DATA.modules.forEach((mod) => {
        mod.subgroups = mod.subgroups.filter((sg) => sg.id !== mod.id + "_custom_sg");
        const modCustom = state.customTasks.filter((t) => t.modId === mod.id);
        if (modCustom.length > 0) {
          mod.subgroups.push({
            id: mod.id + "_custom_sg",
            title: "★ Мои добавленные задачи",
            tasks: modCustom.map((t) => ({
              id: t.id,
              name: t.name,
              deadline: t.deadline || "Свой срок",
              window: "Окно А/Б",
              isCustom: true
            }))
          });
        }
      });
    }

    function calcDaysLeft(dateStr) {
      if (!dateStr) return null;
      const parts = dateStr.split("-");
      if (parts.length !== 3) return null;
      const target = new Date(Number(parts[0]), Number(parts[1]) - 1, Number(parts[2]));
      if (isNaN(target.getTime())) return null;
      const now = new Date();
      const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
      return Math.ceil((target - today) / (1000 * 60 * 60 * 24));
    }

    function getAllTasksList() {
      const list = [];
      APP_DATA.modules.forEach((mod) => {
        mod.subgroups.forEach((sg) => {
          sg.tasks.forEach((t) => {
            list.push({ id: t.id, name: t.name, modTitle: mod.title });
          });
        });
      });
      return list;
    }

    function openDatePickerModal(taskId, taskName) {
      let overlay = document.getElementById("addon-date-modal");
      if (overlay) overlay.remove();

      const currentVal = state.taskDeadlines[taskId] || "";
      overlay = document.createElement("div");
      overlay.id = "addon-date-modal";
      overlay.style.cssText =
        "position:fixed;inset:0;background:rgba(5,4,12,0.82);backdrop-filter:blur(6px);z-index:9999;display:flex;align-items:center;justify-content:center;padding:16px;";

      overlay.innerHTML = `
        <div style="background:#121024;border:1px solid #00f0ff;border-radius:14px;padding:18px;max-width:360px;width:100%;box-shadow:0 0 28px rgba(0,240,255,0.3);color:#f4f1ff;">
          <div style="font-size:0.78rem;color:#00f0ff;font-weight:700;letter-spacing:0.8px;margin-bottom:6px;">⏱ СЧЕТЧИК ДНЕЙ НА ЗАДАЧУ</div>
          <div style="font-size:0.9rem;margin-bottom:14px;line-height:1.35;color:#e0dcff;">${taskName}</div>
          <label style="display:block;font-size:0.78rem;color:#9c94b8;margin-bottom:6px;">Выбери целевую дату:</label>
          <input type="date" id="addon-modal-date-input" value="${currentVal}" style="width:100%;background:#1c1936;border:1px solid rgba(0,240,255,0.45);color:#fff;padding:9px 12px;border-radius:8px;font-size:0.95rem;margin-bottom:14px;color-scheme:dark;" />
          <div style="display:flex;gap:8px;justify-content:flex-end;flex-wrap:wrap;">
            <button type="button" id="addon-modal-clear" style="background:rgba(255,42,85,0.16);color:#ff6b8b;border:1px solid rgba(255,42,85,0.4);padding:7px 12px;border-radius:8px;font-size:0.8rem;cursor:pointer;">Убрать</button>
            <button type="button" id="addon-modal-cancel" style="background:rgba(255,255,255,0.08);color:#ccc;border:1px solid rgba(255,255,255,0.18);padding:7px 12px;border-radius:8px;font-size:0.8rem;cursor:pointer;">Отмена</button>
            <button type="button" id="addon-modal-save" style="background:linear-gradient(135deg,#ff4d94,#00f0ff);color:#06050c;font-weight:800;padding:7px 14px;border-radius:8px;font-size:0.8rem;cursor:pointer;">Сохранить</button>
          </div>
        </div>
      `;
      document.body.appendChild(overlay);

      document.getElementById("addon-modal-cancel").onclick = () => overlay.remove();
      overlay.onclick = (e) => {
        if (e.target === overlay) overlay.remove();
      };

      document.getElementById("addon-modal-clear").onclick = () => {
        delete state.taskDeadlines[taskId];
        if (typeof scheduleSave === "function") scheduleSave();
        if (typeof renderModulesOnly === "function") renderModulesOnly();
        overlay.remove();
      };

      document.getElementById("addon-modal-save").onclick = () => {
        const val = document.getElementById("addon-modal-date-input").value;
        if (val) {
          state.taskDeadlines[taskId] = val;
        } else {
          delete state.taskDeadlines[taskId];
        }
        if (typeof playBeep === "function") playBeep(540, 0.09);
        if (typeof scheduleSave === "function") scheduleSave();
        if (typeof renderModulesOnly === "function") renderModulesOnly();
        overlay.remove();
      };
    }

    function renderHeroBar() {
      const hero = document.querySelector(".hero-panel");
      if (!hero) return;

      let bar = document.getElementById("addon-hero-bar");
      if (!bar) {
        bar = document.createElement("div");
        bar.id = "addon-hero-bar";
        bar.style.cssText =
          "width:100%;display:grid;grid-template-columns:repeat(auto-fit,minmax(270px,1fr));gap:12px;padding-top:14px;border-top:1px solid rgba(255,255,255,0.08);";
        hero.appendChild(bar);
      }

      const days = calcDaysLeft(state.departureDate);
      let daysText = "Дата не выбрана";
      let daysColor = "#00f0ff";
      if (days !== null) {
        if (days > 0) {
          daysText = `Осталось ${days} дн.`;
          daysColor = days <= 30 ? "#ff4d94" : days <= 90 ? "#ffb800" : "#00ff9d";
        } else if (days === 0) {
          daysText = "ВЫЕЗД СЕГОДНЯ!";
          daysColor = "#00ff9d";
        } else {
          daysText = `Прошло ${Math.abs(days)} дн.`;
          daysColor = "#ff2a55";
        }
      }

      const tasks = getAllTasksList();
      if (!state.focusTaskId && tasks.length > 0) {
        const firstIncomplete = tasks.find((t) => Number(state.progress[t.id] || 0) < 100);
        state.focusTaskId = firstIncomplete ? firstIncomplete.id : tasks[0].id;
      }

      const optionsHtml = tasks
        .map((t) => {
          const pct = Number(state.progress[t.id] || 0);
          const sel = t.id === state.focusTaskId ? "selected" : "";
          const shortName = t.name.length > 52 ? t.name.slice(0, 52) + "..." : t.name;
          return `<option value="${t.id}" ${sel} style="background:#121024;color:#fff;">[${pct}%] ${shortName}</option>`;
        })
        .join("");

      const focusPct = Number(state.progress[state.focusTaskId] || 0);

      bar.innerHTML = `
        <div style="background:rgba(255,255,255,0.04);border:1px solid rgba(0,240,255,0.28);border-radius:12px;padding:12px 14px;display:flex;align-items:center;justify-content:space-between;gap:10px;flex-wrap:wrap;">
          <div>
            <div style="font-size:0.7rem;color:#9c94b8;letter-spacing:0.8px;">✈️ ТАЙМЕР ДО ВЫЕЗДА В АКТАУ</div>
            <div style="font-size:1.15rem;font-weight:800;color:${daysColor};margin-top:2px;">${daysText}</div>
          </div>
          <input type="date" id="addon-dep-date" value="${state.departureDate}" style="background:#18152e;border:1px solid rgba(0,240,255,0.4);color:#fff;padding:6px 10px;border-radius:8px;font-size:0.82rem;color-scheme:dark;cursor:pointer;" />
        </div>
        <div style="background:rgba(255,255,255,0.04);border:1px solid rgba(255,77,148,0.28);border-radius:12px;padding:12px 14px;display:flex;flex-direction:column;gap:6px;">
          <div style="display:flex;justify-content:space-between;align-items:center;">
            <span style="font-size:0.7rem;color:#ff4d94;font-weight:700;letter-spacing:0.8px;">🎯 ФОКУС-ЗАДАЧА ДНЯ</span>
            <span style="font-size:0.75rem;color:#00ff9d;font-weight:700;">Прогресс: ${focusPct}%</span>
          </div>
          <div style="display:flex;gap:8px;align-items:center;">
            <select id="addon-focus-select" style="flex:1;min-width:0;background:#18152e;border:1px solid rgba(255,255,255,0.2);color:#fff;padding:6px 8px;border-radius:8px;font-size:0.82rem;cursor:pointer;">
              ${optionsHtml}
            </select>
            <button type="button" id="addon-focus-done" style="background:rgba(0,255,157,0.16);color:#00ff9d;border:1px solid rgba(0,255,157,0.45);padding:6px 10px;border-radius:8px;font-size:0.78rem;font-weight:700;white-space:nowrap;cursor:pointer;">
              ${focusPct >= 100 ? "✓ Готово" : "✓ 100%"}
            </button>
          </div>
        </div>
      `;

      const depInput = document.getElementById("addon-dep-date");
      if (depInput) {
        depInput.onchange = (e) => {
          if (e.target.value) {
            state.departureDate = e.target.value;
            if (typeof scheduleSave === "function") scheduleSave();
            renderHeroBar();
          }
        };
      }

      const focusSel = document.getElementById("addon-focus-select");
      if (focusSel) {
        focusSel.onchange = (e) => {
          state.focusTaskId = e.target.value;
          if (typeof scheduleSave === "function") scheduleSave();
          renderHeroBar();
        };
      }

      const focusBtn = document.getElementById("addon-focus-done");
      if (focusBtn) {
        focusBtn.onclick = () => {
          if (state.focusTaskId && typeof setTaskValue === "function") {
            const cur = Number(state.progress[state.focusTaskId] || 0);
            setTaskValue(state.focusTaskId, cur >= 100 ? 0 : 100);
          }
        };
      }
    }

    function renderNikitaMasterWrapper() {
      const container = document.getElementById("modules-container");
      if (!container) return;

      const metrics = typeof calcMetrics === "function" ? calcMetrics() : { totalPct: 0, completedTasks: 0, totalTasks: 59 };
      const pct = metrics.totalPct || 0;
      const color = typeof getColorByPercent === "function" ? getColorByPercent(pct) : "#00f0ff";
      const miniCirc = 138.2;
      const offset = miniCirc - (pct / 100) * miniCirc;
      const isCollapsed = !!state.nikitaCollapsed;

      let wrapper = document.getElementById("nikita-protocol-wrapper");
      if (!wrapper) {
        wrapper = document.createElement("div");
        wrapper.id = "nikita-protocol-wrapper";
        wrapper.className = "module-card";
        wrapper.style.cssText =
          "border:1px solid rgba(0, 240, 255, 0.45); box-shadow: 0 0 22px rgba(0, 240, 255, 0.12); margin-bottom: 14px;";
        container.parentNode.insertBefore(wrapper, container);
      }

      wrapper.innerHTML = `
        <div class="module-header" id="nikita-protocol-header" style="cursor:pointer;">
          <div class="mod-left">
            <div class="mini-ring-wrap">
              <svg class="ring-svg" viewBox="0 0 54 54">
                <circle class="mini-ring-bg" cx="27" cy="27" r="22" />
                <circle class="mini-ring-fg" cx="27" cy="27" r="22" style="stroke:${color}; stroke-dashoffset:${offset};" />
              </svg>
              <div class="mini-ring-text" style="color:${color}">${Math.round(pct)}%</div>
            </div>
            <div>
              <div class="mod-title" style="color:#00f0ff;">ПРОТОКОЛ НИКИТА: Основной маршрут (7 модулей)</div>
              <div class="mod-meta">Тюмень → Yessenov University → Флот Каспия → США • Закрыто шагов: <b>${metrics.completedTasks} / ${metrics.totalTasks}</b></div>
            </div>
          </div>
          <span style="color:var(--neon-cyan); font-weight:700; font-size:0.85rem;">${isCollapsed ? "▼ РАЗВЕРНУТЬ" : "▲ СВЕРНУТЬ"}</span>
        </div>
        <div id="nikita-protocol-body" class="module-body" style="display:${isCollapsed ? "none" : "flex"}; flex-direction:column; gap:12px;"></div>
      `;

      const body = document.getElementById("nikita-protocol-body");
      if (body && container.parentNode !== body) {
        body.appendChild(container);
      }

      const activeFb = APP_DATA.fallbacks && APP_DATA.fallbacks.some((f) => state.activeFallbacks && state.activeFallbacks[f.id]);
      wrapper.style.display = activeFb ? "none" : "block";

      const hdr = document.getElementById("nikita-protocol-header");
      if (hdr) {
        hdr.onclick = () => {
          state.nikitaCollapsed = !state.nikitaCollapsed;
          if (typeof playBeep === "function") playBeep(520, 0.08);
          if (typeof scheduleSave === "function") scheduleSave();
          renderNikitaMasterWrapper();
        };
      }
    }

    function enhanceRenderedModules() {
      const container = document.getElementById("modules-container");
      if (!container) return;

      const cards = container.querySelectorAll(".module-card");
      APP_DATA.modules.forEach((mod, idx) => {
        const card = cards[idx];
        if (!card) return;
        const body = card.querySelector(".module-body");
        if (body && !body.querySelector(".addon-add-task-wrap")) {
          const wrap = document.createElement("div");
          wrap.className = "addon-add-task-wrap";
          wrap.style.cssText = "display:flex;justify-content:flex-end;margin-top:4px;";
          const btn = document.createElement("button");
          btn.type = "button";
          btn.textContent = "+ Своя задача";
          btn.style.cssText =
            "background:rgba(0,240,255,0.14);color:#00f0ff;border:1px solid rgba(0,240,255,0.45);padding:6px 12px;border-radius:8px;font-size:0.8rem;font-weight:700;cursor:pointer;";
          btn.onclick = (e) => {
            e.stopPropagation();
            const name = prompt("Название новой задачи для блока «" + mod.title + "»:");
            if (!name || !name.trim()) return;
            const deadline = prompt("Срок или заметка (например: 15.02.2027 или Окно А):", "Свой срок") || "Свой срок";
            const newTask = {
              id: "cust_" + Date.now(),
              modId: mod.id,
              name: name.trim(),
              deadline: deadline.trim()
            };
            state.customTasks.push(newTask);
            syncCustomTasksToAppData();
            if (typeof playBeep === "function") playBeep(580, 0.1);
            if (typeof scheduleSave === "function") scheduleSave();
            if (typeof renderModulesOnly === "function") renderModulesOnly();
            if (typeof updateHeroUI === "function" && typeof calcMetrics === "function") {
              updateHeroUI(calcMetrics());
            }
          };
          wrap.appendChild(btn);
          body.appendChild(wrap);
        }
      });

      container.querySelectorAll(".task-row").forEach((row) => {
        const slider = row.querySelector(".task-slider");
        if (!slider) return;
        const taskId = slider.getAttribute("data-task");
        if (!taskId) return;
        const nameEl = row.querySelector(".task-name");
        const taskTitle = nameEl ? nameEl.textContent : "Задача";

        const tagsBox = row.querySelector(".task-tags");
        if (tagsBox) {
          const oldBadge = tagsBox.querySelector(".addon-days-badge");
          if (oldBadge) oldBadge.remove();

          const customDate = state.taskDeadlines[taskId];
          if (customDate) {
            const dLeft = calcDaysLeft(customDate);
            const badge = document.createElement("span");
            badge.className = "tag addon-days-badge";
            badge.style.cursor = "pointer";
            badge.title = "Нажми, чтобы изменить дату";
            if (dLeft !== null) {
              if (dLeft > 0) {
                badge.textContent = `⏳ ${dLeft} дн. (до ${customDate})`;
                badge.style.color = dLeft <= 7 ? "#ff2a55" : dLeft <= 30 ? "#ffb800" : "#00f0ff";
                badge.style.border = "1px solid rgba(0,240,255,0.35)";
              } else if (dLeft === 0) {
                badge.textContent = `🔥 СЕГОДНЯ (${customDate})`;
                badge.style.color = "#ff4d94";
                badge.style.border = "1px solid rgba(255,77,148,0.45)";
              } else {
                badge.textContent = `⚠️ Просрочено на ${Math.abs(dLeft)} дн.`;
                badge.style.color = "#ff2a55";
                badge.style.border = "1px solid rgba(255,42,85,0.45)";
              }
            }
            badge.onclick = (e) => {
              e.stopPropagation();
              openDatePickerModal(taskId, taskTitle);
            };
            tagsBox.appendChild(badge);
          }
        }

        const controls = row.querySelector(".task-controls");
        if (controls) {
          if (!controls.querySelector(".addon-timer-btn")) {
            const tBtn = document.createElement("button");
            tBtn.type = "button";
            tBtn.className = "addon-timer-btn";
            tBtn.textContent = "⏱";
            tBtn.title = "Поставить свой счетчик дней на эту задачу";
            tBtn.style.cssText =
              "background:rgba(0,240,255,0.14);color:#00f0ff;border:1px solid rgba(0,240,255,0.35);padding:5px 8px;border-radius:6px;font-size:0.8rem;cursor:pointer;";
            tBtn.onclick = (e) => {
              e.stopPropagation();
              openDatePickerModal(taskId, taskTitle);
            };
            controls.appendChild(tBtn);
          }

          if (taskId.startsWith("cust_") && !controls.querySelector(".addon-del-btn")) {
            const dBtn = document.createElement("button");
            dBtn.type = "button";
            dBtn.className = "addon-del-btn";
            dBtn.textContent = "✕";
            dBtn.title = "Удалить свою задачу";
            dBtn.style.cssText =
              "background:rgba(255,42,85,0.16);color:#ff6b8b;border:1px solid rgba(255,42,85,0.4);padding:5px 8px;border-radius:6px;font-size:0.8rem;font-weight:700;cursor:pointer;";
            dBtn.onclick = (e) => {
              e.stopPropagation();
              state.customTasks = state.customTasks.filter((t) => t.id !== taskId);
              delete state.progress[taskId];
              delete state.taskDeadlines[taskId];
              if (state.focusTaskId === taskId) state.focusTaskId = "";
              syncCustomTasksToAppData();
              if (typeof scheduleSave === "function") scheduleSave();
              if (typeof renderModulesOnly === "function") renderModulesOnly();
              if (typeof updateHeroUI === "function" && typeof calcMetrics === "function") {
                updateHeroUI(calcMetrics());
              }
            };
            controls.appendChild(dBtn);
          }
        }
      });

      renderNikitaMasterWrapper();
      renderHeroBar();
    }

    syncCustomTasksToAppData();

    if (typeof renderModulesOnly === "function" && !renderModulesOnly._addonWrapped) {
      const origRender = renderModulesOnly;
      window.renderModulesOnly = function () {
        origRender.apply(this, arguments);
        enhanceRenderedModules();
      };
      window.renderModulesOnly._addonWrapped = true;
    }

    if (typeof loadState === "function" && !loadState._addonWrapped) {
      const origLoad = loadState;
      window.loadState = async function () {
        await origLoad.apply(this, arguments);
        if (!Array.isArray(state.customTasks)) state.customTasks = [];
        if (!state.departureDate) state.departureDate = "2027-06-20";
        if (!state.taskDeadlines || typeof state.taskDeadlines !== "object") state.taskDeadlines = {};
        if (typeof state.nikitaCollapsed !== "boolean") state.nikitaCollapsed = false;
        syncCustomTasksToAppData();
        if (typeof renderModulesOnly === "function") renderModulesOnly();
        if (typeof updateHeroUI === "function" && typeof calcMetrics === "function") {
          updateHeroUI(calcMetrics());
        }
      };
      window.loadState._addonWrapped = true;
    }

    if (typeof renderModulesOnly === "function") renderModulesOnly();
    if (typeof updateHeroUI === "function" && typeof calcMetrics === "function") {
      updateHeroUI(calcMetrics());
    }
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", () => setTimeout(initAddons, 150));
  } else {
    setTimeout(initAddons, 150);
  }
})();
