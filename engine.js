let state = {
  progress: {},
  activeFallbacks: {},
  finance: {
    selectedMonth: "2026-12",
    months: {},
    kzFunds: [],
    usFunds: []
  },
  sound: true,
  collapsed: {},
  showAllTime: false,
  savedFlipped: false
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

const DEFAULT_KZ_FUNDS = [
  { id: "kz_1", label: "Второй загранпаспорт РФ на 10 лет (госпошлина)", target: 6000, saved: 0 },
  { id: "kz_2", label: "Медсправка 075/у, прививки, анализы и фото 3×4", target: 4500, saved: 0 },
  { id: "kz_3", label: "Нотариальные копии и перевод печатей для вуза РК", target: 4000, saved: 0 },
  { id: "kz_4", label: "Нотариальные расходы по сделке с долей и ЕГРН", target: 25000, saved: 0 },
  { id: "kz_5", label: "Билет Тюмень → Актау + багаж и трансфер", target: 24000, saved: 0 },
  { id: "kz_6", label: "Аренда жилья в Актау на 1-й мес. + депозит", target: 55000, saved: 0 },
  { id: "kz_7", label: "Нострификация диплома СПО через ЦОН РК", target: 7000, saved: 0 },
  { id: "kz_8", label: "Оплата 1-го года обучения в Yessenov University", target: 185000, saved: 0 },
  { id: "kz_9", label: "Оформление РВП, дактилоскопия, ДМС и Kaspi", target: 12000, saved: 0 },
  { id: "kz_10", label: "Подтверждение морского диплома, УЛМ и ПДНВ в РК", target: 45000, saved: 0 },
  { id: "kz_11", label: "Неприкосновенный резерв на 2–3 мес. жизни в Актау", target: 130000, saved: 0 }
];

const DEFAULT_US_FUNDS = [
  { id: "us_1", label: "Официальный сертификат Marlins English Test", target: 15000, saved: 0 },
  { id: "us_2", label: "Транзитно-экипажная виза США C1/D (сбор и выезд)", target: 45000, saved: 0 },
  { id: "us_3", label: "Международная медкомиссия ENG1 и пакет STCW", target: 50000, saved: 0 },
  { id: "us_4", label: "Эвалюация диплома механика в США (WES / ECE)", target: 35000, saved: 0 },
  { id: "us_5", label: "Инженерный экзамен / лицензирование (NCEES FE / USCG)", target: 60000, saved: 0 },
  { id: "us_6", label: "Иммиграционный кейс EB-2 NIW / O-1 (юрист и подача)", target: 250000, saved: 0 },
  { id: "us_7", label: "Консульский сбор иммиграционной визы и медосмотр", target: 85000, saved: 0 },
  { id: "us_8", label: "Перелет в США, страховка и жилье на 2 месяца", target: 320000, saved: 0 },
  { id: "us_9", label: "Валютная подушка на первые 3 месяца адаптации в США", target: 450000, saved: 0 }
];

let supabaseClient = null;
let saveTimer = null;

function ensureFinanceStructure() {
  if (!state.finance) state.finance = {};
  if (!state.finance.selectedMonth) state.finance.selectedMonth = "2026-12";
  if (!state.finance.months) state.finance.months = {};

  DEFAULT_MONTHS.forEach((m) => {
    if (!state.finance.months[m.id]) {
      state.finance.months[m.id] = {
        income: m.id === "2026-12"
          ? [
              { id: "inc_1", label: "Аванс Пятёрочка (28.12)", val: 16800 },
              { id: "inc_2", label: "Расчет Пятёрочка + больничный (13.01)", val: 21500 },
              { id: "inc_3", label: "Зарплата на новом месте", val: 0 },
              { id: "inc_4", label: "Продажа доли квартиры (3/4 или 1/2)", val: 0 }
            ]
          : [
              { id: "inc_m1", label: "Зарплата (аванс + расчет)", val: 0 },
              { id: "inc_m2", label: "Подработка / прочие поступления", val: 0 }
            ],
        primaryExp: [
          { id: "pexp_1", label: "Ипотека родителей (обязательно 25 000 ₽)", val: 0 },
          { id: "pexp_2", label: "Квартирный долг (твой 4 400 ₽ + ЖКУ)", val: 0 }
        ],
        secondaryExp: [
          { id: "sexp_1", label: "Интернет и подписки (ориентир 3 300 ₽)", val: 0 },
          { id: "sexp_2", label: "Теплые вещи и обувь (разово 12 500 ₽)", val: 0 },
          { id: "sexp_3", label: "Еда, проезд, быт (ориентир 12 000 ₽)", val: 0 },
          { id: "sexp_4", label: "Мелкие траты (чай, сладкое, такси 4 000 ₽)", val: 0 }
        ],
        savedDeposits: [],
        spentSavings: []
      };
    } else {
      const md = state.finance.months[m.id];
      if (!Array.isArray(md.income)) md.income = [];
      if (!Array.isArray(md.primaryExp)) md.primaryExp = [];
      if (!Array.isArray(md.secondaryExp)) md.secondaryExp = [];
      if (!Array.isArray(md.savedDeposits)) md.savedDeposits = [];
      if (!Array.isArray(md.spentSavings)) md.spentSavings = [];
    }
  });

  if (!Array.isArray(state.finance.kzFunds) || state.finance.kzFunds.length === 0) {
    state.finance.kzFunds = JSON.parse(JSON.stringify(DEFAULT_KZ_FUNDS));
  }
  if (!Array.isArray(state.finance.usFunds) || state.finance.usFunds.length === 0) {
    state.finance.usFunds = JSON.parse(JSON.stringify(DEFAULT_US_FUNDS));
  }
}

function initSupabase() {
  try {
    if (window.supabase && typeof SUPABASE_CONFIG !== "undefined" && SUPABASE_CONFIG.url && SUPABASE_CONFIG.anonKey) {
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
    const osc1 = ctx.createOscillator();
    const osc2 = ctx.createOscillator();
    const gain = ctx.createGain();
    osc1.type = "triangle";
    osc2.type = "sine";
    osc1.frequency.setValueAtTime(freq, ctx.currentTime);
    osc1.frequency.exponentialRampToValueAtTime(freq * 1.5, ctx.currentTime + duration);
    osc2.frequency.setValueAtTime(freq * 0.5, ctx.currentTime);
    gain.gain.setValueAtTime(0.18, ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + duration);
    osc1.connect(gain);
    osc2.connect(gain);
    gain.connect(ctx.destination);
    osc1.start();
    osc2.start();
    osc1.stop(ctx.currentTime + duration);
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
  ensureFinanceStructure();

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
        if (badge) {
          badge.textContent = "● CLOUD SYNC OK";
          badge.classList.remove("offline");
        }
      } else if (!error) {
        await pushToCloud();
      } else if (badge) {
        badge.textContent = "● LOCAL MODE";
        badge.classList.add("offline");
      }
    } catch (e) {
      if (badge) {
        badge.textContent = "● LOCAL MODE";
        badge.classList.add("offline");
      }
    }
  } else if (badge) {
    badge.textContent = "● LOCAL MODE";
    badge.classList.add("offline");
  }
}

async function pushToCloud() {
  localStorage.setItem("aktau_tracker_v1", JSON.stringify(state));
  if (!supabaseClient) return;
  const badge = document.getElementById("sync-status");
  if (badge) badge.textContent = "↻ SYNCING...";
  try {
    const { error } = await supabaseClient
      .from("tracker_state")
      .upsert({ id: "nikita_main", payload: state, updated_at: new Date().toISOString() });
    if (badge) {
      if (!error) {
        badge.textContent = "● CLOUD SYNC OK";
        badge.classList.remove("offline");
      } else {
        badge.textContent = "● SYNC ERROR";
        badge.classList.add("offline");
      }
    }
  } catch (e) {
    if (badge) {
      badge.textContent = "● OFFLINE SAVED";
      badge.classList.add("offline");
    }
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
  if (ring) {
    const circumference = 477.5;
    ring.style.strokeDashoffset = circumference - (pct / 100) * circumference;
    ring.style.stroke = color;
    ring.style.filter = `drop-shadow(0 0 10px ${color})`;
  }

  const pctText = document.getElementById("main-percent");
  if (pctText) {
    pctText.textContent = `${pct.toFixed(1)}%`;
    pctText.style.color = color;
  }

  const stageEl = document.getElementById("evolution-stage");
  if (stageEl) {
    stageEl.textContent = getStageLabel(pct);
    stageEl.style.color = color;
  }

  const counterEl = document.getElementById("tasks-counter");
  if (counterEl) counterEl.textContent = `${metrics.completedTasks} / ${metrics.totalTasks}`;

  const fbLabel = document.getElementById("active-fallback-label");
  if (fbLabel) {
    fbLabel.textContent =
      metrics.activeFbNames.length > 0 ? metrics.activeFbNames.join(" + ") : "Основной план (3/4 + 1M ₽)";
  }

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
  if (!container) return;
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
  if (!fbContainer) return;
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

function renderFinance() {
  ensureFinanceStructure();
  const container = document.getElementById("finance-container");
  if (!container) return;

  const curMonthId = state.finance.selectedMonth;
  const curMonthObj = DEFAULT_MONTHS.find((m) => m.id === curMonthId) || DEFAULT_MONTHS[0];
  const md = state.finance.months[curMonthId];

  const sumArr = (arr) => arr.reduce((acc, x) => acc + (Number(x.val) || 0), 0);
  const incTotal = sumArr(md.income);
  const primTotal = sumArr(md.primaryExp);
  const secTotal = sumArr(md.secondaryExp);
  const savedTotal = sumArr(md.savedDeposits);
  const spentSavedTotal = sumArr(md.spentSavings);

  const kzPaidTotal = state.finance.kzFunds.reduce((acc, x) => acc + (Number(x.saved) || 0), 0);
  const usPaidTotal = state.finance.usFunds.reduce((acc, x) => acc + (Number(x.saved) || 0), 0);
  const fundsPaidTotal = kzPaidTotal + usPaidTotal;

  let allInc = 0, allPrim = 0, allSec = 0, allSaved = 0, allSpentSaved = 0;
  Object.values(state.finance.months).forEach((m) => {
    allInc += sumArr(m.income || []);
    allPrim += sumArr(m.primaryExp || []);
    allSec += sumArr(m.secondaryExp || []);
    allSaved += sumArr(m.savedDeposits || []);
    allSpentSaved += sumArr(m.spentSavings || []);
  });

  const monthFree = incTotal - primTotal - secTotal - savedTotal - fundsPaidTotal;
  const allTimeFree = allInc - allPrim - allSec - allSaved - fundsPaidTotal;

  const scrollBoxStyle = "max-height: 155px; overflow-y: auto; padding-right: 4px;";

  const renderMonthRows = (arr, listKey) => {
    if (!arr.length) {
      return `<div style="font-size:0.8rem; color:var(--text-dim); padding:10px 0;">Пока пусто. Нажми кнопку сверху, чтобы добавить запись.</div>`;
    }
    return arr
      .map(
        (item, idx) => `
      <div class="fin-row">
        <input type="text" class="fin-label-inp" data-m-list="${listKey}" data-m-idx="${idx}" value="${item.label.replace(/"/g, "&quot;")}" style="flex:1; background:transparent; border:1px solid transparent; color:var(--text-main); font-size:0.85rem; padding:3px 5px; border-radius:6px;" />
        <input type="number" class="fin-input" data-m-val="${listKey}" data-m-idx="${idx}" value="${item.val}" style="width:92px;" />
        <button class="btn-ghost" data-m-del="${listKey}" data-m-idx="${idx}" style="padding:4px 8px; color:var(--neon-red); border-color:rgba(255,42,85,0.35);" title="Удалить">✕</button>
      </div>
    `
      )
      .join("");
  };

  const renderFundRows = (arr, fundKey) => {
    if (!arr.length) {
      return `<div style="font-size:0.8rem; color:var(--text-dim); padding:10px 0;">Список пуст.</div>`;
    }
    return arr
      .map((item, idx) => {
        const target = Math.max(1, Number(item.target) || 1);
        const saved = Number(item.saved) || 0;
        const pct = Math.min(100, (saved / target) * 100);
        const color = getColorByPercent(pct);
        const isClosed = saved >= target;
        return `
        <div style="padding:9px 0; border-bottom:1px solid rgba(255,255,255,0.06);">
          <div style="display:flex; align-items:center; gap:6px; margin-bottom:5px;">
            <input type="text" data-f-label="${fundKey}" data-f-idx="${idx}" value="${item.label.replace(/"/g, "&quot;")}" style="flex:1; background:transparent; border:1px solid transparent; color:var(--text-main); font-size:0.84rem; font-weight:600; padding:2px 4px;" />
            <button class="btn-done" data-f-close="${fundKey}" data-f-idx="${idx}" style="padding:3px 7px; font-size:0.72rem;">${isClosed ? "✓ Оплачено" : "Закрыть"}</button>
            <button class="btn-ghost" data-f-del="${fundKey}" data-f-idx="${idx}" style="padding:3px 7px; color:var(--neon-red); border-color:rgba(255,42,85,0.35);">✕</button>
          </div>
          <div style="display:flex; align-items:center; justify-content:space-between; gap:6px; font-size:0.75rem; color:var(--text-dim);">
            <span>Внесено: <input type="number" class="fin-input" data-f-saved="${fundKey}" data-f-idx="${idx}" value="${saved}" style="width:84px; padding:3px 6px; font-size:0.78rem;" /> ₽</span>
            <span>Цена: <input type="number" class="fin-input" data-f-target="${fundKey}" data-f-idx="${idx}" value="${target}" style="width:84px; padding:3px 6px; font-size:0.78rem;" /> ₽</span>
            <span style="color:${color}; font-weight:700;">${pct.toFixed(0)}%</span>
          </div>
          <div class="progress-bar-bg">
            <div class="progress-bar-fill" style="width:${pct}%; background:${color};"></div>
          </div>
        </div>
      `;
      })
      .join("");
  };

  const monthPills = DEFAULT_MONTHS.map(
    (m) => `
    <button class="btn-ghost ${m.id === curMonthId ? "btn-neon" : ""}" data-select-month="${m.id}" style="padding:6px 12px; font-size:0.8rem;">
      ${m.label}
    </button>
  `
  ).join("");

  container.innerHTML = `
    <div class="fin-card glass" style="grid-column: 1 / -1; padding:12px 16px;">
      <div style="display:flex; flex-wrap:wrap; align-items:center; justify-content:space-between; gap:10px;">
        <span style="font-size:0.82rem; font-weight:700; color:var(--neon-cyan);">📅 ВЫБОР МЕСЯЦА УЧЕТА:</span>
        <div style="display:flex; flex-wrap:wrap; gap:6px;">${monthPills}</div>
      </div>
    </div>

    <div class="fin-card glass">
      <div style="display:flex; justify-content:space-between; align-items:center; margin-bottom:10px;">
        <h3 style="margin:0; color:var(--neon-gold);">💰 Поступления: ${incTotal.toLocaleString()} ₽</h3>
        <button class="btn-ghost" data-add-m="income" style="padding:4px 9px; font-size:0.75rem;">+ Пополнение</button>
      </div>
      <div style="${scrollBoxStyle}">${renderMonthRows(md.income, "income")}</div>
    </div>

    <div class="fin-card glass">
      <div style="display:flex; justify-content:space-between; align-items:center; margin-bottom:10px;">
        <h3 style="margin:0; color:var(--neon-pink);">🏛️ Расходы основные: ${primTotal.toLocaleString()} ₽</h3>
        <button class="btn-ghost" data-add-m="primaryExp" style="padding:4px 9px; font-size:0.75rem;">+ Основная</button>
      </div>
      <div style="${scrollBoxStyle}">${renderMonthRows(md.primaryExp, "primaryExp")}</div>
    </div>

    <div class="fin-card glass">
      <div style="display:flex; justify-content:space-between; align-items:center; margin-bottom:10px;">
        <h3 style="margin:0; color:var(--neon-cyan);">🧾 Расходы вторичные: ${secTotal.toLocaleString()} ₽</h3>
        <button class="btn-ghost" data-add-m="secondaryExp" style="padding:4px 9px; font-size:0.75rem;">+ Вторичная</button>
      </div>
      <div style="${scrollBoxStyle}">${renderMonthRows(md.secondaryExp, "secondaryExp")}</div>
    </div>

    <div style="grid-column: 1 / -1; display:grid; grid-template-columns: repeat(auto-fit, minmax(320px, 1fr)); gap:16px;">
      <div class="fin-card glass">
        <div style="display:flex; flex-wrap:wrap; justify-content:space-between; align-items:center; gap:8px; margin-bottom:10px;">
          <h3 style="margin:0; color:${state.savedFlipped ? "var(--neon-gold)" : "var(--neon-cyan)"};">
            ${state.savedFlipped ? `💸 Потраченные вложения: ${spentSavedTotal.toLocaleString()} ₽` : `🏦 Отложенные: ${savedTotal.toLocaleString()} ₽`}
          </h3>
          <div style="display:flex; gap:6px;">
            <button class="btn-ghost" data-add-m="${state.savedFlipped ? "spentSavings" : "savedDeposits"}" style="padding:4px 9px; font-size:0.75rem;">
              ${state.savedFlipped ? "+ Трата вложений" : "+ Отложить"}
            </button>
            <button class="btn-neon" id="flip-saved-btn" style="padding:4px 9px; font-size:0.75rem;">
              ${state.savedFlipped ? "⇄ К отложенным" : "⇄ Потраченные вложения"}
            </button>
          </div>
        </div>
        <div style="${scrollBoxStyle}">
          ${state.savedFlipped ? renderMonthRows(md.spentSavings, "spentSavings") : renderMonthRows(md.savedDeposits, "savedDeposits")}
        </div>
        <div style="display:flex; justify-content:space-between; font-size:0.76rem; color:var(--text-dim); margin-top:8px; padding-top:6px; border-top:1px solid rgba(255,255,255,0.06);">
          <span>Отложено за месяц: <b style="color:var(--neon-cyan)">${savedTotal.toLocaleString()} ₽</b></span>
          <span>Потрачено вложений: <b style="color:var(--neon-gold)">${spentSavedTotal.toLocaleString()} ₽</b></span>
        </div>
      </div>

      <div class="fin-card glass" style="display:flex; flex-direction:column; justify-content:space-between;">
        <div>
          <div style="font-size:0.74rem; color:var(--text-dim); letter-spacing:0.8px;">СВОДНЫЙ ОСТАТОК ЗА ${curMonthObj.label.toUpperCase()}</div>
          <div style="font-size:0.8rem; color:var(--text-dim); margin:4px 0 8px;">
            Поступления: <b style="color:#fff">${incTotal.toLocaleString()} ₽</b> − Расходы: <b style="color:#fff">${(primTotal + secTotal).toLocaleString()} ₽</b> − Отложено: <b style="color:#fff">${savedTotal.toLocaleString()} ₽</b> − Фонды: <b style="color:#fff">${fundsPaidTotal.toLocaleString()} ₽</b>
          </div>
          <div style="font-size:0.75rem; color:var(--text-dim);">СВОБОДНЫЙ ОСТАТОК НА РУКАХ</div>
          <div style="font-size:1.85rem; font-weight:800; color:${monthFree >= 0 ? "var(--neon-green)" : "var(--neon-red)"}; margin-top:2px;">
            ${monthFree.toLocaleString()} ₽
          </div>
        </div>
        <div style="margin-top:12px;">
          <button class="btn-neon" id="toggle-all-time-btn" style="width:100%;">
            ${state.showAllTime ? "▲ Скрыть итоги за всё время" : "📊 Показать доходы и расходы за всё время"}
          </button>
          ${
            state.showAllTime
              ? `<div style="margin-top:10px; padding:10px; border-radius:10px; background:rgba(0,0,0,0.32); border:1px solid rgba(0,240,255,0.25); font-size:0.82rem; display:grid; gap:4px;">
                  <div>Всего поступлений: <b style="color:var(--neon-gold)">${allInc.toLocaleString()} ₽</b></div>
                  <div>Всего расходов (осн. + втор.): <b style="color:var(--neon-pink)">${(allPrim + allSec).toLocaleString()} ₽</b></div>
                  <div>Чистые отложенные (минус потраченное): <b style="color:var(--neon-cyan)">${(allSaved - allSpentSaved).toLocaleString()} ₽</b></div>
                  <div>Оплачено в целевые фонды (РК + США): <b style="color:#fff">${fundsPaidTotal.toLocaleString()} ₽</b></div>
                  <div style="padding-top:4px; border-top:1px solid rgba(255,255,255,0.1);">Общий свободный остаток: <b style="color:${allTimeFree >= 0 ? "var(--neon-green)" : "var(--neon-red)"}">${allTimeFree.toLocaleString()} ₽</b></div>
                </div>`
              : ""
          }
        </div>
      </div>
    </div>

    <div style="grid-column: 1 / -1; display:grid; grid-template-columns: repeat(auto-fit, minmax(320px, 1fr)); gap:16px;">
      <div class="fin-card glass">
        <div style="display:flex; justify-content:space-between; align-items:center; margin-bottom:10px;">
          <h3 style="margin:0; color:var(--neon-cyan);">🇰🇿 Целевые фонды: Казахстан (${kzPaidTotal.toLocaleString()} ₽)</h3>
          <button class="btn-ghost" data-add-fund="kzFunds" style="padding:4px 9px; font-size:0.75rem;">+ Статья РК</button>
        </div>
        <div style="max-height: 290px; overflow-y: auto; padding-right: 4px;">
          ${renderFundRows(state.finance.kzFunds, "kzFunds")}
        </div>
      </div>

      <div class="fin-card glass">
        <div style="display:flex; justify-content:space-between; align-items:center; margin-bottom:10px;">
          <h3 style="margin:0; color:var(--neon-pink);">🇺🇸 Целевые фонды: США (${usPaidTotal.toLocaleString()} ₽)</h3>
          <button class="btn-ghost" data-add-fund="usFunds" style="padding:4px 9px; font-size:0.75rem;">+ Статья США</button>
        </div>
        <div style="max-height: 290px; overflow-y: auto; padding-right: 4px;">
          ${renderFundRows(state.finance.usFunds, "usFunds")}
        </div>
      </div>
    </div>
  `;

  bindFinanceEvents();
}

function bindFinanceEvents() {
  const curMonthId = state.finance.selectedMonth;
  const md = state.finance.months[curMonthId];

  document.querySelectorAll("[data-select-month]").forEach((btn) => {
    btn.onclick = () => {
      state.finance.selectedMonth = btn.getAttribute("data-select-month");
      playBeep(520, 0.07);
      scheduleSave();
      renderFinance();
    };
  });

  document.querySelectorAll("[data-add-m]").forEach((btn) => {
    btn.onclick = () => {
      const listKey = btn.getAttribute("data-add-m");
      md[listKey].push({ id: `${listKey}_${Date.now()}`, label: "Новая запись", val: 0 });
      playBeep(580, 0.09);
      scheduleSave();
      renderFinance();
    };
  });

  document.querySelectorAll("[data-m-list]").forEach((inp) => {
    inp.onchange = (e) => {
      const listKey = inp.getAttribute("data-m-list");
      const idx = Number(inp.getAttribute("data-m-idx"));
      if (md[listKey][idx]) {
        md[listKey][idx].label = e.target.value;
        scheduleSave();
      }
    };
  });

  document.querySelectorAll("[data-m-val]").forEach((inp) => {
    inp.onchange = (e) => {
      const listKey = inp.getAttribute("data-m-val");
      const idx = Number(inp.getAttribute("data-m-idx"));
      if (md[listKey][idx]) {
        md[listKey][idx].val = Number(e.target.value) || 0;
        playBeep(500, 0.07);
        scheduleSave();
        renderFinance();
      }
    };
  });

  document.querySelectorAll("[data-m-del]").forEach((btn) => {
    btn.onclick = () => {
      const listKey = btn.getAttribute("data-m-del");
      const idx = Number(btn.getAttribute("data-m-idx"));
      md[listKey].splice(idx, 1);
      playBeep(360, 0.09);
      scheduleSave();
      renderFinance();
    };
  });

  const flipBtn = document.getElementById("flip-saved-btn");
  if (flipBtn) {
    flipBtn.onclick = () => {
      state.savedFlipped = !state.savedFlipped;
      playBeep(540, 0.08);
      scheduleSave();
      renderFinance();
    };
  }

  const allTimeBtn = document.getElementById("toggle-all-time-btn");
  if (allTimeBtn) {
    allTimeBtn.onclick = () => {
      state.showAllTime = !state.showAllTime;
      playBeep(500, 0.07);
      renderFinance();
    };
  }

  document.querySelectorAll("[data-add-fund]").forEach((btn) => {
    btn.onclick = () => {
      const fundKey = btn.getAttribute("data-add-fund");
      state.finance[fundKey].push({ id: `${fundKey}_${Date.now()}`, label: "Новая статья расходов", target: 10000, saved: 0 });
      playBeep(580, 0.09);
      scheduleSave();
      renderFinance();
    };
  });

  document.querySelectorAll("[data-f-label]").forEach((inp) => {
    inp.onchange = (e) => {
      const fundKey = inp.getAttribute("data-f-label");
      const idx = Number(inp.getAttribute("data-f-idx"));
      if (state.finance[fundKey][idx]) {
        state.finance[fundKey][idx].label = e.target.value;
        scheduleSave();
      }
    };
  });

  document.querySelectorAll("[data-f-saved]").forEach((inp) => {
    inp.onchange = (e) => {
      const fundKey = inp.getAttribute("data-f-saved");
      const idx = Number(inp.getAttribute("data-f-idx"));
      if (state.finance[fundKey][idx]) {
        state.finance[fundKey][idx].saved = Number(e.target.value) || 0;
        playBeep(520, 0.08);
        scheduleSave();
        renderFinance();
      }
    };
  });

  document.querySelectorAll("[data-f-target]").forEach((inp) => {
    inp.onchange = (e) => {
      const fundKey = inp.getAttribute("data-f-target");
      const idx = Number(inp.getAttribute("data-f-idx"));
      if (state.finance[fundKey][idx]) {
        state.finance[fundKey][idx].target = Math.max(1, Number(e.target.value) || 1);
        scheduleSave();
        renderFinance();
      }
    };
  });

  document.querySelectorAll("[data-f-close]").forEach((btn) => {
    btn.onclick = () => {
      const fundKey = btn.getAttribute("data-f-close");
      const idx = Number(btn.getAttribute("data-f-idx"));
      const item = state.finance[fundKey][idx];
      if (item) {
        item.saved = item.saved >= item.target ? 0 : item.target;
        playBeep(680, 0.16);
        scheduleSave();
        renderFinance();
      }
    };
  });

  document.querySelectorAll("[data-f-del]").forEach((btn) => {
    btn.onclick = () => {
      const fundKey = btn.getAttribute("data-f-del");
      const idx = Number(btn.getAttribute("data-f-idx"));
      state.finance[fundKey].splice(idx, 1);
      playBeep(360, 0.09);
      scheduleSave();
      renderFinance();
    };
  });
}

function renderRhythm() {
  const container = document.getElementById("rhythm-container");
  if (!container) return;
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
  if (!canvas) return;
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
  if (soundBtn) {
    soundBtn.textContent = state.sound ? "🔊 Звук: ВКЛ" : "🔇 Звук: ВЫКЛ";
    soundBtn.onclick = () => {
      state.sound = !state.sound;
      soundBtn.textContent = state.sound ? "🔊 Звук: ВКЛ" : "🔇 Звук: ВЫКЛ";
      if (state.sound) playBeep(600, 0.12);
      scheduleSave();
    };
  }

  const exportBtn = document.getElementById("export-ai-btn");
  if (exportBtn) {
    exportBtn.onclick = async () => {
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
      if (toast) {
        toast.classList.add("show");
        setTimeout(() => toast.classList.remove("show"), 2500);
      }
    };
  }
});
