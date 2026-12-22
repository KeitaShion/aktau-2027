let state = {
  progress: {},
  activeFallbacks: {},
  finance: {
    selectedMonth: "2026-12",
    months: {},
    rkFunds: null,
    usFunds: [],
    showAllTime: false,
    stashFlipped: false
  },
  sound: true,
  collapsed: {}
};

let supabaseClient = null;
let saveTimer = null;

const MONTH_LIST = [
  { id: "2026-12", label: "Декабрь 2026" },
  { id: "2027-01", label: "Январь 2027" },
  { id: "2027-02", label: "Февраль 2027" },
  { id: "2027-03", label: "Март 2027" },
  { id: "2027-04", label: "Апрель 2027" },
  { id: "2027-05", label: "Май 2027" },
  { id: "2027-06", label: "Июнь 2027" },
  { id: "2027-07", label: "Июль 2027 (Вылет)" }
];

const DEFAULT_RK_FUNDS = [
  { id: "rk_1", label: "Госпошлина за второй загранпаспорт РФ (10 лет)", target: 6000, saved: 0 },
  { id: "rk_2", label: "Медсправка 075/у, прививочный сертификат, анализы и фото 3×4", target: 4500, saved: 0 },
  { id: "rk_3", label: "Нотариальные копии паспорта/диплома и перевод печатей для вуза РК", target: 4000, saved: 0 },
  { id: "rk_4", label: "Нотариус по сделке с долей квартиры и выписки ЕГРН", target: 25000, saved: 0 },
  { id: "rk_5", label: "Билет Тюмень → Актау + багаж и трансфер", target: 24000, saved: 0 },
  { id: "rk_6", label: "Аренда жилья в Актау на 1-й месяц + страховой депозит", target: 55000, saved: 0 },
  { id: "rk_7", label: "Госпошлина за нострификацию диплома СПО через ЦОН РК", target: 7000, saved: 0 },
  { id: "rk_8", label: "Оплата 1-го года обучения в Yessenov University (СЭУ)", target: 185000, saved: 0 },
  { id: "rk_9", label: "РВП, дактилоскопия, страховка ДМС и сим-карта/Kaspi", target: 12000, saved: 0 },
  { id: "rk_10", label: "Подтверждение морского диплома, УЛМ, ПДНВ и медкомиссия в РК", target: 45000, saved: 0 },
  { id: "rk_11", label: "Подушка безопасности в Актау на 2–3 месяца жизни", target: 130000, saved: 0 }
];

function getDefaultMonthData(monthId) {
  if (monthId === "2026-12") {
    return {
      income: [
        { id: "inc_1", label: "Аванс Пятёрочка (28.12)", val: 0 },
        { id: "inc_2", label: "Расчет Пятёрочка + больничный (13.01)", val: 0 },
        { id: "inc_3", label: "Зарплата на новом месте", val: 0 },
        { id: "inc_4", label: "Продажа доли квартиры (3/4 или 1/2)", val: 0 }
      ],
      primary: [
        { id: "pri_1", label: "Ипотека родителей (обязательно)", limit: 25000, spent: 0 },
        { id: "pri_2", label: "Квартирный долг (твой 4 400 ₽ + ЖКУ)", limit: 15000, spent: 0 }
      ],
      secondary: [
        { id: "sec_1", label: "Интернет и подписки", limit: 3300, spent: 0 },
        { id: "sec_2", label: "Теплые вещи и обувь (разово)", limit: 12500, spent: 0 },
        { id: "sec_3", label: "Еда, проезд, быт", limit: 12000, spent: 0 },
        { id: "sec_4", label: "Мелкие траты (чай, сладкое, такси)", limit: 4000, spent: 0 }
      ],
      stash: [],
      stashSpent: []
    };
  }
  return {
    income: [{ id: "inc_m_1", label: "Зарплата / Поступление", val: 0 }],
    primary: [
      { id: "pri_m_1", label: "Ипотека родителей", limit: 25000, spent: 0 },
      { id: "pri_m_2", label: "Квартирный долг / ЖКУ", limit: 5000, spent: 0 }
    ],
    secondary: [
      { id: "sec_m_1", label: "Интернет и подписки", limit: 3300, spent: 0 },
      { id: "sec_m_2", label: "Еда, проезд, быт", limit: 12000, spent: 0 }
    ],
    stash: [],
    stashSpent: []
  };
}

function ensureFinanceStructure() {
  if (!state.finance) state.finance = {};
  if (!state.finance.selectedMonth) state.finance.selectedMonth = "2026-12";
  if (!state.finance.months) state.finance.months = {};

  if (state.finance.income && !Array.isArray(state.finance.income) && Object.keys(state.finance.income).length > 0) {
    const m = getDefaultMonthData("2026-12");
    m.income.forEach((it) => {
      if (state.finance.income[it.id] !== undefined) it.val = Number(state.finance.income[it.id]) || 0;
    });
    state.finance.months["2026-12"] = m;
    delete state.finance.income;
    delete state.finance.expenses;
  }

  MONTH_LIST.forEach((mObj) => {
    if (!state.finance.months[mObj.id]) {
      state.finance.months[mObj.id] = getDefaultMonthData(mObj.id);
    }
    const md = state.finance.months[mObj.id];
    if (!Array.isArray(md.income)) md.income = [];
    if (!Array.isArray(md.primary)) md.primary = [];
    if (!Array.isArray(md.secondary)) md.secondary = [];
    if (!Array.isArray(md.stash)) md.stash = [];
    if (!Array.isArray(md.stashSpent)) md.stashSpent = [];
  });

  if (!Array.isArray(state.finance.rkFunds) || state.finance.rkFunds.length === 0) {
    state.finance.rkFunds = JSON.parse(JSON.stringify(DEFAULT_RK_FUNDS));
  }
  if (!Array.isArray(state.finance.usFunds)) {
    state.finance.usFunds = [];
  }
}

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
        ensureFinanceStructure();
        localStorage.setItem("aktau_tracker_v1", JSON.stringify(state));
        badge.textContent = "● CLOUD SYNC OK";
        badge.classList.remove("offline");
      } else if (!error) {
        ensureFinanceStructure();
        await pushToCloud();
      } else {
        ensureFinanceStructure();
        badge.textContent = "● LOCAL MODE";
        badge.classList.add("offline");
      }
    } catch (e) {
      ensureFinanceStructure();
      badge.textContent = "● LOCAL MODE";
      badge.classList.add("offline");
    }
  } else {
    ensureFinanceStructure();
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

function renderFinance() {
  ensureFinanceStructure();
  const container = document.getElementById("finance-container");
  const curMonthId = state.finance.selectedMonth;
  const curMonthObj = MONTH_LIST.find((m) => m.id === curMonthId) || MONTH_LIST[0];
  const mData = state.finance.months[curMonthId];

  const scrollStyle = "max-height: 155px; overflow-y: auto; padding-right: 4px; scrollbar-width: thin; scrollbar-color: #ff4d94 rgba(255,255,255,0.06);";

  const monthTabsHtml = MONTH_LIST.map((m) => {
    const active = m.id === curMonthId;
    return `<button class="btn-ghost" data-select-month="${m.id}" style="padding:6px 11px; font-size:0.78rem; ${active ? "background:rgba(0,240,255,0.22); border-color:var(--neon-cyan); color:#fff;" : ""}">${m.label}</button>`;
  }).join("");

  let incTotal = 0;
  const incHtml = mData.income.length
    ? mData.income.map((item, idx) => {
        const val = Number(item.val) || 0;
        incTotal += val;
        return `
          <div class="fin-row">
            <span style="flex:1">${item.label}</span>
            <input type="number" class="fin-input" data-col="income" data-idx="${idx}" value="${val}" />
            <button class="btn-ghost" data-del-col="income" data-idx="${idx}" style="padding:4px 8px; color:#ff4d79; font-size:0.75rem;" title="Удалить">✕</button>
          </div>
        `;
      }).join("")
    : `<div style="font-size:0.8rem; color:var(--text-dim); padding:8px 0;">Пока пусто. Нажми «+ Пополнение».</div>`;

  let priTotal = 0;
  const priHtml = mData.primary.length
    ? mData.primary.map((item, idx) => {
        const val = Number(item.spent) || 0;
        priTotal += val;
        const limTxt = item.limit ? ` <small style="color:var(--text-dim)">(ориентир ${Number(item.limit).toLocaleString()} ₽)</small>` : "";
        return `
          <div class="fin-row">
            <span style="flex:1">${item.label}${limTxt}</span>
            <input type="number" class="fin-input" data-col="primary" data-idx="${idx}" value="${val}" />
            <button class="btn-ghost" data-del-col="primary" data-idx="${idx}" style="padding:4px 8px; color:#ff4d79; font-size:0.75rem;" title="Удалить">✕</button>
          </div>
        `;
      }).join("")
    : `<div style="font-size:0.8rem; color:var(--text-dim); padding:8px 0;">Пока пусто. Нажми «+ Основная».</div>`;

  let secTotal = 0;
  const secHtml = mData.secondary.length
    ? mData.secondary.map((item, idx) => {
        const val = Number(item.spent) || 0;
        secTotal += val;
        const limTxt = item.limit ? ` <small style="color:var(--text-dim)">(ориентир ${Number(item.limit).toLocaleString()} ₽)</small>` : "";
        return `
          <div class="fin-row">
            <span style="flex:1">${item.label}${limTxt}</span>
            <input type="number" class="fin-input" data-col="secondary" data-idx="${idx}" value="${val}" />
            <button class="btn-ghost" data-del-col="secondary" data-idx="${idx}" style="padding:4px 8px; color:#ff4d79; font-size:0.75rem;" title="Удалить">✕</button>
          </div>
        `;
      }).join("")
    : `<div style="font-size:0.8rem; color:var(--text-dim); padding:8px 0;">Пока пусто. Нажми «+ Вторичная».</div>`;

  let stashTotal = 0;
  mData.stash.forEach((it) => (stashTotal += Number(it.val) || 0));
  let stashSpentTotal = 0;
  mData.stashSpent.forEach((it) => (stashSpentTotal += Number(it.val) || 0));

  const isFlipped = !!state.finance.stashFlipped;
  const activeStashList = isFlipped ? mData.stashSpent : mData.stash;
  const activeStashCol = isFlipped ? "stashSpent" : "stash";
  const stashRowsHtml = activeStashList.length
    ? activeStashList.map((item, idx) => `
        <div class="fin-row">
          <span style="flex:1">${item.label}</span>
          <input type="number" class="fin-input" data-col="${activeStashCol}" data-idx="${idx}" value="${Number(item.val) || 0}" />
          <button class="btn-ghost" data-del-col="${activeStashCol}" data-idx="${idx}" style="padding:4px 8px; color:#ff4d79; font-size:0.75rem;" title="Удалить">✕</button>
        </div>
      `).join("")
    : `<div style="font-size:0.8rem; color:var(--text-dim); padding:8px 0;">Пока пусто. Нажми кнопку сверху, чтобы добавить запись.</div>`;

  let rkTotalSpent = 0;
  const rkFundsHtml = state.finance.rkFunds.map((item, idx) => {
    const saved = Number(item.saved) || 0;
    const target = Math.max(1, Number(item.target) || 1);
    rkTotalSpent += saved;
    const pct = Math.min(100, (saved / target) * 100);
    const color = getColorByPercent(pct);
    const isPaid = saved >= target;
    return `
      <div style="margin-bottom:12px; padding-bottom:10px; border-bottom:1px solid rgba(255,255,255,0.06);">
        <div style="display:flex; justify-content:space-between; align-items:center; gap:6px; margin-bottom:6px;">
          <span style="font-size:0.84rem; flex:1; ${isPaid ? "text-decoration:line-through; color:var(--text-dim);" : ""}">${item.label}</span>
          <button class="btn-done" data-rk-pay="${idx}" style="padding:3px 7px; font-size:0.72rem; ${isPaid ? "background:var(--neon-green); color:#05120a;" : ""}">${isPaid ? "✓ Оплачено" : "Оплатить"}</button>
          <button class="btn-ghost" data-rk-del="${idx}" style="padding:3px 7px; color:#ff4d79; font-size:0.72rem;" title="Удалить">✕</button>
        </div>
        <div style="display:flex; flex-wrap:wrap; align-items:center; justify-content:space-between; gap:6px; font-size:0.76rem;">
          <label style="color:var(--text-dim);">Цена: <input type="number" class="fin-input" data-rk-field="target" data-idx="${idx}" value="${item.target}" style="width:82px; padding:3px 6px; font-size:0.78rem;" /> ₽</label>
          <label style="color:${color};">Внесено: <input type="number" class="fin-input" data-rk-field="saved" data-idx="${idx}" value="${saved}" style="width:82px; padding:3px 6px; font-size:0.78rem;" /> ₽ (${pct.toFixed(0)}%)</label>
        </div>
        <div class="progress-bar-bg" style="height:6px; margin-top:5px;">
          <div class="progress-bar-fill" style="width:${pct}%; background:${color};"></div>
        </div>
      </div>
    `;
  }).join("");

  let usTotalSpent = 0;
  const usFundsHtml = state.finance.usFunds.length
    ? state.finance.usFunds.map((item, idx) => {
        const saved = Number(item.saved) || 0;
        const target = Math.max(1, Number(item.target) || 1);
        usTotalSpent += saved;
        const pct = Math.min(100, (saved / target) * 100);
        const color = getColorByPercent(pct);
        return `
          <div style="margin-bottom:10px; padding-bottom:8px; border-bottom:1px solid rgba(255,255,255,0.06);">
            <div style="display:flex; justify-content:space-between; align-items:center; gap:6px;">
              <span style="font-size:0.84rem; flex:1;">${item.label}</span>
              <input type="number" class="fin-input" data-us-field="saved" data-idx="${idx}" value="${saved}" style="width:82px; padding:3px 6px; font-size:0.78rem;" />
              <button class="btn-ghost" data-us-del="${idx}" style="padding:3px 7px; color:#ff4d79; font-size:0.72rem;">✕</button>
            </div>
            <div class="progress-bar-bg" style="height:6px; margin-top:5px;">
              <div class="progress-bar-fill" style="width:${pct}%; background:${color};"></div>
            </div>
          </div>
        `;
      }).join("")
    : `<div style="font-size:0.84rem; color:var(--text-dim); line-height:1.45; padding:12px 0;">Раздел в резерве. Заполним детальными расходами на морские документы США и перелет после переезда и закрепления в Актау.</div>`;

  let allInc = 0, allPri = 0, allSec = 0, allStash = 0, allStashSpent = 0;
  Object.values(state.finance.months).forEach((md) => {
    (md.income || []).forEach((x) => (allInc += Number(x.val) || 0));
    (md.primary || []).forEach((x) => (allPri += Number(x.spent) || 0));
    (md.secondary || []).forEach((x) => (allSec += Number(x.spent) || 0));
    (md.stash || []).forEach((x) => (allStash += Number(x.val) || 0));
    (md.stashSpent || []).forEach((x) => (allStashSpent += Number(x.val) || 0));
  });

  const allDocsSpent = rkTotalSpent + usTotalSpent;
  const monthFreeBalance = incTotal - priTotal - secTotal - stashTotal - allDocsSpent;
  const allFreeBalance = allInc - allPri - allSec - allStash - allDocsSpent;

  container.innerHTML = `
    <div class="fin-card glass" style="grid-column: 1 / -1; padding:12px 16px;">
      <div style="display:flex; flex-wrap:wrap; align-items:center; justify-content:space-between; gap:10px;">
        <span style="font-size:0.82rem; font-weight:700; color:var(--neon-cyan);">📅 ВЫБОР МЕСЯЦА УЧЕТА:</span>
        <div style="display:flex; flex-wrap:wrap; gap:6px;">${monthTabsHtml}</div>
      </div>
    </div>

    <div style="grid-column: 1 / -1; display:grid; grid-template-columns: repeat(auto-fit, minmax(280px, 1fr)); gap:16px;">
      <div class="fin-card glass">
        <div style="display:flex; justify-content:space-between; align-items:center; margin-bottom:10px;">
          <h3 style="margin:0">💰 Поступления: ${incTotal.toLocaleString()} ₽</h3>
          <button class="btn-ghost" data-add-col="income" style="padding:4px 10px; font-size:0.75rem;">+ Пополнение</button>
        </div>
        <div style="${scrollStyle}">${incHtml}</div>
      </div>

      <div class="fin-card glass">
        <div style="display:flex; justify-content:space-between; align-items:center; margin-bottom:10px;">
          <h3 style="margin:0">🏛️ Расходы основные: ${priTotal.toLocaleString()} ₽</h3>
          <button class="btn-ghost" data-add-col="primary" style="padding:4px 10px; font-size:0.75rem;">+ Основная</button>
        </div>
        <div style="${scrollStyle}">${priHtml}</div>
      </div>

      <div class="fin-card glass">
        <div style="display:flex; justify-content:space-between; align-items:center; margin-bottom:10px;">
          <h3 style="margin:0">🧾 Расходы вторичные: ${secTotal.toLocaleString()} ₽</h3>
          <button class="btn-ghost" data-add-col="secondary" style="padding:4px 10px; font-size:0.75rem;">+ Вторичная</button>
        </div>
        <div style="${scrollStyle}">${secHtml}</div>
      </div>
    </div>

    <div style="grid-column: 1 / -1; display:grid; grid-template-columns: repeat(auto-fit, minmax(310px, 1fr)); gap:16px;">
      <div class="fin-card glass" style="border-color: ${isFlipped ? "rgba(255,184,0,0.45)" : "rgba(0,240,255,0.35)"};">
        <div style="display:flex; flex-wrap:wrap; justify-content:space-between; align-items:center; gap:8px; margin-bottom:10px;">
          <h3 style="margin:0; color:${isFlipped ? "var(--neon-gold)" : "var(--neon-cyan)"}">
            ${isFlipped ? `💸 Потраченные вложения: ${stashSpentTotal.toLocaleString()} ₽` : `🏦 Отложенные: ${stashTotal.toLocaleString()} ₽`}
          </h3>
          <div style="display:flex; gap:6px;">
            <button class="btn-ghost" data-add-col="${activeStashCol}" style="padding:4px 9px; font-size:0.74rem;">${isFlipped ? "+ Трата" : "+ Отложить"}</button>
            <button class="btn-neon" id="flip-stash-btn" style="padding:4px 10px; font-size:0.74rem;">⇄ ${isFlipped ? "К отложенным" : "Потраченные вложения"}</button>
          </div>
        </div>
        <div style="${scrollStyle}">${stashRowsHtml}</div>
        <div style="margin-top:8px; padding-top:8px; border-top:1px solid rgba(255,255,255,0.08); display:flex; justify-content:space-between; font-size:0.78rem; color:var(--text-dim);">
          <span>Отложено за месяц: <b style="color:var(--neon-cyan)">${stashTotal.toLocaleString()} ₽</b></span>
          <span>Потрачено вложений: <b style="color:var(--neon-gold)">${stashSpentTotal.toLocaleString()} ₽</b></span>
        </div>
      </div>

      <div class="fin-card glass" style="border-color: rgba(0, 255, 157, 0.35);">
        <div style="font-size:0.75rem; color:var(--text-dim); letter-spacing:0.8px;">СВОДНЫЙ ОСТАТОК ЗА ${curMonthObj.label.toUpperCase()}</div>
        <div style="font-size:0.82rem; margin-top:4px; line-height:1.45;">
          Поступления: <b style="color:#fff">${incTotal.toLocaleString()} ₽</b> − Осн: <b style="color:#ff6b8b">${priTotal.toLocaleString()} ₽</b> − Втор: <b style="color:#ff6b8b">${secTotal.toLocaleString()} ₽</b> − Отложено: <b style="color:var(--neon-cyan)">${stashTotal.toLocaleString()} ₽</b> − Фонды РК/США: <b style="color:var(--neon-gold)">${allDocsSpent.toLocaleString()} ₽</b>
        </div>
        <div style="margin-top:10px;">
          <div style="font-size:0.74rem; color:var(--text-dim);">СВОБОДНЫЙ ОСТАТОК НА РУКАХ</div>
          <div style="font-size:1.55rem; font-weight:800; color:${monthFreeBalance >= 0 ? "var(--neon-green)" : "var(--neon-red)"}">
            ${monthFreeBalance.toLocaleString()} ₽
          </div>
        </div>

        <div style="margin-top:12px; padding-top:10px; border-top:1px solid rgba(255,255,255,0.08);">
          <button class="btn-neon" id="toggle-all-time-btn" style="width:100%; justify-content:center;">
            ${state.finance.showAllTime ? "▲ Скрыть итоги за всё время" : "📊 Показать доходы и расходы за всё время"}
          </button>
          ${state.finance.showAllTime ? `
            <div style="margin-top:10px; display:grid; grid-template-columns: repeat(2, 1fr); gap:8px;">
              <div class="stat-card" style="padding:8px;">
                <span class="stat-title">ВСЕ ПОСТУПЛЕНИЯ</span>
                <span class="stat-val" style="color:var(--neon-green); font-size:0.95rem;">+${allInc.toLocaleString()} ₽</span>
              </div>
              <div class="stat-card" style="padding:8px;">
                <span class="stat-title">ВСЕ РАСХОДЫ + ФОНДЫ</span>
                <span class="stat-val" style="color:var(--neon-red); font-size:0.95rem;">-${(allPri + allSec + allDocsSpent).toLocaleString()} ₽</span>
              </div>
              <div class="stat-card" style="padding:8px;">
                <span class="stat-title">ЧИСТЫЕ ОТЛОЖЕННЫЕ</span>
                <span class="stat-val" style="color:var(--neon-cyan); font-size:0.95rem;">${(allStash - allStashSpent).toLocaleString()} ₽</span>
              </div>
              <div class="stat-card" style="padding:8px;">
                <span class="stat-title">ОБЩИЙ СВОБОДНЫЙ ОСТАТОК</span>
                <span class="stat-val" style="color:${allFreeBalance >= 0 ? "var(--neon-green)" : "var(--neon-red)"}; font-size:0.95rem;">${allFreeBalance.toLocaleString()} ₽</span>
              </div>
            </div>
          ` : ""}
        </div>
      </div>
    </div>

    <div style="grid-column: 1 / -1; display:grid; grid-template-columns: repeat(auto-fit, minmax(310px, 1fr)); gap:16px;">
      <div class="fin-card glass">
        <div style="display:flex; justify-content:space-between; align-items:center; margin-bottom:10px;">
          <h3 style="margin:0">🇰🇿 Целевые фонды: Казахстан (${rkTotalSpent.toLocaleString()} ₽)</h3>
          <button class="btn-ghost" id="add-rk-fund-btn" style="padding:4px 10px; font-size:0.75rem;">+ Статья РК</button>
        </div>
        <div style="max-height: 290px; overflow-y: auto; padding-right: 4px; scrollbar-width: thin; scrollbar-color: #00f0ff rgba(255,255,255,0.06);">
          ${rkFundsHtml}
        </div>
      </div>

      <div class="fin-card glass">
        <div style="display:flex; justify-content:space-between; align-items:center; margin-bottom:10px;">
          <h3 style="margin:0">🇺🇸 Целевые фонды: США (Резерв)</h3>
          <button class="btn-ghost" id="add-us-fund-btn" style="padding:4px 10px; font-size:0.75rem;">+ Статья США</button>
        </div>
        <div style="max-height: 290px; overflow-y: auto; padding-right: 4px;">
          ${usFundsHtml}
        </div>
      </div>
    </div>
  `;

  document.querySelectorAll("[data-select-month]").forEach((btn) => {
    btn.onclick = () => {
      state.finance.selectedMonth = btn.getAttribute("data-select-month");
      playBeep(480, 0.06);
      scheduleSave();
      renderFinance();
    };
  });

  document.querySelectorAll(".fin-input[data-col]").forEach((inp) => {
    inp.onchange = (e) => {
      const col = inp.getAttribute("data-col");
      const idx = Number(inp.getAttribute("data-idx"));
      const val = Number(e.target.value) || 0;
      if (col === "income" || col === "stash" || col === "stashSpent") {
        mData[col][idx].val = val;
      } else {
        mData[col][idx].spent = val;
      }
      playBeep(500, 0.07);
      scheduleSave();
      renderFinance();
    };
  });

  document.querySelectorAll("[data-add-col]").forEach((btn) => {
    btn.onclick = () => {
      const col = btn.getAttribute("data-add-col");
      const label = prompt("Введи название статьи:");
      if (!label || !label.trim()) return;
      const amount = Number(prompt("Введи сумму (₽):", "0")) || 0;
      if (col === "income" || col === "stash" || col === "stashSpent") {
        mData[col].push({ id: `${col}_${Date.now()}`, label: label.trim(), val: amount });
      } else {
        mData[col].push({ id: `${col}_${Date.now()}`, label: label.trim(), limit: 0, spent: amount });
      }
      playBeep(620, 0.1);
      scheduleSave();
      renderFinance();
    };
  });

  document.querySelectorAll("[data-del-col]").forEach((btn) => {
    btn.onclick = () => {
      const col = btn.getAttribute("data-del-col");
      const idx = Number(btn.getAttribute("data-idx"));
      mData[col].splice(idx, 1);
      playBeep(320, 0.08);
      scheduleSave();
      renderFinance();
    };
  });

  const flipBtn = document.getElementById("flip-stash-btn");
  if (flipBtn) {
    flipBtn.onclick = () => {
      state.finance.stashFlipped = !state.finance.stashFlipped;
      playBeep(540, 0.08);
      scheduleSave();
      renderFinance();
    };
  }

  const allTimeBtn = document.getElementById("toggle-all-time-btn");
  if (allTimeBtn) {
    allTimeBtn.onclick = () => {
      state.finance.showAllTime = !state.finance.showAllTime;
      playBeep(520, 0.07);
      scheduleSave();
      renderFinance();
    };
  }

  document.querySelectorAll("[data-rk-field]").forEach((inp) => {
    inp.onchange = (e) => {
      const field = inp.getAttribute("data-rk-field");
      const idx = Number(inp.getAttribute("data-idx"));
      state.finance.rkFunds[idx][field] = Math.max(0, Number(e.target.value) || 0);
      playBeep(560, 0.08);
      scheduleSave();
      renderFinance();
    };
  });

  document.querySelectorAll("[data-rk-pay]").forEach((btn) => {
    btn.onclick = () => {
      const idx = Number(btn.getAttribute("data-rk-pay"));
      const item = state.finance.rkFunds[idx];
      item.saved = Number(item.saved) >= Number(item.target) ? 0 : Number(item.target);
      playBeep(680, 0.14);
      scheduleSave();
      renderFinance();
    };
  });

  document.querySelectorAll("[data-rk-del]").forEach((btn) => {
    btn.onclick = () => {
      const idx = Number(btn.getAttribute("data-rk-del"));
      state.finance.rkFunds.splice(idx, 1);
      playBeep(320, 0.08);
      scheduleSave();
      renderFinance();
    };
  });

  const addRkBtn = document.getElementById("add-rk-fund-btn");
  if (addRkBtn) {
    addRkBtn.onclick = () => {
      const label = prompt("Название расхода для переезда в Казахстан:");
      if (!label || !label.trim()) return;
      const target = Math.max(1, Number(prompt("Целевая стоимость (₽):", "5000")) || 5000);
      state.finance.rkFunds.push({ id: `rk_${Date.now()}`, label: label.trim(), target, saved: 0 });
      playBeep(620, 0.1);
      scheduleSave();
      renderFinance();
    };
  }

  document.querySelectorAll("[data-us-field]").forEach((inp) => {
    inp.onchange = (e) => {
      const idx = Number(inp.getAttribute("data-idx"));
      state.finance.usFunds[idx].saved = Math.max(0, Number(e.target.value) || 0);
      playBeep(560, 0.08);
      scheduleSave();
      renderFinance();
    };
  });

  document.querySelectorAll("[data-us-del]").forEach((btn) => {
    btn.onclick = () => {
      const idx = Number(btn.getAttribute("data-us-del"));
      state.finance.usFunds.splice(idx, 1);
      playBeep(320, 0.08);
      scheduleSave();
      renderFinance();
    };
  });

  const addUsBtn = document.getElementById("add-us-fund-btn");
  if (addUsBtn) {
    addUsBtn.onclick = () => {
      const label = prompt("Название статьи для США:");
      if (!label || !label.trim()) return;
      const target = Math.max(1, Number(prompt("Целевая сумма (₽):", "50000")) || 50000);
      state.finance.usFunds.push({ id: `us_${Date.now()}`, label: label.trim(), target, saved: 0 });
      playBeep(620, 0.1);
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
