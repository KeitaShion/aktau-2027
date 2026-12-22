(function () {
  const DEFAULT_LESSONS = [
    { id: "en_1", stage: "Ступень 1 · База и Чтение (A1)", title: "Урок 1. Алфавит, звуки и правила чтения слогов", task: "Чтение: разбери открытый и закрытый слог, прочитай вслух 40 базовых слов без подглядывания в русскую транскрипцию.", done: false },
    { id: "en_2", stage: "Ступень 1 · База и Чтение (A1)", title: "Урок 2. Местоимения и глагол to be (Кто я и откуда)", task: "Грамматика + Письмо: составь и напиши 10 простых предложений о себе, своем возрасте, профессии моториста и городе.", done: false },
    { id: "en_3", stage: "Ступень 1 · База и Чтение (A1)", title: "Урок 3. Строгий порядок слов и построение вопросов", task: "Грамматика: отработай схему Кто + Действие + Где/Когда. Напиши 10 вопросов, которые задают в поездке и на собеседовании.", done: false },
    { id: "en_4", stage: "Ступень 1 · База и Чтение (A1)", title: "Урок 4. 300 опорных глаголов действия и бытовых слов", task: "Словарь + Чтение: выучи самые частые глаголы (work, go, take, check, fix, open, close) и прочитай с ними короткий текст.", done: false },
    { id: "en_5", stage: "Ступень 1 · База и Чтение (A1)", title: "Урок 5. Настоящее простое время (Present Simple)", task: "Грамматика + Письмо: опиши свой обычный рабочий день и распорядок вахты в 8–10 предложениях.", done: false },
    { id: "en_6", stage: "Ступень 1 · База и Чтение (A1)", title: "Урок 6. Прошедшее простое время (Past Simple)", task: "Письмо + Речь: напиши короткий рассказ о своих 3 навигациях в Обской губе и Карском море, используя прошедшее время.", done: false },
    { id: "en_7", stage: "Ступень 1 · База и Чтение (A1)", title: "Урок 7. Будущее время (Future Simple и going to)", task: "Речь: сформулируй 10 предложений о своих планах на переезд в Актау, учебу в Yessenov University и работу на флоте.", done: false },
    { id: "en_8", stage: "Ступень 2 · Разговорный быт, Слух и Письмо (A2)", title: "Урок 8. Модальные глаголы (can, must, have to, should)", task: "Чтение + Грамматика: разбери разницу между обязанностью и запретом (must / must not) на примерах техники безопасности.", done: false },
    { id: "en_9", stage: "Ступень 2 · Разговорный быт, Слух и Письмо (A2)", title: "Урок 9. Числительные, время, даты, давление и температура", task: "Слух + Чтение: научись быстро называть и понимать на слух время вахты, даты документов, бары, градусы и обороты (RPM).", done: false },
    { id: "en_10", stage: "Ступень 2 · Разговорный быт, Слух и Письмо (A2)", title: "Урок 10. Повседневный диалог: аэропорт, банк, жилье в Актау", task: "Разговор: отработай вслух 4 типовых диалога — прохождение границы, открытие счета, покупка сим-карты и аренда квартиры.", done: false },
    { id: "en_11", stage: "Ступень 2 · Разговорный быт, Слух и Письмо (A2)", title: "Урок 11. Практика письма: анкета моряка и базовое CV", task: "Письмо: заполни шаблон морской анкеты (Application Form) и напиши краткое резюме на английском без переводчика.", done: false },
    { id: "en_12", stage: "Ступень 2 · Разговорный быт, Слух и Письмо (A2)", title: "Урок 12. Аудирование: живая речь с английскими субтитрами", task: "Слух: посмотри 3–4 технических или бытовых ролика по 10 минут с английскими субтитрами, выписывая незнакомые фразы.", done: false },
    { id: "en_13", stage: "Ступень 2 · Разговорный быт, Слух и Письмо (A2)", title: "Урок 13. Уверенный рассказ о себе (Self-Introduction на 2 мин)", task: "Речь: запиши на диктофон свой 2-минутный рассказ о себе, образовании и опыте работы с дизелями, проверь произношение.", done: false },
    { id: "en_14", stage: "Ступень 3 · Технический и Читательский морской язык (SMCP)", title: "Урок 14. Устройство главного судового дизеля (Main Engine)", task: "Словарь + Чтение: выучи английские названия узлов (Pistons, Cylinder Liner, Valves, Turbocharger, Fuel Injector).", done: false },
    { id: "en_15", stage: "Ступень 3 · Технический и Читательский морской язык (SMCP)", title: "Урок 15. Судовые системы, насосы и сепараторы", task: "Чтение: разбери термины Bilge, Ballast, Cooling Water, Lub Oil, Purifier, Boiler и прочитай схему системы.", done: false },
    { id: "en_16", stage: "Ступень 3 · Технический и Читательский морской язык (SMCP)", title: "Урок 16. Инструменты, ремонт и техобслуживание (Maintenance)", task: "Словарь: выучи названия ключей, датчиков (Gauges), фильтров, прокладок и глаголы ремонта (dismantle, clean, replace).", done: false },
    { id: "en_17", stage: "Ступень 3 · Технический и Читательский морской язык (SMCP)", title: "Урок 17. Чтение технических инструкций и аварийных табличек", task: "Чтение: возьми реальный мануал судового дизеля или насоса на английском и переведи 2 страницы пошаговой инструкции.", done: false },
    { id: "en_18", stage: "Ступень 3 · Технический и Читательский морской язык (SMCP)", title: "Урок 18. Стандартные морские фразы ИМО (IMO SMCP)", task: "Речь + Слух: выучи команды телеграфа, доклады вахтенного моториста и фразы при тревогах (Fire, Flooding, Blackout).", done: false },
    { id: "en_19", stage: "Ступень 3 · Технический и Читательский морской язык (SMCP)", title: "Урок 19. Письмо: ведение машинного журнала (Engine Logbook)", task: "Письмо: напиши 5 образцов записей в вахтенный журнал о смене фильтров, проверке уровня масла и передаче вахты.", done: false },
    { id: "en_20", stage: "Ступень 4 · Аттестация (Международный флот и США)", title: "Урок 20. Понимание устных приказов стармеха (Chief Engineer)", task: "Слух: потренируй восприятие быстрых технических команд с разными акцентами (филиппинский, индийский, европейский).", done: false },
    { id: "en_21", stage: "Ступень 4 · Аттестация (Международный флот и США)", title: "Урок 21. Собеседование в иностранный крюинг", task: "Речь: отработай ответы на 15 частых вопросов крюинг-менеджера о запуске дизеля, неисправностях и действиях при аварии.", done: false },
    { id: "en_22", stage: "Ступень 4 · Аттестация (Международный флот и США)", title: "Урок 22. Пробный тест Marlins English Test (цель 75%+)", task: "Аттестация: пройди полный тренировочный тест Marlins (аудирование, грамматика, цифры, чтение) на результат от 75%.", done: false },
    { id: "en_23", stage: "Ступень 4 · Аттестация (Международный флот и США)", title: "Урок 23. Финальный зачет: 5-минутное интервью и правила USCG", task: "Финал: прочитай базовый чек-лист проверки машинного отделения Береговой охраной США (USCG) и проведи 5-минутный самозачет.", done: false }
  ];

  function ensureEnglishState() {
    if (!window.state) window.state = {};
    if (!state.english) {
      state.english = {
        minutes: 0,
        lessons: JSON.parse(JSON.stringify(DEFAULT_LESSONS)),
        showAll: false
      };
    }
    if (!Array.isArray(state.english.lessons) || state.english.lessons.length === 0) {
      state.english.lessons = JSON.parse(JSON.stringify(DEFAULT_LESSONS));
    }
    if (typeof state.english.minutes !== "number") state.english.minutes = 0;
  }

  function calcEnglishPct() {
    ensureEnglishState();
    const list = state.english.lessons;
    if (!list.length) return 0;
    const doneCount = list.filter((l) => l.done).length;
    return (doneCount / list.length) * 100;
  }

  function syncWithModule5(pct) {
    if (!window.APP_DATA || !Array.isArray(APP_DATA.modules)) return;
    const mod5 = APP_DATA.modules.find((m) => m.id === "m5");
    if (!mod5) return;
    const allTasks = [];
    mod5.subgroups.forEach((sg) => sg.tasks.forEach((t) => allTasks.push(t)));
    if (!allTasks.length) return;
    const targetDone = Math.round((pct / 100) * allTasks.length);
    allTasks.forEach((t, idx) => {
      if (idx < targetDone) {
        state.progress[t.id] = 100;
      }
    });
    if (typeof renderModulesOnly === "function") renderModulesOnly();
    if (typeof updateHeroUI === "function" && typeof calcMetrics === "function") {
      updateHeroUI(calcMetrics());
    }
  }

  function injectTabButtonAndPane() {
    const nav = document.querySelector(".nav-tabs");
    if (!nav || document.getElementById("en-tab-btn")) return;

    const btn = document.createElement("button");
    btn.id = "en-tab-btn";
    btn.className = "tab-btn";
    btn.setAttribute("data-tab", "english");
    btn.textContent = "🇬🇧 Английский";

    const secondBtn = nav.children[1];
    if (secondBtn) {
      nav.insertBefore(btn, secondBtn);
    } else {
      nav.appendChild(btn);
    }

    let pane = document.getElementById("tab-english");
    if (!pane) {
      pane = document.createElement("section");
      pane.id = "tab-english";
      pane.className = "tab-content";
      const firstPane = document.getElementById("tab-roadmap");
      if (firstPane && firstPane.parentNode) {
        firstPane.parentNode.insertBefore(pane, firstPane.nextSibling);
      } else {
        document.querySelector(".app-shell").appendChild(pane);
      }
    }

    document.querySelectorAll(".tab-btn").forEach((b) => {
      b.onclick = () => {
        document.querySelectorAll(".tab-btn").forEach((x) => x.classList.remove("active"));
        document.querySelectorAll(".tab-content").forEach((c) => c.classList.remove("active"));
        b.classList.add("active");
        const target = document.getElementById("tab-" + b.getAttribute("data-tab"));
        if (target) target.classList.add("active");
        if (b.getAttribute("data-tab") === "english") renderEnglishTab();
      };
    });
  }

  function renderEnglishTab() {
    ensureEnglishState();
    const pane = document.getElementById("tab-english");
    if (!pane) return;

    const lessons = state.english.lessons;
    const total = lessons.length;
    const doneCount = lessons.filter((l) => l.done).length;
    const pct = calcEnglishPct();
    const color = typeof getColorByPercent === "function" ? getColorByPercent(pct) : "#00f0ff";
    const circ = 314.16;
    const offset = circ - (pct / 100) * circ;

    const hours = Math.floor(state.english.minutes / 60);
    const mins = state.english.minutes % 60;

    const currentIdx = lessons.findIndex((l) => !l.done);
    const currentLesson = currentIdx >= 0 ? lessons[currentIdx] : null;

    let focusHtml = "";
    if (currentLesson) {
      focusHtml = `
        <div style="font-size:0.75rem; color:var(--neon-cyan); font-weight:700; letter-spacing:0.6px; margin-bottom:4px;">
          ТЕКУЩИЙ УРОК (${currentIdx + 1} ИЗ ${total}) • ${currentLesson.stage}
        </div>
        <div style="font-size:1.15rem; font-weight:800; color:#fff; margin-bottom:8px;">
          ${currentLesson.title}
        </div>
        <div style="font-size:0.9rem; color:var(--text-main); line-height:1.45; background:rgba(0,0,0,0.28); padding:12px; border-radius:10px; border-left:3px solid var(--neon-pink); margin-bottom:14px;">
          ${currentLesson.task}
        </div>
        <div style="display:flex; flex-wrap:wrap; gap:10px;">
          <button id="en-complete-current" class="btn-neon">✓ Тема изучена — открыть следующую</button>
          <button id="en-edit-current" class="btn-ghost">✏️ Изменить задание</button>
        </div>
      `;
    } else {
      focusHtml = `
        <div style="font-size:1.15rem; font-weight:800; color:var(--neon-green); margin-bottom:6px;">
          🎉 Все ${total} тем программы пройдены!
        </div>
        <div style="font-size:0.88rem; color:var(--text-dim);">
          Ты готов к собеседованию в крюинг и сдаче Marlins English Test. Можешь добавить новые темы для углубления.
        </div>
      `;
    }

    let listHtml = "";
    if (state.english.showAll) {
      listHtml = `
        <div class="fin-card glass" style="margin-top:14px;">
          <div style="display:flex; justify-content:space-between; align-items:center; flex-wrap:wrap; gap:8px; margin-bottom:12px;">
            <h3 style="margin:0;">📜 Полный учебный план (${doneCount} / ${total})</h3>
            <button id="en-add-topic" class="btn-neon" style="padding:6px 12px; font-size:0.8rem;">+ Добавить свою тему</button>
          </div>
          <div style="max-height:420px; overflow-y:auto; padding-right:4px;">
            ${lessons
              .map((l, i) => {
                const isCur = i === currentIdx;
                const statusBadge = l.done
                  ? `<span style="color:var(--neon-green); font-weight:700; font-size:0.75rem;">✓ ПРОЙДЕНО</span>`
                  : isCur
                  ? `<span style="color:var(--neon-pink); font-weight:700; font-size:0.75rem;">▶ СЕЙЧАС</span>`
                  : `<span style="color:var(--text-dim); font-size:0.75rem;">В ОЧЕРЕДИ</span>`;
                return `
                  <div class="task-row ${l.done ? "done" : ""}" style="${isCur ? "background:rgba(255,77,148,0.08); border-radius:8px; padding:8px;" : ""}">
                    <div class="task-info">
                      <div style="font-size:0.7rem; color:var(--neon-cyan);">${l.stage}</div>
                      <div class="task-name">${l.title}</div>
                      <div style="font-size:0.78rem; color:var(--text-dim); margin-top:2px;">${l.task}</div>
                    </div>
                    <div class="task-controls">
                      ${statusBadge}
                      <button class="btn-done" data-en-toggle="${l.id}">${l.done ? "↺" : "✓"}</button>
                      <button class="btn-ghost" style="padding:4px 8px; font-size:0.75rem; color:#ff6b8b;" data-en-del="${l.id}">✕</button>
                    </div>
                  </div>
                `;
              })
              .join("")}
          </div>
        </div>
      `;
    }

    pane.innerHTML = `
      <div class="hero-panel glass" style="margin-bottom:14px;">
        <div class="main-ring-wrap" style="width:130px; height:130px;">
          <svg class="ring-svg" viewBox="0 0 120 120">
            <circle class="ring-bg" cx="60" cy="60" r="50" style="stroke-width:10;" />
            <circle class="ring-fg" cx="60" cy="60" r="50" style="stroke-width:10; stroke:${color}; stroke-dasharray:${circ}; stroke-dashoffset:${offset}; filter:drop-shadow(0 0 8px ${color});" />
          </svg>
          <div class="ring-center">
            <div class="ring-value" style="font-size:1.4rem; color:${color};">${pct.toFixed(0)}%</div>
            <div class="ring-label">АНГЛИЙСКИЙ</div>
          </div>
        </div>
        <div style="flex:1; min-width:250px;">
          ${focusHtml}
        </div>
      </div>

      <div class="fin-card glass" style="display:flex; flex-wrap:wrap; justify-content:space-between; align-items:center; gap:12px;">
        <div>
          <div style="font-size:0.75rem; color:var(--text-dim); letter-spacing:0.6px;">⏱ СЧЕТЧИК ПРАКТИКИ АНГЛИЙСКОГО</div>
          <div style="font-size:1.25rem; font-weight:800; color:var(--neon-cyan); margin-top:2px;">
            ${hours} ч ${mins} мин <span style="font-size:0.8rem; color:var(--text-dim); font-weight:400;">(пройдено ${doneCount} из ${total} тем)</span>
          </div>
        </div>
        <div style="display:flex; flex-wrap:wrap; gap:8px;">
          <button class="btn-ghost" data-en-min="15">+15 мин</button>
          <button class="btn-ghost" data-en-min="30">+30 мин</button>
          <button class="btn-ghost" data-en-min="60">+1 час</button>
          <button class="btn-ghost" data-en-min="-15" style="color:#ff8fa3;">-15м</button>
          <button id="en-toggle-list" class="btn-neon">${state.english.showAll ? "▲ Свернуть список тем" : "📜 Весь список тем (" + total + ")"}</button>
        </div>
      </div>

      ${listHtml}
    `;

    const completeBtn = document.getElementById("en-complete-current");
    if (completeBtn && currentLesson) {
      completeBtn.onclick = () => {
        currentLesson.done = true;
        if (typeof playBeep === "function") playBeep(680, 0.16);
        syncWithModule5(calcEnglishPct());
        if (typeof scheduleSave === "function") scheduleSave();
        renderEnglishTab();
      };
    }

    const editBtn = document.getElementById("en-edit-current");
    if (editBtn && currentLesson) {
      editBtn.onclick = () => openEnglishModal(currentLesson);
    }

    const toggleListBtn = document.getElementById("en-toggle-list");
    if (toggleListBtn) {
      toggleListBtn.onclick = () => {
        state.english.showAll = !state.english.showAll;
        if (typeof scheduleSave === "function") scheduleSave();
        renderEnglishTab();
      };
    }

    const addTopicBtn = document.getElementById("en-add-topic");
    if (addTopicBtn) {
      addTopicBtn.onclick = () => openEnglishModal(null);
    }

    document.querySelectorAll("[data-en-min]").forEach((b) => {
      b.onclick = () => {
        const delta = Number(b.getAttribute("data-en-min"));
        state.english.minutes = Math.max(0, state.english.minutes + delta);
        if (typeof playBeep === "function") playBeep(520, 0.07);
        if (typeof scheduleSave === "function") scheduleSave();
        renderEnglishTab();
      };
    });

    document.querySelectorAll("[data-en-toggle]").forEach((b) => {
      b.onclick = () => {
        const id = b.getAttribute("data-en-toggle");
        const item = state.english.lessons.find((x) => x.id === id);
        if (item) {
          item.done = !item.done;
          if (typeof playBeep === "function") playBeep(item.done ? 660 : 400, 0.12);
          syncWithModule5(calcEnglishPct());
          if (typeof scheduleSave === "function") scheduleSave();
          renderEnglishTab();
        }
      };
    });

    document.querySelectorAll("[data-en-del]").forEach((b) => {
      b.onclick = () => {
        const id = b.getAttribute("data-en-del");
        state.english.lessons = state.english.lessons.filter((x) => x.id !== id);
        syncWithModule5(calcEnglishPct());
        if (typeof scheduleSave === "function") scheduleSave();
        renderEnglishTab();
      };
    });
  }

  function openEnglishModal(lessonObj) {
    let modal = document.getElementById("en-modal");
    if (!modal) {
      modal = document.createElement("div");
      modal.id = "en-modal";
      modal.style.cssText = "position:fixed;inset:0;background:rgba(5,4,12,0.82);backdrop-filter:blur(6px);z-index:999;display:flex;align-items:center;justify-content:center;padding:16px;";
      document.body.appendChild(modal);
    }
    const isEdit = !!lessonObj;
    modal.innerHTML = `
      <div class="glass" style="max-width:440px;width:100%;padding:20px;border:1px solid var(--neon-pink);">
        <h3 style="color:var(--neon-cyan);margin-bottom:12px;">${isEdit ? "✏️ Редактировать урок" : "➕ Новая тема по английскому"}</h3>
        <div style="display:flex;flex-direction:column;gap:10px;">
          <input id="en-m-stage" class="fin-input" style="width:100%;text-align:left;" placeholder="Ступень (например: Ступень 2 · Разговор)" value="${isEdit ? lessonObj.stage : "Дополнительная практика"}" />
          <input id="en-m-title" class="fin-input" style="width:100%;text-align:left;" placeholder="Название урока" value="${isEdit ? lessonObj.title : ""}" />
          <textarea id="en-m-task" class="fin-input" style="width:100%;text-align:left;min-height:80px;resize:vertical;" placeholder="Что именно нужно сделать (чтение, письмо, слова)">${isEdit ? lessonObj.task : ""}</textarea>
        </div>
        <div style="display:flex;justify-content:flex-end;gap:8px;margin-top:14px;">
          <button id="en-m-cancel" class="btn-ghost">Отмена</button>
          <button id="en-m-save" class="btn-neon">Сохранить</button>
        </div>
      </div>
    `;
    modal.style.display = "flex";
    document.getElementById("en-m-cancel").onclick = () => (modal.style.display = "none");
    document.getElementById("en-m-save").onclick = () => {
      const stage = document.getElementById("en-m-stage").value.trim() || "Практика";
      const title = document.getElementById("en-m-title").value.trim();
      const task = document.getElementById("en-m-task").value.trim() || "Отработать тему на практике.";
      if (!title) return;
      if (isEdit) {
        lessonObj.stage = stage;
        lessonObj.title = title;
        lessonObj.task = task;
      } else {
        state.english.lessons.push({
          id: "en_custom_" + Date.now(),
          stage,
          title,
          task,
          done: false
        });
      }
      if (typeof scheduleSave === "function") scheduleSave();
      modal.style.display = "none";
      renderEnglishTab();
    };
  }

  window.addEventListener("load", () => {
    setTimeout(() => {
      injectTabButtonAndPane();
      renderEnglishTab();
    }, 350);
  });
})();
