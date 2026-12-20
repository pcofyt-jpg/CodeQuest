import type { MetadataRoute } from "next";

/** Статический экспорт (GitHub Pages) не умеет отдавать манифест как динамический route handler. */
export const dynamic = "force-static";

/** Манифест веб-приложения: «На экран Домой» открывает CodeQuest без адресной строки. */
export default function manifest(): MetadataRoute.Manifest {
  return {
    id: "/",
    name: "CodeQuest",
    short_name: "CodeQuest",
    description: "Учебная студия: дети 9–12 лет создают сайты и мини-игры на HTML, CSS и JavaScript.",
    lang: "ru",
    start_url: "/",
    scope: "/",
    display: "standalone",
    background_color: "#FFF8EE",
    theme_color: "#FFF8EE",
    icons: [
      {
        src: "/icons/icon-192.png",
        sizes: "192x192",
        type: "image/png",
        purpose: "any",
      },
      {
        src: "/icons/icon-512.png",
        sizes: "512x512",
        type: "image/png",
        purpose: "any",
      },
      {
        src: "/icons/icon-512-maskable.png",
        sizes: "512x512",
        type: "image/png",
        purpose: "maskable",
      },
    ],
  };
}
