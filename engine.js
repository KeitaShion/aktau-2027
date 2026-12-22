let state = {
  progress: {},
  activeFallbacks: {},
  finance: {
    income: {},
    expenses: {},
    funds: {},
    customIncome: [],
    customPrimary: [],
    customSecondary: [],
    hiddenBase: {},
    selectedMonth: "2026-12",
    byMonth: {}
  },
  sound: true,
  collapsed: {}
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
    osc.frequency.exponentialRampToValueAtTime(freq * 1.4, ctx.currentTime + duration);
    osc2.frequency.setValueAtTime(freq * 0.5, ctx.currentTime);
    gain.gain.setValueAtTime(0.14, ctx.currentTime);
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

function ensureMonthBucket(monthKey) {
  if (!state.finance.byMonth) state.finance.byMonth = {};
  if (!state.finance.byMonth[monthKey]) {
    state.finance.byMonth[monthKey] = {
      income: {},
      primary: {},
      secondary: {},
      customIncome: [],
      customPrimary: [],
      customSecondary: [],
      hiddenBase: {}
    };
  }
  const b = state.finance.byMonth[monthKey];
  if (!b.income) b.income = {};
  if (!b.primary) b.primary = {};
  if (!b.secondary) b.secondary = {};
  if (!Array.isArray(b.customIncome)) b.customIncome = [];
  if (!Array.isArray(b.customPrimary)) b.customPrimary = [];
  if (!Array.isArray(b.customSecondary)) b.customSecondary = [];
  if (!b.hiddenBase) b.hiddenBase = {};
  return b;
}

function migrateLegacyFinance() {
  if (!state.finance) state.finance = {};
  if (!state.finance.funds) state.finance.funds = {};
  if (!state.finance.selectedMonth) state.finance.selectedMonth = "2026-12";
  if (!state.finance.byMonth || Object.keys(state.finance.byMonth).length === 0) {
    const def = ensureMonthBucket("2026-12");
    if (state.finance.income) def.income = Object.assign({}, state.finance.income);
    if (state.finance.expenses) {
      ["exp_1", "exp_4"].forEach((id) => {
        if (state.finance.expenses[id] !== undefined) def.primary[id] = state.finance.expenses[id];
      });
      ["exp_2", "exp_3", "exp_5", "exp_6"].forEach((id) => {
        if (state.finance.expenses[id] !== undefined) def.secondary[id] = state.finance.expenses[id];
      });
    }
    if (Array.isArray(state.finance.customIncome)) def.customIncome = [...state.finance.customIncome];
    if (Array.isArray(state.finance.customPrimary)) def.customPrimary = [...state.finance.customPrimary];
    if (Array.isArray(state.finance.customSecondary)) def.customSecondary = [...state.finance.customSecondary];
    if (state.finance.hiddenBase) def.hiddenBase = Object.assign({}, state.finance.hiddenBase);
  }
}

async function loadState() {
  const localRaw = localStorage.getItem("aktau_tracker_v1");
  if (localRaw) {
    try {
      state = Object.assign(state, JSON.parse(localRaw));
    } catch (e) {}
  }
  migrateLegacyFinance();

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
        await pushToCloud();
      } else {
        badge.textContent = "● LOCAL MODE";
        badge.classList.add("offline");
      }
    } catch (e) {
      badge.textContent = "● LOCAL MODE";
      badge.classList.add("offline");
    }
  } else {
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
    playBeep(660, 0.16);
  } else if (val > prev) {
    playBeep(440, 0.06);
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
      playBeep(520, 0.1);
      scheduleSave();
      renderModulesOnly();
      updateHeroUI(calcMetrics());
    };
  });
}

const MONTH_OPTIONS = [
  { key: "2026-12", label: "Декабрь 2026" },
  { key: "2027-01", label: "Январь 2027" },
  { key: "2027-02", label: "Февраль 2027" },
  { key: "2027-03", label: "Март 2027" },
  { key: "2027-04", label: "Апрель 2027" },
  { key: "2027-05", label: "Май 2027" },
  { key: "2027-06", label: "Июнь 2027" },
  { key: "2027-07", label: "Июль 2027 (Вылет)" }
];

const BASE_PRIMARY_IDS = ["exp_1", "exp_4"];
const BASE_SECONDARY_IDS = ["exp_2", "exp_3", "exp_5", "exp_6"];

function calcMonthTotals(bucket) {
  let inc = 0;
  APP_DATA.finance.income.forEach((item) => {
    if (!bucket.hiddenBase[item.id]) {
      inc += Number(bucket.income[item.id] || 0);
    }
  });
  bucket.customIncome.forEach((c) => (inc += Number(c.val || 0)));

  let prim = 0;
  APP_DATA.finance.expenses.filter((e) => BASE_PRIMARY_IDS.includes(e.id)).forEach((item) => {
    if (!bucket.hiddenBase[item.id]) {
      prim += Number(bucket.primary[item.id] || 0);
    }
  });
  bucket.customPrimary.forEach((c) => (prim += Number(c.val || 0)));

  let sec = 0;
  APP_DATA.finance.expenses.filter((e) => BASE_SECONDARY_IDS.includes(e.id)).forEach((item) => {
    if (!bucket.hiddenBase[item.id]) {
      sec += Number(bucket.secondary[item.id] || 0);
    }
  });
  bucket.customSecondary.forEach((c) => (sec += Number(c.val || 0)));

  return { inc, prim, sec };
}

function calcAllTimeTotals() {
  let totalInc = 0;
  let totalPrim = 0;
  let totalSec = 0;
  Object.keys(state.finance.byMonth || {}).forEach((mKey) => {
    const t = calcMonthTotals(ensureMonthBucket(mKey));
    totalInc += t.inc;
    totalPrim += t.prim;
    totalSec += t.sec;
  });
  return { totalInc, totalPrim, totalSec, totalExp: totalPrim + totalSec };
}

let showAllTimeStats = false;

function renderFinance() {
  const container = document.getElementById("finance-container");
  const curMonth = state.finance.selectedMonth || "2026-12";
  const bucket = ensureMonthBucket(curMonth);

  // Month switcher bar
  const monthTabsHtml = MONTH_OPTIONS.map(
    (m) => `
    <button class="btn-ghost" data-month-select="${m.key}" style="padding:6px 11px; font-size:0.78rem; ${
      m.key === curMonth
        ? "background:rgba(0,240,255,0.22); border-color:var(--neon-cyan); color:#fff; box-shadow:0 0 10px rgba(0,240,255,0.28);"
        : ""
    }">${m.label}</button>
  `
  ).join("");

  // Column 1: Income
  let incHtml = "";
  APP_DATA.finance.income.forEach((item) => {
    if (bucket.hiddenBase[item.id]) return;
    const val = Number(bucket.income[item.id] || 0);
    incHtml += `
      <div class="fin-row">
        <span style="flex:1">${item.label}</span>
        <input type="number" class="fin-input" style="width:92px" data-fin-col="income" data-fin-id="${item.id}" value="${val}" />
        <button class="btn-ghost" data-hide-base="${item.id}" title="Удалить строку" style="padding:4px 7px; color:var(--neon-red); font-size:0.75rem;">✕</button>
      </div>
    `;
  });
  bucket.customIncome.forEach((c, idx) => {
    incHtml += `
      <div class="fin-row">
        <span style="flex:1">${c.label}</span>
        <input type="number" class="fin-input" style="width:92px" data-custom-col="customIncome" data-custom-idx="${idx}" value="${c.val}" />
        <button class="btn-ghost" data-del-col="customIncome" data-del-idx="${idx}" title="Удалить" style="padding:4px 7px; color:var(--neon-red); font-size:0.75rem;">✕</button>
      </div>
    `;
  });

  // Column 2: Primary Expenses
  let primHtml = "";
  APP_DATA.finance.expenses.filter((e) => BASE_PRIMARY_IDS.includes(e.id)).forEach((item) => {
    if (bucket.hiddenBase[item.id]) return;
    const val = Number(bucket.primary[item.id] || 0);
    primHtml += `
      <div class="fin-row">
        <span style="flex:1">${item.label} <small style="color:var(--text-dim)">(ориентир ${item.limit.toLocaleString()} ₽)</small></span>
        <input type="number" class="fin-input" style="width:92px" data-fin-col="primary" data-fin-id="${item.id}" value="${val}" />
        <button class="btn-ghost" data-hide-base="${item.id}" title="Удалить строку" style="padding:4px 7px; color:var(--neon-red); font-size:0.75rem;">✕</button>
      </div>
    `;
  });
  bucket.customPrimary.forEach((c, idx) => {
    primHtml += `
      <div class="fin-row">
        <span style="flex:1">${c.label}</span>
        <input type="number" class="fin-input" style="width:92px" data-custom-col="customPrimary" data-custom-idx="${idx}" value="${c.val}" />
        <button class="btn-ghost" data-del-col="customPrimary" data-del-idx="${idx}" title="Удалить" style="padding:4px 7px; color:var(--neon-red); font-size:0.75rem;">✕</button>
      </div>
    `;
  });

  // Column 3: Secondary Expenses
  let secHtml = "";
  APP_DATA.finance.expenses.filter((e) => BASE_SECONDARY_IDS.includes(e.id)).forEach((item) => {
    if (bucket.hiddenBase[item.id]) return;
    const val = Number(bucket.secondary[item.id] || 0);
    secHtml += `
      <div class="fin-row">
        <span style="flex:1">${item.label} <small style="color:var(--text-dim)">(ориентир ${item.limit.toLocaleString()} ₽)</small></span>
        <input type="number" class="fin-input" style="width:92px" data-fin-col="secondary" data-fin-id="${item.id}" value="${val}" />
        <button class="btn-ghost" data-hide-base="${item.id}" title="Удалить строку" style="padding:4px 7px; color:var(--neon-red); font-size:0.75rem;">✕</button>
      </div>
    `;
  });
  bucket.customSecondary.forEach((c, idx) => {
    secHtml += `
      <div class="fin-row">
        <span style="flex:1">${c.label}</span>
        <input type="number" class="fin-input" style="width:92px" data-custom-col="customSecondary" data-custom-idx="${idx}" value="${c.val}" />
        <button class="btn-ghost" data-del-col="customSecondary" data-del-idx="${idx}" title="Удалить" style="padding:4px 7px; color:var(--neon-red); font-size:0.75rem;">✕</button>
      </div>
    `;
  });

  const mTotals = calcMonthTotals(bucket);
  const allTotals = calcAllTimeTotals();

  let fundsTotal = 0;
  let fundsHtml = "";
  APP_DATA.finance.funds.forEach((item) => {
    const saved = state.finance.funds[item.id] !== undefined ? Number(state.finance.funds[item.id]) : 0;
    fundsTotal += saved;
    const pct = Math.min(100, (saved / item.target) * 100);
    const color = getColorByPercent(pct);
    fundsHtml += `
      <div style="margin-bottom:12px;">
        <div class="fin-row" style="border:none; padding-bottom:2px;">
          <span>${item.label}</span>
          <input type="number" class="fin-input" data-fin-fund="${item.id}" value="${saved}" />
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

  const freeMonthBalance = mTotals.inc - mTotals.prim - mTotals.sec;
  const freeAllTimeAfterFunds = allTotals.totalInc - allTotals.totalExp - fundsTotal;
  const balColor = freeMonthBalance >= 0 ? "var(--neon-green)" : "var(--neon-red)";
  const curMonthLabel = (MONTH_OPTIONS.find((m) => m.key === curMonth) || { label: curMonth }).label;

  container.innerHTML = `
    <div class="fin-card glass" style="grid-column: 1 / -1; padding: 12px 16px;">
      <div style="display:flex; flex-wrap:wrap; justify-content:space-between; align-items:center; gap:10px;">
        <span style="font-size:0.82rem; font-weight:700; color:var(--neon-cyan); letter-spacing:0.6px;">📅 ВЫБОР МЕСЯЦА УЧЕТА:</span>
        <div style="display:flex; flex-wrap:wrap; gap:6px;">${monthTabsHtml}</div>
      </div>
    </div>

    <div style="grid-column: 1 / -1; display:grid; grid-template-columns: repeat(auto-fit, minmax(290px, 1fr)); gap:16px;">
      <div class="fin-card glass">
        <div style="display:flex; justify-content:space-between; align-items:center; margin-bottom:12px;">
          <h3 style="margin:0">💰 Поступления: ${mTotals.inc.toLocaleString()} ₽</h3>
          <button class="btn-ghost" data-add-col="customIncome" style="padding:4px 9px; font-size:0.75rem;">+ Пополнение</button>
        </div>
        ${incHtml || '<div style="font-size:0.8rem; color:var(--text-dim)">Нет записей за этот месяц</div>'}
      </div>

      <div class="fin-card glass">
        <div style="display:flex; justify-content:space-between; align-items:center; margin-bottom:12px;">
          <h3 style="margin:0; color:var(--neon-pink)">🏛️ Расходы основные: ${mTotals.prim.toLocaleString()} ₽</h3>
          <button class="btn-ghost" data-add-col="customPrimary" style="padding:4px 9px; font-size:0.75rem;">+ Основная</button>
        </div>
        ${primHtml || '<div style="font-size:0.8rem; color:var(--text-dim)">Нет записей за этот месяц</div>'}
      </div>

      <div class="fin-card glass">
        <div style="display:flex; justify-content:space-between; align-items:center; margin-bottom:12px;">
          <h3 style="margin:0; color:var(--neon-gold)">🧾 Расходы вторичные: ${mTotals.sec.toLocaleString()} ₽</h3>
          <button class="btn-ghost" data-add-col="customSecondary" style="padding:4px 9px; font-size:0.75rem;">+ Вторичная</button>
        </div>
        ${secHtml || '<div style="font-size:0.8rem; color:var(--text-dim)">Нет записей за этот месяц</div>'}
      </div>
    </div>

    <div class="fin-card glass" style="grid-column: 1 / -1; border-color:${balColor};">
      <div style="display:flex; flex-wrap:wrap; justify-content:space-between; align-items:center; gap:12px;">
        <div>
          <div style="font-size:0.78rem; color:var(--text-dim); letter-spacing:1px;">СВОДНЫЙ ОСТАТОК ЗА ${curMonthLabel.toUpperCase()}</div>
          <div style="font-size:0.86rem; color:var(--text-main); margin-top:4px;">
            Поступления: <b>${mTotals.inc.toLocaleString()} ₽</b> − Основные: <b>${mTotals.prim.toLocaleString()} ₽</b> − Вторичные: <b>${mTotals.sec.toLocaleString()} ₽</b>
          </div>
        </div>
        <div style="text-align:right;">
          <div style="font-size:0.75rem; color:var(--text-dim);">СВОБОДНЫЙ ОСТАТОК МЕСЯЦА</div>
          <div style="font-size:1.65rem; font-weight:800; color:${balColor};">${freeMonthBalance.toLocaleString()} ₽</div>
        </div>
      </div>

      <div style="margin-top:12px; padding-top:10px; border-top:1px solid rgba(255,255,255,0.08); display:flex; flex-wrap:wrap; justify-content:space-between; align-items:center; gap:10px;">
        <button class="btn-neon" id="toggle-alltime-btn" style="padding:7px 14px; font-size:0.8rem;">
          ${showAllTimeStats ? "▲ Скрыть итоги за всё время" : "📊 Показать доходы и расходы за всё время"}
        </button>
        ${
          Object.keys(bucket.hiddenBase).length > 0
            ? `<button class="btn-ghost" id="restore-base-btn" style="padding:6px 10px; font-size:0.75rem;">↺ Вернуть скрытые базовые строки</button>`
            : ""
        }
      </div>

      ${
        showAllTimeStats
          ? `
        <div style="margin-top:12px; padding:12px; background:rgba(0,0,0,0.32); border:1px solid rgba(0,240,255,0.28); border-radius:10px; display:grid; grid-template-columns: repeat(auto-fit, minmax(180px, 1fr)); gap:10px;">
          <div>
            <div style="font-size:0.72rem; color:var(--text-dim);">ВСЕГО ПОСТУПЛЕНИЙ (ВСЕ МЕСЯЦЫ)</div>
            <div style="font-size:1.15rem; font-weight:800; color:var(--neon-cyan); margin-top:2px;">+${allTotals.totalInc.toLocaleString()} ₽</div>
          </div>
          <div>
            <div style="font-size:0.72rem; color:var(--text-dim);">ВСЕГО РАСХОДОВ (ОСН. + ВТОР.)</div>
            <div style="font-size:1.15rem; font-weight:800; color:var(--neon-pink); margin-top:2px;">−${allTotals.totalExp.toLocaleString()} ₽</div>
          </div>
          <div>
            <div style="font-size:0.72rem; color:var(--text-dim);">ОТЛОЖЕНО В ЦЕЛЕВЫЕ ФОНДЫ</div>
            <div style="font-size:1.15rem; font-weight:800; color:var(--neon-gold); margin-top:2px;">${fundsTotal.toLocaleString()} ₽</div>
          </div>
          <div>
            <div style="font-size:0.72rem; color:var(--text-dim);">ОБЩИЙ ОСТАТОК ЗА ВСЁ ВРЕМЯ</div>
            <div style="font-size:1.15rem; font-weight:800; color:${
              freeAllTimeAfterFunds >= 0 ? "var(--neon-green)" : "var(--neon-red)"
            }; margin-top:2px;">${freeAllTimeAfterFunds.toLocaleString()} ₽</div>
          </div>
        </div>
      `
          : ""
      }
    </div>

    <div class="fin-card glass" style="grid-column: 1 / -1;">
      <h3>🎯 Целевые фонды переезда (Казахстан → США)</h3>
      ${fundsHtml}
    </div>
  `;

  document.querySelectorAll("[data-month-select]").forEach((btn) => {
    btn.onclick = () => {
      state.finance.selectedMonth = btn.getAttribute("data-month-select");
      playBeep(520, 0.06);
      scheduleSave();
      renderFinance();
    };
  });

  document.querySelectorAll("[data-fin-col]").forEach((inp) => {
    inp.onchange = (e) => {
      const col = inp.getAttribute("data-fin-col");
      const id = inp.getAttribute("data-fin-id");
      bucket[col][id] = Number(e.target.value) || 0;
      playBeep(500, 0.07);
      scheduleSave();
      renderFinance();
    };
  });

  document.querySelectorAll("[data-custom-col]").forEach((inp) => {
    inp.onchange = (e) => {
      const col = inp.getAttribute("data-custom-col");
      const idx = Number(inp.getAttribute("data-custom-idx"));
      bucket[col][idx].val = Number(e.target.value) || 0;
      playBeep(500, 0.07);
      scheduleSave();
      renderFinance();
    };
  });

  document.querySelectorAll("[data-fin-fund]").forEach((inp) => {
    inp.onchange = (e) => {
      const id = inp.getAttribute("data-fin-fund");
      state.finance.funds[id] = Number(e.target.value) || 0;
      playBeep(500, 0.07);
      scheduleSave();
      renderFinance();
    };
  });

  document.querySelectorAll("[data-add-col]").forEach((btn) => {
    btn.onclick = () => {
      const col = btn.getAttribute("data-add-col");
      const titleMap = {
        customIncome: "Название поступления (например: Шабашка / Возврат долга):",
        customPrimary: "Название основного расхода (например: Кредит / Налог):",
        customSecondary: "Название вторичного расхода (например: Кино / Одежда):"
      };
      const name = prompt(titleMap[col]);
      if (!name || !name.trim()) return;
      const amount = Number(prompt("Сумма в рублях (₽):", "0")) || 0;
      bucket[col].push({ label: name.trim(), val: amount });
      playBeep(620, 0.1);
      scheduleSave();
      renderFinance();
    };
  });

  document.querySelectorAll("[data-del-col]").forEach((btn) => {
    btn.onclick = () => {
      const col = btn.getAttribute("data-del-col");
      const idx = Number(btn.getAttribute("data-del-idx"));
      bucket[col].splice(idx, 1);
      playBeep(360, 0.08);
      scheduleSave();
      renderFinance();
    };
  });

  document.querySelectorAll("[data-hide-base]").forEach((btn) => {
    btn.onclick = () => {
      const id = btn.getAttribute("data-hide-base");
      bucket.hiddenBase[id] = true;
      bucket.income[id] = 0;
      bucket.primary[id] = 0;
      bucket.secondary[id] = 0;
      playBeep(360, 0.08);
      scheduleSave();
      renderFinance();
    };
  });

  const toggleAllBtn = document.getElementById("toggle-alltime-btn");
  if (toggleAllBtn) {
    toggleAllBtn.onclick = () => {
      showAllTimeStats = !showAllTimeStats;
      playBeep(560, 0.08);
      renderFinance();
    };
  }

  const restoreBtn = document.getElementById("restore-base-btn");
  if (restoreBtn) {
    restoreBtn.onclick = () => {
      bucket.hiddenBase = {};
      playBeep(580, 0.08);
      scheduleSave();
      renderFinance();
    };
  }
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
    if (state.sound) playBeep(600, 0.1);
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
