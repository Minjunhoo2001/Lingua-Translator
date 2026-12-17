"""Chromium pointer lookup tests with mocked cloud API and extension storage."""
from pathlib import Path
from playwright.sync_api import sync_playwright
ROOT=Path(__file__).resolve().parents[1]
with sync_playwright() as p:
    b=p.chromium.launch(executable_path='/usr/bin/chromium',args=['--no-sandbox']); page=b.new_page();page.set_default_timeout(5000)
    page.set_content('''<body style="font:22px Arial"><p id="paragraph"><span id="a">association</span> <span id="b">science</span></p><p><span id="foreign">café</span></p><input id="input" value="secretword"><pre id="code">programming</pre><div id="empty" style="height:150px"></div></body>''')
    page.evaluate('''() => {window.calls=[];window.listeners=[];window.db={settings:{quality:'google'}};window.chrome={runtime:{id:'mock',onMessage:{addListener(){}},sendMessage:async m=>{calls.push(m);if(m.type==='lingua:cloud')return {ok:true,translation:'译文 '+m.text,source:'en'};return {ok:true};}},storage:{local:{get:async()=>db},onChanged:{addListener:f=>listeners.push(f)}}};window.setPrefs=p=>{db.settings={...db.settings,...p};for(const f of listeners)f({settings:{newValue:db.settings}},'local')};const attach=Element.prototype.attachShadow;Element.prototype.attachShadow=function(o){return attach.call(this,{...o,mode:'open'})};}''')
    for name in ('engine.js','content.js','word-hover.js'):page.add_script_tag(path=str(ROOT/name))
    tip=page.locator('[data-lingua-word-hover]')
    page.locator('#a').hover();page.wait_for_timeout(1100);assert tip.count()==0
    page.evaluate('setPrefs({wordHover:true,wordHoverDelay:700})');page.locator('#empty').hover();page.locator('#a').hover();tip.locator('.result').wait_for();page.wait_for_function("document.querySelector('[data-lingua-word-hover]')?.shadowRoot.querySelector('.result').textContent==='译文 association'")
    assert page.evaluate("calls.filter(m=>m.type==='lingua:cloud').map(m=>[m.text,m.source,m.target])")==[['association','en','zh']]
    assert page.evaluate("calls.filter(m=>m.type==='lingua:save').length")==0
    tip.get_by_role('button',name='收藏').click();page.wait_for_function("calls.some(m=>m.type==='lingua:word-save'&&m.entry.word==='association')")
    page.keyboard.press('Escape');assert tip.count()==0
    page.locator('#empty').hover();page.locator('#a').hover();tip.locator('.result').wait_for();page.wait_for_function("document.querySelector('[data-lingua-word-hover]')?.shadowRoot.querySelector('.result').textContent==='译文 association'");assert page.evaluate("calls.filter(m=>m.type==='lingua:cloud').length")==1
    print('PASS: opt-in, delayed English word lookup, cloud request, no history, save, Escape, cache')
    page.locator('#empty').hover();page.wait_for_timeout(550);assert tip.count()==0
    for selector in ('#foreign','#input','#code'):
        page.locator(selector).hover();page.wait_for_timeout(850);assert tip.count()==0,selector
    page.locator('#a').hover();page.wait_for_timeout(250);page.locator('#empty').hover();page.wait_for_timeout(850);assert tip.count()==0
    page.locator('#a').hover();page.keyboard.press('ControlLeft');page.wait_for_function("document.querySelector('[data-lingua-inline]')?.textContent==='译文 association science'");page.wait_for_timeout(800);assert tip.count()==0
    page.evaluate('setPrefs({wordHover:false})');page.locator('#b').hover();page.wait_for_timeout(850);assert tip.count()==0
    print('PASS: leave, rapid pointer move, accented word, editable/code exclusion, Ctrl coexistence, disable')
    b.close()
