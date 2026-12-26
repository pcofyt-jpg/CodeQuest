/**
 * Курсы маршрута: «Старт», курсы 1–3 и раздел Python
 * (план — docs/CURRICULUM.md). На главной они показаны честно, как «готовится».
 */
export type Course = {
  id: string;
  /** 0 — вводный курс «Старт» */
  number: number;
  title: string;
  description: string;
  status: "ready" | "soon";
  /** курс открывается, когда пройдены все уроки этого курса */
  requires?: string;
  /** чему учит курс — для сертификата */
  skills?: string[];
  /** отдельное направление (Python): показывается без номера курса */
  standalone?: boolean;
  /** цвет «планеты» на карте миссий */
  planet: string;
  /** своя подпись на карте вместо «Миссия N» */
  label?: string;
  /** шаг рекомендуемого маршрута (1, 2, 3…) */
  step?: number;
  /** пояснение для направлений вне основного маршрута */
  note?: string;
};

/** Курсы со сквозным сайтом: в них тренировки идут на чужом коде и не меняют сайт ребёнка. */
export const PROJECT_COURSES = ["pervyj-sajt", "nastoyashchij-sajt", "igry"];

/** Подпись курса на карте миссий: «СТАРТ», «МИССИЯ 1», «PYTHON». */
export function courseLabel(c: Course): string {
  if (c.label) return c.label;
  if (c.number === 0) return "Старт";
  if (c.standalone) return "Python";
  return `Миссия ${c.number}`;
}

export const courses: Course[] = [
  {
    id: "start",
    step: 1,
    planet: "#3ef2c6",
    number: 0,
    title: "Старт: с азов",
    description: "Как устроен сайт, как печатать код на клавиатуре, что такое теги и как пользоваться студией.",
    status: "ready",
  },
  {
    id: "pervyj-sajt",
    step: 2,
    planet: "#ffb84d",
    number: 1,
    title: "Первый сайт",
    description: "Свой сайт на любую тему: заголовки, цвета, карточка, кнопки и счётчик.",
    status: "ready",
    skills: [
      "размечать страницу тегами HTML",
      "оформлять страницу на CSS: цвета, отступы, карточки",
      "оживлять кнопки на JavaScript",
      "хранить данные в переменных и делать счётчики",
      "находить и исправлять ошибки по консоли",
    ],
  },
  {
    id: "struktura",
    step: 3,
    planet: "#5af78e",
    number: 12,
    label: "Практикум",
    title: "Понимаю структуру кода",
    description: "Пары тегов, порядок разделов, родитель и дети, id и class — находи и исправляй ошибки сам.",
    status: "ready",
    standalone: true,
    requires: "pervyj-sajt",
    skills: [
      "замечать и исправлять ошибки в тегах",
      "строить каркас страницы в правильном порядке",
      "понимать связь родителя и детей в HTML и CSS",
      "различать id и class в HTML, CSS и JavaScript",
      "выполнять техническое задание точно, по словам",
    ],
  },
  {
    id: "zadachnik-1",
    step: 4,
    planet: "#ffd43b",
    number: 13,
    label: "Задачник",
    title: "Задачник: первый сайт",
    description: "Короткие задачи с автопроверкой на каждую тему курса 1: теги, цвета, карточки, кнопки.",
    status: "ready",
    standalone: true,
    requires: "pervyj-sajt",
  },
  {
    id: "nastoyashchij-sajt",
    step: 5,
    planet: "#8f7cf5",
    number: 2,
    title: "Настоящий сайт",
    description: "Меню, списки, картинки, ряд карточек и версия для телефона. В конце — сайт с нуля по своему плану.",
    status: "ready",
    requires: "pervyj-sajt",
    skills: [
      "строить каркас сайта: шапка, разделы, подвал",
      "делать списки, меню и ссылки на разделы",
      "добавлять картинки с описанием",
      "раскладывать блоки в ряд на flexbox",
      "делать сайт удобным на телефоне",
      "собирать сайт с нуля по своему плану",
    ],
  },
  {
    id: "zadachnik-2",
    step: 6,
    planet: "#ffa94d",
    number: 14,
    label: "Задачник",
    title: "Задачник: настоящий сайт",
    description: "Короткие задачи на каждую тему курса 2: каркас, меню, галерея, отступы, телефон.",
    status: "ready",
    standalone: true,
    requires: "nastoyashchij-sajt",
  },
  {
    id: "obrazec",
    step: 7,
    planet: "#f783ac",
    number: 15,
    label: "По образцу",
    title: "Сверстай по образцу",
    description: "Шесть страниц по нарастающей: смотри на живой образец и сверстай такую же.",
    status: "ready",
    standalone: true,
    requires: "nastoyashchij-sajt",
  },
  {
    id: "python",
    note: "Можно начать в любой момент, лучше с 10 лет",
    planet: "#7cc4ff",
    number: 10,
    title: "Python: первые шаги",
    description: "Настоящий Python: проведи робота Кью по полю, научи программу говорить и слушать, собери игру «Угадай число».",
    status: "ready",
    standalone: true,
    skills: [
      "писать программы на настоящем Python",
      "управлять роботом командами и циклом for",
      "выводить сообщения и считать с переменными",
      "получать ввод и принимать решения с if/else",
      "делать игру с циклом while",
    ],
  },
  {
    id: "kiber",
    note: "После «Python: первые шаги»",
    planet: "#ff7a8a",
    number: 11,
    label: "Кибер",
    title: "Кибердетектив: Python глазами хакера",
    description: "Шифры, перебор, частотный анализ, пароли, хеши и фишинг — думай как хакер, чтобы защищать.",
    status: "ready",
    standalone: true,
    requires: "python",
    skills: [
      "объяснять, чем белые хакеры отличаются от чёрных",
      "шифровать и расшифровывать шифром Цезаря",
      "взламывать учебные шифры перебором и частотным анализом",
      "оценивать надёжность паролей и понимать хеши",
      "замечать фишинговые ссылки",
    ],
  },
  {
    id: "igry",
    step: 8,
    planet: "#3a3e7a",
    number: 3,
    title: "Интерактив и мини-игры",
    description: "Условия, ввод, таймер и счёт. Кликер, «угадай число», викторина — и своя игра.",
    status: "ready",
    requires: "nastoyashchij-sajt",
    skills: [
      "делать игры на JavaScript: кликер, «Угадай число», викторину",
      "задавать правила игры условиями if, else if, && и ||",
      "работать с таймером, полем ввода и клавиатурой",
      "хранить вопросы в массиве объектов и писать свои функции",
      "придумывать и собирать свою игру с нуля",
    ],
  },
  {
    id: "pro-verstka",
    step: 9,
    planet: "#748ffc",
    number: 4,
    title: "Профессиональная вёрстка",
    description: "Сетка Grid, позиционирование, переменные, плавность и анимации, формы, таблицы и доступность.",
    status: "ready",
    requires: "nastoyashchij-sajt",
    skills: [
      "раскладывать страницы сеткой CSS Grid",
      "ставить элементы точно: position и sticky",
      "использовать переменные CSS, плавность и анимации",
      "верстать формы с подписями и проверкой и таблицы",
      "делать сайт доступным для всех людей",
    ],
  },
  {
    "id": "js-spiski",
    "number": 5,
    "step": 10,
    "title": "JavaScript: списки и циклы",
    "description": "Циклы, списки и память сайта: список дел, тёмная тема, рекорд и игра на память.",
    "planet": "#20c997",
    "status": "ready",
    "requires": "igry",
    "skills": [
      "повторять действия циклом for",
      "хранить данные в списке и менять его",
      "создавать элементы страницы из кода",
      "менять вид страницы через классы",
      "сохранять данные между визитами"
    ]
  },
  {
    "id": "stranicy",
    "number": 6,
    "step": 11,
    "title": "Сайт из нескольких страниц",
    "description": "Несколько страниц с общим меню, ссылки, фон, звук и анкета.",
    "planet": "#4dabf7",
    "status": "ready",
    "requires": "nastoyashchij-sajt",
    "skills": [
      "выделять главное в тексте",
      "ставить ссылки на другие сайты",
      "делать сайт из нескольких страниц",
      "оформлять фон, звук и анкету",
      "находить спорящие правила CSS"
    ]
  },
  {
    "id": "igry-dvizhenie",
    "number": 7,
    "step": 12,
    "title": "Игры в движении",
    "description": "Герой летает сам, ловит монеты, звенит и рисуется кодом. В конце — игра-история.",
    "planet": "#ff922b",
    "status": "ready",
    "requires": "igry",
    "skills": [
      "двигать героя по таймеру",
      "управлять мышью и пальцем",
      "ловить столкновения",
      "рисовать на холсте",
      "придумывать игры и истории"
    ]
  },
  {
    id: "python-2",
    number: 16,
    standalone: true,
    title: "Python: списки, циклы и словари",
    description: "Списки, словари, случайные числа и циклы. В конце — чат-бот и приключение.",
    planet: "#9775fa",
    status: "ready",
    requires: "python",
    skills: [
      "хранить данные в списках и словарях",
      "перебирать их циклом",
      "принимать сложные решения",
      "управлять циклом через break",
      "делать чат-бота и приключение",
    ],
  },
  {
    id: "internet",
    number: 17,
    standalone: true,
    label: "Безопасность",
    title: "Умный интернет",
    description: "Личные данные, чужие картинки, проверка фактов и ошибки ИИ.",
    planet: "#f06595",
    status: "ready",
    requires: "igry-dvizhenie",
    skills: [
      "беречь личные данные",
      "уважать чужие работы",
      "проверять факты",
      "не верить ИИ на слово",
    ],
  },
  {
    id: "nejroseti",
    number: 18,
    standalone: true,
    label: "Нейросети",
    title: "Как работают нейросети",
    description: "Как модель продолжает текст, почему забывает и выдумывает и как пользоваться ею честно.",
    planet: "#4c6ef5",
    status: "ready",
    requires: "python-2",
    skills: [
      "объяснять, как LLM продолжает текст",
      "писать понятный запрос без личных данных",
      "замечать выдумки ИИ",
      "проверять ответ и учиться честно",
    ],
  },
];

export type BigCourseId = "web" | "python";

export type BigCourse = {
  id: BigCourseId;
  title: string;
  shortTitle: string;
  description: string;
  artId: string;
  tone: { bg: string; border: string };
  chapterIds: string[];
};

/** Два больших сквозных курса: от первого урока до финала по порядку. */
export const BIG_COURSES: BigCourse[] = [
  {
    id: "web",
    title: "Сайты и игры (HTML/CSS/JS)",
    shortTitle: "Сайты и игры",
    description: "От первого тега до многостраничных сайтов, мини-игр, игр в движении и умного интернета.",
    artId: "pervyj-sajt",
    tone: { bg: "#e7f5ec", border: "#c9e6d2" },
    chapterIds: [
      "start",
      "pervyj-sajt",
      "struktura",
      "zadachnik-1",
      "nastoyashchij-sajt",
      "zadachnik-2",
      "obrazec",
      "igry",
      "pro-verstka",
      "js-spiski",
      "stranicy",
      "igry-dvizhenie",
      "internet",
    ],
  },
  {
    id: "python",
    title: "Python",
    shortTitle: "Python",
    description: "От первых команд и робота до списков, словарей, чат-бота, расследований кибердетектива и нейросетей.",
    artId: "python",
    tone: { bg: "#efe6fa", border: "#d9c8f0" },
    chapterIds: ["python", "python-2", "kiber", "nejroseti"],
  },
];

export function bigCourseOfChapter(chapterId: string): BigCourse {
  return BIG_COURSES.find((b) => b.chapterIds.includes(chapterId)) ?? BIG_COURSES[0]!;
}

export function bigCourseChapters(bigId: BigCourseId): Course[] {
  const big = BIG_COURSES.find((b) => b.id === bigId) ?? BIG_COURSES[0]!;
  return big.chapterIds
    .map((id) => courses.find((c) => c.id === id))
    .filter((c): c is Course => Boolean(c && c.status === "ready"));
}
