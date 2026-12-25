#!/usr/bin/env node
/**
 * Коды доступа к ИИ-наставнику для семей пилота.
 *
 *   node scripts/mentor-codes.mjs 3          — придумать 3 новых кода
 *   node scripts/mentor-codes.mjs "мой-код"  — посчитать SHA-256 для своего кода
 *
 * Случайная часть кода — 16 байт из crypto.randomBytes (128 бит), в hex.
 * Коды раздайте семьям, а в настройки функции (ACCESS_CODES_SHA256) вставьте только хеши.
 * Чтобы отключить семью — уберите её хеш из списка.
 *
 * Живые коды и ACCESS_CODES_SHA256 в облаке этот скрипт не меняет.
 */
import { createHash, randomBytes } from "node:crypto";

/** 16 байт = 128 бит, больше требуемых 80. */
export const RANDOM_BYTES = 16;
export const CODE_PREFIX = "cq-";

export const hash = (code) => createHash("sha256").update(code.trim().toLowerCase(), "utf8").digest("hex");

export function makeCode() {
  return CODE_PREFIX + randomBytes(RANDOM_BYTES).toString("hex");
}

export function entropyBits(code) {
  const raw = String(code).startsWith(CODE_PREFIX) ? String(code).slice(CODE_PREFIX.length) : String(code);
  if (!/^[0-9a-f]+$/i.test(raw) || raw.length % 2 !== 0) return 0;
  return (raw.length / 2) * 8;
}

const isMain = process.argv[1] && process.argv[1].endsWith("mentor-codes.mjs");
if (isMain) {
  const arg = process.argv[2];
  if (!arg) {
    console.log('Использование: node scripts/mentor-codes.mjs 3   или   node scripts/mentor-codes.mjs "свой-код"');
    process.exit(1);
  }

  if (/^\d+$/.test(arg)) {
    const codes = Array.from({ length: Math.min(Number(arg), 50) }, () => makeCode());
    console.log("Коды для семей (раздайте лично, не публикуйте):");
    codes.forEach((c) => console.log("  " + c));
    console.log("\nЗначение для ACCESS_CODES_SHA256 (вставьте в настройки функции):");
    console.log(codes.map(hash).join(","));
  } else {
    console.log(hash(arg));
  }
}
