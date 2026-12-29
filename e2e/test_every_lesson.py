"""Каждый урок и каждый уровень «Экспедиции» в настоящем браузере.

Урок: заготовка не проходит, образец проходит. Уровень: образец даёт три звезды.
Список берётся из каталога уроков, новые главы попадают сюда сами.

  python e2e/test_every_lesson.py                    всё
  python e2e/test_every_lesson.py zj-pult les-1      только названные
Переменные: BASE_URL — адрес сайта, WORKERS — сколько страниц сразу (обычно 3).
"""
import asyncio, json, os, subprocess, sys, time
from playwright.async_api import async_playwright, TimeoutError as Timeout

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
DATA = os.path.join(ROOT, "e2e", ".lessons.json")
BASE = os.environ.get("BASE_URL", "http://localhost:3000").rstrip("/")
WORKERS = int(os.environ.get("WORKERS", "3"))
WAIT = 60_000  # первый запуск Python на медленной машине
DONE = "() => /Все проверки пройдены|Почти получилось|Проверка не успела|не загрузился/.test(document.body.innerText)"


def load():
    if os.environ.get("LESSONS_READY") != "1":
        if os.path.exists(DATA):
            os.remove(DATA)  # старый список хуже, чем никакого
        subprocess.run(["npx", "vitest", "run", "--config", "e2e/export-lessons.config.ts"], cwd=ROOT, check=True)
    with open(DATA, encoding="utf-8") as f:
        return json.load(f)


async def fresh(browser, storage):
    """Чистый браузер с готовым прогрессом: уроки не влияют друг на друга."""
    items = [{"name": k, "value": json.dumps(v)} for k, v in storage.items()]
    return await browser.new_context(
        viewport={"width": 1440, "height": 900},
        storage_state={"cookies": [], "origins": [{"origin": BASE, "localStorage": items}]},
    )


def progress(slugs, slug=None, files=None):
    drafts = {slug: {"files": files, "savedAt": 1}} if files else {}
    return {"version": 2, "completed": [s for s in slugs if s != slug], "drafts": drafts, "results": {}, "quiz": {}}


async def check_lesson(browser, slugs, slug, files):
    """(пройден ли урок, что написала студия)"""
    ctx = await fresh(browser, {"codequest:progress:v2": progress(slugs, slug, files)})
    try:
        pg = await ctx.new_page()
        await pg.goto(f"{BASE}/learn/{slug}/", timeout=WAIT)
        button = pg.get_by_role("button", name="Проверить", exact=True)
        skip = pg.locator("[data-skip-warmup]")
        await skip.or_(pg.get_by_role("button", name="Начать урок заново")).first.wait_for(timeout=WAIT)
        if await skip.count():
            await skip.first.click()
            await pg.get_by_role("button", name="Начать урок заново").wait_for(timeout=WAIT)
        await button.last.click()
        await pg.wait_for_function(DONE, timeout=WAIT)
        text = await pg.inner_text("body")
        failed = [t.split("\n")[0] for t in text.replace("Не выполнено:\n", "Не выполнено:").split("Не выполнено:")[1:]]
        return "Все проверки пройдены" in text, "; ".join(t.strip() for t in failed) or "студия не ответила на проверку"
    finally:
        await ctx.close()


async def check_level(browser, slugs, levels, level):
    stars = {l["id"]: 1 for l in levels}
    ctx = await fresh(browser, {
        "codequest:progress:v2": progress(slugs),
        "codequest:ekspediciya:v1": {"version": 1, "stars": stars, "code": {level["id"]: level["solution"]}},
    })
    try:
        pg = await ctx.new_page()
        await pg.goto(f"{BASE}/ekspediciya/#{level['id']}", timeout=WAIT)
        await pg.get_by_role("button", name="В путь").click(timeout=WAIT)
        try:
            await pg.get_by_role("img", name="Звёзд: 3 из 3").first.wait_for(timeout=WAIT)
            return True, ""
        except Timeout:
            return False, "образец не получил три звезды"
    finally:
        await ctx.close()


async def attempt(work):
    """Сбой страницы (не ответ студии) повторяем один раз: медленная машина — не поломка урока."""
    for last in (False, True):
        try:
            return await work()
        except Exception as e:  # noqa: BLE001 — любой сбой должен попасть в отчёт, а не оборвать проверку
            if last:
                return None, f"страница не сработала: {str(e).splitlines()[0]}"


async def main():
    data = load()
    slugs = [l["slug"] for l in data["lessons"]]
    only = set(sys.argv[1:])
    unknown = only - set(slugs) - {l["id"] for l in data["levels"]}
    if unknown:
        sys.exit(f"Нет таких уроков или уровней: {', '.join(sorted(unknown))}")
    lessons = [l for l in data["lessons"] if not only or l["slug"] in only]
    levels = [l for l in data["levels"] if not only or l["id"] in only]
    bad, started, limit = [], time.time(), asyncio.Semaphore(WORKERS)

    async with async_playwright() as p:
        browser = await p.chromium.launch()

        async def lesson(l):
            async with limit:
                ok, why = await attempt(lambda: check_lesson(browser, slugs, l["slug"], l["reference"]))
                empty, note = await attempt(lambda: check_lesson(browser, slugs, l["slug"], None))
            problems = []
            if not ok:
                problems.append(f"образец не проходит — {why}")
            if empty:
                problems.append("заготовка проходит без решения")
            elif empty is None:
                problems.append(f"заготовка: {note}")
            report(l["slug"], l["title"], problems)

        async def level(l):
            async with limit:
                ok, why = await attempt(lambda: check_level(browser, slugs, data["levels"], l))
            report(l["id"], l["title"], [] if ok else [why])

        def report(key, title, problems):
            print(f"  {'FAIL' if problems else 'ok  '} {key} «{title}»" + "".join(f"\n         {x}" for x in problems), flush=True)
            if problems:
                bad.append(key)

        await asyncio.gather(*[lesson(l) for l in lessons], *[level(l) for l in levels])
        await browser.close()

    print(f"\nУроков: {len(lessons)}, уровней: {len(levels)}, время: {time.time() - started:.0f} с")
    if bad:
        print("СЛОМАНО: " + " ".join(sorted(bad)))
        sys.exit(1)
    print("Все уроки и уровни можно пройти.")


asyncio.run(main())
