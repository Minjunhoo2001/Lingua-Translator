"""Ctrl inline translation integration: real Chromium DOM, mocked local model."""
from pathlib import Path
from playwright.sync_api import sync_playwright
ROOT=Path(__file__).resolve().parents[1]
with sync_playwright() as pw:
    browser=pw.chromium.launch(executable_path='/usr/bin/chromium',args=['--no-sandbox'])
    page=browser.new_page()
    page.set_default_timeout(4000)
    page.set_content('''<html lang="en"><body><article><h1>Abstract</h1><p id="one">First <b>English</b> paragraph.</p><p id="two">Second independent paragraph.</p><p id="three">Third paragraph.</p><div id="plain">A <span>plain block</span> in a div.</div></article><input id="input" value="editable text"><pre id="code">code to skip</pre></body></html>''')
    page.evaluate('''() => {window.calls=[];window.listeners=[];window.storageListener=null;window.chrome={runtime:{id:'mock',onMessage:{addListener:f=>listeners.push(f)},sendMessage:async()=>({ok:true})},storage:{local:{get:async()=>({})},onChanged:{addListener:f=>window.storageListener=f}},i18n:{detectLanguage:async()=>({isReliable:true,languages:[{language:'en',percentage:100}]})}};window.delay=0;window.fail=false;Object.defineProperty(window,'Translator',{configurable:true,value:{availability:async()=> 'available',create:async()=>({translate:async t=>{calls.push(t);await new Promise(r=>setTimeout(r,delay));if(fail)throw Error('mock failure');return '译文: '+t},destroy(){}})}});const attach=Element.prototype.attachShadow;Element.prototype.attachShadow=function(o){return attach.call(this,{...o,mode:'open'})};}''')
    for name in ('engine.js','content.js','page.js'):page.add_script_tag(path=str(ROOT/name))
    trans='[data-lingua-translation]'; inline='[data-lingua-inline]'
    def tap(selector,key='ControlLeft'):
        page.locator(selector).hover();page.keyboard.press(key)
    def waittext(selector,text):
        page.wait_for_function('([s,t])=>document.querySelector(s)?.textContent===t',arg=[selector,'译文: '+text])
    tap('#one b');waittext('#one '+inline,'First English paragraph.')
    assert page.locator('#one b').text_content()=='English'
    assert page.locator('[data-lingua-overlay]').count()==0
    tap('#two','ControlRight');waittext('#two '+inline,'Second independent paragraph.')
    assert page.locator(inline).count()==2
    tap('#one b');assert page.locator('#one '+inline).count()==0
    tap('#two '+inline);assert page.locator(inline).count()==0
    assert page.locator('#one').text_content()=='First English paragraph.'
    print('PASS: left/right Ctrl, embedded rendering, multiple paragraphs, toggle from original and translation, preserve markup')
    for shortcut in ('Control+a','Control+c','Control+v','Control+s','Control+Shift+a','Alt+a'):
        tap('#one',shortcut);assert page.locator(inline).count()==0,shortcut
        page.evaluate('getSelection().removeAllRanges()')
    page.locator('#input').click();page.keyboard.press('ControlLeft');assert page.locator(inline).count()==0
    page.locator('#input').evaluate('(e)=>e.blur()');tap('#code');assert page.locator(inline).count()==0
    print('PASS: combinations, input field, code exclusions')
    page.evaluate('''()=>{const r=document.createRange();getSelection().removeAllRanges();r.selectNodeContents(document.querySelector('#one b'));getSelection().addRange(r)}''')
    tap('#two');waittext('#one '+inline,'English');assert page.locator('#two '+inline).count()==0
    page.evaluate('getSelection().removeAllRanges()');tap('#one b');assert page.locator(inline).count()==0
    tap('#plain span:not([data-lingua-translation])');waittext('#plain '+inline,'A plain block in a div.');tap('#plain span:not([data-lingua-translation])')
    assert page.locator(inline).count()==0
    print('PASS: explicit selection priority and div layout')
    page.evaluate('delay=350');tap('#one b');assert page.locator(inline).count()==1
    tap('#one b');page.wait_for_timeout(450);assert page.locator(inline).count()==0
    page.evaluate('delay=0;fail=true');tap('#one b');page.locator('#one '+inline+' button').wait_for()
    page.evaluate('fail=false');page.locator('#one '+inline+' button').click();waittext('#one '+inline,'First English paragraph.')
    print('PASS: late result suppressed, retry in place')
    page.evaluate("listeners.forEach(f=>f({type:'lingua:page-open',source:'en',target:'zh'},{id:'mock'},()=>{}))")
    page.get_by_role('button',name='翻译 / 继续').click()
    page.wait_for_function("document.querySelectorAll('[data-lingua-translation]').length===4")
    assert page.locator('#one '+trans).count()==1
    tap('#two '+trans);assert page.locator('#two '+trans).count()==0
    page.evaluate("listeners.forEach(f=>f({type:'lingua:page-restore'},{id:'mock'},()=>{}))")
    assert page.locator(trans).count()==0
    print('PASS: full-page deduplication, Ctrl removes full-page translation, global restore')
    page.evaluate("storageListener({settings:{newValue:{hoverDisplay:'popup'}}},'local')")
    tap('#one b');page.locator('[data-lingua-overlay] .result').wait_for();assert page.locator(inline).count()==0
    page.keyboard.press('Escape');assert page.locator('[data-lingua-overlay]').count()==0
    print('PASS: optional popup display preserved')
    browser.close()
