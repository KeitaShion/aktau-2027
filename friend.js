(function () {
  const RUSLAN_PLAN = {
    title: "ПРОТОКОЛ РУСЛАН: Совместный выезд, колледж и легализация (5 блоков)",
    description:
      "Академ. справка (Малиновского, 7) → зачисление в Морской колледж Актау → вылет по паспорту РФ → РВП и загранпаспорт в Консульстве РК → флот и банкротство из заработанных.",
    blocks: [
      {
        id: "r_b1",
        title: "1. Тюмень: Архив колледжа и предварительная сверка курса в Актау",
        tasks: [
          { id: "rt_1_1", name: "Обратиться в учебную часть колледжа (Малиновского, 7) и заказать справку об обучении за 3 курса", deadline: "Февраль 2027", window: "Тюмень" },
          { id: "rt_1_2", name: "Проверить наличие оригинала аттестата за 9 класс и свидетельства моториста + справки о плавании (БЕ-040, 6 мес.)", deadline: "Февраль 2027", window: "Тюмень" },
          { id: "rt_1_3", name: "Отправить сканы аттестата и академ. справки в Морской колледж Yessenov University для сверки курса (3-й или 4-й)", deadline: "Март 2027", window: "Онлайн" },
          { id: "rt_1_4", name: "Получить письменное подтверждение приемной комиссии Актау по курсу и стоимости 1-го семестра", deadline: "Апрель 2027", window: "Онлайн" }
        ]
      },
      {
        id: "r_b2",
        title: "2. Безопасность границ: Военкомат, долги 550к (ФССП) и доверенность",
        tasks: [
          { id: "rt_2_1", name: "Еженедельно проверять базу приставов (ФССП) по долгам 550 000 ₽ на отсутствие запрета на выезд", deadline: "Еженедельно", window: "Тюмень" },
          { id: "rt_2_2", name: "С 1 апреля 2027 контролировать Реестр электронных повесток (при появлении запрета — готовить экстренный вылет)", deadline: "01.04–15.06.2027", window: "Тюмень" },
          { id: "rt_2_3", name: "Оформить у нотариуса в Тюмени судебную доверенность на юристов (для будущего дистанционного банкротства из РК)", deadline: "Май 2027", window: "Тюмень" },
          { id: "rt_2_4", name: "Оформить свежую медсправку 075/у, сертификат прививок 156/у и фото 3×4 для поступления в РК", deadline: "Начало июня 2027", window: "Тюмень" },
          { id: "rt_2_5", name: "Вылететь в Актау по внутреннему паспорту РФ (резерв при запрете ФССП: поезд в Минск → рейс Минск–Актау)", deadline: "15–20.06.2027", window: "Вылет" }
        ]
      },
      {
        id: "r_b3",
        title: "3. Легализация в Актау и загранпаспорт через Консульство РФ",
        tasks: [
          { id: "rt_3_1", name: "Подать уведомление о прибытии через собственника арендованной 2-к квартиры (eQonaq) в течение 3 рабочих дней", deadline: "Июнь 2027", window: "В Актау" },
          { id: "rt_3_2", name: "Оформить ИИН в ЦОНе Актау, пройти дактилоскопию и открыть банковскую карту Kaspi Gold", deadline: "Июнь 2027", window: "В Актау" },
          { id: "rt_3_3", name: "Сдать аттестат за 9 класс на признание (нострификацию) в ЦОН Актау", deadline: "Июль 2027", window: "В Актау" },
          { id: "rt_3_4", name: "После получения РВП записаться в Консульство РФ (Уральск/Астана) и подать на загранпаспорт (5 или 10 лет)", deadline: "Август–Сентябрь 2027", window: "Казахстан" }
        ]
      },
      {
        id: "r_b4",
        title: "4. Поступление в Морской колледж Актау и оформление РВП",
        tasks: [
          { id: "rt_4_1", name: "Подать документы в приемную комиссию Морского колледжа при Yessenov University (окно с 20 июня)", deadline: "Конец июня 2027", window: "В Актау" },
          { id: "rt_4_2", name: "Пройти вступительное собеседование и подписать договор на обучение (форма ДОТ / модульный график)", deadline: "Июль 2027", window: "В Актау" },
          { id: "rt_4_3", name: "Оплатить 1-й семестр из общего стартового бюджета (50% годовой стоимости) и получить приказ о зачислении", deadline: "Август 2027", window: "В Актау" },
          { id: "rt_4_4", name: "Оформить Учебное РВП на 1 год (или Рабочее РВП сразу при трудоустройстве)", deadline: "До 01.09.2027", window: "В Актау" }
        ]
      },
      {
        id: "r_b5",
        title: "5. Морские документы Каспия, первая навигация и банкротство",
        tasks: [
          { id: "rt_5_1", name: "Пройти в Актау базовые морские курсы по безопасности ПДНВ (БЖС / НБЖС) и медкомиссию", deadline: "Июль–Август 2027", window: "В Актау" },
          { id: "rt_5_2", name: "Подтвердить свидетельство моториста и плавценз (6 мес. БЕ-040) в Морской администрации порта Актау", deadline: "Август 2027", window: "В Актау" },
          { id: "rt_5_3", name: "Устроиться на подработку на берегу или в экипаж судна на Каспии (перевод РВП в Рабочее при полном контракте)", deadline: "Сентябрь–Октябрь 2027", window: "В Актау" },
          { id: "rt_5_4", name: "Накопить с зарплаты в РК 150 000 ₽ (или рассрочкой) и запустить дистанционное банкротство в РФ (после окончания дела — расписка по возврату вложений)", deadline: "Осень–Зима 2027", window: "В Актау" }
        ]
      }
    ]
  };

  function ensureFriendState() {
    if (typeof state === "undefined") return false;
    if (!state.friend || typeof state.friend !== "object") {
      state.friend = {
        collapsed: true,
        blockCollapsed: {},
        progress: {},
        customTasks: []
      };
    }
    if (typeof state.friend.collapsed !== "boolean") state.friend.collapsed = true;
    if (!state.friend.blockCollapsed) state.friend.blockCollapsed = {};
    if (!state.friend.progress) state.friend.progress = {};
    if (!Array.isArray(state.friend.customTasks)) state.friend.customTasks = [];
    return true;
  }

  function calcRuslanMetrics() {
    ensureFriendState();
    let total = 0;
    let sum = 0;
    let done = 0;

    RUSLAN_PLAN.blocks.forEach((b) => {
      const customForBlock = state.friend.customTasks.filter((t) => t.blockId === b.id);
      const allTasks = [...b.tasks, ...customForBlock];
      allTasks.forEach((t) => {
        const val = Number(state.friend.progress[t.id] || 0);
        total += 1;
        sum += val;
        if (val >= 100) done += 1;
      });
    });

    const pct = total > 0 ? Math.min(100, Math.max(0, sum / total)) : 0;
    return { pct, done, total };
  }

  function setRuslanTaskVal(taskId, rawVal) {
    ensureFriendState();
    const val = Math.max(0, Math.min(100, Number(rawVal) || 0));
    const prev = Number(state.friend.progress[taskId] || 0);
    state.friend.progress[taskId] = val;
    if (typeof playBeep === "function") {
      if (val === 100 && prev < 100) playBeep(660, 0.16);
      else if (val > prev) playBeep(440, 0.08);
    }
    if (typeof scheduleSave === "function") scheduleSave();
    renderRuslanProtocol();
  }

  function placeCardAboveDivider(card) {
    const tabRoadmap = document.getElementById("tab-roadmap");
    const fallbacksContainer = document.getElementById("fallbacks-container");
    const divider = document.querySelector(".fallback-divider");

    if (divider && divider.parentNode) {
      if (card.nextSibling !== divider) {
        divider.parentNode.insertBefore(card, divider);
      }
      return true;
    }
    if (fallbacksContainer && fallbacksContainer.parentNode) {
      const prev = fallbacksContainer.previousElementSibling;
      const target = prev && prev.classList && prev.classList.contains("fallback-divider") ? prev : fallbacksContainer;
      if (card.nextSibling !== target) {
        fallbacksContainer.parentNode.insertBefore(card, target);
      }
      return true;
    }
    if (tabRoadmap) {
      tabRoadmap.appendChild(card);
      return true;
    }
    return false;
  }

  function renderRuslanProtocol() {
    if (!ensureFriendState()) return;

    let card = document.getElementById("ruslan-protocol-card");
    if (!card) {
      card = document.createElement("div");
      card.id = "ruslan-protocol-card";
      card.className = "module-card";
      card.style.cssText =
        "border: 1px solid rgba(255, 77, 148, 0.55); box-shadow: 0 0 22px rgba(255, 77, 148, 0.16); margin-top: 14px; margin-bottom: 18px;";
    }

    if (!placeCardAboveDivider(card)) return;

    const metrics = calcRuslanMetrics();
    const color = typeof getColorByPercent === "function" ? getColorByPercent(metrics.pct) : "#ff4d94";
    const miniCirc = 138.2;
    const offset = miniCirc - (metrics.pct / 100) * miniCirc;
    const isCollapsed = !!state.friend.collapsed;

    let blocksHtml = "";
    if (!isCollapsed) {
      blocksHtml = RUSLAN_PLAN.blocks
        .map((blk) => {
          const customForBlock = state.friend.customTasks.filter((t) => t.blockId === blk.id);
          const allTasks = [...blk.tasks, ...customForBlock];
          const blkCollapsed = !!state.friend.blockCollapsed[blk.id];

          let blkSum = 0;
          allTasks.forEach((t) => (blkSum += Number(state.friend.progress[t.id] || 0)));
          const blkPct = allTasks.length > 0 ? Math.round(blkSum / allTasks.length) : 0;

          const tasksHtml = allTasks
            .map((t) => {
              const val = Number(state.friend.progress[t.id] || 0);
              const isCustom = t.id.startsWith("rcust_");
              return `
                <div class="task-row ${val >= 100 ? "done" : ""}">
                  <div class="task-info">
                    <div class="task-name">${t.name}</div>
                    <div class="task-tags">
                      <span class="tag">📅 ${t.deadline}</span>
                      <span class="tag">📍 ${t.window}</span>
                    </div>
                  </div>
                  <div class="task-controls">
                    <input type="range" class="task-slider" min="0" max="100" step="5" value="${val}" data-rtask="${t.id}" />
                    <input type="number" class="task-num-input" min="0" max="100" value="${val}" data-rtask="${t.id}" />
                    <button class="btn-done" data-rcomplete="${t.id}">${val >= 100 ? "✓" : "100%"}</button>
                    ${
                      isCustom
                        ? `<button type="button" data-rdel="${t.id}" title="Удалить задачу" style="background:rgba(255,42,85,0.16);color:#ff6b8b;border:1px solid rgba(255,42,85,0.4);padding:5px 8px;border-radius:6px;font-size:0.8rem;font-weight:700;cursor:pointer;">✕</button>`
                        : ""
                    }
                  </div>
                </div>
              `;
            })
            .join("");

          return `
            <div class="subgroup-box" style="border-color:rgba(255,77,148,0.22);">
              <div class="subgroup-header" data-rblk-toggle="${blk.id}" style="cursor:pointer; display:flex; justify-content:space-between; align-items:center;">
                <span>${blk.title} <b style="color:#ff4d94; margin-left:6px;">(${blkPct}%)</b></span>
                <span style="font-size:0.78rem; color:var(--text-dim);">${blkCollapsed ? "▼" : "▲"}</span>
              </div>
              ${
                blkCollapsed
                  ? ""
                  : `${tasksHtml}
                     <div style="display:flex; justify-content:flex-end; margin-top:6px;">
                       <button type="button" data-radd-task="${blk.id}" style="background:rgba(255,77,148,0.14);color:#ff4d94;border:1px solid rgba(255,77,148,0.45);padding:5px 11px;border-radius:8px;font-size:0.78rem;font-weight:700;cursor:pointer;">+ Задача для Руслана</button>
                     </div>`
              }
            </div>
          `;
        })
        .join("");
    }

    card.innerHTML = `
      <div class="module-header" id="ruslan-protocol-header" style="cursor:pointer;">
        <div class="mod-left">
          <div class="mini-ring-wrap">
            <svg class="ring-svg" viewBox="0 0 54 54">
              <circle class="mini-ring-bg" cx="27" cy="27" r="22" />
              <circle class="mini-ring-fg" cx="27" cy="27" r="22" style="stroke:${color}; stroke-dashoffset:${offset};" />
            </svg>
            <div class="mini-ring-text" style="color:${color}">${Math.round(metrics.pct)}%</div>
          </div>
          <div>
            <div class="mod-title" style="color:#ff4d94;">${RUSLAN_PLAN.title}</div>
            <div class="mod-meta">${RUSLAN_PLAN.description} • Закрыто шагов: <b>${metrics.done} / ${metrics.total}</b></div>
          </div>
        </div>
        <span style="color:#ff4d94; font-weight:700; font-size:0.85rem;">${isCollapsed ? "▼ РАЗВЕРНУТЬ" : "▲ СВЕРНУТЬ"}</span>
      </div>
      ${isCollapsed ? "" : `<div class="module-body" style="display:flex; flex-direction:column; gap:12px;">${blocksHtml}</div>`}
    `;

    const hdr = document.getElementById("ruslan-protocol-header");
    if (hdr) {
      hdr.onclick = () => {
        state.friend.collapsed = !state.friend.collapsed;
        if (typeof playBeep === "function") playBeep(520, 0.08);
        if (typeof scheduleSave === "function") scheduleSave();
        renderRuslanProtocol();
      };
    }

    card.querySelectorAll("[data-rblk-toggle]").forEach((el) => {
      el.onclick = () => {
        const bid = el.getAttribute("data-rblk-toggle");
        state.friend.blockCollapsed[bid] = !state.friend.blockCollapsed[bid];
        if (typeof scheduleSave === "function") scheduleSave();
        renderRuslanProtocol();
      };
    });

    card.querySelectorAll(".task-slider[data-rtask]").forEach((sl) => {
      sl.oninput = (e) => {
        const id = sl.getAttribute("data-rtask");
        const num = sl.parentElement.querySelector(`.task-num-input[data-rtask="${id}"]`);
        if (num) num.value = e.target.value;
      };
      sl.onchange = (e) => setRuslanTaskVal(sl.getAttribute("data-rtask"), e.target.value);
    });

    card.querySelectorAll(".task-num-input[data-rtask]").forEach((inp) => {
      inp.onchange = (e) => setRuslanTaskVal(inp.getAttribute("data-rtask"), e.target.value);
    });

    card.querySelectorAll("[data-rcomplete]").forEach((btn) => {
      btn.onclick = () => {
        const id = btn.getAttribute("data-rcomplete");
        const cur = Number(state.friend.progress[id] || 0);
        setRuslanTaskVal(id, cur >= 100 ? 0 : 100);
      };
    });

    card.querySelectorAll("[data-radd-task]").forEach((btn) => {
      btn.onclick = () => {
        const blockId = btn.getAttribute("data-radd-task");
        const name = prompt("Новая задача для Руслана:");
        if (!name || !name.trim()) return;
        const deadline = prompt("Срок (например: Май 2027):", "Свой срок") || "Свой срок";
        state.friend.customTasks.push({
          id: "rcust_" + Date.now(),
          blockId,
          name: name.trim(),
          deadline: deadline.trim(),
          window: "Руслан"
        });
        if (typeof playBeep === "function") playBeep(580, 0.1);
        if (typeof scheduleSave === "function") scheduleSave();
        renderRuslanProtocol();
      };
    });

    card.querySelectorAll("[data-rdel]").forEach((btn) => {
      btn.onclick = () => {
        const id = btn.getAttribute("data-rdel");
        state.friend.customTasks = state.friend.customTasks.filter((t) => t.id !== id);
        delete state.friend.progress[id];
        if (typeof scheduleSave === "function") scheduleSave();
        renderRuslanProtocol();
      };
    });
  }

  function bootFriend() {
    if (!ensureFriendState()) {
      setTimeout(bootFriend, 150);
      return;
    }
    renderRuslanProtocol();
  }

  if (typeof renderModulesOnly === "function" && !renderModulesOnly._friendWrapped) {
    const origRender = renderModulesOnly;
    window.renderModulesOnly = function () {
      origRender.apply(this, arguments);
      renderRuslanProtocol();
    };
    window.renderModulesOnly._friendWrapped = true;
  }

  if (typeof loadState === "function" && !loadState._friendWrapped) {
    const origLoad = loadState;
    window.loadState = async function () {
      await origLoad.apply(this, arguments);
      ensureFriendState();
      renderRuslanProtocol();
    };
    window.loadState._friendWrapped = true;
  }

  setInterval(() => {
    const card = document.getElementById("ruslan-protocol-card");
    if (!card) {
      renderRuslanProtocol();
    } else {
      placeCardAboveDivider(card);
    }
  }, 800);

  window.addEventListener("load", () => setTimeout(bootFriend, 250));
  setTimeout(bootFriend, 900);
})();
