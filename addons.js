(function () {
  const DEFAULT_DEPARTURE = "2027-06-20";
  let addonData = {
    customTasks: {},
    departureDate: DEFAULT_DEPARTURE,
    focusTaskId: "t1_1",
    taskTimers: {}
  };

  function getClient() {
    if (window.supabaseClient) return window.supabaseClient;
    if (window.supabase && typeof SUPABASE_CONFIG !== "undefined") {
      window.supabaseClient = window.supabase.createClient(SUPABASE_CONFIG.url, SUPABASE_CONFIG.anonKey);
      return window.supabaseClient;
    }
    return null;
  }

  function loadLocal() {
    try {
      const raw = localStorage.getItem("aktau_addons_v2");
      if (raw) {
        const parsed = JSON.parse(raw);
        addonData = Object.assign(addonData, parsed);
      } else {
        const oldRaw = localStorage.getItem("aktau_custom_tasks_v1");
        if (oldRaw) addonData.customTasks = JSON.parse(oldRaw);
      }
    } catch (e) {}
  }

  async function loadCloud() {
    loadLocal();
    const client = getClient();
    if (!client) return;
    try {
      const { data, error } = await client
        .from("tracker_state")
        .select("payload")
        .eq("id", "nikita_addons_v2")
        .maybeSingle();
      if (!error && data && data.payload) {
        addonData = Object.assign(addonData, data.payload);
        localStorage.setItem("aktau_addons_v2", JSON.stringify(addonData));
      } else {
        const old = await client
          .from("tracker_state")
          .select("payload")
          .eq("id", "nikita_custom_tasks")
          .maybeSingle();
        if (!old.error && old.data && old.data.payload) {
          addonData.customTasks = old.data.payload;
          await saveCloud();
        }
      }
    } catch (e) {}
  }

  async function saveCloud() {
    localStorage.setItem("aktau_addons_v2", JSON.stringify(addonData));
    const client = getClient();
    if (!client) return;
    try {
      await client
        .from("tracker_state")
        .upsert({ id: "nikita_addons_v2", payload: addonData, updated_at: new Date().toISOString() });
    } catch (e) {}
  }

  function calcDaysLeft(dateStr) {
    if (!dateStr) return null;
    const target = new Date(dateStr + "T00:00:00");
    if (isNaN(target.getTime())) return null;
    const now = new Date();
    const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
    return Math.ceil((target - today) / 86400000);
  }

  function formatDaysBadge(days) {
    if (days === null) return "";
    if (days > 0) return `⏳ ${days} дн.`;
    if (days === 0) return "🔥 СЕГОДНЯ";
    return `⚠️ просрочено ${Math.abs(days)} дн.`;
  }

  function getAllTasksList() {
    const list = [];
    if (typeof APP_DATA === "undefined" || !APP_DATA.modules) return list;
    APP_DATA.modules.forEach((mod) => {
      const mShort = mod.title.split(".")[0] + ".";
      mod.subgroups.forEach((sg) => {
        sg.tasks.forEach((t) => {
          list.push({ id: t.id, label: `${mShort} ${t.name}` });
        });
      });
      const customs = addonData.customTasks[mod.id] || [];
      customs.forEach((ct) => {
        list.push({ id: ct.id, label: `${mShort} [Своя] ${ct.name}` });
      });
    });
    return list;
  }

  function renderTopHud() {
    const heroStats = document.querySelector(".hero-stats");
    if (!heroStats) return;

    let hud = document.getElementById("addon-top-hud");
    if (!hud) {
      hud = document.createElement("div");
      hud.id = "addon-top-hud";
      hud.className = "stat-card";
      hud.style.gridColumn = "1 / -1";
      hud.style.borderColor = "rgba(0, 240, 255, 0.35)";
      hud.style.background = "linear-gradient(135deg, rgba(0,240,255,0.08), rgba(255,77,148,0.08))";
      heroStats.appendChild(hud);
    }

    const depDays = calcDaysLeft(addonData.departureDate);
    let depText = "Дата не задана";
    let depColor = "#00f0ff";
    if (depDays !== null) {
      if (depDays > 0) {
        depText = `${depDays} дн. до вылета`;
        depColor = depDays <= 30 ? "#ffb800" : "#00f0ff";
      } else if (depDays === 0) {
        depText = "ДЕНЬ ВЫЛЕТА!";
        depColor = "#00ff9d";
      } else {
        depText = `Прошло ${Math.abs(depDays)} дн.`;
        depColor = "#ff4d94";
      }
    }

    const allTasks = getAllTasksList();
    if (!allTasks.some((t) => t.id === addonData.focusTaskId) && allTasks.length > 0) {
      addonData.focusTaskId = allTasks[0].id;
    }

    const optionsHtml = allTasks
      .map((t) => {
        const shortName = t.label.length > 68 ? t.label.slice(0, 65) + "..." : t.label;
        const sel = t.id === addonData.focusTaskId ? "selected" : "";
        return `<option value="${t.id}" ${sel} style="background:#0f0d1c;color:#fff;">${shortName}</option>`;
      })
      .join("");

    const focusTimer = addonData.taskTimers[addonData.focusTaskId];
    const focusTimerHtml = focusTimer
      ? `<span style="margin-left:8px; font-size:0.75rem; color:#ffb800;">(${formatDaysBadge(calcDaysLeft(focusTimer))})</span>`
      : "";

    hud.innerHTML = `
      <div style="display:flex; flex-wrap:wrap; justify-content:space-between; align-items:center; gap:12px;">
        <div style="min-width:210px;">
          <div class="stat-title">✈️ ТАЙМЕР ДО ВЫЕЗДА В АКТАУ</div>
          <div style="display:flex; align-items:center; gap:10px; margin-top:4px; flex-wrap:wrap;">
            <span class="stat-val" style="color:${depColor}; font-size:1.15rem;">${depText}</span>
            <input type="date" id="addon-dep-date" value="${addonData.departureDate}"
              style="background:rgba(0,0,0,0.4); border:1px solid rgba(0,240,255,0.35); color:#fff; border-radius:6px; padding:3px 7px; font-size:0.78rem; cursor:pointer;" />
          </div>
        </div>
        <div style="flex:1; min-width:250px;">
          <div class="stat-title">🎯 ФОКУС-ЗАДАЧА ДНЯ ${focusTimerHtml}</div>
          <div style="display:flex; align-items:center; gap:8px; margin-top:4px;">
            <select id="addon-focus-select"
              style="width:100%; background:rgba(0,0,0,0.45); border:1px solid rgba(255,77,148,0.45); color:#fff; border-radius:8px; padding:6px 8px; font-size:0.82rem; cursor:pointer;">
              ${optionsHtml}
            </select>
            <button id="addon-focus-done" class="btn-done" title="Выполнить фокус-задачу на 100%" style="white-space:nowrap;">✓ 100%</button>
          </div>
        </div>
      </div>
    `;

    const dateInput = document.getElementById("addon-dep-date");
    if (dateInput) {
      dateInput.onchange = async (e) => {
        addonData.departureDate = e.target.value || DEFAULT_DEPARTURE;
        await saveCloud();
        renderTopHud();
      };
    }

    const focusSelect = document.getElementById("addon-focus-select");
    if (focusSelect) {
      focusSelect.onchange = async (e) => {
        addonData.focusTaskId = e.target.value;
        await saveCloud();
        renderTopHud();
      };
    }

    const focusDoneBtn = document.getElementById("addon-focus-done");
    if (focusDoneBtn) {
      focusDoneBtn.onclick = () => {
        if (typeof setTaskValue === "function" && addonData.focusTaskId) {
          setTaskValue(addonData.focusTaskId, 100);
        }
      };
    }
  }

  function injectTaskTimers() {
    document.querySelectorAll(".task-row").forEach((row) => {
      const slider = row.querySelector(".task-slider");
      if (!slider) return;
      const taskId = slider.getAttribute("data-task");
      if (!taskId) return;

      const tagsBox = row.querySelector(".task-tags");
      const controlsBox = row.querySelector(".task-controls");
      if (!tagsBox || !controlsBox) return;

      const existingBadge = tagsBox.querySelector(".addon-timer-badge");
      if (existingBadge) existingBadge.remove();

      const savedDate = addonData.taskTimers[taskId];
      if (savedDate) {
        const days = calcDaysLeft(savedDate);
        const badge = document.createElement("span");
        badge.className = "tag addon-timer-badge";
        badge.style.color = days !== null && days <= 3 ? "#ff4d94" : "#00f0ff";
        badge.style.border = "1px solid rgba(0,240,255,0.35)";
        badge.textContent = `${formatDaysBadge(days)} (до ${savedDate})`;
        tagsBox.appendChild(badge);
      }

      if (!controlsBox.querySelector(".addon-timer-btn")) {
        const btn = document.createElement("button");
        btn.className = "btn-ghost addon-timer-btn";
        btn.style.padding = "4px 7px";
        btn.style.fontSize = "0.75rem";
        btn.title = savedDate ? `Таймер до ${savedDate} (нажми чтобы изменить или убрать)` : "Поставить свой счетчик дней на эту задачу";
        btn.textContent = savedDate ? "⏳" : "⏱";
        btn.onclick = async (e) => {
          e.stopPropagation();
          const cur = addonData.taskTimers[taskId] || "";
          const input = prompt(
            "Введи целевую дату для счетчика дней в формате ГГГГ-ММ-ДД (например: 2027-01-15).
Оставь пустым и нажми ОК, чтобы удалить таймер:",
            cur
          );
          if (input === null) return;
          const trimmed = input.trim();
          if (!trimmed) {
            delete addonData.taskTimers[taskId];
          } else if (/^\d{4}-\d{2}-\d{2}$/.test(trimmed)) {
            addonData.taskTimers[taskId] = trimmed;
          } else {
            alert("Неверный формат даты. Используй ГГГГ-ММ-ДД, например 2027-02-01");
            return;
          }
          await saveCloud();
          renderAllAddons();
        };
        controlsBox.insertBefore(btn, controlsBox.firstChild);
      }
    });
  }

  function injectCustomTasksUI() {
    if (typeof APP_DATA === "undefined" || !APP_DATA.modules) return;
    const container = document.getElementById("modules-container");
    if (!container) return;

    const cards = container.querySelectorAll(".module-card");
    APP_DATA.modules.forEach((mod, idx) => {
      const card = cards[idx];
      if (!card) return;
      const body = card.querySelector(".module-body");
      if (!body) return;

      const oldBox = body.querySelector(".addon-custom-box");
      if (oldBox) oldBox.remove();

      const tasks = addonData.customTasks[mod.id] || [];
      const box = document.createElement("div");
      box.className = "subgroup-box addon-custom-box";
      box.style.borderColor = "rgba(0, 240, 255, 0.25)";

      let tasksHtml = "";
      tasks.forEach((t) => {
        const val = typeof state !== "undefined" && state.progress ? Number(state.progress[t.id] || 0) : 0;
        tasksHtml += `
          <div class="task-row ${val >= 100 ? "done" : ""}">
            <div class="task-info">
              <div class="task-name">${t.name}</div>
              <div class="task-tags">
                <span class="tag" style="color:#00f0ff">★ Своя задача</span>
                <span class="tag">📅 ${t.deadline || "Без срока"}</span>
              </div>
            </div>
            <div class="task-controls">
              <input type="range" class="task-slider" min="0" max="100" step="5" value="${val}" data-task="${t.id}" />
              <input type="number" class="task-num-input" min="0" max="100" value="${val}" data-task="${t.id}" />
              <button class="btn-done" data-complete="${t.id}">${val >= 100 ? "✓" : "100%"}</button>
              <button class="btn-ghost" data-del-custom="${mod.id}:${t.id}" title="Удалить свою задачу" style="padding:4px 8px;color:#ff4d94;">✕</button>
            </div>
          </div>
        `;
      });

      box.innerHTML = `
        <div class="subgroup-header">
          <span>⚡ Мои добавленные задачи (${tasks.length})</span>
          <button class="btn-cyber" data-add-custom="${mod.id}" style="padding:4px 10px;font-size:12px;">+ Своя задача</button>
        </div>
        ${tasksHtml || '<div style="font-size:12px;color:#8a94b8;">Нажми «+ Своя задача», чтобы добавить свой шаг в этот модуль</div>'}
      `;
      body.appendChild(box);
    });

    if (typeof bindRoadmapEvents === "function") {
      bindRoadmapEvents();
    }

    document.querySelectorAll("[data-add-custom]").forEach((btn) => {
      btn.onclick = async () => {
        const modId = btn.getAttribute("data-add-custom");
        const name = prompt("Название новой задачи:");
        if (!name || !name.trim()) return;
        const deadline = prompt("Срок / комментарий (например: до 15.02.2027):", "В процессе") || "В процессе";
        if (!addonData.customTasks[modId]) addonData.customTasks[modId] = [];
        addonData.customTasks[modId].push({
          id: "cust_" + Date.now(),
          name: name.trim(),
          deadline: deadline.trim()
        });
        await saveCloud();
        renderAllAddons();
      };
    });

    document.querySelectorAll("[data-del-custom]").forEach((btn) => {
      btn.onclick = async () => {
        const [modId, taskId] = btn.getAttribute("data-del-custom").split(":");
        if (!addonData.customTasks[modId]) return;
        addonData.customTasks[modId] = addonData.customTasks[modId].filter((x) => x.id !== taskId);
        if (typeof state !== "undefined" && state.progress && state.progress[taskId] !== undefined) {
          delete state.progress[taskId];
          if (typeof scheduleSave === "function") scheduleSave();
        }
        await saveCloud();
        renderAllAddons();
        if (typeof updateHeroUI === "function" && typeof calcMetrics === "function") {
          updateHeroUI(calcMetrics());
        }
      };
    });
  }

  function renderAllAddons() {
    injectCustomTasksUI();
    injectTaskTimers();
    renderTopHud();
  }

  window.addEventListener("load", async () => {
    await loadCloud();
    setTimeout(renderAllAddons, 350);

    if (typeof window.renderModulesOnly === "function") {
      const origRender = window.renderModulesOnly;
      window.renderModulesOnly = function () {
        origRender.apply(this, arguments);
        renderAllAddons();
      };
    }
  });
})();
