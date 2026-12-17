/* Only the extension background can request local OCR. No external scripts or uploads. */
let busy=false;
async function recognizeScreenshot(data,lang){
 if(busy)throw Error('OCR 正忙，请稍后重试。');
 if(!/^data:image\/(png|jpeg);base64,/.test(data||'')||data.length>7000000||!['eng','chi_sim','chi_tra','jpn','kor','fra','deu','spa'].includes(lang))throw Error('OCR 参数无效。');
 if(typeof globalThis.Tesseract?.createWorker!=='function')throw Error('尚未安装 OCR 引擎，请运行 setup-ocr.cmd，然后重新加载插件。');
 busy=true;let worker,timer;let expired=false;
 const task=(async()=>{const r=await fetch(chrome.runtime.getURL('ocr/lang/'+lang+'.traineddata'));if(!r.ok)throw Error('未安装 '+lang+' 语言包，请运行 setup-ocr.cmd '+lang+'。');if(r.body)await r.body.cancel();
 worker=await Tesseract.createWorker(lang,1,{workerPath:chrome.runtime.getURL('ocr/vendor/worker.min.js'),corePath:chrome.runtime.getURL('ocr/vendor/tesseract-core-lstm.wasm.js'),langPath:chrome.runtime.getURL('ocr/lang'),workerBlobURL:false,gzip:false,cacheMethod:'none'});
 if(expired){await worker.terminate();throw Error('OCR 超时');}
 const result=await worker.recognize(data);const text=result.data.text.trim();if(!text)throw Error('未识别到文字，请重新框选清晰区域。');if(text.length>24000)throw Error('识别文字过多，请缩小截图范围。');return text;
 })();
 try{return await Promise.race([task,new Promise((_,reject)=>{timer=setTimeout(()=>{expired=true;reject(Error('OCR 超时，请缩小截图区域后重试。'));},120000);})]);}finally{clearTimeout(timer);if(worker)await worker.terminate().catch(()=>{});busy=false;}
}
chrome.runtime.onMessage.addListener((m,s,reply)=>{if(m?.type!=='lingua:ocr-recognize-offscreen'||s.id!==chrome.runtime.id||s.tab)return;recognizeScreenshot(m.data,m.lang).then(text=>reply({ok:true,text}),e=>reply({ok:false,error:e.message}));return true;});
