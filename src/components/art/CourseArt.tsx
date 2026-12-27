import { artSrc } from "@/lib/art";

const ART_FILE: Record<string, string> = {
  start: "start.webp",
  "pervyj-sajt": "pervyj-sajt.webp",
  struktura: "struktura.webp",
  "zadachnik-1": "zadachnik-1.webp",
  "nastoyashchij-sajt": "nastoyashchij-sajt.webp",
  "zadachnik-2": "zadachnik-2.webp",
  "zadachnik-3": "zadachnik-2.webp",
  "py-zadachnik": "zadachnik-1.webp",
  obrazec: "obrazec.webp",
  python: "python.webp",
  "python-2": "python.webp",
  web: "pervyj-sajt.webp",
  kiber: "kiber.webp",
  nejroseti: "python.webp",
  "py-oshibki": "python.webp",
  "py-funkcii": "python.webp",
  "py-dannye": "python.webp",
  "py-proekt": "python.webp",
  igry: "igry.webp",
  "pro-verstka": "pro-verstka.webp",
  "js-spiski": "js-spiski.webp",
  stranicy: "stranicy.webp",
  "igry-dvizhenie": "igry-dvizhenie.webp",
  internet: "stranicy.webp",
  ekzameny: "pervyj-sajt.webp",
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
      className={`h-[64px] w-[64px] object-contain max-[360px]:h-[52px] max-[360px]:w-[52px] sm:h-[84px] sm:w-[84px] ${className}`}
    />
  );
}
