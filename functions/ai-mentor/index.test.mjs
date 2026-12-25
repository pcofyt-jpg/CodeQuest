import { afterEach, describe, expect, it, vi } from "vitest";
import { createHash } from "node:crypto";
import { _resetCounters, buildMessages, cleanAnswer, createMemoryFailStore, handler } from "./index.js";
import { FAIL_LIMIT } from "./failLimit.js";

const CODE = "cq-0123456789abcdef0123456789abcdef";
let failStore = createMemoryFailStore();
const env = {
  FOLDER_ID: "b1gtestfolder",
  ACCESS_CODES_SHA256: createHash("sha256").update(CODE).digest("hex"),
  ALLOWED_ORIGINS: "https://pcofyt-jpg.github.io,http://localhost:3000",
  DAILY_LIMIT: "2",
};
const ORIGIN = "https://pcofyt-jpg.github.io";
const context = { token: { access_token: "t1.test-iam-token" } };
const files = { html: "<button id='start-button'>Старт</button>", css: "", js: 'const b = document.querySelector("#start");\nb.addEventListener("click", f);' };
const body = (extra = {}) =>
  JSON.stringify({ code: CODE, mode: "explain-error", files, error: { message: "TypeError: Cannot read properties of null", line: 2 }, ...extra });
const event = (b, method = "POST", origin = ORIGIN) => ({
  httpMethod: method,
  headers: { Origin: origin, "X-Forwarded-For": "203.0.113.10" },
  body: b,
});
const call = (ev, ctx = context, extra = {}) => handler(ev, ctx, { failStore, ...extra });
const modelOk = (text = "Посмотри на строку 1: **id** не совпадает.") =>
  vi.fn(async () => ({ ok: true, json: async () => ({ result: { alternatives: [{ message: { role: "assistant", text } }], usage: { totalTokens: "900" } } }) }));

afterEach(() => {
  _resetCounters();
  failStore = createMemoryFailStore();
});

describe("ИИ-наставник: функция", () => {
  it("отвечает на предварительный запрос CORS только своему сайту", async () => {
    const ok = await call(event("", "OPTIONS"), context, { env });
    expect(ok.statusCode).toBe(204);
    expect(ok.headers["Access-Control-Allow-Origin"]).toBe(ORIGIN);
    const bad = await call(event("", "OPTIONS", "https://evil.example"), context, { env });
    expect(bad.statusCode).toBe(403);
  });

  it("отклоняет чужой сайт, неверный код и неизвестный режим", async () => {
    const fetch = modelOk();
    expect((await call(event(body(), "POST", "https://evil.example"), context, { env, fetch })).statusCode).toBe(403);
    expect((await call(event(body({ code: "не-тот" })), context, { env, fetch })).statusCode).toBe(401);
    expect((await call(event(body({ mode: "write-everything" })), context, { env, fetch })).statusCode).toBe(400);
    expect((await call(event("{не json"), context, { env, fetch })).statusCode).toBe(400);
    expect((await call(event("x".repeat(70_000)), context, { env, fetch })).statusCode).toBe(413);
    expect(fetch).not.toHaveBeenCalled();
  });

  it("вызывает модель с токеном сервисного аккаунта и отключённым логированием", async () => {
    const fetch = modelOk();
    const res = await call(event(body()), context, { env, fetch });
    expect(res.statusCode).toBe(200);
    expect(res.headers["Access-Control-Allow-Origin"]).toBe(ORIGIN);
    const [url, init] = fetch.mock.calls[0];
    expect(url).toBe("https://llm.api.cloud.yandex.net/foundationModels/v1/completion");
    expect(init.headers.Authorization).toBe("Bearer t1.test-iam-token");
    expect(init.headers["x-data-logging-enabled"]).toBe("false");
    expect(init.headers["x-folder-id"]).toBe("b1gtestfolder");
    const sent = JSON.parse(init.body);
    expect(sent.modelUri).toBe("gpt://b1gtestfolder/yandexgpt/latest"); // Pro по умолчанию
    expect(sent.messages[0].role).toBe("system");
    expect(sent.messages[1].text).toContain("1: const b");
    expect(sent.messages[1].text).not.toContain(CODE); // код доступа в модель не уходит
    const data = JSON.parse(res.body);
    expect(data.answer).toBe("Посмотри на строку 1: id не совпадает.");
    expect(data.left).toBe(1);
  });

  it("принимает тело в base64 и запрос «что не так» с проверками", async () => {
    const fetch = modelOk("Проверь id кнопки.");
    const b = body({ mode: "check-help", error: undefined, failedChecks: [{ message: "Кнопка меняет текст" }] });
    const res = await call({ ...event(Buffer.from(b).toString("base64")), isBase64Encoded: true }, context, { env, fetch });
    expect(res.statusCode).toBe(200);
    expect(JSON.parse(fetch.mock.calls[0][1].body).messages[1].text).toContain("- Кнопка меняет текст");
  });

  it("соблюдает дневной лимит", async () => {
    const fetch = modelOk();
    await call(event(body()), context, { env, fetch });
    await call(event(body()), context, { env, fetch });
    const third = await call(event(body()), context, { env, fetch });
    expect(third.statusCode).toBe(429);
    expect(fetch).toHaveBeenCalledTimes(2);
  });

  it("выбор модели работает только при ALLOW_MODEL_CHOICE=1", async () => {
    const fetch = modelOk();
    await call(event(body({ model: "yandexgpt-lite" })), context, { env, fetch });
    expect(JSON.parse(fetch.mock.calls[0][1].body).modelUri).toContain("/yandexgpt/latest");
    await call(event(body({ model: "yandexgpt-lite" })), context, { env: { ...env, ALLOW_MODEL_CHOICE: "1" }, fetch });
    expect(JSON.parse(fetch.mock.calls[1][1].body).modelUri).toContain("/yandexgpt-lite/latest");
  });

  it("понятно сообщает о сбоях модели и настройки", async () => {
    const down = vi.fn(async () => ({ ok: false, status: 500, json: async () => ({}) }));
    expect((await call(event(body()), context, { env, fetch: down })).statusCode).toBe(502);
    const empty = vi.fn(async () => ({ ok: true, json: async () => ({ result: { alternatives: [] } }) }));
    expect((await call(event(body()), context, { env, fetch: empty })).statusCode).toBe(502);
    expect((await call(event(body()), {}, { env, fetch: modelOk() })).statusCode).toBe(500); // нет сервисного аккаунта
    expect((await call(event(body()), context, { env: { ...env, FOLDER_ID: "" }, fetch: modelOk() })).statusCode).toBe(500);
  });

  it("убирает разметку из ответа и собирает понятный запрос", () => {
    expect(cleanAnswer("### Совет\n**Важно**: проверь ```js\nid```")).toBe("Совет\nВажно: проверь id");
    const msgs = buildMessages({ mode: "explain-error", files, error: { message: "Ошибка", line: 2 }, lesson: { title: "Найди ошибку", goal: "Кнопка заработает" } });
    expect(msgs[1].text).toContain("Урок: Найди ошибку");
    expect(msgs[1].text).toContain("строка 2");
  });
});

describe("ИИ-наставник: диагностика настройки", () => {
  it("называет, какой настройки не хватает", async () => {
    const run = async (e) => JSON.parse((await call(event(body()), context, { env: { ...env, ...e }, fetch: modelOk() })).body).error;
    expect(await run({ FOLDER_ID: "" })).toBe("config_folder_id");
    expect(await run({ ACCESS_CODES_SHA256: "" })).toBe("config_codes_missing");
    expect(await run({ ACCESS_CODES_SHA256: "cq-not-a-hash" })).toBe("config_codes_not_hashes");
    expect(JSON.parse((await call(event(body()), {}, { env, fetch: modelOk() })).body).error).toBe("config_service_account");
  });

  it("не выдаёт наружу подробности неожиданной ошибки", async () => {
    const brokenEnv = { ...env };
    Object.defineProperty(brokenEnv, "FOLDER_ID", { get() { throw new ReferenceError("b1gxxx is not defined"); } });
    const res = await call(event(body()), context, { env: brokenEnv, fetch: modelOk() });
    expect(res.statusCode).toBe(500);
    expect(res.body).not.toContain("b1gxxx");
    expect(res.body).not.toContain("stack");
    expect(JSON.parse(res.body).error).toBe("internal");
    expect(res.headers["Access-Control-Allow-Origin"]).toBe(ORIGIN);
  });
});

describe("ИИ-наставник: настройки в файле", () => {
  it("берёт настройки из блока CONFIG, если переменных окружения нет", async () => {
    const config = { ...env, MODEL: "", ALLOW_MODEL_CHOICE: "" };
    const fetch = modelOk();
    const res = await call(event(body()), context, { env: {}, config, fetch });
    expect(res.statusCode).toBe(200);
    expect(JSON.parse(fetch.mock.calls[0][1].body).modelUri).toBe("gpt://b1gtestfolder/yandexgpt/latest");
  });

  it("переменная окружения важнее настройки в файле", async () => {
    const fetch = modelOk();
    await call(event(body()), context, { env: { FOLDER_ID: "b1genv" }, config: env, fetch });
    expect(JSON.parse(fetch.mock.calls[0][1].body).modelUri).toContain("gpt://b1genv/");
  });
});

describe("ИИ-наставник: точная проверка скобок", () => {
  it("та же логика, что в студии: незакрытая «(» из строки 1", async () => {
    const { analyzeBrackets, describeBrackets } = await import("./index.js");
    const code = 'document.querySelector("#go").addEventListener("click", function () {\n  document.querySelector("#out").textContent = "Привет";\n}\n';
    expect(describeBrackets(analyzeBrackets(code))).toBe("Не закрыта скобка «(» из строки 1 — ей нужна пара «)».");
    expect(analyzeBrackets('const s = "(((";\n// )))\n/* { */ f(\'}\');')).toBeNull();
    expect(analyzeBrackets("a();\n}")).toEqual({ kind: "extra", found: "}", line: 2 });
  });

  it("при синтаксической ошибке передаёт модели факт о скобках, и Pro — модель по умолчанию", async () => {
    const fetch = modelOk();
    const js = 'document.querySelector("#go").addEventListener("click", function () {\n  x();\n}\n';
    await call(event(body({ files: { ...files, js }, error: { message: "SyntaxError: Unexpected token (символ 1)", line: 3 } })), context, { env: { ...env, MODEL: "" }, fetch });
    const sent = JSON.parse(fetch.mock.calls[0][1].body);
    expect(sent.modelUri).toBe("gpt://b1gtestfolder/yandexgpt/latest");
    expect(sent.messages[1].text).toContain("Точная проверка скобок: Не закрыта скобка «(» из строки 1");
    expect(sent.messages[0].text).toContain("найди ошибку");
  });
});

describe("ИИ-наставник: защита от перебора кода", () => {
  it("старый короткий код без хеша получает 401", async () => {
    const fetch = modelOk();
    const res = await call(event(body({ code: "kot-raketa-123" })), context, { env, fetch });
    expect(res.statusCode).toBe(401);
    expect(fetch).not.toHaveBeenCalled();
  });

  it("серия неверных попыток получает 429", async () => {
    const fetch = modelOk();
    let last = 0;
    for (let i = 0; i < FAIL_LIMIT.maxAttempts; i++) {
      last = (await call(event(body({ code: "wrong-code-" + i })), context, { env, fetch })).statusCode;
    }
    expect(last).toBe(429);
    const again = await call(event(body({ code: "wrong-again" })), context, { env, fetch });
    expect(again.statusCode).toBe(429);
    expect(JSON.parse(again.body).message).toMatch(/неверных попыток/);
    expect(fetch).not.toHaveBeenCalled();
  });

  it("верный код проходит после нескольких опечаток ниже порога", async () => {
    const fetch = modelOk();
    expect((await call(event(body({ code: "mistype-1" })), context, { env, fetch })).statusCode).toBe(401);
    const ok = await call(event(body()), context, { env, fetch });
    expect(ok.statusCode).toBe(200);
  });

  it("без общего хранилища функция не работает", async () => {
    const fetch = modelOk();
    const res = await handler(event(body()), context, { env, fetch });
    expect(res.statusCode).toBe(500);
    expect(JSON.parse(res.body).error).toBe("config_fail_store");
  });
});
