"""Independent Chrome profile. All notes are synthetic, screenshots omit typed text."""
import json
import os
import tempfile
from pathlib import Path
from playwright.sync_api import sync_playwright

BASE = os.environ.get('GAME_TEST_URL', 'http://127.0.0.1:4173')
OUT = Path(os.environ.get('GAME_REVIEW_DIR', tempfile.mkdtemp()))
OUT.mkdir(exist_ok=True, parents=True)
KEY = '12shagov-game-v1'
SIZES = [(320,568),(360,800),(390,844),(430,932),(768,1024),(1024,768),
         (1280,720),(1366,768),(1600,900),(1920,1080),(2560,1440),(3440,1440)]

with sync_playwright() as pw:
    browser = pw.chromium.launch(executable_path=os.getenv('CHROMIUM_PATH'))
    page = browser.new_page(viewport={'width':1366,'height':768})
    page.set_default_timeout(12000)
    errors = []
    page.on('pageerror', lambda e: errors.append(str(e)))
    page.goto(BASE+'/game/')
    page.wait_for_selector('.title-screen')
    print('Menu, ms:',round(page.evaluate('performance.now()')))
    for w,h in SIZES:
        page.set_viewport_size({'width':w,'height':h})
        assert page.evaluate('document.documentElement.scrollWidth <= innerWidth'), (w,h)
        assert page.locator('[data-act=begin]').is_visible()
    page.set_viewport_size({'width':1366,'height':768})
    page.mouse.move(1100, 170)
    page.wait_for_function("() => document.querySelector('#world').style.getPropertyValue('--pan') !== ''")
    print('FPS, JS heap MiB:',page.evaluate('''() => new Promise(resolve=>{
        let t=performance.now(),n=0;function frame(now){n++;if(now-t<1500)requestAnimationFrame(frame);
        else resolve([Math.round(1000*n/(now-t)),Math.round(performance.memory.usedJSHeapSize/1048576)])}requestAnimationFrame(frame)})'''))
    def shot(name):
        page.screenshot(path=OUT/(name+'.png'))
    def act(name):
        page.locator('[data-act="'+name+'"]').first.click()
    shot('menu')
    act('begin')
    page.locator('.intro').evaluate('el=>el.getAnimations({subtree:true}).forEach(a=>{a.pause();a.currentTime=4550})')
    shot('intro')
    if page.locator('.intro button').count():
        page.locator('.intro button').click()
    page.locator('#g-pick').click()
    page.locator('.g-inspect').wait_for()
    page.locator('.g-illustration img').evaluate('img=>img.decode()')
    shot('first')
    page.locator(".detail-button").click()
    page.locator(".observation").wait_for()
    page.go_back()
    page.wait_for_selector(".observation",state="detached")
    page.locator('.g-inspect').click()
    page.locator('yard-picture .labels button').first.press('Enter')
    assert page.locator('yard-picture .detail').is_visible()
    page.keyboard.press('Escape')
    page.wait_for_selector('.g-viewer',state='detached')
    act('menu')
    act('gallery')
    act('photo')
    page.keyboard.press('Escape')
    page.wait_for_selector('.g-viewer',state='detached')
    act('menu')
    act('settings')
    page.locator('select[name=quality]').select_option('low')
    page.locator('#full').click()
    page.wait_for_function('() => !!document.fullscreenElement')
    page.locator('#full').click()
    page.wait_for_function('() => !document.fullscreenElement')
    page.keyboard.press('Escape')
    page.keyboard.press('i')
    page.locator('.g-bag').wait_for()
    page.keyboard.press('Escape')
    game = page.evaluate('key=>JSON.parse(localStorage.getItem(key))',KEY)
    game['journal']={'q.step01.repeat':{'later':True,'draft':'','text':'','chapter':'step01-only-once'}}
    page.goto(BASE+"/icon.svg")
    page.evaluate('([k,g])=>localStorage.setItem(k,JSON.stringify(g))',[KEY,game])
    page.goto(BASE+"/game/")
    page.wait_for_selector('.title-screen')
    assert page.evaluate('document.documentElement.dataset.quality') == 'low'
    page.keyboard.press('j')
    page.locator('.g-diary').wait_for()
    shot('diary')
    area=page.locator('textarea').first
    page.locator('.writer button').first.click()
    area.fill('Тест ' * 3000)
    area.press('End')
    area.press('Enter')
    area.press('j')
    page.reload()
    page.wait_for_selector('.title-screen')
    page.keyboard.press('j')
    assert len(area.input_value())==15002
    act('menu')
    act('settings')
    with page.expect_download() as downloaded:
        page.locator('#download').click()
    data=downloaded.value.path().read_bytes()
    assert json.loads(data)['journal']['q.step01.repeat']['draft'].endswith('j')
    upload=page.locator('input[type=file]')
    upload.set_input_files(dict(name='broken.json',mimeType='application/json',buffer=b'{'))
    page.wait_for_selector('output:not(:empty)')
    page.on('dialog',lambda d:d.accept())
    with page.expect_navigation():
        upload.set_input_files(dict(name='save.json',mimeType='application/json',buffer=data))
    page.wait_for_selector('.title-screen')
    page.keyboard.press('j')
    assert len(area.input_value())==15002
    assert not errors, errors
    browser.close()
