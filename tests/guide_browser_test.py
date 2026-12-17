"""Chromium UI test for local diagnostics, using mock file availability."""
from pathlib import Path
from playwright.sync_api import sync_playwright
ROOT=Path(__file__).resolve().parents[1]
with sync_playwright() as p:
    b=p.chromium.launch(executable_path='/usr/bin/chromium',args=['--no-sandbox'])
    page=b.new_page();page.set_default_timeout(5000)
    page.set_content((ROOT/'guide.html').read_text().replace('<script src="guide.js"></script>',''))
    page.add_style_tag(path=str(ROOT/'guide.css'))
    page.evaluate('''window.present=false;window.reads=[];window.requests=[];window.copied='';window.chrome={runtime:{getManifest:()=>({version:'4.0.0.2',version_name:'4.0.0-rc2'}),getURL:p=>'chrome-extension://mock/'+p},storage:{local:{get:async k=>{reads.push(k);return {settings:{quality:'google'},cloudConfig:{key:'SECRET_DO_NOT_COPY'}}}}}};window.fetch=async url=>{requests.push(url);return new Response(present?'x'.repeat(2000):'x',{status:200})};Object.defineProperty(window,'Translator',{value:{create(){throw Error('must not call')}}});Object.defineProperty(navigator,'clipboard',{value:{writeText:async t=>{copied=t}}});''')
    page.add_script_tag(path=str(ROOT/'guide.js'))
    page.wait_for_function("document.querySelector('#note').textContent==='检查完成。'")
    assert page.locator('.diagnostic').count()==5
    assert page.get_by_text('缺少组件',exact=True).count()==2
    page.locator('#copy').click();page.wait_for_function("copied.includes('4.0.0-rc2')")
    assert 'SECRET' not in page.evaluate('copied')
    assert page.evaluate("reads.every(k=>k.length===1&&k[0]==='settings')")
    assert page.evaluate("requests.every(u=>u.startsWith('chrome-extension://mock/'))")
    page.evaluate('present=true');page.locator('#check').click();page.wait_for_function("document.querySelector('#note').textContent==='检查完成。'")
    assert page.get_by_text('文件齐全',exact=True).count()==2
    print('PASS guide: missing files, present files, local-only requests, redacted report, recheck')
    b.close()
