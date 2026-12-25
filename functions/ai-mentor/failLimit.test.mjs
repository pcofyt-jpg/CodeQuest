import { describe, expect, it, vi } from "vitest";
import { createMemoryFailStore, createYdbFailStore, FAIL_LIMIT, hashLimitKey } from "./failLimit.js";

describe("счётчик неверных попыток", () => {
  it("блокирует после порога и снимает блок после окна", async () => {
    let now = 1_000;
    const store = createMemoryFailStore(() => now);
    const key = hashLimitKey("203.0.113.10");
    for (let i = 0; i < FAIL_LIMIT.maxAttempts - 1; i++) {
      expect(await store.recordFailure(key, now)).toBe(false);
    }
    expect(await store.recordFailure(key, now)).toBe(true);
    expect(await store.isBlocked(key, now)).toBe(true);
    now += FAIL_LIMIT.windowMs + 1;
    expect(await store.isBlocked(key, now)).toBe(false);
  });

  it("YDB-хранилище читает и пишет через Document API без живых ключей", async () => {
    const rows = new Map();
    const fetchFn = vi.fn(async (_url, init) => {
      const target = init.headers["X-Amz-Target"];
      const body = JSON.parse(init.body);
      expect(init.headers.Authorization).toBe("Bearer test-iam-token");
      if (target.endsWith("GetItem")) {
        const item = rows.get(body.Key.id.S);
        return { ok: true, json: async () => (item ? { Item: item } : {}) };
      }
      if (target.endsWith("PutItem")) {
        rows.set(body.Item.id.S, body.Item);
        return { ok: true, json: async () => ({}) };
      }
      if (target.endsWith("DeleteItem")) {
        rows.delete(body.Key.id.S);
        return { ok: true, json: async () => ({}) };
      }
      return { ok: false, status: 400, json: async () => ({}) };
    });
    const store = createYdbFailStore({
      endpoint: "https://docapi.example.test/db",
      table: "mentor_fail_attempts",
      token: "test-iam-token",
      fetchFn,
      nowFn: () => 5_000,
    });
    const key = hashLimitKey("test-ip");
    expect(await store.isBlocked(key)).toBe(false);
    for (let i = 0; i < FAIL_LIMIT.maxAttempts; i++) await store.recordFailure(key);
    expect(await store.isBlocked(key)).toBe(true);
    await store.reset(key);
    expect(await store.isBlocked(key)).toBe(false);
  });
});
