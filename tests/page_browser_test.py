"""DOM integration tests with mock Chrome translator, using Playwright + Chromium."""
from pathlib import Path
from playwright.sync_api import sync_playwright
ROOT=Path(__file__).resolve().parents[1]
with sync_playwright() as pw:
    browser=pw.chromium.launch(executable_path='/usr/bin/chromium',args=['--no-sandbox'])
    page=browser.new_page()
    page.set_content('<html lang="en"><body><nav><p>Navigation text</p></nav><h1>Example title</h1><p id="one">First <b>bold</b> sentence.</p><p id="two">Second sentence.</p><pre><code>print(42)</code></pre><p hidden>Hidden text</p><ul><li>List item</li></ul><form><p>Private field label</p></form></body></html>')
    page.evaluate('''() => {window.calls=[];window.listener=null;window.chrome={storage:{local:{get:async()=>({settings:{quality:'fast'}})}},runtime:{id:'mock',onMessage:{addListener:f=>window.listener=f}},i18n:{detectLanguage:async()=>({isReliable:true,languages:[{language:'en',percentage:100}]})}};Object.defineProperty(window,'Translator',{configurable:true,value:{availability:async()=> 'available',create:async()=>({translate:async t=>{calls.push(t);return '译文: '+t},destroy(){}})}});const attach=Element.prototype.attachShadow;Element.prototype.attachShadow=function(o){return attach.call(this,{...o,mode:'open'})};}''')
    page.add_script_tag(path=str(ROOT/'engine.js'));page.add_script_tag(path=str(ROOT/'page.js'))
    page.evaluate("listener({type:'lingua:page-open',source:'auto',target:'zh'},{id:'mock'},()=>{})")
    page.get_by_role('button',name='翻译 / 继续').click()
    page.wait_for_function("document.querySelectorAll('[data-lingua-translation]').length===4")
    assert page.locator('#one b').text_content()=='bold'
    assert page.locator('pre').text_content()=='print(42)'
    assert page.locator('nav p [data-lingua-translation]').count()==0
    assert page.locator('form p [data-lingua-translation]').count()==0
    page.get_by_role('button',name='翻译 / 继续').click()
    assert page.locator('[data-lingua-translation]').count()==4
    page.evaluate("document.body.insertAdjacentHTML('beforeend','<p id=\"new\">Newly loaded article.</p>')")
    page.get_by_role('button',name='翻译 / 继续').click()
    page.wait_for_function("document.querySelectorAll('[data-lingua-translation]').length===5")
    page.get_by_role('button',name='恢复',exact=True).click()
    assert page.locator('[data-lingua-translation]').count()==0
    assert page.locator('#one').text_content()=='First bold sentence.'
    print('PASS: paragraph insertion, original markup, skipped elements, duplicate prevention, dynamically added paragraph, restore')
    # Abort during mocked translation; late output must not appear.
    page.evaluate("Translator.create=async()=>({translate:async t=>{await new Promise(r=>setTimeout(r,400));return '译文: '+t},destroy(){}})")
    page.get_by_role('button',name='翻译 / 继续').click();page.get_by_role('button',name='停止',exact=True).click();page.wait_for_timeout(600)
    assert page.locator('[data-lingua-translation]').count()==0
    print('PASS: cancellation blocks late output')
    page.evaluate("listener({type:'lingua:page-restore'},{id:'mock'},()=>{})")
    assert page.locator('[data-lingua-page-ui]').count()==0
    print('PASS: restore message removes control panel')
    browser.close()
