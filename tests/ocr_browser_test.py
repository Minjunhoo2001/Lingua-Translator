"""Test screenshot selection and OCR UI with mocked browser and OCR APIs."""
from pathlib import Path
from playwright.sync_api import sync_playwright
ROOT=Path(__file__).resolve().parents[1]
with sync_playwright() as p:
    b=p.chromium.launch(executable_path='/usr/bin/chromium',args=['--no-sandbox'])
    page=b.new_page(viewport={'width':800,'height':600});page.set_default_timeout(5000)
    page.set_content('<style>html, body, div { color: black !important; -webkit-text-fill-color: black; }</style><p>Text in a screenshot</p>')
    page.evaluate('''window.messages=[];window.chrome={runtime:{id:'mock',onMessage:{addListener:f=>window.listener=f},sendMessage:async m=>{messages.push(m);return {ok:true,text:'Test screenshot',source:'en'}}}};window.Lingua={MAX:4000,settings:async()=>({quality:'fast'}),translate:async()=>({translation:'截图自动译文'})};''')
    page.add_script_tag(path=str(ROOT/'ocr-select.js'))
    assert page.evaluate("new Promise(r=>listener({type:'lingua:ocr-select',source:'en',target:'zh'},{id:'mock'},r))")['ok']
    page.mouse.move(80,90);page.mouse.down();page.mouse.move(280,190,steps=5);page.mouse.up()
    page.wait_for_function('messages.length===1')
    assert page.evaluate('messages[0].rect')=={'x':80,'y':90,'width':200,'height':100}
    assert page.locator('[data-lingua-ocr-selector]').count()==0
    page.locator('[data-lingua-ocr-result] .result').wait_for()
    assert page.locator('[data-lingua-ocr-result] .result').inner_text()=='截图自动译文'
    result=page.locator('[data-lingua-ocr-result] .result')
    assert result.evaluate("e=>getComputedStyle(e).color")== 'rgb(238, 245, 241)'
    assert result.evaluate("e=>getComputedStyle(e).webkitTextFillColor")== 'rgb(238, 245, 241)'
    assert page.locator('[data-lingua-ocr-result] textarea').evaluate("e=>getComputedStyle(e).color")== 'rgb(238, 245, 241)'
    print('PASS screenshot text color under hostile page CSS')
    page.keyboard.press('Escape');assert page.locator('[data-lingua-ocr-result]').count()==0
    page.evaluate("listener({type:'lingua:ocr-select'},{id:'mock'},()=>{})");page.keyboard.press('Escape');assert page.locator('[data-lingua-ocr-selector]').count()==0
    print('PASS selection geometry, automatic inline translation, close and cancellation')
    page.evaluate("chrome.runtime.sendMessage=async()=>({ok:false,error:'尚未安装 OCR 引擎'});listener({type:'lingua:ocr-select',source:'en',target:'zh'},{id:'mock'},()=>{})")
    page.mouse.move(80,90);page.mouse.down();page.mouse.move(280,190);page.mouse.up()
    page.locator('[data-lingua-ocr-result] .status').get_by_text('尚未安装 OCR 引擎').wait_for()
    page.keyboard.press('Escape')
    print('PASS missing OCR error is shown on current page')
    # Load UI without automatic scripts; all model/network calls are simulated.
    html=(ROOT/'ocr.html').read_text().split('<script src=')[0]+'</body></html>'
    page.set_content(html)
    page.evaluate('''window.chrome={storage:{local:{get:async()=>({settings:{quality:'google'}})},session:{get:async()=>({}),remove:async()=>{}}},runtime:{getURL:x=>x,sendMessage:async m=>({ok:true,source:'en',translation:'测试译文'})}};window.fetch=async()=>({ok:true});window.confirm=()=>true;window.Tesseract={createWorker:async()=>({recognize:async()=>({data:{text:'Test text'}}),terminate:async()=>{}})};''')
    page.add_script_tag(path=str(ROOT/'engine.js'));page.add_script_tag(path=str(ROOT/'ocr.js'))
    page.locator('#file').set_input_files(str(ROOT/'icons/128.png'));page.wait_for_function("!document.querySelector('#recognize').disabled")
    page.locator('#recognize').click();page.wait_for_function("document.querySelector('#recognized').value==='Test text'")
    page.locator('#target').select_option('zh');page.locator('#translate').click();page.wait_for_function("document.querySelector('#translated').value==='测试译文'")
    page.locator('#clear').click();assert page.locator('#recognized').input_value()==''
    print('PASS upload, mocked OCR, editable text, mocked cloud translation, clear')
    b.close()
