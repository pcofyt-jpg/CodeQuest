import { artSrc } from "@/lib/art";

/** 3D-лисёнок за ноутбуком для главной карточки. */
export function FoxHero({ className = "" }: { className?: string }) {
  return (
    // eslint-disable-next-line @next/next/no-img-element
    <img
      src={artSrc("fox-hero.webp")}
      alt="Лисёнок CodeQuest за ноутбуком"
      className={`object-contain ${className}`}
    />
  );
}
