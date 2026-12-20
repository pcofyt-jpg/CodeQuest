"""Прогресс, записанный сборкой main, остаётся на сборке этой ветки.

Сборка main сама проходит уроки (включая те, где изменились проверки и эталоны)
и пишет localStorage. Затем та же запись открывается на ветке: те же уроки
пройдены, карта и текущий шаг маршрута те же. Ширины: 1280 и 390.
"""
import json, os, subprocess, sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from helpers import *
from playwright.sync_api import sync_playwright

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
MAIN = os.environ.get("MAIN_URL", "http://localhost:3001")
# Эталоны именно main: на них проверки main проходят и сами пишут прогресс.
REF = json.loads(subprocess.check_output(
    ["git", "show", "5cf464c:src/content/lessons/references.json"], cwd=ROOT,
))
# Порядок каталога, чтобы каждый следующий урок был уже открыт предыдущим.
PATH = [
    "kak-ustroen-sajt",
    "zagolovok", "opisanie", "cveta", "kartochka", "naiti-element", "knopka", "dizajn",
    "oshibka", "schetchik", "svoya-versiya", "moj-proekt",
    "para-tegov", "odin-main", "roditel-deti", "id-ili-class", "menyu-stolbikom",
    "chitaem-zadanie", "najdi-vse-oshibki",
    "z1-zagolovki", "z1-cveta",
    "karkas", "spiski", "menyu", "kartinki", "otstupy", "ramki", "ryad", "centr", "telefon",
    "pochini-verstku", "po-obrazcu", "sayt-s-nulya",
    "pro-grid", "pro-grid-oblasti", "pro-poziciya", "pro-sticky", "pro-peremennye",
]
CHANGED = ["kak-ustroen-sajt", "cveta", "z1-cveta", "najdi-vse-oshibki", "telefon", "pro-peremennye"]
TABS = {"html": "HTML", "css": "CSS", "js": "JavaScript", "py": "Python"}
WIDTHS = ((1280, 800), (390, 844))

ok_all = True
def report(name, cond, detail=""):
    global ok_all
    ok_all &= bool(cond)
    print(("  ok  " if cond else "  FAIL") + " " + name + ((" — " + detail) if detail else ""))

def pass_lesson(pg, slug):
    pg.goto(MAIN + "/learn/" + slug)
    pg.wait_for_selector(".cm-content", timeout=20000)
    files = REF[slug]
    if files.get("py"):
        set_code(pg, "Python", files["py"])
    else:
        for key, tab in TABS.items():
            if key == "py" or key not in files:
                continue
            set_code(pg, tab, files[key])
    pg.wait_for_timeout(400)
    check(pg)
    pg.wait_for_function(
        """(slug) => {
          const raw = localStorage.getItem('codequest:progress:v2');
          if (!raw) return false;
          const data = JSON.parse(raw);
          return Array.isArray(data.completed) && data.completed.includes(slug);
        }""",
        arg=slug,
        timeout=15000,
    )

def dump_storage(pg):
    return pg.evaluate("""() => {
      const out = {};
      for (let i = 0; i < localStorage.length; i++) {
        const k = localStorage.key(i);
        out[k] = localStorage.getItem(k);
      }
      return out;
    }""")

def map_state(pg):
    pg.wait_for_function(
        "() => document.body.innerText.includes('Продолжить урок') || document.body.innerText.includes('Продолжить миссию')",
        timeout=15000,
    )
    return pg.evaluate("""() => {
      const norm = (s) => (s || '').replace(/\\s+/g, ' ').trim();
      const data = JSON.parse(localStorage.getItem('codequest:progress:v2'));
      const h1 = document.querySelector('h1');
      const cont = [...document.querySelectorAll('a')].find((a) => (a.getAttribute('href') || '').startsWith('/learn/'));
      return {
        version: data.version,
        completed: data.completed,
        results: data.results,
        drafts: data.drafts,
        quiz: data.quiz,
        h1: norm(h1 && h1.textContent),
        kicker: norm(h1 && h1.previousElementSibling && h1.previousElementSibling.textContent),
        continueHref: cont ? cont.getAttribute('href') : '',
        cards: [...document.querySelectorAll('button[aria-pressed]')].map((b) => norm(b.innerText)),
        stages: [...document.querySelectorAll('#stages-title, ol a, ol span')].map((el) => norm(el.textContent)).filter(Boolean),
      };
    }""")

with sync_playwright() as p:
    browser = p.chromium.launch()
    main = browser.new_context(viewport={"width": 1280, "height": 800}).new_page()
    main.goto(MAIN + "/")
    main.evaluate("localStorage.clear()")
    for i, slug in enumerate(PATH, 1):
        print(f"main пишет {i}/{len(PATH)} {slug}")
        pass_lesson(main, slug)
    main_maps = {}
    for w, h in WIDTHS:
        main.set_viewport_size({"width": w, "height": h})
        main.goto(MAIN + "/")
        main_maps[w] = map_state(main)
    saved = dump_storage(main)
    report("main записал все изменённые уроки", all(s in main_maps[1280]["completed"] for s in CHANGED),
           ",".join(s for s in CHANGED if s not in main_maps[1280]["completed"]))
    progress_key = saved.get("codequest:progress:v2", "")
    report("ключ прогресса — codequest:progress:v2 версии 2",
           json.loads(progress_key).get("version") == 2)

    branch = browser.new_context(viewport={"width": 1280, "height": 800}).new_page()
    branch.goto(BASE + "/")
    branch.evaluate(
        """(dump) => { localStorage.clear(); for (const [k, v] of Object.entries(dump)) localStorage.setItem(k, v); }""",
        saved,
    )
    for w, h in WIDTHS:
        branch.set_viewport_size({"width": w, "height": h})
        branch.goto(BASE + "/")
        got = map_state(branch)
        src = main_maps[w]
        report(f"{w}: те же пройденные уроки, в том же порядке", got["completed"] == src["completed"])
        report(f"{w}: версия, результаты, черновики и тест на месте",
               got["version"] == src["version"] and got["results"] == src["results"]
               and got["drafts"] == src["drafts"] and got["quiz"] == src["quiz"])
        report(f"{w}: тот же текущий урок и шаг",
               got["h1"] == src["h1"] and got["kicker"] == src["kicker"] and got["continueHref"] == src["continueHref"],
               f"{got['kicker']} / {got['h1']} / {got['continueHref']}")
        report(f"{w}: карточки маршрута те же", got["cards"] == src["cards"],
               "\n".join(f"{a} != {b}" for a, b in zip(got["cards"], src["cards"]) if a != b) if got["cards"] != src["cards"] else "")
        report(f"{w}: список уроков выбранного курса тот же", got["stages"] == src["stages"])
        for slug in CHANGED:
            report(f"{w}: {slug} всё ещё пройден", slug in got["completed"])
    # Повторное чтение карты ничего не вычёркивает из записи main.
    again = json.loads(dump_storage(branch)["codequest:progress:v2"])
    report("после карты ветка не переписала список пройденных", again["completed"] == main_maps[1280]["completed"])
    browser.close()

print("ALL OK:", ok_all)
sys.exit(0 if ok_all else 1)
