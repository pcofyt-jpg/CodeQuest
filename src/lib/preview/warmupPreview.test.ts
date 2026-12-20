import { describe, expect, it } from "vitest";
import { buildWarmupPreview } from "./warmupPreview";
import { PREVIEW_CSP } from "./buildDocument";

describe("живой вывод разминки", () => {
  it("собирает изолированный документ с тем же CSP, без сети", () => {
    const html = buildWarmupPreview("<h2>Маяк</h2>", "html");
    expect(html).toContain(PREVIEW_CSP);
    expect(html).toContain("connect-src 'none'");
    expect(html).not.toContain("allow-same-origin");
    expect(html).toContain("<h2>Маяк</h2>");
  });
});
