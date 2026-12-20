import os
import time
BASE = os.environ.get("BASE_URL", "http://localhost:3000")

def set_code(pg, tab, text):
    pg.get_by_role("tab", name=tab, exact=True).click()
    content = pg.locator(".cm-content")
    content.click()
    pg.keyboard.press("Control+A")
    pg.keyboard.press("Delete")
    pg.keyboard.insert_text(text)

def preview(pg):
    return pg.frame_locator('iframe[title^="Результат"]')

def check(pg):
    pg.get_by_role("button", name="Проверить", exact=True).click()
    pg.wait_for_function("() => !document.body.innerText.includes('Проверяю…')", timeout=10000)
    time.sleep(0.2)

def wait_editor(pg, timeout=20000):
    """Открывает редактор: если сначала показана разминка, пропускает её кнопкой «Сразу к коду»."""
    pg.wait_for_function(
        """() => !!document.querySelector('.cm-content') || !!document.querySelector('[data-warmup]')""",
        timeout=timeout,
    )
    skip = pg.locator("[data-skip-warmup]")
    if skip.count():
        skip.first.click()
    pg.wait_for_selector(".cm-content", state="attached", timeout=timeout)

def unlock_until(pg, n_completed, slugs):
    pg.goto(BASE + "/")
    pg.evaluate("""(s) => localStorage.setItem('codequest:progress:v2', JSON.stringify({version:2, completed:s, drafts:{}, results:{}, quiz:{}}))""", slugs[:n_completed])
