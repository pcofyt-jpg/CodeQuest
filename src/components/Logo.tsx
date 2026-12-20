import { artSrc } from "@/lib/art";

/** Знак: 3D-лисёнок CodeQuest и мягкое округлое название. */
export function Logo({ size = "md" }: { size?: "md" | "lg" }) {
  const big = size === "lg";
  const px = big ? 40 : 32;
  return (
    <span className="flex items-center gap-2">
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src={artSrc("fox-header.webp")} alt="" width={px} height={px} className="h-9 w-9 object-contain sm:h-10 sm:w-10" />
      <span className={`logo-wordmark font-sans font-extrabold tracking-tight text-[#2e1e14] ${big ? "text-[26px]" : "text-lg"}`}>
        CodeQuest
      </span>
    </span>
  );
}
