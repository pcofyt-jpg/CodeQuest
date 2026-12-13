"""D30: transparent и rgba с альфой < 1 не проходят проверку цвета pro-peremennye.

Непрозрачный эталон #7666ca по-прежнему проходит. Ширины: 1280, 390 и 320.
"""
import os, sys, time
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from helpers import *
from playwright.sync_api import sync_playwright

HTML = "<h1>Клуб любителей космоса</h1>\n<p>Встречаемся по пятницам.</p>\n<button>Записаться</button>\n"
UNLOCK = [
    "karkas", "spiski", "menyu", "kartinki", "otstupy", "ramki", "ryad", "centr", "telefon",
    "pochini-verstku", "po-obrazcu", "sayt-s-nulya",
    "pro-grid", "pro-grid-oblasti", "pro-poziciya", "pro-sticky",
]
MESSAGE = "Заголовок берёт тёмный цвет из --accent"

def css(accent):
    return (
        ":root {\n  --accent: " + accent + ";\n}\n\n"
        "body {\n  font-family: Verdana, sans-serif;\n  margin: 16px;\n}\n\n"
        "h1 {\n  color: var(--accent);\n}\n\n"
        "p {\n  border-left: 4px solid var(--accent);\n  padding-left: 8px;\n}\n\n"
        "button {\n  background-color: var(--accent);\n  color: white;\n  border: none;\n"
        "  padding: 10px 18px;\n  border-radius: 10px;\n}\n"
    )

OK = True
def report(name, cond, detail=""):
    global OK
    OK &= bool(cond)
    print(("  ok  " if cond else "  FAIL") + " " + name + ((" — " + detail) if detail else ""))

def open_code(pg):
    nav = pg.get_by_role("navigation", name="Разделы студии")
    if nav.count() and nav.is_visible():
        nav.get_by_role("button", name="Код").click()

def check_once(pg):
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
    time.sleep(0.2)

def color_result(pg):
    return pg.evaluate(
        """(message) => {
          const title = document.getElementById('results-title');
          const li = [...document.querySelectorAll("[aria-labelledby='results-title'] li")]
            .find((el) => (el.textContent || '').includes(message));
          return {
            passed: !!(title && title.textContent.includes('Все проверки пройдены')),
            failed: !!(li && (li.textContent || '').includes('Не выполнено')),
          };
        }""",
        MESSAGE,
    )

def run(pg, label):
    pg.goto(BASE + "/")
    pg.evaluate(
        """(slugs) => localStorage.setItem('codequest:progress:v2', JSON.stringify({version:2, completed:slugs, drafts:{}, results:{}, quiz:{}}))""",
        UNLOCK,
    )
    pg.goto(BASE + "/learn/pro-peremennye")
    pg.wait_for_selector(".cm-content", state="attached", timeout=20000)
    for accent, should_pass in (
        ("transparent", False),
        ("rgba(118, 102, 202, 0.5)", False),
        ("#7666ca", True),
    ):
        open_code(pg)
        set_code(pg, "CSS", css(accent))
        pg.wait_for_timeout(300)
        check_once(pg)
        got = color_result(pg)
        if should_pass:
            report(f"{label} {accent} проходит", got["passed"] and not got["failed"], str(got))
        else:
            report(f"{label} {accent} не проходит", got["failed"] and not got["passed"], str(got))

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
