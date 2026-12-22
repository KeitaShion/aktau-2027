let state = {
  progress: {},
  activeFallbacks: {},
  finance: {
    selectedMonth: "2026-12",
    months: {},
    rkFunds: null,
    usFunds: null,
    showAllTime: false,
    showSpentVault: false
  },
  sound: true,
  collapsed: {}
};

const DEFAULT_MONTHS = [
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
  { id: "rk_1", label: "Второй загранпаспорт РФ на 10 лет (госпошлина)", target: 6000, saved: 0 },
  { id: "rk_2", label: "Медсправка 075/у, сертификат прививок и фото 3x4", target: 4500, saved: 0 },
  { id: "rk_3", label: "Нотариальные копии паспорта/диплома и перевод печатей", target: 4000, saved: 0 },
  { id: "rk_4", label: "Нотариус и госпошлины по сделке с долей квартиры", target: 25000, saved: 0 },
  { id: "rk_5", label: "Билет Тюмень -> Актау, багаж и трансфер до жилья", target: 24000, saved: 0 },
  { id: "rk_6", label: "Аренда жилья в Актау (1-й месяц + депозит)", target: 55000, saved: 0 },
  { id: "rk_7", label: "Нострификация диплома СПО через ЦОН РК", target: 7000, saved: 0 },
  { id: "rk_8", label: "Оплата 1-го года обучения в Yessenov University (СЭУ)", target: 185000, saved: 0 },
  { id: "rk_9", label: "Оформление РВП, дактилоскопия, ДМС, сим-карта и Kaspi", target: 12000, saved: 0 },
  { id: "rk_10", label: "Подтверждение диплома и сертификатов ПДНВ в порту РК", target: 45000, saved: 0 },
  { id: "rk_11", label: "Подушка безопасности в Актау на 2-3 месяца жизни", target: 130000, saved: 0 }
];

const DEFAULT_US_FUNDS = [
  { id: "us_1", label: "Сдача официального Marlins English Test (сертификат)", target: 15000, saved: 0 },
  { id: "us_2", label: "Американская транзитно-экипажная виза C1/D (сбор + поездка)", target: 45000, saved: 0 },
  { id: "us_3", label: "Международная морская медкомиссия и сертификаты STCW", target: 50000, saved: 0 },
  { id: "us_4", label: "Оценка (эвалюация) диплома инженера для США (WES / ECE)", target: 35000, saved: 0 },
  { id: "us_5", label: "Профессиональные экзамены / лицензирование (USCG / NCEES)", target: 60000, saved: 0 },
  { id: "us_6", label: "Иммиграционный кейс (консультации юриста / подача EB-2 NIW или O-1)", target: 250000, saved: 0 },
  { id: "us_7", label: "Консульский сбор иммиграционной визы, медосмотр и перевод досье", target: 85000, saved: 0 },
  { id: "us_8", label: "Перелет в США, страховка и депозит за жилье на 2 месяца", target: 320000, saved: 0 },
  { id: "us_9", label: "Валютный резерв на первые 3 месяца адаптации в США", target: 450000, saved: 0 }
];

let supabaseClient = null;
let saveTimer = null;

function createEmptyMonthData(isDec2026) {
  if (isDec2026) {
    return {
      income: [
        { id: "inc_1", label: "Аванс Пятёрочка (28.12)", val: 0 },
        { id: "inc_2", label: "Расчет Пятёрочка + больничный (13.01)", val: 0 },
        { id: "inc_3", label: "Зарплата на новом месте", val: 0 },
        { id: "inc_4", label: "Продажа доли квартиры (3/4 или 1/2)", val: 0 }
      ],
      basicExp: [
        { id: "bexp_1", label: "Ипотека родителей (обязательно)", val: 0 },
        { id: "bexp_2", label: "Квартирный долг (твой 4 400 ₽ + ЖКУ)", val: 0 }
      ],
      secExp: [
        { id: "sexp_1", label: "Интернет и подписки", val: 0 },
        { id: "sexp_2", label: "Теплые вещи и обувь", val: 0 },
        { id: "sexp_3", label: "Еда, проезд, быт", val: 0 },
        { id: "sexp_4", label: "Мелкие траты (чай, сладкое, такси)", val: 0 }
      ],
      vaultSaved: [],
      vaultSpent: []
    };
  }
  return {
    income: [
      { id: "inc_m1", label: "Основная зарплата", val: 0 },
      { id: "inc_m2", label: "Подработка / доп. поступления", val: 0 }
    ],
    basicExp: [
      { id: "bexp_m1", label: "Ипотека родителей (обязательно)", val: 0 },
      { id: "bexp_m2", label: "Квартирный долг / ЖКУ", val: 0 }
    ],
    secExp: [
      { id: "sexp_m1", label: "Интернет и подписки", val: 0 },
      { id: "sexp_m2", label: "Еда, проезд, быт", val: 0 },
      { id: "sexp_m3", label: "Мелкие траты", val: 0 }
    ],
    vaultSaved: [],
    vaultSpent: []
  };
}

function normalizeFinanceState() {
  if (!state.finance) state.finance = {};
  if (!state.finance.selectedMonth) state.finance.selectedMonth = "2026-12";
  if (!state.finance.months || typeof state.finance.months !== "object") {
    state.finance.months = {};
  }
  DEFAULT_MONTHS.forEach((m) => {
    if (!state.finance.months[m.id]) {
      state.finance.months[m.id] = createEmptyMonthData(m.id === "2026-12");
    }
    const md = state.finance.months[m.id];
    if (!Array.isArray(md.income)) md.income = [];
    if (!Array.isArray(md.basicExp)) md.basicExp = [];
    if (!Array.isArray(md.secExp)) md.secExp = [];
    if (!Array.isArray(md.vaultSaved)) md.vaultSaved = [];
    if (!Array.isArray(md.vaultSpent)) md.vaultSpent = [];
  });

  if (!Array.isArray(state.finance.rkFunds)) {
    state.finance.rkFunds = JSON.parse(JSON.stringify(DEFAULT_RK_FUNDS));
  }
  if (!Array.isArray(state.finance.usFunds)) {
    state.finance.usFunds = JSON.parse(JSON.stringify(DEFAULT_US_FUNDS));
  }
}

function initSupabase() {
  try {
    if (window.supabase && SUPABASE_CONFIG.url && SUPABASE_CONFIG.anonKey) {
      supabaseClient = window.supabase.createClient(SUPABASE_CONFIG.url, SUPABASE_CONFIG.anonKey);
    }
  } catch (e) {
    console.warn("Supabase init fallback", e);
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
  normalizeFinanceState();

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
        normalizeFinanceState();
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

function renderFinColumnRows(items, listKey) {
  if (!items.length) {
    return `<div style="font-size:0.8rem; color:var(--text-dim); padding:10px 0;">Пока пусто. Нажми кнопку сверху, чтобы добавить запись.</div>`;
  }
  return items
    .map(
      (item, idx) => `
      <div class="fin-row" style="gap:6px;">
        <span style="flex:1; font-size:0.84rem; line-height:1.3;">${item.label}</span>
        <input type="number" class="fin-input" style="width:92px;" data-fin-list="${listKey}" data-fin-idx="${idx}" value="${Number(item.val) || 0}" />
        <button class="btn-ghost" data-fin-del="${listKey}" data-fin-idx="${idx}" style="padding:4px 7px; font-size:0.75rem; color:#ff5c7c; border-color:rgba(255,92,124,0.35);" title="Удалить">✕</button>
      </div>
    `
    )
    .join("");
}

function renderFundItemsHtml(items, countryKey) {
  if (!items.length) {
    return `<div style="font-size:0.82rem; color:var(--text-dim); padding:12px 0;">Список пуст. Нажми кнопку добавления сверху.</div>`;
  }
  return items
    .map((item, idx) => {
      const saved = Number(item.saved) || 0;
      const target = Math.max(1, Number(item.target) || 1);
      const pct = Math.min(100, (saved / target) * 100);
      const color = getColorByPercent(pct);
      const isPaid = saved >= target;
      return `
        <div style="padding:10px 0; border-bottom:1px solid rgba(255,255,255,0.07);">
          <div style="display:flex; justify-content:space-between; align-items:flex-start; gap:8px; margin-bottom:6px;">
            <span style="font-size:0.84rem; font-weight:600; line-height:1.3; flex:1;">${item.label}</span>
            <button class="btn-ghost" data-fund-del="${countryKey}" data-fund-idx="${idx}" style="padding:3px 7px; font-size:0.72rem; color:#ff5c7c; border-color:rgba(255,92,124,0.35);" title="Удалить">✕</button>
          </div>
          <div style="display:flex; flex-wrap:wrap; align-items:center; justify-content:space-between; gap:6px; font-size:0.76rem;">
            <div style="display:flex; align-items:center; gap:4px;">
              <span style="color:var(--text-dim)">Оплачено:</span>
              <input type="number" class="fin-input" style="width:84px; padding:4px 6px; font-size:0.8rem;" data-fund-field="saved" data-fund-country="${countryKey}" data-fund-idx="${idx}" value="${saved}" />
            </div>
            <div style="display:flex; align-items:center; gap:4px;">
              <span style="color:var(--text-dim)">Цена:</span>
              <input type="number" class="fin-input" style="width:84px; padding:4px 6px; font-size:0.8rem;" data-fund-field="target" data-fund-country="${countryKey}" data-fund-idx="${idx}" value="${Number(item.target) || 0}" />
            </div>
            <button class="btn-done" data-fund-pay="${countryKey}" data-fund-idx="${idx}" style="padding:4px 8px; font-size:0.74rem; ${isPaid ? "background:var(--neon-green); color:#05140c;" : ""}">
              ${isPaid ? "✓ Оплачено" : "Закрыть"}
            </button>
          </div>
          <div style="display:flex; justify-content:space-between; font-size:0.72rem; color:${color}; margin-top:4px;">
            <span>Прогресс статьи</span>
            <span>${pct.toFixed(0)}%</span>
          </div>
          <div class="progress-bar-bg">
            <div class="progress-bar-fill" style="width:${pct}%; background:${color};"></div>
          </div>
        </div>
      `;
    })
    .join("");
}

function renderFinance() {
  normalizeFinanceState();
  const container = document.getElementById("finance-container");
  const curMonthId = state.finance.selectedMonth;
  const curMonthObj = DEFAULT_MONTHS.find((m) => m.id === curMonthId) || DEFAULT_MONTHS[0];
  const md = state.finance.months[curMonthId];

  const incTotal = md.income.reduce((s, x) => s + (Number(x.val) || 0), 0);
  const basicTotal = md.basicExp.reduce((s, x) => s + (Number(x.val) || 0), 0);
  const secTotal = md.secExp.reduce((s, x) => s + (Number(x.val) || 0), 0);
  const vaultSavedMonth = md.vaultSaved.reduce((s, x) => s + (Number(x.val) || 0), 0);
  const vaultSpentMonth = md.vaultSpent.reduce((s, x) => s + (Number(x.val) || 0), 0);

  let allInc = 0;
  let allExp = 0;
  let allVaultSaved = 0;
  let allVaultSpent = 0;
  Object.values(state.finance.months).forEach((m) => {
    allInc += (m.income || []).reduce((s, x) => s + (Number(x.val) || 0), 0);
    allExp += (m.basicExp || []).reduce((s, x) => s + (Number(x.val) || 0), 0);
    allExp += (m.secExp || []).reduce((s, x) => s + (Number(x.val) || 0), 0);
    allVaultSaved += (m.vaultSaved || []).reduce((s, x) => s + (Number(x.val) || 0), 0);
    allVaultSpent += (m.vaultSpent || []).reduce((s, x) => s + (Number(x.val) || 0), 0);
  });

  const rkSpentTotal = state.finance.rkFunds.reduce((s, f) => s + (Number(f.saved) || 0), 0);
  const rkTargetTotal = state.finance.rkFunds.reduce((s, f) => s + (Number(f.target) || 0), 0);
  const usSpentTotal = state.finance.usFunds.reduce((s, f) => s + (Number(f.saved) || 0), 0);
  const usTargetTotal = state.finance.usFunds.reduce((s, f) => s + (Number(f.target) || 0), 0);
  const fundsPaidAll = rkSpentTotal + usSpentTotal;

  const monthFree = incTotal - basicTotal - secTotal - vaultSavedMonth - fundsPaidAll;
  const allTimeFree = allInc - allExp - allVaultSaved - fundsPaidAll;

  const monthButtonsHtml = DEFAULT_MONTHS.map(
    (m) => `
      <button class="btn-ghost" data-sel-month="${m.id}" style="padding:6px 11px; font-size:0.78rem; ${
        m.id === curMonthId
          ? "border-color:var(--neon-cyan); background:rgba(0,240,255,0.2); color:#fff;"
          : ""
      }">${m.label}</button>
    `
  ).join("");

  const scrollStyle = "max-height:165px; overflow-y:auto; padding-right:4px;";
  const fundScrollStyle = "max-height:330px; overflow-y:auto; padding-right:4px;";
  const showingSpent = !!state.finance.showSpentVault;

  container.innerHTML = `
    <div class="fin-card glass" style="grid-column: 1 / -1; padding:12px 16px;">
      <div style="display:flex; flex-wrap:wrap; align-items:center; justify-content:space-between; gap:10px;">
        <span style="font-size:0.8rem; font-weight:700; color:var(--neon-cyan); letter-spacing:0.6px;">📅 МЕСЯЦ УЧЕТА:</span>
        <div style="display:flex; flex-wrap:wrap; gap:6px;">${monthButtonsHtml}</div>
      </div>
    </div>

    <div class="fin-card glass">
      <div style="display:flex; justify-content:space-between; align-items:center; margin-bottom:10px; gap:8px;">
        <h3 style="margin:0; font-size:0.96rem;">💰 Поступления: ${incTotal.toLocaleString()} ₽</h3>
        <button class="btn-neon" data-add-fin="income" style="padding:4px 9px; font-size:0.74rem;">+ Пополнение</button>
      </div>
      <div class="fin-scroll-list" style="${scrollStyle}">
        ${renderFinColumnRows(md.income, "income")}
      </div>
    </div>

    <div class="fin-card glass">
      <div style="display:flex; justify-content:space-between; align-items:center; margin-bottom:10px; gap:8px;">
        <h3 style="margin:0; font-size:0.96rem; color:var(--neon-pink);">🏛️ Расходы основные: ${basicTotal.toLocaleString()} ₽</h3>
        <button class="btn-ghost" data-add-fin="basicExp" style="padding:4px 9px; font-size:0.74rem; border-color:rgba(255,77,148,0.45);">+ Основная</button>
      </div>
      <div class="fin-scroll-list" style="${scrollStyle}">
        ${renderFinColumnRows(md.basicExp, "basicExp")}
      </div>
    </div>

    <div class="fin-card glass">
      <div style="display:flex; justify-content:space-between; align-items:center; margin-bottom:10px; gap:8px;">
        <h3 style="margin:0; font-size:0.96rem; color:var(--neon-gold);">🧾 Расходы вторичные: ${secTotal.toLocaleString()} ₽</h3>
        <button class="btn-ghost" data-add-fin="secExp" style="padding:4px 9px; font-size:0.74rem; border-color:rgba(255,184,0,0.45);">+ Вторичная</button>
      </div>
      <div class="fin-scroll-list" style="${scrollStyle}">
        ${renderFinColumnRows(md.secExp, "secExp")}
      </div>
    </div>

    <div style="grid-column: 1 / -1; display:grid; grid-template-columns: repeat(auto-fit, minmax(310px, 1fr)); gap:16px;">
      <div class="fin-card glass" style="border-color:${showingSpent ? "rgba(255,77,148,0.45)" : "rgba(0,240,255,0.4)"};">
        <div style="display:flex; flex-wrap:wrap; justify-content:space-between; align-items:center; gap:8px; margin-bottom:10px;">
          <h3 style="margin:0; font-size:0.96rem; color:${showingSpent ? "var(--neon-pink)" : "var(--neon-cyan)"};">
            ${showingSpent ? `💸 Потраченные вложения: ${vaultSpentMonth.toLocaleString()} ₽` : `🏦 Отложенные: ${vaultSavedMonth.toLocaleString()} ₽`}
          </h3>
          <div style="display:flex; gap:6px;">
            <button class="btn-neon" data-add-fin="${showingSpent ? "vaultSpent" : "vaultSaved"}" style="padding:4px 9px; font-size:0.74rem;">
              ${showingSpent ? "+ Трата вложений" : "+ Отложить"}
            </button>
            <button class="btn-ghost" id="flip-vault-btn" style="padding:4px 9px; font-size:0.74rem; border-color:var(--neon-gold); color:var(--neon-gold);">
              ${showingSpent ? "⇄ К отложенным" : "⇄ Потраченные вложения"}
            </button>
          </div>
        </div>
        <div class="fin-scroll-list" style="${scrollStyle}">
          ${showingSpent ? renderFinColumnRows(md.vaultSpent, "vaultSpent") : renderFinColumnRows(md.vaultSaved, "vaultSaved")}
        </div>
        <div style="display:flex; justify-content:space-between; font-size:0.76rem; color:var(--text-dim); margin-top:8px; padding-top:6px; border-top:1px solid rgba(255,255,255,0.06);">
          <span>Отложено за месяц: <b style="color:var(--neon-cyan)">${vaultSavedMonth.toLocaleString()} ₽</b></span>
          <span>Потрачено вложений: <b style="color:var(--neon-pink)">${vaultSpentMonth.toLocaleString()} ₽</b></span>
        </div>
      </div>

      <div class="fin-card glass" style="border-color:rgba(0,255,157,0.4); display:flex; flex-direction:column; justify-content:space-between;">
        <div>
          <div style="font-size:0.75rem; color:var(--text-dim); letter-spacing:0.6px; margin-bottom:4px;">СВОДНЫЙ ОСТАТОК ЗА ${curMonthObj.label.toUpperCase()}</div>
          <div style="font-size:0.8rem; color:var(--text-main); line-height:1.4; margin-bottom:10px;">
            Поступления: <b>${incTotal.toLocaleString()} ₽</b> − Расходы: <b>${(basicTotal + secTotal).toLocaleString()} ₽</b> − Отложено: <b>${vaultSavedMonth.toLocaleString()} ₽</b> − Оплачено в фонды: <b>${fundsPaidAll.toLocaleString()} ₽</b>
          </div>
          <div style="font-size:0.72rem; color:var(--text-dim);">СВОБОДНЫЙ ОСТАТОК</div>
          <div style="font-size:1.75rem; font-weight:800; color:${monthFree >= 0 ? "var(--neon-green)" : "var(--neon-red)"}; margin-bottom:10px;">
            ${monthFree.toLocaleString()} ₽
          </div>
        </div>

        <div>
          <button class="btn-ghost" id="toggle-alltime-btn" style="width:100%; border-color:rgba(0,240,255,0.45); color:var(--neon-cyan); font-size:0.8rem;">
            ${state.finance.showAllTime ? "▲ Скрыть итоги за всё время" : "📊 Показать доходы и расходы за всё время"}
          </button>
          ${
            state.finance.showAllTime
              ? `<div style="margin-top:10px; padding-top:10px; border-top:1px solid rgba(255,255,255,0.1); display:grid; grid-template-columns:repeat(2, 1fr); gap:8px; font-size:0.78rem;">
                  <div><span style="color:var(--text-dim)">Все поступления:</span><br><b style="color:var(--neon-green)">+${allInc.toLocaleString()} ₽</b></div>
                  <div><span style="color:var(--text-dim)">Все расходы + фонды:</span><br><b style="color:var(--neon-pink)">-${(allExp + fundsPaidAll).toLocaleString()} ₽</b></div>
                  <div><span style="color:var(--text-dim)">Чистые отложенные:</span><br><b style="color:var(--neon-cyan)">${(allVaultSaved - allVaultSpent).toLocaleString()} ₽</b></div>
                  <div><span style="color:var(--text-dim)">Общий остаток:</span><br><b style="color:${allTimeFree >= 0 ? "var(--neon-green)" : "var(--neon-red)"}">${allTimeFree.toLocaleString()} ₽</b></div>
                </div>`
              : ""
          }
        </div>
      </div>
    </div>

    <div style="grid-column: 1 / -1; display:grid; grid-template-columns: repeat(auto-fit, minmax(310px, 1fr)); gap:16px;">
      <div class="fin-card glass" style="border-color:rgba(0,240,255,0.35);">
        <div style="display:flex; justify-content:space-between; align-items:center; gap:8px; margin-bottom:8px;">
          <div>
            <h3 style="margin:0; font-size:0.98rem;">🇰🇿 Целевые фонды: Казахстан</h3>
            <div style="font-size:0.75rem; color:var(--text-dim); margin-top:2px;">
              Оплачено: <b style="color:var(--neon-green)">${rkSpentTotal.toLocaleString()} ₽</b> из <b>${rkTargetTotal.toLocaleString()} ₽</b>
            </div>
          </div>
          <button class="btn-neon" data-add-fund="rkFunds" style="padding:5px 10px; font-size:0.75rem;">+ Статья РК</button>
        </div>
        <div class="fin-scroll-list" style="${fundScrollStyle}">
          ${renderFundItemsHtml(state.finance.rkFunds, "rkFunds")}
        </div>
      </div>

      <div class="fin-card glass" style="border-color:rgba(255,77,148,0.35);">
        <div style="display:flex; justify-content:space-between; align-items:center; gap:8px; margin-bottom:8px;">
          <div>
            <h3 style="margin:0; font-size:0.98rem; color:var(--neon-pink);">🇺🇸 Целевые фонды: США (Финальный горизонт)</h3>
            <div style="font-size:0.75rem; color:var(--text-dim); margin-top:2px;">
              Оплачено: <b style="color:var(--neon-green)">${usSpentTotal.toLocaleString()} ₽</b> из <b>${usTargetTotal.toLocaleString()} ₽</b>
            </div>
          </div>
          <button class="btn-neon" data-add-fund="usFunds" style="padding:5px 10px; font-size:0.75rem;">+ Статья США</button>
        </div>
        <div class="fin-scroll-list" style="${fundScrollStyle}">
          ${renderFundItemsHtml(state.finance.usFunds, "usFunds")}
        </div>
      </div>
    </div>
  `;

  document.querySelectorAll("[data-sel-month]").forEach((btn) => {
    btn.onclick = () => {
      state.finance.selectedMonth = btn.getAttribute("data-sel-month");
      playBeep(520, 0.06);
      scheduleSave();
      renderFinance();
    };
  });

  document.querySelectorAll("[data-fin-list]").forEach((inp) => {
    inp.onchange = (e) => {
      const listKey = inp.getAttribute("data-fin-list");
      const idx = Number(inp.getAttribute("data-fin-idx"));
      if (md[listKey] && md[listKey][idx]) {
        md[listKey][idx].val = Number(e.target.value) || 0;
        playBeep(500, 0.08);
        scheduleSave();
        renderFinance();
      }
    };
  });

  document.querySelectorAll("[data-add-fin]").forEach((btn) => {
    btn.onclick = () => {
      const listKey = btn.getAttribute("data-add-fin");
      const prompts = {
        income: "Название поступления (например: Премия или Подработка):",
        basicExp: "Название основного расхода (например: Оплата ЖКХ):",
        secExp: "Название вторичной траты (например: Продукты или Такси):",
        vaultSaved: "На что откладываешь (например: На переезд в Актау):",
        vaultSpent: "На что потратил вложения (например: Оплата загранпаспорта):"
      };
      const label = prompt(prompts[listKey] || "Название:");
      if (!label || !label.trim()) return;
      const sumRaw = prompt("Сумма в рублях (₽):", "0");
      const val = Number(sumRaw) || 0;
      md[listKey].push({ id: `${listKey}_${Date.now()}`, label: label.trim(), val });
      playBeep(620, 0.12);
      scheduleSave();
      renderFinance();
    };
  });

  document.querySelectorAll("[data-fin-del]").forEach((btn) => {
    btn.onclick = () => {
      const listKey = btn.getAttribute("data-fin-del");
      const idx = Number(btn.getAttribute("data-fin-idx"));
      if (md[listKey]) {
        md[listKey].splice(idx, 1);
        playBeep(360, 0.09);
        scheduleSave();
        renderFinance();
      }
    };
  });

  const flipBtn = document.getElementById("flip-vault-btn");
  if (flipBtn) {
    flipBtn.onclick = () => {
      state.finance.showSpentVault = !state.finance.showSpentVault;
      playBeep(560, 0.08);
      scheduleSave();
      renderFinance();
    };
  }

  const allTimeBtn = document.getElementById("toggle-alltime-btn");
  if (allTimeBtn) {
    allTimeBtn.onclick = () => {
      state.finance.showAllTime = !state.finance.showAllTime;
      playBeep(560, 0.08);
      scheduleSave();
      renderFinance();
    };
  }

  document.querySelectorAll("[data-fund-field]").forEach((inp) => {
    inp.onchange = (e) => {
      const countryKey = inp.getAttribute("data-fund-country");
      const field = inp.getAttribute("data-fund-field");
      const idx = Number(inp.getAttribute("data-fund-idx"));
      const list = state.finance[countryKey];
      if (list && list[idx]) {
        list[idx][field] = Math.max(0, Number(e.target.value) || 0);
        playBeep(520, 0.08);
        scheduleSave();
        renderFinance();
      }
    };
  });

  document.querySelectorAll("[data-fund-pay]").forEach((btn) => {
    btn.onclick = () => {
      const countryKey = btn.getAttribute("data-fund-country") || btn.getAttribute("data-fund-pay");
      const idx = Number(btn.getAttribute("data-fund-idx"));
      const list = state.finance[countryKey];
      if (list && list[idx]) {
        const item = list[idx];
        item.saved = item.saved >= item.target ? 0 : item.target;
        playBeep(item.saved > 0 ? 680 : 380, 0.14);
        scheduleSave();
        renderFinance();
      }
    };
  });

  document.querySelectorAll("[data-fund-del]").forEach((btn) => {
    btn.onclick = () => {
      const countryKey = btn.getAttribute("data-fund-del");
      const idx = Number(btn.getAttribute("data-fund-idx"));
      const list = state.finance[countryKey];
      if (list) {
        list.splice(idx, 1);
        playBeep(360, 0.09);
        scheduleSave();
        renderFinance();
      }
    };
  });

  document.querySelectorAll("[data-add-fund]").forEach((btn) => {
    btn.onclick = () => {
      const countryKey = btn.getAttribute("data-add-fund");
      const label = prompt("Название новой целевой статьи:");
      if (!label || !label.trim()) return;
      const targetRaw = prompt("Целевая стоимость в рублях (₽):", "10000");
      const target = Math.max(1, Number(targetRaw) || 10000);
      state.finance[countryKey].push({
        id: `${countryKey}_${Date.now()}`,
        label: label.trim(),
        target,
        saved: 0
      });
      playBeep(640, 0.12);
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
