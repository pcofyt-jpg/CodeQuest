import { artSrc } from "@/lib/art";

const ART_FILE: Record<string, string> = {
  start: "start.webp",
  "pervyj-sajt": "pervyj-sajt.webp",
  struktura: "struktura.webp",
  "zadachnik-1": "zadachnik-1.webp",
  "nastoyashchij-sajt": "nastoyashchij-sajt.webp",
  "zadachnik-2": "zadachnik-2.webp",
  obrazec: "obrazec.webp",
  python: "python.webp",
  kiber: "kiber.webp",
  igry: "igry.webp",
  "pro-verstka": "pro-verstka.webp",
  proekty: "proekty.webp",
};

/** 3D-иконка курса или проектов. */
export function CourseArt({ courseId, className = "" }: { courseId: string; className?: string }) {
  const file = ART_FILE[courseId] ?? "start.webp";
  return (
    // eslint-disable-next-line @next/next/no-img-element
    <img
      src={artSrc(file)}
      alt=""
      className={`h-[68px] w-[68px] object-contain max-[340px]:h-[60px] max-[340px]:w-[60px] sm:h-[84px] sm:w-[84px] ${className}`}
    />
  );
}
