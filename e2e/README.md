# Сквозные тесты

Проверяют студию в настоящем браузере Chromium. Написаны на Python, чтобы не добавлять
в проект тяжёлую зависимость; позже их можно перенести на Playwright для Node.

```bash
pip install playwright && python -m playwright install chromium
npm run build && npm start          # в отдельном терминале
python e2e/test_lesson_flow.py      # прохождение урока, черновики, закрытые уроки
python e2e/test_preview_security.py # попытки кода выбраться из песочницы, зависший цикл
python e2e/test_every_lesson.py     # каждый урок и уровень экспедиции: образец проходит, заготовка нет
python e2e/test_all_lessons.py      # первые 146 уроков подряд: стартовый код не проходит, эталонное решение проходит
python e2e/test_projects_backup.py  # «Мои проекты», скачивание сайта, перенос через файл, подсказка при опечатке
python e2e/test_practice_extras.py  # разминки, подсказка о раскладке, сертификат, шаблоны, «Скопировать»
python e2e/test_python.py           # Python: робот, вечный цикл, ввод, ошибки, закрытая сеть
python e2e/test_mobile.py           # телефон: задание над кодом, «Проверить» на вкладке кода, строка символов
python e2e/test_images.py           # библиотека картинок: панель, копирование кода, предпросмотр, скачивание
python e2e/test_paper_workshop.py   # PNG «Бумажной мастерской» в предпросмотре, внешние URL закрыты
python e2e/test_mentor_ui.py        # ИИ-наставник против имитации функции (нужна сборка с NEXT_PUBLIC_AI_MENTOR_URL)
```

Адрес сервера можно задать переменной `BASE_URL`.

`test_every_lesson.py` берёт список из каталога, поэтому новые главы проверяются сами. Он же запускается
перед выкладкой сайта (`.github/workflows/pages.yml`). Проверить один урок: `python e2e/test_every_lesson.py zj-pult`.

`test_all_lessons.py` также служит набором эталонных решений уроков.

Важно: не запускайте статическую сборку (`STATIC_EXPORT=1 npx next build`) в той же папке, пока работает
`npm start`, — она перезапишет файлы сервера, и страницы перестанут оживать (скрипты будут отдаваться с ошибкой 500).
