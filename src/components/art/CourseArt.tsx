/** Мягкие локальные иллюстрации курсов: градиенты и тени без внешних файлов. */
export function CourseArt({ courseId }: { courseId: string }) {
  const common = "h-14 w-14 shrink-0";
  switch (courseId) {
    case "start":
      return (
        <svg className={common} viewBox="0 0 80 80" aria-hidden="true">
          <ellipse cx="40" cy="70" rx="22" ry="5" fill="#c9b08a" opacity="0.35" />
          <rect x="16" y="18" width="48" height="42" rx="8" fill="#fff8ee" stroke="#e2c39a" />
          <path d="M24 30 H56 M24 40 H50 M24 50 H44" stroke="#f28c28" strokeWidth="3" strokeLinecap="round" />
        </svg>
      );
    case "pervyj-sajt":
      return (
        <svg className={common} viewBox="0 0 80 80" aria-hidden="true">
          <ellipse cx="42" cy="70" rx="24" ry="5" fill="#9ec9b0" opacity="0.4" />
          <rect x="12" y="16" width="56" height="44" rx="10" fill="#f7fffb" stroke="#b7dcc6" />
          <rect x="12" y="16" width="56" height="12" rx="10" fill="#7dceb0" />
          <circle cx="20" cy="22" r="2" fill="#ff8a8a" />
          <circle cx="27" cy="22" r="2" fill="#ffd36a" />
          <circle cx="34" cy="22" r="2" fill="#7ddea0" />
          <rect x="20" y="36" width="28" height="4" rx="2" fill="#f3a0c0" />
          <rect x="20" y="44" width="36" height="4" rx="2" fill="#7eb6ea" />
          <rect x="20" y="52" width="22" height="4" rx="2" fill="#8ed4a8" />
        </svg>
      );
    case "struktura":
      return (
        <svg className={common} viewBox="0 0 80 80" aria-hidden="true">
          <ellipse cx="40" cy="70" rx="22" ry="5" fill="#c9b08a" opacity="0.35" />
          <rect x="14" y="18" width="52" height="40" rx="8" fill="#fff4e4" stroke="#e2c39a" />
          <rect x="22" y="28" width="36" height="8" rx="3" fill="#f28c28" />
          <rect x="22" y="40" width="16" height="10" rx="3" fill="#7eb6ea" />
          <rect x="42" y="40" width="16" height="10" rx="3" fill="#8ed4a8" />
        </svg>
      );
    case "zadachnik-1":
    case "zadachnik-2":
      return (
        <svg className={common} viewBox="0 0 80 80" aria-hidden="true">
          <ellipse cx="40" cy="70" rx="22" ry="5" fill="#c9b08a" opacity="0.35" />
          <rect x="20" y="14" width="40" height="50" rx="8" fill="#fffdf8" stroke="#e2c39a" />
          <path d="M30 30 L36 36 L50 22" fill="none" stroke="#1f7a4d" strokeWidth="3.5" strokeLinecap="round" />
          <path d="M30 46 H50 M30 54 H44" stroke="#d4b48a" strokeWidth="3" strokeLinecap="round" />
        </svg>
      );
    case "nastoyashchij-sajt":
      return (
        <svg className={common} viewBox="0 0 80 80" aria-hidden="true">
          <ellipse cx="40" cy="70" rx="22" ry="5" fill="#9bb8d4" opacity="0.4" />
          <rect x="14" y="18" width="52" height="42" rx="8" fill="#f4f9ff" stroke="#b7d0ea" />
          <rect x="20" y="26" width="40" height="8" rx="3" fill="#7eb6ea" />
          <rect x="20" y="38" width="18" height="14" rx="3" fill="#f3a0c0" />
          <rect x="42" y="38" width="18" height="14" rx="3" fill="#8ed4a8" />
        </svg>
      );
    case "obrazec":
      return (
        <svg className={common} viewBox="0 0 80 80" aria-hidden="true">
          <ellipse cx="40" cy="70" rx="22" ry="5" fill="#c9b08a" opacity="0.35" />
          <rect x="16" y="18" width="48" height="40" rx="8" fill="#fff8ee" stroke="#e2c39a" />
          <circle cx="32" cy="36" r="8" fill="#f28c28" />
          <path d="M20 52 L34 40 L44 48 L52 38 L60 52 Z" fill="#7eb6ea" />
        </svg>
      );
    case "python":
      return (
        <svg className={common} viewBox="0 0 80 80" aria-hidden="true">
          <ellipse cx="40" cy="70" rx="22" ry="5" fill="#b7a8d4" opacity="0.4" />
          <rect x="18" y="24" width="44" height="34" rx="16" fill="#f7f4ff" stroke="#cfc3ea" />
          <circle cx="32" cy="40" r="5" fill="#3b2416" />
          <circle cx="48" cy="40" r="5" fill="#3b2416" />
          <circle cx="33.5" cy="38.5" r="1.6" fill="#fff" />
          <circle cx="49.5" cy="38.5" r="1.6" fill="#fff" />
          <rect x="34" y="48" width="12" height="3" rx="1.5" fill="#7eb6ea" />
          <circle cx="40" cy="18" r="5" fill="#7eb6ea" />
          <path d="M40 23 V28" stroke="#7eb6ea" strokeWidth="3" />
        </svg>
      );
    case "kiber":
      return (
        <svg className={common} viewBox="0 0 80 80" aria-hidden="true">
          <ellipse cx="40" cy="70" rx="22" ry="5" fill="#d4a8a8" opacity="0.35" />
          <path d="M40 14 L62 24 V40 C62 54 40 66 40 66 C40 66 18 54 18 40 V24 Z" fill="#ffe8e4" stroke="#e2b0aa" />
          <path d="M32 40 L38 46 L50 32" fill="none" stroke="#b42318" strokeWidth="3.5" strokeLinecap="round" />
        </svg>
      );
    case "igry":
      return (
        <svg className={common} viewBox="0 0 80 80" aria-hidden="true">
          <ellipse cx="40" cy="70" rx="22" ry="5" fill="#d4b08a" opacity="0.35" />
          <rect x="12" y="28" width="56" height="30" rx="14" fill="#f4e9ff" stroke="#d2c0ea" />
          <rect x="24" y="40" width="12" height="4" rx="1" fill="#5c4030" />
          <rect x="28" y="36" width="4" height="12" rx="1" fill="#5c4030" />
          <circle cx="50" cy="38" r="3" fill="#f28c28" />
          <circle cx="56" cy="44" r="3" fill="#7eb6ea" />
          <circle cx="50" cy="50" r="3" fill="#8ed4a8" />
        </svg>
      );
    case "pro-verstka":
      return (
        <svg className={common} viewBox="0 0 80 80" aria-hidden="true">
          <ellipse cx="40" cy="70" rx="22" ry="5" fill="#9bb8d4" opacity="0.4" />
          <rect x="16" y="18" width="22" height="22" rx="6" fill="#7eb6ea" />
          <rect x="42" y="18" width="22" height="22" rx="6" fill="#f3a0c0" />
          <rect x="16" y="44" width="22" height="16" rx="6" fill="#8ed4a8" />
          <rect x="42" y="44" width="22" height="16" rx="6" fill="#f28c28" />
        </svg>
      );
    default:
      return (
        <svg className={common} viewBox="0 0 80 80" aria-hidden="true">
          <circle cx="40" cy="40" r="18" fill="#ffe7c2" />
        </svg>
      );
  }
}
