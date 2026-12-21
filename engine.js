const SUPABASE_URL = 'https://vwxzfpfnmcuambkfirdm.supabase.co';
const SUPABASE_KEY = 'sb_publishable_6f9K1VWkG0ICJRrjcNdm6w_sQMoWRMP';
const RECORD_ID = 'nikita_aktau_2027_v2';

const DEFAULT_FINANCES = [
  { id: 'f_mort', name: 'Ипотека родителей (ежемесячно)', spent: 0, limit: 25000 },
  { id: 'f_sub', name: 'Интернет и подписки', spent: 0, limit: 3300 },
  { id: 'f_debt', name: 'Текущий долг по квартире (4 400 ₽) и ЖКУ', spent: 0, limit: 15000 },
  { id: 'f_warm', name: 'Теплые вещи на зиму', spent: 0, limit: 12500 },
  { id: 'f_food', name: 'Еда, проезд и базовый быт', spent: 0, limit: 12000 },
  { id: 'f_small', name: 'Мелкие радости (чай, сладкое, такси)', spent: 0, limit: 3000 }
];

const DEFAULT_FUNDS = [
  { id: 'fd_doc', name: 'Дубликат вкладыша диплома + справки', current: 0, target: 3000 },
  { id: 'fd_pass', name: 'Загранпаспорт на 10 лет (госпошлина)', current: 0, target: 6000 },
  { id: 'fd_court', name: 'Суд по 1/4 мамы и нотариус 3/4', current: 0, target: 25000 },
  { id: 'fd_flat', name: 'Капитал с продажи доли (цель минимум)', current: 0, target: 1000000 },
  { id: 'fd_move', name: 'Отдельная копилка: билет и 1-й мес. в Актау', current: 0, target: 75000 },
  { id: 'fd_sea', name: 'Морские сертификаты и медкомиссия РК', current: 0, target: 35000 }
];

let appState = {
  tasks: {},
  protocols: { proto_b: false, proto_c: false, proto_d: false },
  finances: JSON.parse(JSON.stringify(DEFAULT_FINANCES)),
  funds: JSON.parse(JSON.stringify(DEFAULT_FUNDS)),
  soundEnabled: true,
  activeTab: 'roadmap'
};

let audioCtx = null;

function playCyberSound(type = 'step') {
  if (!appState.soundEnabled) return;
  try {
    if (!audioCtx) {
      audioCtx = new (window.AudioContext || window.webkitAudioContext)();
    }
    if (audioCtx.state === 'suspended') audioCtx.resume();
    const now = audioCtx.currentTime;

    if (type === 'complete') {
      // Японская пентатоника (кото/сямисэн) + глубокий кибер-бас
      const notes = [293.66, 329.63, 440.00, 587.33, 659.25];
      notes.forEach((freq, idx) => {
        const osc = audioCtx.createOscillator();
        const gain = audioCtx.createGain();
        osc.type = idx % 2 === 0 ? 'triangle' : 'sawtooth';
        osc.frequency.setValueAtTime(freq, now + idx * 0.055);
        gain.gain.setValueAtTime(0.001, now + idx * 0.055);
        gain.gain.linearRampToValueAtTime(0.18, now + idx * 0.055 + 0.015);
        gain.gain.exponentialRampToValueAtTime(0.0001, now + idx * 0.055 + 0.55);
        osc.connect(gain);
        gain.connect(audioCtx.destination);
        osc.start(now + idx * 0.055);
        osc.stop(now + idx * 0.055 + 0.6);
      });

      const sub = audioCtx.createOscillator();
      const subGain = audioCtx.createGain();
      sub.type = 'sine';
      sub.frequency.setValueAtTime(73.42, now);
      sub.frequency.exponentialRampToValueAtTime(36.71, now + 0.65);
      subGain.gain.setValueAtTime(0.28, now);
      subGain.gain.exponentialRampToValueAtTime(0.0001, now + 0.7);
      sub.connect(subGain);
      subGain.connect(audioCtx.destination);
      sub.start(now);
      sub.stop(now + 0.72);
    } else {
      const osc = audioCtx.createOscillator();
      const gain = audioCtx.createGain();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(440, now);
      osc.frequency.exponentialRampToValueAtTime(587.33, now + 0.09);
      gain.gain.setValueAtTime(0.12, now);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.14);
      osc.connect(gain);
      gain.connect(audioCtx.destination);
      osc.start(now);
      osc.stop(now + 0.15);
    }
  } catch (e) {}
}

function getZoneColor(pct) {
  if (pct < 31) return '#ff3b5c';
  if (pct < 70) return '#ffb703';
  return '#00f59b';
}

function getEvolutionTitle(pct) {
  if (pct < 15) return 'Руины и спящая сакура (Старт)';
  if (pct < 31) return 'Пробуждение неона (База собрана)';
  if (pct < 55) return 'Первые бутоны сакуры (Перелом)';
  if (pct < 75) return 'Восстановление горизонта (Выход на финиш)';
  if (pct < 90) return 'Почти полный расцвет (Чемоданное настроение)';
  return 'ПОЛНЫЙ РАСЦВЕТ САКУРЫ // ДОРОГА В АКТАУ ОТКРЫТА';
}

function calculateProgress() {
  let totalWeighted = 0;
  let completedTasks = 0;
  let totalTasks = 0;
  const moduleStats = {};

  ROADMAP_MODULES.forEach(mod => {
    let modSum = 0;
    let modCount = 0;
    mod.groups.forEach(grp => {
      grp.tasks.forEach(t => {
        const val = Number(appState.tasks[t.id] || 0);
        modSum += val;
        modCount += 1;
        totalTasks += 1;
        if (val >= 100) completedTasks += 1;
      });
    });
    const modPct = modCount > 0 ? modSum / modCount : 0;
    moduleStats[mod.id] = {
      pct: modPct,
      contribution: (modPct * mod.weight) / 100
    };
    totalWeighted += (modPct * mod.weight) / 100;
  });

  const protoStats = {};
  RESERVE_PROTOCOLS.forEach(p => {
    let pSum = 0;
    p.tasks.forEach(t => {
      pSum += Number(appState.tasks[t.id] || 0);
    });
    protoStats[p.id] = p.tasks.length > 0 ? pSum / p.tasks.length : 0;
  });

  return {
    totalPct: Math.min(100, Math.max(0, totalWeighted)),
    completedTasks,
    totalTasks,
    moduleStats,
    protoStats
  };
}

function setSyncBadge(state, text) {
  const el = document.getElementById('sync-status');
  if (!el) return;
  el.className = 'sync-badge ' + state;
  el.textContent = text;
}

function saveLocal() {
  try {
    localStorage.setItem('aktau_tracker_v2', JSON.stringify(appState));
  } catch (e) {}
}

let saveTimer = null;
function scheduleSave() {
  saveLocal();
  setSyncBadge('sync-wait', '↻ SYNCING...');
  clearTimeout(saveTimer);
  saveTimer = setTimeout(pushToCloud, 500);
}

async function pushToCloud() {
  try {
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
      setSyncBadge('sync-ok', '● CLOUD SYNC OK');
    } else {
      setSyncBadge('sync-local', '● LOCAL MODE');
    }
  } catch (e) {
    setSyncBadge('sync-local', '● LOCAL MODE');
  }
}

async function loadFromCloud() {
  try {
    const localRaw = localStorage.getItem('aktau_tracker_v2');
    if (localRaw) {
      const parsed = JSON.parse(localRaw);
      appState = { ...appState, ...parsed };
    }
  } catch (e) {}

  try {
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
        saveLocal();
        setSyncBadge('sync-ok', '● CLOUD SYNC OK');
      } else {
        setSyncBadge('sync-ok', '● CLOUD SYNC OK');
        pushToCloud();
      }
    } else {
      setSyncBadge('sync-local', '● LOCAL MODE');
    }
  } catch (e) {
    setSyncBadge('sync-local', '● LOCAL MODE');
  }
  renderAll();
}

function makeRingSVG(pct, size = 120, stroke = 10) {
  const r = (size - stroke) / 2;
  const c = 2 * Math.PI * r;
  const offset = c - (pct / 100) * c;
  const color = getZoneColor(pct);
  return `
    <svg width="${size}" height="${size}" class="ring-svg" viewBox="0 0 ${size} ${size}">
      <circle cx="${size/2}" cy="${size/2}" r="${r}" stroke="rgba(255,255,255,0.08)" stroke-width="${stroke}" fill="none" />
      <circle cx="${size/2}" cy="${size/2}" r="${r}" stroke="${color}" stroke-width="${stroke}" fill="none"
        stroke-dasharray="${c}" stroke-dashoffset="${offset}" stroke-linecap="round"
        transform="rotate(-90 ${size/2} ${size/2})"
        style="transition: stroke-dashoffset 0.35s ease, stroke 0.35s ease; filter: drop-shadow(0 0 6px ${color});" />
      <text x="50%" y="50%" dominant-baseline="central" text-anchor="middle" fill="#ffffff"
        font-size="${size * 0.22}px" font-weight="800" font-family="system-ui, sans-serif">${pct.toFixed(size > 80 ? 1 : 0)}%</text>
    </svg>
  `;
}

function renderAll() {
  const stats = calculateProgress();
  window.CURRENT_EVOLUTION_PCT = stats.totalPct;

  const mainRing = document.getElementById('main-ring-box');
  if (mainRing) mainRing.innerHTML = makeRingSVG(stats.totalPct, 136, 12);

  const mainPctText = document.getElementById('main-pct-text');
  if (mainPctText) {
    mainPctText.textContent = `${stats.totalPct.toFixed(1)}% ШАНС ПЕРЕЕЗДА`;
    mainPctText.style.color = getZoneColor(stats.totalPct);
  }

  const evoTitle = document.getElementById('evo-title');
  if (evoTitle) {
    evoTitle.textContent = getEvolutionTitle(stats.totalPct);
    evoTitle.style.color = getZoneColor(stats.totalPct);
  }

  const stepsCounter = document.getElementById('steps-counter');
  if (stepsCounter) stepsCounter.textContent = `${stats.completedTasks} / ${stats.totalTasks}`;

  const activeProtoLabel = document.getElementById('active-proto-label');
  if (activeProtoLabel) {
    const activeNames = RESERVE_PROTOCOLS.filter(p => appState.protocols[p.id]).map(p => p.title.split(':')[0]);
    activeProtoLabel.textContent = activeNames.length ? `АКТИВЕН РЕЗЕРВ: ${activeNames.join(', ')}` : 'Основной маршрут (3/4 + 1M ₽)';
  }

  const soundBtn = document.getElementById('sound-toggle');
  if (soundBtn) soundBtn.textContent = appState.soundEnabled ? '🔊 Звук: ВКЛ' : '🔇 Звук: ВЫКЛ';

  renderRoadmap(stats);
  renderFinances();
  renderRhythm();
}

function updateTaskValue(taskId, rawVal) {
  let val = Number(rawVal);
  if (isNaN(val)) val = 0;
  if (val > 0 && val <= 1 && String(rawVal).includes('.')) val = Math.round(val * 100);
  val = Math.max(0, Math.min(100, Math.round(val)));
  const prev = Number(appState.tasks[taskId] || 0);
  appState.tasks[taskId] = val;
  if (val === 100 && prev < 100) {
    playCyberSound('complete');
  } else if (val !== prev) {
    playCyberSound('step');
  }
  renderAll();
  scheduleSave();
}

function renderRoadmap(stats) {
  const container = document.getElementById('modules-container');
  if (!container) return;
  let html = '';

  ROADMAP_MODULES.forEach(mod => {
    const mStat = stats.moduleStats[mod.id];
    const color = getZoneColor(mStat.pct);
    html += `
      <div class="module-card" style="border-left: 4px solid ${color};">
        <div class="module-header">
          <div class="module-ring">${makeRingSVG(mStat.pct, 62, 6)}</div>
          <div class="module-info">
            <div class="module-title">${mod.title}</div>
            <div class="module-meta">Вес в общем шансе: <b>${mod.weight}%</b> • Вклад сейчас: <b style="color:${color}">${mStat.contribution.toFixed(1)}%</b></div>
          </div>
        </div>
        <div class="module-body">
    `;

    mod.groups.forEach(grp => {
      html += `<div class="subgroup-box"><div class="subgroup-title">${grp.title}</div>`;
      grp.tasks.forEach(t => {
        const val = Number(appState.tasks[t.id] || 0);
        const tColor = getZoneColor(val);
        html += `
          <div class="task-row ${val === 100 ? 'task-done' : ''}">
            <div class="task-main">
              <div class="task-text">${t.text}</div>
              <div class="task-tags">
                <span class="tag-date">📅 ${t.deadline}</span>
                <span class="tag-win">⏱ ${t.window}</span>
              </div>
            </div>
            <div class="task-controls">
              <input type="range" min="0" max="100" value="${val}" class="cyber-slider"
                style="accent-color:${tColor};"
                oninput="updateTaskValue('${t.id}', this.value)" />
              <input type="number" min="0" max="100" value="${val}" class="cyber-num"
                onchange="updateTaskValue('${t.id}', this.value)" />
              <button class="btn-done ${val === 100 ? 'active' : ''}"
                onclick="updateTaskValue('${t.id}', ${val === 100 ? 0 : 100})">100%</button>
            </div>
          </div>
        `;
      });
      html += `</div>`;
    });

    html += `</div></div>`;
  });

  container.innerHTML = html;

  const protoContainer = document.getElementById('protocols-container');
  if (!protoContainer) return;
  let pHtml = '';
  RESERVE_PROTOCOLS.forEach(p => {
    const isOn = !!appState.protocols[p.id];
    const pPct = stats.protoStats[p.id];
    const pColor = getZoneColor(pPct);
    pHtml += `
      <div class="protocol-card ${isOn ? 'proto-active' : ''}">
        <div class="proto-header">
          <div class="proto-left">
            ${makeRingSVG(pPct, 54, 5)}
            <div>
              <div class="proto-title">${p.title}</div>
              <div class="proto-desc">${p.desc}</div>
            </div>
          </div>
          <label class="switch">
            <input type="checkbox" ${isOn ? 'checked' : ''} onchange="toggleProtocol('${p.id}', this.checked)">
            <span class="slider-round"></span>
          </label>
        </div>
        ${isOn ? `
          <div class="proto-tasks">
            ${p.tasks.map(t => {
              const val = Number(appState.tasks[t.id] || 0);
              return `
                <div class="task-row ${val === 100 ? 'task-done' : ''}">
                  <div class="task-main">
                    <div class="task-text">${t.text}</div>
                    <div class="task-tags"><span class="tag-date">📅 ${t.deadline}</span></div>
                  </div>
                  <div class="task-controls">
                    <input type="range" min="0" max="100" value="${val}" class="cyber-slider"
                      oninput="updateTaskValue('${t.id}', this.value)" />
                    <input type="number" min="0" max="100" value="${val}" class="cyber-num"
                      onchange="updateTaskValue('${t.id}', this.value)" />
                    <button class="btn-done ${val === 100 ? 'active' : ''}"
                      onclick="updateTaskValue('${t.id}', ${val === 100 ? 0 : 100})">100%</button>
                  </div>
                </div>
              `;
            }).join('')}
          </div>
        ` : ''}
      </div>
    `;
  });
  protoContainer.innerHTML = pHtml;
}

function toggleProtocol(id, checked) {
  appState.protocols[id] = checked;
  playCyberSound(checked ? 'complete' : 'step');
  renderAll();
  scheduleSave();
}

function updateFinance(idx, field, val) {
  appState.finances[idx][field] = Math.max(0, Number(val) || 0);
  renderFinances();
  scheduleSave();
}

function updateFund(idx, field, val) {
  appState.funds[idx][field] = Math.max(0, Number(val) || 0);
  playCyberSound('step');
  renderFinances();
  scheduleSave();
}

function renderFinances() {
  const finBox = document.getElementById('finance-list');
  const fundBox = document.getElementById('funds-list');
  if (!finBox || !fundBox) return;

  let totalSpent = 0;
  let totalLimit = 0;
  finBox.innerHTML = appState.finances.map((f, i) => {
    totalSpent += f.spent;
    totalLimit += f.limit;
    const pct = f.limit > 0 ? Math.min(100, (f.spent / f.limit) * 100) : 0;
    return `
      <div class="fin-row">
        <div class="fin-name">${f.name}</div>
        <div class="fin-inputs">
          <label>Факт ₽: <input type="number" value="${f.spent}" onchange="updateFinance(${i}, 'spent', this.value)" /></label>
          <label>Лимит ₽: <input type="number" value="${f.limit}" onchange="updateFinance(${i}, 'limit', this.value)" /></label>
        </div>
        <div class="bar-bg"><div class="bar-fill" style="width:${pct}%; background:${pct > 100 ? '#ff3b5c' : '#00f59b'};"></div></div>
      </div>
    `;
  }).join('') + `<div class="fin-summary">Итого расходы за цикл: <b>${totalSpent.toLocaleString()} ₽</b> из <b>${totalLimit.toLocaleString()} ₽</b> (Остаток лимита: <b>${(totalLimit - totalSpent).toLocaleString()} ₽</b>)</div>`;

  fundBox.innerHTML = appState.funds.map((fd, i) => {
    const pct = fd.target > 0 ? Math.min(100, (fd.current / fd.target) * 100) : 0;
    const color = getZoneColor(pct);
    return `
      <div class="fund-card">
        <div class="fund-top">
          ${makeRingSVG(pct, 58, 5)}
          <div class="fund-info">
            <div class="fund-title">${fd.name}</div>
            <div class="fin-inputs">
              <label>Накоплено ₽: <input type="number" value="${fd.current}" onchange="updateFund(${i}, 'current', this.value)" /></label>
              <label>Цель ₽: <input type="number" value="${fd.target}" onchange="updateFund(${i}, 'target', this.value)" /></label>
            </div>
          </div>
        </div>
      </div>
    `;
  }).join('');
}

function renderRhythm() {
  const box = document.getElementById('rhythm-box');
  if (!box || box.innerHTML.trim() !== '') return;
  box.innerHTML = `
    <div class="rhythm-grid">
      <div class="rhythm-card">
        <h3>Дни 1–2 и 5–6: Рабочие смены (0 ч на задачи)</h3>
        <p>Развозка 07:20 / 19:20 → Смена 10,5 ч → Дом → Сон. В эти дни трекер не требует никаких дел — только работа и восстановление.</p>
      </div>
      <div class="rhythm-card green-border">
        <h3>Окно А (2,5 дня после дневных смен — Боевое окно)</h3>
        <p>~30 часов бодрствования. Все поездки в госучреждения (колледж Малиновского 7, МФЦ, суд с мамой, нотариус), звонки по работе, 45 мин английского и 40 мин теории дизелей.</p>
      </div>
      <div class="rhythm-card yellow-border">
        <h3>Окно Б (1,5 дня после ночных смен — Зона разгрузки)</h3>
        <p>Половина первого дня уходит на отсып с 08:30. Никаких судов и МФЦ! Только сон, игры (S.T.A.L.K.E.R., Cyberpunk, Minecraft) и 20–30 мин легкого английского на фоне.</p>
      </div>
    </div>
  `;
}

function switchTab(tabName) {
  appState.activeTab = tabName;
  document.querySelectorAll('.tab-btn').forEach(b => b.classList.toggle('active', b.dataset.tab === tabName));
  document.querySelectorAll('.tab-panel').forEach(p => p.classList.toggle('active', p.id === 'panel-' + tabName));
}

function toggleSound() {
  appState.soundEnabled = !appState.soundEnabled;
  if (appState.soundEnabled) playCyberSound('step');
  renderAll();
  scheduleSave();
}

function copyCodeForAI() {
  const stats = calculateProgress();
  const payload = JSON.stringify({
    totalPct: Number(stats.totalPct.toFixed(2)),
    completed: `${stats.completedTasks}/${stats.totalTasks}`,
    protocols: appState.protocols,
    tasks: appState.tasks,
    funds: appState.funds
  });
  navigator.clipboard.writeText(payload).then(() => {
    alert('Код прогресса скопирован! Вставь его в чат ИИ для обновления структуры или добавления целей.');
  }).catch(() => {
    prompt('Скопируй этот код вручную:', payload);
  });
}

// Главный цикл Canvas-фона (объединяет city.js и sakura.js)
function startCanvasEngine() {
  const canvas = document.getElementById('bg-canvas');
  if (!canvas) return;
  const ctx = canvas.getContext('2d');
  let w = 0, h = 0;

  function resize() {
    w = canvas.width = window.innerWidth;
    h = canvas.height = window.innerHeight;
  }
  window.addEventListener('resize', resize);
  resize();

  let lastTime = performance.now();
  function frame(now) {
    const dt = Math.min(0.05, (now - lastTime) / 1000);
    lastTime = now;
    const pct = Number(window.CURRENT_EVOLUTION_PCT || 0);

    ctx.clearRect(0, 0, w, h);

    if (typeof window.drawCyberCity === 'function') {
      window.drawCyberCity(ctx, w, h, pct, now / 1000, dt);
    }
    if (typeof window.drawCyberSakura === 'function') {
      window.drawCyberSakura(ctx, w, h, pct, now / 1000, dt);
    }
    requestAnimationFrame(frame);
  }
  requestAnimationFrame(frame);
}

window.addEventListener('DOMContentLoaded', () => {
  startCanvasEngine();
  loadFromCloud();
});
