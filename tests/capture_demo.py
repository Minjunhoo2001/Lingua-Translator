"""Popup UI test using real Chromium and mocked extension storage/model."""
from pathlib import Path
from playwright.sync_api import sync_playwright
ROOT=Path(__file__).resolve().parents[1]
with sync_playwright() as p:
    b=p.chromium.launch(executable_path='/usr/bin/chromium',args=['--no-sandbox']); page=b.new_page(viewport={"width": 370,"height": 740}, device_scale_factor=2);page.set_default_timeout(4000)
    page.evaluate('''window.db={};window.chrome={storage:{local:{get:async k=>typeof k==='string'?{[k]:db[k]}:Object.fromEntries(k.map(x=>[x,db[x]])),set:async d=>Object.assign(db,d)}},permissions:{request:async()=>true},tabs:{query:async()=>[]},i18n:{detectLanguage:async()=>({isReliable:true,languages:[{language:'en',percentage:100}]})},runtime:{sendMessage:async m=>{if(m.type==='lingua:precise')return {ok:true,translation:'关联（精准）'};if(m.type==='lingua:word-save'){db.words=[{id:'association|zh',...m.entry,reviews:0}];return {ok:true}}if(m.type==='lingua:word-review'){db.words[0].reviews++;return {ok:true}}return {ok:true}}}};Object.defineProperty(window,'Translator',{value:{availability:async()=> 'available',create:async()=>({translate:async()=> '机器学习使计算机能够从数据中学习。',destroy(){}})}});''')
    import base64
    html=(ROOT/'popup.html').read_text().replace('<script src="engine.js"></script><script src="popup.js"></script>','')
    html=html.replace('icons/48.png','data:image/png;base64,'+base64.b64encode((ROOT/'icons/48.png').read_bytes()).decode())
    page.set_content(html); page.add_style_tag(path=str(ROOT/'popup.css'))
    page.add_script_tag(path=str(ROOT/'engine.js'));page.add_script_tag(path=str(ROOT/'popup.js'))
    page.locator('#input').fill('Machine learning enables computers to learn from data.');page.locator('#go').click();page.locator('#output').wait_for()
    assert page.locator('#output').text_content()=='机器学习使计算机能够从数据中学习。'
    page.locator('body').screenshot(path=str(ROOT/'docs/screenshots/popup-demo.png'))
    b.close()
