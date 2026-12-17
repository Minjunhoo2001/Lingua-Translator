"""Chromium integration tests for pointer shortcuts with a mocked translation API."""
from pathlib import Path
from playwright.sync_api import sync_playwright
ROOT=Path(__file__).resolve().parents[1]
with sync_playwright() as pw:
    browser=pw.chromium.launch(executable_path='/usr/bin/chromium',args=['--no-sandbox'])
    page=browser.new_page()
    page.set_default_timeout(4000)
    page.set_content('''<html><body><p id="one">First <b>English</b> paragraph.</p><p id="two">Second independent paragraph.</p><input id="input" value="editable text"><pre id="code">code to skip</pre><div style="height:100px"></div></body></html>''')
    page.evaluate('''() => {window.calls=[];window.storageListener=null;window.chrome={runtime:{id:'mock',onMessage:{addListener(){}},sendMessage:async()=>({ok:true})},storage:{local:{get:async()=>({settings:{hoverDisplay:"popup"}})},onChanged:{addListener:f=>window.storageListener=f}},i18n:{detectLanguage:async()=>({isReliable:true,languages:[{language:'en',percentage:100}]})}};Object.defineProperty(window,'Translator',{configurable:true,value:{availability:async()=> 'available',create:async()=>({translate:async t=>{calls.push(t);return '译文: '+t},destroy(){}})}});const attach=Element.prototype.attachShadow;Element.prototype.attachShadow=function(o){return attach.call(this,{...o,mode:'open'})};}''')
    for name in ('engine.js','content.js'):page.add_script_tag(path=str(ROOT/name))
    overlay=page.locator('[data-lingua-overlay]')
    def result(text):
        overlay.locator('.result').wait_for()
        page.wait_for_function('(t)=>document.querySelector("[data-lingua-overlay]")?.shadowRoot.querySelector(".result")?.textContent===t',arg='译文: '+text)
    page.locator('#one b').hover();page.keyboard.press('ControlLeft');result('First English paragraph.')
    page.keyboard.press('Escape');assert overlay.count()==0
    page.locator('#two').hover();page.keyboard.press('ControlRight');result('Second independent paragraph.')
    page.keyboard.press('Escape')
    print('PASS: left/right Ctrl, pointer paragraph, inline text, Escape')
    for shortcut in ('Control+a','Control+c','Control+v','Control+s','Control+Shift+a','Alt+a'):
        page.locator('#one').hover();page.keyboard.press(shortcut);assert overlay.count()==0,shortcut
        if shortcut=='Control+a':assert 'First' in page.evaluate('getSelection().toString()')
        page.evaluate('getSelection().removeAllRanges()')
    print('PASS: normal combinations do not trigger translation; native select-all preserved')
    page.locator('#input').click();page.keyboard.press('ControlLeft');assert overlay.count()==0
    page.keyboard.press('Control+a');assert page.locator('#input').evaluate('(e)=>e.selectionEnd-e.selectionStart')==13
    page.locator('#input').evaluate('(e)=>e.blur()');page.evaluate('getSelection().removeAllRanges()')
    page.locator('#one').hover();page.keyboard.down('ControlLeft');page.wait_for_timeout(800);page.keyboard.up('ControlLeft');assert overlay.count()==0
    page.keyboard.down('ControlLeft');page.mouse.wheel(0,100);page.wait_for_timeout(50);page.keyboard.up('ControlLeft');assert overlay.count()==0
    page.keyboard.down('ControlLeft');page.mouse.click(15,15);page.keyboard.up('ControlLeft');assert overlay.count()==0
    print('PASS: input fields, long press, Ctrl+wheel, Ctrl+click')
    page.locator('#code').hover();page.keyboard.press('ControlLeft');assert overlay.count()==0
    page.evaluate('''()=>{const r=document.createRange();getSelection().removeAllRanges();r.selectNodeContents(document.querySelector('#one b'));getSelection().addRange(r)}''')
    page.locator('#two').hover();page.keyboard.press('ControlLeft');result('English')
    page.keyboard.press('Escape');page.evaluate('getSelection().removeAllRanges()')
    print('PASS: code skipped, explicit selection priority')
    page.evaluate("storageListener({settings:{newValue:{hoverShortcut:'ctrl-a',hoverDisplay:'popup'}}},'local')")
    page.locator('#one').hover();page.keyboard.press('ControlLeft');result('First English paragraph.')
    page.keyboard.press('Escape')
    page.evaluate("storageListener({settings:{newValue:{hoverShortcut:'off'}}},'local')")
    page.locator('#one').hover();page.keyboard.press('ControlLeft');assert overlay.count()==0
    print('PASS: legacy preference migration and disabled mode')
    browser.close()
