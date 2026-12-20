import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import {
  imageDataUri,
  images,
  paperWorkshopImages,
  pngImageDataUri,
  pngImagePath,
  resolveLibraryImages,
} from "./images";
import { buildPreviewDocument, PREVIEW_CSP } from "@/lib/preview/buildDocument";
import { buildStandaloneHtml } from "@/lib/export/site";

describe("библиотека картинок", () => {
  it("12 картинок с уникальными именами, корректный SVG", () => {
    expect(images).toHaveLength(12);
    expect(new Set(images.map((i) => i.name)).size).toBe(12);
    for (const img of images) {
      expect(img.svg.startsWith("<svg") && img.svg.endsWith("</svg>"), img.name).toBe(true);
      expect(imageDataUri(img)).toMatch(/^data:image\/svg\+xml;base64,/);
    }
  });

  it("подставляет картинки вместо kartinki/имя.svg, неизвестные не трогает", () => {
    const out = resolveLibraryImages('<img src="kartinki/kot.svg"> <img src="./kartinki/myach.svg"> <img src="kartinki/net-takoj.svg">');
    expect(out.match(/data:image\/svg\+xml;base64,/g)).toHaveLength(2);
    expect(out).toContain("kartinki/net-takoj.svg");
  });

  it("картинки работают в предпросмотре (CSP разрешает data:) и в скачанном сайте", () => {
    const files = { html: '<img src="kartinki/raketa.svg" alt="Ракета">', css: "", js: "" };
    const built = buildPreviewDocument(files, { token: "t" });
    expect(built.html).toContain('src="data:image/svg+xml;base64,');
    expect(built.html).toContain("img-src data:");
    expect(buildStandaloneHtml("Сайт", files)).toContain('src="data:image/svg+xml;base64,');
  });
});

describe("бумажная мастерская", () => {
  it("десять PNG совпадают с файлами в public/library/paper-workshop", () => {
    expect(paperWorkshopImages).toHaveLength(10);
    expect(new Set(paperWorkshopImages.map((i) => i.name)).size).toBe(10);
    for (const img of paperWorkshopImages) {
      const file = readFileSync(`public/library/paper-workshop/${img.name}.png`);
      expect(file.subarray(0, 8).equals(Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a])), img.name).toBe(true);
      expect(file[25], img.name).toBe(6); // IHDR color type 6 = RGBA
      const uri = pngImageDataUri(img.name);
      expect(uri.startsWith("data:image/png;base64,")).toBe(true);
      expect(Buffer.from(uri.slice("data:image/png;base64,".length), "base64").equals(file), img.name).toBe(true);
      expect(pngImagePath(img.name)).toBe(`kartinki/${img.name}.png`);
    }
  });

  it("подставляет PNG вместо kartinki/имя.png, неизвестные и внешние адреса не трогает", () => {
    const html =
      '<img src="kartinki/squishy-cat.png"> <img src="./kartinki/notebook.png"> <img src="kartinki/origami-cat.png"> <img src="kartinki/num-1.png"> <img src="kartinki/net-takoj.png"> <img src="https://example.com/x.png">';
    const out = resolveLibraryImages(html);
    expect(out.match(/data:image\/png;base64,/g)).toHaveLength(4);
    expect(out).toContain("kartinki/net-takoj.png");
    expect(out).toContain("https://example.com/x.png");
    expect(out).toContain(pngImageDataUri("squishy-cat"));
    expect(out).toContain(pngImageDataUri("notebook"));
    expect(out).toContain(pngImageDataUri("origami-cat"));
    expect(out).toContain(pngImageDataUri("num-1"));
  });

  it("все 10 PNG встраиваются в предпросмотр и скачанный сайт, CSP по-прежнему без сети", () => {
    const html = paperWorkshopImages.map((img) => `<img src="${pngImagePath(img.name)}" alt="${img.title}">`).join("\n");
    const files = { html, css: `body { background: url("kartinki/stickers.png"); }`, js: "" };
    const built = buildPreviewDocument(files, { token: "t" });
    expect(built.html.match(/data:image\/png;base64,/g)?.length).toBeGreaterThanOrEqual(11);
    expect(built.html).not.toContain("kartinki/squishy-cat.png");
    expect(built.html).toContain(PREVIEW_CSP);
    expect(PREVIEW_CSP).toContain("img-src data: blob:");
    expect(PREVIEW_CSP).not.toMatch(/img-src[^;]*https?:/);
    const standalone = buildStandaloneHtml("Сайт", files);
    for (const img of paperWorkshopImages) {
      expect(standalone).toContain(pngImageDataUri(img.name));
      expect(standalone).not.toContain(pngImagePath(img.name));
    }
  });
});
