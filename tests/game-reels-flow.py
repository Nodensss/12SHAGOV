"""Offline optional stories. Synthetic saves only, including a pre-reels v1."""
import os
import tempfile
from pathlib import Path
from playwright.sync_api import sync_playwright

BASE = os.getenv('GAME_TEST_URL', 'http://127.0.0.1:4173')
OUT = Path(os.getenv('GAME_REVIEW_DIR', tempfile.mkdtemp()))
OUT.mkdir(exist_ok=True, parents=True)
KEY = '12shagov-game-v1'
FIRST = 'step01-only-once'
PRIVATE = 'Тестовая строка из дневника ' * 600
with sync_playwright() as pw:
    browser = pw.chromium.launch(executable_path=os.getenv('CHROMIUM_PATH'))
    p = browser.new_page(has_touch=True)
    p.set_default_timeout(5000)
    errors = []
    p.on('pageerror', lambda e: errors.append(str(e)))
    p.on('request', lambda r: None if r.url.startswith((BASE+'/', 'data:', 'blob:')) else errors.append(r.url))
    p.on('response', lambda r: errors.append(r.url) if r.status >= 400 else None)
    p.goto(BASE+'/game/')
    p.evaluate('navigator.serviceWorker.ready.then(() => true)')
    p.evaluate('navigator.serviceWorker.controller || new Promise(resolve=>navigator.serviceWorker.addEventListener("controllerchange",()=>resolve(true),{once:true}))')
    p.context.set_offline(True)
    def load(game):
        p.goto(BASE+'/icon.svg')
        p.evaluate('([k,g])=>localStorage.setItem(k,JSON.stringify(g))',[KEY,game])
        p.goto(BASE+'/game/')
        p.wait_for_selector('#game[data-view]')
    def saved():
        return p.evaluate('k=>JSON.parse(localStorage[k])',KEY)
    def open_mode(mode):
        p.locator(f'[data-act=reels][data-id="{mode}"]').click()
        p.wait_for_selector('.reels')
    def tap(key):
        p.locator(f'[data-reel="{key}"]').last.click()
    def shot(name):
        p.wait_for_timeout(550)
        p.screenshot(path=OUT/(name+'.png'))
    def title():
        return p.locator('.reels h2').inner_text()
    for w,h in [(390,844),(320,568),(1366,768),(1920,1080)]:
        p.set_viewport_size({'width':w,'height':h})
        p.emulate_media(reduced_motion='reduce' if w==320 else 'no-preference')
        load({'version':1,'variant':'drugs','chapters':{FIRST:{'scene':'s1-morning','line':1}}})
        open_mode('feed')
        assert p.locator('.segments i').count()==1 and not p.locator('[data-reel=lock]').count()
        p.keyboard.press('Escape')
        for _ in range(5): p.locator('.g-next').click()
        phone=p.locator('.reel-phone').bounding_box()
        assert phone['x']+phone['width'] < p.locator('.g-inspect').bounding_box()['x']
        if w==390: shot('after')
        open_mode('feed')
        before=saved()
        assert p.locator('.segments i').count()==5
        if w==390: shot('feed')
        x,y=w//2,h//3
        cdp=p.context.new_cdp_session(p)
        for kind,dy in [('touchStart',0),('touchMove',-60),('touchMove',-110),('touchEnd',0)]:
            cdp.send('Input.dispatchTouchEvent',{'type':kind,'touchPoints':[] if kind=='touchEnd' else [{'x':x,'y':y+dy}]})
        p.locator('.reels h2',has_text='Только один').wait_for()
        if w==1366: shot('stop')
        p.mouse.move(x,y)
        p.mouse.wheel(0,100)
        p.locator('.reels').evaluate("el=>{for(let i=0;i<3;i++)el.dispatchEvent(new WheelEvent('wheel',{deltaY:75}))}")
        p.wait_for_timeout(120)
        assert title()=='Три непрочитанных.', title()
        p.keyboard.press('ArrowDown'); p.keyboard.press('ArrowRight')
        assert 'точка на месте' in p.locator('.reels').inner_text()
        p.keyboard.press('Tab'); assert p.evaluate("!!document.activeElement.closest('.reels')")
        tap('lock')
        if w==390:shot('phone')
        for app in ['photos','notes','calls']:
            tap(app)
            if app!='calls': tap('archive')
            tap('lock')
        tap('messages');tap('chat');p.go_back()
        p.wait_for_selector('.reels',state='detached')
        assert saved()==before
        assert p.evaluate("document.activeElement.dataset.id==='feed'")
        open_mode('lock');tap('messages');tap('chat')
        for i in range(4):
            tap('say'+str(i));assert saved()['reelReply']==i
            if i<3:tap('other')
        tap('mirror')
        if w==390: shot('mirror')
        if w==320: tap('clear')
        elif w==1920:tap('exit')
        else:
            p.mouse.move(x-90,y);p.mouse.down();p.mouse.move(x+110,y,steps=12);p.mouse.up()
        if w!=1920:
            assert title()=='Я знаю этот голос.'
            tap('exit')
        assert saved()['chapters']==before['chapters']
        print('offline',w,h)
    p.set_viewport_size({'width':390,'height':844})
    g=saved();g['chapters'][FIRST].update(scene='j-control',line=0);g['reelReply']=0
    load(g);area=p.locator('#g-answer');assert area.get_attribute('data-question')=='q.step01.voice'
    area.fill(PRIVATE);p.reload();assert area.input_value()==PRIVATE
    g=saved();g['chapters']={k:{'done':True} for k in [FIRST,'step01-door','trial01-trap']}
    g['chapters']['step01-door']['choices']={'s2-porch.choice':'s2-porch.choice.stay'}
    load(g);open_mode('yard');before=saved();shot('group')
    for name in ['bench','pencils','river','morning']:
        tap('next');shot(name)
    assert saved()==before
    tap('visit');p.wait_for_selector('.g-log');assert 'Утро' in p.locator('.g-top').inner_text()
    g['chapters'].update({'step02-'+k:{'done':True} for k in ['group','bench','morning','night']})
    load(g)
    for mode in ['movie1','movie2']:
        open_mode(mode);before=saved();tap('pause');p.keyboard.press('Enter');tap('pause')
        assert p.locator('.reels.still').count()==1
        for i in range(p.locator('.segments i').count()):
            if i:tap('next')
            assert 'Тестовая строка' not in p.locator('.reels').inner_text()
            if i==2:assert title()=='Я остался снаружи.'
        tap('repeat');assert title()=='Три непрочитанных.'
        if mode=='movie2':
            p.locator('.reels h2',has_text='Я это уже слышал').wait_for(timeout=10000)
            tap('pause');tap('prev');shot('episode')
        tap('exit');assert saved()==before
    assert not errors,errors
    browser.close()
