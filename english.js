(function() {
  const DEFAULT_LESSONS = [
    { id: "en_1", stage: "Ступень 1 • База и Чтение (A1)", title: "Урок 1. Алфавит, звуки и правила чтения слогов", hours: 3, desc: "Чтение: разбери открытый и закрытый слог, прочитай вслух 40 базовых слов без подглядывания в русскую транскрипцию." },
    { id: "en_2", stage: "Ступень 1 • База и Чтение (A1)", title: "Урок 2. Местоимения и глагол to be", hours: 4, desc: "Грамматика: составь 15 простых предложений о себе, своем возрасте, городе и профессии (I am a motorman, We are on watch)." },
    { id: "en_3", stage: "Ступень 1 • База и Чтение (A1)", title: "Урок 3. Порядок слов и построение вопросов", hours: 5, desc: "Синтаксис: отработай схему Кто + Действие + Где/Когда и научись задавать вопросы (Where is..., Do you have..., How much...)." },
    { id: "en_4", stage: "Ступень 1 • База и Чтение (A1)", title: "Урок 4. 300 опорных глаголов и бытовых слов", hours: 10, desc: "Словарь: выучи самые частые действия (go, take, check, open, start, stop, repair, need) и базовые существительные." },
    { id: "en_5", stage: "Ступень 1 • База и Чтение (A1)", title: "Урок 5. Настоящее простое время (Present Simple)", hours: 6, desc: "Грамматика: опиши свой обычный рабочий день, смену на складе и распорядок вахты на судне." },
    { id: "en_6", stage: "Ступень 1 • База и Чтение (A1)", title: "Урок 6. Прошедшее простое время (Past Simple)", hours: 7, desc: "Грамматика: выучи 40 неправильных глаголов и напиши короткий рассказ о своих 3 навигациях в Обской губе и Карском море." },
    { id: "en_7", stage: "Ступень 1 • База и Чтение (A1)", title: "Урок 7. Будущее время (Future Simple и going to)", hours: 5, desc: "Грамматика: сформулируй свои цели на 2027 год — переезд в Актау, учебу в Yessenov University и выход в море." },
    { id: "en_8", stage: "Ступень 2 • Разговор, Слух и Письмо (A2)", title: "Урок 8. Модальные глаголы (can, must, have to, should)", hours: 6, desc: "Практика: разбери разницу между «можно», «обязан по уставу» и «следует сделать» — основа всех инструкций на судне." },
    { id: "en_9", stage: "Ступень 2 • Разговор, Слух и Письмо (A2)", title: "Урок 9. Цифры, время, давление, температура и координаты", hours: 5, desc: "Аудирование: научись быстро воспринимать на слух двузначные и трехзначные числа, часы, бары, градусы и даты." },
    { id: "en_10", stage: "Ступень 2 • Разговор, Слух и Письмо (A2)", title: "Урок 10. Разговорные диалоги: аэропорт, граница, банк, жилье", hours: 10, desc: "Разговор: отработай реальные фразы для прохождения паспортного контроля, открытия счета и аренды квартиры." },
    { id: "en_11", stage: "Ступень 2 • Разговор, Слух и Письмо (A2)", title: "Урок 11. Письмо (Writing): анкета моряка и деловое письмо", hours: 7, desc: "Письмо: заполни образец Application Form на английском и напиши короткое сопроводительное письмо в крюинг." },
    { id: "en_12", stage: "Ступень 2 • Разговор, Слух и Письмо (A2)", title: "Урок 12. Аудирование (Listening): живая речь с субтитрами", hours: 15, desc: "Слух: посмотри 15 часов видео или сериалов с английскими субтитрами, привыкая к скорости и интонации носителей." },
    { id: "en_13", stage: "Ступень 2 • Разговор, Слух и Письмо (A2)", title: "Урок 13. Уверенный рассказ о себе (Self-Introduction)", hours: 6, desc: "Речь: запиши на диктофон и доведи до автоматизма 2-минутный рассказ о своем опыте моториста и механика." },
    { id: "en_14", stage: "Ступень 3 • Морской технический язык (SMCP)", title: "Урок 14. Устройство судового дизеля на английском", hours: 12, desc: "Тех-словарь: Main Engine, Piston, Cylinder Liner, Fuel Injector, Turbocharger, Crankshaft, Bearings — 60 ключевых терминов." },
    { id: "en_15", stage: "Ступень 3 • Морской технический язык (SMCP)", title: "Урок 15. Судовые системы и вспомогательные механизмы", hours: 12, desc: "Тех-словарь: Centrifugal/Gear Pumps, Purifier, Boiler, Bilge & Ballast System, Cooling Water, Air Compressor." },
    { id: "en_16", stage: "Ступень 3 • Морской технический язык (SMCP)", title: "Урок 16. Инструменты и ремонт в машинном отделении", hours: 8, desc: "Тех-словарь: Wrenches, Spanners, Torque, Feeler Gauge, Overhaul, Dismantle, Assemble, Leak, Vibration." },
    { id: "en_17", stage: "Ступень 3 • Морской технический язык (SMCP)", title: "Урок 17. Чтение мануалов, чек-листов и аварийных табличек", hours: 10, desc: "Чтение: разбери реальный чек-лист приема вахты (Engine Room Watchkeeping) и предупреждающие знаки безопасности." },
    { id: "en_18", stage: "Ступень 3 • Морской технический язык (SMCP)", title: "Урок 18. Стандартные морские фразы ИМО (IMO SMCP)", hours: 10, desc: "Связь: отработай команды между мостиком и МО, доклады о запуске двигателя и действия при тревогах (Fire, Flooding, Blackout)." },
    { id: "en_19", stage: "Ступень 3 • Морской технический язык (SMCP)", title: "Урок 19. Ведение машинного журнала (Engine Room Logbook)", hours: 6, desc: "Письмо: научись записывать параметры работы ГД/ДГ и короткие рапорты о замене фильтров и устранении утечек." },
    { id: "en_20", stage: "Ступень 4 • Аттестация (Международный флот и США)", title: "Урок 20. Понимание команд старшего механика с акцентами", hours: 12, desc: "Аудирование: тренировка восприятия английского с филиппинским, индийским и европейским акцентами." },
    { id: "en_21", stage: "Ступень 4 • Аттестация (Международный флот и США)", title: "Урок 21. Собеседование в иностранный крюинг по дизелям", hours: 10, desc: "Интервью: отработай ответы на 25 типовых вопросов суперинтенданта по эксплуатации СЭУ и действиям при аварии." },
    { id: "en_22", stage: "Ступень 4 • Аттестация (Международный флот и США)", title: "Урок 22. Пробный Marlins English Test (цель 75%+)", hours: 15, desc: "Аттестация: пройди тренировочный тест Marlins (аудирование, грамматика, числа, чтение) на проходной балл 75%+." },
    { id: "en_23", stage: "Ступень 4 • Аттестация (Международный флот и США)", title: "Урок 23. Финальный рубеж: регламенты USCG и интервью", hours: 10, desc: "Финал: свободное 5-минутное техническое интервью и понимание базовых требований Береговой охраны США (USCG) при проверке судна." }
  ];

  let showAllLessons = false;

  function ensureEnglishState() {
    if (typeof state === "undefined") return false;
    if (!state.english) {
      state.english = {
        completed: {},
        minutes: 0,
        customLessons: []
      };
    }
    if (!state.english.completed) state.english.completed = {};
    if (!state.english.customLessons) state.english.customLessons = [];
    if (typeof state.english.minutes !== "number") state.english.minutes = 0;
    return true;
  }

  function getAllLessons() {
    ensureEnglishState();
    return [...DEFAULT_LESSONS, ...state.english.customLessons];
  }

  function formatHours(mins) {
    const h = Math.floor(mins / 60);
    const m = mins % 60;
    return `${h} ч ${m} мин`;
  }

  function syncWithModule5(pct) {
    if (typeof state === "undefined" || !state.progress) return;
    const m5Tasks = ["t5_1","t5_2","t5_3","t5_4","t5_5","t5_6","t5_7","t5_8","t5_9","t5_10","t5_11","t5_12","t5_13","t5_14"];
    const totalVal = (pct / 100) * m5Tasks.length;
    m5Tasks.forEach((tid, idx) => {
      if (totalVal >= idx + 1) state.progress[tid] = 100;
      else if (totalVal > idx) state.progress[tid] = Math.round((totalVal - idx) * 100);
      else state.progress[tid] = 0;
    });
    if (typeof renderModulesOnly === "function" && typeof updateHeroUI === "function" && typeof calcMetrics === "function") {
      renderModulesOnly();
      updateHeroUI(calcMetrics());
    }
  }

  function injectTabButtonAndPane() {
    const nav = document.querySelector(".nav-tabs");
    if (!nav || document.querySelector('[data-tab="english"]')) return;

    const finBtn = nav.querySelector('[data-tab="finance"]');
    const enBtn = document.createElement("button");
    enBtn.className = "tab-btn";
    enBtn.setAttribute("data-tab", "english");
    enBtn.textContent = "🇬🇧 Английский";

    if (finBtn) {
      nav.insertBefore(enBtn, finBtn);
    } else {
      nav.appendChild(enBtn);
    }

    const finPane = document.getElementById("tab-finance");
    const enPane = document.createElement("section");
    enPane.id = "tab-english";
    enPane.className = "tab-content";
    enPane.innerHTML = `<div id="english-container"></div>`;

    if (finPane && finPane.parentNode) {
      finPane.parentNode.insertBefore(enPane, finPane);
    }

    enBtn.onclick = () => {
      document.querySelectorAll(".tab-btn").forEach((b) => b.classList.remove("active"));
      document.querySelectorAll(".tab-content").forEach((c) => c.classList.remove("active"));
      enBtn.classList.add("active");
      enPane.classList.add("active");
      renderEnglishTab();
    };
  }

  function renderEnglishTab() {
    if (!ensureEnglishState()) return;
    const container = document.getElementById("english-container");
    if (!container) return;

    const lessons = getAllLessons();
    const totalCount = lessons.length;
    let doneCount = 0;
    let totalPlannedHours = 0;
    let donePlannedHours = 0;
    let currentLesson = null;
    let currentIndex = 0;

    lessons.forEach((l, idx) => {
      const hrs = Number(l.hours) || 5;
      totalPlannedHours += hrs;
      if (state.english.completed[l.id]) {
        doneCount++;
        donePlannedHours += hrs;
      } else if (!currentLesson) {
        currentLesson = l;
        currentIndex = idx;
      }
    });

    const pct = totalCount > 0 ? (doneCount / totalCount) * 100 : 0;
    const color = typeof getColorByPercent === "function" ? getColorByPercent(pct) : "#00f0ff";
    const circ = 263.9;
    const offset = circ - (pct / 100) * circ;

    const focusHtml = currentLesson
      ? `
        <div style="font-size:0.75rem; color:var(--neon-pink); font-weight:700; letter-spacing:0.8px; margin-bottom:4px;">
          ТЕКУЩИЙ УРОК (${currentIndex + 1} ИЗ ${totalCount}) • ${currentLesson.stage} • ⏱ ~${currentLesson.hours || 5} ч
        </div>
        <h2 style="font-size:1.25rem; margin-bottom:8px; color:#fff;">${currentLesson.title}</h2>
        <p style="font-size:0.92rem; color:var(--text-main); line-height:1.45; margin-bottom:14px; background:rgba(0,0,0,0.28); padding:12px; border-radius:10px; border-left:3px solid var(--neon-cyan);">
          ${currentLesson.desc}
        </p>
        <div style="display:flex; flex-wrap:wrap; gap:10px;">
          <button id="en-complete-current" class="btn-neon">✓ Тема изучена — открыть следующую</button>
          <button id="en-edit-current" class="btn-ghost">✏️ Изменить задание</button>
        </div>
      `
      : `
        <div style="font-size:0.8rem; color:var(--neon-green); font-weight:700; margin-bottom:4px;">ВСЕ ТЕМЫ ПРОЙДЕНЫ НА 100%</div>
        <h2 style="font-size:1.25rem; margin-bottom:8px;">Ты полностью готов к работе на международном флоте и тесту Marlins!</h2>
        <p style="font-size:0.9rem; color:var(--text-dim);">Можешь добавлять новые продвинутые темы ниже или повторять пройденный материал.</p>
      `;

    let listHtml = "";
    if (showAllLessons) {
      listHtml = `
        <div class="fin-card glass" style="margin-top:16px;">
          <div style="display:flex; justify-content:space-between; align-items:center; flex-wrap:wrap; gap:10px; margin-bottom:12px;">
            <h3 style="margin:0;">📚 Полная программа обучения (${doneCount} / ${totalCount} тем • ~${donePlannedHours} / ${totalPlannedHours} ч)</h3>
            <button id="en-add-custom" class="btn-neon" style="padding:6px 12px; font-size:0.8rem;">+ Добавить свою тему</button>
          </div>
          <div style="display:flex; flex-direction:column; gap:8px;">
            ${lessons
              .map((l, idx) => {
                const isDone = !!state.english.completed[l.id];
                const isCurrent = currentLesson && currentLesson.id === l.id;
                const isCustom = l.id.startsWith("en_cust_");
                return `
                  <div style="padding:10px 12px; border-radius:10px; background:${isCurrent ? "rgba(0,240,255,0.1)" : "rgba(255,255,255,0.03)"}; border:1px solid ${isCurrent ? "rgba(0,240,255,0.45)" : "rgba(255,255,255,0.07)"}; display:flex; justify-content:space-between; align-items:center; gap:10px; flex-wrap:wrap;">
                    <div style="flex:1; min-width:230px;">
                      <div style="font-size:0.72rem; color:${isCurrent ? "var(--neon-cyan)" : "var(--text-dim)"}; display:flex; align-items:center; gap:8px; flex-wrap:wrap;">
                        <span>${isCurrent ? "▶ ТЕКУЩАЯ ТЕМА • " : ""}${l.stage}</span>
                        <span style="background:rgba(255,184,0,0.14); color:var(--neon-gold); border:1px solid rgba(255,184,0,0.35); padding:1px 7px; border-radius:99px; font-weight:700;">⏱ ~${l.hours || 5} ч</span>
                      </div>
                      <div style="font-weight:700; font-size:0.92rem; margin-top:2px; ${isDone ? "text-decoration:line-through; color:var(--text-dim);" : ""}">${l.title}</div>
                      <div style="font-size:0.8rem; color:var(--text-dim); margin-top:3px;">${l.desc}</div>
                    </div>
                    <div style="display:flex; gap:6px; align-items:center;">
                      <button class="btn-done" data-en-toggle="${l.id}">${isDone ? "✓ Пройдено" : "Отметить"}</button>
                      ${isCustom ? `<button class="btn-ghost" data-en-del="${l.id}" style="padding:5px 8px; color:#ff4d6d;">✕</button>` : ""}
                    </div>
                  </div>
                `;
              })
              .join("")}
          </div>
        </div>
      `;
    }

    container.innerHTML = `
      <div class="fin-card glass" style="display:flex; flex-wrap:wrap; align-items:center; gap:20px; margin-bottom:16px;">
        <div style="position:relative; width:110px; height:110px; flex-shrink:0; margin:0 auto;">
          <svg style="width:100%; height:100%; transform:rotate(-90deg);" viewBox="0 0 100 100">
            <circle cx="50" cy="50" r="42" fill="none" stroke="rgba(255,255,255,0.08)" stroke-width="10"></circle>
            <circle cx="50" cy="50" r="42" fill="none" stroke="${color}" stroke-width="10" stroke-linecap="round"
              stroke-dasharray="${circ}" stroke-dashoffset="${offset}" style="transition:all 0.4s ease; filter:drop-shadow(0 0 8px ${color});"></circle>
          </svg>
          <div style="position:absolute; inset:0; display:flex; flex-direction:column; align-items:center; justify-content:center;">
            <span style="font-size:1.3rem; font-weight:800; color:${color};">${Math.round(pct)}%</span>
            <span style="font-size:0.62rem; color:var(--text-dim);">АНГЛИЙСКИЙ</span>
          </div>
        </div>

        <div style="flex:1; min-width:260px;">
          ${focusHtml}
        </div>
      </div>

      <div class="fin-card glass" style="display:flex; flex-wrap:wrap; justify-content:space-between; align-items:center; gap:14px;">
        <div>
          <div style="font-size:0.75rem; color:var(--text-dim); letter-spacing:0.8px;">⏱ СЧЕТЧИК ПРАКТИКИ АНГЛИЙСКОГО</div>
          <div style="font-size:1.35rem; font-weight:800; color:var(--neon-cyan); margin-top:2px;">
            ${formatHours(state.english.minutes)} <span style="font-size:0.85rem; color:var(--text-dim); font-weight:500;">(пройдено ${doneCount} из ${totalCount} тем • план ${totalPlannedHours} ч)</span>
          </div>
        </div>
        <div style="display:flex; flex-wrap:wrap; gap:8px;">
          <button class="btn-ghost" data-add-min="15">+15 мин</button>
          <button class="btn-ghost" data-add-min="30">+30 мин</button>
          <button class="btn-ghost" data-add-min="60">+1 час</button>
          <button class="btn-ghost" data-add-min="-15" style="color:var(--text-dim);">-15м</button>
          <button id="en-toggle-list" class="btn-neon">${showAllLessons ? "▲ Свернуть список тем" : "📜 Весь список тем (" + totalCount + ")"}</button>
        </div>
      </div>

      ${listHtml}
    `;

    const completeBtn = document.getElementById("en-complete-current");
    if (completeBtn && currentLesson) {
      completeBtn.onclick = () => {
        state.english.completed[currentLesson.id] = true;
        if (typeof playBeep === "function") playBeep(680, 0.16);
        syncWithModule5(((doneCount + 1) / totalCount) * 100);
        if (typeof scheduleSave === "function") scheduleSave();
        renderEnglishTab();
      };
    }

    const editBtn = document.getElementById("en-edit-current");
    if (editBtn && currentLesson) {
      editBtn.onclick = () => openLessonModal(currentLesson);
    }

    const toggleListBtn = document.getElementById("en-toggle-list");
    if (toggleListBtn) {
      toggleListBtn.onclick = () => {
        showAllLessons = !showAllLessons;
        renderEnglishTab();
      };
    }

    const addCustomBtn = document.getElementById("en-add-custom");
    if (addCustomBtn) {
      addCustomBtn.onclick = () => openLessonModal(null);
    }

    container.querySelectorAll("[data-add-min]").forEach((btn) => {
      btn.onclick = () => {
        const delta = Number(btn.getAttribute("data-add-min")) || 0;
        state.english.minutes = Math.max(0, state.english.minutes + delta);
        if (delta > 0 && typeof playBeep === "function") playBeep(520, 0.08);
        if (typeof scheduleSave === "function") scheduleSave();
        renderEnglishTab();
      };
    });

    container.querySelectorAll("[data-en-toggle]").forEach((btn) => {
      btn.onclick = () => {
        const id = btn.getAttribute("data-en-toggle");
        state.english.completed[id] = !state.english.completed[id];
        if (typeof playBeep === "function") playBeep(600, 0.1);
        const newDone = getAllLessons().filter((x) => state.english.completed[x.id]).length;
        syncWithModule5((newDone / totalCount) * 100);
        if (typeof scheduleSave === "function") scheduleSave();
        renderEnglishTab();
      };
    });

    container.querySelectorAll("[data-en-del]").forEach((btn) => {
      btn.onclick = () => {
        const id = btn.getAttribute("data-en-del");
        state.english.customLessons = state.english.customLessons.filter((x) => x.id !== id);
        delete state.english.completed[id];
        if (typeof scheduleSave === "function") scheduleSave();
        renderEnglishTab();
      };
    });
  }

  function openLessonModal(existingLesson) {
    let modal = document.getElementById("en-custom-modal");
    if (!modal) {
      modal = document.createElement("div");
      modal.id = "en-custom-modal";
      modal.style.cssText = "position:fixed;inset:0;background:rgba(5,4,12,0.84);backdrop-filter:blur(8px);z-index:9999;display:flex;align-items:center;justify-content:center;padding:16px;";
      document.body.appendChild(modal);
    }
    modal.innerHTML = `
      <div style="background:#121024;border:1px solid #00f0ff;border-radius:16px;padding:20px;max-width:420px;width:100%;box-shadow:0 0 28px rgba(0,240,255,0.28);">
        <h3 style="margin-bottom:12px;color:#00f0ff;">${existingLesson ? "Изменить задание урока" : "Добавить новую тему"}</h3>
        <input id="en-m-title" type="text" placeholder="Название темы" value="${existingLesson ? existingLesson.title : ""}"
          style="width:100%;padding:9px;margin-bottom:10px;border-radius:8px;background:rgba(255,255,255,0.08);border:1px solid rgba(255,255,255,0.2);color:#fff;" />
        <input id="en-m-hours" type="number" min="1" max="200" placeholder="Примерное время изучения (часов)" value="${existingLesson ? (existingLesson.hours || 5) : 5}"
          style="width:100%;padding:9px;margin-bottom:10px;border-radius:8px;background:rgba(255,255,255,0.08);border:1px solid rgba(255,255,255,0.2);color:#fff;" />
        <textarea id="en-m-desc" rows="3" placeholder="Что нужно сделать (чтение, письмо, грамматика...)"
          style="width:100%;padding:9px;margin-bottom:14px;border-radius:8px;background:rgba(255,255,255,0.08);border:1px solid rgba(255,255,255,0.2);color:#fff;">${existingLesson ? existingLesson.desc : ""}</textarea>
        <div style="display:flex;gap:8px;justify-content:flex-end;">
          <button id="en-m-cancel" class="btn-ghost">Отмена</button>
          <button id="en-m-save" class="btn-neon">Сохранить</button>
        </div>
      </div>
    `;
    modal.style.display = "flex";
    document.getElementById("en-m-cancel").onclick = () => (modal.style.display = "none");
    document.getElementById("en-m-save").onclick = () => {
      const t = document.getElementById("en-m-title").value.trim();
      const h = Math.max(1, Number(document.getElementById("en-m-hours").value) || 5);
      const d = document.getElementById("en-m-desc").value.trim();
      if (!t) return;
      if (existingLesson) {
        existingLesson.title = t;
        existingLesson.hours = h;
        existingLesson.desc = d || existingLesson.desc;
      } else {
        state.english.customLessons.push({
          id: "en_cust_" + Date.now(),
          stage: "Своя тема • Индивидуальный план",
          title: t,
          hours: h,
          desc: d || "Практическая отработка темы"
        });
      }
      if (typeof scheduleSave === "function") scheduleSave();
      modal.style.display = "none";
      renderEnglishTab();
    };
  }

  function bootEnglish() {
    injectTabButtonAndPane();
    renderEnglishTab();
  }

  window.addEventListener("load", () => setTimeout(bootEnglish, 500));
  setTimeout(bootEnglish, 1500);
})();
