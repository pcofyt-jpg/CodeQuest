"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

const TABS = [
  { href: "/", label: "Главная", match: (p: string) => p === "/" },
  {
    href: "/obuchenie/",
    label: "Обучение",
    match: (p: string) =>
      p.startsWith("/obuchenie") ||
      p.startsWith("/kontrolnaya") ||
      p.startsWith("/sertifikat") ||
      p.startsWith("/proverka"),
  },
  {
    href: "/praktika/",
    label: "Практика",
    match: (p: string) => p.startsWith("/praktika") || p.startsWith("/ekspediciya") || p.startsWith("/proekty") || p.startsWith("/shpargalka"),
  },
  { href: "/progress/", label: "Прогресс", match: (p: string) => p.startsWith("/progress") || p.startsWith("/vzroslomu") },
] as const;

function TabIcon({ name, active }: { name: (typeof TABS)[number]["label"]; active: boolean }) {
  const stroke = active ? "#3b2416" : "#5c4030";
  if (name === "Главная") {
    return (
      <svg width="22" height="22" viewBox="0 0 24 24" aria-hidden="true">
        <path d="M4 11.5 L12 4 L20 11.5 V20 H14 V14 H10 V20 H4 Z" fill={active ? "#3b2416" : "none"} stroke={stroke} strokeWidth="1.8" strokeLinejoin="round" />
      </svg>
    );
  }
  if (name === "Обучение") {
    return (
      <svg width="22" height="22" viewBox="0 0 24 24" aria-hidden="true">
        <path d="M5 5 H12 V19 H5 Z" fill={active ? "#f28c28" : "none"} stroke={stroke} strokeWidth="1.8" />
        <path d="M12 5 H19 V19 H12 Z" fill={active ? "#ffe7c2" : "none"} stroke={stroke} strokeWidth="1.8" />
      </svg>
    );
  }
  if (name === "Практика") {
    return (
      <svg width="22" height="22" viewBox="0 0 24 24" aria-hidden="true">
        <path d="M8 7 L3 12 L8 17" fill="none" stroke={stroke} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
        <path d="M16 7 L21 12 L16 17" fill="none" stroke={stroke} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
        <path d="M13 5 L11 19" fill="none" stroke={stroke} strokeWidth="2" strokeLinecap="round" />
      </svg>
    );
  }
  return (
    <svg width="22" height="22" viewBox="0 0 24 24" aria-hidden="true">
      <rect x="4" y="13" width="4" height="7" rx="1" fill={active ? "#3b2416" : "none"} stroke={stroke} strokeWidth="1.8" />
      <rect x="10" y="9" width="4" height="11" rx="1" fill={active ? "#3b2416" : "none"} stroke={stroke} strokeWidth="1.8" />
      <rect x="16" y="5" width="4" height="15" rx="1" fill={active ? "#3b2416" : "none"} stroke={stroke} strokeWidth="1.8" />
    </svg>
  );
}

export function BottomNav() {
  const pathname = usePathname() || "/";
  return (
    <nav
      aria-label="Основное меню"
      className="print:hidden fixed inset-x-0 bottom-0 z-40 border-t border-[#ead7be] bg-[#fffdf8]/95 pb-[env(safe-area-inset-bottom)] backdrop-blur-sm"
    >
      <ul className="mx-auto flex max-w-6xl items-stretch justify-around px-2 pt-1.5 pb-1.5">
        {TABS.map((tab) => {
          const active = tab.match(pathname);
          return (
            <li key={tab.href} className="flex min-w-0 flex-1 justify-center">
              <Link
                href={tab.href}
                aria-current={active ? "page" : undefined}
                className={`flex min-h-11 min-w-11 flex-col items-center justify-center gap-0.5 rounded-2xl px-2 py-1.5 ${
                  active ? "bg-[#ffe7c2]" : ""
                }`}
              >
                <TabIcon name={tab.label} active={active} />
                <span className="text-[12px] leading-none font-semibold text-ink">{tab.label}</span>
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
