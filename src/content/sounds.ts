/**
 * Библиотека звуков студии: короткие сигналы и мягкий шум дождя, посчитанные кодом (без файлов и чужих прав).
 * Ребёнок пишет zvuki/moneta.wav или zvuki/dozhd.wav — студия подставляет data-адрес, как у картинок.
 */
export type LibrarySound =
  | { name: string; title: string; notes: [freq: number, ms: number][] }
  | { name: string; title: string; kind: "rain"; ms: number };

export const sounds: LibrarySound[] = [
  { name: "moneta", title: "Монетка", notes: [[988, 70], [1319, 180]] },
  { name: "pobeda", title: "Победа", notes: [[523, 110], [659, 110], [784, 110], [1047, 260]] },
  { name: "oshibka", title: "Ошибка", notes: [[220, 140], [165, 220]] },
  { name: "dozhd", title: "Дождь", kind: "rain", ms: 1200 },
];

const RATE = 8000;

function synthesizeRain(ms: number): number[] {
  const n = Math.round((RATE * ms) / 1000);
  const samples: number[] = new Array(n);
  // Детерминированный генератор псевдослучайных чисел (xorshift32), без музыкальных нот.
  let state = 0x5a17d02d;
  let lp1 = 0;
  let lp2 = 0;
  let prev = 0;
  const fadeIn = Math.round(RATE * 0.15);
  const fadeOut = Math.round(RATE * 0.25);

  for (let i = 0; i < n; i++) {
    state ^= state << 13;
    state ^= state >>> 17;
    state ^= state << 5;
    const white = ((state >>> 0) / 0xffffffff) * 2 - 1;
    // Двухступенчатое мягкое сглаживание (розовый/дождевой шум) + лёгкий срез постоянной составляющей.
    lp1 = lp1 * 0.72 + white * 0.28;
    lp2 = lp2 * 0.85 + lp1 * 0.15;
    const shaped = lp1 * 0.45 + lp2 * 0.55 - prev * 0.2;
    prev = lp2;
    const fade = Math.min(1, i / fadeIn, (n - 1 - i) / fadeOut);
    const val = Math.round(128 + 115 * fade * shaped);
    samples[i] = Math.max(0, Math.min(255, val));
  }
  return samples;
}

export function soundDataUri(sound: LibrarySound): string {
  const samples: number[] = [];
  if ("kind" in sound) {
    samples.push(...synthesizeRain(sound.ms));
  } else {
    for (const [freq, ms] of sound.notes) {
      const n = Math.round((RATE * ms) / 1000);
      for (let i = 0; i < n; i++) {
        const fade = Math.min(1, i / 40, (n - i) / 200);
        samples.push(Math.round(128 + 70 * fade * Math.sin((2 * Math.PI * freq * i) / RATE)));
      }
    }
  }
  const u32 = (v: number) => String.fromCharCode(v & 255, (v >> 8) & 255, (v >> 16) & 255, (v >> 24) & 255);
  const u16 = (v: number) => String.fromCharCode(v & 255, (v >> 8) & 255);
  let body = "";
  for (const s of samples) body += String.fromCharCode(s);
  const wav =
    "RIFF" + u32(36 + body.length) + "WAVEfmt " + u32(16) + u16(1) + u16(1) + u32(RATE) + u32(RATE) + u16(1) + u16(8) +
    "data" + u32(body.length) + body;
  return `data:audio/wav;base64,${btoa(wav)}`;
}

const byName = new Map(sounds.map((s) => [s.name, s]));

export function resolveLibrarySounds(text: string): string {
  return text.replace(/(?:\.\/)?zvuki\/([a-z0-9-]+)\.wav/g, (whole, name: string) => {
    const s = byName.get(name);
    return s ? soundDataUri(s) : whole;
  });
}
