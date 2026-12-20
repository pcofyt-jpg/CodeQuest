"""«Разбор решения», контрольная миссия, входная проверка, «Рекомендуем дальше»."""
import os, re, sys, json
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from helpers import *
from playwright.sync_api import sync_playwright

C1 = ["zagolovok","opisanie","cveta","kartochka","naiti-element","knopka","dizajn","oshibka","schetchik","svoya-versiya","moj-proekt"]
PLACEMENT_RIGHT = ["</p>", "CSS", "h1 { color: tomato; }", ".card", "Отступ внутри элемента, от края до содержимого",
                   'Элемент с id="like"', "Каждый раз при нажатии на кнопку", "3", "Значение будет меняться", "Теги закрыты не в том порядке"]
ok_all = True
def report(name, cond):
    global ok_all
    ok_all &= bool(cond)
    print(("  ok  " if cond else "  FAIL") + " " + name)

with sync_playwright() as p:
    b = p.chromium.launch(); pg = b.new_page(viewport={"width": 1280, "height": 900})
    pg.goto(BASE + "/"); pg.evaluate("localStorage.clear()"); pg.reload(); pg.wait_for_timeout(600)
    pg.goto(BASE + "/obuchenie/"); pg.wait_for_timeout(600)
    body = pg.inner_text("body")
    report("новичку: приглашение на входную проверку", "Входная проверка" in body)
    report("на карте шаги маршрута", "ШАГ 1" in body.upper() and "Старт" in body)

    # «Разбор решения»: пять неудач именно после правки кода, и все подсказки.
    # Повтор стартового кода без правок не считается.
    pg.goto(BASE + "/learn/zagolovok"); pg.wait_for_selector(".cm-content"); pg.wait_for_timeout(600)
    for _ in range(5): check(pg)
    lesson = pg.locator('section[aria-label="Урок"]')
    report("пять проверок без правок разбор не открывают", "Разбор решения" not in lesson.inner_text())
    hint_btn = lesson.get_by_role("button", name=re.compile(r"подсказка \(осталось"))
    while hint_btn.count():
        hint_btn.first.click(); pg.wait_for_timeout(100)
    report("подсказки без неудач с правкой разбор не открывают", "Разбор решения" not in lesson.inner_text())
    for i in range(5):
        # Короче трёх символов — проверка не проходит, и каждая правка отличается от прошлой.
        set_code(pg, "HTML", f"<h1>{'А' * ((i % 2) + 1)}</h1>\n<!--{i}-->\n")
        check(pg)
    report("после пяти неудач с правкой появился «Разбор решения»", "Разбор решения" in lesson.inner_text())
    # Зона нажатия: не меньше 44×44. У разбора кнопки закрытия нет.
    def tap_box(scope, name):
        return scope.get_by_role("button", name=name, exact=True).bounding_box()
    for width, height in ((1280, 800), (390, 844), (320, 568)):
        pg.set_viewport_size({"width": width, "height": height})
        pg.wait_for_timeout(200)
        if width < 1024:
            pg.get_by_role("navigation", name="Разделы студии").get_by_role("button", name="Задание").click()
        box = tap_box(lesson, "Открыть разбор")
        report(
            f"{width}: «Открыть разбор» не меньше 44×44",
            box is not None and box["width"] >= 44 and box["height"] >= 44,
        )
        review = lesson.locator("[aria-labelledby='review-title']")
        report(f"{width}: у разбора нет кнопки закрытия", review.get_by_role("button", name=re.compile("акры")).count() == 0)
    pg.set_viewport_size({"width": 390, "height": 844})
    pg.get_by_role("button", name="Шпаргалка").click()
    glossary = pg.get_by_role("dialog", name="Шпаргалка")
    glossary.wait_for()
    close = tap_box(glossary, "Закрыть")
    report("шпаргалка: «Закрыть» не меньше 44×44", close is not None and close["width"] >= 44 and close["height"] >= 44)
    pg.keyboard.press("Escape")
    pg.set_viewport_size({"width": 1280, "height": 900})
    pg.get_by_role("button", name="Картинки", exact=True).click()
    images = pg.get_by_role("dialog", name="Картинки")
    images.wait_for()
    images_close = tap_box(images, "Закрыть")
    report("картинки: «Закрыть» не меньше 44×44", images_close is not None and images_close["width"] >= 44 and images_close["height"] >= 44)
    pg.keyboard.press("Escape")
    lesson.get_by_role("button", name="Открыть разбор").click(); pg.wait_for_timeout(200)
    report("разбор показывает недостающие строки и «почему так»", "Нет у тебя:" in lesson.inner_text() and "Почему так" in lesson.inner_text())

    # контрольная миссия: открыта после курса, 8 вопросов
    unlock_until(pg, 11, C1)
    pg.goto(BASE + "/kontrolnaya/?kurs=pervyj-sajt"); pg.wait_for_timeout(700)
    report("контрольная: 8 вопросов", "8 вопросов по всему курсу" in pg.inner_text("body"))
    pg.goto(BASE + "/kontrolnaya/?kurs=nastoyashchij-sajt"); pg.wait_for_timeout(500)
    report("контрольная закрыта, пока курс не пройден", "Контрольная пока закрыта" in pg.inner_text("body"))

    # входная проверка: правильные ответы → «Старт» и курс 1 засчитаны
    pg.goto(BASE + "/"); pg.evaluate("localStorage.clear()")
    pg.goto(BASE + "/proverka/"); pg.wait_for_timeout(700)
    for ans in PLACEMENT_RIGHT:
        pg.get_by_role("button", name=ans, exact=True).first.click(); pg.wait_for_timeout(80)
    pg.wait_for_timeout(300)
    report("проверка пройдена: 10 из 10", "10 из 10" in pg.inner_text("body") and "засчитаны" in pg.inner_text("body"))
    pg.goto(BASE + "/"); pg.wait_for_timeout(700)
    body = pg.inner_text("body")
    report("после проверки главная предлагает продолжить урок", "Продолжить урок" in body and "Структура кода" in body)
    pg.goto(BASE + "/obuchenie/#struktura"); pg.wait_for_timeout(700)
    report("после проверки — следующий шаг: практикум «Пары тегов»", "Пары тегов" in pg.inner_text("body"))
    pg.goto(BASE + "/sertifikat/?kurs=pervyj-sajt"); pg.wait_for_timeout(500)
    report("за засчитанный проверкой курс сертификата нет", "по входной проверке" in pg.inner_text("body"))
    print("ALL OK:", ok_all)
    b.close()
import sys
sys.exit(0 if ok_all else 1)
