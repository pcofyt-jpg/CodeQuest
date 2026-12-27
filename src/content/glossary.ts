/**
 * Шпаргалка: понятия, которые ребёнок встречает в уроках.
 * Карточка открывается из текста урока (по нажатию на выделенное слово)
 * и из раздела «Шпаргалка». Понятие становится видно в шпаргалке,
 * когда открыт урок, в котором оно появляется (introducedIn).
 */
export type TermGroup = "html" | "css" | "js" | "py";

export type GlossaryTerm = {
  id: string;
  /** как понятие пишется в коде или называется */
  term: string;
  group: TermGroup;
  /** простыми словами: что это и зачем */
  what: string;
  /** готовый пример, который можно скопировать */
  example: string;
  /** пояснение к примеру или частая ошибка */
  note?: string;
  /** живой пример: как это выглядит (только HTML и CSS, без скриптов) */
  demo?: { html: string; css?: string };
  /** как понятие может встретиться в тексте урока */
  aliases: string[];
  /** урок, в котором понятие появляется впервые */
  introducedIn: string;
};

export const groupTitles: Record<TermGroup, string> = {
  html: "HTML — из чего состоит страница",
  css: "CSS — как страница выглядит",
  js: "JavaScript — как страница оживает",
  py: "Python — программы, игры и робот",
};

export const glossary: GlossaryTerm[] = [
  // ---------- Старт ----------
  {
    id: "html-css-js",
    term: "HTML, CSS, JavaScript",
    group: "html",
    what: "Три языка сайта. HTML — что на странице (стены и комнаты дома), CSS — как это выглядит (обои и мебель), JavaScript — как страница реагирует на действия (электричество: нажал выключатель — загорелся свет).",
    example: "<button>Нажми</button>          ← HTML\nbutton { color: red; }         ← CSS\nbutton.addEventListener(…)     ← JavaScript",
    aliases: ["браузер", "браузера"],
    introducedIn: "kak-ustroen-sajt",
  },
  {
    id: "raskladka",
    term: "Раскладка и символы кода",
    group: "html",
    what: "Код печатают в английской раскладке (EN). Переключение: Windows — Alt+Shift или Win+Пробел, Mac — обычно Ctrl+Пробел, телефон — кнопка с глобусом. Текст внутри тегов можно писать по-русски.",
    example: "<  >   Shift + Б  Ю\n/      клавиша справа от Ю\n{  }   Shift + Х  Ъ\n#      Shift + 3\n\"      Shift + Э\n;      клавиша Ж",
    note: "Если вместо < печатается «Б» — включена русская раскладка.",
    aliases: ["раскладка", "раскладку", "раскладке"],
    introducedIn: "klaviatura",
  },
  {
    id: "nesting",
    term: "Вложенность тегов",
    group: "html",
    what: "Теги можно класть друг в друга, как коробки или матрёшки. Закрывают в обратном порядке: сначала внутренний, потом внешний. Внутренние теги пишут с отступом.",
    example: "<div>\n  <h2>Заголовок</h2>\n  <p>Текст</p>\n</div>",
    note: "Ошибка: <div><p>Текст</div></p> — теги перепутаны.",
    demo: { html: '<div style="border:3px dashed #4dabf7;padding:10px"><h2 style="margin:0 0 6px">Заголовок</h2><p style="margin:0">Текст внутри коробки</p></div>' },
    aliases: ["вложенность", "вложенные", "атрибут", "атрибуты"],
    introducedIn: "tegi",
  },

  // ---------- HTML ----------
  {
    id: "tag",
    term: "Тег",
    group: "html",
    what: "Слово в угловых скобках, которое говорит браузеру, что это за кусочек страницы. Обычно теги идут парой: открывающий <h1> и закрывающий </h1>. Всё, что между ними, — содержимое.",
    example: "<h1>Мой сайт</h1>",
    note: "Закрывающий тег отличается от открывающего только косой чертой /. Если её забыть, браузер не поймёт, где заканчивается элемент.",
    aliases: ["тег", "теги"],
    introducedIn: "zagolovok",
  },
  {
    id: "comment",
    term: "<!-- комментарий -->",
    group: "html",
    what: "Заметка для человека, который читает код. Браузер её не показывает. В HTML комментарий начинается с <!-- и заканчивается -->, в CSS пишется между /* и */, в JavaScript — после //.",
    example: "<!-- Здесь будет карточка -->",
    aliases: ["<!--", "-->", "//", "/*", "*/"],
    introducedIn: "zagolovok",
  },
  {
    id: "h1",
    term: "<h1>",
    group: "html",
    what: "Главный заголовок страницы — самый крупный текст. Обычно он один на странице. Есть и заголовки поменьше: <h2>, <h3> и так до <h6>.",
    example: "<h1>Сайт про котов</h1>",
    demo: { html: "<h1>Сайт про котов</h1>" },
    aliases: ["<h1>", "</h1>", "h1"],
    introducedIn: "zagolovok",
  },
  {
    id: "p",
    term: "<p>",
    group: "html",
    what: "Абзац обычного текста. Браузер сам переносит длинный текст на новую строку и делает отступ между абзацами.",
    example: "<p>Барсику три года. Он любит спать на клавиатуре.</p>",
    demo: { html: "<p>Барсику три года. Он любит спать на клавиатуре.</p><p>А это второй абзац.</p>" },
    aliases: ["<p>", "</p>"],
    introducedIn: "opisanie",
  },
  {
    id: "h2",
    term: "<h2>",
    group: "html",
    what: "Заголовок второго уровня — поменьше главного. Подходит для названия раздела или карточки.",
    example: "<h2>Чем занимается Барсик</h2>",
    demo: { html: "<h1>Главный заголовок</h1><h2>Заголовок поменьше</h2>" },
    aliases: ["<h2>", "</h2>"],
    introducedIn: "kartochka",
  },
  {
    id: "div",
    term: "<div>",
    group: "html",
    what: "Блок-коробка, в которую кладут другие элементы. Сам по себе невидим, но его можно оформить: дать фон, отступы, скругление — и получится карточка.",
    example: '<div class="card">\n  <h2>Заголовок</h2>\n  <p>Текст</p>\n</div>',
    note: "Элементы внутри блока пишут с отступом — так легче видеть, что лежит внутри чего.",
    aliases: ["<div>", "</div>", "div", '<div class="card">'],
    introducedIn: "kartochka",
  },
  {
    id: "class",
    term: "class",
    group: "html",
    what: "Имя, которое мы даём элементу, чтобы оформить его в CSS. Одно и то же имя класса можно дать многим элементам. В CSS к классу обращаются через точку: .card.",
    example: '<div class="card">…</div>\n\n.card {\n  background-color: white;\n}',
    aliases: ["class", "класс", "классом", ".card"],
    introducedIn: "kartochka",
  },
  {
    id: "id",
    term: "id",
    group: "html",
    what: "Уникальное имя элемента — как номер на футболке: на странице он должен быть только у одного элемента. По id элемент находит JavaScript: в querySelector перед ним ставят решётку #.",
    example: '<button id="like-button">Нравится</button>\n\ndocument.querySelector("#like-button")',
    note: "id в HTML и в querySelector должны совпадать до буквы, иначе код элемент не найдёт.",
    aliases: ["id"],
    introducedIn: "naiti-element",
  },
  {
    id: "button",
    term: "<button>",
    group: "html",
    what: "Кнопка. Сама по себе ничего не делает — что произойдёт при нажатии, решает JavaScript.",
    example: '<button id="like-button">Нравится</button>',
    demo: { html: "<button>Нравится</button>" },
    aliases: ["<button>", "</button>", "button"],
    introducedIn: "knopka",
  },
  {
    id: "span",
    term: "<span>",
    group: "html",
    what: "Кусочек текста внутри строки, который нужно найти или оформить отдельно. В отличие от <div>, не начинается с новой строки.",
    example: '<p>Лайков: <span id="count">0</span></p>',
    aliases: ["<span>", "</span>", "span"],
    introducedIn: "schetchik",
  },

  // ---------- CSS ----------
  {
    id: "css-rule",
    term: "Правило CSS",
    group: "css",
    what: "Инструкция, как оформить элементы. Сначала пишем, кого оформляем (это селектор), потом в фигурных скобках — что меняем. Каждая строка внутри: название свойства, двоеточие, значение, точка с запятой.",
    example: "h1 {\n  color: tomato;\n}",
    note: "Частая ошибка — забытая точка с запятой или фигурная скобка. Тогда правило может перестать работать.",
    aliases: ["селектор", "свойство", "свойства", "свойств"],
    introducedIn: "cveta",
  },
  {
    id: "color",
    term: "color",
    group: "css",
    what: "Цвет текста. Цвет можно написать словом на английском (tomato, gold, skyblue, white) или кодом вроде #ff6b6b.",
    example: "h1 {\n  color: tomato;\n}",
    demo: { html: "<h1>Цветной заголовок</h1>", css: "h1 { color: tomato; }" },
    aliases: ["color"],
    introducedIn: "cveta",
  },
  {
    id: "background-color",
    term: "background-color",
    group: "css",
    what: "Цвет фона элемента. Если написать его в правиле body — поменяется фон всей страницы.",
    example: "body {\n  background-color: lavender;\n}",
    demo: { html: "<p>Текст на сиреневом фоне</p>", css: "body { background-color: lavender; }" },
    aliases: ["background-color", "background"],
    introducedIn: "cveta",
  },
  {
    id: "px",
    term: "px (пиксели)",
    group: "css",
    what: "Единица размера: пиксель — одна крошечная точка экрана. 20px — это 20 таких точек. Число и px пишутся слитно, без пробела.",
    example: "padding: 20px;\nfont-size: 18px;",
    note: "Правильно: 20px. Неправильно: 20 px (с пробелом) или просто 20 — без px браузер такое значение не поймёт.",
    aliases: ["px", "20px", "16px", "40px", "4px"],
    introducedIn: "kartochka",
  },
  {
    id: "padding",
    term: "padding",
    group: "css",
    what: "Внутренний отступ: расстояние от края блока до его содержимого. Без него текст прилипает к краю карточки, с ним — «дышит».",
    example: ".card {\n  padding: 20px;\n}",
    note: "Сравни две карточки в примере: слева без padding, справа с padding: 20px.",
    demo: {
      html: '<div class="box">Без отступа</div><div class="box pad">С отступом 20px</div>',
      css: "body{display:flex;gap:12px;align-items:flex-start;font-family:sans-serif}.box{background:#ffd8a8;}.pad{padding:20px}",
    },
    aliases: ["padding"],
    introducedIn: "kartochka",
  },
  {
    id: "border-radius",
    term: "border-radius",
    group: "css",
    what: "Скругление углов. Чем больше число, тем круглее углы.",
    example: ".card {\n  border-radius: 16px;\n}",
    demo: {
      html: '<div class="box">0px</div><div class="box r">16px</div>',
      css: "body{display:flex;gap:12px;font-family:sans-serif}.box{background:#a5d8ff;padding:16px}.r{border-radius:16px}",
    },
    aliases: ["border-radius"],
    introducedIn: "kartochka",
  },
  {
    id: "font-size",
    term: "font-size",
    group: "css",
    what: "Размер шрифта. Обычный текст на сайтах — около 16px.",
    example: "p {\n  font-size: 18px;\n}",
    demo: { html: '<p style="font-size:12px">12px</p><p style="font-size:24px">24px</p>' },
    aliases: ["font-size"],
    introducedIn: "dizajn",
  },
  {
    id: "font-family",
    term: "font-family",
    group: "css",
    what: "Шрифт текста. Пишут несколько шрифтов через запятую: если первого нет на компьютере, браузер возьмёт следующий. В конце ставят общий вид шрифта — например sans-serif (без засечек).",
    example: "body {\n  font-family: Verdana, sans-serif;\n}",
    demo: {
      html: '<p class="a">Шрифт с засечками</p><p class="b">Шрифт без засечек</p>',
      css: ".a{font-family:Georgia,serif;font-size:18px}.b{font-family:Verdana,sans-serif;font-size:18px}",
    },
    aliases: ["font-family"],
    introducedIn: "dizajn",
  },
  {
    id: "box-shadow",
    term: "box-shadow",
    group: "css",
    what: "Тень у блока. Числа по порядку: сдвиг вправо, сдвиг вниз, размытие. Потом цвет тени — обычно полупрозрачный чёрный.",
    example: ".card {\n  box-shadow: 0 8px 24px rgba(0, 0, 0, 0.15);\n}",
    demo: {
      html: '<div class="box">Карточка с тенью</div>',
      css: "body{padding:12px 16px 24px;font-family:sans-serif}.box{background:white;padding:16px;border-radius:12px;box-shadow:0 8px 24px rgba(0,0,0,.18)}",
    },
    aliases: ["box-shadow"],
    introducedIn: "dizajn",
  },
  {
    id: "hover",
    term: ":hover",
    group: "css",
    what: "Как элемент выглядит, пока над ним курсор мыши. Пишется сразу после селектора, без пробела. На телефоне срабатывает при касании.",
    example: "button:hover {\n  background-color: gold;\n}",
    aliases: [":hover", "button:hover"],
    introducedIn: "dizajn",
  },

  // ---------- JavaScript ----------
  {
    id: "variable",
    term: "Переменная: const и let",
    group: "js",
    what: "Коробка с именем, в которой программа хранит значение. const — коробка, содержимое которой не меняется. let — коробка, в которую можно положить новое значение.",
    example: 'const name = "Барсик";\nlet count = 0;\ncount = count + 1; // теперь в count лежит 1',
    note: "Если значение будет меняться (например, счёт), объявляй переменную через let.",
    aliases: ["const", "let", "переменную", "переменная", "переменные"],
    introducedIn: "schetchik",
  },
  {
    id: "querySelector",
    term: "document.querySelector",
    group: "js",
    what: "Находит элемент на странице, чтобы JavaScript мог с ним работать. В скобках в кавычках пишут, что искать: #имя для id, .имя для класса или название тега.",
    example: 'const button = document.querySelector("#like-button");',
    note: "Если элемент не найден, querySelector вернёт null, и в консоли появится ошибка «Cannot read properties of null».",
    aliases: ["querySelector", "document.querySelector"],
    introducedIn: "naiti-element",
  },
  {
    id: "addEventListener",
    term: "addEventListener",
    group: "js",
    what: "Говорит элементу: «когда с тобой случится вот это, выполни вот этот код». Чаще всего событие — это \"click\", нажатие.",
    example: 'button.addEventListener("click", function () {\n  // этот код выполнится при нажатии\n});',
    aliases: ["addEventListener"],
    introducedIn: "knopka",
  },
  {
    id: "function",
    term: "function () { }",
    group: "js",
    what: "Набор команд, который выполняется не сразу, а когда его позовут. Команды пишут между фигурными скобками { и }. В addEventListener функцию «зовёт» нажатие на кнопку.",
    example: "function () {\n  // команды пишутся здесь, между { и }\n}",
    aliases: ["функция", "функции", "функцию", "function"],
    introducedIn: "knopka",
  },
  {
    id: "textContent",
    term: "textContent",
    group: "js",
    what: "Текст внутри элемента. Чтобы поменять текст, присвой ему новое значение через знак =. Текст пишется в кавычках.",
    example: 'message.textContent = "Барсик доволен!";',
    aliases: ["textContent", "message.textContent", "countText.textContent"],
    introducedIn: "naiti-element",
  },
  {
    id: "string",
    term: "Строка в кавычках",
    group: "js",
    what: "Текст в программе всегда пишут в кавычках — так JavaScript понимает, что это слова, а не команды.",
    example: '"Привет!"',
    note: "Открывающая и закрывающая кавычки должны быть одинаковыми: \"…\" или '…'.",
    aliases: ["кавычках", "кавычки"],
    introducedIn: "naiti-element",
  },
  {
    id: "console",
    term: "Консоль",
    group: "js",
    what: "Окошко под результатом, куда программа пишет сообщения и ошибки. Если что-то не работает — первым делом смотри туда: там написано, что случилось и в какой строке.",
    example: 'console.log("Проверка: код дошёл до этого места");',
    aliases: ["консоль", "консоли", "console.log"],
    introducedIn: "oshibka",
  },
  {
    id: "count-plus",
    term: "count = count + 1",
    group: "js",
    what: "Увеличить значение на один: возьми то, что лежит в count, прибавь 1 и положи обратно в count.",
    example: "let count = 0;\ncount = count + 1; // 1\ncount = count + 1; // 2",
    aliases: ["count = count + 1", "count = count + 1;"],
    introducedIn: "schetchik",
  },
  {
    id: "array",
    term: "Массив [ ]",
    group: "js",
    what: "Список значений в квадратных скобках через запятую. Элементы нумеруются с нуля: первый — facts[0], второй — facts[1].",
    example: 'const facts = [\n  "Первый факт",\n  "Второй факт",\n];',
    aliases: ["массив", "массиве", "массива", "facts"],
    introducedIn: "svoya-versiya",
  },
  {
    id: "random",
    term: "Math.random",
    group: "js",
    what: "Даёт случайное число от 0 до 1. Вместе с Math.floor помогает выбрать случайный элемент массива.",
    example: "const index = Math.floor(Math.random() * facts.length);\nfactText.textContent = facts[index];",
    aliases: ["Math.random", "Math.random()", "Math.floor"],
    introducedIn: "svoya-versiya",
  },

  // ---------- Модуль «Понимаю структуру кода» ----------
  {
    id: "teg-para",
    term: "Пара тегов",
    group: "html",
    what: "Тег: < имя > — открывающий, </ имя > — закрывающий. Без > или без закрывающего тега страница ломается. Поставь курсор на тег — студия подсветит его пару; коралловая подсветка — пары нет.",
    example: "<p>Текст</p>\n<h1>Заголовок</h1>",
    note: "Частые ошибки: <h1 Текст</h1> (нет >) и <p>Текст<p> (нет косой черты).",
    aliases: ["пара тегов", "пару тегов"],
    introducedIn: "para-tegov",
  },
  {
    id: "karkas-poryadok",
    term: "Каркас и порядок",
    group: "html",
    what: "Порядок в HTML — это порядок на странице. <main> на странице один, разделы <section> кладут внутрь него. Каркас: <header> → <main> → <footer>.",
    example: "<header>…</header>\n<main>\n  <section>…</section>\n  <section>…</section>\n</main>\n<footer>…</footer>",
    aliases: ["каркас", "порядок"],
    introducedIn: "odin-main",
  },
  {
    id: "roditel-deti",
    term: "Родитель и дети",
    group: "css",
    what: "Контейнер — родитель, элементы внутри — дети. Родитель расставляет детей (display: flex), дети отвечают за свой вид. Одинаковым детям — один класс. .cards > .card — дети прямо внутри родителя.",
    example: "<div class=\"cards\">\n  <div class=\"card\">А</div>\n  <div class=\"card\">Б</div>\n</div>",
    aliases: ["родитель", "родителя", "контейнер", ".cards > .card"],
    introducedIn: "roditel-deti",
  },
  {
    id: "id-vs-class",
    term: "id или class",
    group: "css",
    what: "id — уникальное имя (один элемент), class — общее имя для группы. В CSS и JavaScript: #id и .class. Перепутанный знак — правило молча не работает.",
    example: "<p id=\"note\">…</p>     →  #note { … }\n<div class=\"box\">…</div> →  .box { … }",
    aliases: ["id или class", "#note", ".box"],
    introducedIn: "id-ili-class",
  },
  {
    id: "br-vs-block",
    term: "<br> или display: block",
    group: "css",
    what: "<br> — перенос строки в HTML. display: block — способ CSS поставить элемент на свою строку. Внешний вид — работа CSS: меню столбиком делают через nav a { display: block; }.",
    example: "nav a {\n  display: block;\n}",
    demo: { html: '<nav><a href="#">О себе</a><a href="#">Хобби</a><a href="#">Фото</a></nav>', css: "body{font-family:sans-serif}nav a{display:block;margin-bottom:6px}" },
    aliases: ["<br>", "display: block", "block"],
    introducedIn: "menyu-stolbikom",
  },

  // ---------- Курс 2: HTML ----------
  {
    id: "header-main-footer",
    term: "<header> <main> <footer>",
    group: "html",
    what: "Каркас сайта. <header> — шапка с названием и меню, <main> — основная часть, <footer> — подвал с подписью внизу.",
    example: "<header>\n  <h1>Мой сайт</h1>\n</header>\n<main>\n  <p>Главное</p>\n</main>\n<footer>\n  <p>Подпись</p>\n</footer>",
    aliases: ["<header>", "</header>", "<main>", "</main>", "<footer>", "</footer>", "header", "main", "footer"],
    introducedIn: "karkas",
  },
  {
    id: "ul-li",
    term: "<ul> <ol> <li>",
    group: "html",
    what: "Списки. <ul> — список с точками, <ol> — нумерованный (номера браузер ставит сам). Каждый пункт — <li>.",
    example: "<ul>\n  <li>Мяч</li>\n  <li>Бутсы</li>\n</ul>",
    demo: { html: "<ul><li>Мяч</li><li>Бутсы</li></ul><ol><li>Размяться</li><li>Сыграть</li></ol>" },
    aliases: ["<ul>", "</ul>", "<ol>", "</ol>", "<li>", "</li>", "<li>…</li>"],
    introducedIn: "spiski",
  },
  {
    id: "section-id",
    term: "<section id=\"…\">",
    group: "html",
    what: "Раздел страницы. id — его уникальное имя: латинские буквы и дефисы, без пробелов. По id на раздел ведут ссылки меню.",
    example: "<section id=\"o-sebe\">\n  <h2>О себе</h2>\n</section>",
    aliases: ["<section>", "</section>", "section"],
    introducedIn: "menyu",
  },
  {
    id: "a-href",
    term: "<a href=\"…\">",
    group: "html",
    what: "Ссылка. В href пишут, куда она ведёт. href=\"#имя\" с решёткой прокручивает страницу к элементу с id=\"имя\". Меню — это ссылки внутри <nav>.",
    example: "<nav>\n  <a href=\"#o-sebe\">О себе</a>\n</nav>",
    note: "id в разделе и в ссылке должны совпадать до буквы, а в ссылке перед ним — решётка #.",
    aliases: ["<a>", "</a>", "href", "<nav>", "</nav>", "nav"],
    introducedIn: "menyu",
  },
  {
    id: "img",
    term: "<img>",
    group: "html",
    what: "Картинка. Закрывающего тега нет. В src — откуда взять картинку, в alt — описание словами.",
    example: "<img src=\"kartinki/myach.svg\" alt=\"Футбольный мяч\">",
    aliases: ["<img>", "img", "src"],
    introducedIn: "kartinki",
  },
  {
    id: "alt",
    term: "alt",
    group: "html",
    what: "Описание картинки словами. Его читают программы для незрячих людей, и его видно, если картинка не загрузилась.",
    example: "<img src=\"kartinki/kot.svg\" alt=\"Рыжий кот\">",
    aliases: ["alt"],
    introducedIn: "kartinki",
  },
  {
    id: "kartinki",
    term: "kartinki/… (библиотека)",
    group: "html",
    what: "Библиотека картинок студии. Картинки из интернета в студии не показываются — так безопаснее. Кнопка «Картинки» вверху показывает весь набор и копирует код.",
    example: "<img src=\"kartinki/raketa.svg\" alt=\"Ракета\">",
    note: "При скачивании сайта картинки из библиотеки встраиваются в файл — сайт работает и без студии.",
    aliases: ["kartinki"],
    introducedIn: "kartinki",
  },

  // ---------- Курс 2: CSS ----------
  {
    id: "margin",
    term: "margin",
    group: "css",
    what: "Отступ снаружи блока: отодвигает соседей. padding — внутри блока, margin — снаружи. margin-bottom — только снизу, margin-top — только сверху.",
    example: "section {\n  margin-bottom: 16px;\n}",
    demo: {
      html: '<div class="b">Блок 1</div><div class="b m">Блок 2 (margin-bottom: 24px)</div><div class="b">Блок 3</div>',
      css: "body{font-family:sans-serif}.b{background:#d0ebff;padding:6px}.m{margin-bottom:24px}",
    },
    aliases: ["margin", "margin-bottom", "margin-top"],
    introducedIn: "otstupy",
  },
  {
    id: "border",
    term: "border",
    group: "css",
    what: "Рамка вокруг блока. Три части через пробел: толщина, вид линии (solid — сплошная, dashed — пунктир) и цвет.",
    example: "section {\n  border: 2px solid #dee2e6;\n}",
    demo: {
      html: '<div class="a">solid</div><div class="b">dashed</div>',
      css: "body{display:flex;gap:12px;font-family:sans-serif}.a{border:3px solid #339af0;padding:10px}.b{border:3px dashed #f76707;padding:10px}",
    },
    aliases: ["border"],
    introducedIn: "ramki",
  },
  {
    id: "max-width",
    term: "max-width",
    group: "css",
    what: "Наибольшая ширина блока: шире он не станет, а уже — может. Удобно для основной части сайта: строчки не растягиваются на весь большой экран.",
    example: "main {\n  max-width: 700px;\n}",
    note: "img { max-width: 100%; } — картинка никогда не будет шире своего блока, это важно для телефонов.",
    aliases: ["max-width"],
    introducedIn: "ramki",
  },
  {
    id: "margin-auto",
    term: "margin: 0 auto",
    group: "css",
    what: "Ставит блок с ограниченной шириной по центру: сверху и снизу отступ 0, а слева и справа браузер сам делит свободное место поровну.",
    example: "main {\n  max-width: 700px;\n  margin: 0 auto;\n}",
    aliases: ["auto", "margin: 0 auto"],
    introducedIn: "ramki",
  },
  {
    id: "display-flex",
    term: "display: flex",
    group: "css",
    what: "Ставит в ряд всё, что лежит внутри блока-контейнера. Пишут контейнеру, а не самим блокам.",
    example: ".cards {\n  display: flex;\n}",
    demo: {
      html: '<div class="cards"><div class="c">1</div><div class="c">2</div><div class="c">3</div></div>',
      css: "body{font-family:sans-serif}.cards{display:flex;gap:10px}.c{background:#b2f2bb;padding:14px 20px;border-radius:8px}",
    },
    aliases: ["display", "flex", "display: flex"],
    introducedIn: "ryad",
  },
  {
    id: "gap",
    term: "gap",
    group: "css",
    what: "Расстояние между блоками внутри flex-контейнера. Удобнее, чем margin у каждого блока.",
    example: ".cards {\n  display: flex;\n  gap: 16px;\n}",
    aliases: ["gap"],
    introducedIn: "ryad",
  },
  {
    id: "text-align",
    term: "text-align",
    group: "css",
    what: "Выравнивание текста: left — влево, center — по центру, right — вправо.",
    example: "header {\n  text-align: center;\n}",
    demo: { html: '<p style="text-align:left">влево</p><p style="text-align:center">по центру</p><p style="text-align:right">вправо</p>', css: "body{font-family:sans-serif}" },
    aliases: ["text-align"],
    introducedIn: "centr",
  },
  {
    id: "justify-content",
    term: "justify-content",
    group: "css",
    what: "Как расставить блоки flex-ряда по горизонтали: center — по центру, space-between — к краям, space-around — с равными промежутками.",
    example: "nav {\n  display: flex;\n  justify-content: center;\n}",
    demo: {
      html: '<div class="r">  <span>A</span><span>B</span><span>C</span></div>',
      css: "body{font-family:sans-serif}.r{display:flex;justify-content:space-between;background:#fff3bf;padding:8px}span{background:#ffd43b;padding:6px 12px}",
    },
    aliases: ["justify-content", "space-between", "space-around"],
    introducedIn: "centr",
  },
  {
    id: "align-items",
    term: "align-items",
    group: "css",
    what: "Как выровнять блоки flex-ряда по высоте: center — по середине, flex-start — по верху.",
    example: ".row {\n  display: flex;\n  align-items: center;\n}",
    aliases: ["align-items"],
    introducedIn: "centr",
  },
  {
    id: "flex-wrap",
    term: "flex-wrap: wrap",
    group: "css",
    what: "Разрешает блокам flex-ряда переноситься на новую строку, когда им не хватает места. Без него на узком экране блоки вылезут за край.",
    example: ".cards {\n  display: flex;\n  flex-wrap: wrap;\n}",
    aliases: ["flex-wrap", "wrap"],
    introducedIn: "telefon",
  },
  {
    id: "media",
    term: "@media",
    group: "css",
    what: "Медиа-запрос: правила внутри него работают только при условии. @media (max-width: 600px) — только на экранах не шире 600 точек, то есть на телефонах.",
    example: "@media (max-width: 600px) {\n  .card {\n    width: 100%;\n  }\n}",
    note: "Фигурные скобки двойные: одни у запроса, другие у правила внутри него.",
    aliases: ["@media", "медиа-запрос"],
    introducedIn: "telefon",
  },

  // ---------- Курс 3: JavaScript для игр ----------
  {
    id: "js-if",
    term: "if (условие) { … }",
    group: "js",
    what: "Условие: код в фигурных скобках выполнится, только если условие верно. Сравнения: > больше, < меньше, >= больше или равно, <= меньше или равно, === равно, !== не равно.",
    example: "if (score >= 10) {\n  message.textContent = \"Победа!\";\n}",
    note: "Равенство — три знака ===. Один знак = кладёт значение в переменную.",
    aliases: ["if", "===", ">=", "<=", "!=="],
    introducedIn: "kliker",
  },
  {
    id: "js-timer",
    term: "setInterval / clearInterval",
    group: "js",
    what: "setInterval(функция, 1000) запускает функцию снова и снова — каждую секунду (1000 миллисекунд). clearInterval(timer) останавливает таймер. Номер таймера запоминают в переменную.",
    example: "const timer = setInterval(function () {\n  timeLeft = timeLeft - 1;\n  if (timeLeft <= 0) {\n    clearInterval(timer);\n  }\n}, 1000);",
    aliases: ["setInterval", "clearInterval", "setInterval(функция, 1000)", "clearInterval(timer)"],
    introducedIn: "kliker-tajmer",
  },
  {
    id: "js-input-value",
    term: "<input> и value",
    group: "js",
    what: "<input> — поле ввода. То, что ввёл игрок, лежит в свойстве value — всегда как текст. Number() превращает текст в число, чтобы сравнивать и считать.",
    example: "<input id=\"guess\" type=\"number\">\n\nconst guess = Number(guessInput.value);",
    demo: { html: '<input type="number" placeholder="Твоё число" style="font-size:16px;padding:8px">' },
    aliases: ["<input>", "value", "Number", "Number()", "guessInput.value"],
    introducedIn: "ugadaj-vvod",
  },
  {
    id: "js-else-if",
    term: "else if / else",
    group: "js",
    what: "else if — «иначе если»: ещё одна проверка. else — «во всех остальных случаях». Выполняется первая ветка с верным условием, остальные пропускаются.",
    example: "if (guess < secret) {\n  hint.textContent = \"Больше!\";\n} else if (guess > secret) {\n  hint.textContent = \"Меньше!\";\n} else {\n  hint.textContent = \"Угадал!\";\n}",
    aliases: ["else", "else if"],
    introducedIn: "ugadaj-podskazki",
  },
  {
    id: "js-object",
    term: "Объект { … }",
    group: "js",
    what: "Объект хранит связанные данные под именами: текст вопроса, варианты, номер правильного ответа. Часть объекта достают через точку: q.text.",
    example: "const q = { text: \"Сколько ног у паука?\", answers: [\"6\", \"8\", \"10\"], correct: 1 };\nq.text        // «Сколько ног у паука?»\nq.answers[1]  // «8»",
    aliases: ["объект", "объекте", "объектов", "q.text"],
    introducedIn: "viktorina",
  },
  {
    id: "js-own-function",
    term: "function имя() { … }",
    group: "js",
    what: "Своя функция — команды с именем. Пишется один раз, вызывается сколько угодно: имя(). В скобках можно передать данные — параметры.",
    example: "function answer(index) {\n  console.log(\"Нажата кнопка\", index);\n}\nanswer(0);\nanswer(2);",
    aliases: ["showQuestion", "showQuestion()", "answer", "move", "play"],
    introducedIn: "viktorina",
  },
  {
    id: "js-logic",
    term: "&& и ||",
    group: "js",
    what: "&& — «и»: верно, только если оба условия верны. || — «или»: верно, если хотя бы одно условие верно. Так собирают сложные правила из простых.",
    example: "if ((player === \"камень\" && computer === \"ножницы\") ||\n    (player === \"бумага\" && computer === \"камень\")) {\n  // победа\n}",
    aliases: ["&&", "||"],
    introducedIn: "knb",
  },
  {
    id: "js-keydown",
    term: "keydown и event.key",
    group: "js",
    what: "keydown — событие нажатия клавиши. В event.key — какая клавиша: \"ArrowRight\", \"ArrowLeft\", \" \" (пробел). Слушают на всей странице: document.addEventListener.",
    example: "document.addEventListener(\"keydown\", function (event) {\n  if (event.key === \"ArrowRight\") {\n    move(20);\n  }\n});",
    note: "На телефоне клавиатуры со стрелками нет — добавь кнопки, которые вызывают ту же функцию.",
    aliases: ["keydown", "event.key", "ArrowRight", "ArrowLeft"],
    introducedIn: "begun",
  },

  // ---------- Курс 4: профессиональная вёрстка ----------
  {
    id: "css-grid",
    term: "display: grid",
    group: "css",
    what: "Сетка из строк и колонок сразу. grid-template-columns: repeat(3, 1fr) — три равные колонки; fr — доля свободного места; gap — промежутки.",
    example: ".gallery {\n  display: grid;\n  grid-template-columns: repeat(3, 1fr);\n  gap: 12px;\n}",
    demo: { html: '<div class="g"><b>1</b><b>2</b><b>3</b><b>4</b><b>5</b><b>6</b></div>', css: "body{font-family:sans-serif}.g{display:grid;grid-template-columns:repeat(3,1fr);gap:8px}.g b{background:#d0ebff;padding:10px;text-align:center;border-radius:6px}" },
    aliases: ["grid", "display: grid", "grid-template-columns", "fr", "repeat(3, 1fr)"],
    introducedIn: "pro-grid",
  },
  {
    id: "grid-areas",
    term: "grid-template-areas",
    group: "css",
    what: "Карта страницы словами: каждая строка в кавычках — ряд сетки, слова — области. grid-area ставит блок в его область.",
    example: '.page {\n  display: grid;\n  grid-template-columns: 160px 1fr;\n  grid-template-areas:\n    "header header"\n    "menu content";\n}\naside { grid-area: menu; }',
    aliases: ["grid-template-areas", "grid-area"],
    introducedIn: "pro-grid-oblasti",
  },
  {
    id: "position",
    term: "position: relative / absolute",
    group: "css",
    what: "Точное место элемента. Родителю — position: relative (точка отсчёта), элементу — position: absolute и координаты top, right, bottom, left.",
    example: ".card { position: relative; }\n.badge {\n  position: absolute;\n  top: -10px;\n  right: -10px;\n}",
    aliases: ["position", "relative", "absolute", "position: absolute", "position: relative"],
    introducedIn: "pro-poziciya",
  },
  {
    id: "sticky",
    term: "position: sticky",
    group: "css",
    what: "«Липкий» элемент: едет со страницей, а у края экрана прилипает. Нужно указать край (top: 0) и дать фон.",
    example: "header {\n  position: sticky;\n  top: 0;\n}",
    aliases: ["sticky", "position: sticky"],
    introducedIn: "pro-sticky",
  },
  {
    id: "css-var",
    term: "Переменные CSS",
    group: "css",
    what: "Повторяющееся значение выносят в переменную: --accent: #7666ca; в :root, а используют через var(--accent). Меняешь в одном месте — меняется везде.",
    example: ":root {\n  --accent: #7666ca;\n}\nh1 {\n  color: var(--accent);\n}",
    aliases: ["var", "var()", ":root", "--accent", "var(--accent)"],
    introducedIn: "pro-peremennye",
  },
  {
    id: "transition",
    term: "transition",
    group: "css",
    what: "Плавная смена стиля: transition: background-color 0.3s — фон меняется за 0,3 секунды. Пишут в обычном правиле, а не в :hover. transform: scale(1.1) — увеличить на 10%.",
    example: ".btn {\n  transition: transform 0.3s;\n}\n.btn:hover {\n  transform: scale(1.1);\n}",
    aliases: ["transition", "transform", "scale", "scale(1.1)"],
    introducedIn: "pro-plavnost",
  },
  {
    id: "keyframes",
    term: "@keyframes и animation",
    group: "css",
    what: "Анимация, которая работает сама. @keyframes описывает кадры (from, to), animation подключает их: имя, длительность, infinite — без конца, alternate — туда-обратно.",
    example: "@keyframes float {\n  from { transform: translateY(0); }\n  to { transform: translateY(-12px); }\n}\n.star { animation: float 1s infinite alternate; }",
    aliases: ["@keyframes", "animation", "keyframes", "translateY"],
    introducedIn: "pro-animaciya",
  },
  {
    id: "form-label",
    term: "<label> и поля формы",
    group: "html",
    what: "У каждого поля — подпись <label>, связанная с полем: for у подписи = id у поля. Тип поля (email, number) подсказывает телефону нужную клавиатуру.",
    example: "<label for=\"email\">Почта</label>\n<input id=\"email\" type=\"email\">",
    aliases: ["<label>", "label", "for", "type=\"email\"", "type=\"number\""],
    introducedIn: "pro-forma",
  },
  {
    id: "table",
    term: "<table>",
    group: "html",
    what: "Таблица для данных: строка — <tr>, ячейка — <td>, заголовок — <th>; <thead> — заголовки, <tbody> — данные. border-collapse: collapse склеивает рамки.",
    example: "<table>\n  <thead><tr><th>День</th><th>Кружок</th></tr></thead>\n  <tbody><tr><td>Вторник</td><td>Рисование</td></tr></tbody>\n</table>",
    aliases: ["<table>", "<tr>", "<td>", "<th>", "<thead>", "<tbody>", "table", "border-collapse"],
    introducedIn: "pro-tablica",
  },
  {
    id: "a11y",
    term: "Доступность",
    group: "html",
    what: "Сайт удобен всем: у картинок alt, кнопки — <button>, у полей — <label>, текст контрастный (не меньше 4,5 для обычного текста). Так страницей пользуются и люди со слабым зрением, и незрячие.",
    example: "<img src=\"kartinki/kot.svg\" alt=\"Кот\">\n<button type=\"button\">Купить</button>\n.hint { color: #495057; }",
    aliases: ["доступность", "контраст", "контрастный"],
    introducedIn: "pro-dostupnost",
  },

  // ---------- Python ----------
  {
    id: "py-robot",
    term: "robot.right()",
    group: "py",
    what: "Команды робота Кью: right — вправо, left — влево, up — вверх, down — вниз. Точка значит «у робота», скобки — «выполни». Число в скобках — сколько шагов. robot.say(\"…\") — сказать фразу.",
    example: "robot.right()\nrobot.up(2)\nrobot.say(\"Ура!\")",
    aliases: ["robot", "robot.right()", "robot.up(2)", "robot.right", "robot.say"],
    introducedIn: "robot-start",
  },
  {
    id: "py-for",
    term: "for i in range(5):",
    group: "py",
    what: "Цикл for повторяет команды заданное число раз. range(5) — 5 раз. Строка с for заканчивается двоеточием, а повторяемые команды пишутся под ней с отступом.",
    example: "for i in range(5):\n    robot.right()\n    robot.up()",
    aliases: ["for", "range", "range(5)", "цикл"],
    introducedIn: "robot-cikl",
  },
  {
    id: "py-indent",
    term: "Отступы в Python",
    group: "py",
    what: "Python понимает, какие строки внутри for, if или while, по отступу — 4 пробела (или Tab). Строка перед блоком заканчивается двоеточием.",
    example: "if t > 20:\n    print(\"Тепло\")   ← внутри if\nprint(\"Пока\")      ← после if",
    note: "Ошибка IndentationError значит, что отступы не на месте.",
    aliases: ["отступ", "отступа", "отступом", "отступы"],
    introducedIn: "robot-cikl",
  },
  {
    id: "py-print",
    term: "print()",
    group: "py",
    what: "Выводит сообщение на экран. Текст — в кавычках. Числа и примеры Python считает сам. Части через запятую выводятся через пробел.",
    example: "print(\"Привет!\")\nprint(2 + 3)          # 5\nprint(\"Мне\", 10, \"лет\")",
    aliases: ["print", "print()"],
    introducedIn: "py-print",
  },
  {
    id: "py-variable",
    term: "Переменная в Python",
    group: "py",
    what: "Коробка с именем для значения. = кладёт значение в переменную. Имена — латиницей, без пробелов, слова через подчёркивание.",
    example: "batteries = 3\nfound = 5\ntotal = batteries + found",
    aliases: ["batteries", "total"],
    introducedIn: "py-peremennye",
  },
  {
    id: "py-input",
    term: "input() и int()",
    group: "py",
    what: "input() получает ввод от человека — всегда как текст. int() превращает текст в целое число, чтобы с ним можно было считать.",
    example: "name = input(\"Как зовут питомца? \")\nn = int(input(\"Введи число: \"))\nprint(n * 2)",
    note: "В студии ответы пишут заранее в поле «Ввод для программы» — по строке на каждый input().",
    aliases: ["input", "input()", "int", "int()", "int(input())"],
    introducedIn: "py-input",
  },
  {
    id: "py-if",
    term: "if / else",
    group: "py",
    what: "if — «если»: команды под ним выполняются, только когда условие верно. else — «иначе». Сравнение: > < == (равно) != (не равно).",
    example: "if t > 20:\n    print(\"Тепло\")\nelse:\n    print(\"Холодно\")",
    aliases: ["if", "else", "==", "elif"],
    introducedIn: "py-esli",
  },
  {
    id: "py-while",
    term: "while",
    group: "py",
    what: "Цикл while повторяет команды, пока условие верно. Внутри условие должно меняться — иначе цикл будет вечным.",
    example: "guess = int(input())\nwhile guess != 7:\n    guess = int(input())\nprint(\"Угадал!\")",
    aliases: ["while"],
    introducedIn: "py-while",
  },

  // ---------- Кибердетектив (Python) ----------
  {
    id: "py-white-hat",
    term: "Белый хакер",
    group: "py",
    what: "Специалист по защите: ищет слабые места, чтобы их исправить, и работает только с разрешения владельца. Взламывать чужое без разрешения — преступление, даже ради шутки.",
    example: "Тренируемся только на учебных задачах:\nCTF-соревнования, задания этого раздела.",
    aliases: ["белый хакер", "белые хакеры", "хакер", "хакеры"],
    introducedIn: "kiber-vhod",
  },
  {
    id: "py-ord-chr",
    term: "ord() и chr()",
    group: "py",
    what: "У каждой буквы есть числовой код. ord(\"А\") даёт код буквы — 1040, chr(1040) — букву по коду. bin(5) показывает число в двоичной записи: 0b101.",
    example: "print(ord(\"А\"))   # 1040\nprint(chr(1040))  # А\nprint(bin(5))     # 0b101",
    aliases: ["ord", "chr", "ord()", "chr()", "bin", "chr(code)"],
    introducedIn: "kiber-bajty",
  },
  {
    id: "py-modulo",
    term: "% и шифр Цезаря",
    group: "py",
    what: "% — остаток от деления: 34 % 33 — это 1. В шифре Цезаря он «закольцовывает» алфавит: после «я» снова «а». Позиция буквы — alphabet.index(буква).",
    example: "new_index = (index + shift) % 33\nresult = result + alphabet[new_index]",
    aliases: ["%", "index", "alphabet.index", "шифр", "шифр Цезаря"],
    introducedIn: "kiber-cezar",
  },
  {
    id: "py-def",
    term: "def и return",
    group: "py",
    what: "def создаёт свою функцию: имя, параметры в скобках и двоеточие, внутри — команды с отступом. return возвращает результат. Вызывать функцию можно сколько угодно.",
    example: "def double(n):\n    return n * 2\n\nprint(double(21))  # 42",
    aliases: ["def", "return", "decrypt"],
    introducedIn: "py-def",
  },
  {
    id: "py-count",
    term: "text.count() и рекорд",
    group: "py",
    what: "text.count(x) — сколько раз x встречается в тексте. Чтобы найти самое частое, перебирают варианты и запоминают рекорд.",
    example: "best = \"\"\nbest_count = 0\nfor letter in alphabet:\n    count = secret.count(letter)\n    if count > best_count:\n        best_count = count\n        best = letter",
    aliases: ["count", ".count", "secret.count"],
    introducedIn: "kiber-chastota",
  },
  {
    id: "py-str-methods",
    term: "len, isdigit, isupper, isalnum",
    group: "py",
    what: "len(текст) — длина. Проверки символа: ch.isdigit() — цифра, ch.isupper() — заглавная буква, ch.isalnum() — буква или цифра. Отвечают True или False.",
    example: "print(len(\"кот\"))      # 3\nprint(\"7\".isdigit())   # True\nprint(\"!\".isalnum())   # False",
    aliases: ["len", "isdigit", "isupper", "isalnum", "len(password)"],
    introducedIn: "kiber-paroli",
  },
  {
    id: "py-hash",
    term: "Хеш (hashlib)",
    group: "py",
    what: "Хеш — «отпечаток» текста. Из пароля легко получить хеш, а обратно — практически невозможно. Поэтому сайты хранят хеши паролей, а не сами пароли.",
    example: "import hashlib\nh = hashlib.sha256(\"пароль\".encode()).hexdigest()",
    aliases: ["hashlib", "sha256", "hexdigest", "хеш", "хеши"],
    introducedIn: "kiber-hesh",
  },
  {
    id: "py-index",
    term: "Индексы строки: [0] и [-1]",
    group: "py",
    what: "Символ строки достают по номеру в квадратных скобках. Нумерация с нуля: line[0] — первый символ, line[-1] — последний.",
    example: "word = \"Кошка\"\nprint(word[0])   # К\nprint(word[-1])  # а",
    aliases: ["line[0]", "[0]", "[-1]"],
    introducedIn: "kiber-stego",
  },
  {
    id: "py-split",
    term: "split и endswith",
    group: "py",
    what: "text.split(\"/\") режет строку на части по разделителю. text.endswith(\"x\") проверяет, заканчивается ли строка на x. Так из ссылки достают имя сайта.",
    example: "url = \"https://codequest.ru/login\"\ndomain = url.split(\"/\")[2]   # codequest.ru",
    aliases: ["split", "endswith", "url.split"],
    introducedIn: "kiber-fishing",
  },

  // ---------- Курс 5: JavaScript: списки и циклы ----------
  {
    "id": "js-for",
    "term": "for (…) { … }",
    "group": "js",
    "what": "Цикл for повторяет команды между фигурными скобками нужное число раз. В круглых скобках три части: старт счётчика (let i = 0), условие продолжения (i < 10) и шаг (i = i + 1).",
    "example": "let text = \"\";\nfor (let i = 0; i < 5; i = i + 1) {\n  text = text + \"⭐\";\n}",
    "aliases": [
      "for",
      "цикл for",
      "for (let i = 0"
    ],
    "introducedIn": "cikl-for"
  },
  {
    "id": "js-loop-array",
    "term": "Перебор списка",
    "group": "js",
    "what": "Цикл for по массиву от 0 до list.length. На каждом шаге list[i] даёт очередной элемент списка, а list.length — количество элементов.",
    "example": "const games = [\"Шахматы\", \"Прятки\"];\nfor (let i = 0; i < games.length; i = i + 1) {\n  text = text + games[i] + \"; \";\n}",
    "note": "Пиши строгое условие i < list.length: последний элемент имеет номер length - 1.",
    "aliases": [
      "length",
      "games[i]",
      "games.length",
      "перебор списка"
    ],
    "introducedIn": "perebor-spiska"
  },
  {
    "id": "js-push",
    "term": "push и join",
    "group": "js",
    "what": "push добавляет новое значение в конец списка (массива). join(\", \") склеивает все элементы списка в одну строку, ставя между ними указанный разделитель.",
    "example": "const items = [];\nitems.push(\"Хлеб\");\nitems.push(\"Сыр\");\nlist.textContent = items.join(\", \");",
    "aliases": [
      "push",
      "join",
      "items.push",
      "join(\", \")"
    ],
    "introducedIn": "spisok-rastet"
  },
  {
    "id": "js-create-element",
    "term": "createElement и append",
    "group": "js",
    "what": "document.createElement(\"div\") создаёт новый HTML-элемент из кода, className задаёт ему класс, а container.append(el) добавляет элемент на страницу.",
    "example": "const card = document.createElement(\"div\");\ncard.className = \"card\";\ncard.textContent = \"Лис\";\ncards.append(card);",
    "aliases": [
      "createElement",
      "document.createElement",
      "append",
      "className"
    ],
    "introducedIn": "novye-elementy"
  },
  {
    "id": "js-classlist",
    "term": "classList",
    "group": "js",
    "what": "Список CSS-классов элемента. classList.toggle(\"dark\") включает класс, если его не было, и выключает, если он уже стоит. Также есть add (добавить) и remove (убрать).",
    "example": "document.body.classList.toggle(\"dark\");",
    "aliases": [
      "classList",
      "classList.toggle",
      "toggle",
      "document.body"
    ],
    "introducedIn": "temnaya-tema"
  },
  {
    "id": "js-query-all",
    "term": "querySelectorAll",
    "group": "js",
    "what": "Находит на странице сразу все элементы по селектору (например, все кнопки с классом .card) и возвращает их списком, который удобно обойти циклом for.",
    "example": "const cards = document.querySelectorAll(\".card\");\nfor (let i = 0; i < cards.length; i = i + 1) {\n  cards[i].textContent = i + 1;\n}",
    "aliases": [
      "querySelectorAll",
      "document.querySelectorAll"
    ],
    "introducedIn": "mnogo-knopok"
  },
  {
    "id": "js-event-target",
    "term": "event.target",
    "group": "js",
    "what": "Элемент страницы, на который нажал пользователь. Удобно, когда один и тот же обработчик повешен на много кнопок сразу и нужно изменить только нажатую.",
    "example": "cards[i].addEventListener(\"click\", function (event) {\n  event.target.classList.toggle(\"liked\");\n});",
    "aliases": [
      "event.target",
      "target"
    ],
    "introducedIn": "mnogo-knopok"
  },
  {
    "id": "js-return",
    "term": "return",
    "group": "js",
    "what": "Команда return внутри функции сразу останавливает её работу и возвращает указанный результат туда, откуда функцию вызвали. Без значения return сразу прекращает функцию.",
    "example": "function sum(list) {\n  let total = 0;\n  for (let i = 0; i < list.length; i = i + 1) {\n    total = total + list[i];\n  }\n  return total;\n}",
    "aliases": [
      "return"
    ],
    "introducedIn": "funkciya-return"
  },
  {
    "id": "js-local-storage",
    "term": "localStorage",
    "group": "js",
    "what": "Память браузера для твоего сайта: данные в ней сохраняются даже после обновления страницы. setItem записывает значение по ключу, а getItem достаёт его обратно как текст.",
    "example": "localStorage.setItem(\"record\", 12);\nconst best = Number(localStorage.getItem(\"record\"));",
    "note": "В localStorage хранятся только строки — для чисел используй Number(...).",
    "aliases": [
      "localStorage",
      "setItem",
      "getItem",
      "localStorage.setItem",
      "localStorage.getItem"
    ],
    "introducedIn": "rekord"
  },
  {
    "id": "js-set-timeout",
    "term": "setTimeout",
    "group": "js",
    "what": "Запускает функцию один раз через заданную паузу в миллисекундах (1000 мс = 1 секунда). Удобно, когда нужно ненадолго показать карточку и потом закрыть её.",
    "example": "setTimeout(function () {\n  card.textContent = \"?\";\n}, 600);",
    "aliases": [
      "setTimeout",
      "null"
    ],
    "introducedIn": "igra-na-pamyat"
  },
  {
    "id": "html-strong",
    "term": "<strong>",
    "group": "html",
    "introducedIn": "vazhnye-slova",
    "what": "Выделяет главное слово или мысль в тексте. Браузер делает его жирным, а программа для чтения экрана произносит с особым весом.",
    "example": "<p>Поливай кактус <strong>редко</strong>.</p>",
    "aliases": [
      "strong",
      "<strong>",
      "</strong>"
    ]
  },
  {
    "id": "html-em",
    "term": "<em>",
    "group": "html",
    "introducedIn": "vazhnye-slova",
    "what": "Ставит смысловое ударение на слово, как будто ты выделяешь его голосом. Браузер наклоняет такое слово курсивом.",
    "example": "<p>Кактус <em>очень</em> любит солнце.</p>",
    "aliases": [
      "em",
      "<em>",
      "</em>"
    ]
  },
  {
    "id": "css-line-height",
    "term": "line-height",
    "group": "css",
    "introducedIn": "vazhnye-slova",
    "what": "Задаёт высоту строки, то есть сколько воздуха между строками текста. Значение 1.6 или 1.8 делает абзац удобным для чтения.",
    "example": "p {\n  line-height: 1.8;\n}",
    "aliases": [
      "line-height",
      "высота строки",
      "межстрочный интервал"
    ]
  },
  {
    "id": "html-external-link",
    "term": "Ссылка на другой сайт",
    "group": "html",
    "introducedIn": "vneshnie-ssylki",
    "what": "Тег <a> с полным адресом чужого сайта, который начинается с https://. Внутри ссылки может лежать текст или картинка <img>.",
    "example": "<a href=\"https://ru.wikipedia.org/wiki/Луна\">Луна в Википедии</a>",
    "aliases": [
      "https://",
      "внешняя ссылка",
      "ссылка на другой сайт"
    ]
  },
  {
    "id": "html-pages",
    "term": "Несколько страниц",
    "group": "html",
    "introducedIn": "vtoraya-stranica",
    "what": "Каждая страница сайта хранится как отдельный HTML-файл: главная называется index.html, а остальные получают свои имена, например obo-mne.html. В студии страницы разделяют комментарием <!-- страница: имя.html -->.",
    "example": "<a href=\"obo-mne.html\">Обо мне</a>\n<!-- страница: obo-mne.html -->",
    "aliases": [
      "index.html",
      "страница:",
      "многостраничный сайт",
      "вторая страница"
    ]
  },
  {
    "id": "html-title",
    "term": "<title>",
    "group": "html",
    "introducedIn": "imya-vkladki",
    "what": "Задаёт название страницы, которое видно на вкладке браузера и в результатах поиска. Внутри самой страницы этот текст не показывается.",
    "example": "<title>Кухня Кью: любимые рецепты</title>",
    "aliases": [
      "title",
      "<title>",
      "</title>"
    ]
  },
  {
    "id": "html-comment-own",
    "term": "Заметка в коде",
    "group": "html",
    "introducedIn": "imya-vkladki",
    "what": "Комментарий <!-- … --> для людей, которые читают код. Браузер пропускает его и не показывает на странице, зато тебе удобнее находить нужные блоки.",
    "example": "<!-- меню сайта -->\n<nav>...</nav>",
    "aliases": [
      "<!--",
      "-->",
      "комментарий html",
      "заметка в коде"
    ]
  },
  {
    "id": "css-gradient",
    "term": "linear-gradient",
    "group": "css",
    "introducedIn": "fon",
    "what": "Функция CSS, которая плавно переливает один цвет фона в другой сверху вниз или под углом. Пишется в свойстве background-image.",
    "example": ".hero {\n  background-image: linear-gradient(#1b2440, #5b3fa0);\n}",
    "aliases": [
      "linear-gradient",
      "gradient",
      "градиент"
    ]
  },
  {
    "id": "css-background-image",
    "term": "background-image",
    "group": "css",
    "introducedIn": "fon",
    "what": "Ставит на фон блока картинку через url(\"...\") или цветной градиент. Размер фоновой картинки настраивают свойством background-size.",
    "example": ".stars {\n  background-image: url(\"kartinki/zvezda.svg\");\n  background-size: 60px;\n}",
    "aliases": [
      "background-image",
      "background-size",
      "фоновая картинка"
    ]
  },
  {
    "id": "html-audio",
    "term": "<audio>",
    "group": "html",
    "introducedIn": "zvuk-na-stranice",
    "what": "Добавляет на страницу звуковой плеер. Атрибут src указывает адрес звука, а слово controls включает кнопки запуска и громкости.",
    "example": "<audio controls src=\"zvuki/dozhd.wav\"></audio>",
    "aliases": [
      "audio",
      "<audio>",
      "controls",
      "zvuki/"
    ]
  },
  {
    "id": "css-nth-child",
    "term": ":nth-child(even)",
    "group": "css",
    "introducedIn": "chetnye-i-fokus",
    "what": "Псевдокласс CSS, который выбирает элементы по их номеру в списке: even — все чётные (2-й, 4-й, 6-й), odd — нечётные.",
    "example": "li:nth-child(even) {\n  background-color: #e7f5ec;\n}",
    "aliases": [
      "nth-child",
      ":nth-child",
      ":nth-child(even)",
      "even"
    ]
  },
  {
    "id": "css-focus",
    "term": ":focus",
    "group": "css",
    "introducedIn": "chetnye-i-fokus",
    "what": "Состояние элемента, на который сейчас нажали или перешли клавишей Tab. Подсветка через outline помогает сразу видеть активное поле ввода.",
    "example": "input:focus {\n  outline: 3px solid #7666ca;\n}",
    "aliases": [
      ":focus",
      "focus",
      "outline"
    ]
  },
  {
    "id": "html-select",
    "term": "<select> и <option>",
    "group": "html",
    "introducedIn": "anketa",
    "what": "Создают выпадающий список для анкеты. Тег <select> — сам список, а каждый вариант ответа внутри него пишут в отдельном теге <option>.",
    "example": "<select id=\"animal\">\n  <option>Кот</option>\n  <option>Лиса</option>\n</select>",
    "aliases": [
      "select",
      "<select>",
      "option",
      "<option>"
    ]
  },
  {
    "id": "html-radio-checkbox",
    "term": "radio и checkbox",
    "group": "html",
    "introducedIn": "anketa",
    "what": "Два вида кнопок выбора в анкете: radio даёт выбрать только один вариант в группе с одинаковым name, а checkbox позволяет отметить сколько угодно галочек.",
    "example": "<input type=\"radio\" name=\"season\" id=\"winter\">\n<input type=\"checkbox\" id=\"draw\">",
    "aliases": [
      "radio",
      "checkbox",
      "type=\"radio\"",
      "type=\"checkbox\""
    ]
  },
  {
    "id": "css-specificity",
    "term": "Какое правило сильнее",
    "group": "css",
    "introducedIn": "spor-pravil",
    "what": "Когда два правила CSS спорят за один элемент, побеждает более точный селектор: #id сильнее .class, а .class сильнее имени тега. При равной силе побеждает правило, которое написано ниже.",
    "example": ".note { color: black; }\n.hot { color: firebrick; }",
    "aliases": [
      "специфичность",
      "спор правил",
      "сильнее",
      "каскад"
    ]
  },
  {
    "id": "js-coords",
    "term": "Координаты x и y",
    "group": "js",
    "introducedIn": "koordinaty",
    "what": "Два числа, которые задают место героя на поле: x считает пиксели вправо от левого края, y — вниз от верхнего. Точка (0, 0) — левый верхний угол, а к числу приклеивают \"px\".",
    "example": "hero.style.left = x + \"px\";\nhero.style.top = y + \"px\";",
    "aliases": [
      "координаты",
      "style.left",
      "style.top",
      "left",
      "top"
    ]
  },
  {
    "id": "js-game-loop",
    "term": "Игровой цикл",
    "group": "js",
    "introducedIn": "letyashchij-sharik",
    "what": "Таймер, который много раз в секунду делает один шаг игры: сдвигает героя на speed пикселей, проверяет стены и рисует героя на новом месте. Команда speed = -speed разворачивает движение.",
    "example": "setInterval(function () {\n  x = x + speed;\n  hero.style.left = x + \"px\";\n}, 20);",
    "aliases": [
      "игровой цикл",
      "game loop",
      "speed",
      "скорость"
    ]
  },
  {
    "id": "js-pointermove",
    "term": "pointermove",
    "group": "js",
    "introducedIn": "mysh-i-palec",
    "what": "Событие движения указателя — срабатывает и для мыши, и для пальца на телефоне. Координаты event.clientX и event.clientY показывают место на экране; вычитая край поля, получаем место внутри него.",
    "example": "field.addEventListener(\"pointermove\", function (event) {\n  const box = field.getBoundingClientRect();\n  hero.style.left = event.clientX - box.left - 15 + \"px\";\n});",
    "aliases": [
      "pointermove",
      "clientX",
      "clientY",
      "указатель"
    ]
  },
  {
    "id": "js-collision",
    "term": "Столкновение",
    "group": "js",
    "introducedIn": "stolknoveniya",
    "what": "Проверка, коснулись ли два элемента на экране. Метод getBoundingClientRect() даёт их края (left, right, top, bottom): элементы пересекаются, если ни один не прошёл мимо другого.",
    "example": "const a = first.getBoundingClientRect();\nconst b = second.getBoundingClientRect();\nreturn a.right > b.left && a.left < b.right && a.bottom > b.top && a.top < b.bottom;",
    "aliases": [
      "столкновение",
      "getBoundingClientRect",
      "touching",
      "касание"
    ]
  },
  {
    "id": "js-audio",
    "term": "new Audio и play()",
    "group": "js",
    "introducedIn": "zvuk-v-igre",
    "what": "Команда new Audio(\"путь\") готовит звуковой эффект из библиотеки, а play() включает его. Перед запуском ставят currentTime = 0, чтобы звук сразу начинался с начала при быстром повторе.",
    "example": "const ding = new Audio(\"zvuki/moneta.wav\");\nding.currentTime = 0;\nding.play();",
    "aliases": [
      "new Audio",
      "Audio",
      "play()",
      "currentTime"
    ]
  },
  {
    "id": "html-canvas",
    "term": "<canvas>",
    "group": "html",
    "introducedIn": "holst",
    "what": "Тег-холст, на котором JavaScript рисует фигуры и сцены прямо в браузере. У холста задают ширину и высоту в пикселях, а «кисть» получают командой getContext(\"2d\").",
    "example": "<canvas id=\"picture\" width=\"300\" height=\"200\"></canvas>",
    "aliases": [
      "canvas",
      "<canvas>",
      "getContext",
      "холст"
    ]
  },
  {
    "id": "js-canvas",
    "term": "fillRect и arc",
    "group": "js",
    "introducedIn": "holst",
    "what": "Команды рисования на холсте: fillStyle задаёт цвет, fillRect(x, y, ширина, высота) рисует прямоугольник, а beginPath(), arc(x, y, радиус, 0, Math.PI * 2) и fill() рисуют круг.",
    "example": "pen.fillStyle = \"gold\";\npen.beginPath();\npen.arc(150, 50, 30, 0, Math.PI * 2);\npen.fill();",
    "aliases": [
      "fillRect",
      "arc",
      "fillStyle",
      "beginPath",
      "fill()"
    ]
  },

  // ---------- Python · Глава 2: Списки, циклы и словари ----------
  {
    id: "py-random",
    term: "random.randint",
    group: "py",
    what: "Команда из модуля random: возвращает случайное целое число между двумя границами, включая обе.",
    example: "import random\nsecret = random.randint(1, 10)",
    note: "Сначала вверху программы пишут import random.",
    aliases: ["import random", "random.randint", "randint"],
    introducedIn: "py-sluchaj",
  },
  {
    id: "py-list",
    term: "Список [ ]",
    group: "py",
    what: "Хранит несколько значений в одной переменной через запятую в квадратных скобках. Номера идут с нуля, а len() считает длину.",
    example: 'shopping = ["хлеб", "молоко", "яблоки"]\nprint(shopping[0], len(shopping))',
    aliases: ["список", "len("],
    introducedIn: "py-spisok",
  },
  {
    id: "py-append",
    term: "append и remove",
    group: "py",
    what: "append добавляет новый элемент в конец списка, а remove убирает элемент по его значению.",
    example: 'bag = []\nbag.append("вода")\nif "камень" in bag:\n    bag.remove("камень")',
    note: "Перед remove проверяют if ... in список, чтобы не было ошибки.",
    aliases: ["append", "remove", ".append(", ".remove("],
    introducedIn: "py-append",
  },
  {
    id: "py-for-list",
    term: "for … in список",
    group: "py",
    what: "Цикл, который сам проходит по всем элементам списка от первого до последнего.",
    example: 'for dish in ["суп", "блины"]:\n    print("-", dish)',
    aliases: ["for dish in menu", "перебор списка"],
    introducedIn: "py-perebor",
  },
  {
    id: "py-elif",
    term: "elif",
    group: "py",
    what: "«Иначе если» — дополнительная проверка в цепочке условий после if. Python выбирает первую верную ветку.",
    example: 'if t < 0:\n    print("шуба")\nelif t < 15:\n    print("куртка")\nelse:\n    print("футболка")',
    aliases: ["elif"],
    introducedIn: "py-elif",
  },
  {
    id: "py-nested-loop",
    term: "Цикл в цикле",
    group: "py",
    what: "Один цикл стоит с отступом внутри другого. На каждый шаг внешнего цикла внутренний проходит целиком.",
    example: 'for a in range(1, 4):\n    for b in range(1, 4):\n        print(a, "x", b, "=", a * b)',
    aliases: ["цикл в цикле", "вложенный цикл"],
    introducedIn: "py-cikl-v-cikle",
  },
  {
    id: "py-break",
    term: "break",
    group: "py",
    what: "Немедленно завершает цикл и переходит к строкам после него. Часто используется вместе с while True:.",
    example: 'while True:\n    word = input()\n    if word == "стоп":\n        break',
    aliases: ["break", "while True"],
    introducedIn: "py-break",
  },
  {
    id: "py-dict",
    term: "Словарь { }",
    group: "py",
    what: "Хранит пары «ключ: значение» в фигурных скобках. Значение находят по ключу, а in проверяет, есть ли такой ключ.",
    example: 'words = {"cat": "кот", "fox": "лиса"}\nif "fox" in words:\n    print(words["fox"])',
    aliases: ["словарь", "ключ", "значение"],
    introducedIn: "py-slovar",
  },

  // ---------- Сайты и игры · Глава 13: Умный интернет ----------
  {
    id: "safe-personal-data",
    term: "Личные данные",
    group: "html",
    what: "Сведения, по которым тебя можно найти или узнать: полное имя, телефон, домашний адрес, школа и класс. Их не выкладывают в интернет. Вместо имени пишут ник, вместо фото ставят рисунок.",
    example: "<h1>Капитан Пешка</h1>\n<p>Люблю шахматы и рисую роботов.</p>",
    note: "Всё, что попало в интернет, могут скопировать, даже если потом удалить страницу.",
    aliases: ["личные данные", "цифровой след", "ник"],
    introducedIn: "lichnye-dannye",
  },
  {
    id: "html-figure",
    term: "<figure> и <figcaption>",
    group: "html",
    what: "<figure> держит картинку вместе с её подписью. Подпись пишут в <figcaption> внутри figure, сразу под картинкой.",
    example: '<figure>\n  <img src="kartinki/kot.svg" alt="Рыжий кот">\n  <figcaption>Автор: художники CodeQuest</figcaption>\n</figure>',
    note: "<figcaption> ставят внутри <figure>, а не снаружи.",
    aliases: ["<figure>", "figure", "<figcaption>", "figcaption"],
    introducedIn: "chya-kartinka",
  },
  {
    id: "safe-copyright",
    term: "Авторство",
    group: "html",
    what: "У каждой картинки, текста и рисунка есть автор, который их создал. Скачанная из интернета картинка не становится твоей, поэтому автора указывают в подписи.",
    example: "<figcaption>Автор: художники CodeQuest, библиотека студии</figcaption>",
    note: "Для своей страницы можно взять свою картинку, спросить разрешения у автора или найти разрешённую.",
    aliases: ["авторство", "автор", "чужая картинка"],
    introducedIn: "chya-kartinka",
  },
  {
    id: "safe-sources",
    term: "Источник",
    group: "html",
    what: "Место, откуда взяты сведения: статья, книга или энциклопедия. Факт проверяют минимум в двух источниках, а хорошая страница показывает источник ссылкой.",
    example: '<p>Источник: <a href="https://ru.wikipedia.org/wiki/Осьминоги">статья об осьминогах</a></p>',
    aliases: ["источник", "проверка фактов"],
    introducedIn: "pravda-ili-net",
  },
  {
    id: "safe-ai",
    term: "ИИ и ошибки",
    group: "html",
    what: "ИИ — программа, которая отвечает на вопросы и пишет тексты и код. Она подбирает похожие слова и может ошибаться уверенным голосом, поэтому её ответ всегда проверяет человек.",
    example: "<h1>Моя неделя</h1>\n<p>В неделе 7 дней.</p>",
    note: "Личные данные ИИ не пишут.",
    aliases: ["ИИ", "ошибки ИИ"],
    introducedIn: "oshibki-ii",
  },

  // ---------- Python · Глава 4: Как работают нейросети ----------
  {
    id: "ii-llm",
    term: "LLM",
    group: "py",
    what: "Большая языковая модель: программа, которая продолжает текст кусочек за кусочком. Она училась на множестве текстов, но не проверяет, правда ли написанное.",
    example: "добрый → день",
    aliases: ["LLM", "языковая модель"],
    introducedIn: "ii-sleduyushchee-slovo",
  },
  {
    id: "ii-token",
    term: "Токен",
    group: "py",
    what: "Кусочек текста, с которым работает модель: слово или его часть. Незнакомое слово она делит на несколько токенов.",
    example: "косморобот → космо + робот",
    note: "Настоящие модели делят слова по-своему, пример показывает только идею.",
    aliases: ["токен", "токеном", "токены"],
    introducedIn: "ii-sleduyushchee-slovo",
  },
  {
    id: "ii-prompt",
    term: "Промпт",
    group: "py",
    what: "Запрос к ИИ. В понятном промпте есть роль, цель, ограничение и формат ответа.",
    example: "prompt = {\n    \"role\": \"Ты учитель\",\n    \"goal\": \"Объясни дроби\",\n    \"limit\": \"Три предложения\",\n    \"format\": \"Список\",\n}",
    note: "Личные данные в промпт не пишут.",
    aliases: ["промпт", "промптом", "промпте"],
    introducedIn: "ii-yasnyj-zapros",
  },
  {
    id: "ii-context",
    term: "Окно контекста",
    group: "py",
    what: "Часть разговора, которую модель видит сейчас. Если разговор очень длинный, старые сообщения могут в неё не поместиться.",
    example: "context = history[-3:]",
    aliases: ["окно контекста", "окном контекста"],
    introducedIn: "ii-pamyat-i-vydumki",
  },
  {
    id: "py-slice",
    term: "Срез [-n:]",
    group: "py",
    what: "Берёт несколько последних элементов списка. Минус — считать с конца, двоеточие — до конца списка.",
    example: "days = [\"пн\", \"вт\", \"ср\"]\nprint(days[-2:])  # ['вт', 'ср']",
    note: "При нуле получится весь список: days[-0:] — то же самое, что days[0:].",
    aliases: ["срез", "срезом", "history[-2:]", "history[-limit:]"],
    introducedIn: "ii-pamyat-i-vydumki",
  },
  {
    id: "ii-hallucination",
    term: "Галлюцинация ИИ",
    group: "py",
    what: "Уверенная выдумка модели: ответ звучит гладко, но в нём ошибка или то, чего нет.",
    example: "«У паука шесть ног» — на самом деле восемь",
    aliases: ["галлюцинация", "галлюцинации"],
    introducedIn: "ii-pamyat-i-vydumki",
  },
  {
    id: "py-and",
    term: "and",
    group: "py",
    what: "Соединяет два условия словом «и». Всё вместе верно, только когда верны обе части.",
    example: "if fact_ok and own_words:\n    print(\"Можно использовать\")",
    aliases: ["and"],
    introducedIn: "py-da-ili-net",
  },

  // ---------- Python: ошибки, функции, данные, проект ----------
  {
    id: "py-trace",
    term: "Трассировка",
    group: "py",
    what: "Выполнение кода в уме по шагам. В таблицу пишут значение переменной после каждого шага.",
    example: "x = 1\nfor n in [2, 4]:\n    x = x + n  # 3, потом 7",
    aliases: ["трассировка", "трассировкой"],
    introducedIn: "py-sled",
  },
  {
    id: "py-debug-print",
    term: "Отладочный print",
    group: "py",
    what: "Временный print внутри программы. Показывает переменные, пока ищешь ошибку, потом его убирают.",
    example: "for coin in coins:\n    total = total + coin\n    print(\"шаг\", coin, total)",
    aliases: ["отладочный print", "отладка"],
    introducedIn: "py-otladochnyj-print",
  },
  {
    id: "py-error-kinds",
    term: "Три вида ошибок",
    group: "py",
    what: "Синтаксическая — код не по правилам. При запуске — программа упала. Логическая — работает, но ответ неверный.",
    example: "print(age - 1)  # хотели прибавить год",
    note: "Логическую ошибку Python не покажет.",
    aliases: ["логическая ошибка", "синтаксическая"],
    introducedIn: "py-tri-oshibki",
  },
  {
    id: "py-test-case",
    term: "Тестовый пример",
    group: "py",
    what: "Что ввести и какой ответ должен получиться. Ответ записывают до запуска.",
    example: "ввод 7 → ждём 150",
    note: "Проверяй границу и числа рядом с ней.",
    aliases: ["тестовый пример", "тестовым примером"],
    introducedIn: "py-na-granice",
  },
  {
    id: "py-param",
    term: "Параметр",
    group: "py",
    what: "Имя в скобках функции. При вызове в него попадает значение.",
    example: "def hello(name):\n    print(\"Привет,\", name)\n\nhello(\"Лис\")",
    aliases: ["параметр", "параметра", "параметров"],
    introducedIn: "py-parametr",
  },
  {
    id: "py-bool",
    term: "True и False",
    group: "py",
    what: "Логические значения «да» и «нет». Их даёт любое сравнение. not переворачивает ответ, or требует хотя бы одну верную часть.",
    example: "print(5 > 3)  # True\nprint(not 5 > 3)  # False",
    aliases: ["True", "False", "or", "not"],
    introducedIn: "py-da-ili-net",
  },
  {
    id: "py-decompose",
    term: "Разделение задачи",
    group: "py",
    what: "Большую задачу делят на части и для каждой пишут свою функцию.",
    example: "amount = total_price(prices)\nprint(with_discount(amount))",
    aliases: ["разделение задачи"],
    introducedIn: "py-magazin-kyu",
  },
  {
    id: "py-division",
    term: "/, // и %",
    group: "py",
    what: "/ даёт дробь, // делит нацело, % даёт остаток.",
    example: "print(7 / 2)   # 3.5\nprint(7 // 2)  # 3\nprint(7 % 2)   # 1",
    note: "На ноль делить нельзя.",
    aliases: ["//", "остаток", "нацело"],
    introducedIn: "py-delim-porovnu",
  },
  {
    id: "py-max-min",
    term: "Самое большое и маленькое",
    group: "py",
    what: "Запоминают первый элемент и сравнивают с остальными. Готовые команды — max и min.",
    example: "print(max([3, 9, 4]))  # 9\nprint(min([3, 9, 4]))  # 3",
    aliases: ["max", "min"],
    introducedIn: "py-samyj-samyj",
  },
  {
    id: "py-linear-search",
    term: "Линейный поиск",
    group: "py",
    what: "Проверяет элементы по очереди, пока не найдёт нужный.",
    example: "for i in range(len(a)):\n    if a[i] == x:\n        return i\nreturn -1",
    aliases: ["линейный поиск"],
    introducedIn: "py-poisk",
  },
  {
    id: "py-sorted",
    term: "sorted",
    group: "py",
    what: "Возвращает новый список по порядку. С reverse=True большие числа идут первыми.",
    example: "print(sorted([4, 9, 1]))  # [1, 4, 9]",
    aliases: ["sorted", "reverse=True", "сортировка"],
    introducedIn: "py-tablica-rekordov",
  },
  {
    id: "py-average",
    term: "Среднее",
    group: "py",
    what: "Сумма чисел, делённая на их количество.",
    example: "print((2 + 4 + 6) / 3)  # 4.0",
    aliases: ["среднее"],
    introducedIn: "py-dnevnik-pogody",
  },
  {
    id: "ii-training-data",
    term: "Обучающие данные",
    group: "py",
    what: "Примеры с ответами, по которым модель учится отвечать.",
    example: "examples = {6: \"вишня\", 130: \"яблоко\"}",
    aliases: ["обучающие данные", "обучающие примеры"],
    introducedIn: "ii-uchim-na-primerah",
  },
  {
    id: "ii-bias",
    term: "Однобокие данные",
    group: "py",
    what: "Данные, в которых чего-то или кого-то не хватает. Из-за этого модель чаще ошибается.",
    example: "В примерах нет арбузов → арбуз назван яблоком",
    aliases: ["однобокие данные", "однобокими"],
    introducedIn: "ii-odnobokie-dannye",
  },
  {
    id: "py-pseudocode",
    term: "Псевдокод и блок-схема",
    group: "py",
    what: "План программы словами или рисунком. В блок-схеме прямоугольник — действие, ромб — вопрос.",
    example: "повторяй:\n  спроси дело\n  если «всё» — остановись",
    aliases: ["псевдокод", "псевдокодом", "блок-схему", "блок-схема"],
    introducedIn: "py-plan-do-koda",
  },
  {
    id: "py-credit",
    term: "Кто автор",
    group: "py",
    what: "Если взял чужой код или текст, укажи автора и проверь, что его разрешено брать.",
    example: "# Автор вопросов: Кью\nprint(\"Автор вопросов: Кью. Версия 2\")",
    aliases: ["кто автор", "укажи автора", "автор вопросов"],
    introducedIn: "py-otzyv",
  },
  {
    id: "py-strip",
    term: ".strip()",
    group: "py",
    what: "Убирает пробелы в начале и в конце текста. Буквы внутри не трогает.",
    example: "word = \"  кот  \"\nprint(word.strip())  # кот",
    aliases: ["strip", ".strip()"],
    introducedIn: "py-chat-bot",
  },
];

const aliasMap = new Map<string, string[]>();
for (const t of glossary) {
  for (const a of t.aliases) {
    const key = a.toLowerCase();
    aliasMap.set(key, [...(aliasMap.get(key) ?? []), t.id]);
  }
}
const groupOf = new Map(glossary.map((t) => [t.id, t.group]));

/**
 * Ищет понятие по фрагменту кода или слову из текста урока.
 * Если слово есть в нескольких языках (if, else), берём понятие нужного языка:
 * prefer = "py" в уроках Python, иначе — веб-понятия.
 */
export function findTermId(token: string, prefer: "py" | "web" = "web"): string | null {
  const raw = token.trim().toLowerCase();
  const candidates = [
    raw,
    raw.replace(/[:;]+$/, ""),
    raw.replace(/\(.*$/, ""),
    raw.replace(/:.*$/, ""),
    raw.split(".").pop() ?? raw,
    raw.split(/[\s(]/)[0] ?? raw, // «@media (max-width: 600px) {…}» → «@media»
  ];
  for (const c of candidates) {
    const ids = aliasMap.get(c);
    if (!ids) continue;
    const preferred = ids.find((id) => (groupOf.get(id) === "py") === (prefer === "py"));
    return preferred ?? ids[0]!;
  }
  return null;
}

export function getTerm(id: string): GlossaryTerm | undefined {
  return glossary.find((t) => t.id === id);
}
