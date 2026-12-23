"""Неверные решения не проходят новые строгие проверки, эталоны и рабочие игры проходят."""
import json, os, sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from helpers import *
from playwright.sync_api import sync_playwright

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
REF = json.load(open(os.path.join(ROOT, "src/content/lessons/references.json"), encoding="utf-8"))
TABS = {"html": "HTML", "css": "CSS", "js": "JavaScript"}
results = []


def ok(name, cond):
    results.append(bool(cond))
    print(("  ok   " if cond else "  FAIL ") + name)


def unlock_all(pg):
    pg.goto(BASE + "/")
    pg.evaluate("localStorage.clear()")
    slugs = list(REF)
    pg.evaluate(
        """(s) => localStorage.setItem('codequest:progress:v2', JSON.stringify({version:2, completed:s, drafts:{}, results:{}, quiz:{}}))""",
        slugs,
    )
    pg.evaluate(
        """(s) => localStorage.setItem('codequest:motivation:v1', JSON.stringify({
          version:1, xp:0, streakCount:0, lastActiveDate:'2026-01-01',
          warmupProgress:s, reviewQueue:[]
        }))""",
        slugs,
    )


def put_files(pg, files):
    for key, tab in TABS.items():
        if key in files:
            set_code(pg, tab, files[key])
    pg.wait_for_timeout(700)


def passed(pg):
    check(pg)
    return "Все проверки пройдены" in pg.inner_text("body")


def failed(pg):
    check(pg)
    body = pg.inner_text("body")
    return "Все проверки пройдены" not in body


with sync_playwright() as p:
    b = p.chromium.launch()
    pg = b.new_page(viewport={"width": 1440, "height": 900})
    unlock_all(pg)

    pg.goto(BASE + "/learn/z1-kartochka"); wait_editor(pg)
    put_files(pg, {
        "html": '<div class="card">Мой кот любит спать.</div>\n<div class="card">Мой кот любит играть.</div>\n',
        "css": ".card { background-color: black; padding: 1px; border-radius: 1px; }\n",
        "js": "",
    })
    ok("z1-kartochka: чёрный фон и 1px не проходят", failed(pg))
    put_files(pg, REF["z1-kartochka"])
    ok("z1-kartochka: эталон проходит", passed(pg))

    pg.goto(BASE + "/learn/z2-otstupy"); wait_editor(pg)
    put_files(pg, {
        "html": REF["z2-otstupy"]["html"],
        "css": "body { font-family: Verdana, sans-serif; margin: 16px; }\n.card { background-color: #fff3bf; border-radius: 10px; padding: 1px; margin-bottom: 1px; }\n",
        "js": "",
    })
    ok("z2-otstupy: отступы 1px не проходят", failed(pg))
    put_files(pg, REF["z2-otstupy"])
    ok("z2-otstupy: эталон проходит", passed(pg))

    pg.goto(BASE + "/learn/z2-centr"); wait_editor(pg)
    put_files(pg, {
        "html": REF["z2-centr"]["html"],
        "css": ".box { max-width: 900px; margin: 0 auto; text-align: center; background-color: #e7f5ff; padding: 16px; }\n",
        "js": "",
    })
    ok("z2-centr: max-width 900px не проходит", failed(pg))
    put_files(pg, REF["z2-centr"])
    ok("z2-centr: эталон проходит", passed(pg))

    pg.goto(BASE + "/learn/moj-proekt"); wait_editor(pg)
    empty_btn = dict(REF["moj-proekt"])
    empty_btn["js"] = REF["moj-proekt"]["js"].replace(
        'titleButton.addEventListener("click", function () {\n  title.textContent = "Барсик — король дивана";\n});',
        'titleButton.addEventListener("click", function () {});',
    )
    put_files(pg, empty_btn)
    ok("moj-proekt: пустой обработчик не проходит", failed(pg))
    put_files(pg, REF["moj-proekt"])
    ok("moj-proekt: эталон проходит", passed(pg))

    pg.goto(BASE + "/learn/svoya-igra"); wait_editor(pg)
    put_files(pg, {
        "html": '<h1>Игра</h1>\n<button id="go">Жми</button>\n',
        "css": "",
        "js": 'let a = 1;\nconst btn = document.querySelector("#go");\nbtn.addEventListener("click", () => { if (Math.random() > 2) {} });\nif (a) {}\n',
    })
    ok("svoya-igra: код без изменения страницы не проходит", failed(pg))
    put_files(pg, REF["svoya-igra"])
    ok("svoya-igra: эталон на кнопке проходит", passed(pg))

    put_files(pg, {
        "html": '<h1>Угадай</h1>\n<input id="guess">\n<p id="out"></p>\n',
        "css": "",
        "js": 'let n = 0;\nconst field = document.querySelector("#guess");\nconst out = document.querySelector("#out");\nfield.addEventListener("input", function () {\n  n = n + 1;\n  if (n > 0) out.textContent = field.value;\n});\nif (Math.random() > 2) {}\n',
    })
    ok("svoya-igra: игра с полем ввода проходит", passed(pg))

    put_files(pg, {
        "html": '<h1>Клавиши</h1>\n<p id="out">жди</p>\n<button id="pad">.</button>\n',
        "css": "",
        "js": 'let n = 0;\nconst out = document.querySelector("#out");\ndocument.addEventListener("keydown", function (e) {\n  n = n + 1;\n  if (e.key) out.textContent = "ход " + n;\n});\nif (Math.random() > 2) {}\n',
    })
    ok("svoya-igra: игра на клавиатуре проходит", passed(pg))

    b.close()

sys.exit(0 if results and all(results) else 1)
