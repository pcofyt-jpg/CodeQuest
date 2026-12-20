/**
 * Сертификат в стиле игры: «LEVEL UP!», навыки как разблокированные значки, профиль игрока,
 * шкала опыта и медаль контрольной миссии. Рисуется на холсте A4 (альбомная ориентация):
 * все размеры в единицах cqw, поэтому сертификат одинаково выглядит на экране любой ширины и при печати.
 */

/** Размер в макетных пикселях (холст 1123 px — ширина A4 при 96 dpi) → доля ширины сертификата. */
const u = (px: number) => `${(px / 11.23).toFixed(3)}cqw`;

const C = {
  bg: "#fff8ee",
  panel: "#fffdf8",
  cyan: "#1d4e89",
  mint: "#1f7a4d",
  lime: "#1f7a4d",
  sun: "#8a3e08",
  ink: "#2e1e14",
  muted: "#5c4738",
};

/** Значок навыка по ключевым словам: навыки курсов написаны обычным текстом. */
const ICONS: [RegExp, string][] = [
  [/HTML|тег/i, "🧱"],
  [/CSS|оформл|цвет/i, "🎨"],
  [/JavaScript|кнопк/i, "⚡\uFE0F"],
  [/переменн|данн|массив/i, "🧰"],
  [/ошибк|консол/i, "🐞"],
  [/каркас|порядк/i, "🏗️"],
  [/родител|дет/i, "🌳"],
  [/\bid\b|class/i, "🏷️"],
  [/техническ|задани/i, "📋"],
  [/списк|меню|ссылк/i, "🧭"],
  [/картинк/i, "🖼️"],
  [/flexbox|ряд/i, "🧩"],
  [/телефон/i, "📱"],
  [/с нуля|план/i, "🚀"],
  [/Python/i, "🐍"],
  [/робот/i, "🤖"],
  [/игр/i, "🎮"],
  [/if|услови|решени/i, "🔀"],
  [/таймер|ввод|клавиатур/i, "⏱️"],
  [/функци/i, "⚙️"],
  [/хакер/i, "🕵️"],
  [/шифр/i, "🔐"],
  [/пароль|хеш/i, "🔑"],
  [/фишинг/i, "🎣"],
  [/Grid|сетк/i, "🔲"],
  [/position|sticky/i, "📌"],
  [/анимац/i, "✨"],
  [/форм|таблиц/i, "📝"],
  [/доступн/i, "🤝"],
  [/сообщени|счита/i, "💬"],
];
const iconFor = (skill: string) => ICONS.find(([re]) => re.test(skill))?.[1] ?? "⭐";
const RING = [C.cyan, "#8a3e08", C.lime, C.mint, "#eb7b1a", "#5b4b9a"];

const capitalize = (s: string) => s.charAt(0).toUpperCase() + s.slice(1);

type Props = {
  name: string;
  courseTitle: string;
  lessons: number;
  skills: string[];
  date: string;
  control?: { correct: number; total: number };
};

export function QuestCertificate({ name, courseTitle, lessons, skills, date, control }: Props) {
  const many = skills.length > 5;
  return (
    <article
      aria-label="Сертификат"
      className="quest-cert relative w-full overflow-hidden [container-type:inline-size]"
      style={{ aspectRatio: "297 / 210", background: C.bg, color: C.ink, borderRadius: u(18) }}
    >
      <div className="absolute inset-0" style={{ background: `radial-gradient(ellipse at 50% 30%, #fff0d4 0%, ${C.bg} 65%)` }} />
      <Pixels />

      {/* Неоновая рамка-окно */}
      <div
        className="absolute"
        style={{
          inset: u(22),
          bottom: u(44),
          border: `${u(3)} solid ${C.cyan}`,
          borderRadius: u(30),
          boxShadow: `0 0 ${u(10)} rgba(29,78,137,.18)`,
        }}
      />
      <WindowBar />

      <Code style={{ left: u(52), top: u(70) }} lines={["if (quest.completed) {", "  celebrate();", "}"]} />
      <Code style={{ left: u(52), bottom: u(76) }} lines={["while (curious) {", "  learn();", "}"]} />

      {/* Шапка */}
      <div className="absolute inset-x-0 flex flex-col items-center" style={{ top: u(40) }}>
        <div className="flex items-center" style={{ gap: u(10) }}>
          <QBot size={42} />
          <span className="font-display font-extrabold" style={{ fontSize: u(30) }}>
            CodeQuest
          </span>
        </div>
        <p
          className="font-display font-black leading-none"
          style={{
            marginTop: u(10),
            fontSize: u(92),
            letterSpacing: "-0.02em",
            background: `linear-gradient(180deg, #eb7b1a 0%, #c45f0a 55%, #8a3e08 100%)`,
            WebkitBackgroundClip: "text",
            backgroundClip: "text",
            color: "transparent",
            filter: `drop-shadow(0 ${u(2)} 0 #fff6e6)`,
          }}
        >
          LEVEL UP!
        </p>
        <p className="font-display font-bold uppercase" style={{ marginTop: u(10), fontSize: u(21), color: C.sun }}>
          Сертификат прохождения квеста
        </p>
      </div>

      {/* Основная колонка */}
      <div className="absolute flex flex-col items-center" style={{ left: u(60), width: u(745), top: u(262) }}>
        <h1
          className="font-display w-full truncate text-center font-extrabold leading-tight"
          style={{ fontSize: u(name.length > 22 ? 36 : 46), color: C.ink }}
        >
          {name}
        </h1>
        <p
          className="font-bold uppercase"
          style={{
            marginTop: u(10),
            padding: `${u(7)} ${u(26)}`,
            fontSize: u(17),
            border: `${u(2.5)} solid ${C.cyan}`,
            borderRadius: u(999),
            background: C.panel,
          }}
        >
          Курс: <span style={{ color: C.sun }}>«{courseTitle}»</span> · Уровней пройдено:{" "}
          <span style={{ color: C.lime }}>{lessons}</span>
        </p>

        <section
          className="relative w-full"
          style={{
            marginTop: u(24),
            padding: `${u(22)} ${u(14)} ${u(14)}`,
            border: `${u(2)} solid #efe2ce`,
            borderRadius: u(20),
            background: C.panel,
          }}
        >
          <h2
            className="absolute left-1/2 -translate-x-1/2 font-bold whitespace-nowrap uppercase"
            style={{ top: u(-13), padding: `0 ${u(14)}`, fontSize: u(17), background: C.bg }}
          >
            Разблокированные навыки
          </h2>
          <ul className="flex justify-center" style={{ gap: u(many ? 6 : 12) }}>
            {skills.map((s, i) => (
              <li key={s} className="flex flex-1 flex-col items-center text-center" style={{ maxWidth: u(150) }}>
                <span
                  aria-hidden="true"
                  className="flex items-center justify-center rounded-full"
                  style={{
                    width: u(many ? 78 : 86),
                    height: u(many ? 78 : 86),
                    fontSize: u(many ? 36 : 40),
                    border: `${u(4)} solid ${RING[i % RING.length]}`,
                    boxShadow: `0 0 ${u(8)} rgba(235,123,26,.18)`,
                    background: "radial-gradient(circle at 35% 30%, #fff6e6, #fffdf8)",
                  }}
                >
                  {iconFor(s)}
                </span>
                <span className="font-bold" style={{ marginTop: u(8), fontSize: u(14), color: C.lime }}>
                  ✓ Готово!
                </span>
                <span className="font-semibold leading-snug" style={{ marginTop: u(3), fontSize: u(many ? 12.5 : 13.5) }}>
                  {capitalize(s)}
                </span>
              </li>
            ))}
          </ul>
        </section>
      </div>

      {/* Профиль игрока */}
      <div className="absolute flex flex-col items-center" style={{ right: u(52), width: u(230), top: u(240) }}>
        <p className="font-bold uppercase" style={{ fontSize: u(16) }}>
          Профиль игрока
        </p>
        <div
          className="relative w-full overflow-hidden"
          style={{
            marginTop: u(6),
            height: u(150),
            border: `${u(2)} solid #efe2ce`,
            borderRadius: u(16),
            background: "linear-gradient(180deg, #fff6e6, #fffdf8)",
          }}
        >
          <div className="absolute" style={{ left: u(12), top: u(14), width: u(46), height: u(5), background: C.lime, borderRadius: u(4) }} />
          <div className="absolute" style={{ left: u(12), top: u(26), width: u(70), height: u(5), background: "#e8d8c0", borderRadius: u(4) }} />
          <div className="absolute" style={{ left: u(12), top: u(38), width: u(34), height: u(5), background: "#e8d8c0", borderRadius: u(4) }} />
          <div className="absolute left-1/2 -translate-x-1/2" style={{ bottom: u(-8) }}>
            <QBot size={140} waving />
          </div>
        </div>
        <div
          className="w-full"
          style={{
            marginTop: u(16),
            height: u(18),
            padding: u(3),
            border: `${u(2.5)} solid ${C.cyan}`,
            borderRadius: u(999),
            boxShadow: "none",
          }}
        >
          <div className="h-full w-full" style={{ borderRadius: u(999), background: `linear-gradient(90deg, ${C.lime}, ${C.mint})` }} />
        </div>
        <p className="font-bold uppercase" style={{ marginTop: u(6), fontSize: u(14), color: C.cyan }}>
          Опыт: 100% · максимум
        </p>
        <Medal control={control} />
      </div>

      {/* Низ */}
      <div className="absolute inset-x-0 flex flex-col items-center" style={{ bottom: u(56) }}>
        <p className="font-bold" style={{ fontSize: u(19), color: C.cyan }}>
          {date}
        </p>
        <p
          className="font-display font-extrabold uppercase"
          style={{
            marginTop: u(8),
            padding: `${u(9)} ${u(30)}`,
            fontSize: u(21),
            color: "#ffffff",
            borderRadius: u(14),
            background: "#eb7b1a",
            boxShadow: `0 ${u(4)} 0 #dc6e10`,
          }}
        >
          Миссия выполнена!
        </p>
      </div>
      <p className="absolute inset-x-0 text-center" style={{ bottom: u(14), fontSize: u(12), color: C.muted }}>
        Документ о прохождении курса в учебной студии CodeQuest, а не государственный документ об образовании.
      </p>
    </article>
  );
}

function Code({ lines, style }: { lines: string[]; style: React.CSSProperties }) {
  return (
    <pre aria-hidden="true" className="absolute font-mono leading-snug" style={{ ...style, fontSize: u(15), color: "#1d4e89" }}>
      {lines.map((l, i) => (
        <span key={i} className="block">
          {l.split(/(if|while|\(|\)|\{|\})/).map((part, j) =>
            part === "if" || part === "while" ? (
              <span key={j} style={{ color: "#5b4b9a" }}>
                {part}
              </span>
            ) : /[(){}]/.test(part) ? (
              <span key={j} style={{ color: C.ink }}>
                {part}
              </span>
            ) : (
              part
            ),
          )}
        </span>
      ))}
    </pre>
  );
}

function WindowBar() {
  return (
    <>
      <div
        aria-hidden="true"
        className="absolute flex items-center"
        style={{
          left: u(56),
          top: u(12),
          gap: u(5),
          padding: `${u(6)} ${u(12)}`,
          border: `${u(2.5)} solid ${C.cyan}`,
          borderRadius: u(12),
          background: C.bg,
          boxShadow: "none",
        }}
      >
        <span style={{ fontSize: u(15) }}>⭐</span>
        {[1, 1, 1, 1, 1].map((_, i) => (
          <span key={i} style={{ width: u(13), height: u(13), borderRadius: u(3), background: C.lime }} />
        ))}
      </div>
      <div
        aria-hidden="true"
        className="absolute flex"
        style={{
          right: u(56),
          top: u(12),
          gap: u(6),
          padding: `${u(6)} ${u(10)}`,
          border: `${u(2.5)} solid ${C.cyan}`,
          borderRadius: u(12),
          background: C.bg,
          boxShadow: "none",
        }}
      >
        {["#3ddc6c", C.sun, "#ff5d6c"].map((c) => (
          <span key={c} style={{ width: u(18), height: u(18), borderRadius: u(5), background: c }} />
        ))}
      </div>
    </>
  );
}

/** Пиксельные россыпи и звёздочки по фону. */
function Pixels() {
  const dots: [number, number, number, string][] = [
    [80, 330, 10, "#f0d9b4"], [100, 350, 10, "#f0d9b4"], [70, 372, 10, "#e8d8c0"], [120, 300, 8, "#e8d8c0"],
    [150, 380, 8, "#f0d9b4"], [985, 225, 8, C.lime], [1000, 240, 8, C.lime], [1015, 210, 8, "#1f7a4d"],
    [1040, 120, 8, C.lime], [1052, 132, 8, "#1f7a4d"], [520, 690, 9, "#f0d9b4"], [540, 705, 9, "#e8d8c0"],
    [610, 700, 9, "#f0d9b4"],
  ];
  const stars: [number, number, number, string][] = [
    [110, 250, 22, C.sun], [250, 395, 20, C.sun], [890, 95, 22, C.sun], [930, 210, 18, C.lime],
    [395, 95, 18, C.cyan], [30, 470, 22, C.cyan],
  ];
  return (
    <div aria-hidden="true" className="absolute inset-0">
      {dots.map(([x, y, s, c], i) => (
        <span key={i} className="absolute" style={{ left: u(x), top: u(y), width: u(s), height: u(s), background: c }} />
      ))}
      {stars.map(([x, y, s, c], i) => (
        <span key={i} className="absolute leading-none" style={{ left: u(x), top: u(y), fontSize: u(s), color: c, textShadow: `0 0 ${u(8)} ${c}` }}>
          ✦
        </span>
      ))}
    </div>
  );
}

/** Робот Кью — талисман студии (тот же, что в логотипе), крупно и машет рукой. */
function QBot({ size, waving = false }: { size: number; waving?: boolean }) {
  return (
    <svg aria-hidden="true" viewBox="0 0 100 100" style={{ width: u(size), height: u(size), overflow: "visible" }}>
      {waving && (
        <>
          <rect x="22" y="70" width="56" height="34" rx="14" fill="#f28c28" />
          <rect x="38" y="78" width="24" height="14" rx="4" fill="#fff6e6" />
          <circle cx="44" cy="85" r="2.5" fill={C.lime} />
          <circle cx="56" cy="85" r="2.5" fill={C.cyan} />
        </>
      )}
      <rect x="14" y="20" width="72" height="56" rx="20" fill={C.mint} />
      <rect x="22" y="29" width="56" height="38" rx="14" fill="#fff0d4" />
      <ellipse cx="38" cy="45" rx="6" ry="8" fill={C.cyan} />
      <ellipse cx="62" cy="45" rx="6" ry="8" fill={C.cyan} />
      <path d="M41 58 Q50 64 59 58" stroke={C.cyan} strokeWidth="3.5" strokeLinecap="round" fill="none" />
      <path d="M50 20 V8" stroke={C.mint} strokeWidth="5" />
      <circle cx="50" cy="7" r="6" fill={C.sun} />
      {waving && (
        <>
          <path d="M26 84 Q2 80 -2 56" stroke="#f28c28" strokeWidth="9" strokeLinecap="round" fill="none" />
          <circle cx="-3" cy="50" r="7.5" fill="#fff6e6" />
        </>
      )}
    </svg>
  );
}

/** Медаль: если есть результат контрольной миссии — пишем его. */
function Medal({ control }: { control?: { correct: number; total: number } }) {
  return (
    <div className="relative" style={{ marginTop: u(10), width: u(150), height: u(150) }}>
      <svg aria-hidden="true" viewBox="0 0 120 120" className="absolute inset-0 h-full w-full">
        <path d="M38 70 L22 116 L40 106 L50 120 L60 78Z" fill="#f2a516" />
        <path d="M82 70 L98 116 L80 106 L70 120 L60 78Z" fill="#f2a516" />
        <circle cx="60" cy="54" r="46" fill="#ffc83d" />
        <circle cx="60" cy="54" r="38" fill="#ffd95e" stroke="#f2a516" strokeWidth="3" strokeDasharray="4 3" />
      </svg>
      <p
        className="absolute flex flex-col items-center justify-center text-center font-display font-extrabold uppercase leading-tight"
        style={{ left: u(25), right: u(25), top: u(22), height: u(80), color: "#7a3d00", transform: "rotate(-8deg)", fontSize: u(12.5) }}
      >
        {control ? (
          <>
            Контрольная
            <span style={{ fontSize: u(24) }}>
              {control.correct}/{control.total}
            </span>
          </>
        ) : (
          <>Квест пройден!</>
        )}
      </p>
    </div>
  );
}
