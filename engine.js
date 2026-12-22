let state = {
  progress: {},
  activeFallbacks: {},
  finance: {
    selectedMonth: "2026-12",
    showAllTime: false,
    savingsFlipped: false,
    months: {},
    funds: {}
  },
  sound: true,
  collapsed: {}
};

const MONTHS_LIST = [
  { id: "2026-12", label: "Декабрь 2026" },
  { id: "2027-01", label: "Январь 2027" },
  { id: "2027-02", label: "Февраль 2027" },
  { id: "2027-03", label: "Март 2027" },
  { id: "2027-04", label: "Апрель 2027" },
  { id: "2027-05", label: "Май 2027" },
  { id: "2027-06", label: "Июнь 2027" },
  { id: "2027-07", label: "Июль 2027 (Вылет)" }
];

const DEFAULT_MONTH_ITEMS = {
  income: [
    { id: "inc_1", label: "Аванс Пятёрочка (28.12)", val: 0 },
    { id: "inc_2", label: "Расчет Пятёрочка + больничный (13.01)", val: 0 },
    { id: "inc_3", label: "Зарплата на новом месте (февраль)", val: 0 },
    { id: "inc_4", label: "Продажа доли квартиры (3/4 или 1/2)", val: 0 }
  ],
  primary: [
    { id: "exp_1", label: "Ипотека родителей (обязательно) (ориентир 25 000 ₽)", val: 0 },
    { id: "exp_4", label: "Квартирный долг (твой 4 400 ₽ + ЖКУ) (ориентир 15 000 ₽)", val: 0 }
  ],
  secondary: [
    { id: "exp_2", label: "Интернет и подписки (ориентир 3 300 ₽)", val: 0 },
    { id: "exp_3", label: "Теплые вещи и обувь (разово) (ориентир 12 500 ₽)", val: 0 },
    { id: "exp_5", label: "Еда, проезд, быт (ориентир 12 000 ₽)", val: 0 },
    { id: "exp_6", label: "Мелкие траты (чай, сладкое, такси) (ориентир 4 000 ₽)", val: 0 }
  ],
  savings: [],
  spentSavings: []
};

let supabaseClient = null;
let saveTimer = null;

function initSupabase() {
  try {
    if (window.supabase && SUPABASE_CONFIG.url && SUPABASE_CONFIG.anonKey) {
      supabaseClient = window.supabase.createClient(SUPABASE_CONFIG.url, SUPABASE_CONFIG.anonKey);
    }
  } catch (e) {
    console.warn("Supabase init fallback to local", e);
  }
}

function playBeep(freq = 580, duration = 0.14) {
  if (!state.sound) return;
  try {
    const ctx = new (window.AudioContext || window.webkitAudioContext)();
    const osc = ctx.createOscillator();
    const osc2 = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = "triangle";
    osc2.type = "sine";
    osc.frequency.setValueAtTime(freq, ctx.currentTime);
    osc.frequency.exponentialRampToValueAtTime(freq * 1.45, ctx.currentTime + duration);
    osc2.frequency.setValueAtTime(freq * 0.5, ctx.currentTime);
    gain.gain.setValueAtTime(0.16, ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + duration);
    osc.connect(gain);
    osc2.connect(gain);
    gain.connect(ctx.destination);
    osc.start();
    osc2.start();
    osc.stop(ctx.currentTime + duration);
    osc2.stop(ctx.currentTime + duration);
  } catch (e) {}
}

function getColorByPercent(pct) {
  if (pct <= 30) return "#ff2a55";
  if (pct <= 69) return "#ffb800";
  return "#00ff9d";
}

function getStageLabel(pct) {
  if (pct <= 15) return "Руины и спящая сакура (Старт)";
  if (pct <= 30) return "Первые искры в кибер-городе";
  if (pct <= 50) return "Пробуждение бутонов и каркаса";
  if (pct <= 69) return "Золотая фаза: город оживает";
  if (pct <= 89) return "Цветущая сакура и неон Актау";
  return "ПОЛНАЯ ГОТОВНОСТЬ К ВЫЛЕТУ";
}

function ensureMonthData(monthId) {
  if (!state.finance) state.finance = {};
  if (!state.finance.months) state.finance.months = {};
  if (!state.finance.funds) state.finance.funds = {};
  if (!state.finance.selectedMonth) state.finance.selectedMonth = "2026-12";

  if (!state.finance.months[monthId]) {
    state.finance.months[monthId] = {
      income: DEFAULT_MONTH_ITEMS.income.map((x) => ({ ...x })),
      primary: DEFAULT_MONTH_ITEMS.primary.map((x) => ({ ...x })),
      secondary: DEFAULT_MONTH_ITEMS.secondary.map((x) => ({ ...x })),
      savings: [],
      spentSavings: []
    };
  } else {
    const m = state.finance.months[monthId];
    if (!Array.isArray(m.income)) m.income = DEFAULT_MONTH_ITEMS.income.map((x) => ({ ...x }));
    if (!Array.isArray(m.primary)) m.primary = DEFAULT_MONTH_ITEMS.primary.map((x) => ({ ...x }));
    if (!Array.isArray(m.secondary)) m.secondary = DEFAULT_MONTH_ITEMS.secondary.map((x) => ({ ...x }));
    if (!Array.isArray(m.savings)) m.savings = [];
    if (!Array.isArray(m.spentSavings)) m.spentSavings = [];

    // Restore default secondary items if user accidentally wiped them out and left garbage "ы"
    if (monthId === "2026-12") {
      m.secondary = m.secondary.filter((item) => item.label && item.label.trim().toLowerCase() !== "ы");
      if (m.secondary.length === 0) {
        m.secondary = DEFAULT_MONTH_ITEMS.secondary.map((x) => ({ ...x }));
      }
    }
  }
  return state.finance.months[monthId];
}

function migrateLegacyFinance() {
  if (!state.finance) return;
  if (state.finance.income && !Array.isArray(state.finance.income) && !state.finance.months) {
    const m = ensureMonthData("2026-12");
    m.income.forEach((item) => {
      if (state.finance.income[item.id] !== undefined) {
        item.val = Number(state.finance.income[item.id]) || 0;
      }
    });
    if (state.finance.expenses && !Array.isArray(state.finance.expenses)) {
      m.primary.forEach((item) => {
        if (state.finance.expenses[item.id] !== undefined) {
          item.val = Number(state.finance.expenses[item.id]) || 0;
        }
      });
      m.secondary.forEach((item) => {
        if (state.finance.expenses[item.id] !== undefined) {
          item.val = Number(state.finance.expenses[item.id]) || 0;
        }
      });
    }
    delete state.finance.income;
    delete state.finance.expenses;
  }
  ensureMonthData(state.finance.selectedMonth || "2026-12");
}

async function loadState() {
  const localRaw = localStorage.getItem("aktau_tracker_v1");
  if (localRaw) {
    try {
      state = Object.assign(state, JSON.parse(localRaw));
    } catch (e) {}
  }

  const badge = document.getElementById("sync-status");
  if (supabaseClient) {
    try {
      const { data, error } = await supabaseClient
        .from("tracker_state")
        .select("payload")
        .eq("id", "nikita_main")
        .maybeSingle();

      if (!error && data && data.payload) {
        state = Object.assign(state, data.payload);
        migrateLegacyFinance();
        localStorage.setItem("aktau_tracker_v1", JSON.stringify(state));
        badge.textContent = "● CLOUD SYNC OK";
        badge.classList.remove("offline");
      } else if (!error) {
        migrateLegacyFinance();
        await pushToCloud();
      } else {
        migrateLegacyFinance();
        badge.textContent = "● LOCAL MODE";
        badge.classList.add("offline");
      }
    } catch (e) {
      migrateLegacyFinance();
      badge.textContent = "● LOCAL MODE";
      badge.classList.add("offline");
    }
  } else {
    migrateLegacyFinance();
    badge.textContent = "● LOCAL MODE";
    badge.classList.add("offline");
  }
}

async function pushToCloud() {
  localStorage.setItem("aktau_tracker_v1", JSON.stringify(state));
  if (!supabaseClient) return;
  const badge = document.getElementById("sync-status");
  badge.textContent = "↻ SYNCING...";
  try {
    const { error } = await supabaseClient
      .from("tracker_state")
      .upsert({ id: "nikita_main", payload: state, updated_at: new Date().toISOString() });
    if (!error) {
      badge.textContent = "● CLOUD SYNC OK";
      badge.classList.remove("offline");
    } else {
      badge.textContent = "● SYNC ERROR";
      badge.classList.add("offline");
    }
  } catch (e) {
    badge.textContent = "● OFFLINE SAVED";
    badge.classList.add("offline");
  }
}

function scheduleSave() {
  localStorage.setItem("aktau_tracker_v1", JSON.stringify(state));
  clearTimeout(saveTimer);
  saveTimer = setTimeout(pushToCloud, 600);
}

function calcMetrics() {
  let totalWeighted = 0;
  let totalTasks = 0;
  let completedTasks = 0;
  const modulePercents = {};

  APP_DATA.modules.forEach((mod) => {
    let modTasksCount = 0;
    let modSum = 0;
    mod.subgroups.forEach((sg) => {
      sg.tasks.forEach((t) => {
        const val = Number(state.progress[t.id] || 0);
        modTasksCount += 1;
        modSum += val;
        totalTasks += 1;
        if (val >= 100) completedTasks += 1;
      });
    });
    const modPct = modTasksCount > 0 ? modSum / modTasksCount : 0;
    modulePercents[mod.id] = modPct;
    totalWeighted += (modPct * mod.weight) / 100;
  });

  const activeFbNames = [];
  APP_DATA.fallbacks.forEach((fb) => {
    if (state.activeFallbacks[fb.id]) {
      activeFbNames.push(fb.title.split(":")[0]);
    }
  });

  return {
    totalPct: Math.min(100, Math.max(0, totalWeighted)),
    totalTasks,
    completedTasks,
    modulePercents,
    activeFbNames
  };
}

function updateHeroUI(metrics) {
  const pct = metrics.totalPct;
  const color = getColorByPercent(pct);
  const ring = document.getElementById("main-ring-progress");
  const circumference = 477.5;
  ring.style.strokeDashoffset = circumference - (pct / 100) * circumference;
  ring.style.stroke = color;
  ring.style.filter = `drop-shadow(0 0 10px ${color})`;

  const pctText = document.getElementById("main-percent");
  pctText.textContent = `${pct.toFixed(1)}%`;
  pctText.style.color = color;

  const stageEl = document.getElementById("evolution-stage");
  stageEl.textContent = getStageLabel(pct);
  stageEl.style.color = color;

  document.getElementById("tasks-counter").textContent = `${metrics.completedTasks} / ${metrics.totalTasks}`;
  document.getElementById("active-fallback-label").textContent =
    metrics.activeFbNames.length > 0 ? metrics.activeFbNames.join(" + ") : "Основной план (3/4 + 1M ₽)";

  window.currentEvolutionPct = pct;
}

function setTaskValue(taskId, rawVal) {
  let val = Math.max(0, Math.min(100, Number(rawVal) || 0));
  const prev = Number(state.progress[taskId] || 0);
  state.progress[taskId] = val;
  if (val === 100 && prev < 100) {
    playBeep(660, 0.18);
  } else if (val > prev) {
    playBeep(440, 0.08);
  }
  scheduleSave();
  renderModulesOnly();
  updateHeroUI(calcMetrics());
}

function renderModulesOnly() {
  const metrics = calcMetrics();
  const container = document.getElementById("modules-container");
  container.innerHTML = "";

  APP_DATA.modules.forEach((mod) => {
    const modPct = metrics.modulePercents[mod.id] || 0;
    const color = getColorByPercent(modPct);
    const card = document.createElement("div");
    card.className = `module-card ${state.collapsed[mod.id] ? "collapsed" : ""}`;

    const miniCirc = 138.2;
    const offset = miniCirc - (modPct / 100) * miniCirc;

    let subgroupsHtml = "";
    mod.subgroups.forEach((sg) => {
      let tasksHtml = "";
      sg.tasks.forEach((t) => {
        const val = Number(state.progress[t.id] || 0);
        tasksHtml += `
          <div class="task-row ${val >= 100 ? "done" : ""}">
            <div class="task-info">
              <div class="task-name">${t.name}</div>
              <div class="task-tags">
                <span class="tag">📅 ${t.deadline}</span>
                <span class="tag">⏱ ${t.window}</span>
              </div>
            </div>
            <div class="task-controls">
              <input type="range" class="task-slider" min="0" max="100" step="5" value="${val}" data-task="${t.id}" />
              <input type="number" class="task-num-input" min="0" max="100" value="${val}" data-task="${t.id}" />
              <button class="btn-done" data-complete="${t.id}">${val >= 100 ? "✓" : "100%"}</button>
            </div>
          </div>
        `;
      });

      subgroupsHtml += `
        <div class="subgroup-box">
          <div class="subgroup-header"><span>${sg.title}</span></div>
          ${tasksHtml}
        </div>
      `;
    });

    card.innerHTML = `
      <div class="module-header" data-toggle="${mod.id}">
        <div class="mod-left">
          <div class="mini-ring-wrap">
            <svg class="ring-svg" viewBox="0 0 54 54">
              <circle class="mini-ring-bg" cx="27" cy="27" r="22" />
              <circle class="mini-ring-fg" cx="27" cy="27" r="22" style="stroke:${color}; stroke-dashoffset:${offset};" />
            </svg>
            <div class="mini-ring-text" style="color:${color}">${Math.round(modPct)}%</div>
          </div>
          <div>
            <div class="mod-title">${mod.title}</div>
            <div class="mod-meta">Вес в общем шансе: <b>${mod.weight}%</b> • Вклад сейчас: <b>${((modPct * mod.weight) / 100).toFixed(1)}%</b></div>
          </div>
        </div>
        <span style="color:var(--text-dim)">${state.collapsed[mod.id] ? "▼" : "▲"}</span>
      </div>
      <div class="module-body">${subgroupsHtml}</div>
    `;
    container.appendChild(card);
  });

  const fbContainer = document.getElementById("fallbacks-container");
  fbContainer.innerHTML = "";
  APP_DATA.fallbacks.forEach((fb) => {
    const isActive = !!state.activeFallbacks[fb.id];
    let fbSum = 0;
    fb.tasks.forEach((t) => (fbSum += Number(state.progress[t.id] || 0)));
    const fbPct = fb.tasks.length ? fbSum / fb.tasks.length : 0;
    const color = getColorByPercent(fbPct);
    const miniCirc = 138.2;
    const offset = miniCirc - (fbPct / 100) * miniCirc;

    let tasksHtml = "";
    fb.tasks.forEach((t) => {
      const val = Number(state.progress[t.id] || 0);
      tasksHtml += `
        <div class="task-row ${val >= 100 ? "done" : ""}">
          <div class="task-info"><div class="task-name">${t.name}</div></div>
          <div class="task-controls">
            <input type="range" class="task-slider" min="0" max="100" step="5" value="${val}" data-task="${t.id}" />
            <input type="number" class="task-num-input" min="0" max="100" value="${val}" data-task="${t.id}" />
            <button class="btn-done" data-complete="${t.id}">${val >= 100 ? "✓" : "100%"}</button>
          </div>
        </div>
      `;
    });

    const card = document.createElement("div");
    card.className = "module-card";
    card.style.borderColor = isActive ? "rgba(255, 184, 0, 0.65)" : "rgba(255, 255, 255, 0.1)";
    card.innerHTML = `
      <div class="module-header">
        <div class="mod-left">
          <div class="mini-ring-wrap">
            <svg class="ring-svg" viewBox="0 0 54 54">
              <circle class="mini-ring-bg" cx="27" cy="27" r="22" />
              <circle class="mini-ring-fg" cx="27" cy="27" r="22" style="stroke:${color}; stroke-dashoffset:${offset};" />
            </svg>
            <div class="mini-ring-text" style="color:${color}">${Math.round(fbPct)}%</div>
          </div>
          <div>
            <div class="mod-title">${fb.title}</div>
            <div class="mod-meta">${fb.description}</div>
          </div>
        </div>
        <label class="switch-label">
          <input type="checkbox" data-fb-toggle="${fb.id}" ${isActive ? "checked" : ""} />
          <span>${isActive ? "АКТИВЕН" : "ВЫКЛ"}</span>
        </label>
      </div>
      ${isActive ? `<div class="module-body">${tasksHtml}</div>` : ""}
    `;
    fbContainer.appendChild(card);
  });

  bindRoadmapEvents();
}

function bindRoadmapEvents() {
  document.querySelectorAll("[data-toggle]").forEach((el) => {
    el.onclick = () => {
      const id = el.getAttribute("data-toggle");
      state.collapsed[id] = !state.collapsed[id];
      scheduleSave();
      renderModulesOnly();
    };
  });

  document.querySelectorAll(".task-slider").forEach((sl) => {
    sl.oninput = (e) => {
      const id = sl.getAttribute("data-task");
      const num = sl.parentElement.querySelector(".task-num-input");
      if (num) num.value = e.target.value;
    };
    sl.onchange = (e) => setTaskValue(sl.getAttribute("data-task"), e.target.value);
  });

  document.querySelectorAll(".task-num-input").forEach((inp) => {
    inp.onchange = (e) => setTaskValue(inp.getAttribute("data-task"), e.target.value);
  });

  document.querySelectorAll("[data-complete]").forEach((btn) => {
    btn.onclick = () => {
      const id = btn.getAttribute("data-complete");
      const cur = Number(state.progress[id] || 0);
      setTaskValue(id, cur >= 100 ? 0 : 100);
    };
  });

  document.querySelectorAll("[data-fb-toggle]").forEach((chk) => {
    chk.onchange = (e) => {
      const id = chk.getAttribute("data-fb-toggle");
      state.activeFallbacks[id] = e.target.checked;
      playBeep(520, 0.12);
      scheduleSave();
      renderModulesOnly();
      updateHeroUI(calcMetrics());
    };
  });
}

function injectCustomFinanceScrollbarCSS() {
  if (document.getElementById("fin-scroll-style")) return;
  const style = document.createElement("style");
  style.id = "fin-scroll-style";
  style.textContent = `
    .fin-scroll-list {
      max-height: 155px;
      overflow-y: auto;
      padding-right: 6px;
      scrollbar-width: thin;
      scrollbar-color: #00f0ff rgba(255, 255, 255, 0.08);
    }
    .fin-scroll-list::-webkit-scrollbar {
      width: 6px;
    }
    .fin-scroll-list::-webkit-scrollbar-track {
      background: rgba(255, 255, 255, 0.06);
      border-radius: 6px;
    }
    .fin-scroll-list::-webkit-scrollbar-thumb {
      background: linear-gradient(180deg, #00f0ff, #ff4d94);
      border-radius: 6px;
    }
    .fin-scroll-list::-webkit-scrollbar-thumb:hover {
      background: #00ff9d;
    }
  `;
  document.head.appendChild(style);
}

function calcAllTimeFinance() {
  let totalInc = 0;
  let totalPri = 0;
  let totalSec = 0;
  let totalSav = 0;
  let totalSpentSav = 0;

  MONTHS_LIST.forEach((mObj) => {
    const m = state.finance.months[mObj.id];
    if (!m) return;
    (m.income || []).forEach((x) => (totalInc += Number(x.val) || 0));
    (m.primary || []).forEach((x) => (totalPri += Number(x.val) || 0));
    (m.secondary || []).forEach((x) => (totalSec += Number(x.val) || 0));
    (m.savings || []).forEach((x) => (totalSav += Number(x.val) || 0));
    (m.spentSavings || []).forEach((x) => (totalSpentSav += Number(x.val) || 0));
  });

  return {
    totalInc,
    totalExp: totalPri + totalSec,
    totalSav,
    totalSpentSav,
    netSavings: totalSav - totalSpentSav,
    totalFree: totalInc - totalPri - totalSec - totalSav
  };
}

function renderFinance() {
  injectCustomFinanceScrollbarCSS();
  const container = document.getElementById("finance-container");
  const selMonth = state.finance.selectedMonth || "2026-12";
  const mData = ensureMonthData(selMonth);
  const monthLabel = (MONTHS_LIST.find((m) => m.id === selMonth) || { label: selMonth }).label;

  const monthButtonsHtml = MONTHS_LIST.map(
    (m) => `
      <button class="btn-ghost" data-select-month="${m.id}" style="
        padding:6px 12px;
        font-size:0.8rem;
        border-radius:8px;
        ${
          m.id === selMonth
            ? "background:rgba(0,240,255,0.22); border-color:var(--neon-cyan); color:#fff; box-shadow:0 0 10px rgba(0,240,255,0.25);"
            : ""
        }
      ">${m.label}</button>
    `
  ).join("");

  function buildListHtml(list, category) {
    if (!list.length) {
      return `<div style="font-size:0.8rem; color:var(--text-dim); padding:10px 0;">Пока пусто. Нажми кнопку сверху, чтобы добавить запись.</div>`;
    }
    return list
      .map(
        (item, idx) => `
        <div class="fin-row">
          <span style="flex:1; padding-right:6px;">${item.label}</span>
          <input type="number" class="fin-input" data-fin-cat="${category}" data-fin-idx="${idx}" value="${Number(item.val) || 0}" />
          <button class="btn-ghost" data-fin-del-cat="${category}" data-fin-del-idx="${idx}" title="Удалить запись" style="padding:5px 8px; color:var(--neon-red); border-color:rgba(255,42,85,0.35);">✕</button>
        </div>
      `
      )
      .join("");
  }

  let incTotal = 0;
  mData.income.forEach((x) => (incTotal += Number(x.val) || 0));

  let priTotal = 0;
  mData.primary.forEach((x) => (priTotal += Number(x.val) || 0));

  let secTotal = 0;
  mData.secondary.forEach((x) => (secTotal += Number(x.val) || 0));

  let savTotal = 0;
  mData.savings.forEach((x) => (savTotal += Number(x.val) || 0));

  let spentSavTotal = 0;
  mData.spentSavings.forEach((x) => (spentSavTotal += Number(x.val) || 0));

  const freeBalance = incTotal - priTotal - secTotal - savTotal;
  const freeColor = freeBalance >= 0 ? "var(--neon-green)" : "var(--neon-red)";
  const isFlipped = !!state.finance.savingsFlipped;

  const allTime = calcAllTimeFinance();
  const showAllTime = !!state.finance.showAllTime;

  let fundsHtml = "";
  APP_DATA.finance.funds.forEach((item) => {
    const saved = state.finance.funds[item.id] !== undefined ? Number(state.finance.funds[item.id]) : 0;
    const pct = Math.min(100, (saved / item.target) * 100);
    const color = getColorByPercent(pct);
    fundsHtml += `
      <div style="margin-bottom:12px;">
        <div class="fin-row" style="border:none; padding-bottom:2px;">
          <span>${item.label}</span>
          <input type="number" class="fin-input" data-fund-id="${item.id}" value="${saved}" />
        </div>
        <div style="display:flex; justify-content:space-between; font-size:0.75rem; color:${color}">
          <span>Цель: ${item.target.toLocaleString()} ₽</span>
          <span>${pct.toFixed(1)}%</span>
        </div>
        <div class="progress-bar-bg">
          <div class="progress-bar-fill" style="width:${pct}%; background:${color};"></div>
        </div>
      </div>
    `;
  });

  container.innerHTML = `
    <div class="fin-card glass" style="grid-column: 1 / -1; padding:12px 16px;">
      <div style="display:flex; flex-wrap:wrap; align-items:center; justify-content:space-between; gap:10px;">
        <span style="font-size:0.85rem; font-weight:700; color:var(--neon-cyan);">📅 ВЫБОР МЕСЯЦА УЧЕТА:</span>
        <div style="display:flex; flex-wrap:wrap; gap:6px;">${monthButtonsHtml}</div>
      </div>
    </div>

    <div style="grid-column: 1 / -1; display:grid; grid-template-columns: repeat(auto-fit, minmax(290px, 1fr)); gap:16px; align-items:start;">
      <div class="fin-card glass">
        <div style="display:flex; justify-content:space-between; align-items:center; margin-bottom:12px;">
          <h3 style="margin:0; color:var(--neon-gold);">💰 Поступления: ${incTotal.toLocaleString()} ₽</h3>
          <button class="btn-ghost" data-fin-add="income" style="padding:5px 10px; font-size:0.78rem;">+ Пополнение</button>
        </div>
        <div class="fin-scroll-list">
          ${buildListHtml(mData.income, "income")}
        </div>
      </div>

      <div class="fin-card glass">
        <div style="display:flex; justify-content:space-between; align-items:center; margin-bottom:12px;">
          <h3 style="margin:0; color:var(--neon-pink);">🏛️ Расходы основные: ${priTotal.toLocaleString()} ₽</h3>
          <button class="btn-ghost" data-fin-add="primary" style="padding:5px 10px; font-size:0.78rem;">+ Основная</button>
        </div>
        <div class="fin-scroll-list">
          ${buildListHtml(mData.primary, "primary")}
        </div>
      </div>

      <div class="fin-card glass">
        <div style="display:flex; justify-content:space-between; align-items:center; margin-bottom:12px;">
          <h3 style="margin:0; color:var(--neon-cyan);">🧾 Расходы вторичные: ${secTotal.toLocaleString()} ₽</h3>
          <button class="btn-ghost" data-fin-add="secondary" style="padding:5px 10px; font-size:0.78rem;">+ Вторичная</button>
        </div>
        <div class="fin-scroll-list">
          ${buildListHtml(mData.secondary, "secondary")}
        </div>
      </div>
    </div>

    <div style="grid-column: 1 / -1; display:grid; grid-template-columns: repeat(auto-fit, minmax(320px, 1fr)); gap:16px; align-items:start;">
      <div class="fin-card glass" style="border-color: ${isFlipped ? "rgba(255, 77, 148, 0.45)" : "rgba(0, 240, 255, 0.35)"};">
        <div style="display:flex; justify-content:space-between; align-items:center; gap:8px; flex-wrap:wrap; margin-bottom:12px;">
          <h3 style="margin:0; color:${isFlipped ? "var(--neon-pink)" : "var(--neon-cyan)"};">
            ${isFlipped ? `💸 Потраченные вложения: ${spentSavTotal.toLocaleString()} ₽` : `🏦 Отложенные: ${savTotal.toLocaleString()} ₽`}
          </h3>
          <div style="display:flex; gap:6px; flex-wrap:wrap;">
            <button class="btn-ghost" data-fin-add="${isFlipped ? "spentSavings" : "savings"}" style="padding:5px 10px; font-size:0.78rem;">
              ${isFlipped ? "+ Трата вложений" : "+ Отложить"}
            </button>
            <button class="btn-neon" id="flip-savings-btn" style="padding:5px 10px; font-size:0.78rem;">
              ${isFlipped ? "⇄ К отложенным" : "⇄ Потраченные вложения"}
            </button>
          </div>
        </div>
        <div class="fin-scroll-list">
          ${isFlipped ? buildListHtml(mData.spentSavings, "spentSavings") : buildListHtml(mData.savings, "savings")}
        </div>
        <div style="margin-top:10px; padding-top:8px; border-top:1px solid rgba(255,255,255,0.08); display:flex; justify-content:space-between; font-size:0.78rem; color:var(--text-dim);">
          <span>Отложено за месяц: <b style="color:var(--neon-cyan)">${savTotal.toLocaleString()} ₽</b></span>
          <span>Потрачено вложений: <b style="color:var(--neon-pink)">${spentSavTotal.toLocaleString()} ₽</b></span>
        </div>
      </div>

      <div class="fin-card glass" style="border-color: rgba(0, 255, 157, 0.35);">
        <div style="display:flex; flex-wrap:wrap; justify-content:space-between; align-items:center; gap:12px;">
          <div>
            <div style="font-size:0.75rem; color:var(--text-dim); letter-spacing:0.8px; text-transform:uppercase;">
              СВОДНЫЙ ОСТАТОК ЗА ${monthLabel}
            </div>
            <div style="font-size:0.85rem; color:var(--text-main); margin-top:4px;">
              Поступления: <b>${incTotal.toLocaleString()} ₽</b> − Основные: <b>${priTotal.toLocaleString()} ₽</b> − Вторичные: <b>${secTotal.toLocaleString()} ₽</b> − Отложенные: <b>${savTotal.toLocaleString()} ₽</b>
            </div>
          </div>
          <div style="text-align:right;">
            <div style="font-size:0.72rem; color:var(--text-dim);">СВОБОДНЫЙ ОСТАТОК МЕСЯЦА</div>
            <div style="font-size:1.55rem; font-weight:800; color:${freeColor}; text-shadow:0 0 12px rgba(0,255,157,0.25);">
              ${freeBalance.toLocaleString()} ₽
            </div>
          </div>
        </div>

        <div style="margin-top:14px; padding-top:12px; border-top:1px solid rgba(255,255,255,0.08);">
          <button class="btn-neon" id="toggle-alltime-btn" style="width:100%;">
            ${showAllTime ? "▲ Скрыть итоги за всё время" : "📊 Показать доходы и расходы за всё время"}
          </button>
          ${
            showAllTime
              ? `
            <div style="margin-top:12px; display:grid; grid-template-columns: repeat(auto-fit, minmax(145px, 1fr)); gap:10px; background:rgba(0,0,0,0.28); padding:12px; border-radius:10px; border:1px solid rgba(0,240,255,0.25);">
              <div>
                <div style="font-size:0.7rem; color:var(--text-dim);">ВСЕГО ПОСТУПЛЕНИЙ</div>
                <div style="font-size:1rem; font-weight:700; color:var(--neon-green);">+${allTime.totalInc.toLocaleString()} ₽</div>
              </div>
              <div>
                <div style="font-size:0.7rem; color:var(--text-dim);">ВСЕГО РАСХОДОВ</div>
                <div style="font-size:1rem; font-weight:700; color:var(--neon-red);">-${allTime.totalExp.toLocaleString()} ₽</div>
              </div>
              <div>
                <div style="font-size:0.7rem; color:var(--text-dim);">ЧИСТЫЕ ОТЛОЖЕННЫЕ</div>
                <div style="font-size:1rem; font-weight:700; color:var(--neon-cyan);">${allTime.netSavings.toLocaleString()} ₽</div>
              </div>
              <div>
                <div style="font-size:0.7rem; color:var(--text-dim);">ОБЩИЙ ОСТАТОК</div>
                <div style="font-size:1rem; font-weight:700; color:${allTime.totalFree >= 0 ? "var(--neon-green)" : "var(--neon-red)"};">${allTime.totalFree.toLocaleString()} ₽</div>
              </div>
            </div>
          `
              : ""
          }
        </div>
      </div>
    </div>

    <div class="fin-card glass" style="grid-column: 1 / -1;">
      <h3>🎯 Целевые фонды переезда (Казахстан → США)</h3>
      <div class="fin-scroll-list" style="max-height: 240px;">
        ${fundsHtml}
      </div>
    </div>
  `;

  document.querySelectorAll("[data-select-month]").forEach((btn) => {
    btn.onclick = () => {
      state.finance.selectedMonth = btn.getAttribute("data-select-month");
      playBeep(480, 0.08);
      scheduleSave();
      renderFinance();
    };
  });

  document.querySelectorAll("[data-fin-cat]").forEach((inp) => {
    inp.onchange = (e) => {
      const cat = inp.getAttribute("data-fin-cat");
      const idx = Number(inp.getAttribute("data-fin-idx"));
      mData[cat][idx].val = Number(e.target.value) || 0;
      playBeep(500, 0.07);
      scheduleSave();
      renderFinance();
    };
  });

  document.querySelectorAll("[data-fin-del-cat]").forEach((btn) => {
    btn.onclick = () => {
      const cat = btn.getAttribute("data-fin-del-cat");
      const idx = Number(btn.getAttribute("data-fin-del-idx"));
      mData[cat].splice(idx, 1);
      playBeep(360, 0.09);
      scheduleSave();
      renderFinance();
    };
  });

  document.querySelectorAll("[data-fin-add]").forEach((btn) => {
    btn.onclick = () => {
      const cat = btn.getAttribute("data-fin-add");
      const titles = {
        income: "Название поступления (например: Подработка / Премия):",
        primary: "Название основного расхода (например: Кредит / Коммуналка):",
        secondary: "Название вторичного расхода (например: Продукты / Такси):",
        savings: "Куда или на что откладываешь (например: На билет в Актау):",
        spentSavings: "На что потратил или куда вложил накопленное:"
      };
      const name = prompt(titles[cat] || "Название:");
      if (!name || !name.trim()) return;
      const sumStr = prompt("Сумма в рублях:", "0");
      const sumVal = Number(sumStr) || 0;
      mData[cat].push({
        id: `${cat}_${Date.now()}`,
        label: name.trim(),
        val: sumVal
      });
      playBeep(620, 0.11);
      scheduleSave();
      renderFinance();
    };
  });

  const flipBtn = document.getElementById("flip-savings-btn");
  if (flipBtn) {
    flipBtn.onclick = () => {
      state.finance.savingsFlipped = !state.finance.savingsFlipped;
      playBeep(560, 0.1);
      scheduleSave();
      renderFinance();
    };
  }

  const allTimeBtn = document.getElementById("toggle-alltime-btn");
  if (allTimeBtn) {
    allTimeBtn.onclick = () => {
      state.finance.showAllTime = !state.finance.showAllTime;
      playBeep(540, 0.09);
      scheduleSave();
      renderFinance();
    };
  }

  document.querySelectorAll("[data-fund-id]").forEach((inp) => {
    inp.onchange = (e) => {
      const id = inp.getAttribute("data-fund-id");
      state.finance.funds[id] = Number(e.target.value) || 0;
      playBeep(500, 0.07);
      scheduleSave();
      renderFinance();
    };
  });
}

function renderRhythm() {
  const container = document.getElementById("rhythm-container");
  container.innerHTML = APP_DATA.rhythm
    .map(
      (r) => `
      <div class="fin-card glass">
        <div style="display:flex; justify-content:space-between; align-items:center; margin-bottom:8px;">
          <h3 style="margin:0">${r.day}</h3>
          <span class="tag" style="color:var(--neon-pink); border:1px solid rgba(255,77,148,0.4)">${r.badge}</span>
        </div>
        <p style="font-size:0.88rem; color:var(--text-dim); line-height:1.45;">${r.desc}</p>
      </div>
    `
    )
    .join("");
}

function initCanvas() {
  const canvas = document.getElementById("bg-canvas");
  const ctx = canvas.getContext("2d");
  let w, h;
  const petals = [];
  const buildings = [];

  function resize() {
    w = canvas.width = window.innerWidth;
    h = canvas.height = window.innerHeight;
    buildings.length = 0;
    const count = Math.ceil(w / 65);
    for (let i = 0; i < count; i++) {
      buildings.push({
        x: i * 65,
        w: 52 + (i % 3) * 8,
        h: 110 + ((i * 47) % 160),
        ruined: (i * 31) % 100
      });
    }
  }
  window.addEventListener("resize", resize);
  resize();

  for (let i = 0; i < 45; i++) {
    petals.push({
      x: Math.random() * window.innerWidth,
      y: Math.random() * window.innerHeight,
      r: 2 + Math.random() * 4,
      vx: -0.4 - Math.random() * 0.8,
      vy: 0.6 + Math.random() * 1.2,
      rot: Math.random() * Math.PI * 2
    });
  }

  function drawBranch(x, y, len, angle, depth, pct) {
    if (depth === 0) return;
    const x2 = x + Math.cos(angle) * len;
    const y2 = y + Math.sin(angle) * len;
    ctx.beginPath();
    ctx.moveTo(x, y);
    ctx.lineTo(x2, y2);
    ctx.strokeStyle = pct > 40 ? "#3d2238" : "#1f1926";
    ctx.lineWidth = depth * 1.6;
    ctx.stroke();

    if (depth <= 3 && pct > 15) {
      const bloomChance = (pct - 15) / 85;
      if (((x2 + y2) % 10) / 10 < bloomChance) {
        ctx.beginPath();
        ctx.arc(x2, y2, 3 + bloomChance * 3.5, 0, Math.PI * 2);
        ctx.fillStyle = pct > 70 ? "rgba(255, 77, 148, 0.78)" : "rgba(255, 140, 180, 0.45)";
        ctx.fill();
      }
    }

    drawBranch(x2, y2, len * 0.76, angle - 0.36, depth - 1, pct);
    drawBranch(x2, y2, len * 0.76, angle + 0.34, depth - 1, pct);
  }

  function loop() {
    const pct = window.currentEvolutionPct || 0;
    ctx.clearRect(0, 0, w, h);

    const grad = ctx.createLinearGradient(0, 0, 0, h);
    grad.addColorStop(0, "#06050c");
    grad.addColorStop(1, pct > 65 ? "#140b24" : "#0b0914");
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, w, h);

    buildings.forEach((b, idx) => {
      const isRepaired = pct >= b.ruined;
      const bh = isRepaired ? b.h : b.h * 0.62;
      const by = h - bh;
      ctx.fillStyle = isRepaired ? "rgba(18, 15, 36, 0.9)" : "rgba(12, 10, 20, 0.85)";
      ctx.fillRect(b.x, by, b.w, bh);

      if (!isRepaired) {
        ctx.beginPath();
        ctx.moveTo(b.x, by);
        ctx.lineTo(b.x + b.w * 0.4, by + 18);
        ctx.lineTo(b.x + b.w, by - 6);
        ctx.strokeStyle = "rgba(255, 42, 85, 0.35)";
        ctx.lineWidth = 1.5;
        ctx.stroke();
      } else {
        ctx.strokeStyle = pct > 70 ? "rgba(0, 240, 255, 0.35)" : "rgba(255, 184, 0, 0.25)";
        ctx.strokeRect(b.x, by, b.w, bh);
        for (let wy = by + 14; wy < h - 20; wy += 22) {
          if ((idx + wy) % 3 === 0) {
            ctx.fillStyle = pct > 70 ? "rgba(0, 255, 157, 0.35)" : "rgba(255, 184, 0, 0.28)";
            ctx.fillRect(b.x + 10, wy, 8, 10);
            ctx.fillRect(b.x + 28, wy, 8, 10);
          }
        }
      }
    });

    drawBranch(w * 0.86, h, Math.min(130, h * 0.18), -Math.PI / 2 - 0.12, 7, pct);

    const activePetals = Math.max(8, Math.round((pct / 100) * petals.length));
    for (let i = 0; i < activePetals; i++) {
      const p = petals[i];
      p.x += p.vx;
      p.y += p.vy;
      p.rot += 0.02;
      if (p.y > h) { p.y = -10; p.x = Math.random() * w; }
      if (p.x < 0) p.x = w;

      ctx.save();
      ctx.translate(p.x, p.y);
      ctx.rotate(p.rot);
      ctx.fillStyle = pct > 25 ? "rgba(255, 77, 148, 0.65)" : "rgba(160, 150, 175, 0.35)";
      ctx.beginPath();
      ctx.ellipse(0, 0, p.r * 1.4, p.r * 0.8, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }

    requestAnimationFrame(loop);
  }
  loop();
}

document.addEventListener("DOMContentLoaded", async () => {
  initSupabase();
  await loadState();
  renderModulesOnly();
  renderFinance();
  renderRhythm();
  updateHeroUI(calcMetrics());
  initCanvas();

  document.querySelectorAll(".tab-btn").forEach((btn) => {
    btn.onclick = () => {
      document.querySelectorAll(".tab-btn").forEach((b) => b.classList.remove("active"));
      document.querySelectorAll(".tab-content").forEach((c) => c.classList.remove("active"));
      btn.classList.add("active");
      document.getElementById(`tab-${btn.getAttribute("data-tab")}`).classList.add("active");
    };
  });

  const soundBtn = document.getElementById("sound-toggle");
  soundBtn.textContent = state.sound ? "🔊 Звук: ВКЛ" : "🔇 Звук: ВЫКЛ";
  soundBtn.onclick = () => {
    state.sound = !state.sound;
    soundBtn.textContent = state.sound ? "🔊 Звук: ВКЛ" : "🔇 Звук: ВЫКЛ";
    if (state.sound) playBeep(600, 0.12);
    scheduleSave();
  };

  document.getElementById("export-ai-btn").onclick = async () => {
    const metrics = calcMetrics();
    const exportObj = {
      overallPercent: Number(metrics.totalPct.toFixed(2)),
      completedTasks: `${metrics.completedTasks}/${metrics.totalTasks}`,
      modulePercents: metrics.modulePercents,
      activeFallbacks: state.activeFallbacks,
      progress: state.progress,
      finance: state.finance
    };
    await navigator.clipboard.writeText(JSON.stringify(exportObj));
    const toast = document.getElementById("toast");
    toast.classList.add("show");
    setTimeout(() => toast.classList.remove("show"), 2500);
  };
});
