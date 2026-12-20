"""PNG «Бумажной мастерской»: копирование из панели, предпросмотр, внешние URL закрыты."""
import os, sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from helpers import *
from playwright.sync_api import sync_playwright

PNGS = [
    ("Мягкий кот", "kartinki/squishy-cat.png", 373),
    ("Блокнот", "kartinki/notebook.png", 393),
    ("Стикеры", "kartinki/stickers.png", 386),
    ("Звезда-логотип", "kartinki/star-logo.png", 249),
    ("Бумажный котик", "kartinki/origami-cat.png", 177),
    ("Конвертик", "kartinki/envelope.png", 164),
    ("Самолётик", "kartinki/paper-plane.png", 174),
    ("Значок 1 (мятный)", "kartinki/num-1.png", 60),
    ("Значок 2 (коралловый)", "kartinki/num-2.png", 60),
    ("Значок 3 (голубой)", "kartinki/num-3.png", 61),
]

ok_all = True
def report(name, cond):
    global ok_all
    ok_all &= bool(cond)
    print(("  ok  " if cond else "  FAIL") + " " + name)

INSPECT = """img => {
  const c = document.createElement('canvas');
  c.width = img.naturalWidth;
  c.height = img.naturalHeight;
  const ctx = c.getContext('2d');
  ctx.drawImage(img, 0, 0);
  const corner = ctx.getImageData(0, 0, 1, 1).data;
  return {
    w: img.naturalWidth,
    h: img.naturalHeight,
    src: img.getAttribute('src') || '',
    currentSrc: img.currentSrc || '',
    cornerAlpha: corner[3],
  };
}"""

with sync_playwright() as p:
    b = p.chromium.launch(); ctx = b.new_context(viewport={"width": 1440, "height": 900})
    ctx.grant_permissions(["clipboard-read", "clipboard-write"], origin=BASE.split("/", 3)[0] + "//" + BASE.split("/", 3)[2])
    pg = ctx.new_page()
    blocked = []
    loaded = []
    pg.on("requestfailed", lambda r: blocked.append(r.failure) if "example.com" in r.url else None)
    pg.on("response", lambda r: loaded.append(r.status) if "example.com" in r.url else None)
    pg.goto(BASE + "/"); pg.evaluate("localStorage.clear()")
    pg.goto(BASE + "/proekty/"); pg.wait_for_selector('section[aria-label="Список проектов"]:not(.opacity-0)')
    pg.get_by_role("button", name="Новый проект").click(); pg.wait_for_selector(".cm-content")
    pg.get_by_role("button", name="Картинки", exact=True).click()
    drawer = pg.get_by_role("dialog", name="Картинки")
    report("группа «Бумажная мастерская» открылась", drawer.get_by_role("heading", name="Бумажная мастерская").is_visible())

    tags = []
    for title, path, width in PNGS:
        drawer.get_by_role("button", name=f"Скопировать код картинки «{title}»").click(); pg.wait_for_timeout(200)
        code = pg.evaluate("navigator.clipboard.readText()")
        report(f"скопирован короткий код {path}", code == f'<img src="{path}" alt="{title}">')
        tags.append(code)

    pg.keyboard.press("Escape")
    html = "<h1>Бумажная мастерская</h1>\n" + "\n".join(tags) + '\n<img id="ext" src="https://example.com/x.png" alt="внешняя">'
    set_code(pg, "HTML", html)
    pg.wait_for_timeout(1500)
    frame = pg.frame_locator('iframe[title^="Результат"]')
    imgs = frame.locator("img")
    report("в предпросмотре 11 тегов img", imgs.count() == 11)

    for i, (title, path, width) in enumerate(PNGS):
        info = imgs.nth(i).evaluate(INSPECT)
        report(f"{path}: naturalWidth {info['w']} (ждали {width})", info["w"] == width)
        report(f"{path}: встроен как data:image/png", info["src"].startswith("data:image/png;base64,") or info["currentSrc"].startswith("data:image/png"))
        report(f"{path}: угол PNG прозрачный (alpha={info['cornerAlpha']})", info["cornerAlpha"] == 0)

    ext = imgs.nth(10).evaluate(INSPECT)
    report("внешняя картинка не загрузилась", ext["w"] == 0)
    report("CSP закрыла запрос на example.com", "csp" in blocked and len(loaded) == 0)

    with pg.expect_download() as dl:
        pg.get_by_role("button", name="Скачать сайт").click()
    saved = open(dl.value.path(), encoding="utf-8").read()
    report("в скачанный сайт PNG встроены", saved.count("data:image/png;base64,") >= 10 and "kartinki/squishy-cat.png" not in saved and "kartinki/origami-cat.png" not in saved and "kartinki/num-1.png" not in saved)

    print("ALL OK:", ok_all)
    b.close()
import sys
sys.exit(0 if ok_all else 1)
