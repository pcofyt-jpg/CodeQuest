import Link from "next/link";
import { Logo } from "@/components/Logo";

/** Чистая шапка внешних страниц: только знак и название. */
export function SiteHeader() {
  return (
    <header className="mx-auto flex w-full max-w-6xl items-center px-5 pt-[calc(1.25rem+env(safe-area-inset-top))] pb-2 sm:px-8">
      <Link
        href="/"
        aria-label="CodeQuest — на главную"
        className="flex min-h-11 min-w-11 items-center rounded-2xl"
      >
        <Logo size="lg" />
      </Link>
    </header>
  );
}
