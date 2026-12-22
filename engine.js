const SUPABASE_URL = 'https://vwxzfpfnmcuambkfirdm.supabase.co';
const SUPABASE_KEY = 'sb_publishable_6f9K1VWkG0ICJRrjcNdm6w_sQMoWRMP';
const RECORD_ID = 'nikita_aktau_2027_v2';

let audioEnabled = true;
let audioCtx = null;

function initAudio() {
  if (!audioCtx) {
    const AudioContext = window.AudioContext || window.webkitAudioContext;
    audioCtx = new AudioContext();
  }
  if (audioCtx.state === 'suspended') {
    audioCtx.resume();
  }
}

function playCyberKoto(isComplete = false) {
  if (!audioEnabled) return;
  try {
    initAudio();
    const now = audioCtx.currentTime;
    const notes = isComplete ? [293.66, 329.63, 440.00, 587.33, 659.25] : [329.63, 440.00, 587.33];

    notes.forEach((freq, idx) => {
      const startTime = now + idx * 0.055;
      const osc = audioCtx.createOscillator();
      const subOsc = audioCtx.createOscillator();
      const gain = audioCtx.createGain();
      const filter = audioCtx.createBiquadFilter();

      osc.type = 'sawtooth';
      osc.frequency.setValueAtTime(freq, startTime);
      osc.frequency.exponentialRampToValueAtTime(freq * 1.015, startTime + 0.04);
      osc.frequency.exponentialRampToValueAtTime(freq, startTime + 0.15);

      subOsc.type = 'triangle';
      subOsc.frequency.setValueAtTime(freq * 0.5, startTime);

      filter.type = 'lowpass';
      filter.frequency.setValueAtTime(3200, startTime);
      filter.frequency.exponentialRampToValueAtTime(420, startTime + 0.65);

      gain.gain.setValueAtTime(0.001, startTime);
      gain.gain.linearRampToValueAtTime(isComplete ? 0.32 : 0.24, startTime + 0.015);
      gain.gain.exponentialRampToValueAtTime(0.001, startTime + (isComplete ? 0.85 : 0.55));

      osc.connect(filter);
      subOsc.connect(filter);
      filter.connect(gain);
      gain.connect(audioCtx.destination);

      osc.start(startTime);
      subOsc.start(startTime);
      osc.stop(startTime + 0.9);
      subOsc.stop(startTime + 0.9);
    });
  } catch (e) {}
}

let appState = {
  steps: {},
  protocols: { p_half: false, p_nomil: false, p_delay: false },
  finance: {
    income: { inc_adv: 18000, inc_sal: 24000, inc_sick: 2200, inc_next: 58000, inc_flat: 0 },
    expenses: { exp_mort: 25000, exp_subs: 3300, exp_debt: 4400, exp_warm: 12500, exp_food: 12000, exp_misc: 3500 },
    funds: { f_docs: 0, f_court: 0, f_ticket: 0, f_univer: 0, f_main: 0 }
  },
  rhythm: {
    hours: { h_eng: 0, h_diesel: 0, h_docs: 0, h_rest: 0 }
  }
};

function setSyncStatus(status, text) {
  const badge = document.getElementById('sync-badge');
  if (!badge) return;
  badge.className = 'sync-badge ' + status;
  badge.textContent = text;
}

async function loadCloudState() {
  setSyncStatus('', '● CONNECTING...');
  const local = localStorage.getItem(RECORD_ID);
  if (local) {
    try {
      const parsed = JSON.parse(local);
      appState = { ...appState, ...parsed };
    } catch (e) {}
  }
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
        localStorage.setItem(RECORD_ID, JSON.stringify(appState));
      } else {
        await saveCloudState(true);
      }
      setSyncStatus('ok', '● CLOUD SYNC OK');
    } else {
      setSyncStatus('local', '● LOCAL MODE');
    }
  } catch (e) {
    setSyncStatus('local', '● LOCAL MODE');
  }
  renderAll();
}

let saveTimer = null;
function triggerSave() {
  localStorage.setItem(RECORD_ID, JSON.stringify(appState));
  setSyncStatus('', '↻ SYNCING...');
  clearTimeout(saveTimer);
  saveTimer = setTimeout(() => saveCloudState(false), 350);
}

async function saveCloudState(silent = false) {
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
      setSyncStatus('ok', '● CLOUD SYNC OK');
    } else if (!silent) {
      setSyncStatus('err', '● SYNC ERROR');
    }
  } catch (e) {
    if (!silent) setSyncStatus('local', '● LOCAL MODE');
  }
}

function getColorByPct(pct) {
  if (pct < 31) return '#ff3355';
  if (pct < 70) return '#ffb800';
  return '#00ff88';
}

function updateRing(svgFillId, textId, pct, radius) {
  const circle = document.getElementById(svgFillId);
  const label = document.getElementById(textId);
  if (!circle || !label) return;
  const circumference = 2 * Math.PI * radius;
  circle.style.strokeDasharray = `${circumference} ${circumference}`;
  const offset = circumference - (Math.min(100, Math.max(0, pct)) / 100) * circumference;
  circle.style.strokeDashoffset = offset;
  circle.style.stroke = getColorByPct(pct);
  label.textContent = `${pct.toFixed(1)}%`;
  label.style.color = getColorByPct(pct);
}

let currentMainPct = 0;

function calculateProgress() {
  if (typeof TRACKER_DATA === 'undefined') return;
  let totalWeighted = 0;
  let totalSteps = 0;
  let doneSteps = 0;

  TRACKER_DATA.modules.forEach(mod => {
    let modSum = 0;
    let modCount = 0;
    mod.subgroups.forEach(sg => {
      sg.steps.forEach(st => {
        const val = Number(appState.steps[st.id] || 0);
        modSum += val;
        modCount += 1;
        totalSteps += 1;
        if (val >= 100) doneSteps += 1;
      });
    });
    const modPct = modCount > 0 ? modSum / modCount : 0;
    totalWeighted += (modPct * mod.weight) / 100;
    updateRing(`ring-fill-${mod.id}`, `ring-val-${mod.id}`, modPct, 23);
    const metaEl = document.getElementById(`mod-meta-${mod.id}`);
    if (metaEl) metaEl.textContent = `Вес: ${mod.weight}% • Вклад: +${((modPct * mod.weight) / 100).toFixed(1)}%`;
  });

  if (TRACKER_DATA.protocols) {
    TRACKER_DATA.protocols.forEach(pr => {
      let pSum = 0;
      let pCount = 0;
      pr.steps.forEach(st => {
        pSum += Number(appState.steps[st.id] || 0);
        pCount += 1;
      });
      const pPct = pCount > 0 ? pSum / pCount : 0;
      updateRing(`ring-fill-${pr.id}`, `ring-val-${pr.id}`, pPct, 23);
    });
  }

  currentMainPct = totalWeighted;
  updateRing('main-ring-fill', 'main-ring-pct', totalWeighted, 64);

  const countEl = document.getElementById('steps-counter');
  if (countEl) countEl.textContent = `${doneSteps} / ${totalSteps}`;

  const evoEl = document.getElementById('evo-status');
  if (evoEl) {
    if (totalWeighted < 31) {
      evoEl.textContent = 'ФАЗА 1: Руины кибер-города и спящая сакура — закладываем фундамент выезда';
      evoEl.style.borderLeftColor = '#ff3355';
    } else if (totalWeighted < 70) {
      evoEl.textContent = 'ФАЗА 2: Неон пробуждается, первые бутоны сакуры распускаются';
      evoEl.style.borderLeftColor = '#ffb800';
    } else if (totalWeighted < 90) {
      evoEl.textContent = 'ФАЗА 3: Город сияет, крона сакуры активно цветет — финишная прямая';
      evoEl.style.borderLeftColor = '#00ff88';
    } else {
      evoEl.textContent = 'ФАЗА 4: Полный расцвет сакуры и киберпанк-горизонт — готовность к Актау 100%';
      evoEl.style.borderLeftColor = '#ff2a85';
    }
  }
}

function setStepValue(stepId, val) {
  const clamped = Math.max(0, Math.min(100, Math.round(Number(val) || 0)));
  const prev = Number(appState.steps[stepId] || 0);
  appState.steps[stepId] = clamped;

  const slider = document.getElementById(`slider-${stepId}`);
  const numInput = document.getElementById(`num-${stepId}`);
  const btn = document.getElementById(`btn-${stepId}`);
  const txt = document.getElementById(`txt-${stepId}`);

  if (slider) slider.value = clamped;
  if (numInput) numInput.value = clamped;
  if (btn) {
    if (clamped >= 100) btn.classList.add('active');
    else btn.classList.remove('active');
  }
  if (txt) {
    if (clamped >= 100) txt.classList.add('done');
    else txt.classList.remove('done');
  }

  if (clamped === 100 && prev < 100) playCyberKoto(true);
  else if (clamped > prev) playCyberKoto(false);

  calculateProgress();
  triggerSave();
}

function renderModules() {
  const container = document.getElementById('modules-container');
  if (!container || typeof TRACKER_DATA === 'undefined') return;
  container.innerHTML = '';

  TRACKER_DATA.modules.forEach((mod, mIdx) => {
    const card = document.createElement('div');
    card.className = 'module-card' + (mIdx === 0 ? ' open' : '');

    let sgHtml = '';
    mod.subgroups.forEach(sg => {
      let stepsHtml = '';
      sg.steps.forEach(st => {
        const val = Number(appState.steps[st.id] || 0);
        stepsHtml += `
          <div class="step-row">
            <div class="step-info">
              <div id="txt-${st.id}" class="step-text ${val >= 100 ? 'done' : ''}">${st.text}</div>
              <div class="step-badges">📅 ${st.deadline} &nbsp;|&nbsp; ⏱ ${st.window}</div>
            </div>
            <div class="step-controls">
              <input id="slider-${st.id}" class="step-slider" type="range" min="0" max="100" value="${val}" oninput="setStepValue('${st.id}', this.value)">
              <input id="num-${st.id}" class="step-num" type="number" min="0" max="100" value="${val}" onchange="setStepValue('${st.id}', this.value)">
              <button id="btn-${st.id}" class="btn-done ${val >= 100 ? 'active' : ''}" onclick="setStepValue('${st.id}', Number(appState.steps['${st.id}']||0) >= 100 ? 0 : 100)">✓</button>
            </div>
          </div>`;
      });
      sgHtml += `<div class="subgroup-box"><div class="subgroup-title"><span>${sg.title}</span></div>${stepsHtml}</div>`;
    });

    card.innerHTML = `
      <div class="module-header" onclick="this.parentElement.classList.toggle('open')">
        <div class="module-title-area">
          <div class="module-tag">МОДУЛЬ ${mIdx + 1}</div>
          <div class="module-name">${mod.title}</div>
          <div id="mod-meta-${mod.id}" class="module-meta">Вес: ${mod.weight}%</div>
        </div>
        <div class="mini-ring">
          <svg viewBox="0 0 56 56">
            <circle class="ring-bg" cx="28" cy="28" r="23"></circle>
            <circle id="ring-fill-${mod.id}" class="ring-fill" cx="28" cy="28" r="23"></circle>
          </svg>
          <div id="ring-val-${mod.id}" class="mini-ring-val">0%</div>
        </div>
      </div>
      <div class="module-body">${sgHtml}</div>
    `;
    container.appendChild(card);
  });
}

function toggleProtocol(pId, e) {
  e.stopPropagation();
  appState.protocols[pId] = !appState.protocols[pId];
  playCyberKoto(appState.protocols[pId]);
  renderProtocols();
  calculateProgress();
  triggerSave();
}

function renderProtocols() {
  const container = document.getElementById('protocols-container');
  if (!container || typeof TRACKER_DATA === 'undefined' || !TRACKER_DATA.protocols) return;
  container.innerHTML = '';

  TRACKER_DATA.protocols.forEach(pr => {
    const isOn = !!appState.protocols[pr.id];
    const card = document.createElement('div');
    card.className = 'module-card' + (isOn ? ' open' : '');
    card.style.borderColor = isOn ? 'rgba(0, 255, 136, 0.45)' : 'rgba(255, 51, 85, 0.25)';

    let stepsHtml = '';
    pr.steps.forEach(st => {
      const val = Number(appState.steps[st.id] || 0);
      stepsHtml += `
        <div class="step-row">
          <div class="step-info">
            <div id="txt-${st.id}" class="step-text ${val >= 100 ? 'done' : ''}">${st.text}</div>
            <div class="step-badges">📅 ${st.deadline} &nbsp;|&nbsp; ⏱ ${st.window}</div>
          </div>
          <div class="step-controls">
            <input id="slider-${st.id}" class="step-slider" type="range" min="0" max="100" value="${val}" oninput="setStepValue('${st.id}', this.value)">
            <input id="num-${st.id}" class="step-num" type="number" min="0" max="100" value="${val}" onchange="setStepValue('${st.id}', this.value)">
            <button id="btn-${st.id}" class="btn-done ${val >= 100 ? 'active' : ''}" onclick="setStepValue('${st.id}', Number(appState.steps['${st.id}']||0) >= 100 ? 0 : 100)">✓</button>
          </div>
        </div>`;
    });

    card.innerHTML = `
      <div class="module-header" onclick="this.parentElement.classList.toggle('open')">
        <div class="module-title-area">
          <div class="module-tag" style="color:#ff6a85">${pr.tag}</div>
          <div class="module-name">${pr.title}</div>
          <div class="module-meta">${pr.desc}</div>
        </div>
        <button class="switch-toggle ${isOn ? 'on' : ''}" onclick="toggleProtocol('${pr.id}', event)">
          ${isOn ? '● АКТИВЕН' : '○ ВЫКЛЮЧЕН'}
        </button>
        <div class="mini-ring">
          <svg viewBox="0 0 56 56">
            <circle class="ring-bg" cx="28" cy="28" r="23"></circle>
            <circle id="ring-fill-${pr.id}" class="ring-fill" cx="28" cy="28" r="23"></circle>
          </svg>
          <div id="ring-val-${pr.id}" class="mini-ring-val">0%</div>
        </div>
      </div>
      <div class="module-body"><div class="subgroup-box">${stepsHtml}</div></div>
    `;
    container.appendChild(card);
  });
}

function updateFinance(cat, key, val) {
  appState.finance[cat][key] = Number(val) || 0;
  renderFinance();
  triggerSave();
}

function renderFinance() {
  const container = document.getElementById('finance-container');
  if (!container) return;

  const inc = appState.finance.income;
  const exp = appState.finance.expenses;
  const fnd = appState.finance.funds;

  const totalInc = Object.values(inc).reduce((a, b) => a + Number(b || 0), 0);
  const totalExp = Object.values(exp).reduce((a, b) => a + Number(b || 0), 0);
  const balance = totalInc - totalExp;

  const fundTargets = [
    { key: 'f_docs', name: 'Документы РФ (вкладыш + загран 6 000 ₽ + справки)', target: 10000 },
    { key: 'f_court', name: 'Суд по 1/4 мамы + нотариус (объединение в 3/4)', target: 15000 },
    { key: 'f_ticket', name: 'Билет Тюмень -> Актау + 1-й месяц жилья и ИИН', target: 65000 },
    { key: 'f_univer', name: 'Оплата 1-го семестра/года Yessenov University', target: 170000 },
    { key: 'f_main', name: 'Главный капитал с продажи доли (цель 1 000 000 ₽)', target: 1000000 }
  ];

  let fundsHtml = '';
  fundTargets.forEach(ft => {
    const cur = Number(fnd[ft.key] || 0);
    const pct = Math.min(100, (cur / ft.target) * 100);
    fundsHtml += `
      <div style="margin-bottom:12px;">
        <div class="fin-row" style="border:none;padding-bottom:2px;">
          <span>${ft.name}</span>
          <input class="fin-input" type="number" value="${cur}" onchange="updateFinance('funds','${ft.key}',this.value)">
        </div>
        <div style="font-size:11px;color:#8a94b8;display:flex;justify-content:space-between;">
          <span>Цель: ${ft.target.toLocaleString('ru-RU')} ₽</span>
          <span style="color:${getColorByPct(pct)};font-weight:700;">${pct.toFixed(1)}%</span>
        </div>
        <div class="progress-bar-bg"><div class="progress-bar-fill" style="width:${pct}%"></div></div>
      </div>`;
  });

  container.innerHTML = `
    <div class="finance-grid">
      <div class="card-box">
        <h3>📥 Поступления (₽)</h3>
        <div class="fin-row"><span>Аванс декабрь (28.12)</span><input class="fin-input" type="number" value="${inc.inc_adv}" onchange="updateFinance('income','inc_adv',this.value)"></div>
        <div class="fin-row"><span>Расчет декабрь + премия (13.01)</span><input class="fin-input" type="number" value="${inc.inc_sal}" onchange="updateFinance('income','inc_sal',this.value)"></div>
        <div class="fin-row"><span>Больничный (21–24.12)</span><input class="fin-input" type="number" value="${inc.inc_sick}" onchange="updateFinance('income','inc_sick',this.value)"></div>
        <div class="fin-row"><span>Зарплата следующий месяц</span><input class="fin-input" type="number" value="${inc.inc_next}" onchange="updateFinance('income','inc_next',this.value)"></div>
        <div class="fin-row"><span>Продажа доли квартиры</span><input class="fin-input" type="number" value="${inc.inc_flat}" onchange="updateFinance('income','inc_flat',this.value)"></div>
        <div class="fin-row" style="font-weight:700;color:#00ff88;border:none;padding-top:10px;">
          <span>ИТОГО ПОСТУПЛЕНИЙ:</span><span>${totalInc.toLocaleString('ru-RU')} ₽</span>
        </div>
      </div>

      <div class="card-box">
        <h3>📤 Обязательные расходы (₽)</h3>
        <div class="fin-row"><span>Ипотека родителей</span><input class="fin-input" type="number" value="${exp.exp_mort}" onchange="updateFinance('expenses','exp_mort',this.value)"></div>
        <div class="fin-row"><span>Интернет и подписки</span><input class="fin-input" type="number" value="${exp.exp_subs}" onchange="updateFinance('expenses','exp_subs',this.value)"></div>
        <div class="fin-row"><span>Текущий долг по квартире</span><input class="fin-input" type="number" value="${exp.exp_debt}" onchange="updateFinance('expenses','exp_debt',this.value)"></div>
        <div class="fin-row"><span>Теплые вещи на зиму</span><input class="fin-input" type="number" value="${exp.exp_warm}" onchange="updateFinance('expenses','exp_warm',this.value)"></div>
        <div class="fin-row"><span>Еда, проезд, быт</span><input class="fin-input" type="number" value="${exp.exp_food}" onchange="updateFinance('expenses','exp_food',this.value)"></div>
        <div class="fin-row"><span>Мелкие траты (чай, сладкое, такси)</span><input class="fin-input" type="number" value="${exp.exp_misc}" onchange="updateFinance('expenses','exp_misc',this.value)"></div>
        <div class="fin-row" style="font-weight:700;color:${balance >= 0 ? '#00f0ff' : '#ff3355'};border:none;padding-top:10px;">
          <span>СВОБОДНЫЙ ОСТАТОК:</span><span>${balance.toLocaleString('ru-RU')} ₽</span>
        </div>
      </div>

      <div class="card-box">
        <h3>🎯 Целевые фонды переезда</h3>
        ${fundsHtml}
      </div>
    </div>`;
}

function updateHours(key, val) {
  appState.rhythm.hours[key] = Number(val) || 0;
  renderRhythm();
  triggerSave();
}

function renderRhythm() {
  const container = document.getElementById('rhythm-container');
  if (!container) return;
  const h = appState.rhythm.hours;

  container.innerHTML = `
    <div class="rhythm-grid">
      <div class="card-box">
        <h3 style="color:#00ff88;">🟢 ОКНО А: 2,5 дня после дневных смен</h3>
        <p style="font-size:12.5px;color:#8a94b8;margin-bottom:10px;">Главное рабочее окно (~30+ часов бодрствования). Используем для дневных учреждений и сложной учебы:</p>
        <div class="fin-row"><span>🏛 Поездки в колледж, МФЦ, суд, МВД</span><span>Днем</span></div>
        <div class="fin-row"><span>📞 Звонки по работе и нотариусу</span><span>Днем</span></div>
        <div class="fin-row"><span>🇬🇧 Английский (грамматика, Marlins)</span><span>45 мин/день</span></div>
        <div class="fin-row"><span>⚙️ Повторение судовых дизелей</span><span>40 мин/день</span></div>
      </div>

      <div class="card-box">
        <h3 style="color:#ffb800;">🟡 ОКНО Б: 1,5 дня после ночных смен</h3>
        <p style="font-size:12.5px;color:#8a94b8;margin-bottom:10px;">Зона восстановления биоритма после прихода со смены в 08:30. Никаких госучреждений и стресса:</p>
        <div class="fin-row"><span>😴 Отсып и восстановление нервной системы</span><span>Приоритет</span></div>
        <div class="fin-row"><span>🎮 Игры (S.T.A.L.K.E.R., Cyberpunk, Minecraft)</span><span>Без вины</span></div>
        <div class="fin-row"><span>🎧 Легкий английский фоном (видео/субтитры)</span><span>20–30 мин</span></div>
      </div>

      <div class="card-box">
        <h3>⏱ Трекер накопленных часов подготовки</h3>
        <div class="fin-row"><span>Английский язык (цель: 120 ч)</span><input class="fin-input" type="number" value="${h.h_eng}" onchange="updateHours('h_eng',this.value)"></div>
        <div class="fin-row"><span>Теория судовых дизелей (цель: 40 ч)</span><input class="fin-input" type="number" value="${h.h_diesel}" onchange="updateHours('h_diesel',this.value)"></div>
        <div class="fin-row"><span>Документы, суд и квартира (цель: 50 ч)</span><input class="fin-input" type="number" value="${h.h_docs}" onchange="updateHours('h_docs',this.value)"></div>
        <div class="fin-row"><span>Качественный отдых и перезагрузка (ч)</span><input class="fin-input" type="number" value="${h.h_rest}" onchange="updateHours('h_rest',this.value)"></div>
      </div>
    </div>`;
}

function renderAll() {
  renderModules();
  renderProtocols();
  renderFinance();
  renderRhythm();
  calculateProgress();
}

function switchTab(tabId, btn) {
  document.querySelectorAll('.tab-pane').forEach(p => p.classList.remove('active'));
  document.querySelectorAll('.tab-btn').forEach(b => b.classList.remove('active'));
  const target = document.getElementById(tabId);
  if (target) target.classList.add('active');
  if (btn) btn.classList.add('active');
  playCyberKoto(false);
}

function toggleAudio() {
  audioEnabled = !audioEnabled;
  const btn = document.getElementById('btn-audio');
  if (btn) btn.textContent = audioEnabled ? '🔊 Звук: ВКЛ' : '🔇 Звук: ВЫКЛ';
  if (audioEnabled) playCyberKoto(false);
}

function exportForAI() {
  const payload = JSON.stringify({
    totalPct: Number(currentMainPct.toFixed(2)),
    state: appState
  });
  navigator.clipboard.writeText(payload).then(() => {
    playCyberKoto(true);
    alert('Код прогресса скопирован! Вставь его в чат помощнику.');
  }).catch(() => {
    prompt('Скопируй этот код вручную:', payload);
  });
}

function initBackgroundLoop() {
  const canvas = document.getElementById('bg-canvas');
  if (!canvas) return;
  const ctx = canvas.getContext('2d');

  function resize() {
    canvas.width = window.innerWidth;
    canvas.height = window.innerHeight;
  }
  window.addEventListener('resize', resize);
  resize();

  let lastTime = performance.now();
  function loop(now) {
    const dt = Math.min(0.05, (now - lastTime) / 1000);
    lastTime = now;

    ctx.clearRect(0, 0, canvas.width, canvas.height);

    const grad = ctx.createLinearGradient(0, 0, 0, canvas.height);
    if (currentMainPct < 31) {
      grad.addColorStop(0, '#06070d');
      grad.addColorStop(1, '#140914');
    } else if (currentMainPct < 70) {
      grad.addColorStop(0, '#080b18');
      grad.addColorStop(1, '#1b1224');
    } else {
      grad.addColorStop(0, '#0a1024');
      grad.addColorStop(1, '#24122c');
    }
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    if (typeof window.drawCyberCity === 'function') {
      window.drawCyberCity(ctx, canvas.width, canvas.height, currentMainPct, dt, now / 1000);
    }
    if (typeof window.drawSakuraTree === 'function') {
      window.drawSakuraTree(ctx, canvas.width, canvas.height, currentMainPct, dt, now / 1000);
    }

    requestAnimationFrame(loop);
  }
  requestAnimationFrame(loop);
}

window.addEventListener('DOMContentLoaded', () => {
  initBackgroundLoop();
  loadCloudState();
});
