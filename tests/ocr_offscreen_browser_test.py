"""Real Chromium extension offscreen transport, with OCR model stubbed."""
from pathlib import Path
import tempfile, shutil
from playwright.sync_api import sync_playwright
ROOT=Path(__file__).resolve().parents[1]
with tempfile.TemporaryDirectory() as tmp, sync_playwright() as p:
    ext=Path(tmp)/'extension';shutil.copytree(ROOT,ext)
    (ext/'ocr/vendor/tesseract.min.js').write_text("globalThis.Tesseract={createWorker:async()=>({recognize:async()=>({data:{text:'Offscreen OCR test'}}),terminate:async()=>{}})};")
    (ext/'ocr/lang').mkdir(parents=True,exist_ok=True)
    (ext/'ocr/lang/eng.traineddata').write_text('test fixture only')
    ctx=p.chromium.launch_persistent_context(str(Path(tmp)/'profile'),executable_path='/usr/bin/chromium',headless=True,args=['--no-sandbox',f'--disable-extensions-except={ext}',f'--load-extension={ext}'])
    try:
        worker=ctx.service_workers[0] if ctx.service_workers else ctx.wait_for_event('serviceworker',timeout=10000)
        result=worker.evaluate('''async()=>{await chrome.offscreen.createDocument({url:'ocr-offscreen.html',reasons:['WORKERS'],justification:'OCR integration test'});try{return await chrome.runtime.sendMessage({type:'lingua:ocr-recognize-offscreen',data:'data:image/png;base64,AAAA',lang:'eng'});}finally{await chrome.offscreen.closeDocument();}}''')
        assert result=={'ok':True,'text':'Offscreen OCR test'},result
        assert worker.evaluate("async()=> (await chrome.runtime.getContexts({contextTypes:['OFFSCREEN_DOCUMENT']})).length")==0
        print('PASS real extension offscreen messaging with mocked OCR engine and cleanup')
    finally:ctx.close()
