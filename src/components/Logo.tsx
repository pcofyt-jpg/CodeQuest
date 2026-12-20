/** Знак: лисёнок CodeQuest — тёплый рыжий, без внешних картинок. */
export function Logo({ size = "md" }: { size?: "md" | "lg" }) {
  const big = size === "lg";
  const px = big ? 40 : 32;
  return (
    <span className="flex items-center gap-2">
      <svg width={px} height={px} viewBox="0 0 64 64" aria-hidden="true">
        <defs>
          <linearGradient id="cq-fox-fur" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#ffb15a" />
            <stop offset="100%" stopColor="#f28c28" />
          </linearGradient>
        </defs>
        <ellipse cx="32" cy="56" rx="16" ry="4" fill="#e8c9a0" opacity="0.55" />
        <path d="M14 28 C10 10 22 8 26 22 Z" fill="#f28c28" />
        <path d="M50 28 C54 10 42 8 38 22 Z" fill="#f28c28" />
        <path d="M16 26 C14 14 22 13 25 23 Z" fill="#ffe7c2" />
        <path d="M48 26 C50 14 42 13 39 23 Z" fill="#ffe7c2" />
        <circle cx="32" cy="34" r="18" fill="url(#cq-fox-fur)" />
        <ellipse cx="32" cy="40" rx="11" ry="9" fill="#fff6ea" />
        <circle cx="25" cy="32" r="3.1" fill="#3b2416" />
        <circle cx="39" cy="32" r="3.1" fill="#3b2416" />
        <circle cx="26" cy="31" r="1" fill="#fff8ee" />
        <circle cx="40" cy="31" r="1" fill="#fff8ee" />
        <ellipse cx="32" cy="39" rx="2.4" ry="1.8" fill="#3b2416" />
        <path d="M28 43 Q32 46 36 43" fill="none" stroke="#3b2416" strokeWidth="1.4" strokeLinecap="round" />
      </svg>
      <span className={`logo-wordmark font-sans font-extrabold tracking-tight text-ink ${big ? "text-[26px]" : "text-lg"}`}>CodeQuest</span>
    </span>
  );
}
