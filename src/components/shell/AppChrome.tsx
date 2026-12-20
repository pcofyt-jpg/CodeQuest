"use client";

import { usePathname } from "next/navigation";
import { BottomNav } from "./BottomNav";
import { SiteHeader } from "./SiteHeader";

function isStudioPath(pathname: string): boolean {
  return pathname.startsWith("/learn") || pathname === "/proekt" || pathname.startsWith("/proekt/");
}

/** Светлая оболочка внешних страниц. В студии урока и проекта её нет. */
export function AppChrome({ children }: { children: React.ReactNode }) {
  const pathname = usePathname() || "/";
  if (isStudioPath(pathname)) return children;
  return (
    <div className="min-h-dvh bg-paper text-ink">
      <SiteHeader />
      <div className="pb-[calc(7.5rem+env(safe-area-inset-bottom))]">{children}</div>
      <BottomNav />
    </div>
  );
}
