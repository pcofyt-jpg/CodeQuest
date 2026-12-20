/** Лисёнок за ноутбуком — локальная SVG-иллюстрация для карточки продолжения урока. */
export function FoxHero({ className = "" }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 220 180" role="img" aria-label="Лисёнок CodeQuest за ноутбуком">
      <defs>
        <linearGradient id="hero-fur" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#ffb86a" />
          <stop offset="100%" stopColor="#f28c28" />
        </linearGradient>
        <linearGradient id="hero-laptop" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#f4f6f8" />
          <stop offset="100%" stopColor="#cfd6de" />
        </linearGradient>
        <filter id="hero-soft" x="-20%" y="-20%" width="140%" height="140%">
          <feDropShadow dx="0" dy="6" stdDeviation="5" floodColor="#c9843a" floodOpacity="0.28" />
        </filter>
      </defs>
      <ellipse cx="118" cy="166" rx="78" ry="10" fill="#e8c49a" opacity="0.55" />
      <g filter="url(#hero-soft)">
        <path d="M168 118 C198 112 206 86 188 78 C176 96 168 104 154 110 Z" fill="#f28c28" />
        <path d="M176 112 C196 108 200 90 188 84 C180 96 176 104 168 108 Z" fill="#ffe7c2" />
        <ellipse cx="128" cy="118" rx="46" ry="34" fill="url(#hero-fur)" />
        <ellipse cx="128" cy="128" rx="24" ry="18" fill="#fff6ea" />
        <path d="M86 62 C74 22 104 18 112 52 Z" fill="#f28c28" />
        <path d="M170 62 C182 22 152 18 144 52 Z" fill="#f28c28" />
        <path d="M92 58 C84 32 104 30 110 54 Z" fill="#ffe7c2" />
        <path d="M164 58 C172 32 152 30 146 54 Z" fill="#ffe7c2" />
        <circle cx="128" cy="78" r="40" fill="url(#hero-fur)" />
        <ellipse cx="128" cy="92" rx="24" ry="20" fill="#fff6ea" />
        <circle cx="112" cy="74" r="6.2" fill="#3b2416" />
        <circle cx="144" cy="74" r="6.2" fill="#3b2416" />
        <circle cx="114" cy="72" r="2" fill="#fff8ee" />
        <circle cx="146" cy="72" r="2" fill="#fff8ee" />
        <ellipse cx="128" cy="88" rx="5" ry="3.6" fill="#3b2416" />
        <path d="M118 96 Q128 104 138 96" fill="none" stroke="#3b2416" strokeWidth="2.2" strokeLinecap="round" />
        <ellipse cx="96" cy="128" rx="12" ry="8" fill="#f28c28" />
        <ellipse cx="160" cy="128" rx="12" ry="8" fill="#f28c28" />
      </g>
      <g filter="url(#hero-soft)">
        <rect x="28" y="108" width="92" height="58" rx="8" fill="url(#hero-laptop)" />
        <rect x="36" y="116" width="76" height="40" rx="4" fill="#dfe7ee" />
        <circle cx="74" cy="136" r="8" fill="#c5ced6" />
        <circle cx="74" cy="136" r="3.2" fill="#8b97a3" />
        <circle cx="66" cy="128" r="2.2" fill="#8b97a3" />
        <circle cx="82" cy="128" r="2.2" fill="#8b97a3" />
        <circle cx="64" cy="140" r="2.2" fill="#8b97a3" />
        <circle cx="84" cy="140" r="2.2" fill="#8b97a3" />
        <path d="M22 164 H126 L118 172 H30 Z" fill="#b7c0c8" />
      </g>
    </svg>
  );
}
