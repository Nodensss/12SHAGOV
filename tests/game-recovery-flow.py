"""Exercise losing, reloading, retrying and the two four-support paths."""
import os
from playwright.sync_api import sync_playwright

BASE = os.environ.get('GAME_TEST_URL', 'http://127.0.0.1:4173')
KEY = '12shagov-game-v1'

with sync_playwright() as pw:
    browser = pw.chromium.launch(executable_path=os.getenv('CHROMIUM_PATH'), args=['--disable-gpu'])
    p = browser.new_page(viewport={'width':320, 'height':568}, reduced_motion='reduce')
    p.set_default_timeout(12000)
    def seed(missing=None):
        p.goto(BASE+'/icon.svg')
        p.evaluate('''async missing=>{
          const E=await import('/game/engine.js');
          const {chapters}=await (await fetch('/game/data/episodes.json')).json();
          const g=E.freshGame();g.variant='drugs';
          for(const item of chapters){
            if(item.id===(missing?'step02-night':'fight04-craving'))break;
            if(item.id===missing)continue;
            if(item.type==='fight')E.recordFight(g,item.id,true);else E.markDone(g,item.id);
          }
          E.saveGame(g);
        }''',missing)
        p.goto(BASE+'/game/')
        p.locator('.title-screen').wait_for()
    def state():
        return p.evaluate('key=>JSON.parse(localStorage.getItem(key))',KEY)
    seed()
    p.locator('[data-act=fight][data-id=fight04-craving]').click()
    p.locator('[data-act=fight-start]').click()
    will=p.locator('[data-act=skill][data-id=will]')
    will.click()
    before=state()['battle']
    p.reload()
    will.wait_for()
    assert state()['battle']==before
    for _ in range(20):
        if not will.count():break
        will.click()
    assert not state()['fights']['fight04-craving']['won']
    p.locator('[data-act=fight-start]').click()
    assert state()['battle']['state']['turn']==0
    p.locator('[data-act=skill][data-id=admit]').click()
    assert not p.locator('.is-armored').count()
    for missing in ['step02-bench','step02-group']:
        seed(missing)
        p.locator('[data-act=play][data-id=step02-night]').click()
        seen=set()
        for _ in range(40):
            if p.locator("[data-act=choose]").count():
                p.locator("[data-act=choose]").first.click()
                continue
            if not p.locator('button.g-next').count():break
            shot=p.locator('.g-inspect')
            if shot.count():seen.add(shot.get_attribute('data-picture'))
            if state()['chapters'].get('step02-night',{}).get('scene')=='n2':
                assert p.locator('.keepsakes img').count()==4
            p.locator('button.g-next').click()
        assert '2-09-backpack' not in seen
        assert ('2-10-dawn' in seen)==(missing!='step02-bench')
        p.locator('[data-act=journal-later]').click()
        assert state()['chapters']['step02-night']['done']
    browser.close()
