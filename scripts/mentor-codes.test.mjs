import { describe, expect, it } from "vitest";
import { spawnSync } from "node:child_process";
import { createHash } from "node:crypto";
import { entropyBits, hash, makeCode, RANDOM_BYTES } from "./mentor-codes.mjs";

describe("генератор кодов наставника", () => {
  it("случайная часть не короче 80 бит и коды разные", () => {
    expect(RANDOM_BYTES * 8).toBeGreaterThanOrEqual(80);
    const a = makeCode();
    const b = makeCode();
    expect(a).not.toBe(b);
    expect(entropyBits(a)).toBeGreaterThanOrEqual(80);
    expect(a.length).toBeLessThanOrEqual(100);
    expect(hash(a)).toMatch(/^[0-9a-f]{64}$/);
    expect(hash(a)).toBe(createHash("sha256").update(a.trim().toLowerCase(), "utf8").digest("hex"));
  });

  it("CLI печатает коды и SHA-256 без живых секретов", () => {
    const run = spawnSync(process.execPath, ["scripts/mentor-codes.mjs", "3"], { encoding: "utf8" });
    expect(run.status).toBe(0);
    const lines = run.stdout.split("\n").map((s) => s.trim()).filter(Boolean);
    const codes = lines.filter((l) => l.startsWith("cq-"));
    expect(codes).toHaveLength(3);
    expect(new Set(codes).size).toBe(3);
    for (const code of codes) expect(entropyBits(code)).toBeGreaterThanOrEqual(80);
    const hashes = lines.at(-1).split(",");
    expect(hashes).toHaveLength(3);
    expect(hashes.every((h) => /^[0-9a-f]{64}$/.test(h))).toBe(true);
  });

  it("считает SHA-256 для переданного кода", () => {
    const sample = "cq-test-only-not-a-live-code";
    const run = spawnSync(process.execPath, ["scripts/mentor-codes.mjs", sample], { encoding: "utf8" });
    expect(run.status).toBe(0);
    expect(run.stdout.trim()).toBe(hash(sample));
  });
});
