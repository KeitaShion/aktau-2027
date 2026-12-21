const SUPABASE_URL = 'https://vwxzfpfnmcuambkfirdm.supabase.co';
const SUPABASE_KEY = 'sb_publishable_6f9K1VWkG0ICJRrjcNdm6w_sQMoWRMP';
const RECORD_ID = 'nikita_main_v1';

let appState = {
  progress: {},
  reserves: { B: false, C: false, D: false },
  finance: {
    income: [15000, 35000, 1100000],
    expenses: [
      [25000, 0, 0, 0],
      [3300, 0, 0, 0],
      [4400, 1500, 1500, 1500],
      [6000, 6500, 0, 0],
      [3000, 3000, 3000, 3000],
      [1500, 1500, 1500, 1500],
      [5000, 5000, 5000, 5000]
    ],
    funds: [0, 0, 0, 0, 0, 0]
  },
  rhythm: {
    hours: [2, 1.5, 1, 8]
  },
  soundEnabled: true
};

// --- Японский киберпанк-синтезатор (Кото / Сямисэн + кибер-бас) ---
let audioCtx = null;

function ensureAudio() {
  if (!audioCtx) {
    audioCtx = new (window.AudioContext || window.webkitAudioContext)();
  }
  if (audioCtx.state === 'suspended') {
    audioCtx.resume();
  }
}

function playKotoPluck(freq, time, duration, volume) {
  const osc1 = audioCtx.createOscillator();
  const osc2 = audioCtx.createOscillator();
  const filter = audioCtx.createBiquadFilter();
  const gain = audioCtx.createGain();

  osc1.type = 'sawtooth';
  osc2.type = 'triangle';
  osc1.frequency.setValueAtTime(freq, time);
  osc2.frequency.setValueAtTime(freq * 2.003, time);

  // Легкий японский бенд струны вверх
  osc1.frequency.exponentialRampToValueAtTime(freq * 1.018, time + 0.08);
  osc1.frequency.exponentialRampToValueAtTime(freq, time + 0.25);

  filter.type = 'lowpass';
  filter.frequency.setValueAtTime(freq * 6, time);
  filter.frequency.exponentialRampToValueAtTime(freq * 1.4, time + duration);

  gain.gain.setValueAtTime(0.001, time);
  gain.gain.linearRampToValueAtTime(volume, time + 0.012);
  gain.gain.exponentialRampToValueAtTime(0.0008, time + duration);

  osc1.connect(filter);
  osc2.connect(filter);
  filter.connect(gain);
  gain.connect(audioCtx.destination);

  osc1.start(time);
  osc2.start(time);
  osc1.stop(time + duration + 0.05);
  osc2.stop(time + duration + 0.05);
}

function playCyberBass(freq, time, duration, volume) {
  const osc = audioCtx.createOscillator();
  const gain = audioCtx.createGain();
  osc.type = 'sine';
  osc.frequency.setValueAtTime(freq, time);
  osc.frequency.exponentialRampToValueAtTime(freq * 0.5, time + duration);

  gain.gain.setValueAtTime(0.001, time);
  gain.gain.linearRampToValueAtTime(volume, time + 0.02);
  gain.gain.exponentialRampToValueAtTime(0.001, time + duration);

  osc.connect(gain);
  gain.connect(audioCtx.destination);
  osc.start(time);
  osc.stop(time + duration + 0.05);
}

function playCyberSound(type = 'step') {
  if (!appState.soundEnabled) return;
  try {
    ensureAudio();
    const now = audioCtx.currentTime;
    // Пентатоника Хира-дзёси (японский лад: D4, E4, F4, A4, Bb4, D5, E5, A5)
    if (type === 'complete') {
      playCyberBass(73.42, now, 0.75, 0.35);
      playKotoPluck(293.66, now, 0.65, 0.28);
      playKotoPluck(349.23, now + 0.09, 0.65, 0.28);
      playKotoPluck(440.00, now + 0.18, 0.75, 0.30);
      playKotoPluck(587.33, now + 0.27, 0.95, 0.34);
    } else if (type === 'toggle') {
      playCyberBass(110.00, now, 0.35, 0.22);
      playKotoPluck(440.00, now, 0.4, 0.24);
      playKotoPluck(587.33, now + 0.08, 0.45, 0.24);
    } else {
      playKotoPluck(587.33, now, 0.22, 0.18);
    }
  } catch (e) {}
}

// --- Цветовая шкала прогресса ---
function getProgressColor(pct) {
  if (pct <= 30) {
    const t = pct / 30;
    const r = Math.round(180 + t * 75);
    const g = Math.round(25 + t * 35);
    const b = Math.round(45 + t * 25);
    return `rgb(${r}, ${g}, ${b})`;
  } else if (pct <= 69) {
    const t = (pct - 30) / 39;
    const r = Math.round(230 + t * 25);
    const g = Math.round(145 + t * 65);
    const b = Math.round(15 + t * 25);
    return `rgb(${r}, ${g}, ${b})`;
  } else {
    const t = (pct - 69) / 31;
    const r = Math.round(20 - t * 10);
    const g = Math.round(170 + t * 85);
    const b = Math.round(105 + t * 55);
    return `rgb(${r}, ${g}, ${b})`;
  }
}

// --- Облачная синхронизация Supabase ---
let syncTimeout = null;
function setSyncBadge(status, text) {
  const badge = document.getElementById('syncBadge');
  if (!badge) return;
  badge.className = 'sync-badge ' + status;
  badge.textContent = text;
}

async function loadFromCloud() {
  const local = localStorage.getItem('aktau_tracker_v2');
  if (local) {
    try {
      const parsed = JSON.parse(local);
      appState = { ...appState, ...parsed };
    } catch (e) {}
  }

  try {
    setSyncBadge('syncing', '↻ SYNCING...');
    const res = await fetch(`${SUPABASE_URL}/rest/v1/tracker_state?id=eq.${RECORD_ID}&select=payload`, {
      headers: {
        'apikey': SUPABASE_KEY,
        'Authorization': `Bearer ${SUPABASE_KEY}`
      }
    });
    if (res.ok) {
      const rows = await res.json();
      if (rows && rows.length > 0 && rows[0].payload) {
        appState = { ...appState, ...rows[0].payload };
        localStorage.setItem('aktau_tracker_v2', JSON.stringify(appState));
      } else {
        await saveToCloudNow();
      }
      setSyncBadge('ok', '● CLOUD SYNC OK');
    } else {
      setSyncBadge('local', '● LOCAL MODE');
    }
  } catch (err) {
    setSyncBadge('local', '● LOCAL MODE');
  }
  renderAll();
}

function scheduleSave() {
  localStorage.setItem('aktau_tracker_v2', JSON.stringify(appState));
  clearTimeout(syncTimeout);
  syncTimeout = setTimeout(saveToCloudNow, 500);
}

async function saveToCloudNow() {
  try {
    setSyncBadge('syncing', '↻ SYNCING...');
    const res = await fetch(`${SUPABASE_URL}/rest/v1/tracker_state`, {
      method: 'POST',
      headers: {
        'apikey': SUPABASE_KEY,
        'Authorization': `Bearer ${SUPABASE_KEY}`,
        'Content-Type': 'application/json',
        'Prefer': 'resolution=merge-duplicates'
      },
      body: JSON.stringify({
        id: RECORD_ID,
        payload: appState,
        updated_at: new Date().toISOString()
      })
    });
    if (res.ok) {
      setSyncBadge('ok', '● CLOUD SYNC OK');
    } else {
      setSyncBadge('error', '● SYNC ERROR');
    }
  } catch (e) {
    setSyncBadge('local', '● LOCAL MODE');
  }
}

// --- Расчеты процентов ---
function calcModuleProgress(mod) {
  let totalTasks = 0;
  let sumVal = 0;
  mod.groups.forEach(g => {
    g.tasks.forEach(t => {
      totalTasks++;
      sumVal += (appState.progress[t.id] || 0) / 100;
    });
  });
  return totalTasks > 0 ? (sumVal / totalTasks) * 100 : 0;
}

function calcTotalChance() {
  let mainScore = 0;
  let closedTasks = 0;
  let totalTasks = 0;

  TRACKER_DATA.modules.forEach(mod => {
    const modPct = calcModuleProgress(mod);
    mainScore += (modPct / 100) * mod.weight;
    mod.groups.forEach(g => {
      g.tasks.forEach(t => {
        totalTasks++;
        if ((appState.progress[t.id] || 0) >= 100) closedTasks++;
      });
    });
  });

  if (appState.reserves.B) {
    const bPct = calcModuleProgress(TRACKER_DATA.reserves[0]);
    mainScore = Math.min(100, mainScore * 0.85 + bPct * 0.15);
  }
  if (appState.reserves.C) {
    const cPct = calcModuleProgress(TRACKER_DATA.reserves[1]);
    mainScore = Math.min(100, mainScore * 0.85 + cPct * 0.15);
  }
  if (appState.reserves.D) {
    const dPct = calcModuleProgress(TRACKER_DATA.reserves[2]);
    mainScore = Math.min(100, mainScore * 0.85 + dPct * 0.15);
  }

  return {
    pct: Math.round(mainScore * 10) / 10,
    closedTasks,
    totalTasks
  };
}

let currentVisualPct = 0;

// --- Рендер интерфейса ---
function renderAll() {
  const { pct, closedTasks, totalTasks } = calcTotalChance();
  currentVisualPct = pct;

  const mainColor = getProgressColor(pct);
  const ring = document.getElementById('mainRing');
  const ringText = document.getElementById('mainPctText');
  const statusText = document.getElementById('evolutionStatus');

  if (ring) {
    ring.style.background = `conic-gradient(${mainColor} ${pct * 3.6}deg, rgba(255,255,255,0.08) 0deg)`;
    ring.style.boxShadow = `0 0 32px ${mainColor}55`;
  }
  if (ringText) {
    ringText.textContent = `${pct.toFixed(1)}%`;
    ringText.style.color = mainColor;
  }
  if (statusText) {
    if (pct < 25) statusText.textContent = 'Руины и спящая сакура (Старт)';
    else if (pct < 55) statusText.textContent = 'Восстановление неона и первые бутоны';
    else if (pct < 85) statusText.textContent = 'Город ожил • Активное цветение сакуры';
    else statusText.textContent = 'Пышная сакура и сияющий мегаполис (Готов!)';
    statusText.style.color = mainColor;
  }

  const closedEl = document.getElementById('closedTasksStat');
  if (closedEl) closedEl.textContent = `${closedTasks} / ${totalTasks}`;

  const activeRes = [];
  if (appState.reserves.B) activeRes.push('План Б (1/2)');
  if (appState.reserves.C) activeRes.push('План В (Без 1M)');
  if (appState.reserves.D) activeRes.push('План Г (2028)');
  const resEl = document.getElementById('activeReserveStat');
  if (resEl) resEl.textContent = activeRes.length ? activeRes.join(', ') : 'Основной план (3/4 + 1M ₽)';

  const soundBtn = document.getElementById('soundBtn');
  if (soundBtn) soundBtn.textContent = appState.soundEnabled ? '🔊 Звук: ВКЛ' : '🔇 Звук: ВЫКЛ';

  renderRoadmap();
  renderFinance();
  renderRhythm();
}

function renderRoadmap() {
  const container = document.getElementById('modulesContainer');
  if (!container) return;
  container.innerHTML = '';

  TRACKER_DATA.modules.forEach(mod => {
    const modPct = calcModuleProgress(mod);
    const modColor = getProgressColor(modPct);
    const contrib = ((modPct / 100) * mod.weight).toFixed(1);

    const card = document.createElement('div');
    card.className = 'module-card';
    card.innerHTML = `
      <div class="module-header" onclick="this.parentElement.classList.toggle('collapsed')">
        <div class="module-title-wrap">
          <div class="mini-ring" style="background: conic-gradient(${modColor} ${modPct * 3.6}deg, rgba(255,255,255,0.08) 0deg);">
            <span style="color:${modColor}">${Math.round(modPct)}%</span>
          </div>
          <div>
            <div class="module-title">${mod.title}</div>
            <div class="module-sub">Вес в общем шансе: <b>${mod.weight}%</b> • Вклад сейчас: <b style="color:${modColor}">${contrib}%</b></div>
          </div>
        </div>
        <div class="chevron">▲</div>
      </div>
      <div class="module-body"></div>
    `;

    const body = card.querySelector('.module-body');
    mod.groups.forEach(group => {
      const gDiv = document.createElement('div');
      gDiv.className = 'subgroup';
      gDiv.innerHTML = `<div class="subgroup-title">${group.title}</div>`;

      group.tasks.forEach(task => {
        const val = appState.progress[task.id] || 0;
        const tColor = getProgressColor(val);
        const row = document.createElement('div');
        row.className = 'task-row' + (val >= 100 ? ' done' : '');
        row.innerHTML = `
          <div class="task-info">
            <div class="task-name">${task.name}</div>
            <div class="task-meta">
              <span class="badge-date">📅 ${task.deadline}</span>
              <span class="badge-win">⏱ ${task.window}</span>
            </div>
          </div>
          <div class="task-controls">
            <input type="range" min="0" max="100" step="5" value="${val}" style="accent-color:${tColor}"
              oninput="updateTask('${task.id}', this.value, false)" onchange="updateTask('${task.id}', this.value, true)">
            <input type="number" min="0" max="100" value="${val}" class="num-input"
              onchange="updateTask('${task.id}', this.value, true)">
            <button class="btn-100" onclick="toggleTask100('${task.id}')">${val >= 100 ? '✓' : '100%'}</button>
          </div>
        `;
        gDiv.appendChild(row);
      });
      body.appendChild(gDiv);
    });
    container.appendChild(card);
  });

  // Резервные протоколы
  const resContainer = document.getElementById('reservesContainer');
  if (resContainer) {
    resContainer.innerHTML = '';
    TRACKER_DATA.reserves.forEach(resMod => {
      const isOn = !!appState.reserves[resMod.code];
      const rPct = calcModuleProgress(resMod);
      const rColor = getProgressColor(rPct);

      const rCard = document.createElement('div');
      rCard.className = 'module-card reserve-card' + (isOn ? ' active' : '');
      rCard.innerHTML = `
        <div class="module-header">
          <div class="module-title-wrap">
            <div class="mini-ring" style="background: conic-gradient(${rColor} ${rPct * 3.6}deg, rgba(255,255,255,0.08) 0deg);">
              <span style="color:${rColor}">${Math.round(rPct)}%</span>
            </div>
            <div>
              <div class="module-title">${resMod.title}</div>
              <div class="module-sub">${resMod.desc}</div>
            </div>
          </div>
          <label class="switch">
            <input type="checkbox" ${isOn ? 'checked' : ''} onchange="toggleReserve('${resMod.code}', this.checked)">
            <span class="slider-switch"></span>
          </label>
        </div>
        <div class="module-body"></div>
      `;

      const body = rCard.querySelector('.module-body');
      resMod.groups.forEach(group => {
        const gDiv = document.createElement('div');
        gDiv.className = 'subgroup';
        group.tasks.forEach(task => {
          const val = appState.progress[task.id] || 0;
          const tColor = getProgressColor(val);
          const row = document.createElement('div');
          row.className = 'task-row' + (val >= 100 ? ' done' : '');
          row.innerHTML = `
            <div class="task-info">
              <div class="task-name">${task.name}</div>
              <div class="task-meta">
                <span class="badge-date">📅 ${task.deadline}</span>
                <span class="badge-win">⏱ ${task.window}</span>
              </div>
            </div>
            <div class="task-controls">
              <input type="range" min="0" max="100" step="5" value="${val}" style="accent-color:${tColor}"
                oninput="updateTask('${task.id}', this.value, false)" onchange="updateTask('${task.id}', this.value, true)">
              <input type="number" min="0" max="100" value="${val}" class="num-input"
                onchange="updateTask('${task.id}', this.value, true)">
              <button class="btn-100" onclick="toggleTask100('${task.id}')">${val >= 100 ? '✓' : '100%'}</button>
            </div>
          `;
          gDiv.appendChild(row);
        });
        body.appendChild(gDiv);
      });
      resContainer.appendChild(rCard);
    });
  }
}

window.updateTask = function(id, rawVal, shouldSave) {
  let val = Math.max(0, Math.min(100, Number(rawVal) || 0));
  const prev = appState.progress[id] || 0;
  appState.progress[id] = val;
  if (shouldSave) {
    if (val >= 100 && prev < 100) playCyberSound('complete');
    else if (val !== prev) playCyberSound('step');
    scheduleSave();
  }
  renderAll();
};

window.toggleTask100 = function(id) {
  const prev = appState.progress[id] || 0;
  const next = prev >= 100 ? 0 : 100;
  appState.progress[id] = next;
  playCyberSound(next === 100 ? 'complete' : 'step');
  scheduleSave();
  renderAll();
};

window.toggleReserve = function(code, checked) {
  appState.reserves[code] = checked;
  playCyberSound('toggle');
  scheduleSave();
  renderAll();
};

// --- Вкладка Финансы ---
function renderFinance() {
  const incContainer = document.getElementById('incomeList');
  const expBody = document.getElementById('expenseTableBody');
  const fundsContainer = document.getElementById('fundsGrid');
  if (!incContainer || !expBody || !fundsContainer) return;

  let totalInc = 0;
  incContainer.innerHTML = '';
  TRACKER_DATA.financeTemplate.income.forEach((item, idx) => {
    const val = Number(appState.finance.income[idx]) || 0;
    totalInc += val;
    const div = document.createElement('div');
    div.className = 'fin-row';
    div.innerHTML = `
      <span>${item.name}</span>
      <input type="number" class="fin-input" value="${val}" onchange="updateFinance('income', ${idx}, null, this.value)">
    `;
    incContainer.appendChild(div);
  });

  let totalExp = 0;
  expBody.innerHTML = '';
  TRACKER_DATA.financeTemplate.expenses.forEach((item, idx) => {
    const weeks = appState.finance.expenses[idx] || [0, 0, 0, 0];
    const sum = weeks.reduce((a, b) => a + (Number(b) || 0), 0);
    totalExp += sum;
    const tr = document.createElement('tr');
    tr.innerHTML = `
      <td>${item.name}</td>
      <td>${item.limit.toLocaleString('ru-RU')} ₽</td>
      ${[0, 1, 2, 3].map(w => `
        <td><input type="number" class="fin-input small" value="${weeks[w] || 0}"
          onchange="updateFinance('expenses', ${idx}, ${w}, this.value)"></td>
      `).join('')}
      <td><b>${sum.toLocaleString('ru-RU')} ₽</b></td>
    `;
    expBody.appendChild(tr);
  });

  const balEl = document.getElementById('financeBalance');
  if (balEl) {
    const bal = totalInc - totalExp;
    balEl.innerHTML = `Доходы: <b>${totalInc.toLocaleString('ru-RU')} ₽</b> • Расходы: <b>${totalExp.toLocaleString('ru-RU')} ₽</b> • Свободный остаток: <b style="color:${bal >= 0 ? '#00ff9d' : '#ff4d6d'}">${bal.toLocaleString('ru-RU')} ₽</b>`;
  }

  fundsContainer.innerHTML = '';
  TRACKER_DATA.financeTemplate.funds.forEach((f, idx) => {
    const cur = Number(appState.finance.funds[idx]) || 0;
    const pct = Math.min(100, Math.round((cur / f.target) * 100));
    const color = getProgressColor(pct);
    const card = document.createElement('div');
    card.className = 'fund-card';
    card.innerHTML = `
      <div class="fund-top">
        <div class="mini-ring" style="background: conic-gradient(${color} ${pct * 3.6}deg, rgba(255,255,255,0.08) 0deg);">
          <span style="color:${color}">${pct}%</span>
        </div>
        <div>
          <div class="fund-name">${f.name}</div>
          <div class="fund-target">Цель: ${f.target.toLocaleString('ru-RU')} ₽</div>
        </div>
      </div>
      <div class="fund-input-wrap">
        <span>Накоплено (₽):</span>
        <input type="number" class="fin-input" value="${cur}" onchange="updateFinance('funds', ${idx}, null, this.value)">
      </div>
    `;
    fundsContainer.appendChild(card);
  });
}

window.updateFinance = function(section, idx, subIdx, val) {
  const num = Number(val) || 0;
  if (section === 'expenses') {
    appState.finance.expenses[idx][subIdx] = num;
  } else {
    appState.finance[section][idx] = num;
  }
  playCyberSound('step');
  scheduleSave();
  renderFinance();
};

// --- Вкладка Режим 8 дней ---
function renderRhythm() {
  const cycleGrid = document.getElementById('cycleGrid');
  const trackerDiv = document.getElementById('rhythmTracker');
  if (!cycleGrid || !trackerDiv) return;

  cycleGrid.innerHTML = '';
  TRACKER_DATA.rhythmTemplate.cycle.forEach(d => {
    const card = document.createElement('div');
    card.className = 'cycle-card ' + d.type;
    card.innerHTML = `
      <div class="cycle-day">${d.day}</div>
      <div class="cycle-mode">${d.mode}</div>
      <div class="cycle-desc">${d.desc}</div>
    `;
    cycleGrid.appendChild(card);
  });

  trackerDiv.innerHTML = '';
  TRACKER_DATA.rhythmTemplate.weeklyTargets.forEach((t, idx) => {
    const fact = Number(appState.rhythm.hours[idx]) || 0;
    const pct = Math.min(100, Math.round((fact / t.target) * 100));
    const color = getProgressColor(pct);
    const row = document.createElement('div');
    row.className = 'rhythm-row';
    row.innerHTML = `
      <div class="rhythm-info">
        <b>${t.name}</b>
        <span>Норма за 8-дневный цикл: ${t.target} ч • Выполнено: <b style="color:${color}">${pct}%</b></span>
      </div>
      <div class="rhythm-ctrl">
        <input type="number" step="0.5" min="0" class="fin-input small" value="${fact}" onchange="updateRhythm(${idx}, this.value)">
        <span>ч</span>
      </div>
    `;
    trackerDiv.appendChild(row);
  });
}

window.updateRhythm = function(idx, val) {
  appState.rhythm.hours[idx] = Number(val) || 0;
  playCyberSound('step');
  scheduleSave();
  renderRhythm();
};

// --- Навигация и кнопки ---
window.switchTab = function(tabName, btn) {
  document.querySelectorAll('.tab-content').forEach(el => el.classList.remove('active'));
  document.querySelectorAll('.tab-btn').forEach(el => el.classList.remove('active'));
  const target = document.getElementById('tab-' + tabName);
  if (target) target.classList.add('active');
  if (btn) btn.classList.add('active');
  playCyberSound('step');
};

window.toggleSound = function() {
  appState.soundEnabled = !appState.soundEnabled;
  if (appState.soundEnabled) playCyberSound('toggle');
  scheduleSave();
  renderAll();
};

window.copyStateForAI = function() {
  const { pct, closedTasks, totalTasks } = calcTotalChance();
  const exportObj = {
    chancePct: pct,
    closedTasks: `${closedTasks}/${totalTasks}`,
    reserves: appState.reserves,
    progress: appState.progress,
    finance: appState.finance
  };
  navigator.clipboard.writeText(JSON.stringify(exportObj)).then(() => {
    playCyberSound('complete');
    alert('Код прогресса скопирован в буфер обмена! Вставь его в чат помощнику.');
  });
};

// --- Главный цикл Canvas (объединение city.js и sakura.js) ---
function initCanvas() {
  const canvas = document.getElementById('bgCanvas');
  if (!canvas) return;
  const ctx = canvas.getContext('2d');
  let w = 0, h = 0;

  function resize() {
    w = canvas.width = window.innerWidth;
    h = canvas.height = window.innerHeight;
    if (window.CyberCity) window.CyberCity.init(w, h);
    if (window.CyberSakura) window.CyberSakura.init(w, h);
  }
  window.addEventListener('resize', resize);
  resize();

  function loop(time) {
    ctx.clearRect(0, 0, w, h);
    if (window.CyberCity) window.CyberCity.draw(ctx, w, h, currentVisualPct, time);
    if (window.CyberSakura) window.CyberSakura.draw(ctx, w, h, currentVisualPct, time);
    requestAnimationFrame(loop);
  }
  requestAnimationFrame(loop);
}

window.addEventListener('DOMContentLoaded', () => {
  initCanvas();
  loadFromCloud();
});
