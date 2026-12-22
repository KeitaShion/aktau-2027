(function () {
  function initTaskConstructor() {
    if (typeof APP_DATA === "undefined" || typeof state === "undefined" || typeof renderModulesOnly !== "function") {
      setTimeout(initTaskConstructor, 300);
      return;
    }

    if (!state.customTasks) state.customTasks = {};

    function injectSavedCustomTasks() {
      APP_DATA.modules.forEach((mod) => {
        const list = state.customTasks[mod.id] || [];
        if (!list.length) return;
        let customSg = mod.subgroups.find((s) => s.id === mod.id + "_custom");
        if (!customSg) {
          customSg = {
            id: mod.id + "_custom",
            title: "✨ Мои добавленные задачи",
            tasks: []
          };
          mod.subgroups.push(customSg);
        }
        customSg.tasks = list.map((t) => ({
          id: t.id,
          name: t.name,
          deadline: t.deadline || "Без срока",
          window: t.window || "Своя задача",
          isCustom: true
        }));
      });
    }

    const origRender = window.renderModulesOnly;
    window.renderModulesOnly = function () {
      injectSavedCustomTasks();
      origRender();

      const cards = document.querySelectorAll("#modules-container .module-card");
      cards.forEach((card, idx) => {
        const mod = APP_DATA.modules[idx];
        if (!mod) return;
        const body = card.querySelector(".module-body");
        if (!body) return;

        // Add delete button to custom tasks
        const customTasks = state.customTasks[mod.id] || [];
        customTasks.forEach((ct) => {
          const slider = body.querySelector(`input[data-task="${ct.id}"]`);
          if (slider && slider.parentElement && !slider.parentElement.querySelector(".btn-del-custom")) {
            const delBtn = document.createElement("button");
            delBtn.className = "btn-ghost btn-del-custom";
            delBtn.textContent = "✕";
            delBtn.title = "Удалить свою задачу";
            delBtn.style.cssText = "padding:4px 7px; color:#ff4d94; border-color:rgba(255,77,148,0.4); font-size:0.75rem;";
            delBtn.onclick = () => {
              state.customTasks[mod.id] = (state.customTasks[mod.id] || []).filter((x) => x.id !== ct.id);
              delete state.progress[ct.id];
              const sg = mod.subgroups.find((s) => s.id === mod.id + "_custom");
              if (sg && state.customTasks[mod.id].length === 0) {
                mod.subgroups = mod.subgroups.filter((s) => s.id !== mod.id + "_custom");
              }
              if (typeof scheduleSave === "function") scheduleSave();
              window.renderModulesOnly();
              if (typeof updateHeroUI === "function" && typeof calcMetrics === "function") {
                updateHeroUI(calcMetrics());
              }
            };
            slider.parentElement.appendChild(delBtn);
          }
        });

        // Add "+ Своя задача" button at bottom of module
        if (!body.querySelector(".btn-add-custom-task")) {
          const addBtn = document.createElement("button");
          addBtn.className = "btn-neon btn-add-custom-task";
          addBtn.textContent = "+ Добавить свою задачу в этот блок";
          addBtn.style.cssText = "width:100%; margin-top:6px; padding:8px; font-size:0.82rem;";
          addBtn.onclick = () => {
            const name = prompt("Название новой задачи:");
            if (!name || !name.trim()) return;
            const deadline = prompt("Срок / ориентир (например: 15.03.2027 или Окно А):", "В ближайшем окне") || "Своя задача";
            const newTask = {
              id: "cust_" + Date.now(),
              name: name.trim(),
              deadline: deadline.trim(),
              window: "Своя"
            };
            if (!state.customTasks[mod.id]) state.customTasks[mod.id] = [];
            state.customTasks[mod.id].push(newTask);
            if (typeof playBeep === "function") playBeep(560, 0.08);
            if (typeof scheduleSave === "function") scheduleSave();
            window.renderModulesOnly();
            if (typeof updateHeroUI === "function" && typeof calcMetrics === "function") {
              updateHeroUI(calcMetrics());
            }
          };
          body.appendChild(addBtn);
        }
      });
    };

    window.renderModulesOnly();
    if (typeof updateHeroUI === "function" && typeof calcMetrics === "function") {
      updateHeroUI(calcMetrics());
    }
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", () => setTimeout(initTaskConstructor, 400));
  } else {
    setTimeout(initTaskConstructor, 400);
  }
})();
