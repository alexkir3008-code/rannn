const NAV = [
  { id: "rules", label: "Правила", view: "view-rules" },
  { id: "trainer", label: "Тренажёр", view: "view-trainer" },
  { id: "quiz", label: "Тест", view: "view-quiz" },
  { id: "help", label: "Повторение", view: "view-help" }
];

const SECTION_COLOR = {
  lang: "linear-gradient(135deg, #b8a9ff, #9b8aff)",
  text: "linear-gradient(135deg, #c9b1ff, #a89bff)",
  review: "linear-gradient(135deg, #ffb88a, #ff9f6b)",
  phonetics: "linear-gradient(135deg, #8fd9c8, #6bc9b8)",
  lexicon: "linear-gradient(135deg, #ffc2d9, #ff9ec4)",
  morphemics: "linear-gradient(135deg, #8ec5fc, #6eb3f7)",
  syntax: "linear-gradient(135deg, #c5e89d, #a8d97a)",
  punct: "linear-gradient(135deg, #ffb3d9, #ff8fc4)",
  noun: "linear-gradient(135deg, #a8c5ff, #8aadff)",
  adj: "linear-gradient(135deg, #e8b4f0, #d49ae8)",
  verb: "linear-gradient(135deg, #7ee0e8, #5dd0db)",
  extra: "linear-gradient(135deg, #dfe7fd, #c5d4fa)"
};

const QUIZ = [
  {
    q: "Как проверить безударную гласную в корне?",
    options: [
      { t: "Подобрать однокоренное слово с ударением на эту гласную", ok: true },
      { t: "Запомнить без проверки", ok: false },
      { t: "Поставить ь на конце", ok: false }
    ]
  },
  {
    q: "Где нужен разделительный ъ?",
    options: [
      { t: "объявление (после приставки)", ok: true },
      { t: "семья", ok: false },
      { t: "вьюга", ok: false }
    ]
  },
  {
    q: "Как пишется «не» с глаголом?",
    options: [
      { t: "раздельно: не знаю", ok: true },
      { t: "слитно: незнаю", ok: false },
      { t: "через дефис", ok: false }
    ]
  },
  {
    q: "Что такое грамматическая основа?",
    options: [
      { t: "подлежащее и сказуемое", ok: true },
      { t: "только дополнение", ok: false },
      { t: "обращение", ok: false }
    ]
  },
  {
    q: "Когда на конце приставки пишется «з»?",
    options: [
      { t: "перед звонкой согласной", ok: true },
      { t: "перед глухой согласной", ok: false },
      { t: "всегда", ok: false }
    ]
  },
  {
    q: "Как пишется окончание в «он учится»?",
    options: [
      { t: "-тся (личная форма)", ok: true },
      { t: "-ться", ok: false },
      { t: "слитно с «не»", ok: false }
    ]
  },
  {
    q: "Обращение в предложении…",
    options: [
      { t: "выделяется запятыми", ok: true },
      { t: "не выделяется", ok: false },
      { t: "пишется в кавычках", ok: false }
    ]
  },
  {
    q: "Сколько склонений у существительных?",
    options: [
      { t: "три", ok: true },
      { t: "два", ok: false },
      { t: "шесть", ok: false }
    ]
  },
  {
    q: "Непроизносимый согласный проверяется…",
    options: [
      { t: "родственным словом: честный — честь", ok: true },
      { t: "ударением", ok: false },
      { t: "не проверяется", ok: false }
    ]
  },
  {
    q: "Простое предложение — это…",
    options: [
      { t: "одна грамматическая основа", ok: true },
      { t: "две основы", ok: false },
      { t: "только подлежащее", ok: false }
    ]
  }
];

let filterSection = "all";
let quizI = 0;
let quizOk = 0;
let quizLocked = false;

const $ = (id) => document.getElementById(id);

function esc(s) {
  return String(s)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

function cleanText(text) {
  if (!text) return "";
  return text
    .replace(/\s*\(§[\d+][\w+]*\)/gi, "")
    .replace(/§[\d+][\w+]*/gi, "")
    .replace(/\*\*([^*]+)\*\*/g, "<strong>$1</strong>")
    .replace(/параграф[а-яё]*\s*§?[\d+][\w+]*/gi, "")
    .replace(/\n{3,}/g, "\n\n")
    .trim();
}

function prose(text) {
  const cleaned = cleanText(text);
  if (!cleaned) return "";
  return cleaned
    .split(/\n\n+/)
    .map((p) => `<p>${p.trim()}</p>`)
    .join("");
}

function sectionGradient(id) {
  return SECTION_COLOR[id] || SECTION_COLOR.extra;
}

function ruleHtml(rule) {
  const expl = cleanText(rule.explanation || rule.text);
  const exs = (rule.exceptions || []).map(cleanText).filter(Boolean);
  const examples = rule.examples?.length ? rule.examples : [rule.example].filter(Boolean);
  const tip = cleanText(rule.tip);

  return `
    <div class="block">
      <h4 class="block-title">Пояснение</h4>
      <div class="block-text">${prose(expl)}</div>
    </div>
    ${
      exs.length
        ? `<div class="block block-warn">
      <h4 class="block-title">Исключения</h4>
      <ul class="exc-list">${exs.map((e) => `<li>${prose(e).replace(/^<p>|<\/p>$/g, "")}</li>`).join("")}</ul>
    </div>`
        : ""
    }
    <div class="block">
      <h4 class="block-title">Примеры</h4>
      <ol class="ex-list">${examples.map((x) => `<li>${esc(x)}</li>`).join("")}</ol>
    </div>
    ${tip ? `<div class="block"><div class="memo"><strong>Совет</strong>${prose(tip).replace(/^<p>|<\/p>$/g, "")}</div></div>` : ""}
  `;
}

function filtered() {
  const q = ($("rule-search")?.value || "").trim().toLowerCase();
  let list = getAllRules();
  if (filterSection !== "all") list = list.filter((r) => r.sectionId === filterSection);
  if (!q) return list;
  return list.filter((r) => {
    const blob = [r.title, r.text, r.explanation, r.tip, r.sectionName, ...(r.exceptions || []), ...(r.examples || [])]
      .join(" ")
      .toLowerCase();
    return blob.includes(q);
  });
}

function renderRules() {
  const list = filtered();
  const stream = $("rules-stream");
  const empty = $("empty-state");

  $("rules-meta").textContent =
    list.length === getRuleCount()
      ? `Всего ${list.length} правил — нажми на карточку, чтобы прочитать`
      : `Найдено ${list.length} из ${getRuleCount()} правил`;

  if (!list.length) {
    stream.innerHTML = "";
    empty.classList.remove("hidden");
    return;
  }
  empty.classList.add("hidden");

  let html = "";
  let sec = "";

  list.forEach((r, i) => {
    if (r.sectionId !== sec && filterSection === "all") {
      sec = r.sectionId;
      html += `<h3 class="group-title" style="animation-delay:${i * 40}ms">${esc(r.sectionName)}</h3>`;
    }

    const grad = sectionGradient(r.sectionId);
    html += `
      <details class="rule-card" data-section="${r.sectionId}" id="rule-${r.id}" style="animation-delay:${Math.min(i * 35, 400)}ms">
        <summary>
          <span class="rule-num" style="background:${grad}">${i + 1}</span>
          <span class="rule-name">${esc(r.title)}</span>
          <span class="rule-chevron" aria-hidden="true"></span>
        </summary>
        <div class="rule-inner">${ruleHtml(r)}</div>
      </details>`;
  });

  stream.innerHTML = html;
}

function renderToc() {
  $("toc-list").innerHTML = BOOK.sections
    .map((s) => `<li><button type="button" class="chapter-btn" data-section="${s.id}">${esc(s.name)}</button></li>`)
    .join("");

  $("section-select").innerHTML =
    `<option value="all">Все разделы</option>` +
    BOOK.sections.map((s) => `<option value="${s.id}">${esc(s.name)}</option>`).join("");
}

function renderNav() {
  $("main-nav").innerHTML = NAV.map(
    (n) => `<button type="button" class="nav-pill${n.id === "rules" ? " active" : ""}" data-view="${n.view}">${n.label}</button>`
  ).join("");
}

function goView(id) {
  document.querySelectorAll(".page").forEach((p) => p.classList.remove("active"));
  $(id)?.classList.add("active");
  document.querySelectorAll(".nav-pill").forEach((b) => b.classList.toggle("active", b.dataset.view === id));
}

function renderTrainer() {
  $("topic-grid").innerHTML = BOOK.sections
    .map((s) => `<button type="button" class="chip" data-section="${s.id}">${esc(s.name)}</button>`)
    .join("");
}

function pickTrainer(secId) {
  const sec = BOOK.sections.find((s) => s.id === secId);
  if (!sec) return;
  const r = sec.rules[Math.floor(Math.random() * sec.rules.length)];
  $("trainer-output").innerHTML = `
    <h3>${esc(sec.name)}</h3>
    <p><strong>${esc(r.title)}</strong></p>
    ${ruleHtml(r)}
    <p class="muted" style="margin-top:16px">В разделе ${sec.rules.length} правил. Нажми ещё раз — будет другое.</p>
  `;
}

function renderQuiz() {
  if (quizI >= QUIZ.length) {
    $("quiz-container").classList.add("hidden");
    $("quiz-final").classList.remove("hidden");
    $("quiz-progress").style.width = "100%";
    $("quiz-counter").textContent = `${QUIZ.length} / ${QUIZ.length}`;
    const pct = Math.round((quizOk / QUIZ.length) * 100);
    $("quiz-score-title").textContent =
      pct >= 80 ? "Молодец!" : pct >= 60 ? "Неплохо!" : "Повтори правила";
    $("quiz-score-text").textContent = `Правильных ответов: ${quizOk} из ${QUIZ.length}`;
    return;
  }

  const item = QUIZ[quizI];
  quizLocked = false;
  $("quiz-progress").style.width = `${(quizI / QUIZ.length) * 100}%`;
  $("quiz-counter").textContent = `Вопрос ${quizI + 1} из ${QUIZ.length}`;

  $("quiz-container").innerHTML = `
    <p class="quiz-q">${item.q}</p>
    <ul class="quiz-opts">
      ${item.options.map((o) => `<li><button type="button" class="quiz-opt" data-ok="${o.ok}">${esc(o.t)}</button></li>`).join("")}
    </ul>
  `;

  $("quiz-container").querySelectorAll(".quiz-opt").forEach((btn) => {
    btn.addEventListener("click", () => {
      if (quizLocked) return;
      quizLocked = true;
      if (btn.dataset.ok === "true") quizOk++;
      $("quiz-container").querySelectorAll(".quiz-opt").forEach((b) => {
        b.disabled = true;
        if (b.dataset.ok === "true") b.classList.add("ok");
        else if (b === btn) b.classList.add("bad");
      });
      setTimeout(() => {
        quizI++;
        renderQuiz();
      }, 850);
    });
  });
}

function resetQuiz() {
  quizI = 0;
  quizOk = 0;
  $("quiz-container").classList.remove("hidden");
  $("quiz-final").classList.add("hidden");
  renderQuiz();
}

function renderTable() {
  $("sections-overview").innerHTML = BOOK.sections
    .map(
      (s) =>
        `<div class="stat-card"><span>${esc(s.name)}</span><span>${s.rules.length}</span></div>`
    )
    .join("");
}

function scrollToSection(id) {
  if (filterSection !== id) {
    filterSection = id;
    $("section-select").value = id;
    document.querySelectorAll(".chapter-btn").forEach((l) => l.classList.toggle("active", l.dataset.section === id));
    renderRules();
  }
  document.querySelector(`.rule-card[data-section="${id}"]`)?.scrollIntoView({ behavior: "smooth", block: "start" });
  goView("view-rules");
}

function bind() {
  $("main-nav").addEventListener("click", (e) => {
    const b = e.target.closest(".nav-pill");
    if (b) goView(b.dataset.view);
  });

  $("section-select").addEventListener("change", (e) => {
    filterSection = e.target.value;
    document.querySelectorAll(".chapter-btn").forEach((l) => {
      l.classList.toggle("active", filterSection !== "all" && l.dataset.section === filterSection);
    });
    renderRules();
  });

  $("rule-search").addEventListener("input", renderRules);

  $("toc-list").addEventListener("click", (e) => {
    const b = e.target.closest(".chapter-btn");
    if (!b) return;
    document.querySelectorAll(".chapter-btn").forEach((l) => l.classList.remove("active"));
    b.classList.add("active");
    scrollToSection(b.dataset.section);
  });

  $("topic-grid").addEventListener("click", (e) => {
    const b = e.target.closest(".chip");
    if (!b) return;
    $("topic-grid").querySelectorAll(".chip").forEach((x) => x.classList.remove("active"));
    b.classList.add("active");
    pickTrainer(b.dataset.section);
  });

  document.querySelectorAll(".plan-chip[data-plan]").forEach((btn) => {
    btn.addEventListener("click", () => {
      $("help-output").textContent =
        btn.dataset.plan === "20"
          ? "20 минут: орфография в корне — 7 мин; три правила с примерами — 8 мин; мини-тест — 5 мин."
          : "45 минут: морфемика — 12 мин; существительное и глагол — 18 мин; синтаксис — 10 мин; упражнения — 5 мин.";
    });
  });

  $("expand-all").addEventListener("click", () => {
    document.querySelectorAll(".rule-card").forEach((d) => (d.open = true));
    goView("view-rules");
    $("help-output").textContent = "Все правила открыты.";
  });

  $("collapse-all").addEventListener("click", () => {
    document.querySelectorAll(".rule-card").forEach((d) => (d.open = false));
    $("help-output").textContent = "Все правила закрыты.";
  });

  $("quiz-restart").addEventListener("click", resetQuiz);
}

function init() {
  renderNav();
  renderToc();
  renderRules();
  renderTrainer();
  renderQuiz();
  renderTable();
  bind();
}

init();
