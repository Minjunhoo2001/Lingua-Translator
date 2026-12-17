"""Input translation integration, Chromium DOM and mocked translator/cloud API."""
from pathlib import Path
from playwright.sync_api import sync_playwright
ROOT=Path(__file__).resolve().parents[1]
with sync_playwright() as pw:
    b=pw.chromium.launch(executable_path='/usr/bin/chromium',args=['--no-sandbox'])
    page=b.new_page();page.set_default_timeout(4000)
    page.set_content('''<form id="form"><textarea id="draft"></textarea><input id="plain"><input id="pw" type="password"><input id="otp" autocomplete="one-time-code"><input id="limited" maxlength="4"><textarea id="readonly" readonly>中文</textarea><button>Send</button></form><div id="rich" contenteditable="true"></div><div id="formatted" contenteditable="true"><b>中文</b>其他内容</div><p id="para">English paragraph.</p>''')
    page.evaluate('''()=>{window.calls=[];window.submits=0;window.delay=0;window.fail=false;window.messages=[];window.changes=[];window.db={settings:{}};document.querySelector('form').onsubmit=e=>{e.preventDefault();submits++};window.chrome={storage:{local:{get:async k=>({[k]:db[k]})},onChanged:{addListener:f=>changes.push(f)}},runtime:{id:'mock',onMessage:{addListener(){}},sendMessage:async m=>{messages.push(m);return {ok:true,translation:'Cloud translation'}}},i18n:{detectLanguage:async t=>({isReliable:true,languages:[{language:/[\\u4e00-\\u9fff]/.test(t)?'zh':'en',percentage:100}]})}};Object.defineProperty(window,'Translator',{configurable:true,value:{availability:async()=> 'available',create:async()=>({translate:async t=>{calls.push(t);await new Promise(r=>setTimeout(r,delay));if(fail)throw Error('mock fail');return 'Translated: '+t},destroy(){}})}});const attach=Element.prototype.attachShadow;Element.prototype.attachShadow=function(o){return attach.call(this,{...o,mode:'open'})};window.setPrefs=p=>{db.settings={...db.settings,...p};changes.forEach(f=>f({settings:{newValue:db.settings}},'local'))}}''')
    for name in ('engine.js','content.js','page.js','input.js'):page.add_script_tag(path=str(ROOT/name))
    page.wait_for_timeout(100)
    def shortcut():page.keyboard.press('Control+Shift+y')
    def value(id,expected):page.wait_for_function('([id,v])=>document.querySelector(id).value===v',arg=[id,expected])
    def notice(text):page.wait_for_function('t=>document.querySelector("[data-lingua-input-notice]")?.shadowRoot.textContent.includes(t)',arg=text)
    page.locator('#draft').fill('你好世界');shortcut();value('#draft','Translated: 你好世界');assert page.evaluate('submits')==0
    page.keyboard.press('Control+z');value('#draft','你好世界')
    page.locator('#plain').fill('ABC 中文 XYZ');page.locator('#plain').evaluate('e=>e.setSelectionRange(4,6)');shortcut();value('#plain','ABC Translated: 中文 XYZ')
    print('PASS: textarea, native input selection, undo, no form submit')
    page.locator('#rich').fill('你好');shortcut();page.wait_for_function("document.querySelector('#rich').innerText==='Translated: 你好'")
    page.locator('#formatted b').click();shortcut();notice('含格式');assert page.locator('#formatted b').inner_text()=='中文'
    page.evaluate('''()=>{const r=document.createRange();r.selectNodeContents(document.querySelector('#formatted b').firstChild);getSelection().removeAllRanges();getSelection().addRange(r)}''');shortcut();page.wait_for_function("document.querySelector('#formatted b').textContent==='Translated: 中文'")
    print('PASS: contenteditable, rich text safety, selected text preserves formatting')
    n=page.evaluate('calls.length');
    for id in ('#pw','#otp','#readonly'):
        page.locator(id).click();shortcut()
    assert page.evaluate('calls.length')==n
    page.locator('#limited').fill('中文');shortcut();notice('长度限制');value('#limited','中文')
    page.locator('#draft').fill('中文');page.evaluate('fail=true');shortcut();notice('mock fail');value('#draft','中文');page.evaluate('fail=false;delay=400')
    shortcut();page.wait_for_timeout(80);page.locator('#draft').fill('新草稿');notice('未替换');value('#draft','新草稿')
    shortcut();page.wait_for_timeout(80);page.keyboard.press('Escape');notice('已取消');page.wait_for_timeout(450);value('#draft','新草稿')
    print('PASS: sensitive and readonly fields excluded, length limit, error preservation, stale result, Escape cancellation')
    page.evaluate("delay=0;setPrefs({quality:'google',inputTarget:'ja'})");page.locator('#draft').fill('中文');shortcut();value('#draft','Cloud translation');assert page.evaluate("messages.some(m=>m.type==='lingua:cloud'&&m.engine==='google'&&m.target==='ja')")
    assert not page.evaluate("messages.some(m=>m.type==='lingua:save')")
    page.evaluate('setPrefs({inputEnabled:false})');page.locator('#draft').fill('中文');shortcut();page.wait_for_timeout(150);value('#draft','中文')
    page.evaluate("setPrefs({quality:'fast',inputEnabled:true,inputTarget:'en'})");page.locator('#para').click();page.locator('#para').hover();page.keyboard.press('Control');page.wait_for_function("document.querySelector('[data-lingua-inline]')?.textContent.includes('Translated: English paragraph.')")
    print('PASS: cloud routing, independent target, no history, off switch, existing Ctrl reading translation')
    page.locator('#draft').fill('按钮翻译');page.locator('[data-lingua-input-trigger] button').click();value('#draft','Translated: 按钮翻译')
    page.locator('#draft').fill('备用快捷键');page.keyboard.press('Alt+t');value('#draft','Translated: 备用快捷键')
    page.locator('#pw').click();page.wait_for_function("document.querySelector('[data-lingua-input-trigger]').hidden");page.keyboard.press('Alt+t');notice('敏感字段')
    page.locator('#draft').fill('关闭设置');page.evaluate('setPrefs({inputEnabled:false})');page.wait_for_function("document.querySelector('[data-lingua-input-trigger]').hidden");shortcut();notice('已关闭');value('#draft','关闭设置')
    print('PASS: visible button, alternate shortcut, unsupported editor and disabled setting notices')
    b.close()
