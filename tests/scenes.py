"""Проверка оформления и выбора темы в 12 шагах."""
import os

from playwright.sync_api import sync_playwright


URL = os.environ.get('SHAGI_URL', 'http://127.0.0.1:3000/')


def verify(page, context):
    errors = []
    page.on('pageerror', lambda e: errors.append(str(e)))
    page.set_default_timeout(5000)
    loc = page.locator
    page.goto(URL)
    page.evaluate('navigator.serviceWorker.ready')
    page.reload()
    context.set_offline(True)
    page.reload()
    loc('.write-go').click()
    loc('#my-words').fill('Личная мысль')
    assert loc('.chapter-frame.has-words').count() == 1
    loc('.guide-open').click()
    page.keyboard.press('Escape')
    assert loc('#my-words').input_value() == 'Личная мысль'
    loc('.guide-open').click()
    loc('.guide-choice').last.click()
    assert loc('.question-jump[aria-current]').inner_text() == '4'
    assert loc('#my-words').input_value() == ''
    page.reload()
    assert loc('.question-jump[aria-current]').inner_text() == '4'
    assert not loc('.entry-hint').count()
    loc('.question-jump').first.click()
    assert loc('#my-words').input_value() == 'Личная мысль'

    scenes = page.evaluate('SCENES')
    assert len(scenes) == len({s['weather'] for s in scenes}) == 12
    for n, scene in enumerate(scenes, 1):
        page.goto(URL + '#/write/' + str(n))
        loc('.chapter-poster .' + scene['weather']).wait_for()
        assert loc('body').get_attribute('data-scene') == str(n)
        assert loc('.glints').is_hidden()
        assert len(scene['choices']) == 3
        for label, hint, question in scene['choices']:
            loc('.guide-open').click()
            assert loc('.paper h3').inner_text() == scene['ask']
            loc('.guide-choice').filter(has_text=label).click()
            assert loc('.question-jump[aria-current]').inner_text() == str(question)
            assert loc('.entry-hint').inner_text() == hint
            assert loc('#my-words').input_value() == ''
            assert page.evaluate('document.documentElement.scrollWidth <= innerWidth'), n
        assert not errors, errors
    assert page.evaluate('''() => {
        const saved = JSON.parse(localStorage.getItem('twelve-steps:v1'));
        return Object.keys(saved.steps).every(n => Object.keys(saved.steps[n].answers).length === (n === '1' ? 1 : 0))
            && !Object.keys(saved.reviews).length;
    }''')
    page.goto(URL + '#/journal')
    assert loc('body').get_attribute('data-scene') is None
    page.emulate_media(reduced_motion='no-preference')
    page.goto(URL + '#/write/1')
    assert loc('.rain .glints i').first.evaluate('el => getComputedStyle(el).animationName') == 'rainfall'
    for width in [320, 390, 768, 850, 1024, 1280]:
        page.set_viewport_size(dict(width=width, height=844))
        for n in range(1, 13):
            page.goto(URL + '#/write/' + str(n))
            loc('.question-jump').first.click()
            assert page.evaluate('document.documentElement.scrollWidth <= innerWidth'), (width, n)
            assert loc('.chapter-poster h2').evaluate('el => el.scrollWidth <= el.clientWidth + 1'), (width, n)
            if width == 390:
                bottom = loc('.ink-next').bounding_box()
                assert bottom['y'] + bottom['height'] <= loc('.tabbar').bounding_box()['y'], (width, n, bottom)
    assert not errors, errors
    print('12 глав, 36 вариантов, 6 размеров OK')


if __name__ == '__main__':
    with sync_playwright() as pw:
        browser = pw.chromium.launch(executable_path=os.environ.get('CHROMIUM_PATH'))
        context = browser.new_context(viewport=dict(width=320, height=640), reduced_motion='reduce')
        verify(context.new_page(), context)
        browser.close()
