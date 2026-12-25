import { describe, expect, it } from "vitest";
import { resolveLibrarySounds, soundDataUri, sounds } from "@/content/sounds";
import { buildStandaloneHtml } from "@/lib/export/site";
import { buildPreviewDocument } from "./buildDocument";
import { splitPages, wrapPages } from "./pages";
import { analyzeStructure } from "./structureHints";

const two = "<main><h1>А</h1></main>\n<!-- страница: obo-mne.html -->\n<main><h1>Б</h1></main>\n";

describe("несколько страниц", () => {
  it("одна страница не меняется", () => {
    expect(wrapPages("<h1>Привет</h1>")).toBe("<h1>Привет</h1>");
  });
  it("делит по строке-разделителю и не сдвигает строки", () => {
    expect(splitPages(two).map((p) => p.name)).toEqual(["index.html", "obo-mne.html"]);
    expect(wrapPages(two).split("\n")).toHaveLength(two.split("\n").length);
  });
  it("у каждой страницы свой main — это не ошибка", () => {
    expect(analyzeStructure({ html: two, css: "", js: "" })).toEqual([]);
  });
});

describe("звуки", () => {
  it("адрес из библиотеки превращается в data, чужой не трогаем", () => {
    expect(sounds.map((s) => s.name)).toEqual(["moneta", "pobeda", "oshibka", "dozhd"]);
    expect(sounds.some((s) => s.name === "melodiya")).toBe(false);
    for (const s of sounds) expect(soundDataUri(s)).toMatch(/^data:audio\/wav;base64,UklGR/);
    expect(resolveLibrarySounds('src="zvuki/moneta.wav"')).toContain("data:audio/wav");
    expect(resolveLibrarySounds('src="zvuki/dozhd.wav"')).toContain("data:audio/wav");
    expect(resolveLibrarySounds('src="zvuki/melodiya.wav"')).toBe('src="zvuki/melodiya.wav"');
    expect(resolveLibrarySounds('src="zvuki/net.wav"')).toBe('src="zvuki/net.wav"');
  });
});

describe("память сайта и имя вкладки", () => {
  it("начальное значение localStorage попадает в документ", () => {
    const built = buildPreviewDocument({ html: "", css: "", js: "" }, { token: "t", storage: { record: "7" } });
    expect(built.html).toContain('"storage":{"record":"7"}');
  });
  it("title ребёнка заменяет имя проекта и остаётся один", () => {
    const html = buildStandaloneHtml("Проект", { html: "<title>Кухня</title>\n<h1>Кухня</h1>", css: "", js: "" });
    expect(html.match(/<title>/g)).toHaveLength(1);
    expect(html).toContain("<title>Кухня</title>");
  });
});

describe("класс, который добавляет код", () => {
  it("не считается лишним правилом CSS", () => {
    const files = { html: "<p>а</p>", css: ".dark { color: white; }", js: 'document.body.classList.toggle("dark");' };
    expect(analyzeStructure(files)).toEqual([]);
    expect(analyzeStructure({ ...files, js: "" })).toHaveLength(1);
  });
});
