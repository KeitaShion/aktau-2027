let state = {
  progress: {},
  activeFallbacks: {},
  finance: {
    activeMonth: "2026-12",
    months: {},
    funds: {},
    fundTargets: {},
    customFunds: { kz: [], us: [] },
    deletedFunds: {}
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

const DEFAULT_KZ_FUNDS = [
  { id: "kz_1", label: "Второй загранпаспорт РФ на 10 лет (госпошлина)", target: 6000 },
  { id: "kz_2", label: "Медсправка 075/у, прививки, анализы и фото 3×4", target: 4500 },
  { id: "kz_3", label: "Нотариальные копии и перевод печатей для вуза РК", target: 4000 },
  { id: "kz_4", label: "Нотариальные расходы по сделке с долей и ЕГРН", target: 25000 },
  { id: "kz_5", label: "Билет Тюмень → Актау + багаж и трансфер", target: 24000 },
  { id: "kz_6", label: "Аренда жилья в Актау на 1-й месяц + депозит", target: 55000 },
  { id: "kz_7", label: "Госпошлина за нострификацию диплома в ЦОН РК", target: 7000 },
  { id: "kz_8", label: "Оплата 1-го года обучения в Yessenov University", target: 185000 },
  { id: "kz_9", label: "Оформление РВП, дактилоскопия, ДМС, сим/Kaspi", target: 12000 },
  { id: "kz_10", label: "Подтверждение морского диплома, УЛМ, ПДНВ и медкомиссия РК", target: 45000 },
  { id: "kz_11", label: "Подушка безопасности в Актау на 2–3 месяца жизни", target: 130000 }
];

const DEFAULT_US_FUNDS = [
  { id: "us_1", label: "Официальный сертификат Marlins English Test", target: 15000 },
  { id: "us_2", label: "Американская транзитно-экипажная виза C1/D", target: 45000 },
  { id: "us_3", label: "Международная морская медкомиссия (ENG1) и STCW", target: 50000 },
  { id: "us_4", label: "Эвалюация диплома инженера-механика в США (WES)", target: 35000 },
  { id: "us_5", label: "Профессиональные экзамены / лицензирование (NCEES / USCG)", target: 60000 },
  { id: "us_6", label: "Иммиграционный кейс (адвокат и петиция EB-2 NIW / O-1)", target: 250000 },
  { id: "us_7", label: "Консульский сбор иммиграционной визы и медосмотр", target: 85000 },
  { id: "us_8", label: "Перелет в США, страховка и жилье на 2 месяца", target: 320000 },
  { id: "us_9", label: "Валютная подушка на первые 3 месяца адаптации в США", target: 450000 }
];

const DEFAULT_DEC_MAIN = [
  { id: "dec_m1", label: "Ипотека родителей (обязательно) (ориентир 25 000 ₽)", val: 0 },
  { id: "dec_m2", label: "Квартирный долг (твой 4 400 ₽ + ЖКУ) (ориентир 15 000 ₽)", val: 0 }
];

const DEFAULT_DEC_SEC = [
  { id: "dec_s1", label: "Интернет и подписки (ориентир 3 300 ₽)", val: 0 },
  { id: "dec_s2", label: "Теплые вещи и обувь (разово) (ориентир 12 500 ₽)", val: 0 },
  { id: "dec_s3", label: "Еда, проезд, быт (ориентир 12 000 ₽)", val: 0 },
  { id: "dec_s4", label: "Мелкие траты (чай, сладкое, такси) (ориентир 4 000 ₽)", val: 0 }
];

let supabaseClient = null;
let saveTimer = null;
let showAllTimeSummary = false;
let savingsFlipped = false;

function initSupabase() {
  try {
    if (window.supabase && SUPABASE_CONFIG.url && SUPABASE_CONFIG.anonKey) {
      supabaseClient = window.supabase.createClient(SUPABASE_CONFIG.url, SUPABASE_CONFIG.anonKey);
    }
  } catch (e) {}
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
    gain.gain.setValueAtTime(0.18, ctx.currentTime);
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
  if (!state.finance.activeMonth) state.finance.activeMonth = "2026-12";
  if (!state.finance.funds) state.finance.funds = {};
  if (!state.finance.fundTargets) state.finance.fundTargets = {};
  if (!state.finance.customFunds) state.finance.customFunds = { kz: [], us: [] };
  if (!state.finance.deletedFunds) state.finance.deletedFunds = {};

  if (!state.finance.months[monthId]) {
    if (monthId === "2026-12") {
      state.finance.months[monthId] = {
        income: [
          { id: "dec_i1", label: "Аванс Пятёрочка (28.12)", val: 0 },
          { id: "dec_i2", label: "Расчет Пятёрочка + больничный (13.01)", val: 0 },
          { id: "dec_i3", label: "Зарплата на новом месте", val: 0 },
          { id: "dec_i4", label: "Продажа доли квартиры (3/4 или 1/2)", val: 0 }
        ],
        mainExpenses: JSON.parse(JSON.stringify(DEFAULT_DEC_MAIN)),
        secExpenses: JSON.parse(JSON.stringify(DEFAULT_DEC_SEC)),
        savedItems: [],
        spentSavings: []
      };
    } else {
      state.finance.months[monthId] = {
        income: [],
        mainExpenses: [],
        secExpenses: [],
        savedItems: [],
        spentSavings: []
      };
    }
  }

  const m = state.finance.months[monthId];
  if (!m.income) m.income = [];
  if (!m.mainExpenses) m.mainExpenses = [];
  if (!m.secExpenses) m.secExpenses = [];
  if (!m.savedItems) m.savedItems = [];
  if (!m.spentSavings) m.spentSavings = [];

  if (monthId === "2026-12") {
    if (m.mainExpenses.length === 0) {
      m.mainExpenses = JSON.parse(JSON.stringify(DEFAULT_DEC_MAIN));
    }
    if (m.secExpenses.length === 0) {
      m.secExpenses = JSON.parse(JSON.stringify(DEFAULT_DEC_SEC));
    }
  }
  return m;
}

async function loadState() {
  const localRaw = localStorage.getItem("aktau_tracker_v1");
  if (localRaw) {
    try {
      const parsed = JSON.parse(localRaw);
      state = Object.assign(state, parsed);
    } catch (e) {}
  }
  ensureMonthData("2026-12");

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
        ensureMonthData("2026-12");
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

function getFundsList(region) {
  const base = region === "kz" ? DEFAULT_KZ_FUNDS : DEFAULT_US_FUNDS;
  const custom = (state.finance.customFunds && state.finance.customFunds[region]) || [];
  const deleted = state.finance.deletedFunds || {};
  return [...base, ...custom].filter((item) => !deleted[item.id]);
}

function calcTotalFundsSpent() {
  let total = 0;
  ["kz", "us"].forEach((reg) => {
    getFundsList(reg).forEach((item) => {
      total += Number(state.finance.funds[item.id] || 0);
    });
  });
  return total;
}

function renderFinance() {
  const container = document.getElementById("finance-container");
  const activeMonth = state.finance.activeMonth || "2026-12";
  const mData = ensureMonthData(activeMonth);
  const monthObj = MONTHS_LIST.find((x) => x.id === activeMonth) || MONTHS_LIST[0];

  const scrollBoxStyle = "max-height: 175px; overflow-y: auto; padding-right: 6px; scrollbar-width: thin; scrollbar-color: #ff4d94 rgba(255,255,255,0.06);";

  const monthsTabsHtml = MONTHS_LIST.map(
    (m) => `
      <button class="btn-ghost" data-month-select="${m.id}" style="padding:6px 12px; font-size:0.78rem; ${
        m.id === activeMonth
          ? "background:rgba(255,77,148,0.28); border-color:#ff4d94; color:#fff; box-shadow:0 0 10px rgba(255,77,148,0.35);"
          : ""
      }">${m.label}</button>
    `
  ).join("");

  function buildListRows(list, listKey) {
    if (!list.length) {
      return `<div style="font-size:0.8rem; color:var(--text-dim); padding:14px 0;">Пока пусто. Нажми кнопку сверху, чтобы добавить запись.</div>`;
    }
    return list
      .map(
        (item, idx) => `
        <div class="fin-row" style="gap:6px;">
          <input type="text" class="fin-label-inp" data-list-key="${listKey}" data-idx="${idx}" value="${item.label.replace(/"/g, "&quot;")}"
            style="flex:1; min-width:100px; background:transparent; border:1px solid transparent; color:var(--text-main); font-size:0.83rem; padding:3px 5px; border-radius:6px;" />
          <input type="number" class="fin-input" data-list-val="${listKey}" data-idx="${idx}" value="${Number(item.val || 0)}" style="width:90px;" />
          <button class="btn-ghost" data-del-row="${listKey}" data-idx="${idx}" title="Удалить"
            style="padding:4px 7px; font-size:0.75rem; color:#ff4d79; border-color:rgba(255,77,121,0.3);">✕</button>
        </div>
      `
      )
      .join("");
  }

  const incTotal = mData.income.reduce((s, x) => s + Number(x.val || 0), 0);
  const mainTotal = mData.mainExpenses.reduce((s, x) => s + Number(x.val || 0), 0);
  const secTotal = mData.secExpenses.reduce((s, x) => s + Number(x.val || 0), 0);
  const savedTotal = mData.savedItems.reduce((s, x) => s + Number(x.val || 0), 0);
  const spentSavingsTotal = mData.spentSavings.reduce((s, x) => s + Number(x.val || 0), 0);

  let allInc = 0, allMain = 0, allSec = 0, allSaved = 0, allSpentSav = 0;
  Object.values(state.finance.months || {}).forEach((md) => {
    allInc += (md.income || []).reduce((s, x) => s + Number(x.val || 0), 0);
    allMain += (md.mainExpenses || []).reduce((s, x) => s + Number(x.val || 0), 0);
    allSec += (md.secExpenses || []).reduce((s, x) => s + Number(x.val || 0), 0);
    allSaved += (md.savedItems || []).reduce((s, x) => s + Number(x.val || 0), 0);
    allSpentSav += (md.spentSavings || []).reduce((s, x) => s + Number(x.val || 0), 0);
  });

  const totalFundsSpent = calcTotalFundsSpent();
  const monthFree = incTotal - mainTotal - secTotal - savedTotal - totalFundsSpent;
  const allTimeFree = allInc - allMain - allSec - allSaved - totalFundsSpent;

  function renderFundColumn(region, title, addBtnLabel, accentColor) {
    const list = getFundsList(region);
    let colSaved = 0;
    let colTarget = 0;
    list.forEach((item) => {
      const s = Number(state.finance.funds[item.id] || 0);
      const t = state.finance.fundTargets[item.id] !== undefined ? Number(state.finance.fundTargets[item.id]) : item.target;
      colSaved += s;
      colTarget += t;
    });
    const colPct = colTarget > 0 ? Math.min(100, (colSaved / colTarget) * 100) : 0;

    const rowsHtml = list
      .map((item) => {
        const saved = Number(state.finance.funds[item.id] || 0);
        const target = state.finance.fundTargets[item.id] !== undefined ? Number(state.finance.fundTargets[item.id]) : item.target;
        const pct = target > 0 ? Math.min(100, (saved / target) * 100) : 0;
        const color = getColorByPercent(pct);
        const isClosed = saved >= target && target > 0;
        return `
          <div style="margin-bottom:10px; padding-bottom:8px; border-bottom:1px solid rgba(255,255,255,0.06);">
            <div style="display:flex; justify-content:space-between; align-items:center; gap:6px; margin-bottom:4px;">
              <span style="font-size:0.82rem; font-weight:600; ${isClosed ? "text-decoration:line-through; color:var(--text-dim);" : ""}">${item.label}</span>
              <div style="display:flex; gap:4px; flex-shrink:0;">
                <button class="btn-done" data-close-fund="${item.id}" data-target="${target}" style="padding:3px 7px; font-size:0.7rem;">
                  ${isClosed ? "✓ Оплачено" : "Закрыть"}
                </button>
                <button class="btn-ghost" data-del-fund="${item.id}" style="padding:3px 6px; font-size:0.7rem; color:#ff4d79; border-color:rgba(255,77,121,0.3);">✕</button>
              </div>
            </div>
            <div style="display:flex; align-items:center; justify-content:space-between; gap:6px; font-size:0.76rem;">
              <div style="display:flex; align-items:center; gap:4px;">
                <span style="color:var(--text-dim)">Внесено:</span>
                <input type="number" class="fin-input" data-fund-saved="${item.id}" value="${saved}" style="width:78px; padding:3px 5px; font-size:0.78rem;" />
              </div>
              <div style="display:flex; align-items:center; gap:4px;">
                <span style="color:var(--text-dim)">Цена:</span>
                <input type="number" class="fin-input" data-fund-target="${item.id}" value="${target}" style="width:78px; padding:3px 5px; font-size:0.78rem;" />
                <span style="color:var(--text-dim)">₽</span>
              </div>
              <span style="font-weight:700; color:${color}; min-width:36px; text-align:right;">${pct.toFixed(0)}%</span>
            </div>
            <div class="progress-bar-bg" style="height:6px; margin-top:4px;">
              <div class="progress-bar-fill" style="width:${pct}%; background:${color};"></div>
            </div>
          </div>
        `;
      })
      .join("");

    return `
      <div class="fin-card glass">
        <div style="display:flex; justify-content:space-between; align-items:center; gap:8px; margin-bottom:6px;">
          <h3 style="margin:0; color:${accentColor};">${title}</h3>
          <button class="btn-ghost" data-add-fund="${region}" style="padding:4px 10px; font-size:0.75rem; border-color:${accentColor}; color:${accentColor};">${addBtnLabel}</button>
        </div>
        <div style="display:flex; justify-content:space-between; align-items:center; font-size:0.8rem; padding:6px 10px; margin-bottom:10px; border-radius:8px; background:rgba(255,255,255,0.04); border:1px solid rgba(255,255,255,0.08);">
          <span>Внесено: <b style="color:var(--neon-green)">${colSaved.toLocaleString()} ₽</b></span>
          <span>Итого нужно: <b style="color:${accentColor}">${colTarget.toLocaleString()} ₽</b> (${colPct.toFixed(1)}%)</span>
        </div>
        <div style="max-height: 290px; overflow-y: auto; padding-right: 6px;">
          ${rowsHtml}
        </div>
      </div>
    `;
  }

  container.innerHTML = `
    <div class="fin-card glass" style="grid-column: 1 / -1; display:flex; flex-wrap:wrap; align-items:center; justify-content:space-between; gap:10px; padding:12px 16px;">
      <span style="font-size:0.85rem; font-weight:700; color:var(--neon-cyan);">📅 ВЫБОР МЕСЯЦА УЧЕТА:</span>
      <div style="display:flex; flex-wrap:wrap; gap:6px;">${monthsTabsHtml}</div>
    </div>

    <div style="grid-column: 1 / -1; display:grid; grid-template-columns: repeat(auto-fit, minmax(290px, 1fr)); gap:16px;">
      <div class="fin-card glass">
        <div style="display:flex; justify-content:space-between; align-items:center; margin-bottom:10px;">
          <h3 style="margin:0; color:var(--neon-gold);">💰 Поступления: ${incTotal.toLocaleString()} ₽</h3>
          <button class="btn-ghost" data-add-row="income" style="padding:4px 10px; font-size:0.75rem;">+ Пополнение</button>
        </div>
        <div style="${scrollBoxStyle}">${buildListRows(mData.income, "income")}</div>
      </div>

      <div class="fin-card glass">
        <div style="display:flex; justify-content:space-between; align-items:center; margin-bottom:10px;">
          <h3 style="margin:0; color:var(--neon-pink);">🏛️ Расходы основные: ${mainTotal.toLocaleString()} ₽</h3>
          <button class="btn-ghost" data-add-row="mainExpenses" style="padding:4px 10px; font-size:0.75rem;">+ Основная</button>
        </div>
        <div style="${scrollBoxStyle}">${buildListRows(mData.mainExpenses, "mainExpenses")}</div>
      </div>

      <div class="fin-card glass">
        <div style="display:flex; justify-content:space-between; align-items:center; margin-bottom:10px;">
          <h3 style="margin:0; color:var(--neon-cyan);">🧾 Расходы вторичные: ${secTotal.toLocaleString()} ₽</h3>
          <button class="btn-ghost" data-add-row="secExpenses" style="padding:4px 10px; font-size:0.75rem;">+ Вторичная</button>
        </div>
        <div style="${scrollBoxStyle}">${buildListRows(mData.secExpenses, "secExpenses")}</div>
      </div>
    </div>

    <div style="grid-column: 1 / -1; display:grid; grid-template-columns: repeat(auto-fit, minmax(310px, 1fr)); gap:16px;">
      <div class="fin-card glass" style="border-color: ${savingsFlipped ? "rgba(255, 77, 148, 0.45)" : "rgba(0, 240, 255, 0.4)"};">
        <div style="display:flex; justify-content:space-between; align-items:center; gap:8px; margin-bottom:10px;">
          <h3 style="margin:0; color:${savingsFlipped ? "var(--neon-pink)" : "var(--neon-cyan)"};">
            ${savingsFlipped ? `💸 Потраченные вложения: ${spentSavingsTotal.toLocaleString()} ₽` : `🏦 Отложенные: ${savedTotal.toLocaleString()} ₽`}
          </h3>
          <div style="display:flex; gap:6px;">
            <button class="btn-ghost" data-add-row="${savingsFlipped ? "spentSavings" : "savedItems"}" style="padding:4px 9px; font-size:0.75rem;">
              ${savingsFlipped ? "+ Трата вложений" : "+ Отложить"}
            </button>
            <button class="btn-neon" id="flip-savings-btn" style="padding:4px 10px; font-size:0.75rem;">
              ${savingsFlipped ? "⇄ К отложенным" : "⇄ Потраченные вложения"}
            </button>
          </div>
        </div>
        <div style="${scrollBoxStyle}">
          ${savingsFlipped ? buildListRows(mData.spentSavings, "spentSavings") : buildListRows(mData.savedItems, "savedItems")}
        </div>
        <div style="margin-top:8px; font-size:0.78rem; color:var(--text-dim); display:flex; justify-content:space-between;">
          <span>Отложено за месяц: <b style="color:var(--neon-cyan)">${savedTotal.toLocaleString()} ₽</b></span>
          <span>Потрачено вложений: <b style="color:var(--neon-pink)">${spentSavingsTotal.toLocaleString()} ₽</b></span>
        </div>
      </div>

      <div class="fin-card glass" style="border-color: rgba(0, 255, 157, 0.35); display:flex; flex-direction:column; justify-content:space-between;">
        <div>
          <div style="font-size:0.75rem; color:var(--text-dim); letter-spacing:1px; text-transform:uppercase;">СВОДНЫЙ ОСТАТОК ЗА ${monthObj.label}</div>
          <div style="font-size:0.8rem; color:var(--text-dim); margin:4px 0 8px;">
            Поступления: <b style="color:#fff">${incTotal.toLocaleString()} ₽</b> − Расходы: <b style="color:#fff">${(mainTotal + secTotal).toLocaleString()} ₽</b> − Отложено: <b style="color:#fff">${savedTotal.toLocaleString()} ₽</b> − Фонды: <b style="color:#fff">${totalFundsSpent.toLocaleString()} ₽</b>
          </div>
          <div style="font-size:0.75rem; color:var(--text-dim);">СВОБОДНЫЙ ОСТАТОК НА РУКАХ</div>
          <div style="font-size:1.85rem; font-weight:800; color:${monthFree >= 0 ? "var(--neon-green)" : "var(--neon-red)"};">
            ${monthFree.toLocaleString()} ₽
          </div>
        </div>
        <div style="margin-top:12px;">
          <button class="btn-neon" id="toggle-alltime-btn" style="width:100%;">
            ${showAllTimeSummary ? "▲ Скрыть итоги за всё время" : "📊 Показать доходы и расходы за всё время"}
          </button>
          ${
            showAllTimeSummary
              ? `<div style="margin-top:10px; padding:10px; border-radius:10px; background:rgba(0,0,0,0.35); border:1px solid rgba(255,255,255,0.1); font-size:0.8rem; display:grid; grid-template-columns:1fr 1fr; gap:6px;">
                  <div>Всего поступлений: <b style="color:var(--neon-gold)">${allInc.toLocaleString()} ₽</b></div>
                  <div>Всего расходов: <b style="color:var(--neon-pink)">${(allMain + allSec).toLocaleString()} ₽</b></div>
                  <div>Отложено (чистыми): <b style="color:var(--neon-cyan)">${(allSaved - allSpentSav).toLocaleString()} ₽</b></div>
                  <div>Оплачено по фондам: <b style="color:#fff">${totalFundsSpent.toLocaleString()} ₽</b></div>
                  <div style="grid-column:1 / -1; border-top:1px solid rgba(255,255,255,0.1); padding-top:4px;">Общий остаток: <b style="color:${allTimeFree >= 0 ? "var(--neon-green)" : "var(--neon-red)"}">${allTimeFree.toLocaleString()} ₽</b></div>
                </div>`
              : ""
          }
        </div>
      </div>
    </div>

    <div style="grid-column: 1 / -1; display:grid; grid-template-columns: repeat(auto-fit, minmax(310px, 1fr)); gap:16px;">
      ${renderFundColumn("kz", "🇰🇿 Целевые фонды: Казахстан", "+ Статья РК", "var(--neon-cyan)")}
      ${renderFundColumn("us", "🇺🇸 Целевые фонды: США (Горизонт)", "+ Статья США", "var(--neon-pink)")}
    </div>
  `;

  document.querySelectorAll("[data-month-select]").forEach((btn) => {
    btn.onclick = () => {
      state.finance.activeMonth = btn.getAttribute("data-month-select");
      playBeep(480, 0.06);
      scheduleSave();
      renderFinance();
    };
  });

  document.querySelectorAll("[data-add-row]").forEach((btn) => {
    btn.onclick = () => {
      const key = btn.getAttribute("data-add-row");
      const label = prompt("Название пункта:");
      if (!label || !label.trim()) return;
      const val = Number(prompt("Сумма в рублях:", "0")) || 0;
      mData[key].push({ id: "c_" + Date.now(), label: label.trim(), val });
      playBeep(560, 0.09);
      scheduleSave();
      renderFinance();
    };
  });

  document.querySelectorAll("[data-del-row]").forEach((btn) => {
    btn.onclick = () => {
      const key = btn.getAttribute("data-del-row");
      const idx = Number(btn.getAttribute("data-idx"));
      mData[key].splice(idx, 1);
      playBeep(360, 0.07);
      scheduleSave();
      renderFinance();
    };
  });

  document.querySelectorAll(".fin-label-inp").forEach((inp) => {
    inp.onchange = (e) => {
      const key = inp.getAttribute("data-list-key");
      const idx = Number(inp.getAttribute("data-idx"));
      mData[key][idx].label = e.target.value;
      scheduleSave();
    };
  });

  document.querySelectorAll("[data-list-val]").forEach((inp) => {
    inp.onchange = (e) => {
      const key = inp.getAttribute("data-list-val");
      const idx = Number(inp.getAttribute("data-idx"));
      mData[key][idx].val = Number(e.target.value) || 0;
      playBeep(500, 0.07);
      scheduleSave();
      renderFinance();
    };
  });

  const flipBtn = document.getElementById("flip-savings-btn");
  if (flipBtn) {
    flipBtn.onclick = () => {
      savingsFlipped = !savingsFlipped;
      playBeep(540, 0.08);
      renderFinance();
    };
  }

  const allTimeBtn = document.getElementById("toggle-alltime-btn");
  if (allTimeBtn) {
    allTimeBtn.onclick = () => {
      showAllTimeSummary = !showAllTimeSummary;
      playBeep(520, 0.08);
      renderFinance();
    };
  }

  document.querySelectorAll("[data-add-fund]").forEach((btn) => {
    btn.onclick = () => {
      const reg = btn.getAttribute("data-add-fund");
      const label = prompt("Название целевой статьи:");
      if (!label || !label.trim()) return;
      const target = Number(prompt("Необходимая сумма (цена) в рублях:", "10000")) || 10000;
      if (!state.finance.customFunds[reg]) state.finance.customFunds[reg] = [];
      state.finance.customFunds[reg].push({ id: reg + "_c_" + Date.now(), label: label.trim(), target });
      playBeep(580, 0.1);
      scheduleSave();
      renderFinance();
    };
  });

  document.querySelectorAll("[data-del-fund]").forEach((btn) => {
    btn.onclick = () => {
      const id = btn.getAttribute("data-del-fund");
      state.finance.deletedFunds[id] = true;
      delete state.finance.funds[id];
      playBeep(360, 0.07);
      scheduleSave();
      renderFinance();
    };
  });

  document.querySelectorAll("[data-close-fund]").forEach((btn) => {
    btn.onclick = () => {
      const id = btn.getAttribute("data-close-fund");
      const target = Number(btn.getAttribute("data-target")) || 0;
      const cur = Number(state.finance.funds[id] || 0);
      state.finance.funds[id] = cur >= target ? 0 : target;
      playBeep(cur >= target ? 380 : 680, 0.14);
      scheduleSave();
      renderFinance();
    };
  });

  document.querySelectorAll("[data-fund-saved]").forEach((inp) => {
    inp.onchange = (e) => {
      const id = inp.getAttribute("data-fund-saved");
      state.finance.funds[id] = Number(e.target.value) || 0;
      playBeep(520, 0.07);
      scheduleSave();
      renderFinance();
    };
  });

  document.querySelectorAll("[data-fund-target]").forEach((inp) => {
    inp.onchange = (e) => {
      const id = inp.getAttribute("data-fund-target");
      state.finance.fundTargets[id] = Number(e.target.value) || 0;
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
