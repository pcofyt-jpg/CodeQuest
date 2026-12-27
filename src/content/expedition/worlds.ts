import type { RobotLevel } from "@/lib/python/prelude";

/**
 * «Экспедиция Кью»: игровой мир, где героя двигает код на Python.
 * Четыре мира по пять уровней. Мир открывается после урока, где изучили его команды,
 * поэтому игра закрепляет пройденное, а не забегает вперёд. Первый мир открыт всем.
 *
 * Карта рисуется символами:  S — старт, F — флажок, * — кристалл, # — препятствие, . — свободно.
 * Если карт несколько, одна программа должна пройти их все.
 */
export type ExpeditionLevel = {
  id: string;
  title: string;
  /** задание — одна-две фразы Кью */
  brief: string;
  maps: string[];
  start: string;
  hint: string;
  /** больше строк — нет третьей звезды (пустые строки и комментарии не считаются) */
  maxLines: number;
  /** эталон — для тестов, ребёнку не показывается */
  solution: string;
};

export type WorldTheme = "les" | "sneg" | "tuman" | "mosty";

export type ExpeditionWorld = {
  id: WorldTheme;
  title: string;
  about: string;
  /** мир открывается, когда пройден этот урок; null — открыт сразу */
  requires: string | null;
  /** команды, которые понадобятся */
  commands: { code: string; what: string }[];
  levels: ExpeditionLevel[];
};

export function parseMap(text: string): RobotLevel {
  const rows = text.trim().split("\n").map((r) => r.trim());
  const level: RobotLevel = { width: rows[0]!.length, height: rows.length, start: [0, 0], goal: [0, 0], walls: [], gems: [] };
  let starts = 0;
  let goals = 0;
  rows.forEach((row, y) => {
    if (row.length !== level.width) throw new Error(`Строки карты разной длины:\n${text}`);
    [...row].forEach((ch, x) => {
      if (ch === "S") {
        level.start = [x, y];
        starts++;
      } else if (ch === "F") {
        level.goal = [x, y];
        goals++;
      } else if (ch === "#") level.walls.push([x, y]);
      else if (ch === "*") level.gems.push([x, y]);
      else if (ch !== ".") throw new Error(`Непонятный символ «${ch}» на карте:\n${text}`);
    });
  });
  if (starts !== 1 || goals !== 1) throw new Error(`На карте нужны один старт и один флажок:\n${text}`);
  return level;
}

export const worlds: ExpeditionWorld[] = [
  {
    id: "les",
    title: "Лесная тропа",
    about: "Маяк погас: его кристаллы раскатились по свету. Кью идёт их собирать, а дорогу пишешь ты.",
    requires: null,
    commands: [
      { code: "robot.right(3)", what: "три шага вправо" },
      { code: "robot.left()", what: "один шаг влево" },
      { code: "robot.up(2)", what: "два шага вверх" },
      { code: "robot.down()", what: "один шаг вниз" },
    ],
    levels: [
      {
        id: "les-1",
        title: "Первый след",
        brief: "Флажок прямо по тропе. Измени число в скобках, чтобы Кью дошёл до него.",
        maps: ["S.*.F"],
        start: "robot.right(1)\n",
        hint: "Посчитай клетки от Кью до флажка. Свою клетку не считай.",
        maxLines: 1,
        solution: "robot.right(4)\n",
      },
      {
        id: "les-2",
        title: "Вокруг пня",
        brief: "Прямо не пройти. Обойди пни снизу и не пропусти кристалл.",
        maps: ["S#.F\n.#*.\n...."],
        start: "robot.down(2)\n",
        hint: "Вниз, потом вправо под пнями, потом вверх через кристалл.",
        maxLines: 5,
        solution: "robot.down(2)\nrobot.right(2)\nrobot.up(2)\nrobot.right()\n",
      },
      {
        id: "les-3",
        title: "Крюк за находкой",
        brief: "До флажка есть короткий путь, но кристалл лежит в стороне. Собери его по дороге.",
        maps: ["S...F\n.##..\n*...."],
        start: "",
        hint: "Начни не вправо, а вниз. От кристалла иди вправо до столбца с флажком.",
        maxLines: 3,
        solution: "robot.down(2)\nrobot.right(4)\nrobot.up(2)\n",
      },
      {
        id: "les-4",
        title: "Два берега",
        brief: "Кристаллы лежат по обе стороны от входа в низину. Иногда нужно вернуться, чтобы идти дальше.",
        maps: ["S..##F\n##.##.\n*..*.."],
        start: "",
        hint: "Спустись, сходи влево за первым кристаллом, а потом иди вправо до самого края.",
        maxLines: 5,
        solution: "robot.right(2)\nrobot.down(2)\nrobot.left(2)\nrobot.right(5)\nrobot.up(2)\n",
      },
      {
        id: "les-5",
        title: "Большая тропа",
        brief: "Последний переход через лес. Проведи пальцем по карте весь путь, а потом запиши его командами.",
        maps: ["S.#*..F\n#.#.##.\n#...#*.\n###...."],
        start: "",
        hint: "Раздели путь на две части: сначала дойди до верхнего кристалла, потом вернись вниз ко второму.",
        maxLines: 9,
        solution:
          "robot.right()\nrobot.down(2)\nrobot.right(2)\nrobot.up(2)\nrobot.down(3)\nrobot.right(2)\nrobot.up()\nrobot.right()\nrobot.up(2)\n",
      },
    ],
  },
  {
    id: "sneg",
    title: "Снежные ступени",
    about: "В горах дорога повторяется. Кью замёрзнет, если писать каждую команду отдельно, — помоги ему циклом.",
    requires: "robot-cikl",
    commands: [
      { code: "for i in range(5):", what: "повторить 5 раз то, что с отступом" },
      { code: "robot.right(2)", what: "два шага вправо" },
    ],
    levels: [
      {
        id: "sneg-1",
        title: "Подъём",
        brief: "Пять одинаковых ступеней: вправо и вверх. Уложись в три строки.",
        maps: [".....F\n.....*\n....*#\n...*##\n..*###\nS.####"],
        start: "for i in range(1):\n    robot.right()\n    robot.up()\n",
        hint: "Сами команды уже верные. Сколько раз их повторить?",
        maxLines: 3,
        solution: "for i in range(5):\n    robot.right()\n    robot.up()\n",
      },
      {
        id: "sneg-2",
        title: "Зубцы",
        brief: "Кристаллы лежат на острых пиках. Поднимись, шагни вправо, спустись, шагни вправо — и снова.",
        maps: ["*.*.*..\n.......\nS.....F"],
        start: "",
        hint: "Один зубец — четыре команды. Запиши их внутри цикла и повтори столько раз, сколько пиков с кристаллами.",
        maxLines: 5,
        solution: "for i in range(3):\n    robot.up(2)\n    robot.right()\n    robot.down(2)\n    robot.right()\n",
      },
      {
        id: "sneg-3",
        title: "Широкий спуск",
        brief: "Ступени стали шире: каждая длиной в две клетки. Найди, что повторяется.",
        maps: ["S.*......\n##..*....\n####..*..\n######..*\n########F"],
        start: "for i in range(4):\n",
        hint: "За одну ступень Кью проходит две клетки вправо и одну вниз.",
        maxLines: 3,
        solution: "for i in range(4):\n    robot.right(2)\n    robot.down()\n",
      },
      {
        id: "sneg-4",
        title: "Через вершину",
        brief: "Сначала подъём, потом спуск. Одним циклом тут не обойтись.",
        maps: ["...*...\n..*.*..\n.*.#.*.\nS.###.F"],
        start: "",
        hint: "Первый цикл — три раза вправо и вверх. Второй, без отступа от края, — три раза вправо и вниз.",
        maxLines: 6,
        solution:
          "for i in range(3):\n    robot.right()\n    robot.up()\nfor i in range(3):\n    robot.right()\n    robot.down()\n",
      },
      {
        id: "sneg-5",
        title: "Ледяное поле",
        brief: "Флажок рядом, но кристаллы замёрзли по всему полю. Пройди его змейкой, ряд за рядом.",
        maps: ["S.*.*\n*.*..\n..*.*\n*.*..\n..*.*\n*.*..\nF...."],
        start: "",
        hint: "Змейка: вправо до края, вниз, влево до края, вниз. Сколько раз её повторить?",
        maxLines: 5,
        solution: "for i in range(3):\n    robot.right(4)\n    robot.down()\n    robot.left(4)\n    robot.down()\n",
      },
    ],
  },
  {
    id: "tuman",
    title: "Туманная долина",
    about: "В тумане не видно, какой длины дорога. Одна программа должна пройти все карты уровня, поэтому считать клетки бесполезно. Зато у Кью есть датчики.",
    requires: "py-while",
    commands: [
      { code: "robot.can_right()", what: "True, если справа свободно. Есть и can_left, can_up, can_down" },
      { code: "robot.at_flag()", what: "True, если Кью стоит у флажка" },
      { code: "while robot.can_right():", what: "повторять, пока справа свободно" },
    ],
    levels: [
      {
        id: "tuman-1",
        title: "Коридор",
        brief: "Флажок стоит в конце коридора, но длина у каждой карты своя. Иди, пока справа свободно.",
        maps: ["S.*F", "S..*..F", "S*.....*F"],
        start: "robot.right(3)\n",
        hint: "Цикл while проверяет датчик перед каждым шагом. Внутри цикла — один шаг.",
        maxLines: 2,
        solution: "while robot.can_right():\n    robot.right()\n",
      },
      {
        id: "tuman-2",
        title: "До стены и вверх",
        brief: "Коридор поворачивает. Где — неизвестно, но поворот всегда у стены.",
        maps: ["###F\n###.\nS.*.", "####F#\n####*#\n####.#\n####.#\nS*...#", "#F###\n#*###\nS.###"],
        start: "while robot.can_right():\n    robot.right()\n",
        hint: "Первый цикл уже доводит до стены. Добавь под ним второй такой же, но для движения вверх.",
        maxLines: 4,
        solution: "while robot.can_right():\n    robot.right()\nwhile robot.can_up():\n    robot.up()\n",
      },
      {
        id: "tuman-3",
        title: "Развилка",
        brief: "Через три шага — развилка. На одной карте дорога идёт вверх, на другой — вниз. Пусть Кью решит сам.",
        maps: ["###F\n###*\nS*..\n####\n####", "####\n####\nS*..\n###*\n###F"],
        start: "robot.right(3)\n",
        hint: "После трёх шагов спроси датчик: if robot.can_up(): — иди вверх, else: — вниз.",
        maxLines: 5,
        solution: "robot.right(3)\nif robot.can_up():\n    robot.up(2)\nelse:\n    robot.down(2)\n",
      },
      {
        id: "tuman-4",
        title: "Лестница в тумане",
        brief: "Ступени одинаковые, а сколько их — не видно. Соедини цикл из гор с датчиком.",
        maps: ["##F#\n#.*#\nS.##", "#####F\n####.*\n###.*#\n##.*##\n#.*###\nS.####"],
        start: "while robot.can_right():\n    robot.right()\n",
        hint: "Одна ступень — это шаг вправо и шаг вверх. Обе команды должны быть внутри цикла.",
        maxLines: 3,
        solution: "while robot.can_right():\n    robot.right()\n    robot.up()\n",
      },
      {
        id: "tuman-5",
        title: "Долина целиком",
        brief: "Дорога идёт то вправо, то вниз, и на каждой карте по-своему. Двигайся, пока не увидишь флажок.",
        maps: ["S.###\n#*###\n#..*#\n###.F", "S..*#\n###.#\n###.#\n###*F", "S####\n.*###\n#.###\n#.*.F"],
        start: "while not robot.at_flag():\n    robot.right()\n",
        hint: "not значит «не»: повторять, пока Кью не у флажка. Внутри: если справа свободно — вправо, иначе — вниз.",
        maxLines: 5,
        solution: "while not robot.at_flag():\n    if robot.can_right():\n        robot.right()\n    else:\n        robot.down()\n",
      },
    ],
  },
  {
    id: "mosty",
    title: "Город мостов",
    about: "До маяка осталось пересечь город. Мосты похожи друг на друга, поэтому научи Кью своим командам.",
    requires: "py-parametr",
    commands: [
      { code: "def most():", what: "описать свою команду" },
      { code: "most()", what: "вызвать её" },
      { code: "def most(h):", what: "команда с параметром: h можно менять при вызове" },
    ],
    levels: [
      {
        id: "mosty-1",
        title: "Три одинаковых моста",
        brief: "Мост: вверх на 2, вправо на 2, вниз на 2. Опиши его один раз, а пройди три.",
        maps: [".*.*.*.\n.#.#.#.\nS#.#.#F"],
        start: "def most():\n    robot.up(2)\n\nmost()\n",
        hint: "Допиши внутрь most ещё две команды с отступом. Вызвать most() можно три раза подряд или циклом.",
        maxLines: 7,
        solution: "def most():\n    robot.up(2)\n    robot.right(2)\n    robot.down(2)\nfor i in range(3):\n    most()\n",
      },
      {
        id: "mosty-2",
        title: "Мосты разной высоты",
        brief: "Мосты похожи, но высота у каждого своя: 1, 3 и 2. Передай её в команду.",
        maps: ["...*...\n...#.*.\n.*.#.#.\nS#.#.#F"],
        start: "def most(h):\n    robot.up(h)\n    robot.right(2)\n\nmost(1)\n",
        hint: "Поднялся на h — столько же и спустись: robot.down(h). Потом вызови most с тремя разными числами.",
        maxLines: 7,
        solution: "def most(h):\n    robot.up(h)\n    robot.right(2)\n    robot.down(h)\nmost(1)\nmost(3)\nmost(2)\n",
      },
      {
        id: "mosty-3",
        title: "Повороты",
        brief: "Каждый участок — вправо и вверх, но длины разные. Напиши команду с двумя окошками: povorot(x, y).",
        maps: ["######F\n######*\n######.\n#####*.\n#####.#\n##*..*#\nS..####"],
        start: "def povorot(x, y):\n    robot.right(x)\n\npovorot(2, 1)\n",
        hint: "Внутри команды два движения: вправо на x и вверх на y. Дальше посчитай x и y для каждого участка.",
        maxLines: 6,
        solution: "def povorot(x, y):\n    robot.right(x)\n    robot.up(y)\npovorot(2, 1)\npovorot(3, 2)\npovorot(1, 3)\n",
      },
      {
        id: "mosty-4",
        title: "Лестницы города",
        brief: "Две лестницы: на три ступени и на две. Команда одна, а внутри неё — цикл.",
        maps: ["S.######\n#*.#####\n##*.####\n###*..*#\n######*.\n#######F"],
        start: "def lestnica(n):\n    robot.right()\n    robot.down()\n\nlestnica(3)\n",
        hint: "Внутри lestnica поставь for i in range(n): и сдвинь команды ещё на 4 пробела. Между лестницами — две клетки вправо.",
        maxLines: 7,
        solution:
          "def lestnica(n):\n    for i in range(n):\n        robot.right()\n        robot.down()\nlestnica(3)\nrobot.right(2)\nlestnica(2)\n",
      },
      {
        id: "mosty-5",
        title: "Маяк",
        brief: "Последний рывок в тумане. Команда idi() идёт вправо до стены, а потом вниз до стены. Повторяй её до флажка.",
        maps: ["S.*###\n##.###\n##*..#\n####.#\n####*F", "S*####\n#.####\n#.####\n#.*..#\n####*F", "S....*\n#####.\n#####*\n#####.\n#####F"],
        start: "def idi():\n    while robot.can_right():\n        robot.right()\n\nidi()\n",
        hint: "Добавь в idi второй while — для движения вниз. А вызов idi() поставь внутрь while not robot.at_flag():",
        maxLines: 7,
        solution:
          "def idi():\n    while robot.can_right():\n        robot.right()\n    while robot.can_down():\n        robot.down()\nwhile not robot.at_flag():\n    idi()\n",
      },
    ],
  },
];

export const allLevels = worlds.flatMap((w) => w.levels.map((level) => ({ world: w, level })));
export const MAX_STARS = allLevels.length * 3;
