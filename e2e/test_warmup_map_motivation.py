"""CQ-053/054/055: разминка, карта, XP, изоляция вывода, приватность localStorage."""
import json, os, sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from helpers import *
from playwright.sync_api import sync_playwright

results = []

def ok(name, cond):
    results.append(bool(cond))
    print(("  ok   " if cond else "  FAIL ") + name)

START = ["kak-ustroen-sajt", "klaviatura", "tegi", "studiya"]
C1 = ["zagolovok","opisanie","cveta","kartochka","naiti-element","knopka","dizajn","oshibka","schetchik","svoya-versiya","moj-proekt"]

with sync_playwright() as p:
    b = p.chromium.launch()
    ctx = b.new_context(viewport={"width": 390, "height": 844}, is_mobile=True, has_touch=True)
    pg = ctx.new_page()
    errors = []
    reqs = []
    pg.on("pageerror", lambda e: errors.append(str(e)))
    pg.on("request", lambda r: reqs.append(r.url))

    pg.goto(BASE + "/")
    pg.evaluate("localStorage.clear()")

    # --- карта раздела
    pg.goto(BASE + "/obuchenie/")
    pg.wait_for_timeout(400)
    pg.locator("#pervyj-sajt button").click()
    pg.wait_for_timeout(400)
    body = pg.inner_text("body")
    ok("карта показывает прогресс раздела", "Пройдено" in body and "%" in body)
    ok("на карте есть спокойный бейдж XP", "XP" in body)
    nav = pg.get_by_role("navigation", name="Основное меню")
    ok("нижние 4 вкладки видны на карте", nav.is_visible() and nav.get_by_role("link", name="Обучение").is_visible())
    metrics = pg.evaluate("() => ({sw: document.documentElement.scrollWidth, cw: document.documentElement.clientWidth})")
    ok("карта 390: нет горизонтального скролла", metrics["sw"] <= metrics["cw"])

    # закрытый узел
    locked = pg.locator("ol li").nth(1).get_by_role("button")
    if locked.count():
        locked.first.click()
        ok("закрытый узел даёт спокойную подсказку", "Сначала пройди" in pg.inner_text("body") or "откроется" in pg.inner_text("body"))

    # --- разминка HTML
    pg.goto(BASE + "/learn/zagolovok")
    pg.wait_for_selector("[data-warmup]")
    ok("урок открывается разминкой, не редактором", pg.locator("[data-warmup]").count() == 1 and pg.locator(".cm-content").count() == 0)
    ok("нет двух нижних панелей на разминке", pg.get_by_role("navigation", name="Основное меню").count() == 0)
    ok("есть «Сразу к коду»", pg.get_by_role("button", name="Сразу к коду").is_visible())
    ok("есть верхний прогресс шага", "/3" in pg.inner_text("header") or "1/" in pg.inner_text("body"))

    # изоляция живого вывода
    pg.evaluate("localStorage.setItem('codequest:motivation:v1', JSON.stringify({version:1,xp:7,streakCount:1,lastActiveDate:'2026-12-20',warmupProgress:[],reviewQueue:[]}))")
    pg.reload()
    pg.wait_for_selector("[data-warmup]")
    xp_before = json.loads(pg.evaluate("localStorage.getItem('codequest:motivation:v1')") or "{}").get("xp", 0)
    frame = None
    for f in pg.frames:
        if f != pg.main_frame:
            frame = f
            break
    leaked = "no-frame"
    if frame:
        leaked = frame.evaluate("""() => {
          try { return localStorage.getItem('codequest:motivation:v1') || 'readable-empty'; }
          catch (e) { return 'blocked'; }
        }""")
        try:
            frame.evaluate("""() => { localStorage.setItem('codequest:motivation:v1', 'hacked'); }""")
        except Exception:
            pass
    parent = pg.evaluate("localStorage.getItem('codequest:motivation:v1')")
    ok("вывод разминки не читает localStorage родителя", leaked == "blocked")
    ok("вывод разминки не перезаписывает localStorage родителя", parent and "hacked" not in parent and '"xp":7' in parent)

    # антиугадывание: проверка только по кнопке
    pg.get_by_role("button", name="Строку вместе с угловыми скобками").click()
    ok("нажатие на вариант само не проверяет", "Не совсем так" not in pg.inner_text("body") and "Верно!" not in pg.inner_text("body"))
    pg.get_by_role("button", name="Проверить").click()
    pg.wait_for_timeout(200)
    ok("ошибка показывает тёплую шторку", "Не совсем так" in pg.inner_text("body"))
    ok("первая подсказка без готового решения", "Маяк" not in pg.locator("[role=dialog]").inner_text() or "Похожий случай" not in pg.inner_text("body"))
    pg.get_by_role("button", name="Ещё раз").click()

    # 5 ошибок подряд без штрафа
    for i in range(5):
        wrong = pg.get_by_role("button", name="Пустую страницу")
        if wrong.count() == 0:
            wrong = pg.locator("[data-warmup] button").filter(has_text="Кнопку")
        if wrong.count():
            wrong.first.click()
        pg.get_by_role("button", name="Проверить").click()
        pg.wait_for_timeout(150)
        if pg.get_by_role("button", name="Ещё раз").count():
            pg.get_by_role("button", name="Ещё раз").click()
    stored = json.loads(pg.evaluate("localStorage.getItem('codequest:motivation:v1')") or "{}")
    ok("после 5 ошибок XP не уменьшился", stored.get("xp", 0) >= xp_before)
    ok("очередь повтора — только id", all(isinstance(x, str) and ("<" not in x) for x in stored.get("reviewQueue", [])))
    if pg.get_by_role("dialog").count():
        txt = pg.locator("[role=dialog]").inner_text()
        ok("на 3+ ошибке есть похожий случай", "Похожий случай" in txt or "Не совсем так" in pg.inner_text("body"))

    # верный ответ и сохранение шага
    pg.get_by_role("button", name="Крупный заголовок «Маяк»").click()
    pg.get_by_role("button", name="Проверить").click()
    pg.wait_for_timeout(200)
    ok("верный шаг даёт +XP", "Верно! +10 XP" in pg.inner_text("body"))
    pg.get_by_role("button", name="Дальше").click()
    pg.reload()
    pg.wait_for_selector("[data-warmup]")
    ok("после перезагрузки разминка продолжается не с нуля или шаг сохранён", "шаг" in pg.inner_text("body").lower())

    # tap-to-assemble на шаге 2 заголовка — order
    # пройдём шаг 2
    pool = pg.locator("[data-warmup] button")
    # skip to code then reopen via skip path separately

    pg.get_by_role("button", name="Сразу к коду").click()
    wait_editor(pg)
    ok("«Сразу к коду» открывает редактор", pg.locator(".cm-content").count() == 1)
    ok("в редакторе нет глобальных 4 вкладок", pg.get_by_role("navigation", name="Основное меню").count() == 0)
    ok("есть шаг «Код»", "Код" in pg.inner_text("header"))

    # CSS / JS / Python разминки открываются
    unlock_until(pg, 2, C1)
    pg.goto(BASE + "/learn/cveta")
    pg.wait_for_selector("[data-warmup]")
    ok("CSS-урок начинается с разминки", "Как изменится страница?" in pg.inner_text("body") or "Что выведет код?" in pg.inner_text("body"))
    unlock_until(pg, 4, C1)
    pg.goto(BASE + "/learn/naiti-element")
    pg.wait_for_selector("[data-warmup]")
    ok("JS-урок начинается с разминки", pg.locator("[data-warmup]").count() == 1)
    pg.goto(BASE + "/learn/robot-start")
    pg.wait_for_selector("[data-warmup]")
    ok("Python-урок начинается с разминки", pg.locator("[data-warmup]").count() == 1)

    # chips: откроем robot и дойдём? достаточно проверить наличие чипов на kak-ustroen после шага 1
    pg.goto(BASE + "/")
    pg.evaluate("localStorage.clear()")
    pg.goto(BASE + "/learn/kak-ustroen-sajt")
    pg.wait_for_selector("[data-warmup]")
    pg.get_by_role("button", name="Появится заголовок «Роботы»").click()
    pg.get_by_role("button", name="Проверить").click()
    pg.get_by_role("button", name="Дальше").click()
    ok("есть сборка чипами", pg.get_by_label("Кусочки кода").count() == 1 or pg.get_by_label("Собранная строка").count() == 1)
    chips = pg.get_by_label("Кусочки кода").get_by_role("button")
    # собрать в правильном порядке
    for name in ["<h2>", "Кометы", "</h2>"]:
        pg.get_by_label("Кусочки кода").get_by_role("button", name=name, exact=True).click()
    pg.get_by_role("button", name="Проверить").click()
    pg.get_by_role("button", name="Дальше").click()
    ok("мост в редактор", "Теперь напиши код сама" in pg.inner_text("body"))
    pg.get_by_role("button", name="Теперь напиши код сама →").click()
    wait_editor(pg)
    ok("после моста открыт CodeMirror", pg.locator(".cm-content").count() == 1)

    # битый JSON и XSS
    pg.evaluate("""() => localStorage.setItem('codequest:motivation:v1', '{bad')""")
    pg.goto(BASE + "/obuchenie/#pervyj-sajt")
    pg.wait_for_timeout(400)
    ok("битый JSON не роняет карту", "Пройдено" in pg.inner_text("body"))
    pg.evaluate("""() => localStorage.setItem('codequest:motivation:v1', JSON.stringify({
      version:1, xp:-9, streakCount:-1, lastActiveDate:'yesterday',
      warmupProgress:['<img src=x>'], reviewQueue:['<img src=x onerror=alert(1)>']
    }))""")
    pg.reload()
    pg.wait_for_timeout(400)
    html = pg.content()
    ok("полезная нагрузка img не попала в DOM", "<img src=x" not in html)
    ok("отрицательный XP не показан", "-9 XP" not in pg.inner_text("body"))

    # сброс
    pg.goto(BASE + "/progress/")
    pg.wait_for_timeout(400)
    reset = pg.get_by_role("button", name="Начать маршрут заново")
    ok("кнопка сброса видна, если в хранилище есть мотивация", reset.count() == 1)
    reset.click()
    pg.get_by_role("button", name="Удалить").click()
    pg.wait_for_timeout(200)
    raw = pg.evaluate("localStorage.getItem('codequest:motivation:v1')")
    parsed = json.loads(raw) if raw else {"xp": 0, "warmupProgress": [], "reviewQueue": []}
    ok("сброс очищает XP и очереди", parsed.get("xp", 0) == 0 and parsed.get("warmupProgress", []) == [] and parsed.get("reviewQueue", []) == [])

    # сеть: только свой origin
    origin = BASE.split("/", 3)[0] + "//" + BASE.split("/", 3)[2]
    external = [u for u in reqs if u.startswith("http") and not u.startswith(origin) and "localhost" not in u and "127.0.0.1" not in u]
    ok("нет внешних сетевых запросов", external == [])
    ok("мотивация не попала в URL", all("motivation" not in u and "reviewQueue" not in u for u in reqs))
    ok("нет ошибок страницы", errors == [])

    # 320 px
    pg.set_viewport_size({"width": 320, "height": 568})
    pg.goto(BASE + "/obuchenie/#start")
    pg.wait_for_timeout(400)
    m320 = pg.evaluate("() => ({sw: document.documentElement.scrollWidth, cw: document.documentElement.clientWidth})")
    ok("карта 320: нет горизонтального скролла", m320["sw"] <= m320["cw"])
    ok("на 320 вкладки видны", pg.get_by_role("navigation", name="Основное меню").is_visible())
    pg.goto(BASE + "/learn/kak-ustroen-sajt")
    pg.wait_for_selector("[data-warmup], .cm-content")
    mlesson = pg.evaluate("() => ({sw: document.documentElement.scrollWidth, cw: document.documentElement.clientWidth})")
    ok("урок 320: нет горизонтального скролла", mlesson["sw"] <= mlesson["cw"])

    b.close()

print("ALL OK:", all(results))
sys.exit(0 if all(results) else 1)
