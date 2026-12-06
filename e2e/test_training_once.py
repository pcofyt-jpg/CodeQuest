"""Регрессия: «Проверить» не размножает блок «Тренировка» и соседние секции боковой панели.

Десять и больше нажатий — и с ошибкой, и с верным кодом — оставляют ровно один
значок «Тренировка на чужом коде» и по одному заголовку каждой секции.
"""
import os, sys, time
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from helpers import *
from playwright.sync_api import sync_playwright

OK = True

def report(name, cond, detail=""):
    global OK
    OK &= bool(cond)
    print(("  ok  " if cond else "  FAIL") + " " + name + ((" — " + detail) if detail else ""))

def unlock(pg, slugs):
    pg.goto(BASE + "/")
    pg.evaluate(
        """(slugs) => localStorage.setItem('codequest:progress:v2', JSON.stringify({version:2, completed:slugs, drafts:{}, results:{}, quiz:{}}))""",
        slugs,
    )

def sidebar(pg):
    return pg.evaluate(
        """() => {
          const panel = document.querySelector("section[aria-label='Урок']");
          const text = panel ? panel.innerText : "";
          const h2 = [...panel.querySelectorAll("h2")].map((h) => h.innerText.trim());
          const tally = {};
          for (const t of h2) tally[t] = (tally[t] || 0) + 1;
          return {
            badges: [...panel.querySelectorAll("p")].filter((p) => (p.innerText || "").startsWith("Тренировка на чужом коде")).length,
            practice: panel.querySelectorAll("#practice-title").length,
            samples: panel.querySelectorAll("#sample-title").length,
            tasks: panel.querySelectorAll("#task-title").length,
            dup: Object.entries(tally).filter(([, n]) => n > 1).map(([t, n]) => t + "×" + n),
          };
        }"""
    )

def click_check(pg, n):
    for _ in range(n):
        buttons = pg.get_by_role("button", name="Проверить", exact=True)
        clicked = False
        for i in range(buttons.count()):
            if buttons.nth(i).is_visible():
                buttons.nth(i).click()
                clicked = True
                break
        if not clicked:
            raise RuntimeError("нет кнопки «Проверить»")
        pg.wait_for_function("() => !document.body.innerText.includes('Проверяю…')", timeout=15000)
        time.sleep(0.05)

def run(pg, label):
    unlock(pg, ["zagolovok", "opisanie", "cveta", "kartochka", "naiti-element", "knopka", "dizajn"])
    pg.goto(BASE + "/learn/oshibka")
    pg.wait_for_selector(".cm-content", state="attached", timeout=20000)
    pg.wait_for_timeout(400)
    before = sidebar(pg)
    report(f"{label} до проверки одна тренировка", before["badges"] == 1 and before["practice"] == 1 and before["dup"] == [], str(before))
    click_check(pg, 12)
    wrong = sidebar(pg)
    report(f"{label} 12 ошибок: одна тренировка", wrong["badges"] == 1 and wrong["practice"] == 1 and wrong["tasks"] == 1 and wrong["dup"] == [], str(wrong))
    # верный код урока «Найди ошибку»
    if pg.get_by_role("navigation", name="Разделы студии").count() and pg.get_by_role("navigation", name="Разделы студии").is_visible():
        pg.get_by_role("navigation", name="Разделы студии").get_by_role("button", name="Код").click()
    set_code(
        pg,
        "JavaScript",
        'const button = document.querySelector("#start-button");\n'
        'const statusText = document.querySelector("#status");\n\n'
        'button.addEventListener("click", function () {\n'
        '  statusText.textContent = "3... 2... 1... Поехали!";\n'
        "});\n",
    )
    click_check(pg, 10)
    passed = sidebar(pg)
    report(f"{label} верный код: секции не размножились", passed["badges"] == 1 and passed["practice"] == 1 and passed["dup"] == [], str(passed))

    pg.goto(BASE + "/learn/kak-ustroen-sajt")
    pg.wait_for_selector(".cm-content", state="attached")
    click_check(pg, 12)
    lesson1 = sidebar(pg)
    report(f"{label} урок 1: одна «Попробуй» и одно «Сделай»", lesson1["practice"] == 1 and lesson1["tasks"] == 1 and lesson1["badges"] == 0 and lesson1["dup"] == [], str(lesson1))

with sync_playwright() as p:
    browser = p.chromium.launch()
    desk = browser.new_context(viewport={"width": 1280, "height": 800})
    run(desk.new_page(), "1280")
    desk.close()
    mobile = browser.new_context(
        viewport={"width": 390, "height": 844},
        is_mobile=True,
        has_touch=True,
        device_scale_factor=2,
        user_agent="Mozilla/5.0 (iPhone; CPU iPhone OS 15_0 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/15.0 Mobile/15E148 Safari/604.1",
    )
    run(mobile.new_page(), "390")
    mobile.close()
    narrow = browser.new_context(
        viewport={"width": 320, "height": 568},
        is_mobile=True,
        has_touch=True,
        device_scale_factor=2,
        user_agent="Mozilla/5.0 (iPhone; CPU iPhone OS 15_0 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/15.0 Mobile/15E148 Safari/604.1",
    )
    run(narrow.new_page(), "320")
    narrow.close()
    browser.close()

print("ALL OK:", OK)
sys.exit(0 if OK else 1)
