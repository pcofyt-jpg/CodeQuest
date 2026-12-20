import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import manifest from "./manifest";

function pngSize(path: string): { width: number; height: number; colorType: number } {
  const file = readFileSync(path);
  expect(file.subarray(0, 8).equals(Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a])), path).toBe(true);
  return {
    width: file.readUInt32BE(16),
    height: file.readUInt32BE(20),
    colorType: file[25]!,
  };
}

describe("манифест и иконки для экрана «Домой»", () => {
  it("манифест открывает сайт как приложение на русском", () => {
    const data = manifest();
    expect(data.name).toBe("CodeQuest");
    expect(data.short_name).toBe("CodeQuest");
    expect(data.lang).toBe("ru");
    expect(data.start_url).toBe("/");
    expect(data.scope).toBe("/");
    expect(data.display).toBe("standalone");
    expect(data.background_color).toBe("#FFF8EE");
    expect(data.theme_color).toBe("#FFF8EE");
    expect(data.icons).toEqual(
      expect.arrayContaining([
        expect.objectContaining({ src: "/icons/icon-192.png", sizes: "192x192", type: "image/png" }),
        expect.objectContaining({ src: "/icons/icon-512.png", sizes: "512x512", type: "image/png" }),
        expect.objectContaining({
          src: "/icons/icon-512-maskable.png",
          sizes: "512x512",
          type: "image/png",
          purpose: "maskable",
        }),
      ]),
    );
  });

  it("PNG-иконки нужного размера лежат в public и без прозрачности", () => {
    const apple = pngSize("public/apple-touch-icon.png");
    expect(apple).toEqual({ width: 180, height: 180, colorType: 2 });

    const icon192 = pngSize("public/icons/icon-192.png");
    expect(icon192).toEqual({ width: 192, height: 192, colorType: 2 });

    const icon512 = pngSize("public/icons/icon-512.png");
    expect(icon512).toEqual({ width: 512, height: 512, colorType: 2 });

    const maskable = pngSize("public/icons/icon-512-maskable.png");
    expect(maskable).toEqual({ width: 512, height: 512, colorType: 2 });
  });
});
