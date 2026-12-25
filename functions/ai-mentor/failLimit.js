/**
 * Общий счётчик неверных попыток кода доступа.
 *
 * Память одного экземпляра Cloud Functions для этого не годится: экземпляров несколько.
 * Боевой режим — YDB Serverless через Document API и IAM-токен сервисного аккаунта функции.
 * Тесты подставляют память через deps.failStore.
 *
 * В таблице хранится только хеш ключа (IP), число попыток и срок. Сами коды не пишутся.
 */
import { createHash } from "node:crypto";

export const FAIL_LIMIT = {
  maxAttempts: 8,
  windowMs: 15 * 60 * 1000,
};

export function hashLimitKey(raw) {
  return createHash("sha256").update(String(raw || "unknown"), "utf8").digest("hex");
}

export function clientIp(event, headers) {
  const forwarded = headers?.["x-forwarded-for"];
  if (typeof forwarded === "string" && forwarded.trim()) return forwarded.split(",")[0].trim();
  const real = headers?.["x-real-ip"];
  if (typeof real === "string" && real.trim()) return real.trim();
  const source = event?.requestContext?.identity?.sourceIp;
  if (typeof source === "string" && source.trim()) return source.trim();
  return "unknown";
}

export function createMemoryFailStore(nowFn = () => Date.now()) {
  const rows = new Map();

  function read(key, now) {
    const row = rows.get(key);
    if (!row || row.expiresAt <= now) {
      rows.delete(key);
      return { attempts: 0, expiresAt: 0 };
    }
    return row;
  }

  return {
    async isBlocked(key, now = nowFn()) {
      return read(key, now).attempts >= FAIL_LIMIT.maxAttempts;
    },
    async recordFailure(key, now = nowFn()) {
      const current = read(key, now);
      const next = {
        attempts: current.attempts + 1,
        expiresAt: current.expiresAt || now + FAIL_LIMIT.windowMs,
      };
      rows.set(key, next);
      return next.attempts >= FAIL_LIMIT.maxAttempts;
    },
    async reset(key) {
      rows.delete(key);
    },
  };
}

function attrS(value) {
  return { S: String(value) };
}
function attrN(value) {
  return { N: String(value) };
}

async function docApi(fetchFn, endpoint, token, target, body) {
  const res = await fetchFn(endpoint, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${token}`,
      "X-Amz-Target": `DynamoDB_20120810.${target}`,
    },
    body: JSON.stringify(body),
    signal: AbortSignal.timeout(5_000),
  });
  if (!res.ok) {
    const err = new Error("ydb_docapi");
    err.status = res.status;
    throw err;
  }
  return res.json().catch(() => ({}));
}

/**
 * Document API YDB Serverless.
 * endpoint — Document API endpoint базы, table — имя документной таблицы.
 */
export function createYdbFailStore({ endpoint, table, token, fetchFn = fetch, nowFn = () => Date.now() }) {
  async function getRow(key) {
    const data = await docApi(fetchFn, endpoint, token, "GetItem", {
      TableName: table,
      Key: { id: attrS(key) },
    });
    const item = data.Item;
    if (!item) return { attempts: 0, expiresAt: 0 };
    const attempts = Number(item.attempts?.N ?? 0);
    const expiresAt = Number(item.expiresAt?.N ?? 0);
    const now = nowFn();
    if (!expiresAt || expiresAt <= now) return { attempts: 0, expiresAt: 0 };
    return { attempts, expiresAt };
  }

  async function putRow(key, attempts, expiresAt) {
    await docApi(fetchFn, endpoint, token, "PutItem", {
      TableName: table,
      Item: {
        id: attrS(key),
        attempts: attrN(attempts),
        expiresAt: attrN(expiresAt),
      },
    });
  }

  return {
    async isBlocked(key) {
      const row = await getRow(key);
      return row.attempts >= FAIL_LIMIT.maxAttempts;
    },
    async recordFailure(key) {
      const now = nowFn();
      const current = await getRow(key);
      const attempts = current.attempts + 1;
      const expiresAt = current.expiresAt || now + FAIL_LIMIT.windowMs;
      await putRow(key, attempts, expiresAt);
      return attempts >= FAIL_LIMIT.maxAttempts;
    },
    async reset(key) {
      await docApi(fetchFn, endpoint, token, "DeleteItem", {
        TableName: table,
        Key: { id: attrS(key) },
      });
    },
  };
}

export function resolveFailStore(deps, env, token) {
  if (deps.failStore) return { store: deps.failStore, error: null };
  const endpoint = (env.YDB_DOCUMENT_API_ENDPOINT ?? "").trim();
  const table = (env.YDB_FAIL_TABLE ?? "mentor_fail_attempts").trim() || "mentor_fail_attempts";
  if (!endpoint) return { store: null, error: "config_fail_store" };
  if (!token) return { store: null, error: "config_service_account" };
  return {
    store: createYdbFailStore({
      endpoint,
      table,
      token,
      fetchFn: deps.ydbFetch ?? fetch,
      nowFn: deps.now ? () => deps.now : () => Date.now(),
    }),
    error: null,
  };
}
