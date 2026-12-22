const SUPABASE_URL = "https://vwxzfpfnmcuambkfirdm.supabase.co";
const SUPABASE_KEY = "sb_publishable_6f9K1VWkG0ICJRrjcNdm6w_sQMoWRMP";
const STATE_ID = "keita_aktau_2027_v2";

const APP_DATA = {
  modules: [
    {
      id: "m1",
      tag: "МОДУЛЬ 01 // ВЕС 15%",
      name: "Операционная стабильность и стартовый кэш в РФ",
      weight: 15,
      subgroups: [
        {
          title: "1.1 Здоровье, режим и закрытие декабря на РЦ",
          steps: [
            { id: "s1_1", text: "Вылечить ухо, нос и спину, закрыть больничный 25 декабря", meta: "25.12.2026 • Здоровье" },
            { id: "s1_2", text: "Отработать 4 ночные смены в декабре (25, 26, 29, 30 дек.) без штрафов", meta: "30.12.2026 • Кэш" },
            { id: "s1_3", text: "Получить аванс 28 декабря и полный расчет 13 января (~58 000 ₽ за декабрь)", meta: "13.01.2027 • Выплаты" }
          ]
        },
        {
          title: "1.2 Переход на спокойный график в Тюмени (без качелей день/ночь)",
          steps: [
            { id: "s1_4", text: "Составить резюме: Водитель ричтрака / погрузчика (права B, C, стаж 2 года)", meta: "Окно А • Работа" },
            { id: "s1_5", text: "Обзвонить склады с фиксированным графиком (Ozon, WB, Свеза, Строй Двор, DNS)", meta: "Окно А • Поиск" },
            { id: "s1_6", text: "Позвонить кадровичке Роснефти после 13 января (уточнить вакансию без целевого долга)", meta: "14.01.2027 • Резерв" },
            { id: "s1_7", text: "Выйти на стабильную работу (только ночь или 2/2 в день) и отложить 60 000 ₽ на переезд", meta: "Фев–Май 2027 • Подушка" }
          ]
        }
      ]
    },
    {
      id: "m2",
      tag: "МОДУЛЬ 02 // ВЕС 20%",
      name: "Базовые документы и легальный выезд из РФ",
      weight: 20,
      subgroups: [
        {
          title: "2.1 Быстрый старт: образование и запрет на выезд (Январь)",
          steps: [
            { id: "s2_1", text: "Позвонить в колледж (Малиновского, 7) и уточнить прием на дубликат вкладыша диплома", meta: "Январь • Легкий старт" },
            { id: "s2_2", text: "Подать заявление на дубликат приложения к диплому СПО (изготовление 30 дней)", meta: "Январь • Критично" },
            { id: "s2_3", text: "Проверить базу ФССП на Госуслугах и закрыть текущий долг 4 400 ₽ (снять риск запрета)", meta: "Январь • Юридически" },
            { id: "s2_4", text: "Забрать готовый оригинал дубликата приложения к диплому с оценками", meta: "Февраль • Документ" }
          ]
        },
        {
          title: "2.2 Международный паспорт на 10 лет (Февраль–Март)",
          steps: [
            { id: "s2_5", text: "Подать анкету через Госуслуги на второй биометрический загранпаспорт (на 10 лет)", meta: "Февраль • Госуслуги" },
            { id: "s2_6", text: "Оплатить госпошлину 6 000 ₽ и пройти биометрию/фото в МВД Тюмени", meta: "Февраль • Пошлина" },
            { id: "s2_7", text: "Получить новый 10-летний загранпаспорт (до 2037 года) на руки", meta: "Март • Готово" }
          ]
        },
        {
          title: "2.3 Морские документы и свежие справки перед выездом (Май–Июнь)",
          steps: [
            { id: "s2_8", text: "Собрать и проверить все имеющиеся морские корочки (моторист-рулевой, ОБЖС, УЛМ/МК)", meta: "Апрель • Флот" },
            { id: "s2_9", text: "Сделать нотариальные копии паспорта РФ, загранпаспорта и диплома СПО (по 3 экз.)", meta: "Май • Нотариус" },
            { id: "s2_10", text: "Получить свежую медсправку формы 075/у и выписку о прививках для вуза РК", meta: "Июнь • Свежая справка" }
          ]
        }
      ]
    },
    {
      id: "m3",
      tag: "МОДУЛЬ 03 // ВЕС 25%",
      name: "Квартирный капитал (Суд 1/4 мамы -> 3/4 -> Продажа за 1+ млн ₽)",
      weight: 25,
      subgroups: [
        {
          title: "3.1 Оформление маминой 1/4 доли через суд",
          steps: [
            { id: "s3_1", text: "Собрать квитанцию мамы об оплате долга (4 455.92 ₽) и документы о наследстве бабушки", meta: "Январь • Доказательства" },
            { id: "s3_2", text: "Подать исковое заявление в суд Тюмени о фактическом принятии мамой 1/4 доли", meta: "Февраль • Суд" },
            { id: "s3_3", text: "Выступить свидетелем в суде вместе с отцом (подтвердить вывоз вещей бабушки)", meta: "Март • Заседание" },
            { id: "s3_4", text: "Получить решение суда и зарегистрировать 1/4 долю на маму в Росреестре (МФЦ)", meta: "Апрель • ЕГРН" }
          ]
        },
        {
          title: "3.2 Объединение в 3/4 и продажа доли за 1 000 000+ ₽",
          steps: [
            { id: "s3_5", text: "Направить нотариальное уведомление дяде о продаже 3/4 доли (ожидание 30 дней по ст. 250 ГК)", meta: "Апрель–Май • Закон" },
            { id: "s3_6", text: "Провести оценку и согласовать сделку с выкупщиками долей в Тюмени (чистыми 1+ млн ₽)", meta: "Май • Сделка" },
            { id: "s3_7", text: "Провести нотариальную сделку купли-продажи 3/4 доли и закрыть остаток долга ЖКУ", meta: "Июнь • Капитал" },
            { id: "s3_8", text: "Перевести капитал в валюту / на карту для безопасного ввоза в Казахстан", meta: "Июнь • Финансы" }
          ]
        }
      ]
    },
    {
      id: "m4",
      tag: "МОДУЛЬ 04 // ВЕС 15%",
      name: "Поступление в Yessenov University (Актау, Морская академия)",
      weight: 15,
      subgroups: [
        {
          title: "4.1 Подготовка и подача документов в приемную комиссию",
          steps: [
            { id: "s4_1", text: "Связаться с приемной комиссией Yessenov University (уточнить квоты и даты собеседования)", meta: "Май • Контакт" },
            { id: "s4_2", text: "Выбрать сокращенную программу (3 года) на русском языке: Эксплуатация СЭУ", meta: "Июнь • Программа" },
            { id: "s4_3", text: "Подать заявление, диплом СПО с вкладышем, 6 фото 3x4 и медсправку 075/у", meta: "20 июня – 15 июля • Подача" }
          ]
        },
        {
          title: "4.2 Зачисление, договор и нострификация",
          steps: [
            { id: "s4_4", text: "Пройти вступительное собеседование в университете (без ЕНТ для граждан РФ)", meta: "Июль • Собеседование" },
            { id: "s4_5", text: "Подписать договор на обучение и оплатить 1-й семестр / год", meta: "Август • Зачисление" },
            { id: "s4_6", text: "Сдать диплом СПО на процедуру признания (нострификации) через ЦОН в Актау", meta: "Сентябрь • ЦОН РК" }
          ]
        }
      ]
    },
    {
      id: "m5",
      tag: "МОДУЛЬ 05 // ВЕС 10%",
      name: "Английский язык (от А1 до рабочего морского Marlins 75%+)",
      weight: 10,
      subgroups: [
        {
          title: "5.1 Уровень А1 — Легкий старт и фундамент",
          steps: [
            { id: "s5_1", text: "Освоить правила чтения и базовое произношение (не бояться говорить вслух)", meta: "Блок 1 • Старт" },
            { id: "s5_2", text: "Выучить 300 самых частых бытовых слов и глаголов действия", meta: "Блок 1 • Словарь" },
            { id: "s5_3", text: "Освоить базовый порядок слов в предложении и 3 простых времени (Simple)", meta: "Блок 1 • Грамматика" }
          ]
        },
        {
          title: "5.2 Уровень А2 — Разговорный и понимание на слух",
          steps: [
            { id: "s5_4", text: "Отработать диалоги выживания: аэропорт, граница, банк, аренда квартиры, магазин", meta: "Блок 2 • Быт" },
            { id: "s5_5", text: "Выучить модальные глаголы (can, must, have to, should) для рабочих инструкций", meta: "Блок 2 • Команды" },
            { id: "s5_6", text: "Подготовить и выучить уверенный рассказ о себе и опыте работы (Self-Introduction)", meta: "Блок 2 • Речь" },
            { id: "s5_7", text: "Набрать 15 часов просмотра видео/диалогов с английскими субтитрами", meta: "Блок 2 • Слух" }
          ]
        },
        {
          title: "5.3 Технический и читательский морской язык (SMCP)",
          steps: [
            { id: "s5_8", text: "Выучить словарь узлов машинного отделения (главный двигатель, насосы, клапаны, сепараторы)", meta: "Блок 3 • Механика" },
            { id: "s5_9", text: "Научиться читать чек-листы вахты, инструкции по ТБ и аварийные таблички на судне", meta: "Блок 3 • Чтение" },
            { id: "s5_10", text: "Освоить стандартные морские фразы ИМО (SMCP) для общения на вахте и при тревогах", meta: "Блок 3 • Вахта" }
          ]
        },
        {
          title: "5.4 Аттестационный уровень (Международный флот и США)",
          steps: [
            { id: "s5_11", text: "Свободно понимать устные команды старшего механика (Chief / 2nd Engineer) на английском", meta: "Блок 4 • Аттестация" },
            { id: "s5_12", text: "Пройти пробный международный тест Marlins English Test на результат 75%+", meta: "Блок 4 • Экзамен" },
            { id: "s5_13", text: "Пройти тренировочное техническое интервью на английском по судовому дизелю", meta: "Блок 4 • Интервью" }
          ]
        }
      ]
    },
    {
      id: "m6",
      tag: "МОДУЛЬ 06 // ВЕС 5%",
      name: "Профессиональная база (Теория судовых дизелей и систем)",
      weight: 5,
      subgroups: [
        {
          title: "6.1 Освежение знаний СПО перед собеседованием в вуз",
          steps: [
            { id: "s6_1", text: "Повторить устройство и рабочий цикл 2- и 4-тактных судовых дизелей", meta: "30 мин в Окно А" },
            { id: "s6_2", text: "Освежить судовые системы: топливная, масляная, охлаждения, балластная и осушительная", meta: "30 мин в Окно А" },
            { id: "s6_3", text: "Повторить основы электрооборудования судна (судовые дизель-генераторы и ГРЩ)", meta: "30 мин в Окно А" }
          ]
        }
      ]
    },
    {
      id: "m7",
      tag: "МОДУЛЬ 07 // ВЕС 10%",
      name: "Переезд в Актау, легализация (РВП) и флот Каспия -> США",
      weight: 10,
      subgroups: [
        {
          title: "7.1 Переезд и первичная легализация в РК",
          steps: [
            { id: "s7_1", text: "Купить билеты Тюмень -> Актау и забронировать жилье на первые 2 недели", meta: "Июнь–Июль • Старт" },
            { id: "s7_2", text: "Подать уведомление о прибытии иностранца в миграционную службу в первые 3 рабочих дня", meta: "Критично • 3 дня" },
            { id: "s7_3", text: "Оформить ИИН Казахстана в ЦОН и открыть счет/карту в банке РК (Kaspi / Halyk)", meta: "1-я неделя • Финансы" },
            { id: "s7_4", text: "Пройти обязательную дактилоскопию для оформления РВП", meta: "2-я неделя • Закон" }
          ]
        },
        {
          title: "7.2 Трудоустройство в флот Каспия и рабочее РВП",
          steps: [
            { id: "s7_5", text: "Подать анкеты мотористом в судоходные компании Актау/Баутино (Казмортрансфлот, COC, Topaz)", meta: "Карьера • Флот" },
            { id: "s7_6", text: "Оформить трудовой договор и получить рабочее РВП на 1 год (дает право и работать, и учиться)", meta: "Легализация • РВП" },
            { id: "s7_7", text: "Выйти в первую навигацию на Каспии и начать набор международного плавценза для США", meta: "Финал этапа • Выход" }
          ]
        }
      ]
    }
  ],
  protocols: [
    {
      id: "p_half",
      name: "ПРОТОКОЛ Б: Продажа только своей 1/2 доли (если суд по маминой 1/4 затянется)",
      desc: "Активируй, если до апреля 2027 суд по маме не завершится. Выход на 650–900 тыс. ₽.",
      steps: [
        { id: "pb_1", text: "Зафиксировать стоп-фактор по суду мамы и принять решение продавать свою 1/2 долю", meta: "Резерв 1" },
        { id: "pb_2", text: "Оформить через нотариуса уведомление дяде о продаже 1/2 доли (ждать 30 дней по ст. 250 ГК)", meta: "Резерв 2" },
        { id: "pb_3", text: "Продать 1/2 долю выкупщикам в Тюмени за 650–900 тыс. ₽ и закрыть свою часть долга", meta: "Резерв 3" },
        { id: "pb_4", text: "Распределить бюджет: оплата 1-го года вуза в Актау + 3 месяца жилья + подушка", meta: "Резерв 4" }
      ]
    },
    {
      id: "p_nomoney",
      name: "ПРОТОКОЛ В: Экстренный выезд без миллиона (на минималках с зарплаты)",
      desc: "Активируй, если квартира не продана до июля 2027, но ты уезжаешь на 130–180 тыс. ₽ накоплений.",
      steps: [
        { id: "pv_1", text: "Накопить 130–180 тыс. ₽ с зарплаты и оформить на маму нотариальную доверенность на продажу доли", meta: "Экстренно 1" },
        { id: "pv_2", text: "Подать документы на заочное/дистанционное обучение в Yessenov University (оплата по семестрам)", meta: "Экстренно 2" },
        { id: "pv_3", text: "Заселиться в общежитие вуза или недорогой хостел в Актау", meta: "Экстренно 3" },
        { id: "pv_4", text: "В первую же неделю устроиться мотористом в порт Актау/Баутино ради зарплаты и РВП", meta: "Экстренно 4" }
      ]
    },
    {
      id: "p_2028",
      name: "ПРОТОКОЛ Г: Тактическая отсрочка на 1 год (Переезд летом 2028 с двойным запасом)",
      desc: "Активируй, если переносишь старт на лето 2028, чтобы уехать с 1.5 млн ₽ и готовым английским.",
      steps: [
        { id: "pg_1", text: "Без спешки завершить суд по 3/4 доли и продать её по максимальной рыночной цене (1.2–1.5 млн ₽)", meta: "2028 • Капитал" },
        { id: "pg_2", text: "Отработать год на стабильной работе в Тюмени (Роснефть без целевого или ровный склад)", meta: "2028 • Доход" },
        { id: "pg_3", text: "Сдать пробный Marlins English Test на 80%+ еще до выезда из России", meta: "2028 • Язык" },
        { id: "pg_4", text: "Подать документы в Yessenov University в июне 2028 года полностью подготовленным", meta: "2028 • Финал" }
      ]
    }
  ],
  finances: {
    incomes: [
      { id: "inc_1", label: "Аванс Пятёрочка (28 декабря)", val: 16500 },
      { id: "inc_2", label: "Расчет Пятёрочка + больничный (13 января)", val: 41500 },
      { id: "inc_3", label: "Зарплата на новом месте (Фев–Май)", val: 240000 },
      { id: "inc_4", label: "Продажа 3/4 доли квартиры (чистыми)", val: 1050000 }
    ],
    expenses: [
      { id: "exp_1", label: "Ипотека родителей (ежемесячно)", val: 25000 },
      { id: "exp_2", label: "Интернет и подписки (ежемесячно)", val: 3300 },
      { id: "exp_3", label: "Текущий долг по квартире (закрыть в янв.)", val: 4400 },
      { id: "exp_4", label: "Теплые вещи на зиму", val: 12500 },
      { id: "exp_5", label: "Госпошлина загранпаспорт 10 лет", val: 6000 },
      { id: "exp_6", label: "Нотариус / суд по доле квартиры", val: 15000 },
      { id: "exp_7", label: "Билет Тюмень–Актау и 1-й месяц жилья", val: 55000 }
    ]
  }
};

let state = {
  progress: {},
  activeProtocols: {},
  finances: {},
  soundOn: true
};

// --- ЯПОНСКИЙ КИБЕРПАНК-СИНТЕЗАТОР (КОТО / СЯМИСЭН + БАС) ---
let audioCtx = null;
function playCyberKoto(isComplete = false) {
  if (!state.soundOn) return;
  try {
    if (!audioCtx) {
      audioCtx = new (window.AudioContext || window.webkitAudioContext)();
    }
    if (audioCtx.state === "suspended") audioCtx.resume();

    const now = audioCtx.currentTime;
    // Пентатоника Хира-дзёси (японский строй): D4, E4, F4, A4, Bb4, D5
    const notes = isComplete ? [293.66, 440.00, 587.33] : [440.00];

    notes.forEach((freq, idx) => {
      const osc = audioCtx.createOscillator();
      const sub = audioCtx.createOscillator();
      const gain = audioCtx.createGain();
      const filter = audioCtx.createBiquadFilter();

      osc.type = "sawtooth";
      sub.type = "triangle";

      const start = now + idx * 0.065;
      osc.frequency.setValueAtTime(freq, start);
      // Легкий бенд струны кото
      osc.frequency.exponentialRampToValueAtTime(freq * 1.015, start + 0.04);
      osc.frequency.exponentialRampToValueAtTime(freq, start + 0.25);

      sub.frequency.setValueAtTime(freq * 0.5, start);

      filter.type = "lowpass";
      filter.frequency.setValueAtTime(2400, start);
      filter.frequency.exponentialRampToValueAtTime(320, start + 0.45);

      gain.gain.setValueAtTime(0.001, start);
      gain.gain.linearRampToValueAtTime(0.28, start + 0.015);
      gain.gain.exponentialRampToValueAtTime(0.001, start + 0.5);

      osc.connect(filter);
      sub.connect(filter);
      filter.connect(gain);
      gain.connect(audioCtx.destination);

      osc.start(start);
      sub.start(start);
      osc.stop(start + 0.52);
      sub.stop(start + 0.52);
    });
  } catch (e) {}
}

// --- СИНХРОНИЗАЦИЯ С SUPABASE ---
function setSyncStatus(mode, text) {
  const badge = document.getElementById("sync-badge");
  if (!badge) return;
  badge.className = "sync-badge " + mode;
  badge.textContent = text;
}

async function loadState() {
  const localRaw = localStorage.getItem(STATE_ID);
  if (localRaw) {
    try { state = { ...state, ...JSON.parse(localRaw) }; } catch (e) {}
  }

  try {
    const res = await fetch(`${SUPABASE_URL}/rest/v1/tracker_state?id=eq.${STATE_ID}&select=payload`, {
      headers: {
        "apikey": SUPABASE_KEY,
        "Authorization": `Bearer ${SUPABASE_KEY}`
      }
    });
    if (res.ok) {
      const rows = await res.json();
      if (rows.length > 0 && rows[0].payload) {
        state = { ...state, ...rows[0].payload };
        localStorage.setItem(STATE_ID, JSON.stringify(state));
      } else {
        await saveState(true);
      }
      setSyncStatus("ok", "● CLOUD SYNC OK");
    } else {
      setSyncStatus("err", "● LOCAL MODE");
    }
  } catch (e) {
    setSyncStatus("err", "● LOCAL MODE");
  }
  renderAll();
}

let saveTimer = null;
async function saveState(immediate = false) {
  localStorage.setItem(STATE_ID, JSON.stringify(state));
  setSyncStatus("", "↻ SYNCING...");

  const push = async () => {
    try {
      const res = await fetch(`${SUPABASE_URL}/rest/v1/tracker_state`, {
        method: "POST",
        headers: {
          "apikey": SUPABASE_KEY,
          "Authorization": `Bearer ${SUPABASE_KEY}`,
          "Content-Type": "application/json",
          "Prefer": "resolution=merge-duplicates"
        },
        body: JSON.stringify({
          id: STATE_ID,
          payload: state,
          updated_at: new Date().toISOString()
        })
      });
      if (res.ok) {
        setSyncStatus("ok", "● CLOUD SYNC OK");
      } else {
        setSyncStatus("err", "● LOCAL MODE");
      }
    } catch (e) {
      setSyncStatus("err", "● LOCAL MODE");
    }
  };

  if (immediate) return push();
  clearTimeout(saveTimer);
  saveTimer = setTimeout(push, 400);
}

// --- РАСЧЕТ ПРОЦЕНТОВ И ЦВЕТОВ ---
function getRingColor(pct) {
  if (pct < 31) return "#ff3355";
  if (pct < 70) return "#ffb800";
  return "#00ff88";
}

function calcModulePct(mod) {
  let sum = 0;
  let count = 0;
  mod.subgroups.forEach(sg => {
    sg.steps.forEach(st => {
      sum += Number(state.progress[st.id] || 0);
      count++;
    });
  });
  return count ? sum / count : 0;
}

function calcProtocolPct(prot) {
  let sum = 0;
  prot.steps.forEach(st => { sum += Number(state.progress[st.id] || 0); });
  return prot.steps.length ? sum / prot.steps.length : 0;
}

function calcTotalPct() {
  let total = 0;
  let totalSteps = 0;
  let doneSteps = 0;

  APP_DATA.modules.forEach(mod => {
    const mPct = calcModulePct(mod);
    total += (mPct * mod.weight) / 100;
    mod.subgroups.forEach(sg => {
      sg.steps.forEach(st => {
        totalSteps++;
        if ((state.progress[st.id] || 0) >= 100) doneSteps++;
      });
    });
  });

  // Если включен один из резервных протоколов, добавляем бонус/корректировку
  APP_DATA.protocols.forEach(pr => {
    if (state.activeProtocols[pr.id]) {
      const pPct = calcProtocolPct(pr);
      total = Math.min(100, total + pPct * 0.15);
    }
  });

  return { pct: Number(total.toFixed(1)), doneSteps, totalSteps };
}

function updateTopDashboard() {
  const { pct, doneSteps, totalSteps } = calcTotalPct();
  const color = getRingColor(pct);

  const ringFill = document.getElementById("main-ring-fill");
  const ringPct = document.getElementById("main-ring-pct");
  const evoText = document.getElementById("evo-status");

  if (ringFill) {
    const r = 64;
    const c = 2 * Math.PI * r;
    ringFill.style.strokeDasharray = `${c}`;
    ringFill.style.strokeDashoffset = `${c - (pct / 100) * c}`;
    ringFill.style.stroke = color;
  }
  if (ringPct) {
    ringPct.textContent = `${pct}%`;
    ringPct.style.color = color;
  }

  let stage = "Руины и спящая сакура (Старт)";
  if (pct >= 31 && pct < 70) stage = "Восстановление неона и первые бутоны сакуры";
  if (pct >= 70 && pct < 90) stage = "Кибер-город сияет, сакура активно расцветает";
  if (pct >= 90) stage = "МАКСИМАЛЬНЫЙ РАСЦВЕТ САКУРЫ И ПОЛНАЯ ГОТОВНОСТЬ К РК!";

  if (evoText) {
    evoText.innerHTML = `<strong>ЭВОЛЮЦИЯ МИРА:</strong> ${stage} • <strong>Выполнено шагов:</strong> ${doneSteps} / ${totalSteps}`;
  }

  window.CURRENT_PROGRESS_PCT = pct;
}

// --- ОТРИСОВКА ИНТЕРФЕЙСА ---
function renderModules() {
  const container = document.getElementById("modules-container");
  if (!container) return;

  const openIds = new Set();
  container.querySelectorAll(".module-card.open").forEach(el => openIds.add(el.dataset.id));
  if (openIds.size === 0) openIds.add("m1");

  container.innerHTML = APP_DATA.modules.map(mod => {
    const mPct = Number(calcModulePct(mod).toFixed(1));
    const color = getRingColor(mPct);
    const r = 22;
    const c = 2 * Math.PI * r;
    const offset = c - (mPct / 100) * c;
    const isOpen = openIds.has(mod.id) ? "open" : "";

    const subgroupsHtml = mod.subgroups.map(sg => {
      const stepsHtml = sg.steps.map(st => {
        const val = Number(state.progress[st.id] || 0);
        return `
          <div class="step-row">
            <div class="step-info">
              <div class="step-text ${val >= 100 ? "done" : ""}">${st.text}</div>
              <div class="step-badges">${st.meta}</div>
            </div>
            <div class="step-controls">
              <input type="range" class="step-slider" min="0" max="100" step="5" value="${val}"
                oninput="updateStep('${st.id}', this.value, false)"
                onchange="updateStep('${st.id}', this.value, true)">
              <input type="number" class="step-num" min="0" max="100" value="${val}"
                onchange="updateStep('${st.id}', this.value, true)">
              <button class="btn-done ${val >= 100 ? "active" : ""}" onclick="toggleStepDone('${st.id}')">✓</button>
            </div>
          </div>
        `;
      }).join("");

      return `
        <div class="subgroup-box">
          <div class="subgroup-title"><span>${sg.title}</span></div>
          ${stepsHtml}
        </div>
      `;
    }).join("");

    return `
      <div class="module-card ${isOpen}" data-id="${mod.id}">
        <div class="module-header" onclick="this.parentElement.classList.toggle('open')">
          <div class="module-title-area">
            <div class="module-tag">${mod.tag}</div>
            <div class="module-name">${mod.name}</div>
            <div class="module-meta">Вклад в общий шанс: <strong>+${((mPct * mod.weight) / 100).toFixed(1)}%</strong> из ${mod.weight}%</div>
          </div>
          <div class="mini-ring">
            <svg viewBox="0 0 56 56">
              <circle class="ring-bg" cx="28" cy="28" r="${r}"></circle>
              <circle class="ring-fill" cx="28" cy="28" r="${r}"
                style="stroke:${color}; stroke-dasharray:${c}; stroke-dashoffset:${offset};"></circle>
            </svg>
            <div class="mini-ring-val" style="color:${color}">${Math.round(mPct)}%</div>
          </div>
        </div>
        <div class="module-body">${subgroupsHtml}</div>
      </div>
    `;
  }).join("");
}

function renderProtocols() {
  const container = document.getElementById("protocols-container");
  if (!container) return;

  container.innerHTML = APP_DATA.protocols.map(pr => {
    const isOn = !!state.activeProtocols[pr.id];
    const pPct = Number(calcProtocolPct(pr).toFixed(1));
    const color = getRingColor(pPct);

    const stepsHtml = pr.steps.map(st => {
      const val = Number(state.progress[st.id] || 0);
      return `
        <div class="step-row">
          <div class="step-info">
            <div class="step-text ${val >= 100 ? "done" : ""}">${st.text}</div>
            <div class="step-badges">${st.meta}</div>
          </div>
          <div class="step-controls">
            <input type="range" class="step-slider" min="0" max="100" step="10" value="${val}"
              onchange="updateStep('${st.id}', this.value, true)">
            <input type="number" class="step-num" min="0" max="100" value="${val}"
              onchange="updateStep('${st.id}', this.value, true)">
            <button class="btn-done ${val >= 100 ? "active" : ""}" onclick="toggleStepDone('${st.id}')">✓</button>
          </div>
        </div>
      `;
    }).join("");

    return `
      <div class="module-card ${isOn ? "open" : ""}" style="border-color: rgba(255,51,85,0.35)">
        <div class="module-header" onclick="this.parentElement.classList.toggle('open')">
          <div class="module-title-area">
            <div class="module-tag" style="color:#ff6a85">АВАРИЙНЫЙ ПРОТОКОЛ • ГОТОВНОСТЬ ${pPct}%</div>
            <div class="module-name">${pr.name}</div>
            <div class="module-meta">${pr.desc}</div>
          </div>
          <button class="switch-toggle ${isOn ? "on" : ""}" onclick="event.stopPropagation(); toggleProtocol('${pr.id}')">
            ${isOn ? "● ВКЛЮЧЕН В РАСЧЕТ" : "○ ВЫКЛЮЧЕН"}
          </button>
        </div>
        <div class="module-body">${stepsHtml}</div>
      </div>
    `;
  }).join("");
}

function renderFinances() {
  const container = document.getElementById("finance-container");
  if (!container) return;

  let totalInc = 0;
  const incRows = APP_DATA.finances.incomes.map(item => {
    const val = state.finances[item.id] !== undefined ? Number(state.finances[item.id]) : item.val;
    totalInc += val;
    return `
      <div class="fin-row">
        <span>${item.label}</span>
        <input type="number" class="fin-input" value="${val}" onchange="updateFinance('${item.id}', this.value)">
      </div>
    `;
  }).join("");

  let totalExp = 0;
  const expRows = APP_DATA.finances.expenses.map(item => {
    const val = state.finances[item.id] !== undefined ? Number(state.finances[item.id]) : item.val;
    totalExp += val;
    return `
      <div class="fin-row">
        <span>${item.label}</span>
        <input type="number" class="fin-input" value="${val}" onchange="updateFinance('${item.id}', this.value)">
      </div>
    `;
  }).join("");

  const net = totalInc - totalExp;
  const goalPct = Math.min(100, Math.max(0, (net / 1000000) * 100)).toFixed(1);

  container.innerHTML = `
    <div class="finance-grid">
      <div class="card-box">
        <h3>💰 Плановые поступления (₽)</h3>
        ${incRows}
        <div class="fin-row" style="font-weight:800; color:var(--green); border:none; padding-top:12px;">
          <span>ИТОГО ДОХОД:</span>
          <span>${totalInc.toLocaleString("ru-RU")} ₽</span>
        </div>
      </div>
      <div class="card-box">
        <h3>📉 Обязательные расходы и пошлины (₽)</h3>
        ${expRows}
        <div class="fin-row" style="font-weight:800; color:var(--pink); border:none; padding-top:12px;">
          <span>ИТОГО РАСХОД:</span>
          <span>${totalExp.toLocaleString("ru-RU")} ₽</span>
        </div>
      </div>
      <div class="card-box">
        <h3>🎯 Чистый капитал на Казахстан</h3>
        <div style="font-size:28px; font-weight:800; color:var(--cyan); margin: 10px 0;">
          ${net.toLocaleString("ru-RU")} ₽
        </div>
        <div style="font-size:13px; color:var(--text-dim);">Цель: 1 000 000 ₽ (${goalPct}%)</div>
        <div class="progress-bar-bg">
          <div class="progress-bar-fill" style="width:${goalPct}%"></div>
        </div>
      </div>
    </div>
  `;
}

function renderRhythm() {
  const container = document.getElementById("rhythm-container");
  if (!container) return;

  container.innerHTML = `
    <div class="rhythm-grid">
      <div class="card-box" style="border-color: rgba(0,255,136,0.4);">
        <h3>🟢 ОКНО А — После дневных смен (2,5 дня ресурса)</h3>
        <p style="font-size:13px; color:var(--text-dim); margin-bottom:10px;">
          Главное продуктивное окно (~30+ часов бодрствования). Сюда ставим все дневные учреждения и учебу:
        </p>
        <div class="fin-row"><span>🏛 Колледж (Малиновского, 7), МФЦ, суд с мамой</span><strong>День 1–2</strong></div>
        <div class="fin-row"><span>📞 Звонки по новым складам / Роснефти</span><strong>День 1</strong></div>
        <div class="fin-row"><span>🇬🇧 Английский язык (грамматика, слова, Marlins)</span><strong>45 мин/день</strong></div>
        <div class="fin-row" style="border:none;"><span>⚙️ Повторение теории судовых дизелей</span><strong>30 мин/день</strong></div>
      </div>
      <div class="card-box" style="border-color: rgba(255,184,0,0.4);">
        <h3>🟡 ОКНО Б — После ночных смен (1,5 дня восстановления)</h3>
        <p style="font-size:13px; color:var(--text-dim); margin-bottom:10px;">
          Зона биологической перезагрузки (после прихода в 08:30 утра). Никаких госучреждений и сложных задач:
        </p>
        <div class="fin-row"><span>😴 Полноценный отсып без будильника</span><strong>Приоритет №1</strong></div>
        <div class="fin-row"><span>🎮 Игры (S.T.A.L.K.E.R., Cyberpunk, Minecraft)</span><strong>Отдых мозга</strong></div>
        <div class="fin-row" style="border:none;"><span>🎧 Легкий английский (видео/сериалы с субтитрами)</span><strong>По желанию</strong></div>
      </div>
    </div>
  `;
}

function renderAll() {
  updateTopDashboard();
  renderModules();
  renderProtocols();
  renderFinances();
  renderRhythm();
}

// --- ДЕЙСТВИЯ ПОЛЬЗОВАТЕЛЯ ---
window.updateStep = function(id, val, playSnd) {
  const num = Math.max(0, Math.min(100, Number(val) || 0));
  state.progress[id] = num;
  if (playSnd) playCyberKoto(num >= 100);
  updateTopDashboard();
  renderModules();
  renderProtocols();
  saveState();
};

window.toggleStepDone = function(id) {
  const cur = Number(state.progress[id] || 0);
  const next = cur >= 100 ? 0 : 100;
  state.progress[id] = next;
  playCyberKoto(next === 100);
  renderAll();
  saveState();
};

window.toggleProtocol = function(id) {
  state.activeProtocols[id] = !state.activeProtocols[id];
  playCyberKoto(state.activeProtocols[id]);
  renderAll();
  saveState();
};

window.updateFinance = function(id, val) {
  state.finances[id] = Number(val) || 0;
  renderFinances();
  saveState();
};

// --- ИНИЦИАЛИЗАЦИЯ КНОПОК И ФОНОВОГО CANVAS ---
document.addEventListener("DOMContentLoaded", () => {
  document.querySelectorAll(".tab-btn").forEach(btn => {
    btn.addEventListener("click", () => {
      document.querySelectorAll(".tab-btn").forEach(b => b.classList.remove("active"));
      document.querySelectorAll(".tab-pane").forEach(p => p.classList.remove("active"));
      btn.classList.add("active");
      const target = document.getElementById(btn.dataset.tab);
      if (target) target.classList.add("active");
    });
  });

  const btnSound = document.getElementById("btn-sound");
  if (btnSound) {
    btnSound.addEventListener("click", () => {
      state.soundOn = !state.soundOn;
      btnSound.textContent = state.soundOn ? "🔊 Звук: ВКЛ" : "🔇 Звук: ВЫКЛ";
      if (state.soundOn) playCyberKoto(true);
      saveState();
    });
  }

  const btnExpand = document.getElementById("btn-expand");
  if (btnExpand) {
    let expanded = false;
    btnExpand.addEventListener("click", () => {
      expanded = !expanded;
      document.querySelectorAll(".module-card").forEach(c => {
        if (expanded) c.classList.add("open");
        else c.classList.remove("open");
      });
      btnExpand.textContent = expanded ? "📁 Свернуть всё" : "📂 Развернуть всё";
    });
  }

  const btnExport = document.getElementById("btn-export");
  if (btnExport) {
    btnExport.addEventListener("click", () => {
      const payload = JSON.stringify({
        totalPct: calcTotalPct(),
        progress: state.progress,
        activeProtocols: state.activeProtocols,
        finances: state.finances
      });
      navigator.clipboard.writeText(payload).then(() => {
        const old = btnExport.textContent;
        btnExport.textContent = "✅ Скопировано для ИИ!";
        setTimeout(() => { btnExport.textContent = old; }, 2000);
      });
    });
  }

  // Запуск анимации города и сакуры
  const canvas = document.getElementById("bg-canvas");
  if (canvas) {
    const ctx = canvas.getContext("2d");
    const resize = () => {
      canvas.width = window.innerWidth;
      canvas.height = window.innerHeight;
    };
    window.addEventListener("resize", resize);
    resize();

    let t = 0;
    function loop() {
      t += 0.016;
      const pct = window.CURRENT_PROGRESS_PCT || 0;
      ctx.clearRect(0, 0, canvas.width, canvas.height);

      // Градиент неба в зависимости от прогресса
      const grad = ctx.createLinearGradient(0, 0, 0, canvas.height);
      grad.addColorStop(0, "#06070e");
      grad.addColorStop(1, pct >= 70 ? "#121029" : "#0b0d1a");
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, canvas.width, canvas.height);

      if (window.CyberCity && typeof window.CyberCity.draw === "function") {
        window.CyberCity.draw(ctx, canvas.width, canvas.height, pct, t);
      }
      if (window.CyberSakura && typeof window.CyberSakura.draw === "function") {
        window.CyberSakura.draw(ctx, canvas.width, canvas.height, pct, t);
      }
      requestAnimationFrame(loop);
    }
    loop();
  }

  loadState();
});
