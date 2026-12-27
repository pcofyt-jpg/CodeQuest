import type { Lesson, ProjectFiles } from "./types";

/**
 * Сайты и игры · Экзамены (ekzameny, 3 урока).
 * Заказ описан словами, готового плана по строкам нет, подсказка одна.
 * Экзамен 3 повторяет форму итогового проекта AP CSP: список, функция с параметром, её вызов, условие, цикл.
 */
const web = (html: string, css = "", js = ""): ProjectFiles => ({ html, css, js });

export const courseEkzameny: Lesson[] = [
  {
    track: "practice",
    course: "ekzameny",
    slug: "ekzamen-stranica",
    number: 1,
    title: "Экзамен: страница по заказу",
    goal: "Ты сверстаешь страницу по письму заказчика — с пустого листа.",
    explanation: [
      "Заказчик пишет: «Нужна страница о нашем кружке или о любом увлечении. Гости придут с телефонов». Тему выбираешь ты.",
      "На странице должны быть шапка с названием и меню, три раздела, ряд из трёх карточек, две картинки и подвал. Меню ведёт к разделам.",
      "Сначала нарисуй страницу на бумаге. Можно открывать шпаргалку и свои прошлые уроки: программисты так и работают. Имена и адреса придумай, настоящие не пиши.",
    ],
    newTerms: [],
    steps: [
      "Каркас: header с h1 и nav, потом main, потом footer.",
      "В main — три раздела section с разными id. В меню три ссылки на них.",
      "Ряд карточек: блок с классом cards и три карточки внутри. На телефоне они должны переноситься.",
      "Две картинки из библиотеки, у каждой понятное описание alt.",
      "Текст хорошо читается, а страница не вылезает за край телефона.",
    ],
    focusFile: "html",
    checkWidth: 360,
    starter: web("<!-- Твоя страница -->\n", "/* Твои стили */\n"),
    hints: ["Иди от большого к малому: каркас, разделы, меню, карточки, картинки и только потом цвета. После каждой части нажимай «Проверить»."],
    practice: [
      {
        kind: "choice",
        question: "Куда приведёт эта ссылка?",
        code: '<a href="#photo">Фото</a>',
        options: ["К элементу с id=\"photo\"", "К элементу с class=\"photo\"", "На другой сайт"],
        correct: 0,
        explain: "Решётка в адресе означает id на этой же странице.",
      },
      {
        kind: "order",
        prompt: "Расставь части страницы сверху вниз:",
        lines: ["<header>…</header>", "<main>…</main>", "<footer>…</footer>"],
        explain: "Шапка, основная часть, подвал.",
      },
    ],
    checks: [
      { kind: "text", selector: "header h1", minLength: 3, message: "В шапке есть название", fix: "Внутри header напиши h1 с названием страницы." },
      { kind: "order", selectors: ["header", "main", "footer"], message: "Шапка, основная часть и подвал идут по порядку", fix: "Проверь порядок: header, под ним main, внизу footer." },
      { kind: "count", selector: "main section[id]", min: 3, message: "В main три раздела с id", fix: "Сделай три section и дай каждому свой id." },
      { kind: "anchorsResolve", selector: "nav", min: 3, distinct: true, sections: true, message: "Три ссылки меню ведут к трём разным разделам", fix: "В nav нужны три ссылки на разные section: у каждой свой href=\"#имя\" и такой же id у раздела." },
      { kind: "count", selector: ".cards > *", min: 3, message: "В блоке cards три карточки", fix: "Сделай блок с class=\"cards\" и три элемента прямо внутри него." },
      { kind: "styleMatches", selector: ".cards", property: "display", pattern: "^(flex|grid)$", message: "Карточки стоят рядом", fix: "Для .cards задай display: flex или display: grid." },
      { kind: "count", selector: "img[src]:not([src='']):not([src='#']):not([src^='http'])[alt]:not([alt=''])", min: 2, message: "Две картинки с адресом и описанием", fix: "Добавь две картинки из библиотеки: у каждой должны быть src и понятный alt." },
      { kind: "contrast", selector: "p", min: 4.5, message: "Весь видимый текст хорошо читается", fix: "Проверь каждый абзац: сделай текст темнее или фон светлее." },
      { kind: "noOverflow", message: "Страница помещается на экране телефона", fix: "Картинкам дай max-width: 100%, а карточкам — flex-wrap: wrap." },
      { kind: "structureOk", message: "Теги закрыты, структура без ошибок", fix: "Проверь, что у каждого тега есть пара и на странице один main." },
    ],
    learned: ["Ты умеешь превращать письмо заказчика в страницу.", "Готовую страницу проверяют на телефоне и смотрят, легко ли её читать."],
    quiz: [
      { question: "Заказчик написал: «Гости придут с телефонов». Что это значит для тебя?", options: ["Нужно больше картинок", "Страницу надо проверить на узком экране", "Меню не нужно"], correct: 1, explain: "На узком экране карточки должны переноситься, а картинки — уменьшаться." },
      { question: "Зачем картинке описание alt?", options: ["Его читают вслух незрячим, и оно видно, если картинка не загрузилась", "Чтобы картинка стала ярче", "Чтобы картинка грузилась быстрее"], correct: 0, explain: "Описание заменяет картинку тем, кто её не видит." },
      { question: "Ссылка в меню никуда не ведёт. Что проверить первым?", options: ["Цвет ссылки", "Размер шрифта", "Совпадает ли имя после # с id раздела"], correct: 2, explain: "Одна лишняя буква — и браузер не найдёт раздел." },
    ],
    reference: web(
      `<header>
  <h1>Кружок юных астрономов</h1>
  <nav>
    <a href="#about">О нас</a>
    <a href="#plan">Чем занимаемся</a>
    <a href="#photo">Картинки</a>
  </nav>
</header>
<main>
  <section id="about">
    <h2>О нас</h2>
    <p>Мы смотрим на звёзды и строим модели ракет.</p>
  </section>
  <section id="plan">
    <h2>Чем занимаемся</h2>
    <div class="cards">
      <div class="card"><h3>Звёзды</h3><p>Ищем созвездия на карте неба.</p></div>
      <div class="card"><h3>Ракеты</h3><p>Клеим модели из картона.</p></div>
      <div class="card"><h3>Планеты</h3><p>Рисуем Солнечную систему.</p></div>
    </div>
  </section>
  <section id="photo">
    <h2>Картинки</h2>
    <img src="kartinki/raketa.svg" alt="Ракета летит вверх">
    <img src="kartinki/kot.svg" alt="Рыжий кот смотрит на небо">
  </section>
</main>
<footer>
  <p>Страницу сделал Капитан Комета</p>
</footer>
`,
      `body {
  font-family: Verdana, sans-serif;
  margin: 0;
  background-color: #f4f7ff;
  color: #1d2440;
}

header, footer {
  padding: 16px;
  background-color: #dfe7ff;
}

nav {
  display: flex;
  flex-wrap: wrap;
  gap: 12px;
}

section {
  padding: 16px;
}

.cards {
  display: flex;
  flex-wrap: wrap;
  gap: 12px;
}

.card {
  padding: 12px;
  background-color: white;
  border-radius: 12px;
}

img {
  width: 120px;
  max-width: 100%;
}
`,
    ),
  },
  {
    track: "practice",
    course: "ekzameny",
    slug: "ekzamen-shagi",
    number: 2,
    title: "Экзамен: счётчик шагов",
    goal: "Ты сам напишешь программу, которая считает шаги и следит за целью.",
    explanation: [
      "Заказчик пишет: «Хочу вводить шаги после каждой прогулки и видеть, сколько осталось до цели». Цель на день — 10000 шагов.",
      "Страница уже готова, а JavaScript пустой. Пользователь может ошибиться: нажать кнопку с пустым полем или ввести отрицательное число. Такой ввод программа пропускает.",
      "Проверь себя на границе: ровно 10000 шагов — цель уже достигнута.",
    ],
    newTerms: [],
    steps: [
      "Кнопка #add прибавляет число из поля #steps к сумме и показывает её в #total.",
      "В #message стоит «Осталось: …» с числом шагов до цели. Когда сумма дошла до 10000 или больше — «Цель достигнута!».",
      "Пустое поле, ноль и отрицательные числа сумму не меняют.",
      "Кнопка #reset начинает новый день: сумма 0, «Осталось: 10000».",
    ],
    focusFile: "js",
    starter: web(
      `<h1>Мои шаги</h1>
<input id="steps" type="number" placeholder="Сколько шагов?">
<button id="add">Добавить</button>
<button id="reset">Новый день</button>
<p>Сегодня: <span id="total">0</span></p>
<p id="message">Осталось: 10000</p>
`,
      `body {
  font-family: Verdana, sans-serif;
  margin: 16px;
}
`,
      "// Твоя программа\n",
    ),
    hints: ["Сделай одну функцию show(), которая показывает сумму и сообщение, и вызывай её после каждого изменения. Чтение поля вспомни по игре «Угадай число»."],
    practice: [
      {
        kind: "choice",
        question: "Чему равно total в конце?",
        code: 'let total = 10;\ntotal = total + Number("5");',
        options: ["15", "105", "Ошибка"],
        correct: 0,
        explain: "Number превращает текст в число, поэтому 10 + 5 — это 15.",
      },
      {
        kind: "fill",
        prompt: "Цель достигнута, если шагов 10000 или больше:",
        before: "if (total ",
        after: " 10000)",
        answers: [">="],
        explain: "Знак >= включает и само число 10000.",
      },
    ],
    checks: [
      {
        kind: "scenario",
        steps: [{ type: { selector: "#steps", value: "4000" } }, { click: "#add" }, { expect: { selector: "#total", equals: "4000" } }, { expect: { selector: "#message", contains: "Осталось: 6000" } }],
        message: "После 4000 шагов осталось 6000",
        fix: "Прибавь Number(поле.value) к сумме, покажи её и вычти из 10000.",
      },
      {
        kind: "scenario",
        steps: [
          { type: { selector: "#steps", value: "" } }, { click: "#add" }, { expect: { selector: "#total", equals: "4000" } },
          { type: { selector: "#steps", value: "-500" } }, { click: "#add" }, { expect: { selector: "#total", equals: "4000" } },
        ],
        message: "Пустой и отрицательный ввод пропускается",
        fix: "До сложения проверь число: если оно не больше нуля, заверши обработчик через return.",
      },
      {
        kind: "scenario",
        steps: [
          { type: { selector: "#steps", value: "0" } }, { click: "#add" }, { expect: { selector: "#total", equals: "4000" } },
          { expect: { selector: "#message", contains: "Осталось: 6000" } },
        ],
        message: "Ноль шагов сумму не меняет",
        fix: "Ноль тоже не больше нуля: после проверки value <= 0 заверши обработчик через return.",
      },
      {
        kind: "scenario",
        steps: [{ type: { selector: "#steps", value: "5999" } }, { click: "#add" }, { expect: { selector: "#total", equals: "9999" } }, { expect: { selector: "#message", contains: "Осталось: 1" } }],
        message: "На 9999 шагах цель ещё не достигнута",
        fix: "Сравнивай сумму с 10000, а не с числом поменьше.",
      },
      {
        kind: "scenario",
        steps: [{ type: { selector: "#steps", value: "1" } }, { click: "#add" }, { expect: { selector: "#total", equals: "10000" } }, { expect: { selector: "#message", contains: "Цель достигнута" } }],
        message: "Ровно 10000 — цель достигнута",
        fix: "Нужен знак >=: ровно 10000 тоже подходит.",
      },
      {
        kind: "scenario",
        steps: [
          { click: "#reset" },
          { type: { selector: "#steps", value: "9000" } }, { click: "#add" }, { expect: { selector: "#total", equals: "9000" } },
          { type: { selector: "#steps", value: "2000" } }, { click: "#add" }, { expect: { selector: "#total", equals: "11000" } },
          { expect: { selector: "#message", contains: "Цель достигнута" } },
        ],
        message: "После 9000 и ещё 2000 цель достигнута, сумма 11000",
        fix: "Если сумма стала больше 10000, всё равно покажи «Цель достигнута!», а не отрицательный остаток.",
      },
      {
        kind: "scenario",
        steps: [
          { click: "#reset" }, { expect: { selector: "#total", equals: "0" } }, { expect: { selector: "#message", contains: "Осталось: 10000" } },
          { type: { selector: "#steps", value: "300" } }, { click: "#add" }, { expect: { selector: "#total", equals: "300" } },
        ],
        message: "Новый день начинается с нуля",
        fix: "В обработчике #reset обнули саму переменную, а не только текст на странице.",
      },
      { kind: "noErrors", message: "В консоли нет ошибок", fix: "Открой консоль: там номер строки. Проверь скобки, кавычки и имена." },
    ],
    learned: ["Ты умеешь писать программу по описанию.", "Хорошая программа не ломается от неправильного ввода."],
    quiz: [
      { question: "Почему в «Новом дне» мало поменять только текст на странице?", options: ["Переменная сохранит старую сумму", "Текст нельзя менять", "Кнопка исчезнет"], correct: 0, explain: "Следующее сложение возьмёт старое значение из переменной." },
      { question: "Что получится?", code: '"4000" + "6000"', options: ["10000", "40006000", "0"], correct: 1, explain: "Это тексты в кавычках, и плюс их склеивает. Для сложения нужен Number." },
      { question: "Какие числа лучше всего проверят цель в 10000?", options: ["1 и 2", "Только 50000", "9999 и 10000"], correct: 2, explain: "Ошибка в знаке сравнения видна на границе." },
    ],
    reference: web(
      `<h1>Мои шаги</h1>
<input id="steps" type="number" placeholder="Сколько шагов?">
<button id="add">Добавить</button>
<button id="reset">Новый день</button>
<p>Сегодня: <span id="total">0</span></p>
<p id="message">Осталось: 10000</p>
`,
      `body {
  font-family: Verdana, sans-serif;
  margin: 16px;
}
`,
      `const steps = document.querySelector("#steps");
const totalText = document.querySelector("#total");
const message = document.querySelector("#message");
const goal = 10000;
let total = 0;

function show() {
  totalText.textContent = total;
  if (total >= goal) {
    message.textContent = "Цель достигнута!";
  } else {
    message.textContent = "Осталось: " + (goal - total);
  }
}

document.querySelector("#add").addEventListener("click", function () {
  const value = Number(steps.value);
  if (value <= 0) {
    return;
  }
  total = total + value;
  steps.value = "";
  show();
});

document.querySelector("#reset").addEventListener("click", function () {
  total = 0;
  show();
});
`,
    ),
  },
  {
    track: "practice",
    course: "ekzameny",
    slug: "ekzamen-knigi",
    number: 3,
    title: "Главный экзамен: книжная полка",
    goal: "Ты с нуля соберёшь приложение, которое хранит книги и считает толстые.",
    explanation: [
      "Это главный экзамен курса. Заказчик пишет: «Хочу записывать книги и видеть, сколько среди них толстых». Толстая книга — 100 страниц и больше.",
      "В программе обязательно есть пять вещей: список, своя функция с параметром, её вызов, цикл и условие. Функцию назови countThick: она получает список книг и возвращает число толстых.",
      "Все файлы пустые. Начни с плана на бумаге, потом сделай разметку, а за ней — код. Проверяй после каждого маленького шага.",
    ],
    newTerms: [],
    steps: [
      "Разметка: заголовок h1, поля #title и #pages, кнопка #add, список ul с id=\"list\" и абзац #stats.",
      "По кнопке добавь книгу в список books и покажи её новым li с названием.",
      "Без названия или с числом страниц меньше 1 книгу не добавляй.",
      "Функция countThick(books) возвращает число книг от 100 страниц.",
      "В #stats покажи «Книг: 2, толстых: 1» со своими числами.",
      "Оформи приложение и дай кому-нибудь попробовать. Что было непонятно?",
    ],
    focusFile: "html",
    starter: web("<!-- Твоё приложение -->\n", "/* Твои стили */\n", "// Мой план:\n"),
    hints: ["Похожие части уже были: добавление li — в списке дел, функция с return — в подсчёте очков, список объектов — в викторине."],
    practice: [
      {
        kind: "choice",
        question: "Что вернёт функция?",
        code: "function count(list) {\n  let n = 0;\n  for (let i = 0; i < list.length; i = i + 1) {\n    if (list[i] > 5) {\n      n = n + 1;\n    }\n  }\n  return n;\n}\ncount([3, 6, 9]);",
        options: ["3", "2", "18"],
        correct: 1,
        explain: "Больше пяти только 6 и 9.",
      },
      {
        kind: "choice",
        question: "Как достать число страниц у первой книги?",
        code: 'const shelf = [{ title: "Космос", pages: 120 }];',
        options: ["shelf[0].pages", "shelf.pages[0]", "shelf[1].pages"],
        correct: 0,
        explain: "Сначала берём элемент с номером 0, потом его часть pages.",
      },
    ],
    checks: [
      { kind: "text", selector: "h1", minLength: 3, message: "Есть заголовок", fix: "Напиши h1 с названием приложения." },
      { kind: "source", file: "js", pattern: "function\\s+countThick\\s*\\(\\s*\\w+\\s*\\)", message: "Есть функция countThick с параметром", fix: "Опиши её так: function countThick(list) { … }" },
      { kind: "source", file: "js", pattern: "countThick\\s*\\(", minMatches: 2, message: "Функция описана и вызвана", fix: "Вызови countThick(books) там, где обновляешь #stats." },
      { kind: "jsFn", name: "countThick", cases: [{ args: [[]], expect: 0 }, { args: [[{ pages: 40 }, { pages: 99 }]], expect: 0 }, { args: [[{ pages: 100 }, { pages: 20 }, { pages: 250 }]], expect: 2 }, { args: [[{ pages: 180 }]], expect: 1 }], message: "countThick на отдельных списках возвращает число толстых книг", fix: "Функция должна сама пройти переданный список и вернуть число книг от 100 страниц. Нельзя всегда возвращать 0 и считать толстые снаружи." },
      { kind: "source", file: "js", pattern: "\\bfor\\s*\\(", message: "Есть цикл", fix: "Перебери книги циклом for внутри countThick." },
      { kind: "source", file: "js", pattern: "\\.push\\s*\\(", message: "Книги хранятся в списке", fix: "Заведи const books = []; и добавляй книгу через books.push(…)." },
      {
        kind: "scenario",
        steps: [
          { type: { selector: "#title", value: "Сказки" } }, { type: { selector: "#pages", value: "99" } }, { click: "#add" },
          { expect: { selector: "#list li:nth-child(1)", contains: "Сказки" } },
          { expect: { selector: "#stats", matches: "Книг:\\s*1\\D+0\\s*$" } },
        ],
        message: "Книга на 99 страниц появилась, но она не толстая",
        fix: "Добавь li с названием и обнови #stats: «Книг: 1, толстых: 0».",
      },
      {
        kind: "scenario",
        steps: [
          { type: { selector: "#title", value: "Космос" } }, { type: { selector: "#pages", value: "100" } }, { click: "#add" },
          { expect: { selector: "#list li:nth-child(2)", contains: "Космос" } },
          { expect: { selector: "#stats", matches: "Книг:\\s*2\\D+1\\s*$" } },
        ],
        message: "Книга ровно на 100 страниц — толстая",
        fix: "Граница входит: нужен знак >= 100.",
      },
      {
        kind: "scenario",
        steps: [
          { type: { selector: "#title", value: "" } }, { type: { selector: "#pages", value: "200" } }, { click: "#add" },
          { type: { selector: "#title", value: "Пустышка" } }, { type: { selector: "#pages", value: "0" } }, { click: "#add" },
          { expect: { selector: "#list li:nth-child(2):last-child", contains: "Космос" } },
          { expect: { selector: "#stats", matches: "Книг:\\s*2\\D+1\\s*$" } },
        ],
        message: "Неправильный ввод книгу не добавляет",
        fix: "До push проверь оба поля. Если название пустое или страниц меньше 1, заверши обработчик через return.",
      },
      {
        kind: "scenario",
        steps: [
          { type: { selector: "#title", value: "Динозавры" } }, { type: { selector: "#pages", value: "250" } }, { click: "#add" },
          { expect: { selector: "#stats", matches: "Книг:\\s*3\\D+2\\s*$" } },
        ],
        message: "Две толстые книги посчитаны обе",
        fix: "Функция должна пройти весь список. Поставь return после цикла, а не внутри него.",
      },
      { kind: "noErrors", message: "В консоли нет ошибок", fix: "Открой консоль: там номер строки. Проверь скобки, кавычки и имена id." },
    ],
    learned: [
      "Ты с нуля собрал приложение: разметку, стили и код.",
      "Список, функция, цикл и условие вместе решают настоящую задачу.",
      "Теперь ты можешь начать собственный проект без задания.",
    ],
    quiz: [
      { question: "Зачем функции параметр, если список и так есть в программе?", options: ["Без параметра функция не запустится", "Так функция сможет посчитать любой список", "Чтобы код стал длиннее"], correct: 1, explain: "Функция с параметром не привязана к одной переменной, её можно использовать снова." },
      { question: "Когда обновлять строку «Книг: …»?", options: ["После каждого изменения списка", "Только при загрузке страницы", "Раз в минуту"], correct: 0, explain: "Страница сама не узнает, что список изменился." },
      { question: "Экзамен сдан. Что сделает хороший автор?", options: ["Удалит план", "Спрячет код от всех", "Покажет программу другому и спросит, что непонятно"], correct: 2, explain: "Чужой взгляд находит то, к чему автор привык." },
    ],
    reference: web(
      `<h1>Моя книжная полка</h1>
<label for="title">Название</label>
<input id="title">
<label for="pages">Страниц</label>
<input id="pages" type="number">
<button id="add">Добавить</button>
<ul id="list"></ul>
<p id="stats">Книг: 0, толстых: 0</p>
`,
      `body {
  font-family: Verdana, sans-serif;
  max-width: 480px;
  margin: 0 auto;
  padding: 16px;
}

input {
  display: block;
  margin-bottom: 12px;
}
`,
      `// Мой план:
// 1. Хранить книги в списке
// 2. Функцией считать толстые
// 3. По кнопке добавлять книгу и обновлять счёт
const title = document.querySelector("#title");
const pages = document.querySelector("#pages");
const list = document.querySelector("#list");
const stats = document.querySelector("#stats");
const books = [];

function countThick(shelf) {
  let thick = 0;
  for (let i = 0; i < shelf.length; i = i + 1) {
    if (shelf[i].pages >= 100) {
      thick = thick + 1;
    }
  }
  return thick;
}

document.querySelector("#add").addEventListener("click", function () {
  const name = title.value.trim();
  const amount = Number(pages.value);
  if (name === "" || amount < 1) {
    return;
  }
  books.push({ title: name, pages: amount });
  const li = document.createElement("li");
  li.textContent = name + " — " + amount + " стр.";
  list.append(li);
  stats.textContent = "Книг: " + books.length + ", толстых: " + countThick(books);
  title.value = "";
  pages.value = "";
});
`,
    ),
  },
];
