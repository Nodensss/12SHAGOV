"""Проверка историй в тестовом браузере. Запуск описан в README."""
import json
import os

from playwright.sync_api import sync_playwright


URL = os.environ.get('SHAGI_URL', 'http://127.0.0.1:3000/')
KEY = 'twelve-steps:v1'


def verify(page, context):
    errors = []
    page.on('pageerror', lambda error: errors.append(str(error)))
    page.set_default_timeout(4000)
    page.goto(URL)
    page.evaluate('navigator.serviceWorker.ready')
    page.evaluate('''() => localStorage.setItem("twelve-steps:v1", JSON.stringify({
        version: 1, steps: { 1: {status: 'todo', notes: 'Старая заметка', answers: {0: 'Ответ'}},
          8: {list: [{id: 'p', who:'А'}]} }, amends: {p:{plan:'План'}},
        reviews: {'2026-01-01': {good:'Прогулка'}} }))''')
    page.reload()
    loc = page.locator

    def state():
        return json.loads(page.evaluate('key => localStorage.getItem(key)', KEY))

    def fits():
        assert page.evaluate('document.documentElement.scrollWidth <= innerWidth'), page.url
        assert not errors, errors

    assert loc('.trail-stop').count() == 12
    loc('.hero-arrow').first.click()
    assert loc('.trail-go').get_attribute('href') == '#/trail/12'
    loc('.hero-arrow').last.click()
    loc('.trail-go').click()
    loc('.pin').last.click()
    assert 'Будильник' in loc('.story-feedback').inner_text()
    loc('.story-pause').click()
    loc('.trail-go').click()
    assert loc('.pin').last.get_attribute('aria-pressed') == 'true'
    for n in range(1, 13):
        print('Шаг', n)
        loc('.story-sheet').wait_for()
        assert page.url.endswith('#/trail/' + str(n))
        fits()
        if n == 1:
            for pin in loc('.pin').all():
                pin.click()
            assert 'Будильник' in loc('.story-feedback').inner_text()
        elif n in (3, 8):
            for i in range(3):
                loc('.deck-bins button').nth(i).click()
                assert loc('.story-feedback').inner_text()
                if i < 2:
                    loc('.story-feedback + .text-button').click()
        elif n == 4:
            for option in loc('.activity button').all():
                option.click()
        elif n == 7:
            for group in loc('fieldset').all():
                group.locator('button').first.click()
            assert 'Мне страшно. Пойдёшь рядом?' in loc('.story-feedback').inner_text()
        elif n == 11:
            loc('.still button').click()
            loc('.still button').click()
            assert loc('.still button').inner_text() == 'Повторить'
        else:
            if n == 2:
                assert 'искали помощь вместе' in loc('.story-start').inner_text()
            loc('.activity button').first.click()
            assert loc('.story-feedback').inner_text()
            loc('.activity button').last.click()
        fits()
        loc('.story-actions .primary').click()
        loc('.fork button').first.click()
        initial = loc('.story-feedback').inner_text()
        loc('.fork button').nth(1).click()
        result = loc('.story-feedback').inner_text()
        assert initial and result and result != initial
        if n == 1:
            page.reload()
            assert result == loc('.story-feedback').inner_text()
            loc('.story-actions .text-button').click()
            assert loc('.pin[aria-pressed=true]').count() == 3
            loc('.story-actions .primary').click()
        loc('.story-actions .primary').click()
        if n == 1:
            loc('textarea').fill('<em>Вывод</em>')
            loc('.story-pause').click()
            page.reload()
            loc('.trail-go').click()
            assert loc('textarea').input_value() == '<em>Вывод</em>'
        elif n == 2:
            loc('input[type=checkbox]').check()
        fits()
        loc('.story-actions .primary').click()
        loc('.story-end').wait_for()
        assert result in loc('.story-end').inner_text()
        assert not loc('.story-end em').count()
        step = state()['steps'][str(n)]
        assert step['status'] == ('done' if n == 2 else 'doing')
        assert step['trail']['finished']
        fits()
        loc('.story-end .primary').click()
    loc('.step-list').wait_for()
    fits()
    saved = state()
    assert saved['steps']['1']['notes'] == 'Старая заметка'
    assert saved['steps']['1']['answers']['0'] == 'Ответ'
    assert saved['reviews']['2026-01-01']['good'] == 'Прогулка'
    assert saved['amends']['p']['plan'] == 'План'
    page.goto(URL + '#/journal')
    assert 'Беру с собой' in loc('main').inner_text()
    assert loc('.album-page').count() == 12
    loc('.album-page summary').first.click()
    assert '<em>Вывод</em>' in loc('.album-page').first.inner_text()
    assert loc('.album-page em').count() == 0
    loc('.album-page summary').nth(6).click()
    assert 'Мне страшно. Пойдёшь рядом?' in loc('.album-page').nth(6).inner_text()
    page.goto(URL + '#/data')
    with page.expect_download() as download:
        page.get_by_text('Сохранить резервную копию').click()
    backup = download.value.path().read_text()
    assert json.loads(backup)['data'] == saved
    page.get_by_text('Удалить все записи').click()
    loc('#dialogOk').click()
    page.get_by_text('Записи удалены.').wait_for()
    loc('#dialogOk').click()
    loc('.trail-go').wait_for()
    assert page.evaluate('key => !localStorage.getItem(key)', KEY)
    page.goto(URL + '#/data')
    page.get_by_text('Восстановить из текста').click()
    loc('#dialog textarea').fill(backup)
    loc('#dialogOk').click()
    page.get_by_text('Заменить текущие записи?').wait_for()
    loc('#dialogOk').click()
    page.get_by_text('Записи восстановлены.').wait_for()
    loc('#dialogOk').click()
    loc('.trail-go').wait_for()
    assert state() == saved
    context.set_offline(True)
    page.reload()
    loc('.trail-go').wait_for()
    page.goto(URL + '#/trail/1')
    loc('.story-end .text-button').click()
    assert loc('.pin[aria-pressed=true]').count() == 0
    assert page.evaluate('document.querySelector(".entry-room img").decode().then(()=>true)')
    loc('.story-actions .text-button').click()
    loc('.skip-choice').click()
    assert loc('textarea').input_value() == '<em>Вывод</em>'
    loc('.story-header .read-step').click()
    assert 'Старая заметка' in loc('textarea').last.input_value()
    for w in [320, 390, 600, 960, 1280]:
        page.set_viewport_size(dict(width=w, height=800))
        for route in ['#/', '#/trail/8', '#/steps', '#/step/9', '#/journal', '#/more']:
            page.goto(URL + route)
            page.wait_for_timeout(70)
            fits()
    print('OK')


if __name__ == '__main__':
    with sync_playwright() as pw:
        browser = pw.chromium.launch(executable_path=os.environ.get('CHROMIUM_PATH'))
        for width, theme in [(320, 'light'), (390, 'dark'), (1280, 'light')]:
            context = browser.new_context(viewport=dict(width=width, height=760),
                                          color_scheme=theme, reduced_motion='reduce')
            verify(context.new_page(), context)
            context.close()
        browser.close()
