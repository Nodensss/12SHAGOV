"""Проверка всех вопросов, открыток и общего хранилища. Запуск описан в README."""
import json
import os

from playwright.sync_api import sync_playwright


URL = os.environ.get('SHAGI_URL', 'http://127.0.0.1:3000/')


def verify(page, context):
    errors = []
    page.on('pageerror', lambda e: errors.append(str(e)))
    page.set_default_timeout(5000)
    loc = page.locator

    def fits():
        assert page.evaluate('document.documentElement.scrollWidth <= innerWidth'), page.url
        assert not errors, errors

    def saved():
        return page.evaluate('JSON.parse(localStorage.getItem("twelve-steps:v1"))')

    page.goto(URL)
    page.evaluate('navigator.serviceWorker.ready')
    page.reload()
    context.set_offline(True)
    page.reload()
    loc('.write-go').click()
    loc('.sample summary').click()
    assert loc('.sample p').is_visible()
    field = loc('#my-words')
    assert field.input_value() == ''
    loc('.starter').first.click()
    assert field.input_value() == page.evaluate("WRITING_PROMPTS[0][0][0] + ' '")
    assert not loc('.starter').first.is_visible()
    assert loc('.sky-track .lit').count() == 1
    loc('.expand-paper').click()
    assert not loc('.tabbar').is_visible()
    page.keyboard.press('Escape')
    assert loc('.tabbar').is_visible()
    text = '<em>Мой ответ</em>'
    field.fill(text)
    loc('.ink-next').click()
    page.reload()
    assert loc('.question-jump[aria-current]').inner_text() == '2'
    loc('.ink-next').click()
    loc('.ink-back').click()
    assert field.input_value() == ''
    loc('.mode-tabs .read-step').click()
    assert loc('textarea').first.input_value() == text
    loc('textarea').first.fill('Из материалов')
    loc('.mode-tabs a').first.click()
    loc('.question-jump').first.click()
    assert field.input_value() == 'Из материалов'

    total = 0
    for n in range(1, 13):
        if n != 1:
            loc('.collected .ink-next').click()
        loc('#my-words').wait_for()
        assert page.url.endswith('#/write/' + str(n))
        assert loc('.chapter-poster img').evaluate('el => el.decode().then(() => el.naturalWidth > 0)')
        size = loc('.question-jump').count()
        assert size == page.evaluate('n => WRITING_PROMPTS[n - 1].length', n)
        total += size
        for i in range(size):
            fits()
            assert loc('.sample p').text_content()
            assert loc('.starter').count() == 2
            field.fill(text if n == 1 and not i else f'Шаг {n}, запись {i}')
            assert loc('.sky-track .lit').count() == i + 1
            loc('.ink-next').click()
        loc('.pin-quote').first.click()
        assert not loc('.postcard em').count()
        assert loc('.postcard blockquote').text_content() == loc('.revisit strong').first.text_content()
        if n in (4, 8, 9):
            loc('.practice summary').click()
            if n in (4, 8):
                loc('.practice .btn.block').click()
                loc('.practice textarea').first.fill('Пример')
            else:
                assert 'Пример' in loc('.practice .entry-head').inner_text()
                loc('.practice textarea').first.fill('План')
        if n == 1:
            loc('.check-line input').check()
            assert saved()['steps']['1']['status'] == 'done'
        fits()
    assert total == 48
    loc('.tabbar a[data-tab=journal]').click()
    loc('.postcards summary').wait_for()
    assert loc('.shelf-book').count() == 12
    assert not loc('.postcard').count()
    assert loc('textarea').first.input_value() == 'Шаг 10, запись 0'
    loc('.postcards summary').click()
    assert loc('.postcard blockquote').inner_text() == text
    loc('.postcard-nav button').last.click()
    assert loc('.postcard blockquote').inner_text() == 'Шаг 2, запись 0'
    fits()
    loc('.shelf-book').first.click()
    loc('.revisit').first.click()
    page.reload()
    assert field.input_value() == text
    field.fill('')
    loc('.review-shortcut').click()
    assert not loc('.postcard').count()
    assert saved()['steps']['1']['page']['star'] is None
    page.goto(URL + '#/data')
    with page.expect_download() as download:
        page.get_by_text('Сохранить резервную копию').click()
    backup = json.loads(download.value.path().read_text())['data']
    assert backup == saved()
    assert backup['steps']['2']['page']['star'] == 0
    assert list(backup['reviews'].values())[0]['star'] == 0
    fits()
    print(page.viewport_size['width'], total, 'OK')


if __name__ == '__main__':
    with sync_playwright() as pw:
        browser = pw.chromium.launch(executable_path=os.environ.get('CHROMIUM_PATH'))
        for width in (320, 390, 1280):
            context = browser.new_context(viewport=dict(width=width, height=800),
                                          reduced_motion='reduce')
            verify(context.new_page(), context)
            context.close()
        browser.close()
