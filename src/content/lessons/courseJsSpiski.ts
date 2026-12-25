import type { Lesson, ProjectFiles } from "./types";
import referencesJson from "./references.json";

/**
 * Курс 5 «JavaScript: списки и циклы» (js-spiski, 12 уроков).
 * Открывается после курса «Интерактив и мини-игры» (igry).
 */
const references = referencesJson as Record<string, ProjectFiles>;
const ref = (slug: string): ProjectFiles => {
  const r = references[slug];
  if (!r) throw new Error(`Нет эталонного решения для урока ${slug}`);
  return r;
};

export const courseJsSpiski: Lesson[] = [
{
  "track": "practice",
  "course": "js-spiski",
  "slug": "cikl-for",
  "number": 1,
  "title": "Цикл for: повтори 10 раз",
  "goal": "Одно нажатие зажжёт на небе сразу 10 звёзд.",
  "newTerms": [
    "js-for"
  ],
  "steps": [
    "Внутри обработчика создай пустую строку: let text = \"\";",
    "Напиши цикл: for (let i = 0; i < 10; i = i + 1) { … }",
    "В цикле приклей звезду: text = text + \"⭐\"; После цикла покажи строку: sky.textContent = text;"
  ],
  "focusFile": "js",
  "checks": [
    {
      "kind": "source",
      "file": "js",
      "pattern": "\\bfor\\s*\\(",
      "message": "В коде есть цикл for",
      "fix": "Напиши for (let i = 0; i < 10; i = i + 1) { … }"
    },
    {
      "kind": "scenario",
      "steps": [
        {
          "click": "#star"
        },
        {
          "expect": {
            "selector": "#sky",
            "matches": "^⭐{10}$"
          }
        }
      ],
      "message": "После нажатия ровно 10 звёзд",
      "fix": "Проверь условие i < 10 и строку text = text + \"⭐\"; внутри цикла."
    },
    {
      "kind": "scenario",
      "steps": [
        {
          "click": "#star",
          "times": 2
        },
        {
          "expect": {
            "selector": "#sky",
            "matches": "^⭐{10}$"
          }
        }
      ],
      "message": "После новых нажатий снова 10, а не 20",
      "fix": "Строку let text = \"\"; пиши внутри обработчика, перед циклом."
    },
    {
      "kind": "noErrors",
      "message": "В консоли нет ошибок",
      "fix": "Открой консоль: там номер строки. Проверь кавычки, скобки и имена."
    }
  ],
  "learned": [
    "Цикл for повторяет команды нужное число раз.",
    "i — счётчик: начинается с 0 и растёт на 1.",
    "text + \"⭐\" приклеивает звезду к строке."
  ],
  "starter": {
    "html": "<h1>Звёздное небо</h1>\n<button id=\"star\">Зажечь звёзды</button>\n<p id=\"sky\"></p>\n",
    "css": "body {\n  font-family: Verdana, sans-serif;\n  padding: 24px;\n  line-height: 1.5;\n}\n\nbutton {\n  font-size: 18px;\n  padding: 10px 18px;\n  border: none;\n  border-radius: 12px;\n  background-color: #ffb84d;\n}\n\ninput {\n  font-size: 18px;\n  padding: 8px;\n}\n",
    "js": "const star = document.querySelector(\"#star\");\nconst sky = document.querySelector(\"#sky\");\n\nstar.addEventListener(\"click\", function () {\n  // Собери строку из 10 звёзд циклом for и покажи её в sky\n});\n"
  },
  "explanation": [
    "Представь, что тебе нужно зажечь на странице 10 звёзд или 100 сердечек. Писать одну и ту же команду десять раз долго и неудобно. Для таких повторов в JavaScript есть цикл for: он сам выполняет команды нужное число раз.",
    "Выглядит цикл так: for (let i = 0; i < 10; i = i + 1) { text = text + \"⭐\"; }. В круглых скобках три части через точку с запятой: сначала создаём счётчик let i = 0, затем задаём условие повторения i < 10, а в конце увеличиваем счётчик i = i + 1. Команды между фигурными скобками сработают ровно 10 раз — пока i идёт от 0 до 9.",
    "Частая ошибка — создать переменную let text = \"\" снаружи обработчика нажатия. Тогда при втором нажатии на кнопку к старым 10 звёздам приклеятся новые, и их станет 20. Клади let text = \"\" внутрь обработчика перед циклом, чтобы каждый раз начинать с пустой строки."
  ],
  "hints": [
    "Начни внутри обработчика с пустой строки let text = \"\";, а потом напиши цикл for от 0 до 10.",
    "Внутри фигурных скобок цикла приклеивай звезду к строке: text = text + \"⭐\";.",
    "После закрывающей фигурной скобки цикла покажи собранную строку: sky.textContent = text;."
  ],
  "practice": [
    {
      "kind": "choice",
      "question": "Сколько раз сработают команды между фигурными скобками в этом цикле?",
      "code": "for (let i = 0; i < 5; i = i + 1) {\n  text = text + \"⭐\";\n}",
      "options": [
        "4 раза",
        "5 раз",
        "6 раз"
      ],
      "correct": 1,
      "explain": "Счётчик i примет значения 0, 1, 2, 3 и 4 — всего ровно 5 повторений."
    },
    {
      "kind": "fill",
      "prompt": "Допиши условие, чтобы цикл повторился ровно 10 раз.",
      "before": "for (let i = 0; ",
      "after": "; i = i + 1) { }",
      "answers": [
        "i < 10",
        "i<10"
      ],
      "explain": "При старте с 0 условие i < 10 даёт числа от 0 до 9, то есть 10 шагов."
    },
    {
      "kind": "order",
      "prompt": "Собери обработчик, который собирает 10 звёзд и показывает их в sky.",
      "lines": [
        "let text = \"\";",
        "for (let i = 0; i < 10; i = i + 1) {",
        "  text = text + \"⭐\";",
        "}",
        "sky.textContent = text;"
      ],
      "explain": "Сначала очищаем строку text, потом в цикле приклеиваем звёзды, и только после цикла выводим результат в sky."
    }
  ],
  "quiz": [
    {
      "question": "Что делает переменная i в цикле for (let i = 0; i < 10; i = i + 1)?",
      "options": [
        "Хранит текст со звёздами",
        "Считает номер текущего шага цикла",
        "Меняет цвет кнопки"
      ],
      "correct": 1,
      "explain": "Переменная i — это счётчик: она начинается с 0 и увеличивается на 1 после каждого шага."
    },
    {
      "question": "Зачем писать let text = \"\"; внутри обработчика перед циклом?",
      "options": [
        "Чтобы при новом нажатии звёзды не накапливались поверх старых",
        "Без этого цикл не запустится",
        "Чтобы звёзды стали больше"
      ],
      "correct": 0,
      "explain": "Если строка каждый раз начинается пустой, то после любого нажатия на небе будет ровно 10 звёзд."
    }
  ],
  "reference": ref("cikl-for")
},
{
  "track": "practice",
  "course": "js-spiski",
  "slug": "perebor-spiska",
  "number": 2,
  "title": "Перебираем список",
  "goal": "Все игры из списка появятся на странице одной кнопкой.",
  "newTerms": [
    "js-loop-array"
  ],
  "steps": [
    "Напиши цикл от 0 до games.length.",
    "В цикле приклеивай к text очередную игру: text = text + games[i] + \"; \";",
    "После цикла покажи text в абзаце out."
  ],
  "focusFile": "js",
  "checks": [
    {
      "kind": "source",
      "file": "js",
      "pattern": "for\\s*\\([^)]*\\.length",
      "message": "Цикл идёт до длины списка",
      "fix": "В условии цикла напиши i < games.length"
    },
    {
      "kind": "source",
      "file": "js",
      "pattern": "\\w+\\[\\s*i\\s*\\]",
      "message": "Элемент берётся по номеру i",
      "fix": "Внутри цикла возьми games[i]"
    },
    {
      "kind": "scenario",
      "steps": [
        {
          "click": "#show"
        },
        {
          "expect": {
            "selector": "#out",
            "matches": "[^;]+;[^;]+;[^;]+;"
          }
        }
      ],
      "message": "На странице не меньше трёх названий",
      "fix": "Приклеивай название и точку с запятой: text = text + games[i] + \"; \";"
    },
    {
      "kind": "noErrors",
      "message": "В консоли нет ошибок",
      "fix": "Открой консоль: там номер строки. Проверь кавычки, скобки и имена."
    }
  ],
  "learned": [
    "games[i] — элемент списка с номером i.",
    "Номера начинаются с 0, поэтому условие i < games.length.",
    "Добавишь игру в список — цикл сам её покажет."
  ],
  "starter": {
    "html": "<h1>Мои игры</h1>\n<button id=\"show\">Показать все</button>\n<p id=\"out\"></p>\n",
    "css": "body {\n  font-family: Verdana, sans-serif;\n  padding: 24px;\n  line-height: 1.5;\n}\n\nbutton {\n  font-size: 18px;\n  padding: 10px 18px;\n  border: none;\n  border-radius: 12px;\n  background-color: #ffb84d;\n}\n\ninput {\n  font-size: 18px;\n  padding: 8px;\n}\n",
    "js": "const games = [\"Шахматы\", \"Прятки\", \"Футбол\", \"Лото\"];\nconst show = document.querySelector(\"#show\");\nconst out = document.querySelector(\"#out\");\n\nshow.addEventListener(\"click\", function () {\n  let text = \"\";\n  // Перебери список games циклом и собери все названия в text\n\n  out.textContent = text;\n});\n"
  },
  "explanation": [
    "Когда у тебя есть список (массив) игр, например const games = [\"Шахматы\", \"Прятки\", \"Футбол\"];, писать отдельную строку кода для каждой игры неудобно. Если завтра ты добавишь ещё одну игру, придётся переписывать код. Вместо этого список перебирают циклом for.",
    "Элементы списка пронумерованы с нуля: games[0] — это первая игра, games[1] — вторая. А свойство games.length хранит, сколько всего элементов в списке. В цикле for (let i = 0; i < games.length; i = i + 1) на каждом шаге мы берём games[i] и приклеиваем его к строке text.",
    "Частая ошибка — написать условие i <= games.length вместо строгого знака <. Последний элемент имеет номер games.length - 1, поэтому при <= цикл шагнёт за конец списка и добавит слово undefined."
  ],
  "hints": [
    "Условие цикла должно идти до длины списка: i < games.length.",
    "Между фигурными скобками цикла приклеивай название игры и разделитель: text = text + games[i] + \"; \";.",
    "Строка out.textContent = text; уже стоит после цикла — убедись, что твой цикл написан выше неё."
  ],
  "practice": [
    {
      "kind": "choice",
      "question": "Какой элемент вернёт games[1] для этого списка?",
      "code": "const games = [\"Шахматы\", \"Прятки\", \"Футбол\"];",
      "options": [
        "\"Шахматы\"",
        "\"Прятки\"",
        "\"Футбол\""
      ],
      "correct": 1,
      "explain": "Нумерация в списках JavaScript начинается с нуля: 0 — «Шахматы», 1 — «Прятки»."
    },
    {
      "kind": "fill",
      "prompt": "Вставь свойство, которое показывает количество элементов в списке games.",
      "before": "for (let i = 0; i < games.",
      "after": "; i = i + 1) { }",
      "answers": [
        "length"
      ],
      "explain": "Свойство length хранит длину списка, поэтому цикл сам подстроится под любое число игр."
    }
  ],
  "quiz": [
    {
      "question": "Почему в цикле по списку пишут i < games.length, а не i < 4?",
      "options": [
        "Цифры в условии запрещены",
        "Тогда при добавлении новой игры в список цикл сам её покажет",
        "Так страница загружается быстрее"
      ],
      "correct": 1,
      "explain": "games.length автоматически считает длину списка, поэтому код не сломается, если игр станет больше или меньше."
    },
    {
      "question": "С какого номера начинается счёт элементов в списке JavaScript?",
      "options": [
        "С 1",
        "С 0",
        "С -1"
      ],
      "correct": 1,
      "explain": "Первый элемент списка всегда лежит под номером 0: games[0]."
    }
  ],
  "reference": ref("perebor-spiska")
},
{
  "track": "practice",
  "course": "js-spiski",
  "slug": "spisok-rastet",
  "number": 3,
  "title": "Список растёт: push",
  "goal": "Ты сделаешь список покупок, в который можно добавлять.",
  "newTerms": [
    "js-push"
  ],
  "steps": [
    "В обработчике добавь введённое в список: items.push(item.value);",
    "Покажи список: list.textContent = items.join(\", \");",
    "Покажи количество: total.textContent = items.length;"
  ],
  "focusFile": "js",
  "checks": [
    {
      "kind": "source",
      "file": "js",
      "pattern": "\\.push\\(",
      "message": "Новая покупка добавляется через push",
      "fix": "Напиши items.push(item.value);"
    },
    {
      "kind": "scenario",
      "steps": [
        {
          "type": {
            "selector": "#item",
            "value": "хлеб"
          }
        },
        {
          "click": "#add"
        },
        {
          "type": {
            "selector": "#item",
            "value": "сыр"
          }
        },
        {
          "click": "#add"
        },
        {
          "expect": {
            "selector": "#list",
            "matches": "хлеб.*сыр"
          }
        }
      ],
      "message": "Обе покупки видны по порядку",
      "fix": "После push обнови текст: list.textContent = items.join(\", \");"
    },
    {
      "kind": "scenario",
      "steps": [
        {
          "expect": {
            "selector": "#total",
            "equals": "2"
          }
        }
      ],
      "message": "Количество верное",
      "fix": "Покажи длину списка: total.textContent = items.length;"
    },
    {
      "kind": "noErrors",
      "message": "В консоли нет ошибок",
      "fix": "Открой консоль: там номер строки. Проверь кавычки, скобки и имена."
    }
  ],
  "learned": [
    "push кладёт новое значение в конец списка.",
    "join(\", \") склеивает список в одну строку.",
    "length показывает, сколько всего элементов."
  ],
  "starter": {
    "html": "<h1>Список покупок</h1>\n<input id=\"item\" placeholder=\"Что купить?\">\n<button id=\"add\">Добавить</button>\n<p>Всего: <span id=\"total\">0</span></p>\n<p id=\"list\"></p>\n",
    "css": "body {\n  font-family: Verdana, sans-serif;\n  padding: 24px;\n  line-height: 1.5;\n}\n\nbutton {\n  font-size: 18px;\n  padding: 10px 18px;\n  border: none;\n  border-radius: 12px;\n  background-color: #ffb84d;\n}\n\ninput {\n  font-size: 18px;\n  padding: 8px;\n}\n",
    "js": "const items = [];\nconst item = document.querySelector(\"#item\");\nconst add = document.querySelector(\"#add\");\nconst total = document.querySelector(\"#total\");\nconst list = document.querySelector(\"#list\");\n\nadd.addEventListener(\"click\", function () {\n  // Добавь item.value в items, потом покажи список и количество\n});\n"
  },
  "explanation": [
    "Раньше список в коде был задан заранее и не менялся. Но в списке покупок или коллекции предметов пользователь сам добавляет новые пункты. Для этого у массивов есть метод push: он кладёт новое значение в конец списка.",
    "Посмотри на три главные строки внутри обработчика кнопки: items.push(item.value); добавляет текст из поля ввода в массив items. Затем list.textContent = items.join(\", \"); склеивает все элементы массива в одну строку через запятую с пробелом. А total.textContent = items.length; выводит актуальное количество покупок.",
    "Частая ошибка — забыть обновить текст на странице после push. Сам массив уже вырос в памяти, но человек на экране этого не увидит, пока ты не запишешь новое значение в list.textContent и total.textContent."
  ],
  "hints": [
    "Внутри обработчика кнопки сначала положи текст из поля в массив: items.push(item.value);.",
    "После push покажи весь список через запятую: list.textContent = items.join(\", \");.",
    "Не забудь обновить счётчик total.textContent = items.length; и при желании очистить поле: item.value = \"\";."
  ],
  "practice": [
    {
      "kind": "choice",
      "question": "Что окажется в массиве items после этих строк?",
      "code": "const items = [\"Хлеб\"];\nitems.push(\"Молоко\");",
      "options": [
        "[\"Молоко\", \"Хлеб\"]",
        "[\"Хлеб\", \"Молоко\"]",
        "[\"Молоко\"]"
      ],
      "correct": 1,
      "explain": "Метод push всегда добавляет новый элемент в самый конец списка."
    },
    {
      "kind": "fill",
      "prompt": "Какой метод склеивает элементы списка в одну строку через запятую?",
      "before": "list.textContent = items.",
      "after": "(\", \");",
      "answers": [
        "join"
      ],
      "explain": "Метод join(\", \") соединяет все элементы массива в одну строку и ставит между ними запятую с пробелом."
    },
    {
      "kind": "order",
      "prompt": "Собери действия при нажатии на кнопку «Добавить».",
      "lines": [
        "items.push(item.value);",
        "list.textContent = items.join(\", \");",
        "total.textContent = items.length;"
      ],
      "explain": "Сначала добавляем новую покупку в список, потом показываем обновлённый список и его длину."
    }
  ],
  "quiz": [
    {
      "question": "Что вернёт [\"Яблоки\", \"Сыр\"].join(\", \")?",
      "options": [
        "\"Яблоки, Сыр\"",
        "\"ЯблокиСыр\"",
        "2"
      ],
      "correct": 0,
      "explain": "join(\", \") склеивает элементы списка в одну строку и вставляет между ними указанный разделитель."
    },
    {
      "question": "Как узнать, сколько покупок сейчас лежит в списке items?",
      "options": [
        "items.push()",
        "items.length",
        "items.join()"
      ],
      "correct": 1,
      "explain": "Свойство length всегда хранит точное количество элементов в массиве."
    }
  ],
  "reference": ref("spisok-rastet")
},
{
  "track": "practice",
  "course": "js-spiski",
  "slug": "novye-elementy",
  "number": 4,
  "title": "Новые элементы из кода",
  "goal": "Карточки героев появятся сами: их создаст твой код.",
  "newTerms": [
    "js-create-element"
  ],
  "steps": [
    "Напиши цикл по списку heroes.",
    "В цикле создай карточку: const card = document.createElement(\"div\"); дай ей card.className = \"card\"; и текст heroes[i].",
    "Положи карточку в контейнер: cards.append(card);"
  ],
  "focusFile": "js",
  "checks": [
    {
      "kind": "source",
      "file": "js",
      "pattern": "createElement\\(",
      "message": "Элементы создаёт код",
      "fix": "Напиши document.createElement(\"div\")"
    },
    {
      "kind": "count",
      "selector": "#cards .card",
      "min": 3,
      "message": "На странице не меньше трёх карточек",
      "fix": "Проверь цикл, класс card и строку cards.append(card);"
    },
    {
      "kind": "text",
      "selector": "#cards .card:nth-child(3)",
      "minLength": 2,
      "message": "В карточках есть имена",
      "fix": "Добавь card.textContent = heroes[i];"
    },
    {
      "kind": "noErrors",
      "message": "В консоли нет ошибок",
      "fix": "Открой консоль: там номер строки. Проверь кавычки, скобки и имена."
    }
  ],
  "learned": [
    "document.createElement(\"div\") создаёт элемент.",
    "className задаёт класс, textContent — текст.",
    "append кладёт элемент на страницу."
  ],
  "starter": {
    "html": "<h1>Мои герои</h1>\n<div id=\"cards\"></div>\n",
    "css": "body {\n  font-family: Verdana, sans-serif;\n  padding: 24px;\n  line-height: 1.5;\n}\n\nbutton {\n  font-size: 18px;\n  padding: 10px 18px;\n  border: none;\n  border-radius: 12px;\n  background-color: #ffb84d;\n}\n\ninput {\n  font-size: 18px;\n  padding: 8px;\n}\n\n.card {\n  padding: 16px;\n  margin-bottom: 12px;\n  border-radius: 12px;\n  background-color: #e7f5ec;\n}\n",
    "js": "const heroes = [\"Лис\", \"Робот Кью\", \"Дракон\"];\nconst cards = document.querySelector(\"#cards\");\n\n// Для каждого героя создай карточку div с классом card\n"
  },
  "explanation": [
    "Пока мы склеивали список в один абзац текста. Но на настоящих сайтах у каждого героя, товара или сообщения своя красивая карточка. Код JavaScript умеет сам создавать новые HTML-элементы прямо во время работы страницы.",
    "Делается это за три шага внутри цикла: сначала const card = document.createElement(\"div\"); создаёт новый блок в памяти. Затем card.className = \"card\"; даёт ему класс для оформления из CSS, а card.textContent = heroes[i]; кладёт внутрь имя героя. В конце cards.append(card); вставляет готовую карточку внутрь контейнера #cards на странице.",
    "Частая ошибка — создать элемент через createElement, задать ему текст, но забыть вызвать cards.append(card). Без append карточка останется невидимой в памяти и не появится на экране."
  ],
  "hints": [
    "Напиши цикл for (let i = 0; i < heroes.length; i = i + 1) { … } — внутри фигурных скобок создавай карточку для каждого героя.",
    "Для каждой карточки нужны три настройки: document.createElement(\"div\"), card.className = \"card\" и card.textContent = heroes[i].",
    "Последней строкой внутри цикла положи карточку в контейнер: cards.append(card);."
  ],
  "practice": [
    {
      "kind": "fill",
      "prompt": "Допиши команду, которая создаёт новый элемент div.",
      "before": "const card = document.",
      "after": "(\"div\");",
      "answers": [
        "createElement"
      ],
      "explain": "Команда document.createElement(\"div\") создаёт новый тег <div>, который потом можно настроить и добавить на страницу."
    },
    {
      "kind": "order",
      "prompt": "Собери создание и добавление карточки героя в правильном порядке.",
      "lines": [
        "const card = document.createElement(\"div\");",
        "card.className = \"card\";",
        "card.textContent = heroes[i];",
        "cards.append(card);"
      ],
      "explain": "Сначала создаём элемент, потом задаём ему класс и текст, и в самом конце добавляем на страницу через append."
    }
  ],
  "quiz": [
    {
      "question": "Что произойдёт, если создать элемент через createElement, но не вызвать append?",
      "options": [
        "Элемент появится в самом верху страницы",
        "Элемент не появится на странице",
        "Браузер удалит всю страницу"
      ],
      "correct": 1,
      "explain": "createElement только создаёт элемент в памяти; на страницу его добавляет команда append."
    },
    {
      "question": "Зачем писать card.className = \"card\";?",
      "options": [
        "Чтобы карточка получила оформление из правила .card в CSS",
        "Чтобы удалить карточку",
        "Чтобы вывести имя героя"
      ],
      "correct": 0,
      "explain": "className присваивает элементу CSS-класс, и браузер сразу применяет к нему нужные стили."
    }
  ],
  "reference": ref("novye-elementy")
},
{
  "track": "practice",
  "course": "js-spiski",
  "slug": "spisok-del",
  "number": 5,
  "title": "Проект: список дел",
  "goal": "Ты соберёшь настоящий список дел: пишешь, нажимаешь — дело появляется.",
  "newTerms": [],
  "steps": [
    "Возьми введённое: const text = task.value.trim();",
    "Если text пустой, остановись: if (text === \"\") { return; }",
    "Создай li, положи в него text, добавь в todo и очисти поле: task.value = \"\";"
  ],
  "focusFile": "js",
  "checks": [
    {
      "kind": "scenario",
      "steps": [
        {
          "type": {
            "selector": "#task",
            "value": "Полить цветы"
          }
        },
        {
          "click": "#add"
        },
        {
          "type": {
            "selector": "#task",
            "value": "Погулять"
          }
        },
        {
          "click": "#add"
        },
        {
          "expect": {
            "selector": "#todo li:nth-child(1)",
            "equals": "Полить цветы"
          }
        },
        {
          "expect": {
            "selector": "#todo li:nth-child(2)",
            "equals": "Погулять"
          }
        }
      ],
      "message": "Два дела стоят в списке по порядку",
      "fix": "Создай li, дай ему текст и сделай todo.append(li);"
    },
    {
      "kind": "scenario",
      "steps": [
        {
          "type": {
            "selector": "#task",
            "value": "   "
          }
        },
        {
          "click": "#add"
        },
        {
          "expect": {
            "selector": "#todo li:nth-child(2):last-child",
            "equals": "Погулять"
          }
        }
      ],
      "message": "Пустое дело не добавляется",
      "fix": "Проверь пустой текст: if (text === \"\") { return; }"
    },
    {
      "kind": "noErrors",
      "message": "В консоли нет ошибок",
      "fix": "Открой консоль: там номер строки. Проверь кавычки, скобки и имена."
    }
  ],
  "learned": [
    "Ввод + кнопка + createElement = список дел.",
    "trim() убирает пробелы по краям.",
    "return внутри функции прекращает её работу."
  ],
  "starter": {
    "html": "<h1>Мои дела</h1>\n<input id=\"task\" placeholder=\"Новое дело\">\n<button id=\"add\">Добавить</button>\n<ul id=\"todo\"></ul>\n",
    "css": "body {\n  font-family: Verdana, sans-serif;\n  padding: 24px;\n  line-height: 1.5;\n}\n\nbutton {\n  font-size: 18px;\n  padding: 10px 18px;\n  border: none;\n  border-radius: 12px;\n  background-color: #ffb84d;\n}\n\ninput {\n  font-size: 18px;\n  padding: 8px;\n}\n",
    "js": "const task = document.querySelector(\"#task\");\nconst add = document.querySelector(\"#add\");\nconst todo = document.querySelector(\"#todo\");\n\nadd.addEventListener(\"click\", function () {\n  // 1. Возьми текст  2. Пустой — остановись  3. Создай li и добавь в todo\n});\n"
  },
  "explanation": [
    "Теперь соединим поле ввода, кнопку и createElement в настоящее приложение — список дел. Пользователь печатает дело, нажимает кнопку, и в списке <ul> появляется новый пункт <li>.",
    "Чтобы в список не попадали пустые строки из одних пробелов, сначала очищаем края текста: const text = task.value.trim();. Затем проверяем: if (text === \"\") { return; }. Команда return внутри функции сразу останавливает её работу — строки ниже не выполнятся. Если текст есть, создаём li, кладём в него text, добавляем в todo через todo.append(li); и очищаем поле: task.value = \"\";.",
    "Частая ошибка — проверять task.value === \"\" без trim(). Тогда человек сможет нажать пару раз пробел и добавить пустую строчку в список дел."
  ],
  "hints": [
    "Начни с очистки и проверки: const text = task.value.trim(); if (text === \"\") { return; }.",
    "После проверки создай li через document.createElement(\"li\"), задай li.textContent = text;, добавь todo.append(li); и очисти поле task.value = \"\";."
  ],
  "practice": [
    {
      "kind": "choice",
      "question": "Что сделает команда return внутри обработчика кнопки?",
      "code": "if (text === \"\") {\n  return;\n}\nconst li = document.createElement(\"li\");",
      "options": [
        "Добавит пустой пункт в список",
        "Сразу остановит обработчик, и строки ниже не выполнятся",
        "Удалит все дела из списка"
      ],
      "correct": 1,
      "explain": "return прекращает выполнение функции прямо в этой строке, поэтому пустой <li> не создаётся."
    },
    {
      "kind": "fill",
      "prompt": "Какой метод убирает лишние пробелы в начале и конце строки?",
      "before": "const text = task.value.",
      "after": "();",
      "answers": [
        "trim"
      ],
      "explain": "Метод trim() срезает пробелы по краям строки, не трогая пробелы между словами."
    }
  ],
  "quiz": [
    {
      "question": "Что вернёт \"   Полить цветы   \".trim()?",
      "options": [
        "\"Политьцветы\"",
        "\"Полить цветы\"",
        "\"\""
      ],
      "correct": 1,
      "explain": "trim() убирает пробелы только по краям строки, а пробел между словами оставляет на месте."
    },
    {
      "question": "Зачем в конце обработчика писать task.value = \"\";?",
      "options": [
        "Чтобы очистить поле ввода для следующего дела",
        "Чтобы удалить только что добавленный пункт",
        "Чтобы отключить кнопку"
      ],
      "correct": 0,
      "explain": "Очистив task.value, ты помогаешь пользователю сразу печатать новое дело, не стирая старое вручную."
    }
  ],
  "reference": ref("spisok-del")
},
{
  "track": "practice",
  "course": "js-spiski",
  "slug": "temnaya-tema",
  "number": 6,
  "title": "Меняем класс: тёмная тема",
  "goal": "Кнопка будет переключать светлую и тёмную тему.",
  "newTerms": [
    "js-classlist"
  ],
  "steps": [
    "В CSS посмотри на правило .dark: оно уже готово.",
    "Найди кнопку #theme и слушай нажатие.",
    "В обработчике напиши document.body.classList.toggle(\"dark\");"
  ],
  "focusFile": "js",
  "checks": [
    {
      "kind": "source",
      "file": "js",
      "pattern": "classList\\.",
      "message": "Класс меняется через classList",
      "fix": "Напиши document.body.classList.toggle(\"dark\");"
    },
    {
      "kind": "scenario",
      "steps": [
        {
          "click": "#theme"
        },
        {
          "expect": {
            "selector": "body.dark p",
            "contains": ""
          }
        }
      ],
      "message": "После нажатия тема тёмная",
      "fix": "Проверь имя класса dark и обработчик click."
    },
    {
      "kind": "scenario",
      "steps": [
        {
          "click": "#theme"
        },
        {
          "expect": {
            "selector": "body:not(.dark) p",
            "contains": ""
          }
        }
      ],
      "message": "Второе нажатие возвращает светлую",
      "fix": "Бери toggle, а не add: он и включает, и выключает."
    },
    {
      "kind": "contrast",
      "selector": "p",
      "min": 4.5,
      "message": "Текст хорошо читается",
      "fix": "Выбери цвет текста, который сильно отличается от фона."
    },
    {
      "kind": "noErrors",
      "message": "В консоли нет ошибок",
      "fix": "Открой консоль: там номер строки. Проверь кавычки, скобки и имена."
    }
  ],
  "learned": [
    "classList.toggle включает класс, а если он есть — выключает.",
    "Вид описывает CSS, код только меняет класс.",
    "document.body — вся страница."
  ],
  "starter": {
    "html": "<h1>Мой дневник</h1>\n<p>Сегодня я научился переключать темы.</p>\n<button id=\"theme\">Сменить тему</button>\n",
    "css": "body {\n  font-family: Verdana, sans-serif;\n  padding: 24px;\n  line-height: 1.5;\n}\n\nbutton {\n  font-size: 18px;\n  padding: 10px 18px;\n  border: none;\n  border-radius: 12px;\n  background-color: #ffb84d;\n}\n\ninput {\n  font-size: 18px;\n  padding: 8px;\n}\n\n.dark {\n  background-color: #1b2440;\n  color: white;\n}\n",
    "js": "// Найди кнопку #theme и переключай класс dark у document.body\n"
  },
  "explanation": [
    "На многих сайтах и в телефонах есть переключатель светлой и тёмной темы. Менять цвет каждого элемента из JavaScript по одному неудобно. Вместо этого внешний вид обеих тем описывают в CSS, а JavaScript только включает или выключает один класс.",
    "В этом уроке в CSS уже готово правило .dark. Вся страница в JavaScript называется document.body. Чтобы переключать класс одной командой, используют document.body.classList.toggle(\"dark\");. Если класса dark ещё нет — toggle его добавит, а если уже есть — уберёт.",
    "Частая ошибка — написать classList.add(\"dark\") вместо toggle. Тогда при первом нажатии тема станет тёмной, но при втором нажатии обратно в светлую уже не вернётся."
  ],
  "hints": [
    "Найди кнопку const theme = document.querySelector(\"#theme\"); и повесь на неё обработчик click.",
    "Внутри обработчика между фигурными скобками напиши document.body.classList.toggle(\"dark\");."
  ],
  "practice": [
    {
      "kind": "choice",
      "question": "Что сделает document.body.classList.toggle(\"dark\") при втором нажатии на кнопку?",
      "options": [
        "Добавит второй класс dark",
        "Уберёт класс dark и вернёт светлую тему",
        "Выдаст ошибку в консоли"
      ],
      "correct": 1,
      "explain": "toggle работает как выключатель света: включает класс, если его не было, и выключает, если он уже есть."
    },
    {
      "kind": "fill",
      "prompt": "Вставь метод classList, который и включает, и выключает класс.",
      "before": "document.body.classList.",
      "after": "(\"dark\");",
      "answers": [
        "toggle"
      ],
      "explain": "Метод toggle добавляет класс, если его нет, и снимает его при следующем вызове."
    }
  ],
  "quiz": [
    {
      "question": "Что обозначает document.body в JavaScript?",
      "options": [
        "Только первую кнопку на странице",
        "Всю видимую страницу целиком (тег <body>)",
        "Только заголовок h1"
      ],
      "correct": 1,
      "explain": "document.body указывает на тег <body>, внутри которого лежит всё содержимое страницы."
    },
    {
      "question": "Почему цвета тёмной темы лучше хранить в CSS, а не менять их по одному в JavaScript?",
      "options": [
        "В JavaScript нельзя менять цвета",
        "В CSS весь вид темы собран в одном месте, а код лишь переключает класс",
        "CSS работает только в тёмной теме"
      ],
      "correct": 1,
      "explain": "Когда стили описаны в правиле .dark в CSS, достаточно одной строчки classList.toggle(\"dark\") в JavaScript."
    }
  ],
  "reference": ref("temnaya-tema")
},
{
  "track": "practice",
  "course": "js-spiski",
  "slug": "mnogo-knopok",
  "number": 7,
  "title": "Много кнопок сразу",
  "goal": "Любая карточка отметится по нажатию, а код будет один на всех.",
  "newTerms": [
    "js-query-all",
    "js-event-target"
  ],
  "steps": [
    "Найди все карточки: const cards = document.querySelectorAll(\".card\");",
    "Циклом пройди по cards и каждой добавь обработчик click.",
    "В обработчике function (event) напиши event.target.classList.toggle(\"liked\");"
  ],
  "focusFile": "js",
  "checks": [
    {
      "kind": "source",
      "file": "js",
      "pattern": "querySelectorAll\\(",
      "message": "Найдены все карточки сразу",
      "fix": "Напиши document.querySelectorAll(\".card\")"
    },
    {
      "kind": "scenario",
      "steps": [
        {
          "click": ".card:nth-of-type(3)"
        },
        {
          "expect": {
            "selector": ".card:nth-of-type(3)",
            "style": {
              "property": "background-color",
              "equals": "rgb(140, 233, 154)"
            }
          }
        },
        {
          "expect": {
            "selector": ".card:nth-of-type(1)",
            "style": {
              "property": "background-color",
              "equals": "rgb(255, 184, 77)"
            }
          }
        }
      ],
      "message": "Отмечается только нажатая карточка",
      "fix": "Меняй класс у event.target, а не у всех карточек."
    },
    {
      "kind": "scenario",
      "steps": [
        {
          "click": ".card:nth-of-type(4)"
        },
        {
          "expect": {
            "selector": ".card:nth-of-type(4)",
            "style": {
              "property": "background-color",
              "equals": "rgb(140, 233, 154)"
            }
          }
        }
      ],
      "message": "Последняя карточка тоже работает",
      "fix": "Проверь условие цикла: i < cards.length"
    },
    {
      "kind": "noErrors",
      "message": "В консоли нет ошибок",
      "fix": "Открой консоль: там номер строки. Проверь кавычки, скобки и имена."
    }
  ],
  "learned": [
    "querySelectorAll находит все подходящие элементы.",
    "Цикл вешает обработчик на каждый.",
    "event.target — элемент, на который нажали."
  ],
  "starter": {
    "html": "<h1>Что тебе нравится?</h1>\n<button class=\"card\">Космос</button>\n<button class=\"card\">Котики</button>\n<button class=\"card\">Роботы</button>\n<button class=\"card\">Музыка</button>\n",
    "css": "body {\n  font-family: Verdana, sans-serif;\n  padding: 24px;\n  line-height: 1.5;\n}\n\nbutton {\n  font-size: 18px;\n  padding: 10px 18px;\n  border: none;\n  border-radius: 12px;\n  background-color: #ffb84d;\n}\n\ninput {\n  font-size: 18px;\n  padding: 8px;\n}\n\n.liked {\n  background-color: #8ce99a;\n}\n",
    "js": "// Найди все .card и по нажатию переключай у нажатой класс liked\n"
  },
  "explanation": [
    "Когда на странице четыре карточки с классом card (или сорок!), писать отдельный querySelector и отдельный addEventListener для каждой — слишком долго. Команда document.querySelectorAll(\".card\") находит сразу все подходящие элементы и возвращает их списком.",
    "Дальше цикл for проходит по этому списку и вешает обработчик click на каждую карточку: cards[i].addEventListener(\"click\", function (event) { … }). Внутри круглых скобок функции указан параметр event — сведения о нажатии. Свойство event.target — это именно та карточка, по которой нажали, поэтому event.target.classList.toggle(\"liked\"); отметит только её.",
    "Частая ошибка — написать querySelector вместо querySelectorAll. Обычный querySelector вернёт лишь самую первую карточку, и цикл по остальным не сработает."
  ],
  "hints": [
    "Собери все кнопки в список: const cards = document.querySelectorAll(\".card\"); и запусти цикл for (let i = 0; i < cards.length; i = i + 1).",
    "Внутри цикла напиши cards[i].addEventListener(\"click\", function (event) { event.target.classList.toggle(\"liked\"); });."
  ],
  "practice": [
    {
      "kind": "choice",
      "question": "Чем querySelectorAll(\".card\") отличается от querySelector(\".card\")?",
      "options": [
        "querySelectorAll находит все элементы с классом card, а querySelector — только первый",
        "querySelectorAll удаляет все карточки",
        "Ничем не отличается"
      ],
      "correct": 0,
      "explain": "Слово All значит «все»: querySelectorAll возвращает список всех найденных элементов."
    },
    {
      "kind": "fill",
      "prompt": "Допиши свойство объекта event, которое указывает на нажатую кнопку.",
      "before": "event.",
      "after": ".classList.toggle(\"liked\");",
      "answers": [
        "target"
      ],
      "explain": "event.target — это конкретный элемент на странице, по которому кликнул пользователь."
    },
    {
      "kind": "order",
      "prompt": "Собери код, который вешает переключение класса liked на все карточки.",
      "lines": [
        "const cards = document.querySelectorAll(\".card\");",
        "for (let i = 0; i < cards.length; i = i + 1) {",
        "  cards[i].addEventListener(\"click\", function (event) {",
        "    event.target.classList.toggle(\"liked\");",
        "  });",
        "}"
      ],
      "explain": "Сначала собираем все карточки в список, затем циклом вешаем на каждую обработчик, который переключает класс у event.target."
    }
  ],
  "quiz": [
    {
      "question": "Что хранится в event.target внутри обработчика click?",
      "options": [
        "Весь список карточек сразу",
        "Тот элемент, на который нажали",
        "Количество нажатий"
      ],
      "correct": 1,
      "explain": "event.target всегда указывает на конкретный элемент, по которому пришёлся клик."
    },
    {
      "question": "Если добавить в HTML пятую кнопку с классом card, нужно ли менять этот JavaScript-код?",
      "options": [
        "Да, придётся дописать пятый обработчик",
        "Нет, querySelectorAll и цикл сами подхватят её",
        "Нужно переименовать класс"
      ],
      "correct": 1,
      "explain": "querySelectorAll соберёт все пять кнопок, а цикл до cards.length сам повесит обработчик и на новую."
    }
  ],
  "reference": ref("mnogo-knopok")
},
{
  "track": "practice",
  "course": "js-spiski",
  "slug": "funkciya-return",
  "number": 8,
  "title": "Функция отвечает: return",
  "goal": "Твоя функция посчитает сумму очков и вернёт ответ.",
  "newTerms": [
    "js-return"
  ],
  "steps": [
    "В функции sum заведи let total = 0;",
    "Циклом прибавь к total каждый элемент: total = total + list[i];",
    "После цикла верни ответ: return total;"
  ],
  "focusFile": "js",
  "checks": [
    {
      "kind": "source",
      "file": "js",
      "pattern": "\\breturn\\b",
      "message": "Функция возвращает ответ",
      "fix": "Последней строкой функции напиши return total;"
    },
    {
      "kind": "scenario",
      "steps": [
        {
          "click": "#red"
        },
        {
          "expect": {
            "selector": "#result",
            "equals": "35"
          }
        }
      ],
      "message": "У красных 35",
      "fix": "Начни с total = 0 и прибавляй list[i] в цикле."
    },
    {
      "kind": "scenario",
      "steps": [
        {
          "click": "#blue"
        },
        {
          "expect": {
            "selector": "#result",
            "equals": "28"
          }
        }
      ],
      "message": "У синих 28",
      "fix": "Бери числа из list, а не из redPoints."
    },
    {
      "kind": "noErrors",
      "message": "В консоли нет ошибок",
      "fix": "Открой консоль: там номер строки. Проверь кавычки, скобки и имена."
    }
  ],
  "learned": [
    "return возвращает результат туда, где функцию вызвали.",
    "Результат можно показать или сохранить в переменную.",
    "Одна функция работает с любым списком."
  ],
  "starter": {
    "html": "<h1>Очки команды</h1>\n<button id=\"red\">Красные</button>\n<button id=\"blue\">Синие</button>\n<p>Сумма: <span id=\"result\">0</span></p>\n",
    "css": "body {\n  font-family: Verdana, sans-serif;\n  padding: 24px;\n  line-height: 1.5;\n}\n\nbutton {\n  font-size: 18px;\n  padding: 10px 18px;\n  border: none;\n  border-radius: 12px;\n  background-color: #ffb84d;\n}\n\ninput {\n  font-size: 18px;\n  padding: 8px;\n}\n",
    "js": "const redPoints = [5, 10, 20];\nconst bluePoints = [7, 7, 7, 7];\nconst result = document.querySelector(\"#result\");\n\nfunction sum(list) {\n  // Сложи все числа из list и верни ответ\n}\n\ndocument.querySelector(\"#red\").addEventListener(\"click\", function () {\n  result.textContent = sum(redPoints);\n});\ndocument.querySelector(\"#blue\").addEventListener(\"click\", function () {\n  result.textContent = sum(bluePoints);\n});\n"
  },
  "explanation": [
    "Функция умеет не только выполнять действия на странице, но и вычислять ответ, а потом отдавать его обратно. Для этого внутри функции используют слово return. Так одна и та же функция sum(list) сможет посчитать сумму очков и у красной команды, и у синей.",
    "Внутри фигурных скобок функции sum(list) заводим переменную let total = 0;. Затем циклом for (let i = 0; i < list.length; i = i + 1) прибавляем каждый элемент: total = total + list[i];. После закрывающей скобки цикла пишем return total; — это число вернётся прямо на место вызова sum(redPoints).",
    "Частая ошибка — поставить return total; внутрь цикла for. Тогда функция остановится на самом первом шаге и вернёт только первое число из списка вместо полной суммы."
  ],
  "hints": [
    "Внутри функции sum(list) заведи let total = 0; и пройди циклом for (let i = 0; i < list.length; i = i + 1), прибавляя list[i] к total.",
    "После цикла (до закрывающей скобки функции) напиши return total;."
  ],
  "practice": [
    {
      "kind": "choice",
      "question": "Что вернёт функция sum([4, 6, 10])?",
      "code": "function sum(list) {\n  let total = 0;\n  for (let i = 0; i < list.length; i = i + 1) {\n    total = total + list[i];\n  }\n  return total;\n}",
      "options": [
        "4",
        "20",
        "10"
      ],
      "correct": 1,
      "explain": "Цикл сложит 0 + 4 + 6 + 10 и после завершения вернёт 20."
    },
    {
      "kind": "fill",
      "prompt": "Вставь ключевое слово, которое возвращает посчитанную сумму из функции.",
      "before": "  ",
      "after": " total;",
      "answers": [
        "return"
      ],
      "explain": "Слово return отдаёт значение обратно туда, откуда вызвали функцию."
    }
  ],
  "quiz": [
    {
      "question": "Что случится, если написать return total; внутри цикла for?",
      "options": [
        "Функция посчитает сумму быстрее",
        "Функция остановится на первом шаге и вернёт только первый элемент",
        "Цикл станет бесконечным"
      ],
      "correct": 1,
      "explain": "return сразу завершает работу функции, поэтому его нужно ставить после закрывающей скобки цикла."
    },
    {
      "question": "Куда попадает значение после return total; при вызове result.textContent = sum(redPoints);?",
      "options": [
        "Записывается в result.textContent",
        "Исчезает после вычисления",
        "Сохраняется в redPoints"
      ],
      "correct": 0,
      "explain": "Вызов sum(redPoints) заменяется на возвращённое число, и оно сразу попадает в result.textContent."
    }
  ],
  "reference": ref("funkciya-return")
},
{
  "track": "practice",
  "course": "js-spiski",
  "slug": "rekord",
  "number": 9,
  "title": "Сайт запоминает рекорд",
  "goal": "Рекорд останется, даже если обновить страницу.",
  "newTerms": [
    "js-local-storage"
  ],
  "steps": [
    "В начале достань рекорд: let record = Number(localStorage.getItem(\"record\")); и покажи его в best.",
    "В обработчике после score = score + 1 проверь: if (score > record).",
    "Внутри if обнови record, покажи его и сохрани: localStorage.setItem(\"record\", record);"
  ],
  "focusFile": "js",
  "checks": [
    {
      "kind": "scenario",
      "steps": [
        {
          "expect": {
            "selector": "#best",
            "equals": "7"
          }
        }
      ],
      "message": "Старый рекорд виден сразу",
      "fix": "Достань его в начале: Number(localStorage.getItem(\"record\")) и покажи в best."
    },
    {
      "kind": "scenario",
      "steps": [
        {
          "click": "#hit",
          "times": 3
        },
        {
          "expect": {
            "selector": "#best",
            "equals": "7"
          }
        }
      ],
      "message": "Маленький счёт не портит рекорд",
      "fix": "Меняй рекорд только внутри if (score > record)."
    },
    {
      "kind": "scenario",
      "steps": [
        {
          "click": "#hit",
          "times": 6
        },
        {
          "expect": {
            "selector": "#best",
            "equals": "9"
          }
        },
        {
          "stored": {
            "key": "record",
            "equals": "9"
          }
        }
      ],
      "message": "Новый рекорд сохраняется",
      "fix": "Внутри if напиши localStorage.setItem(\"record\", record);"
    },
    {
      "kind": "noErrors",
      "message": "В консоли нет ошибок",
      "fix": "Открой консоль: там номер строки. Проверь кавычки, скобки и имена."
    }
  ],
  "checkStorage": {
    "record": "7"
  },
  "learned": [
    "localStorage — память браузера для сайта.",
    "setItem сохраняет, getItem достаёт.",
    "Там хранится текст, число делают через Number()."
  ],
  "starter": {
    "html": "<h1>Кликер с рекордом</h1>\n<p>Очки: <span id=\"score\">0</span></p>\n<p>Рекорд: <span id=\"best\">0</span></p>\n<button id=\"hit\">Жми!</button>\n",
    "css": "body {\n  font-family: Verdana, sans-serif;\n  padding: 24px;\n  line-height: 1.5;\n}\n\nbutton {\n  font-size: 18px;\n  padding: 10px 18px;\n  border: none;\n  border-radius: 12px;\n  background-color: #ffb84d;\n}\n\ninput {\n  font-size: 18px;\n  padding: 8px;\n}\n",
    "js": "let score = 0;\nconst scoreText = document.querySelector(\"#score\");\nconst best = document.querySelector(\"#best\");\n// Достань рекорд из localStorage и покажи в best\n\ndocument.querySelector(\"#hit\").addEventListener(\"click\", function () {\n  score = score + 1;\n  scoreText.textContent = score;\n  // Если очков больше рекорда — обнови рекорд и сохрани его\n});\n"
  },
  "explanation": [
    "Обычные переменные живут только пока открыта вкладка: обновишь страницу — и счётчик снова на нуле. Чтобы сайт помнил рекорд между визитами, в браузере есть специальное хранилище localStorage.",
    "У localStorage две главные команды: localStorage.setItem(\"record\", record); сохраняет значение под именем \"record\", а localStorage.getItem(\"record\") достаёт его обратно. Важная деталь: в localStorage всё хранится как текст, поэтому при чтении мы превращаем его в число с помощью Number(localStorage.getItem(\"record\")). Если рекорда ещё не было, Number(null) аккуратно даст 0.",
    "Частая ошибка — сохранять текущий счёт без проверки if (score > record). Тогда в новой игре при первом нажатии счёт 1 перезапишет старый рекорд, например 15."
  ],
  "hints": [
    "Вверху напиши let record = Number(localStorage.getItem(\"record\")); и best.textContent = record;. Внутри click добавь: if (score > record) { record = score; best.textContent = record; localStorage.setItem(\"record\", record); }."
  ],
  "practice": [
    {
      "kind": "choice",
      "question": "Какая команда сохраняет значение в памяти браузера localStorage?",
      "options": [
        "localStorage.getItem(\"record\", 10)",
        "localStorage.setItem(\"record\", 10)",
        "localStorage.push(\"record\", 10)"
      ],
      "correct": 1,
      "explain": "setItem записывает пару «ключ, значение» в хранилище, а getItem достаёт её обратно."
    },
    {
      "kind": "fill",
      "prompt": "Какая функция превращает текст из localStorage в число?",
      "before": "let record = ",
      "after": "(localStorage.getItem(\"record\"));",
      "answers": [
        "Number"
      ],
      "explain": "localStorage хранит данные как строки, а Number(...) превращает строку в число для сравнения >."
    }
  ],
  "quiz": [
    {
      "question": "Зачем перед сохранением нового рекорда проверять if (score > record)?",
      "options": [
        "Чтобы маленький счёт в новой игре не стёр старый рекорд",
        "Без if команда setItem не работает",
        "Чтобы рекорд рос на 2"
      ],
      "correct": 0,
      "explain": "Рекорд должен обновляться только тогда, когда новый результат действительно больше предыдущего."
    },
    {
      "question": "Что вернёт Number(localStorage.getItem(\"record\")), если раньше рекорд ещё не сохраняли?",
      "options": [
        "Ошибку",
        "0",
        "100"
      ],
      "correct": 1,
      "explain": "Если ключа ещё нет, getItem вернёт null, а Number(null) превратит его в число 0."
    }
  ],
  "reference": ref("rekord")
},
{
  "track": "practice",
  "course": "js-spiski",
  "slug": "pochini-spisok",
  "number": 10,
  "title": "Тренировка: почини список",
  "goal": "Ты найдёшь три ошибки в чужом списке гостей.",
  "newTerms": [],
  "steps": [
    "Добавь двух гостей и посмотри, что не так.",
    "Найди в цикле лишний шаг: из-за него внизу появляется пустая строка.",
    "Перед циклом очисти список: list.textContent = \"\";",
    "Проверь порядок: гостя сначала добавляют, потом показывают."
  ],
  "focusFile": "js",
  "checks": [
    {
      "kind": "scenario",
      "steps": [
        {
          "expect": {
            "selector": "#list li:nth-child(1):last-child",
            "equals": "Маша"
          }
        }
      ],
      "message": "В начале одна Маша, без пустых строк",
      "fix": "В условии цикла замени <= на <"
    },
    {
      "kind": "scenario",
      "steps": [
        {
          "type": {
            "selector": "#name",
            "value": "Петя"
          }
        },
        {
          "click": "#add"
        },
        {
          "expect": {
            "selector": "#list li:last-child",
            "equals": "Петя"
          }
        }
      ],
      "message": "Новый гость появляется сразу",
      "fix": "Сначала guests.push(…), потом show();"
    },
    {
      "kind": "scenario",
      "steps": [
        {
          "type": {
            "selector": "#name",
            "value": "Оля"
          }
        },
        {
          "click": "#add"
        },
        {
          "expect": {
            "selector": "#list li:nth-child(3):last-child",
            "equals": "Оля"
          }
        }
      ],
      "message": "Гости не повторяются",
      "fix": "В начале show очисти список: list.textContent = \"\";"
    },
    {
      "kind": "noErrors",
      "message": "В консоли нет ошибок",
      "fix": "Открой консоль: там номер строки. Проверь кавычки, скобки и имена."
    }
  ],
  "learned": [
    "i <= length заходит за конец списка.",
    "Перед новой отрисовкой старое нужно стереть.",
    "Порядок строк важен: сначала добавь, потом покажи."
  ],
  "starter": {
    "html": "<h1>Гости праздника</h1>\n<input id=\"name\" placeholder=\"Имя гостя\">\n<button id=\"add\">Позвать</button>\n<ul id=\"list\"></ul>\n",
    "css": "body {\n  font-family: Verdana, sans-serif;\n  padding: 24px;\n  line-height: 1.5;\n}\n\nbutton {\n  font-size: 18px;\n  padding: 10px 18px;\n  border: none;\n  border-radius: 12px;\n  background-color: #ffb84d;\n}\n\ninput {\n  font-size: 18px;\n  padding: 8px;\n}\n",
    "js": "const guests = [\"Маша\"];\nconst nameField = document.querySelector(\"#name\");\nconst list = document.querySelector(\"#list\");\n\nfunction show() {\n  for (let i = 0; i <= guests.length; i = i + 1) {\n    const li = document.createElement(\"li\");\n    li.textContent = guests[i];\n    list.append(li);\n  }\n}\n\ndocument.querySelector(\"#add\").addEventListener(\"click\", function () {\n  show();\n  guests.push(nameField.value);\n});\n\nshow();\n"
  },
  "explanation": [
    "Настоящие программисты тратят много времени на поиск ошибок в уже написанном коде. В этом уроке список гостей работает с тремя поломками сразу: появляется пустой пункт, гости двоятся, а новый гость виден только после следующего нажатия.",
    "Смотри на каждую поломку по очереди. Первая — условие цикла i <= guests.length заходит за конец списка, где лежит пустота; нужен строгий знак <. Вторая — функция show() дописывает новые <li> к старым, не стирая прошлые; в начале функции нужно очистить список строкой list.textContent = \"\";. Третья — в обработчике кнопки сначала вызывается show(), и лишь потом guests.push(...), поэтому свежего гостя ещё нет в списке в момент отрисовки.",
    "Частая ошибка при починке — поправить только одну строку и не проверить результат. После каждого исправления добавь двух разных гостей и убедись, что имена не повторяются и нет пустых строчек."
  ],
  "hints": [
    "Исправь три места: в show() поставь list.textContent = \"\"; перед циклом, в условии цикла замени <= на <, а в обработчике кнопки поменяй строки местами — сначала guests.push(nameField.value);, потом show();."
  ],
  "practice": [
    {
      "kind": "choice",
      "question": "Почему при условии i <= guests.length внизу списка появляется пустая строка?",
      "options": [
        "Цикл делает лишний шаг за пределы списка, где элемента нет",
        "Команда append добавляет лишний элемент",
        "Массив всегда содержит пустую строку в конце"
      ],
      "correct": 0,
      "explain": "Последний элемент имеет номер guests.length - 1, поэтому при i === guests.length значения нет."
    },
    {
      "kind": "order",
      "prompt": "Поставь строки обработчика кнопки «Позвать» в правильном порядке.",
      "lines": [
        "guests.push(nameField.value);",
        "show();"
      ],
      "explain": "Сначала добавляем нового гостя в массив guests, и только потом перерисовываем список функцией show()."
    }
  ],
  "quiz": [
    {
      "question": "Зачем в начале функции show() писать list.textContent = \"\";?",
      "options": [
        "Чтобы удалить всех гостей из массива",
        "Чтобы стереть старые пункты на экране перед новой отрисовкой",
        "Чтобы скрыть поле ввода"
      ],
      "correct": 1,
      "explain": "Если не очистить <ul> перед циклом, при каждом вызове show() старые гости останутся и появятся ещё раз."
    },
    {
      "question": "Какое условие цикла безопасно перебирает все элементы массива guests?",
      "options": [
        "i <= guests.length",
        "i < guests.length",
        "i > guests.length"
      ],
      "correct": 1,
      "explain": "При старте с 0 условие i < guests.length проходит точно от первого элемента до последнего."
    }
  ],
  "reference": ref("pochini-spisok")
},
{
  "track": "practice",
  "course": "js-spiski",
  "slug": "igra-na-pamyat",
  "number": 11,
  "title": "Проект: игра на память",
  "goal": "Ты соберёшь игру, где нужно находить одинаковые карточки.",
  "newTerms": [
    "js-set-timeout"
  ],
  "steps": [
    "В начале обработчика открой карточку: card.textContent = icons[i];",
    "Если first равен null, запомни карточку: first = card; и закончи: return;",
    "Возьми вторую: const second = first; first = null; и сравни тексты. Одинаковые — found = found + 1 и покажи found.",
    "Разные — закрой обе через 600 мс: setTimeout(function () { … }, 600);"
  ],
  "focusFile": "js",
  "checks": [
    {
      "kind": "scenario",
      "steps": [
        {
          "click": ".tile:nth-child(1)"
        },
        {
          "expect": {
            "selector": ".tile:nth-child(1)",
            "equals": "🐱"
          }
        },
        {
          "click": ".tile:nth-child(2)"
        },
        {
          "wait": 900
        },
        {
          "expect": {
            "selector": ".tile:nth-child(1)",
            "equals": "?"
          }
        },
        {
          "expect": {
            "selector": ".tile:nth-child(2)",
            "equals": "?"
          }
        }
      ],
      "message": "Разные карточки закрываются",
      "fix": "В else верни обеим \"?\" через setTimeout на 600 мс."
    },
    {
      "kind": "scenario",
      "steps": [
        {
          "click": ".tile:nth-child(1)"
        },
        {
          "click": ".tile:nth-child(4)"
        },
        {
          "wait": 900
        },
        {
          "expect": {
            "selector": ".tile:nth-child(1)",
            "equals": "🐱"
          }
        },
        {
          "expect": {
            "selector": ".tile:nth-child(4)",
            "equals": "🐱"
          }
        },
        {
          "expect": {
            "selector": "#found",
            "equals": "1"
          }
        }
      ],
      "message": "Пара остаётся открытой и считается",
      "fix": "Сравни second.textContent и card.textContent, потом увеличь found."
    },
    {
      "kind": "noErrors",
      "message": "В консоли нет ошибок",
      "fix": "Открой консоль: там номер строки. Проверь кавычки, скобки и имена."
    }
  ],
  "learned": [
    "setTimeout запускает функцию один раз, через заданное время.",
    "Переменная first помнит, какую карточку открыли первой.",
    "null значит «пока ничего»."
  ],
  "starter": {
    "html": "<h1>Найди пару</h1>\n<p>Пар найдено: <span id=\"found\">0</span> из 3</p>\n<div id=\"field\"></div>\n",
    "css": "body {\n  font-family: Verdana, sans-serif;\n  padding: 24px;\n  line-height: 1.5;\n}\n\nbutton {\n  font-size: 18px;\n  padding: 10px 18px;\n  border: none;\n  border-radius: 12px;\n  background-color: #ffb84d;\n}\n\ninput {\n  font-size: 18px;\n  padding: 8px;\n}\n\n.tile {\n  width: 72px;\n  height: 72px;\n  margin: 4px;\n  font-size: 32px;\n}\n",
    "js": "const icons = [\"🐱\", \"🐶\", \"🦊\", \"🐱\", \"🐶\", \"🦊\"];\nconst field = document.querySelector(\"#field\");\nconst foundText = document.querySelector(\"#found\");\nlet first = null;\nlet found = 0;\n\nfor (let i = 0; i < icons.length; i = i + 1) {\n  const card = document.createElement(\"button\");\n  card.className = \"tile\";\n  card.textContent = \"?\";\n  card.addEventListener(\"click\", function () {\n    if (card.textContent !== \"?\") {\n      return;\n    }\n    // Открой карточку, запомни первую, сравни со второй\n  });\n  field.append(card);\n}\n"
  },
  "explanation": [
    "В игре на память игрок открывает по две карточки. Пока открыта первая, игра должна её запомнить: для этого вверху заведена переменная let first = null;. Слово null означает «пока ничего не выбрано».",
    "Когда игрок нажимает на закрытую карточку, мы показываем её значок: card.textContent = icons[i];. Если first === null, запоминаем эту карточку в first и выходим через return. Если первая карточка уже была открыта, перекладываем её в const second = first; и сразу сбрасываем first = null;. Дальше сравниваем second.textContent === card.textContent: совпали — увеличиваем found и обновляем счётчик; не совпали — через setTimeout(function () { second.textContent = \"?\"; card.textContent = \"?\"; }, 600); закрываем обе спустя 600 миллисекунд.",
    "Частая ошибка — закрывать разные карточки сразу, без setTimeout. Тогда игрок даже не успеет увидеть, какой значок был на второй карточке."
  ],
  "hints": [
    "Внутри click после проверки \"?\" напиши: card.textContent = icons[i]; if (first === null) { first = card; return; } const second = first; first = null; затем if (second.textContent === card.textContent) обнови found и foundText.textContent, а в else верни обеим \"?\" внутри setTimeout(..., 600)."
  ],
  "practice": [
    {
      "kind": "choice",
      "question": "Чем setTimeout отличается от setInterval?",
      "options": [
        "setTimeout запускает функцию один раз через заданное время, а setInterval повторяет её снова и снова",
        "setTimeout работает только с текстом",
        "Они работают одинаково"
      ],
      "correct": 0,
      "explain": "setTimeout срабатывает ровно один раз после паузы в миллисекундах — это подходит, чтобы ненадолго показать карточку и закрыть её."
    },
    {
      "kind": "fill",
      "prompt": "Какое значение в JavaScript обозначает «пока пусто, карточка не выбрана»?",
      "before": "if (first === ",
      "after": ") { first = card; return; }",
      "answers": [
        "null"
      ],
      "explain": "null явно показывает, что в переменной first сейчас нет никакой карточки."
    }
  ],
  "quiz": [
    {
      "question": "Сколько это — 600 миллисекунд в setTimeout(..., 600)?",
      "options": [
        "6 секунд",
        "Чуть больше половины секунды (0,6 секунды)",
        "60 секунд"
      ],
      "correct": 1,
      "explain": "В одной секунде 1000 миллисекунд, значит 600 мс — это 0,6 секунды."
    },
    {
      "question": "Зачем перед setTimeout сохранять первую карточку в const second = first; и сбрасывать first = null;?",
      "options": [
        "Чтобы сразу можно было начинать следующую пару, а setTimeout закрыл именно прежнюю первую карточку",
        "Чтобы удалить первую карточку со страницы",
        "Чтобы поменять значки местами"
      ],
      "correct": 0,
      "explain": "Когда first сброшен в null, игра готова к новому ходу, а переменная second хранит ссылку на старую карточку для закрытия."
    }
  ],
  "reference": ref("igra-na-pamyat")
},
{
  "track": "practice",
  "course": "js-spiski",
  "slug": "svoyo-prilozhenie",
  "number": 12,
  "title": "Финал: своё приложение",
  "goal": "Ты сделаешь своё приложение со списком: коллекцию, план или книгу желаний.",
  "newTerms": [],
  "steps": [
    "Придумай тему и напиши заголовок h1.",
    "Сделай поле id=\"item\", кнопку id=\"add\" и список ul id=\"list\".",
    "По кнопке добавляй в list новый li, пустое не добавляй.",
    "По нажатию на li переключай ему класс done и опиши .done в CSS."
  ],
  "focusFile": "js",
  "checks": [
    {
      "kind": "text",
      "selector": "h1",
      "minLength": 3,
      "message": "Есть заголовок",
      "fix": "Напиши <h1> с названием приложения."
    },
    {
      "kind": "scenario",
      "steps": [
        {
          "type": {
            "selector": "#item",
            "value": "Первое"
          }
        },
        {
          "click": "#add"
        },
        {
          "type": {
            "selector": "#item",
            "value": "Второе"
          }
        },
        {
          "click": "#add"
        },
        {
          "expect": {
            "selector": "#list li:nth-child(1)",
            "contains": "Первое"
          }
        },
        {
          "expect": {
            "selector": "#list li:nth-child(2)",
            "contains": "Второе"
          }
        }
      ],
      "message": "Новые записи попадают в список",
      "fix": "Проверь id: item, add, list. В обработчике создай li и сделай append."
    },
    {
      "kind": "scenario",
      "steps": [
        {
          "type": {
            "selector": "#item",
            "value": ""
          }
        },
        {
          "click": "#add"
        },
        {
          "expect": {
            "selector": "#list li:nth-child(2):last-child",
            "contains": "Второе"
          }
        }
      ],
      "message": "Пустая запись не добавляется",
      "fix": "Проверь пустой текст и сделай return."
    },
    {
      "kind": "scenario",
      "steps": [
        {
          "click": "#list li:nth-child(1)"
        },
        {
          "expect": {
            "selector": "#list li:nth-child(1).done",
            "contains": "Первое"
          }
        }
      ],
      "message": "Запись отмечается нажатием",
      "fix": "На li повесь click и переключай класс done."
    },
    {
      "kind": "source",
      "file": "css",
      "pattern": "\\.done\\s*\\{",
      "message": "В CSS описан класс done",
      "fix": "Напиши правило .done { … }"
    },
    {
      "kind": "noErrors",
      "message": "В консоли нет ошибок",
      "fix": "Открой консоль: там номер строки. Проверь кавычки, скобки и имена."
    }
  ],
  "learned": [
    "Ты умеешь хранить список, менять его и показывать на странице.",
    "Одно правило: данные — в списке, вид — в CSS, связь — в коде."
  ],
  "starter": {
    "html": "<!-- Твоё приложение: h1, поле #item, кнопка #add, список #list -->\n",
    "css": "/* Твои стили. Не забудь правило .done */\n",
    "js": "// Твой код\n"
  },
  "explanation": [
    "Финальный урок курса — твоё собственное приложение со списком! Ты сам выбираешь тему: книга желаний, коллекция книг, план на выходные или список любимых блюд. Все инструменты у тебя уже есть.",
    "Соблюдай три правила аккуратного приложения: разметка в HTML (заголовок <h1>, поле ввода id=\"item\", кнопка id=\"add\" и список <ul id=\"list\">), оформление в CSS (обязательно опиши класс .done для отмеченных записей, например цвет и зачёркивание), а поведение — в JavaScript. При нажатии на кнопку бери текст через trim(), пустой останавливай через return, создавай <li>, вешай на него обработчик click с li.classList.toggle(\"done\") и добавляй в list.",
    "Частая ошибка — забыть описать правило .done в CSS или перепутать id элементов между HTML и JavaScript. Проверь, что в HTML стоят именно item, add и list."
  ],
  "hints": [
    "В HTML сделай <h1>, <input id=\"item\">, <button id=\"add\"> и <ul id=\"list\">. В CSS добавь правило .done { color: #2b7a3d; text-decoration: line-through; }. В JS по клику на #add проверь trim() !== \"\", создай li, повесь на li клик с li.classList.toggle(\"done\"), сделай list.append(li) и очисти item.value = \"\";."
  ],
  "practice": [
    {
      "kind": "choice",
      "question": "Какое свойство CSS делает текст выполненного пункта зачёркнутым?",
      "options": [
        "text-decoration: line-through;",
        "font-weight: bold;",
        "display: none;"
      ],
      "correct": 0,
      "explain": "Свойство text-decoration: line-through; проводит линию через текст, показывая, что пункт выполнен."
    },
    {
      "kind": "order",
      "prompt": "Собери создание пункта списка, который можно отмечать нажатием.",
      "lines": [
        "const li = document.createElement(\"li\");",
        "li.textContent = text;",
        "li.addEventListener(\"click\", function () {",
        "  li.classList.toggle(\"done\");",
        "});",
        "list.append(li);"
      ],
      "explain": "Создаём li, кладём в него текст, вешаем переключение класса done по клику и добавляем пункт в список."
    }
  ],
  "quiz": [
    {
      "question": "Почему обработчик клика вешают на каждый новый li прямо в момент его создания?",
      "options": [
        "Потому что при загрузке страницы этих пунктов ещё не существовало",
        "Потому что на <ul> нельзя нажимать",
        "Чтобы пункт сразу удалялся"
      ],
      "correct": 0,
      "explain": "Новые пункты <li> появляются позже, когда пользователь нажимает кнопку «Добавить», поэтому клик на них вешают сразу при создании."
    },
    {
      "question": "Как устроено разделение ролей в веб-приложении?",
      "options": [
        "Всё пишут в одном файле CSS",
        "HTML хранит структуру, CSS отвечает за вид, а JavaScript — за действия и данные",
        "JavaScript заменяет HTML и CSS"
      ],
      "correct": 1,
      "explain": "Когда структура, оформление и код разделены по своим вкладкам, приложение удобно проверять и дорабатывать."
    }
  ],
  "reference": ref("svoyo-prilozhenie")
}
];
