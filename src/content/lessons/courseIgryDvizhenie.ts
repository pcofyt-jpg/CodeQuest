import type { Lesson } from "./types";

/** Курс 7: «Игры в движении» (8 уроков). */
export const courseIgryDvizhenie: Lesson[] = [
  {
    "track": "practice",
    "course": "igry-dvizhenie",
    "slug": "koordinaty",
    "number": 1,
    "title": "Координаты",
    "goal": "Герой встанет точно туда, куда ты скажешь.",
    "newTerms": [
      "js-coords"
    ],
    "explanation": [
      "В играх поле похоже на лист в клеточку. У каждой точки на нём есть два числа — координаты x и y.",
      "Число x показывает, сколько пикселей отступить вправо от левого края поля. Число y — сколько пикселей спуститься вниз от верхнего края. В самом левом верхнем углу находится точка (0, 0).",
      "Чтобы поставить героя в нужное место, мы меняем его свойства hero.style.left и hero.style.top. Браузер понимает размер только с единицами измерения, поэтому к числу приклеивают строку \"px\": x + \"px\"."
    ],
    "steps": [
      "Задай x = 120 и y = 60.",
      "Поставь героя: hero.style.left = x + \"px\";",
      "И по высоте: hero.style.top = y + \"px\";"
    ],
    "hints": [
      "Создай две переменные: let x = 120; и let y = 60;",
      "Чтобы сдвинуть героя вправо, напиши hero.style.left = x + \"px\";",
      "Чтобы сдвинуть героя вниз, добавь hero.style.top = y + \"px\";"
    ],
    "focusFile": "js",
    "checks": [
      {
        "kind": "source",
        "file": "js",
        "pattern": "\\.style\\.(left|top)\\s*=",
        "message": "Место героя задаёт код",
        "fix": "Напиши hero.style.left = x + \"px\";"
      },
      {
        "kind": "styleIs",
        "selector": "#hero",
        "property": "left",
        "values": [
          "120px"
        ],
        "message": "Герой в 120 пикселях от левого края",
        "fix": "x = 120, потом hero.style.left = x + \"px\";"
      },
      {
        "kind": "styleIs",
        "selector": "#hero",
        "property": "top",
        "values": [
          "60px"
        ],
        "message": "Герой в 60 пикселях от верха",
        "fix": "y = 60, потом hero.style.top = y + \"px\";"
      },
      {
        "kind": "noErrors",
        "message": "В консоли нет ошибок",
        "fix": "Открой консоль: там номер строки. Проверь кавычки, скобки и имена."
      }
    ],
    "learned": [
      "x — сколько пикселей вправо, y — сколько вниз.",
      "Точка 0, 0 — левый верхний угол поля.",
      "К числу приклеивают \"px\": x + \"px\"."
    ],
    "practice": [
      {
        "kind": "choice",
        "question": "Где на игровом поле находится точка с координатами x = 0 и y = 0?",
        "options": [
          "В левом верхнем углу поля",
          "В самом центре поля",
          "В правом нижнем углу поля"
        ],
        "correct": 0,
        "explain": "На веб-странице отсчёт всегда начинается с левого верхнего угла: x растёт вправо, а y — вниз."
      },
      {
        "kind": "fill",
        "prompt": "Допиши единицу измерения, чтобы браузер поставил героя на нужное место.",
        "before": "hero.style.left = x + \"",
        "after": "\";",
        "answers": [
          "px"
        ],
        "explain": "Для свойств left и top браузеру нужно знать, что число указано в пикселях — \"px\"."
      },
      {
        "kind": "order",
        "prompt": "Собери код, который поставит героя в точку x = 120, y = 60.",
        "lines": [
          "let x = 120;",
          "let y = 60;",
          "hero.style.left = x + \"px\";",
          "hero.style.top = y + \"px\";"
        ],
        "explain": "Сначала задаём координаты x и y, а потом применяем их к стилям left и top с припиской \"px\"."
      }
    ],
    "quiz": [
      {
        "question": "Если увеличить y с 60 до 120, куда переместится герой?",
        "options": [
          "Вниз на 60 пикселей",
          "Вверх на 60 пикселей",
          "Вправо на 60 пикселей"
        ],
        "correct": 0,
        "explain": "Координата y считает пиксели от верхнего края вниз, поэтому при увеличении y герой опускается ниже."
      },
      {
        "question": "Почему запись hero.style.left = x; не сдвинет героя, а hero.style.left = x + \"px\"; сработает?",
        "options": [
          "Потому что свойству left нужна единица измерения \"px\"",
          "Потому что слово left работает только с текстом без чисел",
          "Потому что x нельзя менять без слова const"
        ],
        "correct": 0,
        "explain": "CSS-свойства координат требуют единицу измерения, например пиксели — \"px\"."
      },
      {
        "question": "Какое свойство отвечает за отступ героя от левого края поля?",
        "options": [
          "hero.style.left",
          "hero.style.top",
          "hero.textContent"
        ],
        "correct": 0,
        "explain": "Свойство left задаёт положение по горизонтали (от левого края), а top — по вертикали (от верхнего края)."
      }
    ],
    "starter": {
      "html": "<h1>Поставь героя</h1>\n<div id=\"field\">\n  <div id=\"hero\"></div>\n</div>\n",
      "css": "body {\n  font-family: Verdana, sans-serif;\n  padding: 16px;\n}\n\n#field {\n  position: relative;\n  width: 300px;\n  height: 200px;\n  background-color: #dff1ff;\n}\n\n#hero {\n  position: absolute;\n  left: 0;\n  top: 0;\n  width: 30px;\n  height: 30px;\n  border-radius: 50%;\n  background-color: tomato;\n}\n",
      "js": "const hero = document.querySelector(\"#hero\");\nlet x = 0;\nlet y = 0;\n// Поставь героя в точку x = 120, y = 60\n"
    },
    "reference": {
      "html": "<h1>Поставь героя</h1>\n<div id=\"field\">\n  <div id=\"hero\"></div>\n</div>\n",
      "css": "body {\n  font-family: Verdana, sans-serif;\n  padding: 16px;\n}\n\n#field {\n  position: relative;\n  width: 300px;\n  height: 200px;\n  background-color: #dff1ff;\n}\n\n#hero {\n  position: absolute;\n  left: 0;\n  top: 0;\n  width: 30px;\n  height: 30px;\n  border-radius: 50%;\n  background-color: tomato;\n}\n",
      "js": "const hero = document.querySelector(\"#hero\");\nlet x = 120;\nlet y = 60;\nhero.style.left = x + \"px\";\nhero.style.top = y + \"px\";\n"
    }
  },
  {
    "track": "practice",
    "course": "igry-dvizhenie",
    "slug": "letyashchij-sharik",
    "number": 2,
    "title": "Герой движется сам",
    "goal": "Шарик полетит сам и будет отскакивать от стен.",
    "newTerms": [
      "js-game-loop"
    ],
    "explanation": [
      "Как сделать, чтобы шарик летел по полю сам, без нажатий? Для этого в играх есть игровой цикл: таймер setInterval много раз в секунду делает маленький шаг и рисует героя на новом месте.",
      "В переменной speed хранится скорость — на сколько пикселей шарик сдвигается за один шаг. Если speed равно 6, шарик летит вправо. Если speed равно -6, шарик летит влево.",
      "Когда шарик долетает до правой или левой стены (x > 270 || x < 0), мы меняем знак скорости командой speed = -speed. Положительное число становится отрицательным, а отрицательное — положительным, и шарик отскакивает обратно!"
    ],
    "steps": [
      "Внутри setInterval прибавь скорость: x = x + speed;",
      "Если x больше 270 или меньше 0, разверни: speed = -speed; и увеличь bounces на 1.",
      "Покажи место: hero.style.left = x + \"px\"; и число отскоков."
    ],
    "hints": [
      "Внутри setInterval сначала сдвинь координату: x = x + speed;",
      "Проверь обе стены: if (x > 270 || x < 0) { speed = -speed; bounces = bounces + 1; count.textContent = bounces; }",
      "В конце каждого шага обнови положение шарика: hero.style.left = x + \"px\";"
    ],
    "focusFile": "js",
    "checks": [
      {
        "kind": "source",
        "file": "js",
        "pattern": "=\\s*-\\s*speed|speed\\s*\\*\\s*-\\s*1",
        "message": "У стены скорость меняет знак",
        "fix": "Напиши speed = -speed;"
      },
      {
        "kind": "scenario",
        "steps": [
          {
            "wait": 1500
          },
          {
            "expect": {
              "selector": "#count",
              "matches": "^[1-9]"
            }
          }
        ],
        "message": "Шарик долетел и отскочил",
        "fix": "Проверь x = x + speed; и условие x > 270 || x < 0."
      },
      {
        "kind": "styleNot",
        "selector": "#hero",
        "property": "left",
        "values": [
          "0px"
        ],
        "message": "Шарик сдвинулся с места",
        "fix": "После расчёта напиши hero.style.left = x + \"px\";"
      },
      {
        "kind": "noErrors",
        "message": "В консоли нет ошибок",
        "fix": "Открой консоль: там номер строки. Проверь кавычки, скобки и имена."
      }
    ],
    "learned": [
      "Игровой цикл: много раз в секунду сдвинуть и нарисовать.",
      "speed — на сколько пикселей сдвинуться за шаг.",
      "speed = -speed разворачивает героя."
    ],
    "practice": [
      {
        "kind": "choice",
        "question": "Переменная speed была равна 6. Чему она станет равна после команды speed = -speed;?",
        "options": [
          "-6",
          "0",
          "12"
        ],
        "correct": 0,
        "explain": "Знак минус перед переменной меняет её знак на противоположный: 6 превращается в -6, а -6 снова в 6."
      },
      {
        "kind": "fill",
        "prompt": "Допиши команду, чтобы за один шаг цикла шарик сдвигался на величину speed.",
        "before": "x = x + ",
        "after": ";",
        "answers": [
          "speed"
        ],
        "explain": "Прибавляя speed к x на каждом шаге таймера, мы заставляем шарик плавно двигаться."
      },
      {
        "kind": "order",
        "prompt": "Собери один шаг игрового цикла для отскока от стены.",
        "lines": [
          "x = x + speed;",
          "if (x > 270 || x < 0) {",
          "  speed = -speed;",
          "}",
          "hero.style.left = x + \"px\";"
        ],
        "explain": "Сначала считаем новое положение x, затем проверяем, не коснулся ли шарик стены, и в конце ставим его на экран."
      }
    ],
    "quiz": [
      {
        "question": "Зачем в игре используют игровой цикл на setInterval?",
        "options": [
          "Чтобы много раз в секунду обновлять координаты и перерисовывать героя",
          "Чтобы остановить движение всех элементов на странице",
          "Чтобы поменять цвет фона один раз при загрузке"
        ],
        "correct": 0,
        "explain": "Игровой цикл повторяет короткие шаги десятки раз в секунду, благодаря чему движение выглядит плавным."
      },
      {
        "question": "В какую сторону полетит шарик, если x = x + speed;, а speed = -6?",
        "options": [
          "Влево, потому что x будет уменьшаться",
          "Вправо, потому что в формуле стоит плюс",
          "Вниз к нижней стене"
        ],
        "correct": 0,
        "explain": "Прибавление отрицательного числа уменьшает x, поэтому шарик движется обратно к левому краю."
      },
      {
        "question": "Что означает условие if (x > 270 || x < 0)?",
        "options": [
          "Шарик дошёл до правой стены ИЛИ до левой стены",
          "Шарик находится ровно посередине поля",
          "Шарик одновременно больше 270 и меньше 0"
        ],
        "correct": 0,
        "explain": "Оператор || означает «ИЛИ»: условие сработает, как только шарик достигнет любого из двух краёв."
      }
    ],
    "starter": {
      "html": "<h1>Летящий шарик</h1>\n<div id=\"field\">\n  <div id=\"hero\"></div>\n</div>\n<p>Отскоков: <span id=\"count\">0</span></p>\n",
      "css": "body {\n  font-family: Verdana, sans-serif;\n  padding: 16px;\n}\n\n#field {\n  position: relative;\n  width: 300px;\n  height: 200px;\n  background-color: #dff1ff;\n}\n\n#hero {\n  position: absolute;\n  left: 0;\n  top: 0;\n  width: 30px;\n  height: 30px;\n  border-radius: 50%;\n  background-color: tomato;\n}\n",
      "js": "const hero = document.querySelector(\"#hero\");\nconst count = document.querySelector(\"#count\");\nlet x = 0;\nlet speed = 6;\nlet bounces = 0;\n\nsetInterval(function () {\n  // Сдвинь героя, у стены разверни, покажи место и отскоки\n}, 20);\n"
    },
    "reference": {
      "html": "<h1>Летящий шарик</h1>\n<div id=\"field\">\n  <div id=\"hero\"></div>\n</div>\n<p>Отскоков: <span id=\"count\">0</span></p>\n",
      "css": "body {\n  font-family: Verdana, sans-serif;\n  padding: 16px;\n}\n\n#field {\n  position: relative;\n  width: 300px;\n  height: 200px;\n  background-color: #dff1ff;\n}\n\n#hero {\n  position: absolute;\n  left: 0;\n  top: 0;\n  width: 30px;\n  height: 30px;\n  border-radius: 50%;\n  background-color: tomato;\n}\n",
      "js": "const hero = document.querySelector(\"#hero\");\nconst count = document.querySelector(\"#count\");\nlet x = 0;\nlet speed = 6;\nlet bounces = 0;\n\nsetInterval(function () {\n  x = x + speed;\n  if (x > 270 || x < 0) {\n    speed = -speed;\n    bounces = bounces + 1;\n    count.textContent = bounces;\n  }\n  hero.style.left = x + \"px\";\n}, 20);\n"
    }
  },
  {
    "track": "practice",
    "course": "igry-dvizhenie",
    "slug": "mysh-i-palec",
    "number": 3,
    "title": "Мышь и палец",
    "goal": "Герой побежит за курсором или пальцем.",
    "newTerms": [
      "js-pointermove"
    ],
    "explanation": [
      "В современных играх люди играют и с компьютера мышкой, и с телефона пальцем. Событие pointermove («движение указателя») срабатывает в обоих случаях — и для мыши, и для пальца.",
      "Когда указатель двигается, браузер передаёт в обработчик объект event. В нём лежат координаты event.clientX и event.clientY — но они отсчитываются от края всего окна браузера, а не от нашего игрового поля.",
      "Чтобы узнать координаты именно внутри поля, мы берём его границы с помощью field.getBoundingClientRect() и вычитаем box.left и box.top. А ещё вычитаем 15 пикселей — половину ширины героя, чтобы под указателем оказался его центр, а не уголок."
    ],
    "steps": [
      "Слушай движение: field.addEventListener(\"pointermove\", function (event) { … });",
      "Узнай край поля: const box = field.getBoundingClientRect();",
      "Поставь героя: left = event.clientX - box.left - 15, top = event.clientY - box.top - 15, к каждому приклей \"px\"."
    ],
    "hints": [
      "Подпишись на движение по полю: field.addEventListener(\"pointermove\", function (event) { … });",
      "Узнай положение поля на экране: const box = field.getBoundingClientRect();",
      "Поставь героя по центру указателя: hero.style.left = event.clientX - box.left - 15 + \"px\"; и так же для top с event.clientY - box.top - 15."
    ],
    "focusFile": "js",
    "checks": [
      {
        "kind": "source",
        "file": "js",
        "pattern": "pointermove|mousemove",
        "message": "Код слушает движение",
        "fix": "field.addEventListener(\"pointermove\", function (event) { … });"
      },
      {
        "kind": "scenario",
        "steps": [
          {
            "pointer": {
              "selector": "#field",
              "x": 150,
              "y": 100
            }
          },
          {
            "expect": {
              "selector": "#hero",
              "style": {
                "property": "left",
                "equals": "135px"
              }
            }
          },
          {
            "expect": {
              "selector": "#hero",
              "style": {
                "property": "top",
                "equals": "85px"
              }
            }
          }
        ],
        "message": "Герой встал под указатель",
        "fix": "Вычти край поля и половину героя: - box.left - 15",
        "layout": true
      },
      {
        "kind": "scenario",
        "steps": [
          {
            "pointer": {
              "selector": "#field",
              "x": 60,
              "y": 40
            }
          },
          {
            "expect": {
              "selector": "#hero",
              "style": {
                "property": "left",
                "equals": "45px"
              }
            }
          }
        ],
        "message": "Герой идёт за указателем дальше",
        "fix": "Ставь место внутри обработчика, а не один раз.",
        "layout": true
      },
      {
        "kind": "noErrors",
        "message": "В консоли нет ошибок",
        "fix": "Открой консоль: там номер строки. Проверь кавычки, скобки и имена."
      }
    ],
    "learned": [
      "pointermove срабатывает и для мыши, и для пальца.",
      "event.clientX — место указателя на экране.",
      "Вычитаем край поля — получаем место внутри него."
    ],
    "practice": [
      {
        "kind": "choice",
        "question": "Почему для управления героем лучше слушать pointermove, а не только mousemove?",
        "options": [
          "pointermove работает и с мышью на компьютере, и с пальцем на телефоне",
          "pointermove сам рисует героя на экране",
          "mousemove запрещён в браузерах"
        ],
        "correct": 0,
        "explain": "Событие pointermove объединяет мышь, палец и стилус, поэтому игра работает на любых устройствах."
      },
      {
        "kind": "fill",
        "prompt": "Допиши имя события, которое срабатывает при движении мыши или пальца.",
        "before": "field.addEventListener(\"",
        "after": "\", function (event) {",
        "answers": [
          "pointermove"
        ],
        "explain": "Событие pointermove запускает обработчик каждый раз, когда указатель смещается над элементом."
      },
      {
        "kind": "order",
        "prompt": "Собери обработчик, который ставит героя прямо под указатель.",
        "lines": [
          "field.addEventListener(\"pointermove\", function (event) {",
          "  const box = field.getBoundingClientRect();",
          "  hero.style.left = event.clientX - box.left - 15 + \"px\";",
          "  hero.style.top = event.clientY - box.top - 15 + \"px\";",
          "});"
        ],
        "explain": "Внутри обработчика получаем край поля через getBoundingClientRect() и вычитаем его из координат указателя."
      }
    ],
    "quiz": [
      {
        "question": "Зачем мы вычитаем box.left из event.clientX?",
        "options": [
          "Чтобы перевести координату экрана в координату внутри игрового поля",
          "Чтобы сделать поле шире",
          "Чтобы герой двигался в обратную сторону"
        ],
        "correct": 0,
        "explain": "event.clientX считается от левого края окна, а box.left — отступ самого поля. Их разность даёт место внутри поля."
      },
      {
        "question": "Зачем в формуле event.clientX - box.left - 15 вычитают число 15?",
        "options": [
          "Это половина ширины героя (30px), чтобы под курсором был его центр",
          "Это скорость героя в пикселях",
          "Это количество очков за одно движение"
        ],
        "correct": 0,
        "explain": "Без вычитания половины размера под указателем оказался бы левый верхний угол героя, а с - 15 — ровно его середина."
      },
      {
        "question": "Что возвращает метод field.getBoundingClientRect()?",
        "options": [
          "Объект с координатами краёв поля на экране (left, top, right, bottom)",
          "Список всех героев внутри поля",
          "Цвет рамки игрового поля"
        ],
        "correct": 0,
        "explain": "getBoundingClientRect() измеряет прямоугольник элемента на экране и сообщает его границы."
      }
    ],
    "starter": {
      "html": "<h1>Поймай курсор</h1>\n<div id=\"field\">\n  <div id=\"hero\"></div>\n</div>\n",
      "css": "body {\n  font-family: Verdana, sans-serif;\n  padding: 16px;\n}\n\n#field {\n  position: relative;\n  width: 300px;\n  height: 200px;\n  background-color: #dff1ff;\n  touch-action: none;\n}\n\n#hero {\n  position: absolute;\n  left: 0;\n  top: 0;\n  width: 30px;\n  height: 30px;\n  border-radius: 50%;\n  background-color: tomato;\n  pointer-events: none;\n}\n",
      "js": "const field = document.querySelector(\"#field\");\nconst hero = document.querySelector(\"#hero\");\n// Слушай pointermove на поле и ставь героя к указателю\n"
    },
    "reference": {
      "html": "<h1>Поймай курсор</h1>\n<div id=\"field\">\n  <div id=\"hero\"></div>\n</div>\n",
      "css": "body {\n  font-family: Verdana, sans-serif;\n  padding: 16px;\n}\n\n#field {\n  position: relative;\n  width: 300px;\n  height: 200px;\n  background-color: #dff1ff;\n  touch-action: none;\n}\n\n#hero {\n  position: absolute;\n  left: 0;\n  top: 0;\n  width: 30px;\n  height: 30px;\n  border-radius: 50%;\n  background-color: tomato;\n  pointer-events: none;\n}\n",
      "js": "const field = document.querySelector(\"#field\");\nconst hero = document.querySelector(\"#hero\");\n\nfield.addEventListener(\"pointermove\", function (event) {\n  const box = field.getBoundingClientRect();\n  hero.style.left = event.clientX - box.left - 15 + \"px\";\n  hero.style.top = event.clientY - box.top - 15 + \"px\";\n});\n"
    }
  },
  {
    "track": "practice",
    "course": "igry-dvizhenie",
    "slug": "stolknoveniya",
    "number": 4,
    "title": "Столкновения",
    "goal": "Герой соберёт монетку, когда коснётся её.",
    "newTerms": [
      "js-collision"
    ],
    "explanation": [
      "В любой игре важно понимать, коснулся ли герой монетки, стены или препятствия. Такую проверку называют проверкой столкновения.",
      "У каждого элемента на странице есть невидимый прямоугольник с четырьмя краями: left, right, top и bottom. Их можно получить методом getBoundingClientRect().",
      "Два прямоугольника a и b касаются, если ни один из них не оказался полностью левее, правее, выше или ниже другого: a.right > b.left && a.left < b.right && a.bottom > b.top && a.top < b.bottom. Как только герой коснулся монетки, мы ставим флаг caught = true, добавляем очко и прячем монетку через coin.style.display = \"none\"."
    ],
    "steps": [
      "В функции touching возьми края: const a = first.getBoundingClientRect(); и const b = second.getBoundingClientRect();",
      "Верни ответ: return a.right > b.left && a.left < b.right && a.bottom > b.top && a.top < b.bottom;",
      "В обработчике клавиш: если монетка не поймана и touching(hero, coin), прибавь очко, покажи счёт и спрячь монетку: coin.style.display = \"none\";"
    ],
    "hints": [
      "В функции touching получи края обоих элементов: const a = first.getBoundingClientRect(); и const b = second.getBoundingClientRect();",
      "Верни результат четырёх сравнений: return a.right > b.left && a.left < b.right && a.bottom > b.top && a.top < b.bottom;",
      "Внутри step проверь if (caught === false && touching(hero, coin)), затем поставь caught = true, увеличь score, обнови scoreText.textContent и скрой монетку: coin.style.display = \"none\";"
    ],
    "focusFile": "js",
    "checks": [
      {
        "kind": "scenario",
        "steps": [
          {
            "key": "ArrowRight",
            "times": 3
          },
          {
            "expect": {
              "selector": "#score",
              "equals": "0"
            }
          }
        ],
        "message": "Издалека монетка не ловится",
        "fix": "Проверь все четыре сравнения в touching.",
        "layout": true
      },
      {
        "kind": "scenario",
        "steps": [
          {
            "key": "ArrowRight",
            "times": 4
          },
          {
            "expect": {
              "selector": "#score",
              "equals": "1"
            }
          }
        ],
        "message": "При касании — одно очко",
        "fix": "В step: if (caught === false && touching(hero, coin)) { … }",
        "layout": true
      },
      {
        "kind": "scenario",
        "steps": [
          {
            "click": "#right",
            "times": 3
          },
          {
            "expect": {
              "selector": "#score",
              "equals": "1"
            }
          },
          {
            "expect": {
              "selector": "#coin",
              "style": {
                "property": "display",
                "equals": "none"
              }
            }
          }
        ],
        "message": "Монетка исчезла и не считается снова",
        "fix": "Поставь caught = true и coin.style.display = \"none\";",
        "layout": true
      },
      {
        "kind": "noErrors",
        "message": "В консоли нет ошибок",
        "fix": "Открой консоль: там номер строки. Проверь кавычки, скобки и имена."
      }
    ],
    "learned": [
      "getBoundingClientRect даёт края элемента.",
      "Элементы касаются, если ни один не прошёл мимо другого.",
      "После касания монетку прячем и считаем очко."
    ],
    "practice": [
      {
        "kind": "choice",
        "question": "Зачем в этом уроке нужна переменная caught со значением false или true?",
        "options": [
          "Чтобы одну и ту же монетку нельзя было засчитать дважды",
          "Чтобы ускорить движение героя в два раза",
          "Чтобы поменять цвет монетки при старте"
        ],
        "correct": 0,
        "explain": "Флаг caught запоминает, что монетка уже поймана, и не даёт начислять лишние очки."
      },
      {
        "kind": "fill",
        "prompt": "Допиши значение свойства display, чтобы спрятать пойманную монетку со страницы.",
        "before": "coin.style.display = \"",
        "after": "\";",
        "answers": [
          "none"
        ],
        "explain": "Значение \"none\" полностью убирает элемент с экрана."
      },
      {
        "kind": "order",
        "prompt": "Собери проверку касания и сбор монетки внутри функции step.",
        "lines": [
          "if (caught === false && touching(hero, coin)) {",
          "  caught = true;",
          "  score = score + 1;",
          "  scoreText.textContent = score;",
          "  coin.style.display = \"none\";",
          "}"
        ],
        "explain": "Когда монетка ещё не поймана и элементы пересеклись, отмечаем её пойманной, обновляем счёт и прячем её."
      }
    ],
    "quiz": [
      {
        "question": "Когда функция touching(first, second) возвращает true?",
        "options": [
          "Когда прямоугольники двух элементов пересекаются хотя бы краем",
          "Когда оба элемента находятся в одном цвете",
          "Когда первый элемент исчез со страницы"
        ],
        "correct": 0,
        "explain": "Четыре сравнения проверяют, что прямоугольники не разнесены по сторонам, значит они соприкасаются."
      },
      {
        "question": "Какие четыре края возвращает getBoundingClientRect()?",
        "options": [
          "left, right, top и bottom",
          "x, y, speed и score",
          "width, color, font и border"
        ],
        "correct": 0,
        "explain": "Эти четыре числа задают левую, правую, верхнюю и нижнюю границы элемента на экране."
      },
      {
        "question": "Что произойдёт, если забыть поставить caught = true после касания?",
        "options": [
          "При следующих шагах очки могут засчитаться повторно",
          "Герой перестанет двигаться по стрелкам",
          "Браузер удалит переменную score"
        ],
        "correct": 0,
        "explain": "Без флага caught условие снова сработает, пока герой рядом, и счётчик собьётся."
      }
    ],
    "starter": {
      "html": "<h1>Собери монетку</h1>\n<p>Очки: <span id=\"score\">0</span></p>\n<div id=\"field\">\n  <div id=\"hero\"></div>\n  <div id=\"coin\"></div>\n</div>\n<button id=\"right\">Вправо</button>\n",
      "css": "body {\n  font-family: Verdana, sans-serif;\n  padding: 16px;\n}\n\n#field {\n  position: relative;\n  width: 300px;\n  height: 200px;\n  background-color: #dff1ff;\n}\n\n#hero {\n  position: absolute;\n  left: 0;\n  top: 0;\n  width: 30px;\n  height: 30px;\n  border-radius: 50%;\n  background-color: tomato;\n}\n\n#coin {\n  position: absolute;\n  left: 150px;\n  top: 5px;\n  width: 20px;\n  height: 20px;\n  border-radius: 50%;\n  background-color: gold;\n}\n",
      "js": "const hero = document.querySelector(\"#hero\");\nconst coin = document.querySelector(\"#coin\");\nconst scoreText = document.querySelector(\"#score\");\nlet x = 0;\nlet score = 0;\nlet caught = false;\n\nfunction touching(first, second) {\n  // Верни true, если элементы касаются\n}\n\nfunction step() {\n  x = x + 20;\n  hero.style.left = x + \"px\";\n  // Если монетка не поймана и герой её коснулся — засчитай очко\n}\n\ndocument.querySelector(\"#right\").addEventListener(\"click\", step);\ndocument.addEventListener(\"keydown\", function (event) {\n  if (event.key === \"ArrowRight\") {\n    step();\n  }\n});\n"
    },
    "reference": {
      "html": "<h1>Собери монетку</h1>\n<p>Очки: <span id=\"score\">0</span></p>\n<div id=\"field\">\n  <div id=\"hero\"></div>\n  <div id=\"coin\"></div>\n</div>\n<button id=\"right\">Вправо</button>\n",
      "css": "body {\n  font-family: Verdana, sans-serif;\n  padding: 16px;\n}\n\n#field {\n  position: relative;\n  width: 300px;\n  height: 200px;\n  background-color: #dff1ff;\n}\n\n#hero {\n  position: absolute;\n  left: 0;\n  top: 0;\n  width: 30px;\n  height: 30px;\n  border-radius: 50%;\n  background-color: tomato;\n}\n\n#coin {\n  position: absolute;\n  left: 150px;\n  top: 5px;\n  width: 20px;\n  height: 20px;\n  border-radius: 50%;\n  background-color: gold;\n}\n",
      "js": "const hero = document.querySelector(\"#hero\");\nconst coin = document.querySelector(\"#coin\");\nconst scoreText = document.querySelector(\"#score\");\nlet x = 0;\nlet score = 0;\nlet caught = false;\n\nfunction touching(first, second) {\n  const a = first.getBoundingClientRect();\n  const b = second.getBoundingClientRect();\n  return a.right > b.left && a.left < b.right && a.bottom > b.top && a.top < b.bottom;\n}\n\nfunction step() {\n  x = x + 20;\n  hero.style.left = x + \"px\";\n  if (caught === false && touching(hero, coin)) {\n    caught = true;\n    score = score + 1;\n    scoreText.textContent = score;\n    coin.style.display = \"none\";\n  }\n}\n\ndocument.querySelector(\"#right\").addEventListener(\"click\", step);\ndocument.addEventListener(\"keydown\", function (event) {\n  if (event.key === \"ArrowRight\") {\n    step();\n  }\n});\n"
    }
  },
  {
    "track": "practice",
    "course": "igry-dvizhenie",
    "slug": "zvuk-v-igre",
    "number": 5,
    "title": "Звук в игре",
    "goal": "Монетка зазвенит, когда её соберут.",
    "newTerms": [
      "js-audio"
    ],
    "explanation": [
      "Звуковые эффекты делают игру живой: звон монетки, сигнал победы или короткий звук промаха сразу подсказывают игроку, что произошло.",
      "В JavaScript звук готовят один раз командой const ding = new Audio(\"zvuki/moneta.wav\");. Файл zvuki/moneta.wav лежит в библиотеке студии, рядом с другими эффектами: pobeda.wav, oshibka.wav и dozhd.wav.",
      "Когда игрок нажимает на монетку, мы сначала перематываем запись в начало (ding.currentTime = 0;), а потом запускаем её командой ding.play();. Перемотка нужна, чтобы при быстрых кликах звон начинался заново, не дожидаясь конца прошлого."
    ],
    "steps": [
      "Приготовь звук: const ding = new Audio(\"zvuki/moneta.wav\");",
      "В обработчике перемотай: ding.currentTime = 0;",
      "И включи: ding.play();"
    ],
    "hints": [
      "В начале скрипта приготовь объект звука: const ding = new Audio(\"zvuki/moneta.wav\");",
      "Внутри обработчика клика по #coin добавь две строки: ding.currentTime = 0; и ding.play();"
    ],
    "focusFile": "js",
    "checks": [
      {
        "kind": "source",
        "file": "js",
        "pattern": "zvuki/(moneta|pobeda|oshibka|dozhd)\\.wav",
        "message": "Звук взят из библиотеки",
        "fix": "new Audio(\"zvuki/moneta.wav\")"
      },
      {
        "kind": "scenario",
        "steps": [
          {
            "click": "#coin",
            "times": 2
          },
          {
            "played": 2
          },
          {
            "expect": {
              "selector": "#coins",
              "equals": "2"
            }
          }
        ],
        "message": "Звук включается на каждое нажатие",
        "fix": "Внутри обработчика напиши ding.play();"
      },
      {
        "kind": "noErrors",
        "message": "В консоли нет ошибок",
        "fix": "Открой консоль: там номер строки. Проверь кавычки, скобки и имена."
      }
    ],
    "learned": [
      "new Audio(\"…\") готовит звук.",
      "play() включает его.",
      "currentTime = 0 перематывает к началу, чтобы звук повторился сразу."
    ],
    "practice": [
      {
        "kind": "choice",
        "question": "Зачем перед ding.play() пишут строку ding.currentTime = 0;?",
        "options": [
          "Чтобы перемотать звук в начало и он сработал сразу при быстром повторном клике",
          "Чтобы выключить громкость звука",
          "Чтобы удалить файл звука из памяти"
        ],
        "correct": 0,
        "explain": "Если игрок кликает быстро, звук ещё не успел доиграть до конца. Сброс currentTime на 0 сразу перезапускает его с начала."
      },
      {
        "kind": "fill",
        "prompt": "Допиши метод, который запускает подготовленный звук.",
        "before": "ding.",
        "after": "();",
        "answers": [
          "play"
        ],
        "explain": "Метод play() включает воспроизведение объекта Audio."
      },
      {
        "kind": "order",
        "prompt": "Собери код, который готовит звук монетки и включает его по нажатию.",
        "lines": [
          "const ding = new Audio(\"zvuki/moneta.wav\");",
          "document.querySelector(\"#coin\").addEventListener(\"click\", function () {",
          "  ding.currentTime = 0;",
          "  ding.play();",
          "});"
        ],
        "explain": "Объект Audio создаём заранее, а в обработчике клика перематываем к началу и вызываем play()."
      }
    ],
    "quiz": [
      {
        "question": "Какая команда готовит звуковой файл в JavaScript?",
        "options": [
          "new Audio(\"zvuki/moneta.wav\")",
          "document.createAudio(\"zvuki/moneta.wav\")",
          "playSound(\"zvuki/moneta.wav\")"
        ],
        "correct": 0,
        "explain": "Конструктор new Audio(\"путь\") создаёт объект звука, которым можно управлять из кода."
      },
      {
        "question": "Что делает свойство ding.currentTime = 0;?",
        "options": [
          "Перематывает звук на самую первую секунду",
          "Запускает таймер на 0 миллисекунд",
          "Делает звук в два раза тише"
        ],
        "correct": 0,
        "explain": "currentTime хранит текущую секунду воспроизведения. Значение 0 возвращает звук в самое начало."
      },
      {
        "question": "Где правильно вызывать ding.play() в игре?",
        "options": [
          "Внутри обработчика действия игрока, например клика по монетке",
          "Внутри файла CSS",
          "Внутри тега <title>"
        ],
        "correct": 0,
        "explain": "Браузеры разрешают включать звук в ответ на действие игрока, а в игре он как раз нужен в момент события."
      }
    ],
    "starter": {
      "html": "<h1>Копилка</h1>\n<p>Монет: <span id=\"coins\">0</span></p>\n<button id=\"coin\">Положить монету</button>\n",
      "css": "body {\n  font-family: Verdana, sans-serif;\n  padding: 24px;\n  line-height: 1.5;\n}\n\nbutton {\n  font-size: 18px;\n  padding: 10px 18px;\n  border: none;\n  border-radius: 12px;\n  background-color: #ffb84d;\n}\n\ninput {\n  font-size: 18px;\n  padding: 8px;\n}\n",
      "js": "let coins = 0;\nconst coinsText = document.querySelector(\"#coins\");\n// Приготовь звук zvuki/moneta.wav\n\ndocument.querySelector(\"#coin\").addEventListener(\"click\", function () {\n  coins = coins + 1;\n  coinsText.textContent = coins;\n  // Включи звук с начала\n});\n"
    },
    "reference": {
      "html": "<h1>Копилка</h1>\n<p>Монет: <span id=\"coins\">0</span></p>\n<button id=\"coin\">Положить монету</button>\n",
      "css": "body {\n  font-family: Verdana, sans-serif;\n  padding: 24px;\n  line-height: 1.5;\n}\n\nbutton {\n  font-size: 18px;\n  padding: 10px 18px;\n  border: none;\n  border-radius: 12px;\n  background-color: #ffb84d;\n}\n\ninput {\n  font-size: 18px;\n  padding: 8px;\n}\n",
      "js": "let coins = 0;\nconst coinsText = document.querySelector(\"#coins\");\nconst ding = new Audio(\"zvuki/moneta.wav\");\n\ndocument.querySelector(\"#coin\").addEventListener(\"click\", function () {\n  coins = coins + 1;\n  coinsText.textContent = coins;\n  ding.currentTime = 0;\n  ding.play();\n});\n"
    }
  },
  {
    "track": "practice",
    "course": "igry-dvizhenie",
    "slug": "holst",
    "number": 6,
    "title": "Рисуем кодом: canvas",
    "goal": "Ты нарисуешь героя из фигур одними командами.",
    "newTerms": [
      "html-canvas",
      "js-canvas"
    ],
    "explanation": [
      "До этого мы двигали готовые элементы HTML. Но в браузере есть особый тег <canvas> — настоящий цифровой холст, на котором JavaScript может рисовать фигуры, узоры и целые игровые миры.",
      "Чтобы начать рисовать на холсте, берём «кисть» — контекст рисования: const pen = picture.getContext(\"2d\");. Цвет кисти задаётся свойством pen.fillStyle, например \"tomato\" или \"gold\".",
      "Прямоугольник рисуют одной командой pen.fillRect(x, y, ширина, высота). А для круга используют три шага: pen.beginPath() начинает новую фигуру, pen.arc(x, y, радиус, 0, Math.PI * 2) обводит полный круг, а pen.fill() закрашивает его выбранным цветом."
    ],
    "steps": [
      "Выбери цвет: pen.fillStyle = \"tomato\"; и нарисуй тело: pen.fillRect(100, 80, 100, 80);",
      "Нарисуй голову: pen.beginPath(); pen.arc(150, 50, 30, 0, Math.PI * 2); pen.fill();",
      "Добавь глаза или шляпу другим цветом."
    ],
    "hints": [
      "Выбери цвет и нарисуй тело прямоугольником: pen.fillStyle = \"tomato\"; pen.fillRect(100, 80, 100, 80);",
      "Поменяй цвет и нарисуй голову кругом: pen.fillStyle = \"gold\"; pen.beginPath(); pen.arc(150, 50, 30, 0, Math.PI * 2); pen.fill(); — а затем добавь глаза или шляпу третьим цветом."
    ],
    "focusFile": "js",
    "checks": [
      {
        "kind": "source",
        "file": "js",
        "pattern": "fillRect\\(",
        "message": "Есть прямоугольник",
        "fix": "pen.fillRect(100, 80, 100, 80);"
      },
      {
        "kind": "source",
        "file": "js",
        "pattern": "\\.arc\\([^]*?\\.fill\\(\\)",
        "message": "Есть круг",
        "fix": "beginPath(), потом arc(…), потом fill()."
      },
      {
        "kind": "source",
        "file": "js",
        "pattern": "fillStyle\\s*=",
        "minMatches": 2,
        "message": "Использованы два цвета",
        "fix": "Перед новой фигурой поменяй pen.fillStyle."
      },
      {
        "kind": "canvasPainted",
        "selector": "#picture",
        "minPixels": 3000,
        "message": "Рисунок виден на холсте",
        "fix": "Проверь, что фигуры попали в холст 300 на 200."
      },
      {
        "kind": "noErrors",
        "message": "В консоли нет ошибок",
        "fix": "Открой консоль: там номер строки. Проверь кавычки, скобки и имена."
      }
    ],
    "learned": [
      "canvas — холст, getContext(\"2d\") — кисть.",
      "fillStyle — цвет, fillRect(x, y, ширина, высота) — прямоугольник.",
      "arc(x, y, радиус, 0, Math.PI * 2) и fill() — круг."
    ],
    "practice": [
      {
        "kind": "choice",
        "question": "Что обозначают четыре числа в команде pen.fillRect(100, 80, 100, 80)?",
        "options": [
          "Координаты x и y левого верхнего угла, затем ширину и высоту",
          "Четыре разных цвета заливки",
          "Координаты четырёх кругов"
        ],
        "correct": 0,
        "explain": "fillRect(x, y, width, height) сначала ставит угол прямоугольника в точку (x, y), а потом задаёт его размеры."
      },
      {
        "kind": "fill",
        "prompt": "Допиши название метода, который закрашивает нарисованный через arc() круг.",
        "before": "pen.",
        "after": "();",
        "answers": [
          "fill"
        ],
        "explain": "Команда arc() только намечает контур круга, а pen.fill() заливает его текущим цветом fillStyle."
      },
      {
        "kind": "order",
        "prompt": "Собери команды, чтобы нарисовать жёлтый круг на холсте.",
        "lines": [
          "pen.fillStyle = \"gold\";",
          "pen.beginPath();",
          "pen.arc(150, 50, 30, 0, Math.PI * 2);",
          "pen.fill();"
        ],
        "explain": "Сначала выбираем цвет, начинаем новый контур, задаём окружность и закрашиваем её."
      }
    ],
    "quiz": [
      {
        "question": "Что делает строка const pen = picture.getContext(\"2d\");?",
        "options": [
          "Даёт инструмент («кисть») для плоского рисования на элементе <canvas>",
          "Загружает картинку из интернета",
          "Очищает всю HTML-страницу"
        ],
        "correct": 0,
        "explain": "getContext(\"2d\") возвращает объект с командами рисования: fillRect, arc, fillStyle и другими."
      },
      {
        "question": "Почему в pen.arc(150, 50, 30, 0, Math.PI * 2) пишут Math.PI * 2?",
        "options": [
          "Это полный оборот в радианах, чтобы получился замкнутый круг",
          "Это толщина линии в пикселях",
          "Это номер слоя на холсте"
        ],
        "correct": 0,
        "explain": "Углы в arc() измеряются в радианах: 0 — начало, а Math.PI * 2 — полный круг (360 градусов)."
      },
      {
        "question": "Что нужно сделать перед новой фигурой, чтобы она стала другого цвета?",
        "options": [
          "Присвоить новое значение свойству pen.fillStyle",
          "Создать второй тег <canvas>",
          "Перезагрузить страницу"
        ],
        "correct": 0,
        "explain": "Все следующие фигуры рисуются текущим цветом из pen.fillStyle, пока ты не поменяешь его снова."
      }
    ],
    "starter": {
      "html": "<h1>Мой герой</h1>\n<canvas id=\"picture\" width=\"300\" height=\"200\">Здесь рисунок героя</canvas>\n",
      "css": "canvas {\n  border: 2px solid #1b2440;\n}\n",
      "js": "const picture = document.querySelector(\"#picture\");\nconst pen = picture.getContext(\"2d\");\n// Нарисуй героя: прямоугольник, круг и ещё одну фигуру\n"
    },
    "reference": {
      "html": "<h1>Мой герой</h1>\n<canvas id=\"picture\" width=\"300\" height=\"200\">Здесь рисунок героя</canvas>\n",
      "css": "canvas {\n  border: 2px solid #1b2440;\n}\n",
      "js": "const picture = document.querySelector(\"#picture\");\nconst pen = picture.getContext(\"2d\");\n\npen.fillStyle = \"tomato\";\npen.fillRect(100, 80, 100, 80);\n\npen.fillStyle = \"gold\";\npen.beginPath();\npen.arc(150, 50, 30, 0, Math.PI * 2);\npen.fill();\n\npen.fillStyle = \"black\";\npen.fillRect(138, 42, 6, 6);\npen.fillRect(156, 42, 6, 6);\n"
    }
  },
  {
    "track": "practice",
    "course": "igry-dvizhenie",
    "slug": "lovec-monet",
    "number": 7,
    "title": "Проект: ловец монет",
    "goal": "Монеты падают сверху, а ты ловишь их корзинкой.",
    "newTerms": [],
    "explanation": [
      "Пора собрать настоящую аркаду из всего, что ты уже умеешь! В игре «Ловец монет» есть состояние (очки, жизни, координаты), движение по таймеру, управление корзинкой и проверка столкновений.",
      "В стартовом коде уже готовы корзинка, её управление кнопками и стрелками, функция touching и функция newCoin(), которая возвращает монету наверх в случайное место по горизонтали.",
      "Твоя задача — оживить функцию tick(): опускать монету вниз на 5 пикселей, проверять, поймала ли её корзинка (тогда +1 очко и newCoin()), и проверять промах, когда coinY > 200 (тогда −1 жизнь и newCoin()). Как только жизней останется 0, останавливай таймер командой clearInterval(timer) и пиши в message «Игра окончена»."
    ],
    "steps": [
      "В tick опусти монету: coinY = coinY + 5; и поставь coin.style.top.",
      "Если touching(basket, coin) — прибавь очко, покажи его и вызови newCoin();",
      "Если coinY больше 200 — отними жизнь, покажи её и вызови newCoin();",
      "Когда жизней 0, останови игру: clearInterval(timer); и напиши в message «Игра окончена»."
    ],
    "hints": [
      "В начале tick() опусти монету: coinY = coinY + 5; coin.style.top = coinY + \"px\"; затем проверь if (touching(basket, coin)) { score = score + 1; scoreText.textContent = score; newCoin(); } else if (coinY > 200) { lives = lives - 1; livesText.textContent = lives; newCoin(); }",
      "В конце tick() добавь проверку проигрыша: if (lives === 0) { clearInterval(timer); message.textContent = \"Игра окончена\"; }"
    ],
    "focusFile": "js",
    "checks": [
      {
        "kind": "scenario",
        "steps": [
          {
            "wait": 1100
          },
          {
            "expect": {
              "selector": "#score",
              "matches": "^[1-9]"
            }
          }
        ],
        "message": "Пойманная монета даёт очко",
        "fix": "В tick: if (touching(basket, coin)) { … newCoin(); }",
        "layout": true
      },
      {
        "kind": "scenario",
        "steps": [
          {
            "key": "ArrowRight",
            "times": 9
          },
          {
            "expect": {
              "selector": "#basket",
              "style": {
                "property": "left",
                "equals": "240px"
              }
            }
          },
          {
            "wait": 4800
          },
          {
            "expect": {
              "selector": "#lives",
              "matches": "^[0-2]$"
            }
          }
        ],
        "message": "За промах уходит жизнь",
        "fix": "Если coinY > 200: lives = lives - 1; и newCoin();",
        "layout": true
      },
      {
        "kind": "source",
        "file": "js",
        "pattern": "clearInterval\\(",
        "message": "Игра останавливается",
        "fix": "Когда lives === 0, вызови clearInterval(timer);"
      },
      {
        "kind": "noErrors",
        "message": "В консоли нет ошибок",
        "fix": "Открой консоль: там номер строки. Проверь кавычки, скобки и имена."
      }
    ],
    "learned": [
      "Игра — это состояние, движение, управление и столкновения.",
      "Случайное место делает каждую попытку новой.",
      "clearInterval останавливает игру."
    ],
    "practice": [
      {
        "kind": "choice",
        "question": "Зачем в конце игры вызывают clearInterval(timer);?",
        "options": [
          "Чтобы остановить игровой цикл и монеты больше не падали",
          "Чтобы обнулить количество набранных очков",
          "Чтобы ускорить падение монет"
        ],
        "correct": 0,
        "explain": "clearInterval останавливает таймер, созданный через setInterval, и игра замирает."
      },
      {
        "kind": "fill",
        "prompt": "Допиши вызов функции, которая запускает новую монету сверху в случайном месте.",
        "before": "score = score + 1;\nscoreText.textContent = score;\n",
        "after": "();",
        "answers": [
          "newCoin"
        ],
        "explain": "После поимки или промаха вызываем newCoin(), чтобы монета появилась сверху заново."
      },
      {
        "kind": "order",
        "prompt": "Собери проверку окончания игры, когда жизни дошли до нуля.",
        "lines": [
          "if (lives === 0) {",
          "  clearInterval(timer);",
          "  message.textContent = \"Игра окончена\";",
          "}"
        ],
        "explain": "Когда lives равно 0, сначала останавливаем таймер, а затем выводим игроку сообщение."
      }
    ],
    "quiz": [
      {
        "question": "Почему в tick() между поимкой и промахом используют else if?",
        "options": [
          "Чтобы за один шаг монета либо засчиталась пойманной, либо считалась упущенной, но не сразу оба варианта",
          "Потому что обычный if нельзя писать внутри функции",
          "Чтобы отнимать по две жизни за один промах"
        ],
        "correct": 0,
        "explain": "Если корзинка поймала монету у самого низа, else if не даст одновременно отнять жизнь."
      },
      {
        "question": "Что делает выражение Math.floor(Math.random() * 280) в функции newCoin()?",
        "options": [
          "Выбирает случайное целое число от 0 до 279 для новой координаты монеты",
          "Всегда ставит монету ровно по центру поля",
          "Считает, сколько монет уже поймал игрок"
        ],
        "correct": 0,
        "explain": "Случайная горизонтальная координата делает каждую новую монету неожиданной, и играть интереснее."
      },
      {
        "question": "Что случится, если при lives === 0 не вызвать clearInterval(timer)?",
        "options": [
          "Монеты продолжат падать, а жизни уйдут в минус",
          "Корзинка исчезнет со страницы",
          "Браузер сам закроет вкладку"
        ],
        "correct": 0,
        "explain": "Таймер работает бесконечно, пока его явно не остановить командой clearInterval(timer)."
      }
    ],
    "starter": {
      "html": "<h1>Ловец монет</h1>\n<p>Очки: <span id=\"score\">0</span> Жизни: <span id=\"lives\">3</span></p>\n<div id=\"field\">\n  <div id=\"coin\"></div>\n  <div id=\"basket\"></div>\n</div>\n<button id=\"left\">Влево</button>\n<button id=\"right\">Вправо</button>\n<p id=\"message\"></p>\n",
      "css": "body {\n  font-family: Verdana, sans-serif;\n  padding: 16px;\n}\n\n#field {\n  position: relative;\n  width: 300px;\n  height: 200px;\n  background-color: #dff1ff;\n}\n\n#coin {\n  position: absolute;\n  left: 140px;\n  top: 0;\n  width: 20px;\n  height: 20px;\n  border-radius: 50%;\n  background-color: gold;\n}\n\n#basket {\n  position: absolute;\n  left: 120px;\n  top: 180px;\n  width: 60px;\n  height: 20px;\n  background-color: sienna;\n}\n",
      "js": "const coin = document.querySelector(\"#coin\");\nconst basket = document.querySelector(\"#basket\");\nconst scoreText = document.querySelector(\"#score\");\nconst livesText = document.querySelector(\"#lives\");\nconst message = document.querySelector(\"#message\");\nlet basketX = 120;\nlet coinY = 0;\nlet score = 0;\nlet lives = 3;\n\nfunction touching(first, second) {\n  const a = first.getBoundingClientRect();\n  const b = second.getBoundingClientRect();\n  return a.right > b.left && a.left < b.right && a.bottom > b.top && a.top < b.bottom;\n}\n\nfunction newCoin() {\n  coinY = 0;\n  coin.style.top = \"0px\";\n  coin.style.left = Math.floor(Math.random() * 280) + \"px\";\n}\n\nfunction move(step) {\n  basketX = Math.max(0, Math.min(240, basketX + step));\n  basket.style.left = basketX + \"px\";\n}\n\ndocument.querySelector(\"#left\").addEventListener(\"click\", function () { move(-30); });\ndocument.querySelector(\"#right\").addEventListener(\"click\", function () { move(30); });\ndocument.addEventListener(\"keydown\", function (event) {\n  if (event.key === \"ArrowLeft\") { move(-30); }\n  if (event.key === \"ArrowRight\") { move(30); }\n});\n\nfunction tick() {\n  // Падение, поимка, промах, конец игры\n}\n\nconst timer = setInterval(tick, 20);\n"
    },
    "reference": {
      "html": "<h1>Ловец монет</h1>\n<p>Очки: <span id=\"score\">0</span> Жизни: <span id=\"lives\">3</span></p>\n<div id=\"field\">\n  <div id=\"coin\"></div>\n  <div id=\"basket\"></div>\n</div>\n<button id=\"left\">Влево</button>\n<button id=\"right\">Вправо</button>\n<p id=\"message\"></p>\n",
      "css": "body {\n  font-family: Verdana, sans-serif;\n  padding: 16px;\n}\n\n#field {\n  position: relative;\n  width: 300px;\n  height: 200px;\n  background-color: #dff1ff;\n}\n\n#coin {\n  position: absolute;\n  left: 140px;\n  top: 0;\n  width: 20px;\n  height: 20px;\n  border-radius: 50%;\n  background-color: gold;\n}\n\n#basket {\n  position: absolute;\n  left: 120px;\n  top: 180px;\n  width: 60px;\n  height: 20px;\n  background-color: sienna;\n}\n",
      "js": "const coin = document.querySelector(\"#coin\");\nconst basket = document.querySelector(\"#basket\");\nconst scoreText = document.querySelector(\"#score\");\nconst livesText = document.querySelector(\"#lives\");\nconst message = document.querySelector(\"#message\");\nlet basketX = 120;\nlet coinY = 0;\nlet score = 0;\nlet lives = 3;\n\nfunction touching(first, second) {\n  const a = first.getBoundingClientRect();\n  const b = second.getBoundingClientRect();\n  return a.right > b.left && a.left < b.right && a.bottom > b.top && a.top < b.bottom;\n}\n\nfunction newCoin() {\n  coinY = 0;\n  coin.style.top = \"0px\";\n  coin.style.left = Math.floor(Math.random() * 280) + \"px\";\n}\n\nfunction move(step) {\n  basketX = Math.max(0, Math.min(240, basketX + step));\n  basket.style.left = basketX + \"px\";\n}\n\ndocument.querySelector(\"#left\").addEventListener(\"click\", function () { move(-30); });\ndocument.querySelector(\"#right\").addEventListener(\"click\", function () { move(30); });\ndocument.addEventListener(\"keydown\", function (event) {\n  if (event.key === \"ArrowLeft\") { move(-30); }\n  if (event.key === \"ArrowRight\") { move(30); }\n});\n\nfunction tick() {\n  coinY = coinY + 5;\n  coin.style.top = coinY + \"px\";\n  if (touching(basket, coin)) {\n    score = score + 1;\n    scoreText.textContent = score;\n    newCoin();\n  } else if (coinY > 200) {\n    lives = lives - 1;\n    livesText.textContent = lives;\n    newCoin();\n  }\n  if (lives === 0) {\n    clearInterval(timer);\n    message.textContent = \"Игра окончена\";\n  }\n}\n\nconst timer = setInterval(tick, 20);\n"
    }
  },
  {
    "track": "practice",
    "course": "igry-dvizhenie",
    "slug": "igra-istoriya",
    "number": 8,
    "title": "Финал: игра-история",
    "goal": "Ты напишешь историю, где выбор меняет конец.",
    "newTerms": [],
    "explanation": [
      "Игры бывают не только про скорость, но и про сюжет! В текстовой игре-истории игрок читает сцену, смотрит на картинку и нажимает одну из кнопок выбора — от этого зависит концовка.",
      "Чтобы не писать отдельный код для каждой сцены, все сцены удобно хранить в одном объекте scenes: у каждой есть свой ключ (start, endA, endB), текст и путь к картинке с описанием alt.",
      "Тогда одна общая функция show(name) сможет показать любую сцену: она берёт const scene = scenes[name], меняет текст через text.textContent = scene.text и обновляет картинку через picture.setAttribute(\"src\", scene.src) и picture.setAttribute(\"alt\", scene.alt)."
    ],
    "steps": [
      "Придумай три сцены: начало и два конца. Запиши их в scenes.",
      "Напиши функцию show(name): она ставит текст, src и alt картинки.",
      "Кнопка #a ведёт в один конец, #b — в другой, #again — в начало."
    ],
    "hints": [
      "Добавь в объект scenes две концовки endA и endB — у каждой поля text, src (из библиотеки kartinki/*.svg) и alt, а в HTML поменяй заголовок, текст и подписи кнопок #a и #b.",
      "Напиши функцию show(name), которая берёт const scene = scenes[name], обновляет text.textContent, picture.setAttribute(\"src\", scene.src) и picture.setAttribute(\"alt\", scene.alt), и повесь клики на #a → show(\"endA\"), #b → show(\"endB\"), #again → show(\"start\")."
    ],
    "focusFile": "js",
    "checks": [
      {
        "kind": "text",
        "selector": "#text",
        "minLength": 20,
        "notEquals": [
          "Напиши начало истории"
        ],
        "message": "У истории есть начало",
        "fix": "Напиши начало в абзаце #text и в сцене start."
      },
      {
        "kind": "clickChangesText",
        "click": "#a",
        "watch": "#text",
        "message": "Первый выбор меняет историю",
        "fix": "По кнопке #a вызови show(\"endA\");"
      },
      {
        "kind": "clickChangesText",
        "click": "#b",
        "watch": "#text",
        "message": "Второй выбор ведёт к другому концу",
        "fix": "По кнопке #b вызови show(\"endB\"); текст концов разный."
      },
      {
        "kind": "clickChangesText",
        "click": "#again",
        "watch": "#text",
        "message": "Историю можно начать сначала",
        "fix": "По кнопке #again вызови show(\"start\");"
      },
      {
        "kind": "source",
        "file": "js",
        "pattern": "setAttribute\\(\\s*[\"']alt[\"']|\\.alt\\s*=",
        "message": "У картинки меняется описание",
        "fix": "Меняй alt вместе с src."
      },
      {
        "kind": "noErrors",
        "message": "В консоли нет ошибок",
        "fix": "Открой консоль: там номер строки. Проверь кавычки, скобки и имена."
      }
    ],
    "learned": [
      "Историю удобно хранить в объекте: у каждой сцены текст и картинка.",
      "Одна функция показывает любую сцену.",
      "setAttribute меняет картинку и её описание."
    ],
    "practice": [
      {
        "kind": "choice",
        "question": "Зачем хранить все сцены истории в одном объекте scenes?",
        "options": [
          "Чтобы одна функция show(name) могла переключать любую сцену по её имени",
          "Чтобы браузер сам придумал продолжение сказки",
          "Чтобы запретить игроку нажимать кнопку «Сначала»"
        ],
        "correct": 0,
        "explain": "Объект хранит данные всех сцен в одном месте, а функция show(name) берёт нужную сцену по ключу scenes[name]."
      },
      {
        "kind": "fill",
        "prompt": "Допиши метод, который меняет атрибут картинки (например, src или alt).",
        "before": "picture.",
        "after": "(\"src\", scene.src);",
        "answers": [
          "setAttribute"
        ],
        "explain": "Метод setAttribute(имя, значение) обновляет любой атрибут HTML-элемента прямо из JavaScript."
      },
      {
        "kind": "order",
        "prompt": "Собери функцию show(name), которая переключает сцену истории.",
        "lines": [
          "function show(name) {",
          "  const scene = scenes[name];",
          "  text.textContent = scene.text;",
          "  picture.setAttribute(\"src\", scene.src);",
          "  picture.setAttribute(\"alt\", scene.alt);",
          "}"
        ],
        "explain": "Сначала находим нужную сцену в объекте scenes, затем обновляем текст, файл картинки и её описание alt."
      }
    ],
    "quiz": [
      {
        "question": "Зачем при смене картинки обновлять не только src, но и alt?",
        "options": [
          "Чтобы описание картинки всегда соответствовало новой сцене",
          "Без alt картинка не сможет загрузиться в браузере",
          "Атрибут alt отвечает за размер картинки в пикселях"
        ],
        "correct": 0,
        "explain": "Описание alt читают программы экранного доступа и видят люди, если картинка не загрузилась — оно должно совпадать с новой сценой."
      },
      {
        "question": "Что вернёт выражение scenes[name], если в функцию show передали \"endA\"?",
        "options": [
          "Объект сцены endA с её полями text, src и alt",
          "Слово \"endA\" заглавными буквами",
          "Список всех кнопок на странице"
        ],
        "correct": 0,
        "explain": "Квадратные скобки позволяют достать свойство объекта по имени, которое лежит в переменной name."
      },
      {
        "question": "Какую сцену нужно передать в show(…), когда игрок нажимает кнопку «Сначала» (#again)?",
        "options": [
          "show(\"start\")",
          "show(\"endA\")",
          "show(\"endB\")"
        ],
        "correct": 0,
        "explain": "Кнопка «Сначала» возвращает историю к начальной сцене start, чтобы игрок мог попробовать другой выбор."
      }
    ],
    "starter": {
      "html": "<h1>Моя история</h1>\n<img id=\"picture\" src=\"kartinki/dom.svg\" alt=\"Дом у леса\">\n<p id=\"text\">Напиши начало истории</p>\n<button id=\"a\">Первый выбор</button>\n<button id=\"b\">Второй выбор</button>\n<button id=\"again\">Сначала</button>\n",
      "css": "body {\n  font-family: Verdana, sans-serif;\n  padding: 24px;\n  line-height: 1.5;\n}\n\nbutton {\n  font-size: 18px;\n  padding: 10px 18px;\n  border: none;\n  border-radius: 12px;\n  background-color: #ffb84d;\n}\n\ninput {\n  font-size: 18px;\n  padding: 8px;\n}\n\nimg {\n  width: 140px;\n}\n",
      "js": "const picture = document.querySelector(\"#picture\");\nconst text = document.querySelector(\"#text\");\n\nconst scenes = {\n  start: { text: \"Напиши начало истории\", src: \"kartinki/dom.svg\", alt: \"Дом у леса\" },\n  // Добавь сцены endA и endB\n};\n\n// Напиши функцию show(name) и обработчики трёх кнопок\n"
    },
    "reference": {
      "html": "<h1>Кью и пропавшая звезда</h1>\n<img id=\"picture\" src=\"kartinki/dom.svg\" alt=\"Дом у леса\">\n<p id=\"text\">Кью вышел из дома: с неба пропала звезда. Куда пойти?</p>\n<button id=\"a\">Построить ракету</button>\n<button id=\"b\">Спросить кота</button>\n<button id=\"again\">Сначала</button>\n",
      "css": "body {\n  font-family: Verdana, sans-serif;\n  padding: 24px;\n  line-height: 1.5;\n}\n\nbutton {\n  font-size: 18px;\n  padding: 10px 18px;\n  border: none;\n  border-radius: 12px;\n  background-color: #ffb84d;\n}\n\ninput {\n  font-size: 18px;\n  padding: 8px;\n}\n\nimg {\n  width: 140px;\n}\n",
      "js": "const picture = document.querySelector(\"#picture\");\nconst text = document.querySelector(\"#text\");\n\nconst scenes = {\n  start: { text: \"Кью вышел из дома: с неба пропала звезда. Куда пойти?\", src: \"kartinki/dom.svg\", alt: \"Дом у леса\" },\n  endA: { text: \"Кью взлетел и нашёл звезду за облаком!\", src: \"kartinki/raketa.svg\", alt: \"Ракета в небе\" },\n  endB: { text: \"Кот играл со звездой, как с мячиком. Теперь они друзья.\", src: \"kartinki/kot.svg\", alt: \"Довольный кот\" },\n};\n\nfunction show(name) {\n  const scene = scenes[name];\n  text.textContent = scene.text;\n  picture.setAttribute(\"src\", scene.src);\n  picture.setAttribute(\"alt\", scene.alt);\n}\n\ndocument.querySelector(\"#a\").addEventListener(\"click\", function () {\n  show(\"endA\");\n});\ndocument.querySelector(\"#b\").addEventListener(\"click\", function () {\n  show(\"endB\");\n});\ndocument.querySelector(\"#again\").addEventListener(\"click\", function () {\n  show(\"start\");\n});\n"
    }
  }
];
