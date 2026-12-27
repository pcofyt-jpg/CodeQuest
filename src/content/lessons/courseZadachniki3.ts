import type { Check, Lesson, ProjectFiles } from "./types";

/**
 * Два задачника на повторение: «Программы» (JavaScript) и «Python».
 * Каждая задача возвращает тему, которую раньше писали самостоятельно всего один-два раза,
 * и соединяет её с другими. Новых понятий здесь нет, урок-источник назван в объяснении.
 */
type Task = Pick<Lesson, "slug" | "title" | "goal" | "steps" | "hints" | "checks" | "checkStorage"> & {
  /** где эту тему уже проходили и зачем она здесь */
  recall: string;
  start: ProjectFiles;
  done: ProjectFiles;
  learned: string;
};

const chapter = (course: string, python: boolean, items: Task[]): Lesson[] =>
  items.map(({ recall, start, done, learned, ...t }, i) => ({
    ...t,
    track: "practice",
    course,
    number: i + 1,
    explanation: [t.goal, recall],
    newTerms: [],
    focusFile: python ? "py" : "js",
    ...(python ? { lang: "python" as const } : {}),
    learned: [learned],
    quiz: [],
    starter: start,
    reference: done,
  }));

// ---------------------------------------------------------------- JavaScript
const css = `body {
  font-family: Verdana, sans-serif;
  margin: 16px;
}

button {
  padding: 10px 16px;
  font-size: 16px;
}
`;
const web = (html: string, js: string, extra = ""): ProjectFiles => ({ html, css: css + extra, js });
const noErrors: Check = { kind: "noErrors", message: "В консоли нет ошибок", fix: "Открой консоль: там номер строки. Проверь скобки, кавычки и имена." };

const pultHtml = `<h1>Пульт для робота</h1>
<p>Нажимай клавиши a, w и d или кнопки на экране.</p>
<p>Команда: <b id="cmd">—</b></p>
<p>Верных команд: <span id="count">0</span></p>
<div class="pad">
<button id="left" type="button">Влево</button>
<button id="fwd" type="button">Вперёд</button>
<button id="right" type="button">Вправо</button>
</div>
`;
const pultCss = `
.pad {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
  margin-top: 12px;
}

.pad button {
  min-width: 88px;
  min-height: 44px;
  flex: 1 1 88px;
}
`;
const lightHtml = `<h1>Светофор</h1>
<p id="light">красный</p>
<button id="start">Включить</button>
`;
const saveHtml = `<h1>Моя заметка</h1>
<input id="text" placeholder="Напиши что-нибудь">
<button id="save">Сохранить</button>
<p id="info"></p>
`;
const colorHtml = `<h1>Какой цвет тебе нравится?</h1>
<button id="green">зелёный</button>
<button id="orange">оранжевый</button>
<p>Твой цвет: <b id="color">не выбран</b></p>
`;
const starsHtml = `<h1>Погаси звёзды</h1>
<button class="star">★</button>
<button class="star">★</button>
<button class="star">★</button>
<button class="star">★</button>
<button class="star">★</button>
<p>Горит звёзд: <span id="left">5</span></p>
`;
const teamsHtml = `<h1>Турнир</h1>
<button class="plus">+1 Лисам</button>
<button class="plus">+1 Совам</button>
<p>Счёт: <span id="score">0 : 0</span></p>
<p>Лидер: <b id="leader">ничья</b></p>
`;

export const courseZadachnik3 = chapter("zadachnik-3", false, [
  {
    slug: "zj-pult",
    title: "Пульт для робота",
    goal: "Собери пульт: a или кнопка «Влево», w или «Вперёд», d или «Вправо».",
    recall: "Клавиши ты уже слушал в игре «Бегун»: событие keydown и event.key. Кнопки нажимают пальцем, поэтому на телефоне пульт тоже работает. Включи английскую раскладку, иначе вместо a придёт ф.",
    steps: [
      "По событию keydown посмотри, какая клавиша нажата.",
      "Покажи команду в #cmd: «Влево», «Вперёд» или «Вправо».",
      "Те же три команды повесь на кнопки #left, #fwd и #right.",
      "Считай верные команды в #count. Другие клавиши ничего не меняют.",
    ],
    hints: [
      "document.addEventListener(\"keydown\", function (event) { … }) — внутри проверяй event.key. Кнопке нужен свой click.",
      "Вынеси показ команды в функцию go(name): она пишет текст и увеличивает счётчик. Клавиша и кнопка вызывают одну и ту же функцию.",
    ],
    start: web(pultHtml, `const cmd = document.querySelector("#cmd");\nconst countText = document.querySelector("#count");\nlet count = 0;\n\n// Слушай клавиши a, w, d и три кнопки пульта\n`, pultCss),
    done: web(
      pultHtml,
      `const cmd = document.querySelector("#cmd");
const countText = document.querySelector("#count");
let count = 0;

function go(name) {
  cmd.textContent = name;
  count = count + 1;
  countText.textContent = count;
}

document.addEventListener("keydown", function (event) {
  if (event.key === "a") {
    go("Влево");
  } else if (event.key === "w") {
    go("Вперёд");
  } else if (event.key === "d") {
    go("Вправо");
  }
});

document.querySelector("#left").addEventListener("click", function () {
  go("Влево");
});
document.querySelector("#fwd").addEventListener("click", function () {
  go("Вперёд");
});
document.querySelector("#right").addEventListener("click", function () {
  go("Вправо");
});
`,
      pultCss,
    ),
    checks: [
      // Первой: сценарии идут подряд на одной странице, и счётчик копится.
      { kind: "scenario", steps: [{ key: "a" }, { key: "w" }, { click: "#right" }, { expect: { selector: "#count", equals: "3" } }, { key: "x" }, { expect: { selector: "#count", equals: "3" } }, { expect: { selector: "#cmd", contains: "Вправо" } }], message: "Счётчик растёт только от верных команд", fix: "Увеличивай count внутри go, а не сразу в обработчике любой клавиши." },
      { kind: "scenario", steps: [{ key: "a" }, { expect: { selector: "#cmd", contains: "Влево" } }, { key: "w" }, { expect: { selector: "#cmd", contains: "Вперёд" } }, { key: "d" }, { expect: { selector: "#cmd", contains: "Вправо" } }], message: "Клавиши a, w и d показывают Влево, Вперёд и Вправо", fix: "Сравни event.key с \"a\", \"w\" и \"d\" и запиши команду в cmd.textContent." },
      { kind: "scenario", steps: [{ click: "#left" }, { expect: { selector: "#cmd", contains: "Влево" } }, { click: "#fwd" }, { expect: { selector: "#cmd", contains: "Вперёд" } }, { click: "#right" }, { expect: { selector: "#cmd", contains: "Вправо" } }], message: "Кнопки пульта дают те же три команды", fix: "Повесь click на #left, #fwd и #right и вызови ту же функцию, что и для клавиш." },
      { kind: "noOverflow", message: "Пульт помещается на узком экране", fix: "Кнопкам дай перенос: у .pad поставь flex-wrap: wrap и не задавай ширину больше экрана." },
      noErrors,
    ],
    learned: "keydown и кнопки могут вызывать одну команду: так пульт работает и с клавиатурой, и с пальцем.",
  },
  {
    slug: "zj-svetofor",
    title: "Светофор",
    goal: "Включи светофор: раз в полсекунды цвет меняется по кругу — красный, жёлтый, зелёный.",
    recall: "Таймер setInterval был в кликере на время, а список и номер элемента — в главе про списки. Здесь они работают вместе.",
    steps: [
      "По кнопке #start запусти setInterval на 500 миллисекунд.",
      "На каждом шаге показывай в #light следующий цвет из списка colors.",
      "После зелёного снова идёт красный.",
      "Кнопку после нажатия выключи: второй таймер не нужен.",
    ],
    hints: [
      "Заведи let i = 0. На каждом шаге: i = i + 1, а если i === colors.length, то i = 0.",
      "Выключить кнопку: start.disabled = true. Показать цвет: light.textContent = colors[i].",
    ],
    start: web(lightHtml, `const light = document.querySelector("#light");\nconst start = document.querySelector("#start");\nconst colors = ["красный", "жёлтый", "зелёный"];\n\n// Меняй цвет по таймеру\n`),
    done: web(
      lightHtml,
      `const light = document.querySelector("#light");
const start = document.querySelector("#start");
const colors = ["красный", "жёлтый", "зелёный"];
let i = 0;

start.addEventListener("click", function () {
  start.disabled = true;
  setInterval(function () {
    i = i + 1;
    if (i === colors.length) {
      i = 0;
    }
    light.textContent = colors[i];
  }, 500);
});
`,
    ),
    checks: [
      { kind: "scenario", steps: [{ wait: 700 }, { expect: { selector: "#light", equals: "красный" } }], message: "До нажатия горит красный", fix: "Запускай setInterval внутри обработчика кнопки, а не сразу." },
      { kind: "scenario", steps: [{ click: "#start" }, { click: "#start" }, { wait: 750 }, { expect: { selector: "#light", equals: "жёлтый" } }, { wait: 500 }, { expect: { selector: "#light", equals: "зелёный" } }, { wait: 500 }, { expect: { selector: "#light", equals: "красный" } }], message: "Цвета идут по кругу раз в полсекунды", fix: "За один шаг номер растёт на 1. Когда он дошёл до colors.length, верни его к 0. И выключи кнопку, чтобы таймер был один." },
      noErrors,
    ],
    learned: "Таймер и номер в списке дают смену по кругу. Дошёл до конца — вернись к нулю.",
  },
  {
    slug: "zj-soobshchenie",
    title: "Сообщение, которое исчезает",
    goal: "После сохранения покажи «Сохранено!», а через секунду убери надпись.",
    recall: "setTimeout срабатывает один раз. Ты закрывал им карточки в игре на память.",
    steps: [
      "По кнопке #save прочитай поле #text. Пробелы по краям не считаются.",
      "Если поле пустое, покажи в #info «Сначала напиши текст» и закончи.",
      "Иначе покажи «Сохранено!» и через 1000 миллисекунд сделай #info пустым.",
    ],
    hints: ["Проверка пустого поля: text.value.trim() === \"\". После сообщения поставь return.", "Убрать надпись позже: setTimeout(function () { info.textContent = \"\"; }, 1000);"],
    start: web(saveHtml, `const text = document.querySelector("#text");\nconst save = document.querySelector("#save");\nconst info = document.querySelector("#info");\n\n// Покажи сообщение и убери его через секунду\n`),
    done: web(
      saveHtml,
      `const text = document.querySelector("#text");
const save = document.querySelector("#save");
const info = document.querySelector("#info");

save.addEventListener("click", function () {
  if (text.value.trim() === "") {
    info.textContent = "Сначала напиши текст";
    return;
  }
  info.textContent = "Сохранено!";
  setTimeout(function () {
    info.textContent = "";
  }, 1000);
});
`,
    ),
    checks: [
      { kind: "scenario", steps: [{ type: { selector: "#text", value: "   " } }, { click: "#save" }, { expect: { selector: "#info", contains: "Сначала напиши текст" } }], message: "Пустая заметка не сохраняется", fix: "Сравни text.value.trim() с пустой строкой и покажи «Сначала напиши текст»." },
      { kind: "scenario", steps: [{ type: { selector: "#text", value: "Купить корм коту" } }, { click: "#save" }, { expect: { selector: "#info", contains: "Сохранено!" } }, { wait: 400 }, { expect: { selector: "#info", contains: "Сохранено!" } }, { wait: 1000 }, { expect: { selector: "#info", equals: "" } }], message: "«Сохранено!» видно секунду, потом надпись исчезает", fix: "Поставь setTimeout с числом 1000 и внутри него сделай info.textContent = \"\"." },
      noErrors,
    ],
    learned: "setTimeout выполняет команды один раз, но позже.",
  },
  {
    slug: "zj-lyubimyj-cvet",
    title: "Сайт помнит цвет",
    goal: "Запомни выбранный цвет так, чтобы он остался после перезагрузки.",
    recall: "Память браузера localStorage хранила рекорд. Положить — setItem, достать — getItem. Если там пусто, придёт null.",
    steps: [
      "При открытии страницы достань из localStorage значение с именем color и покажи его в #color. Если там пусто, оставь «не выбран».",
      "Кнопки «зелёный» и «оранжевый» показывают свой цвет.",
      "И сразу сохраняют его под именем color.",
    ],
    hints: ["Обе кнопки делают одно и то же. Напиши функцию choose(name): она показывает цвет и сохраняет его.", "При открытии: const saved = localStorage.getItem(\"color\"); и потом if (saved !== null) { … }"],
    start: web(colorHtml, `const colorText = document.querySelector("#color");\n\n// Достань цвет из памяти, а по кнопкам сохраняй новый\n`),
    done: web(
      colorHtml,
      `const colorText = document.querySelector("#color");
const saved = localStorage.getItem("color");

if (saved !== null) {
  colorText.textContent = saved;
}

function choose(name) {
  colorText.textContent = name;
  localStorage.setItem("color", name);
}

document.querySelector("#green").addEventListener("click", function () {
  choose("зелёный");
});

document.querySelector("#orange").addEventListener("click", function () {
  choose("оранжевый");
});
`,
    ),
    checkStorage: { color: "оранжевый" },
    checks: [
      { kind: "scenario", steps: [{ expect: { selector: "#color", equals: "оранжевый" } }], message: "Сохранённый цвет виден сразу", fix: "До всех кнопок достань значение: localStorage.getItem(\"color\") — и покажи его в #color." },
      { kind: "scenario", steps: [{ click: "#green" }, { expect: { selector: "#color", equals: "зелёный" } }, { stored: { key: "color", equals: "зелёный" } }], message: "Зелёный показан и сохранён", fix: "В обработчике #green нужны обе команды: показать цвет и localStorage.setItem(\"color\", …)." },
      { kind: "scenario", steps: [{ click: "#orange" }, { expect: { selector: "#color", equals: "оранжевый" } }, { stored: { key: "color", equals: "оранжевый" } }], message: "Оранжевый показан и сохранён", fix: "Сделай для #orange то же, что для #green." },
      { kind: "scenario", storage: {}, steps: [{ expect: { selector: "#color", equals: "не выбран" } }], message: "Пока в памяти пусто, цвет не выбран", fix: "Показывай сохранённый цвет только если он правда есть. Пустой ответ getItem — это null, а не любой текст." },
      { kind: "source", file: "js", pattern: "(?:!==|!=)\\s*null|null\\s*(?:!==|!=)|(?:===|==)\\s*null|null\\s*(?:===|==)|if\\s*\\(\\s*!?\\s*\\w+\\s*\\)", message: "Пустая память проверяется", fix: "В первый раз getItem вернёт null. Подойдут saved !== null, null !== saved и saved != null." },
      noErrors,
    ],
    learned: "setItem сохраняет, getItem достаёт, а null значит «ещё ничего не сохраняли».",
  },
  {
    slug: "zj-zvyozdy",
    title: "Погаси звёзды",
    goal: "Нажатая звезда гаснет, а счётчик показывает, сколько ещё горит.",
    recall: "Много одинаковых кнопок ты уже оживлял: querySelectorAll находит все, цикл вешает обработчик на каждую.",
    steps: [
      "Найди все кнопки .star и повесь на каждую обработчик циклом.",
      "Нажатой звезде добавь класс off. Повторное нажатие ничего не меняет.",
      "В #left показывай, сколько звёзд горит. Когда ни одной — «0, спокойной ночи!».",
    ],
    hints: ["Добавить класс: event.target.classList.add(\"off\"). Проверить, есть ли он: event.target.classList.contains(\"off\").", "Если класс off уже есть, сразу return. Иначе добавь класс и уменьши left на 1."],
    start: web(starsHtml, `const stars = document.querySelectorAll(".star");\nconst leftText = document.querySelector("#left");\nlet left = stars.length;\n\n// Повесь обработчик на каждую звезду\n`, `\n.off {\n  opacity: 0.3;\n}\n`),
    done: web(
      starsHtml,
      `const stars = document.querySelectorAll(".star");
const leftText = document.querySelector("#left");
let left = stars.length;

for (let i = 0; i < stars.length; i = i + 1) {
  stars[i].addEventListener("click", function (event) {
    if (event.target.classList.contains("off")) {
      return;
    }
    event.target.classList.add("off");
    left = left - 1;
    if (left === 0) {
      leftText.textContent = "0, спокойной ночи!";
    } else {
      leftText.textContent = left;
    }
  });
}
`,
      `\n.off {\n  opacity: 0.3;\n}\n`,
    ),
    checks: [
      { kind: "scenario", steps: [{ click: ".star:nth-of-type(2)" }, { expect: { selector: ".star:nth-of-type(2)", style: { property: "opacity", equals: "0.3" } } }, { expect: { selector: ".star:nth-of-type(1)", style: { property: "opacity", equals: "1" } } }, { expect: { selector: "#left", equals: "4" } }], message: "Гаснет только нажатая звезда, счётчик показывает 4", fix: "Меняй класс у event.target — это та кнопка, на которую нажали." },
      { kind: "scenario", steps: [{ click: ".star:nth-of-type(2)" }, { expect: { selector: "#left", equals: "4" } }], message: "Погасшую звезду нельзя погасить ещё раз", fix: "В начале обработчика: если у звезды уже есть класс off, заверши его через return." },
      { kind: "scenario", steps: [{ click: ".star:nth-of-type(1)" }, { click: ".star:nth-of-type(3)" }, { click: ".star:nth-of-type(4)" }, { expect: { selector: "#left", equals: "1" } }, { click: ".star:nth-of-type(5)" }, { expect: { selector: "#left", contains: "спокойной ночи" } }], message: "Когда погасли все, появляется «спокойной ночи!»", fix: "После уменьшения left проверь: если он равен 0, покажи другой текст." },
      noErrors,
    ],
    learned: "Один цикл оживляет сколько угодно кнопок, а event.target говорит, какую нажали.",
  },
  {
    slug: "zj-turnir",
    title: "Турнир",
    goal: "Считай очки двух команд и показывай, кто впереди.",
    recall: "Соберём вместе список, цикл по кнопкам и функцию с return. Так же будет устроен экзамен.",
    steps: [
      "Очки храни в списке scores: сначала Лисы, потом Совы.",
      "Первая кнопка .plus прибавляет очко Лисам, вторая — Совам.",
      "Функция leader(list) возвращает «Лисы», «Совы» или «ничья».",
      "После каждого нажатия обнови #score в виде «2 : 1» и #leader.",
    ],
    hints: ["В цикле по кнопкам номер кнопки i совпадает с номером команды: scores[i] = scores[i] + 1.", "leader сравнивает list[0] и list[1] и в каждой ветке делает return. Вызов: leader(scores)."],
    start: web(teamsHtml, `const buttons = document.querySelectorAll(".plus");\nconst scoreText = document.querySelector("#score");\nconst leaderText = document.querySelector("#leader");\nconst scores = [0, 0];\n\n// Напиши функцию leader(list) и оживи кнопки\n`),
    done: web(
      teamsHtml,
      `const buttons = document.querySelectorAll(".plus");
const scoreText = document.querySelector("#score");
const leaderText = document.querySelector("#leader");
const scores = [0, 0];

function leader(list) {
  if (list[0] > list[1]) {
    return "Лисы";
  }
  if (list[1] > list[0]) {
    return "Совы";
  }
  return "ничья";
}

for (let i = 0; i < buttons.length; i = i + 1) {
  buttons[i].addEventListener("click", function () {
    scores[i] = scores[i] + 1;
    scoreText.textContent = scores[0] + " : " + scores[1];
    leaderText.textContent = leader(scores);
  });
}
`,
    ),
    checks: [
      { kind: "scenario", steps: [{ click: ".plus:nth-of-type(1)", times: 2 }, { expect: { selector: "#score", equals: "2 : 0" } }, { expect: { selector: "#leader", equals: "Лисы" } }], message: "Два очка Лисам: «2 : 0», впереди Лисы", fix: "Прибавь 1 к scores[0], собери счёт: scores[0] + \" : \" + scores[1]." },
      { kind: "scenario", steps: [{ click: ".plus:nth-of-type(2)", times: 2 }, { expect: { selector: "#score", equals: "2 : 2" } }, { expect: { selector: "#leader", equals: "ничья" } }], message: "При равном счёте — ничья", fix: "Если ни одно сравнение не сработало, функция возвращает «ничья»." },
      { kind: "scenario", steps: [{ click: ".plus:nth-of-type(2)" }, { expect: { selector: "#score", equals: "2 : 3" } }, { expect: { selector: "#leader", equals: "Совы" } }], message: "Совы вырвались вперёд", fix: "Добавь сравнение list[1] > list[0] и верни «Совы»." },
      { kind: "source", file: "js", pattern: "function\\s+leader\\s*\\(\\s*\\w+[\\s\\S]*\\breturn\\b", message: "Функция leader возвращает ответ", fix: "Опиши function leader(list) { … } и верни ответ через return. Можно копить ответ в одной переменной и вернуть её один раз." },
      { kind: "source", file: "js", pattern: "(?<!function\\s)\\bleader\\s*\\(\\s*scores\\s*\\)", message: "Функция вызвана со списком scores", fix: "Покажи её ответ: leaderText.textContent = leader(scores);" },
      { kind: "jsFn", name: "leader", cases: [{ args: [[2, 0]], expect: "Лисы" }, { args: [[1, 1]], expect: "ничья" }, { args: [[0, 4]], expect: "Совы" }, { args: [[3, 5]], expect: "Совы" }], message: "leader на разных списках возвращает верного лидера", fix: "Функция должна сама сравнить list[0] и list[1] и вернуть «Лисы», «Совы» или «ничья»." },
      noErrors,
    ],
    learned: "Список хранит данные, функция делает вывод, цикл оживляет кнопки.",
  },
]);

// ---------------------------------------------------------------- Python
const py = (code: string): ProjectFiles => ({ html: "", css: "", js: "", py: code });
const out = (stdin: string[], expect: string[], message: string, fix: string): Check => ({ kind: "pyOutput", stdin, expect, message, fix });
const src = (pattern: string, message: string, fix: string): Check => ({ kind: "source", file: "py", pattern, flags: "m", message, fix });
const readNumbers = (question: string, name: string) => `${name} = []
while True:
    text = input("${question} или всё: ")
    if text == "всё":
        break
    ${name}.append(int(text))
`;

export const coursePyZadachnik = chapter("py-zadachnik", true, [
  {
    slug: "zp-pryzhki",
    title: "Три лучших прыжка",
    goal: "Найди три самых длинных прыжка из всех введённых.",
    recall: "sorted расставляет числа по порядку: так ты делал таблицу рекордов. А срез [-3:] берёт три последних элемента — он был в уроке про короткую память.",
    steps: [
      "Список прыжков jumps уже собирается. Сделай из него новый список по порядку: sorted(jumps).",
      "Возьми срезом три последних — они самые длинные.",
      "Выведи: «Лучшие:» и этот список, а строкой ниже «Рекорд:» и самое большое число.",
    ],
    hints: ["best = sorted(jumps)[-3:] или то же самое в две строки.", "Рекорд — последний элемент: best[-1]. Подойдёт и max(jumps)."],
    start: py(`${readNumbers("Прыжок", "jumps")}\n# Найди три лучших прыжка\n`),
    done: py(`${readNumbers("Прыжок", "jumps")}
best = sorted(jumps)[-3:]
print("Лучшие:", best)
print("Рекорд:", max(jumps))
`),
    checks: [
      out(["140", "155", "120", "150", "всё"], ["Лучшие: [140, 150, 155]", "Рекорд: 155"], "Из четырёх прыжков выбраны три лучших", "Сначала sorted, потом срез [-3:]."),
      out(["90", "300", "80", "85", "95", "всё"], ["Лучшие: [90, 95, 300]", "Рекорд: 300"], "Работает и с другими числами", "Не вписывай числа сам: бери их из списка jumps."),
      out(["100", "110", "всё"], ["Лучшие: [100, 110]", "Рекорд: 110"], "Двух прыжков тоже хватает", "Срез [-3:] не ломается на коротком списке. Проверь, что ты не берёшь элементы по номерам."),
    ],
    learned: "sorted и срез вместе дают «лучшую тройку» из любого списка.",
  },
  {
    slug: "zp-verevka",
    title: "Режем верёвку",
    goal: "Посчитай, сколько целых кусков выйдет из верёвки и сколько останется.",
    recall: "Три деления ты уже знаешь: // — нацело, % — остаток, / — дробь. Вспомни, где какое.",
    steps: [
      "Если длина куска 0, выведи «Так не разрезать» и больше ничего не считай.",
      "Иначе выведи «Кусков:» и результат деления нацело.",
      "Потом «Останется:» и остаток.",
      "И «Точно:» — результат обычного деления.",
    ],
    hints: ["Начни с if piece == 0:, а все деления — в else.", "Три строки: rope // piece, rope % piece и rope / piece."],
    start: py(`rope = int(input("Длина верёвки: "))\npiece = int(input("Длина куска: "))\n\n# Посчитай куски и остаток\n`),
    done: py(`rope = int(input("Длина верёвки: "))
piece = int(input("Длина куска: "))

if piece == 0:
    print("Так не разрезать")
else:
    print("Кусков:", rope // piece)
    print("Останется:", rope % piece)
    print("Точно:", rope / piece)
`),
    checks: [
      out(["17", "5"], ["Кусков: 3\nОстанется: 2\nТочно: 3.4"], "17 по 5: три куска, останется 2", "Куски — //, остаток — %, точный ответ — /."),
      out(["20", "8"], ["Кусков: 2\nОстанется: 4\nТочно: 2.5"], "20 по 8: два куска, останется 4", "Числа должны браться из rope и piece."),
      out(["10", "0"], ["Так не разрезать"], "Нулевой кусок не ломает программу", "Проверь piece == 0 до деления: на ноль делить нельзя."),
    ],
    learned: "// — сколько целых, % — что осталось, / — точный ответ.",
  },
  {
    slug: "zp-otvet",
    title: "Понятливая программа",
    goal: "Научи программу понимать ответ «да», даже если его написали « ДА ».",
    recall: "strip убирает пробелы по краям, lower делает буквы маленькими. Обе команды уже были в чат-боте: input().strip().lower().",
    steps: [
      "Приведи ответ в порядок: убери пробелы по краям и сделай буквы маленькими.",
      "На «да» выведи «Поехали!», на «нет» — «Остаёмся».",
      "На всё остальное — «Ответь да или нет».",
    ],
    hints: ["Команды можно писать подряд: answer.strip().lower()", "Дальше три ветки: if answer == \"да\":, elif answer == \"нет\": и else:"],
    start: py(`answer = input("Едем на море? ")\n\n# Приведи ответ в порядок и реши, что вывести\n`),
    done: py(`answer = input("Едем на море? ").strip().lower()

if answer == "да":
    print("Поехали!")
elif answer == "нет":
    print("Остаёмся")
else:
    print("Ответь да или нет")
`),
    checks: [
      out(["да"], ["Поехали!"], "«да» — поехали", "Сравни ответ со строкой \"да\"."),
      out(["  ДА "], ["Поехали!"], "« ДА » с пробелами тоже понятно", "Нужны обе команды: strip() для пробелов и lower() для букв."),
      out(["Нет"], ["Остаёмся"], "«Нет» с большой буквы — остаёмся", "lower() должен сработать до всех сравнений."),
      out(["может быть"], ["Ответь да или нет"], "Другой ответ — программа переспрашивает", "Для остальных случаев нужна ветка else."),
    ],
    learned: "Ввод сначала приводят в порядок, а потом сравнивают.",
  },
  {
    slug: "zp-progulka",
    title: "Можно ли гулять?",
    goal: "Напиши функцию-судью: гулять можно, если уроки сделаны и нет дождя.",
    recall: "Функция-судья возвращает True или False. and требует обе части, not переворачивает ответ.",
    steps: [
      "Напиши функцию can_walk(homework, rain). Она получает два значения True или False.",
      "Верни True, если homework верно, а rain — нет. Используй and и not.",
      "Ниже функция уже вызывается. Менять эти строки не нужно.",
    ],
    hints: ["«Нет дождя» пишется так: not rain", "Одной строкой: return homework and not rain"],
    start: py(`def can_walk(homework, rain):
    # Верни True, если уроки сделаны и дождя нет
    return False


homework = input("Уроки сделаны? ") == "да"
rain = input("Идёт дождь? ") == "да"

if can_walk(homework, rain):
    print("Гуляем!")
else:
    print("Пока дома")
`),
    done: py(`def can_walk(homework, rain):
    return homework and not rain


homework = input("Уроки сделаны? ") == "да"
rain = input("Идёт дождь? ") == "да"

if can_walk(homework, rain):
    print("Гуляем!")
else:
    print("Пока дома")
`),
    checks: [
      out(["да", "нет"], ["Гуляем!"], "Уроки сделаны, сухо — гуляем", "Верни homework and not rain."),
      out(["да", "да"], ["Пока дома"], "Идёт дождь — дома", "Дождь должен мешать: добавь not перед rain."),
      out(["нет", "нет"], ["Пока дома"], "Уроки не сделаны — дома", "Нужны обе части условия, поэтому между ними and, а не or."),
      src("^(?!\\s*#).*\\bnot\\b", "В условии есть not", "«Нет дождя» — это not rain."),
    ],
    learned: "not переворачивает ответ: «нет дождя» — это not rain.",
  },
  {
    slug: "zp-blizhe",
    title: "Кто ближе?",
    goal: "Двое угадывают число. Определи, чей ответ ближе к загаданному.",
    recall: "abs убирает минус: abs(3 - 10) — это 7. Так модель искала самый похожий пример.",
    steps: [
      "Посчитай, на сколько ошиблась Аня: abs(anya - secret). Так же — Боря.",
      "Выведи «Аня ошиблась на» и число, строкой ниже — то же для Бори.",
      "Потом «Ближе Аня», «Ближе Боря» или «Поровну».",
    ],
    hints: ["Сохрани ошибки в переменные: anya_miss = abs(anya - secret).", "Ближе тот, у кого ошибка меньше. Для «Поровну» нужна ветка else."],
    start: py(`secret = int(input("Загадано: "))\nanya = int(input("Ответ Ани: "))\nborya = int(input("Ответ Бори: "))\n\n# Посчитай ошибки и сравни их\n`),
    done: py(`secret = int(input("Загадано: "))
anya = int(input("Ответ Ани: "))
borya = int(input("Ответ Бори: "))

anya_miss = abs(anya - secret)
borya_miss = abs(borya - secret)
print("Аня ошиблась на", anya_miss)
print("Боря ошибся на", borya_miss)

if anya_miss < borya_miss:
    print("Ближе Аня")
elif borya_miss < anya_miss:
    print("Ближе Боря")
else:
    print("Поровну")
`),
    checks: [
      out(["50", "45", "60"], ["Аня ошиблась на 5", "на 10", "Ближе Аня"], "Ближе Аня: 45 против 60", "Разницу без минуса даёт abs(anya - secret)."),
      out(["50", "10", "52"], ["Аня ошиблась на 40", "на 2", "Ближе Боря"], "Ближе Боря: 52 против 10", "Сравнивай ошибки, а не сами ответы."),
      out(["50", "48", "52"], ["на 2", "на 2", "Поровну"], "Одинаковая ошибка — поровну", "Когда ошибки равны, должна сработать ветка else."),
    ],
    learned: "Расстояние между числами — это abs от их разности.",
  },
  {
    slug: "zp-dnevnik-chteniya",
    title: "Дневник чтения",
    goal: "Собери программу, которая разбирает прочитанные страницы: всего, в среднем и лучший день.",
    recall: "Здесь встретится почти всё: список, цикл, функция с return, деление и проверка пустого списка. Это разогрев перед своим проектом.",
    steps: [
      "Напиши функцию average(numbers), которая возвращает среднее: сумму, делённую на количество.",
      "Если записей нет, выведи «Записей пока нет».",
      "Иначе выведи «Всего:», «В среднем:» и «Лучший день:» со своими числами.",
    ],
    hints: ["Сумму собери циклом или готовой sum(numbers). Среднее — это сумма / len(numbers).", "Проверь пустой список до вызова функции: if len(pages) == 0:"],
    start: py(`# Опиши здесь функцию average\n\n\n${readNumbers("Страниц", "pages")}\n# Выведи итоги\n`),
    done: py(`def average(numbers):
    total = 0
    for n in numbers:
        total = total + n
    return total / len(numbers)


${readNumbers("Страниц", "pages")}
if len(pages) == 0:
    print("Записей пока нет")
else:
    print("Всего:", sum(pages))
    print("В среднем:", average(pages))
    print("Лучший день:", max(pages))
`),
    checks: [
      out(["10", "20", "15", "всё"], ["Всего: 45", "В среднем: 15.0", "Лучший день: 20"], "Три дня: всего 45, в среднем 15, лучший — 20", "Среднее — сумма, делённая на len. Знак / даёт дробное число: 15.0."),
      out(["7", "8", "всё"], ["Всего: 15", "В среднем: 7.5", "Лучший день: 8"], "Два дня: в среднем 7.5", "Дели обычным знаком /, а не //."),
      out(["всё"], ["Записей пока нет"], "Пустой дневник не ломает программу", "Проверь длину списка до деления: на ноль делить нельзя."),
      src("^def\\s+average\\s*\\(\\s*\\w+\\s*\\)\\s*:", "Есть функция average с параметром", "Напиши def average(numbers): и внутри — return."),
      src("^(?!\\s*def\\b)(?!\\s*#).*\\baverage\\s*\\(\\s*\\(*\\s*pages\\s*\\)*\\s*\\)", "Функция вызвана со списком pages", "Выведи её ответ: print(\"В среднем:\", average(pages)). Лишние скобки вокруг pages тоже подойдут."),
      { kind: "pyFn", name: "average", stdin: ["всё"], cases: [{ args: [[10, 20, 15]], expect: 15 }, { args: [[7, 8]], expect: 7.5 }, { args: [[4]], expect: 4 }, { args: [[2, 2, 8]], expect: 4 }], message: "average на отдельных списках возвращает среднее", fix: "Функция должна сама сложить числа списка и разделить на их количество, а не печатать готовый текст." },
    ],
    learned: "Большая программа складывается из знакомых частей: ввод, проверка, функция, вывод.",
  },
]);
