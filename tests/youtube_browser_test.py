"""YouTube-shaped DOM test; mocked translation and extension API, no real YouTube requests."""
from pathlib import Path
from playwright.sync_api import sync_playwright
ROOT=Path(__file__).resolve().parents[1]
with sync_playwright() as p:
    browser=p.chromium.launch(executable_path='/usr/bin/chromium',args=['--no-sandbox'])
    page=browser.new_page();page.set_default_timeout(6000)
    page.on("pageerror",lambda e:print("PAGE ERROR",e,flush=True))
    page.set_content('''<html><body><div id="movie_player" style="position:relative;width:800px;height:450px;background:#222"><div class="ytp-caption-window-container"><div class="caption-window" style="position:absolute;top:300px;left:240px;width:300px;height:25px;font:20px Arial;color:white"><span class="ytp-caption-segment">First caption</span></div></div><button class="ytp-subtitles-button" aria-pressed="true">CC</button><div class="ytp-chrome-bottom" style="position:absolute;bottom:0;height:35px;width:100%"></div></div></body></html>''')
    page.evaluate('''window.calls=[];window.handlers=[];window.listeners=[];window.db={settings:{quality:'google'}};window.chrome={runtime:{id:'mock',onMessage:{addListener:f=>handlers.push(f)},sendMessage:async m=>{calls.push(m);if(m.type==='lingua:cloud'){if(m.text==='Slow caption')await new Promise(r=>setTimeout(r,800));if(m.text.startsWith('Rolling caption'))await new Promise(r=>setTimeout(r,1200));return {ok:true,translation:'译文 '+m.text,source:'en'}}return {ok:true}}},storage:{local:{get:async()=>db},onChanged:{addListener:f=>listeners.push(f)}}};window.send=m=>new Promise(resolve=>handlers.forEach(f=>f(m,{id:'mock'},resolve)));window.change=t=>document.querySelector('.ytp-caption-segment').textContent=t;''')
    # Browser policy blocks external navigation; simulate the URL-derived video key only.
    page.evaluate("window.testVideoKey='test123'")
    page.add_script_tag(path=str(ROOT/'engine.js'))
    script=(ROOT/'youtube.js').read_text().replace("const videoKey=()=>location.pathname==='/watch'?new URL(location.href).searchParams.get('v'):null;","const videoKey=()=>window.testVideoKey;")
    page.add_script_tag(content=script)
    page.evaluate("change('First caption')")
    tip=page.locator('[data-lingua-youtube]')
    page.wait_for_timeout(750);assert page.evaluate('calls.length')==0
    assert not page.evaluate("send({type:'lingua:youtube-start',source:'en',target:'zh'})")['ok']
    assert page.evaluate("send({type:'lingua:youtube-start',source:'en',target:'zh',cloudConsent:'google'})")['active']
    page.wait_for_function("document.querySelector('[data-lingua-youtube]')?.shadowRoot.querySelector('span').textContent==='译文 First caption'")
    assert page.locator('.ytp-caption-segment').text_content()=='First caption'
    assert tip.bounding_box()['y']>page.locator('.caption-window').bounding_box()['y']
    page.evaluate("change('Second caption')")
    page.wait_for_function("document.querySelector('[data-lingua-youtube]')?.shadowRoot.querySelector('span').textContent==='译文 Second caption'")
    page.evaluate("change('First caption')")
    page.wait_for_function("document.querySelector('[data-lingua-youtube]')?.shadowRoot.querySelector('span').textContent==='译文 First caption'")
    assert page.evaluate('calls.length')==2
    print('PASS: opt-in, consent, original CC preserved, translation below CC, updates, cache, no history')
    page.evaluate("change('Slow caption')");page.wait_for_function("calls.some(m=>m.text==='Slow caption')");page.evaluate("change('New caption')");page.wait_for_function("document.querySelector('[data-lingua-youtube]')?.shadowRoot.querySelector('span').textContent==='译文 New caption'")
    page.evaluate("change('Slow caption');send({type:'lingua:youtube-stop'})");page.wait_for_timeout(500);assert tip.count()==0;assert not page.evaluate("send({type:'lingua:youtube-status'})")['active']
    page.evaluate("send({type:'lingua:youtube-start',source:'en',target:'zh',cloudConsent:'google'})");page.wait_for_function("calls.filter(m=>m.text==='Slow caption').length===2");page.evaluate("window.testVideoKey='another'");page.wait_for_timeout(1100);assert tip.count()==0;assert not page.evaluate("send({type:'lingua:youtube-status'})")['active']
    print('PASS: stale caption suppression, stop, video navigation, late response ignored')
    page.evaluate("change('');document.querySelector('.ytp-subtitles-button').setAttribute('aria-pressed','false');send({type:'lingua:youtube-start',source:'en',target:'zh',cloudConsent:'google'})");page.wait_for_function("document.querySelector('[data-lingua-youtube]')?.shadowRoot.querySelector('span').textContent.includes('CC')")
    page.evaluate("db.settings.quality='fast';listeners.forEach(f=>f({settings:{newValue:db.settings}},'local'))");assert tip.count()==0
    print('PASS: missing CC prompt, engine change stops session')
    # Player-local controls: explicit cloud consent, language choice, CC toggle and stop.
    page.evaluate("()=>{db.settings.quality='google';listeners.forEach(f=>f({settings:{newValue:db.settings}},'local'));window.confirm=()=>true;document.querySelector('.ytp-subtitles-button').onclick=function(){this.setAttribute('aria-pressed','true');change('Toolbar caption');};}")
    toolbar=page.locator('[data-lingua-youtube-controls]')
    toolbar.get_by_label('字幕源语言').select_option('en')
    toolbar.get_by_label('字幕目标语言').select_option('zh')
    toolbar.get_by_role('button').click()
    page.wait_for_function("document.querySelector('[data-lingua-youtube]')?.shadowRoot.querySelector('span').textContent==='译文 Toolbar caption'")
    assert page.locator('.ytp-subtitles-button').get_attribute('aria-pressed')=='true'
    assert toolbar.get_by_role('button').get_attribute('aria-pressed')=='true'
    toolbar.get_by_role('button').click()
    assert tip.count()==0
    assert toolbar.get_by_role('button').get_attribute('aria-pressed')=='false'
    print('PASS: visible player control, language selectors, CC auto-enable, stop')
    # Simulate rolling auto-generated CC with no 300ms stable interval.
    page.evaluate("""()=>{window.rollingIndex=0;window.rollingSeen=[];change('Rolling caption 0');window.rollingTimer=setInterval(()=>change('Rolling caption '+(++rollingIndex)),90);window.rollingObserver=setInterval(()=>{const t=document.querySelector('[data-lingua-youtube]')?.shadowRoot.querySelector('span')?.textContent;if(t&&t.includes('译文 Rolling caption'))rollingSeen.push(t);},40);}""")
    assert page.evaluate("send({type:'lingua:youtube-start',source:'en',target:'zh',cloudConsent:'google'})")['active']
    page.wait_for_function("rollingSeen.length>0",timeout=7000)
    page.wait_for_function("calls.filter(m=>m.text.startsWith('Rolling caption')).length>=3",timeout=8000)
    observed=page.evaluate('rollingSeen')
    assert any('延迟字幕' in x for x in observed),observed
    for x in observed:
        if x.startswith('延迟字幕 · '):
            original,translated=x.split('\n',1)
            assert translated=='译文 '+original.removeprefix('延迟字幕 · '),x
    page.evaluate("clearInterval(rollingTimer);clearInterval(rollingObserver);change('Final caption')")
    page.wait_for_function("document.querySelector('[data-lingua-youtube]')?.shadowRoot.querySelector('span').textContent==='译文 Final caption'",timeout=8000)
    print('PASS: continuous 90ms rolling captions, 1200ms API delay, no starvation, delayed source pairing, recovery')
    page.evaluate("change('Rolling caption seek test')")
    page.wait_for_function("calls.some(m=>m.text==='Rolling caption seek test')")
    page.evaluate("()=>{const v=document.createElement('video');document.querySelector('#movie_player').append(v);}")
    page.wait_for_timeout(250)
    page.evaluate("()=>{document.querySelector('video').dispatchEvent(new Event('seeking'));change('After seek');}")
    page.wait_for_timeout(1350)
    assert 'Rolling caption seek test' not in (page.evaluate("document.querySelector('[data-lingua-youtube]')?.shadowRoot.querySelector('span')?.textContent") or '')
    page.wait_for_function("document.querySelector('[data-lingua-youtube]')?.shadowRoot.querySelector('span').textContent==='译文 After seek'")
    print('PASS: seek discards late responses')
    browser.close()
