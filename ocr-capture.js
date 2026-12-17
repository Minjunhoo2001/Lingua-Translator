/* Screenshot pixels stay in extension contexts; OCR runs in an offscreen document. */
function ocrCropGeometry(rect,viewport,width,height){
 const vals=[rect?.x,rect?.y,rect?.width,rect?.height,viewport?.width,viewport?.height,width,height];if(!vals.every(Number.isFinite)||viewport.width<=0||viewport.height<=0||width<=0||height<=0||rect.width<12||rect.height<12||rect.x<0||rect.y<0||rect.x+rect.width>viewport.width+1||rect.y+rect.height>viewport.height+1)throw Error('截图区域无效');
 const sx=width/viewport.width,sy=height/viewport.height,x=Math.max(0,Math.floor(rect.x*sx)),y=Math.max(0,Math.floor(rect.y*sy)),w=Math.min(width-x,Math.ceil((rect.x+rect.width)*sx)-x),h=Math.min(height-y,Math.ceil((rect.y+rect.height)*sy)-y);if(w<1||h<1)throw Error('截图区域为空');const scale=Math.min(1,2400/Math.max(w,h));return {x,y,w,h,outW:Math.max(1,Math.round(w*scale)),outH:Math.max(1,Math.round(h*scale))};
}
const ocrLanguages={en:'eng',zh:'chi_sim','zh-Hant':'chi_tra',ja:'jpn',ko:'kor',fr:'fra',de:'deu',es:'spa'};
function ocrLanguage(source){if(!Object.hasOwn(ocrLanguages,source))throw Error('截图识别暂不支持该源语言，请选择英语、中文、日语、韩语、法语、德语或西班牙语。');return ocrLanguages[source];}
let ocrCaptureBusy=false;
async function captureOCR(m,s){if(ocrCaptureBusy)throw Error('正在处理另一张截图');if(!s.tab?.id||s.frameId!==0||!/^https?:/.test(s.url||''))throw Error('不支持此页面');ocrCaptureBusy=true;try{
 const active=async()=>{const [t]=await chrome.tabs.query({active:true,windowId:s.tab.windowId});if(t?.id!==s.tab.id||t.url!==s.tab.url)throw Error('截图期间切换了网页');};await active();
 const uri=await chrome.tabs.captureVisibleTab(s.tab.windowId,{format:'png'});await active();const bitmap=await createImageBitmap(await (await fetch(uri)).blob());let blob;try{const g=ocrCropGeometry(m.rect,m.viewport,bitmap.width,bitmap.height);const canvas=new OffscreenCanvas(g.outW,g.outH);canvas.getContext('2d').drawImage(bitmap,g.x,g.y,g.w,g.h,0,0,g.outW,g.outH);blob=await canvas.convertToBlob({type:'image/png'});if(blob.size>5000000)blob=await canvas.convertToBlob({type:'image/jpeg',quality:.9});}finally{bitmap.close();}
 if(blob.size>5000000)throw Error('截图太大，请缩小区域');const bytes=new Uint8Array(await blob.arrayBuffer());let raw='';for(let i=0;i<bytes.length;i+=8192)raw+=String.fromCharCode(...bytes.subarray(i,i+8192));const data='data:'+blob.type+';base64,'+btoa(raw);const source=m.source==='auto'?'en':m.source;const lang=ocrLanguage(source);
 const contexts=await chrome.runtime.getContexts({contextTypes:['OFFSCREEN_DOCUMENT'],documentUrls:[chrome.runtime.getURL('ocr-offscreen.html')]});
 if(!contexts.length)await chrome.offscreen.createDocument({url:'ocr-offscreen.html',reasons:['WORKERS'],justification:'Run local OCR worker on a user-selected screenshot without opening a new tab.'});
 try{await chrome.tabs.sendMessage(s.tab.id,{type:'lingua:ocr-progress',job:m.job,status:'正在识别图片文字…'},s.documentId?{documentId:s.documentId}:{frameId:0}).catch(()=>{});
 const result=await chrome.runtime.sendMessage({type:'lingua:ocr-recognize-offscreen',data,lang});if(!result?.ok)throw Error(result?.error||'OCR 后台识别失败');return {text:result.text,source};
 }finally{await chrome.offscreen.closeDocument().catch(()=>{});}
 }finally{ocrCaptureBusy=false;}}
if(typeof module!=='undefined')module.exports={ocrCropGeometry,ocrLanguage};
