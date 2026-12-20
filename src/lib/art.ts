/** Путь к локальной 3D-иллюстрации с учётом basePath на GitHub Pages. */
export function artSrc(file: string): string {
  const base = process.env.NEXT_PUBLIC_BASE_PATH ?? "";
  return `${base}/art/${file}`;
}
