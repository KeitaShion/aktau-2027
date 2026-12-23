let state = {
  progress: {},
  activeFallbacks: {},
  finance: {
    selectedMonth: "2026-12",
    months: {},
    hiddenBase: {},
    flippedSaved: false,
    showAllTime: false,
    expandedFunds: {},
    fundsKz: null,
    fundsUs: null
  },
  sound: true,
  collapsed: {}
};

const MONTH_LABELS = {
  "2026-12": "Декабрь 2026",
  "2027-01": "Январь 2027",
  "2027-02": "Февраль 2027",
  "2027-03": "Март 2027",
  "2027-04": "Апрель 2027",
  "2027-05": "Май 2027",
  "2027-06": "Июнь 2027",
  "2027-07": "Июль 2027"
};

const DEFAULT_KZ_FUNDS = [
  { id: "kz_1", label: "Второй загранпаспорт РФ на 10 лет (госпошлина)", target: 6000, saved: 0 },
  { id: "kz_2", label: "Медсправка 075/у, прививочный сертификат и фото 3×4", target: 4500, saved: 0 },
  { id: "kz_3", label: "Нотариальные копии и перевод печатей для вуза РК", target: 4000, saved: 0 },
  { id: "kz_4", label: "Суд по 1/4 мамы, нотариус и сделка по доле квартиры", target: 25000, saved: 0 },
  { id: "kz_5", label: "Билет Тюмень → Актау, багаж и трансфер до жилья", target: 24000, saved: 0 },
  {
    id: "kz_6",
    label: "Аренда жилья в Актау (средняя ~155 000 ₸ / ~34 000 ₽ в мес.)",
    target: 1320000,
    saved: 0,
    subitems: [
      { id: "kz_6_y1", label: "1-й год обучения (12 мес. × ~34 000 ₽ + депозит)", target: 440000, saved: 0 },
      { id: "kz_6_y2", label: "2-й год обучения (12 мес. × ~36 000 ₽ с индексацией)", target: 432000, saved: 0 },
      { id: "kz_6_y3", label: "3-й год обучения (12 мес. × ~37 000 ₽ с индексацией)", target: 448000, saved: 0 }
    ]
  },
  { id: "kz_7", label: "Нострификация диплома СПО через ЦОН в Казахстане", target: 7000, saved: 0 },
  {
    id: "kz_8",
    label: "Обучение в Yessenov University (СЭУ, база СПО, 3 года)",
    target: 585000,
    saved: 0,
    subitems: [
      { id: "kz_8_y1", label: "1-й курс (база СПО, ~840 000 ₸/год)", target: 185000, saved: 0 },
      { id: "kz_8_y2", label: "2-й курс (~885 000 ₸/год с индексацией)", target: 195000, saved: 0 },
      { id: "kz_8_y3", label: "3-й курс (выпускной, ~930 000 ₸/год)", target: 205000, saved: 0 }
    ]
  },
  { id: "kz_9", label: "Рабочее РВП, дактилоскопия, страховка ДМС и Kaspi.kz", target: 12000, saved: 0 },
  { id: "kz_10", label: "Подтверждение морских корочек ПДНВ и медкомиссия в РК", target: 45000, saved: 0 },
  { id: "kz_11", label: "Подушка безопасности в Актау на старт (еда, транспорт, быт)", target: 120000, saved: 0 }
];

const DEFAULT_US_FUNDS = [
  { id: "us_1", label: "Официальный сертификат Marlins English Test", target: 15000, saved: 0 },
  { id: "us_2", label: "Американская транзитно-экипажная виза C1/D (сбор и выезд)", target: 45000, saved: 0 },
  { id: "us_3", label: "Международная морская медкомиссия ENG1 и пакет STCW", target: 50000, saved: 0 },
  { id: "us_4", label: "Эвалюация диплома инженера-механика в США (WES / ECE)", target: 35000, saved: 0 },
  { id: "us_5", label: "Профессиональное лицензирование (NCEES FE Mechanical / USCG)", target: 60000, saved: 0 },
  { id: "us_6", label: "Иммиграционный кейс (адвокат и подача петиции EB-2 NIW / O-1)", target: 250000, saved: 0 },
  { id: "us_7", label: "Консульский сбор иммиграционной визы, медосмотр и переводы", target: 85000, saved: 0 },
  { id: "us_8", label: "Перелет в США, страховка и аренда + депозит за жилье (2 мес.)", target: 320000, saved: 0 },
  { id: "us_9", label: "Валютный резерв на первые 3 месяца адаптации в США", target: 450000, saved: 0 }
];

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

function ensureFinanceSchema() {
  if (!state.finance) state.finance = {};
  if (!state.finance.selectedMonth) state.finance.selectedMonth = "2026-12";
  if (!state.finance.months) state.finance.months = {};
  if (!state.finance.hiddenBase) state.finance.hiddenBase = {};
  if (!state.finance.expandedFunds) state.finance.expandedFunds = {};

  Object.keys(MONTH_LABELS).forEach((m) => {
    if (!state.finance.months[m]) {
      state.finance.months[m] = { income: [], primary: [], secondary: [], saved: [], spentSaved: [] };
    } else {
      const md = state.finance.months[m];
      md.income = md.income || [];
      md.primary = md.primary || [];
      md.secondary = md.secondary || [];
      md.saved = md.saved || [];
      md.spentSaved = md.spentSaved || [];
    }
  });

  if (!Array.isArray(state.finance.fundsKz) || state.finance.fundsKz.length === 0) {
    state.finance.fundsKz = JSON.parse(JSON.stringify(DEFAULT_KZ_FUNDS));
  } else {
    DEFAULT_KZ_FUNDS.forEach((defItem) => {
      if (defItem.subitems) {
        const existing = state.finance.fundsKz.find((x) => x.id === defItem.id);
        if (existing && (!Array.isArray(existing.subitems) || existing.subitems.length === 0)) {
          existing.label = defItem.label;
          existing.subitems = JSON.parse(JSON.stringify(defItem.subitems));
          existing.target = existing.subitems.reduce((acc, s) => acc + Number(s.target || 0), 0);
        }
      }
    });
  }

  if (!Array.isArray(state.finance.fundsUs) || state.finance.fundsUs.length === 0) {
    state.finance.fundsUs = JSON.parse(JSON.stringify(DEFAULT_US_FUNDS));
  }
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
        ensureFinanceSchema();
        localStorage.setItem("aktau_tracker_v1", JSON.stringify(state));
        badge.textContent = "● CLOUD SYNC OK";
        badge.classList.remove("offline");
      } else if (!error) {
        ensureFinanceSchema();
        await pushToCloud();
      } else {
        ensureFinanceSchema();
        badge.textContent = "● LOCAL MODE";
        badge.classList.add("offline");
      }
    } catch (e) {
      ensureFinanceSchema();
      badge.textContent = "● LOCAL MODE";
      badge.classList.add("offline");
    }
  } else {
    ensureFinanceSchema();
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

function getMonthRows(mKey, category) {
  const md = state.finance.months[mKey];
  const hidden = state.finance.hiddenBase[mKey] || {};
  let base = [];
  if (mKey === "2026-12") {
    if (category === "income") {
      base = [
        { id: "b_inc_1", label: "Аванс Пятёрочка (28.12)", val: 0 },
        { id: "b_inc_2", label: "Подработка / прочие поступления", val: 0 }
      ];
    } else if (category === "primary") {
      base = [
        { id: "b_pri_1", label: "Ипотека родителей (ориентир 25 000 ₽)", val: 0 },
        { id: "b_pri_2", label: "Квартирный долг (твой 4 400 ₽ + ЖКУ)", val: 0 }
      ];
    } else if (category === "secondary") {
      base = [
        { id: "b_sec_1", label: "Интернет и подписки (лимит 3 300 ₽)", val: 0 },
        { id: "b_sec_2", label: "Теплые вещи и обувь (лимит 12 500 ₽)", val: 0 },
        { id: "b_sec_3", label: "Еда, проезд, быт", val: 0 },
        { id: "b_sec_4", label: "Мелкие траты (чай, сладкое, такси)", val: 0 }
      ];
    }
  }
  const overrides = (md.baseOverrides && md.baseOverrides[category]) || {};
  const visibleBase = base
    .filter((b) => !hidden[b.id])
    .map((b) => ({
      id: b.id,
      label: b.label,
      val: overrides[b.id] !== undefined ? Number(overrides[b.id]) : b.val,
      isBase: true
    }));
  const custom = (md[category] || []).map((c) => ({ ...c, isBase: false }));
  return [...visibleBase, ...custom];
}

function calcAllTimeTotals() {
  let allInc = 0;
  let allPri = 0;
  let allSec = 0;
  let allSaved = 0;
  let allSpentSaved = 0;

  Object.keys(MONTH_LABELS).forEach((m) => {
    getMonthRows(m, "income").forEach((r) => (allInc += Number(r.val || 0)));
    getMonthRows(m, "primary").forEach((r) => (allPri += Number(r.val || 0)));
    getMonthRows(m, "secondary").forEach((r) => (allSec += Number(r.val || 0)));
    (state.finance.months[m].saved || []).forEach((r) => (allSaved += Number(r.val || 0)));
    (state.finance.months[m].spentSaved || []).forEach((r) => (allSpentSaved += Number(r.val || 0)));
  });

  let fundsSpentTotal = 0;
  (state.finance.fundsKz || []).forEach((f) => (fundsSpentTotal += Number(f.saved || 0)));
  (state.finance.fundsUs || []).forEach((f) => (fundsSpentTotal += Number(f.saved || 0)));

  return {
    allInc,
    allExp: allPri + allSec,
    allSaved,
    allSpentSaved,
    fundsSpentTotal,
    netFree: allInc - (allPri + allSec) - allSaved - fundsSpentTotal
  };
}

function renderFundBlock(title, listKey, addBtnText) {
  const items = state.finance[listKey] || [];
  let totalTarget = 0;
  let totalSaved = 0;
  items.forEach((it) => {
    if (Array.isArray(it.subitems) && it.subitems.length > 0) {
      it.target = it.subitems.reduce((acc, s) => acc + Number(s.target || 0), 0);
      it.saved = it.subitems.reduce((acc, s) => acc + Number(s.saved || 0), 0);
    }
    totalTarget += Number(it.target || 0);
    totalSaved += Number(it.saved || 0);
  });
  const totalPct = totalTarget > 0 ? Math.min(100, (totalSaved / totalTarget) * 100) : 0;
  const totalColor = getColorByPercent(totalPct);

  const rowsHtml = items
    .map((item, idx) => {
      const target = Number(item.target || 0);
      const saved = Number(item.saved || 0);
      const pct = target > 0 ? Math.min(100, (saved / target) * 100) : 0;
      const color = getColorByPercent(pct);
      const isPaid = target > 0 && saved >= target;
      const hasSubs = Array.isArray(item.subitems) && item.subitems.length > 0;
      const isExpanded = !!state.finance.expandedFunds[item.id];

      let subHtml = "";
      if (hasSubs && isExpanded) {
        subHtml = `
          <div style="margin-top:8px; padding:8px; background:rgba(0,240,255,0.05); border-left:2px solid var(--neon-cyan); border-radius:6px;">
            <div style="font-size:0.74rem; color:var(--neon-cyan); font-weight:700; margin-bottom:6px;">📅 Разбивка по годам обучения (средняя цена по Актау):</div>
            ${item.subitems
              .map((sub, sIdx) => {
                const sTgt = Number(sub.target || 0);
                const sSav = Number(sub.saved || 0);
                const sPaid = sTgt > 0 && sSav >= sTgt;
                return `
                  <div style="padding:5px 0; border-bottom:1px solid rgba(255,255,255,0.06);">
                    <div style="font-size:0.78rem; margin-bottom:4px;">${sub.label}</div>
                    <div style="display:flex; gap:6px; align-items:center; flex-wrap:wrap;">
                      <span style="font-size:0.72rem; color:var(--text-dim);">Внесено:</span>
                      <input type="number" class="fin-input" style="width:82px; padding:3px 5px; font-size:0.78rem;" data-sub-field="saved" data-fund-list="${listKey}" data-fund-idx="${idx}" data-sub-idx="${sIdx}" value="${sSav}" />
                      <span style="font-size:0.72rem; color:var(--text-dim);">Цена:</span>
                      <input type="number" class="fin-input" style="width:82px; padding:3px 5px; font-size:0.78rem;" data-sub-field="target" data-fund-list="${listKey}" data-fund-idx="${idx}" data-sub-idx="${sIdx}" value="${sTgt}" />
                      <button class="btn-done" style="padding:3px 7px; font-size:0.72rem;" data-sub-pay="${listKey}" data-fund-idx="${idx}" data-sub-idx="${sIdx}">${sPaid ? "✓ Оплачено" : "Закрыть"}</button>
                    </div>
                  </div>
                `;
              })
              .join("")}
          </div>
        `;
      }

      return `
        <div style="padding:8px 0; border-bottom:1px solid rgba(255,255,255,0.07);">
          <div style="display:flex; justify-content:space-between; align-items:flex-start; gap:6px; margin-bottom:5px;">
            <span style="font-size:0.84rem; line-height:1.3; ${isPaid ? "text-decoration:line-through; color:var(--text-dim);" : ""}">${item.label}</span>
            <button class="btn-ghost" style="padding:2px 6px; font-size:0.7rem; color:#ff6a85;" data-fund-del="${listKey}" data-fund-idx="${idx}">✕</button>
          </div>
          <div style="display:flex; gap:6px; align-items:center; flex-wrap:wrap;">
            <span style="font-size:0.74rem; color:var(--text-dim);">Оплачено:</span>
            <input type="number" class="fin-input" style="width:86px; padding:4px 6px; font-size:0.8rem;" ${hasSubs ? "readonly" : ""} data-fund-field="saved" data-fund-list="${listKey}" data-fund-idx="${idx}" value="${saved}" />
            <span style="font-size:0.74rem; color:var(--text-dim);">из</span>
            <input type="number" class="fin-input" style="width:86px; padding:4px 6px; font-size:0.8rem;" ${hasSubs ? "readonly" : ""} data-fund-field="target" data-fund-list="${listKey}" data-fund-idx="${idx}" value="${target}" />
            <button class="btn-done" style="padding:4px 8px; font-size:0.74rem;" data-fund-pay="${listKey}" data-fund-idx="${idx}">${isPaid ? "✓ Оплачено" : "Закрыть"}</button>
            ${
              hasSubs
                ? `<button class="btn-ghost" style="padding:4px 8px; font-size:0.74rem; color:var(--neon-cyan); border-color:rgba(0,240,255,0.4);" data-fund-expand="${item.id}">${
                    isExpanded ? "▲ Свернуть 3 года" : "▼ По годам (3 курса)"
                  }</button>`
                : ""
            }
          </div>
          <div class="progress-bar-bg" style="margin-top:6px;">
            <div class="progress-bar-fill" style="width:${pct}%; background:${color};"></div>
          </div>
          ${subHtml}
        </div>
      `;
    })
    .join("");

  return `
    <div class="fin-card glass">
      <div style="display:flex; justify-content:space-between; align-items:center; margin-bottom:8px; gap:8px;">
        <h3 style="margin:0;">${title}</h3>
        <button class="btn-neon" style="padding:4px 10px; font-size:0.76rem;" data-fund-add="${listKey}">${addBtnText}</button>
      </div>
      <div style="display:flex; justify-content:space-between; align-items:center; padding:8px 10px; margin-bottom:10px; border-radius:8px; background:rgba(255,255,255,0.05); font-size:0.82rem;">
        <span>Оплачено: <b style="color:${totalColor}">${totalSaved.toLocaleString()} ₽</b></span>
        <span>Итого нужно: <b>${totalTarget.toLocaleString()} ₽</b> (${totalPct.toFixed(1)}%)</span>
      </div>
      <div class="fin-scroll-list" style="max-height:290px; overflow-y:auto; padding-right:4px;">
        ${rowsHtml}
      </div>
    </div>
  `;
}

function renderFinance() {
  ensureFinanceSchema();
  const container = document.getElementById("finance-container");
  const mKey = state.finance.selectedMonth;
  const md = state.finance.months[mKey];

  const incRows = getMonthRows(mKey, "income");
  const priRows = getMonthRows(mKey, "primary");
  const secRows = getMonthRows(mKey, "secondary");
  const savedRows = md.saved || [];
  const spentSavedRows = md.spentSaved || [];

  const incTotal = incRows.reduce((s, r) => s + Number(r.val || 0), 0);
  const priTotal = priRows.reduce((s, r) => s + Number(r.val || 0), 0);
  const secTotal = secRows.reduce((s, r) => s + Number(r.val || 0), 0);
  const savedTotal = savedRows.reduce((s, r) => s + Number(r.val || 0), 0);
  const spentSavedTotal = spentSavedRows.reduce((s, r) => s + Number(r.val || 0), 0);

  const allTotals = calcAllTimeTotals();
  const monthFree = incTotal - priTotal - secTotal - savedTotal;

  const renderRows = (rows, cat) =>
    rows
      .map(
        (r) => `
      <div class="fin-row">
        <span style="flex:1; font-size:0.84rem;">${r.label}</span>
        <input type="number" class="fin-input" style="width:92px;" data-cat="${cat}" data-id="${r.id}" data-base="${r.isBase ? "1" : "0"}" value="${r.val}" />
        <button class="btn-ghost" style="padding:3px 7px; font-size:0.72rem; color:#ff6a85;" data-del-cat="${cat}" data-del-id="${r.id}" data-base="${r.isBase ? "1" : "0"}">✕</button>
      </div>
    `
      )
      .join("");

  const monthOptions = Object.keys(MONTH_LABELS)
    .map((k) => `<option value="${k}" ${k === mKey ? "selected" : ""}>${MONTH_LABELS[k]}</option>`)
    .join("");

  const flipped = !!state.finance.flippedSaved;
  const activeSavedList = flipped ? spentSavedRows : savedRows;
  const activeSavedCat = flipped ? "spentSaved" : "saved";

  container.innerHTML = `
    <div class="fin-card glass" style="grid-column: 1 / -1; display:flex; flex-wrap:wrap; justify-content:space-between; align-items:center; gap:10px; padding:12px 16px;">
      <div style="display:flex; align-items:center; gap:10px;">
        <span style="font-size:0.85rem; color:var(--neon-cyan); font-weight:700;">📅 Учет за месяц:</span>
        <select id="fin-month-select" style="background:rgba(15,13,28,0.95); color:#fff; border:1px solid var(--neon-pink); border-radius:8px; padding:6px 12px; font-weight:700;">
          ${monthOptions}
        </select>
      </div>
      <button class="btn-ghost" id="restore-base-btn" style="font-size:0.76rem;">↺ Вернуть скрытые базовые строки</button>
    </div>

    <div style="grid-column: 1 / -1; display:grid; grid-template-columns: repeat(auto-fit, minmax(280px, 1fr)); gap:14px;">
      <div class="fin-card glass">
        <div style="display:flex; justify-content:space-between; align-items:center; margin-bottom:10px;">
          <h3 style="margin:0;">💰 Поступления (${incTotal.toLocaleString()} ₽)</h3>
          <button class="btn-neon" style="padding:4px 9px; font-size:0.75rem;" data-add-cat="income">+ Пополнение</button>
        </div>
        <div class="fin-scroll-list" style="max-height:155px; overflow-y:auto; padding-right:4px;">
          ${renderRows(incRows, "income") || `<div style="font-size:0.8rem; color:var(--text-dim);">Нет записей за этот месяц</div>`}
        </div>
      </div>

      <div class="fin-card glass">
        <div style="display:flex; justify-content:space-between; align-items:center; margin-bottom:10px;">
          <h3 style="margin:0;">🏛️ Расходы основные (${priTotal.toLocaleString()} ₽)</h3>
          <button class="btn-neon" style="padding:4px 9px; font-size:0.75rem;" data-add-cat="primary">+ Основная</button>
        </div>
        <div class="fin-scroll-list" style="max-height:155px; overflow-y:auto; padding-right:4px;">
          ${renderRows(priRows, "primary") || `<div style="font-size:0.8rem; color:var(--text-dim);">Нет записей за этот месяц</div>`}
        </div>
      </div>

      <div class="fin-card glass">
        <div style="display:flex; justify-content:space-between; align-items:center; margin-bottom:10px;">
          <h3 style="margin:0;">🧾 Расходы вторичные (${secTotal.toLocaleString()} ₽)</h3>
          <button class="btn-neon" style="padding:4px 9px; font-size:0.75rem;" data-add-cat="secondary">+ Вторичная</button>
        </div>
        <div class="fin-scroll-list" style="max-height:155px; overflow-y:auto; padding-right:4px;">
          ${renderRows(secRows, "secondary") || `<div style="font-size:0.8rem; color:var(--text-dim);">Нет записей за этот месяц</div>`}
        </div>
      </div>
    </div>

    <div style="grid-column: 1 / -1; display:grid; grid-template-columns: repeat(auto-fit, minmax(300px, 1fr)); gap:14px;">
      <div class="fin-card glass">
        <div style="display:flex; justify-content:space-between; align-items:center; gap:8px; margin-bottom:10px; flex-wrap:wrap;">
          <h3 style="margin:0; color:${flipped ? "#ff6a85" : "var(--neon-gold)"};">
            ${flipped ? `💸 Потраченные вложения (${spentSavedTotal.toLocaleString()} ₽)` : `🏦 Отложенные (${savedTotal.toLocaleString()} ₽)`}
          </h3>
          <div style="display:flex; gap:6px;">
            <button class="btn-ghost" id="flip-saved-btn" style="padding:4px 8px; font-size:0.74rem; border-color:var(--neon-gold);">
              ${flipped ? "⇄ К отложенным" : "⇄ Потраченные вложения"}
            </button>
            <button class="btn-neon" style="padding:4px 9px; font-size:0.74rem;" data-add-cat="${activeSavedCat}">
              ${flipped ? "+ Трата вложений" : "+ Отложить"}
            </button>
          </div>
        </div>
        <div class="fin-scroll-list" style="max-height:155px; overflow-y:auto; padding-right:4px;">
          ${renderRows(activeSavedList, activeSavedCat) || `<div style="font-size:0.8rem; color:var(--text-dim);">Список пуст</div>`}
        </div>
      </div>

      <div class="fin-card glass" style="display:flex; flex-direction:column; justify-content:space-between;">
        <div>
          <h3>📊 Сводный остаток (${MONTH_LABELS[mKey]})</h3>
          <div style="font-size:0.85rem; color:var(--text-dim); margin-bottom:6px;">
            Поступления (${incTotal.toLocaleString()} ₽) − Расходы (${(priTotal + secTotal).toLocaleString()} ₽) − Отложено (${savedTotal.toLocaleString()} ₽)
          </div>
          <div style="font-size:1.35rem; font-weight:800; color:${monthFree >= 0 ? "var(--neon-green)" : "var(--neon-red)"}; margin-bottom:10px;">
            Остаток месяца: ${monthFree.toLocaleString()} ₽
          </div>
          <div style="font-size:0.84rem; padding:8px 10px; border-radius:8px; background:rgba(255,255,255,0.04); margin-bottom:10px;">
            Общий свободный остаток на руках (с учетом оплат по фондам РК/США):
            <b style="color:${allTotals.netFree >= 0 ? "var(--neon-cyan)" : "var(--neon-red)"}">${allTotals.netFree.toLocaleString()} ₽</b>
          </div>
        </div>
        <div>
          <button class="btn-ghost" id="toggle-alltime-btn" style="width:100%; border-color:rgba(0,240,255,0.4); color:var(--neon-cyan);">
            ${state.finance.showAllTime ? "▲ Скрыть итоги за всё время" : "📊 Показать доходы и расходы за всё время"}
          </button>
          ${
            state.finance.showAllTime
              ? `<div style="margin-top:10px; padding:10px; border-radius:8px; background:rgba(0,0,0,0.3); font-size:0.82rem; display:grid; gap:4px;">
                  <div>Всего поступлений: <b style="color:var(--neon-green)">${allTotals.allInc.toLocaleString()} ₽</b></div>
                  <div>Всего обычных расходов: <b style="color:#ff6a85">${allTotals.allExp.toLocaleString()} ₽</b></div>
                  <div>Чистые отложенные (минус потраченные вложения): <b style="color:var(--neon-gold)">${(allTotals.allSaved - allTotals.allSpentSaved).toLocaleString()} ₽</b></div>
                  <div>Оплачено по фондам РК и США: <b>${allTotals.fundsSpentTotal.toLocaleString()} ₽</b></div>
                </div>`
              : ""
          }
        </div>
      </div>
    </div>

    <div style="grid-column: 1 / -1; display:grid; grid-template-columns: repeat(auto-fit, minmax(310px, 1fr)); gap:14px;">
      ${renderFundBlock("🇰🇿 Целевые фонды: Казахстан", "fundsKz", "+ Статья РК")}
      ${renderFundBlock("🇺🇸 Целевые фонды: США (Горизонт)", "fundsUs", "+ Статья США")}
    </div>
  `;

  bindFinanceEvents();
}

function bindFinanceEvents() {
  const mSel = document.getElementById("fin-month-select");
  if (mSel) {
    mSel.onchange = (e) => {
      state.finance.selectedMonth = e.target.value;
      scheduleSave();
      renderFinance();
    };
  }

  const restoreBtn = document.getElementById("restore-base-btn");
  if (restoreBtn) {
    restoreBtn.onclick = () => {
      state.finance.hiddenBase[state.finance.selectedMonth] = {};
      scheduleSave();
      renderFinance();
    };
  }

  const flipBtn = document.getElementById("flip-saved-btn");
  if (flipBtn) {
    flipBtn.onclick = () => {
      state.finance.flippedSaved = !state.finance.flippedSaved;
      scheduleSave();
      renderFinance();
    };
  }

  const allTimeBtn = document.getElementById("toggle-alltime-btn");
  if (allTimeBtn) {
    allTimeBtn.onclick = () => {
      state.finance.showAllTime = !state.finance.showAllTime;
      scheduleSave();
      renderFinance();
    };
  }

  document.querySelectorAll("[data-add-cat]").forEach((btn) => {
    btn.onclick = () => {
      const cat = btn.getAttribute("data-add-cat");
      const label = prompt("Название статьи:");
      if (!label || !label.trim()) return;
      const val = Number(prompt("Сумма в рублях:", "0")) || 0;
      const md = state.finance.months[state.finance.selectedMonth];
      md[cat].push({ id: `c_${Date.now()}`, label: label.trim(), val });
      playBeep(540, 0.1);
      scheduleSave();
      renderFinance();
    };
  });

  document.querySelectorAll(".fin-input[data-cat]").forEach((inp) => {
    inp.onchange = () => {
      const cat = inp.getAttribute("data-cat");
      const id = inp.getAttribute("data-id");
      const isBase = inp.getAttribute("data-base") === "1";
      const val = Number(inp.value) || 0;
      const md = state.finance.months[state.finance.selectedMonth];
      if (isBase) {
        if (!md.baseOverrides) md.baseOverrides = {};
        if (!md.baseOverrides[cat]) md.baseOverrides[cat] = {};
        md.baseOverrides[cat][id] = val;
      } else {
        const item = (md[cat] || []).find((x) => x.id === id);
        if (item) item.val = val;
      }
      playBeep(480, 0.08);
      scheduleSave();
      renderFinance();
    };
  });

  document.querySelectorAll("[data-del-cat]").forEach((btn) => {
    btn.onclick = () => {
      const cat = btn.getAttribute("data-del-cat");
      const id = btn.getAttribute("data-del-id");
      const isBase = btn.getAttribute("data-base") === "1";
      const mKey = state.finance.selectedMonth;
      if (isBase) {
        if (!state.finance.hiddenBase[mKey]) state.finance.hiddenBase[mKey] = {};
        state.finance.hiddenBase[mKey][id] = true;
      } else {
        state.finance.months[mKey][cat] = state.finance.months[mKey][cat].filter((x) => x.id !== id);
      }
      scheduleSave();
      renderFinance();
    };
  });

  document.querySelectorAll("[data-fund-expand]").forEach((btn) => {
    btn.onclick = () => {
      const id = btn.getAttribute("data-fund-expand");
      state.finance.expandedFunds[id] = !state.finance.expandedFunds[id];
      scheduleSave();
      renderFinance();
    };
  });

  document.querySelectorAll("[data-fund-add]").forEach((btn) => {
    btn.onclick = () => {
      const listKey = btn.getAttribute("data-fund-add");
      const label = prompt("Название целевой статьи:");
      if (!label || !label.trim()) return;
      const target = Number(prompt("Необходимая сумма (₽):", "10000")) || 0;
      state.finance[listKey].push({ id: `f_${Date.now()}`, label: label.trim(), target, saved: 0 });
      playBeep(560, 0.1);
      scheduleSave();
      renderFinance();
    };
  });

  document.querySelectorAll(".fin-input[data-fund-field]").forEach((inp) => {
    inp.onchange = () => {
      const listKey = inp.getAttribute("data-fund-list");
      const idx = Number(inp.getAttribute("data-fund-idx"));
      const field = inp.getAttribute("data-fund-field");
      state.finance[listKey][idx][field] = Number(inp.value) || 0;
      playBeep(500, 0.08);
      scheduleSave();
      renderFinance();
    };
  });

  document.querySelectorAll(".fin-input[data-sub-field]").forEach((inp) => {
    inp.onchange = () => {
      const listKey = inp.getAttribute("data-fund-list");
      const idx = Number(inp.getAttribute("data-fund-idx"));
      const sIdx = Number(inp.getAttribute("data-sub-idx"));
      const field = inp.getAttribute("data-sub-field");
      const item = state.finance[listKey][idx];
      item.subitems[sIdx][field] = Number(inp.value) || 0;
      item.target = item.subitems.reduce((a, s) => a + Number(s.target || 0), 0);
      item.saved = item.subitems.reduce((a, s) => a + Number(s.saved || 0), 0);
      playBeep(500, 0.08);
      scheduleSave();
      renderFinance();
    };
  });

  document.querySelectorAll("[data-fund-pay]").forEach((btn) => {
    btn.onclick = () => {
      const listKey = btn.getAttribute("data-fund-list");
      const idx = Number(btn.getAttribute("data-fund-idx"));
      const item = state.finance[listKey][idx];
      if (Array.isArray(item.subitems) && item.subitems.length > 0) {
        const allPaid = item.saved >= item.target;
        item.subitems.forEach((s) => (s.saved = allPaid ? 0 : s.target));
        item.saved = item.subitems.reduce((a, s) => a + Number(s.saved || 0), 0);
      } else {
        item.saved = item.saved >= item.target ? 0 : item.target;
      }
      playBeep(660, 0.14);
      scheduleSave();
      renderFinance();
    };
  });

  document.querySelectorAll("[data-sub-pay]").forEach((btn) => {
    btn.onclick = () => {
      const listKey = btn.getAttribute("data-sub-pay");
      const idx = Number(btn.getAttribute("data-fund-idx"));
      const sIdx = Number(btn.getAttribute("data-sub-idx"));
      const item = state.finance[listKey][idx];
      const sub = item.subitems[sIdx];
      sub.saved = sub.saved >= sub.target ? 0 : sub.target;
      item.saved = item.subitems.reduce((a, s) => a + Number(s.saved || 0), 0);
      playBeep(660, 0.12);
      scheduleSave();
      renderFinance();
    };
  });

  document.querySelectorAll("[data-fund-del]").forEach((btn) => {
    btn.onclick = () => {
      const listKey = btn.getAttribute("data-fund-list");
      const idx = Number(btn.getAttribute("data-fund-idx"));
      state.finance[listKey].splice(idx, 1);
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
  if (!canvas || window.__CUSTOM_VISUALS_ACTIVE__) return;
  const ctx = canvas.getContext("2d");
  let w, h;
  function resize() {
    w = canvas.width = window.innerWidth;
    h = canvas.height = window.innerHeight;
  }
  window.addEventListener("resize", resize);
  resize();
  function loop() {
    if (window.__CUSTOM_VISUALS_ACTIVE__) return;
    ctx.fillStyle = "#07060d";
    ctx.fillRect(0, 0, w, h);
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
      const targetPane = document.getElementById(`tab-${btn.getAttribute("data-tab")}`);
      if (targetPane) targetPane.classList.add("active");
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
