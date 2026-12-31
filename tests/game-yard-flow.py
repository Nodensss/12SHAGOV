"""Play both steps offline in fresh Chromium profiles. Start npm run dev on port 4173."""
import json
import os
from pathlib import Path
from playwright.sync_api import sync_playwright

BASE = os.environ.get('GAME_TEST_URL', 'http://127.0.0.1:4173').rstrip('/')
DATA = Path(__file__).resolve().parents[1] / 'public/game/data'


def load(name):
    return json.loads((DATA / name).read_text(encoding='utf-8'))


FRAMES = load('yard.json')['frames']
CHAPTERS = load('episodes.json')['chapters']
DAMAGE = {s['id']: s['dmg'] for s in load('skills.json')['skills']}
SNAPSHOT = """() => [JSON.stringify(localStorage), document.querySelector('#game').innerText,
    scrollX, scrollY, document.querySelector('.g-log,.g-battle-log')?.scrollTop]"""


def click(page, selector):
    page.evaluate("""selector => {
      const button = document.querySelector(selector);
      if (!button || button.disabled) throw Error('Unavailable: ' + selector);
      button.click();
    }""", selector)


def inspect(page, key, number, reduced):
    frame = FRAMES[key]
    opener = page.locator('.g-inspect')
    opener.scroll_into_view_if_needed()
    page.evaluate("""() => {
      const log = document.querySelector('.g-log,.g-battle-log');
      if (log) { log.style.scrollBehavior = 'auto'; log.scrollTop = 4; }
    }""")
    page.evaluate('''() => document.querySelector('.g-inspect').addEventListener('click', () => {
        window.atOpen = (''' + SNAPSHOT + ''')();
    }, {capture:true, once:true})''')
    opener.tap()
    picture = page.locator('yard-picture')
    assert picture.get_attribute('scene') == key
    picture.locator('img').evaluate('img => img.decode()')
    assert picture.locator('.mark').count() == len(frame['points'])
    if reduced:
        assert picture.locator('.mark').first.evaluate("b => getComputedStyle(b,'::before').animationName") == 'none'
    assert picture.locator('.memory').is_visible() == ('memory' in frame)
    if 'memory' in frame:
        picture.locator('.memory').tap()
        assert picture.locator('img').get_attribute('src').endswith(frame['memory'] + '.webp')
        assert not picture.locator('.mark').count()
        picture.locator('.memory').tap()
    for i, (x, y, label, fragment, action, result) in enumerate(frame['points']):
        pin = picture.locator('.mark').nth(i)
        assert pin.get_attribute('aria-label') == label
        assert pin.evaluate("""(pin, [x,y]) => {
          const r = pin.getBoundingClientRect(), img = pin.closest('.frame').getBoundingClientRect();
          return r.top >= 0 && r.left >= 0 && r.bottom <= innerHeight && r.right <= innerWidth &&
            Math.abs(r.x+r.width/2-img.left-img.width*x/100) < 1 &&
            Math.abs(r.y+r.height/2-img.top-img.height*y/100) < 1;
        }""", [x, y]), (key, label)
        pin.tap()
        assert picture.locator('.detail p').text_content() == fragment, (key, label)
        assert picture.locator('.act').inner_text() == action
        picture.locator('.act').tap()
        assert picture.locator('.detail p').text_content() == result
        picture.locator('.cancel').tap()
        chip = picture.locator('.labels button').nth(i)
        assert chip.text_content() == label
        chip.press('Enter')
        assert picture.locator('.detail p').is_visible()
        assert picture.locator('.detail p').text_content() == result
        picture.locator('.cancel').press('Enter')
        assert chip.evaluate('b => b.getRootNode().activeElement === b')
    if number % 3 == 0:
        page.go_back()
    elif number % 3 == 1:
        page.keyboard.press('Escape')
    else:
        page.locator('.g-viewer header button').tap()
    page.locator('yard-picture').wait_for(state='detached')
    page.wait_for_function('() => !history.state?.picture')
    assert opener.evaluate('b => document.activeElement === b'), key
    before, after = page.evaluate('window.atOpen'), page.evaluate(SNAPSHOT)
    assert before == after, (key, before[2:], after[2:])


def run(browser, width, height, places):
    short = len(places) == 3
    review = os.getenv('YARD_SCREENSHOTS') if width == 390 else None
    def capture(name):
        if review:
            page.screenshot(path=Path(review)/(name+'.png'))
    ctx = browser.new_context(viewport=dict(width=width, height=height), is_mobile=True, has_touch=True,
                              reduced_motion='reduce' if short else 'no-preference')
    page = ctx.new_page()
    page.set_default_timeout(10000)
    errors = []
    page.on('pageerror', lambda e: errors.append(str(e)))
    page.on('request', lambda r: None if r.url.startswith(BASE + '/') else errors.append(r.url))
    page.goto(BASE + '/game/')
    page.wait_for_function('() => !!navigator.serviceWorker.controller', timeout=60000)
    ctx.set_offline(True)
    page.reload()
    page.locator('#game[data-view=menu]').wait_for()
    for file in ['yard.js', 'data/yard.json'] + ['art/' + key + '.webp' for key in FRAMES]:
        assert page.evaluate('async f => !!(await caches.match(new URL(f, location.href)))', file), file
    seen = set()
    order = [c['id'] for c in CHAPTERS if c['step'] == 1] + ['step02-' + x for x in places + ['night']]
    for chapter in order:
        item = next(c for c in CHAPTERS if c['id'] == chapter)
        kind = item.get('type', 'play')
        click(page, f'button[data-act="{kind}"][data-id="{chapter}"]')
        if chapter == 'step01-only-once':
            page.locator('#g-pick').tap()
        if kind == 'fight':
            click(page, '[data-act=fight-start]')
        if kind == 'trial':
            click(page, '[data-act=trial-next]')
        for turn in range(120):
            key, actions, skills, armored = page.evaluate("""() => [
              document.querySelector('.g-inspect')?.dataset.picture,
              [...document.querySelectorAll('.g-foot button')].map(b => b.dataset.act),
              [...document.querySelectorAll('.g-skill:enabled')].map(b => b.dataset.id),
              !!document.querySelector('.is-armored')]""")
            if key == '2-05-timka':
                assert 'пририсовывает' in page.locator('.g-log').inner_text()
            if key == '2-10-dawn':
                assert 'Ты набираешь Марата.' in page.locator('.g-log').inner_text()
            if key:
                assert page.evaluate('''() => {
                  const log = document.querySelector('.g-story-art .g-log');
                  return !log || (log.clientHeight > 30 && document.querySelector('.g-foot').getBoundingClientRect().bottom <= innerHeight+2);
                }'''), (key, actions)
            if key and key not in seen:
                print(width, chapter, key, flush=True)
                if review:
                    page.locator('.g-illustration img,.g-foe img').first.evaluate('img=>img.decode()')
                    page.evaluate('document.getAnimations().filter(a=>a.effect.getTiming().iterations === 1).forEach(a=>a.finish())')
                    capture(key)
                inspect(page, key, len(seen), short)
                seen.add(key)
            if 'menu' in actions:
                click(page, '.g-foot [data-act=menu]')
                break
            if 'skill' in actions:
                if chapter == 'fight04-craving':
                    assert page.evaluate("""() => {
                      const nodes = [...document.querySelectorAll('.g-bar, .g-skill')];
                      return nodes.length === 8 && nodes.every(n => {
                        const r = n.getBoundingClientRect();
                        return r.top >= 0 && r.bottom <= innerHeight && r.left >= 0 && r.right <= innerWidth;
                      });
                    }""")
                skill = load(item['file'])['armor']['opener'] if armored else max(
                    (s for s in skills if s not in ['will','admit']), key=DAMAGE.get, default=skills[0])
                click(page, f'[data-act=skill][data-id="{skill}"]')
            elif 'choose' in actions:
                click(page, 'button[data-act=choose]' + (':last-of-type' if short else ''))
            else:
                action = next(a for a in ('journal-later','next','trial-next','trial-answer') if a in actions)
                click(page, f'button[data-act="{action}"]')
        else:
            raise AssertionError(chapter)
        game = page.evaluate("JSON.parse(localStorage.getItem('12shagov-game-v1'))")
        if kind == 'fight':
            assert game['fights'][chapter]['won']
        else:
            assert game['chapters'][chapter]['done']
    skipped = {'1-10-hope','2-01-group','2-02-stepanych','2-03-bench','2-09-backpack','2-10-dawn'} if short else set()
    assert seen == set(FRAMES) - skipped, seen ^ (set(FRAMES) - skipped)
    door = game['chapters']['step01-door']['choices']['s2-porch.choice']
    assert door == ('s2-porch.choice.stay' if short else 's2-porch.choice.enter')
    assert not errors, errors
    print(width, 'offline OK', len(seen), 'frames')
    if review:
        page.locator('.g-courtyard').evaluate('el=>el.scrollIntoView({block:"center"})')
        capture('map')
        page.locator('[data-act=bag]').click()
        capture('bag')
        page.locator('[data-act=examine]').first.click()
        capture('object')
        page.keyboard.press('Escape')
        page.locator('[data-act=menu]').first.click()
        page.locator('[data-act=gallery]').click()
        capture('gallery')
    ctx.close()


def fallback(browser):
    page = browser.new_page(service_workers='block')
    page.route('**/game/art/1-01-only-once.webp', lambda route: route.abort())
    page.goto(BASE + '/game/')
    page.locator('[data-act=play][data-id=step01-only-once]').first.click()
    page.locator('#g-pick').click()
    page.locator('#game > .g-log').wait_for()
    assert not page.locator('.g-inspect').count()
    page.locator('button[data-act=next]').click()
    assert page.locator('.g-line').count() == 2
    page.close()


with sync_playwright() as pw:
    browser = pw.chromium.launch(executable_path=os.environ.get('CHROMIUM_PATH'))
    run(browser, 390, 844, ['lena', 'morning', 'river', 'group', 'bench'])
    run(browser, 320, 568, ['bench', 'group', 'morning', 'lena', 'river'])
    run(browser, 320, 568, ['river', 'lena', 'morning'])
    fallback(browser)
    browser.close()
