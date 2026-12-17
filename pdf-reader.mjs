import {ARCHIVE,pmcId,articleURL,fetchPDF,archivePDF} from './pdf-online.mjs';
const $=id=>document.getElementById(id);
const L=globalThis.Lingua, layout=globalThis.PDFLayout;
const names={fast:'Chrome 本地',google:'Google Cloud',baidu:'百度翻译',microsoft:'Microsoft',precise:'Ollama 本地'};
let lib=null,doc=null,loading=null,renderTask=null,page=1,zoom=1,version=0,docVersion=0,rows=[],batchToken=0,running=false,busyPage=false,hover=null,ctrlAt=0,ctrlCombo=false,cache=new Map(),prefs=L.defaults,consent=new Set();
const status=t=>{$('status').textContent=t;};
const cloud=e=>['google','baidu','microsoft'].includes(e);
L.fill($('source'),true);L.fill($('target'));
function controls(){const ready=!!doc&&!busyPage;for(const id of ['page-number','zoom-out','zoom-in'])$(id).disabled=!ready;$('prev').disabled=!ready||page<=1;$('next').disabled=!ready||page>=doc?.numPages;$('batch').disabled=!ready||!rows.length||running||rows.some(r=>r.pending);$('stop').disabled=!running;$('restore').disabled=!ready||!rows.length;}
function stop(){batchToken++;running=false;controls();}
function resetRows(){stop();rows=[];hover=null;ctrlAt=0;$('cards').replaceChildren();$('hits').replaceChildren();$('inline-paper').replaceChildren();$('paper').classList.remove('inline');}
function currentKey(r,e){return JSON.stringify([page,r.index,$('source').value,$('target').value,e,r.text]);}
function highlight(r){for(const row of rows){const active=row===r;row.card.classList.toggle('active',active);row.inline?.classList.toggle('active',active);for(const hit of row.hits)hit.classList.toggle('active',active);}}
function show(r,txt,error=false){if(r.inline)r.inline.hidden=false;r.output.hidden=false;r.output.textContent=txt;r.output.classList.toggle('error',error);r.visible=!error;r.button.textContent=error?'重试':'收起';}
function hide(r){r.request++;r.pending=false;r.visible=false;r.output.hidden=true;if(r.inline)r.inline.hidden=true;r.button.textContent='译';controls();}
function resetTranslations(){stop();for(const r of rows)hide(r);status('已恢复原文，可重新翻译。');}
function consentFor(e){if(!cloud(e)||consent.has(e))return true;if(!confirm(`使用 ${names[e]} 会把所选 PDF 文字发送给服务商，可能产生费用。请勿发送保密文件。是否允许本次打开的文档使用该引擎？`))return false;consent.add(e);return true;}
async function translate(r,{toggle=true,engine=prefs.quality,token=null}={}){
  if(!rows.includes(r)||busyPage)return false;
  if(r.pending){if(toggle)hide(r);return false;}
  if(r.visible){if(toggle)hide(r);return true;}
  if(!consentFor(engine))return false;
  const v=version,request=++r.request,key=currentKey(r,engine),s=$('source').value,t=$('target').value;
  const valid=()=>version===v&&rows.includes(r)&&r.request===request&&(token===null||token===batchToken);
  const cached=cache.get(key);if(cached!==undefined){show(r,cached);return true;}
  r.pending=true;if(r.inline)r.inline.hidden=false;r.button.textContent='取消';r.output.hidden=false;r.output.classList.remove('error');r.output.textContent='正在翻译…';controls();
  try{const parts=[];for(const text of layout.chunks(r.text,engine==='precise'?1500:3500)){if(!valid())return false;const result=await L.translate(text,s,t,progress=>{if(valid())r.output.textContent=progress;},{expectedEngine:engine,heading:r.text.length<70});if(!valid())return false;parts.push(result.translation);}const value=parts.join('\n');cache.set(key,value);if(cache.size>300)cache.delete(cache.keys().next().value);show(r,value);return true;}
  catch(e){if(valid())show(r,e.message||String(e),true);return false;}
  finally{if(version===v&&r.request===request){r.pending=false;if(!valid()){r.output.hidden=true;if(r.inline)r.inline.hidden=true;r.button.textContent='译';}controls();}}
}
function addCard(block,index,viewport){const card=document.createElement('article');card.className='card';const head=document.createElement('div');head.className='card-head';const label=document.createElement('span');label.textContent=`文本块 ${index+1}`;const button=document.createElement('button');button.textContent='译';const text=document.createElement('p');text.textContent=block.text;const output=document.createElement('div');output.className='translation';output.hidden=true;head.append(label,button);card.append(head,text,output);$('cards').append(card);const row={index,text:block.text,card,button,output,hits:[],rects:[],request:0,visible:false,pending:false};rows.push(row);
  button.onclick=()=>translate(row);card.addEventListener('mouseenter',()=>{hover=row;highlight(row);});card.addEventListener('mouseleave',()=>{if(hover===row)hover=null;highlight(null);});
  for(const line of block.lines){if(line.rotated)continue;const a=viewport.convertToViewportPoint(line.x,line.y+line.h),b=viewport.convertToViewportPoint(line.right,line.y-line.h*.2);const x=Math.min(a[0],b[0]),y=Math.min(a[1],b[1]),w=Math.abs(b[0]-a[0]),h=Math.abs(b[1]-a[1]);if(w<1||h<1)continue;const hit=document.createElement('button');hit.className='hit';hit.style.cssText=`left:${x}px;top:${y}px;width:${w}px;height:${h}px`;hit.title='轻按 Ctrl 或点击翻译此文本块';hit.setAttribute('aria-label',`翻译文本块 ${index+1}`);hit.tabIndex=-1;hit.addEventListener('mouseenter',()=>{hover=row;highlight(row);});hit.addEventListener('mouseleave',()=>{if(hover===row)hover=null;highlight(null);});hit.onclick=()=>{translate(row);};$('hits').append(hit);row.hits.push(hit);row.rects.push({x,y,w,h});}
}
function buildInline(viewport,canvas){
 const root=$('inline-paper');root.replaceChildren();root.style.width=canvas.width+'px';
 const bands=layout.bands(rows.map(r=>({index:r.index,lines:r.rects})),canvas.height);let start=0;
 for(const {end,indices} of bands){
   if(end>start){const strip=document.createElement('div');strip.className='pdf-strip';strip.style.cssText=`width:${canvas.width}px;height:${end-start}px`;const slice=document.createElement('canvas');slice.width=canvas.width;slice.height=end-start;slice.getContext('2d').drawImage(canvas,0,start,canvas.width,end-start,0,0,canvas.width,end-start);strip.append(slice);
     for(const r of rows)r.rects.forEach((rect,i)=>{if(rect.y+rect.h/2>=start&&rect.y+rect.h/2<end){const hit=r.hits[i];hit.style.top=(rect.y-start)+'px';strip.append(hit);}});root.append(strip);}
   const band=document.createElement('div');band.className='inline-band';for(const index of indices){const r=rows[index],inline=document.createElement('div');inline.className='inline-row';inline.hidden=true;const x=Math.max(12,Math.min(...r.rects.map(l=>l.x))),right=Math.min(canvas.width-12,Math.max(...r.rects.map(l=>l.x+l.w)));const w=Math.min(canvas.width-x-8,Math.max(right-x,Math.min(240,canvas.width-x-8)));inline.style.marginLeft=x+'px';inline.style.width=Math.max(20,w)+'px';inline.append(r.output,r.button);r.inline=inline;inline.addEventListener('mouseenter',()=>{hover=r;highlight(r);});inline.addEventListener('mouseleave',()=>{if(hover===r)hover=null;highlight(null);});band.append(inline);}root.append(band);start=end;
 }
 // A rotated or unpositioned text block is kept at the page end, rather than dropped.
 for(const r of rows.filter(r=>!r.inline)){const inline=document.createElement('div');inline.className='inline-row';inline.hidden=true;inline.append(r.output,r.button);r.inline=inline;root.append(inline);}
 $('paper').classList.add('inline');
}
async function showPage(n){if(!doc||busyPage)return;const v=++version;busyPage=true;resetRows();page=Math.min(doc.numPages,Math.max(1,n));$('page-number').value=page;$('page-total').textContent=doc.numPages;controls();status(`正在读取第 ${page} 页…`);try{const p=await doc.getPage(page);if(v!==version)return;const base=p.getViewport({scale:1});const fit=Math.max(200,Math.min(1050,$('paper-scroll').clientWidth-32))/base.width;const scale=Math.min(3,fit*zoom,Math.sqrt(10000000/(base.width*base.height)));const viewport=p.getViewport({scale});const canvas=$('canvas');canvas.width=Math.ceil(viewport.width);canvas.height=Math.ceil(viewport.height);canvas.style.width=viewport.width+'px';canvas.style.height=viewport.height+'px';$('paper').hidden=false;$('empty').hidden=true;renderTask=p.render({canvas,viewport});await renderTask.promise;if(v!==version)return;const content=await p.getTextContent();if(v!==version)return;layout.blocks(content.items).forEach((b,i)=>addCard(b,i,viewport));buildInline(viewport,canvas);$('paper-scroll').scrollTop=0;$('cards').scrollTop=0;status(rows.length?`第 ${page} 页 · ${rows.length} 个文本块。指向正文轻按 Ctrl，译文直接插入页面；再按收起。`:'本页没有可提取文字，可能是扫描件。请使用 OCR 或选择有文本层的 PDF。');}catch(e){if(v===version)status('读取页面失败：'+(e.message||e));}finally{if(v===version){busyPage=false;renderTask=null;controls();}}}
async function openFile(file){if(!file)return;if(!/\.pdf$/i.test(file.name)&&file.type!=='application/pdf'){status('请选择 PDF 文件。');return;}if(file.size>150*1024*1024){status('此版本支持不超过 150 MB 的本地 PDF。');return;}if(!lib){status('请先运行 setup-pdf.cmd 安装 PDF.js 阅读引擎。');return;}
  onlineActions(false);$('data-source').hidden=true;const dv=++docVersion;version++;busyPage=true;resetRows();cache.clear();consent.clear();renderTask?.cancel();renderTask=null;const old=loading;loading=null;doc=null;$('paper').hidden=true;$('empty').hidden=false;controls();status('正在打开 PDF…');try{if(old)await old.destroy().catch(()=>{});const data=new Uint8Array(await file.arrayBuffer());if(dv!==docVersion)return;const asset=n=>new URL('pdfjs/'+n+'/',location.href).href;loading=lib.getDocument({data,cMapUrl:asset('cmaps'),cMapPacked:true,standardFontDataUrl:asset('standard_fonts'),wasmUrl:asset('wasm'),iccUrl:asset('iccs'),isEvalSupported:false,enableXfa:false,disableWorkerRendering:true});loading.onPassword=(update,reason)=>{if(dv!==docVersion)return;const pass=prompt(reason===2?'密码错误，请重新输入 PDF 密码':'请输入 PDF 密码');if(pass===null){loading.destroy().catch(()=>{});return;}update(pass);};const d=await loading.promise;if(dv!==docVersion)return;doc=d;busyPage=false;page=1;zoom=1;$('zoom-label').textContent='适应宽度';$('filename').textContent=file.name;$('page-total').textContent=d.numPages;await showPage(1);}catch(e){if(dv===docVersion){busyPage=false;status('打开失败：'+(e.message||e));controls();}}}
$('choose').onclick=()=>$('file').click();$('file').onchange=()=>{const file=$('file').files[0];$('file').value='';openFile(file);};$('paper-scroll').addEventListener('dragover',e=>e.preventDefault());$('paper-scroll').addEventListener('drop',e=>{e.preventDefault();openFile(e.dataTransfer.files[0]);});
$('prev').onclick=()=>showPage(page-1);$('next').onclick=()=>showPage(page+1);$('page-number').onchange=()=>showPage(Math.round(Number($('page-number').value))||1);$('zoom-out').onclick=()=>{zoom=Math.max(.5,zoom-.25);$('zoom-label').textContent=Math.round(zoom*100)+'%';showPage(page);};$('zoom-in').onclick=()=>{zoom=Math.min(2.5,zoom+.25);$('zoom-label').textContent=Math.round(zoom*100)+'%';showPage(page);};$('restore').onclick=resetTranslations;$('stop').onclick=()=>{stop();status('已停止本页翻译；已完成译文保留。');};
$('batch').onclick=async()=>{if(running||busyPage||!rows.length)return;const engine=prefs.quality;const pending=rows.filter(r=>!r.visible);if(!pending.length){status('本页已全部显示译文。');return;}const count=pending.reduce((n,r)=>n+r.text.length,0);if(cloud(engine)&&!confirm(`本页尚有 ${pending.length} 个文本块（约 ${count.toLocaleString()} 字符）。使用 ${names[engine]} 会发送这些文字并可能产生费用。是否继续？`))return;if(cloud(engine))consent.add(engine);const token=++batchToken,v=version;running=true;controls();let ok=0,failed=0;for(const r of pending){if(token!==batchToken||v!==version)break;status(`正在翻译本页 ${ok+failed+1}/${pending.length}…`);if(await translate(r,{toggle:false,engine,token}))ok++;else failed++;if(failed>=3)break;}if(token===batchToken&&v===version){running=false;controls();status(`本页翻译结束：成功 ${ok}，失败 ${failed}，未处理 ${pending.length-ok-failed}。`);}};
for(const id of ['source','target'])$(id).onchange=resetTranslations;
addEventListener('keydown',e=>{if(e.key==='Control'&&!e.repeat&&!e.altKey&&!e.shiftKey&&!e.metaKey){ctrlAt=Date.now();ctrlCombo=false;}else if(e.ctrlKey)ctrlCombo=true;});addEventListener('keyup',e=>{if(e.key!=='Control')return;const now=Date.now(),trigger=ctrlAt&&!ctrlCombo&&now-ctrlAt<=700;ctrlAt=0;if(!trigger||!hover||prefs.hoverShortcut==='off'||/^(INPUT|SELECT|TEXTAREA)$/.test(document.activeElement?.tagName))return;const r=hover;translate(r);});addEventListener('blur',()=>{ctrlAt=0;hover=null;});
try{prefs=await L.settings();$('source').value=prefs.source;$('target').value=prefs.target;$('engine').textContent=names[prefs.quality]||names.fast;chrome.storage.onChanged.addListener((changes,area)=>{if(area==='local'&&changes.settings){const old=prefs.quality;prefs=L.mergeSettings(changes.settings.newValue);$('engine').textContent=names[prefs.quality]||names.fast;if(old!==prefs.quality)resetTranslations();}});}catch(e){status('读取设置失败：'+e.message);}
try{lib=await import('./pdfjs/build/pdf.mjs');lib.GlobalWorkerOptions.workerSrc=new URL('./pdfjs/build/pdf.worker.mjs',import.meta.url).href;}catch(e){$('setup').hidden=false;status('PDF 阅读器尚未初始化。其他翻译功能不受影响。');}
controls();

let onlineURL=null, onlineBusy=false;
function onlineActions(show){$('retry-session').hidden=!show||onlineURL?.protocol!=='https:';$('retry-archive').hidden=!show||!onlineURL||!pmcId(onlineURL);$('article-link').hidden=!show||!onlineURL||!articleURL(onlineURL);}
async function retrieveOnline(mode='direct'){
 if(!onlineURL||onlineBusy||!lib)return;
 const dv=docVersion,u=onlineURL;onlineBusy=true;onlineActions(false);$('data-source').hidden=true;
 try{
  status(mode==='archive'?'正在从 NLM 官方开放文献存档读取 PDF…':mode==='session'?'正在使用当前网站会话重试…':'正在从原网站读取 PDF…');
  const blob=mode==='archive'?await archivePDF(pmcId(u)):await fetchPDF(u.href,{session:mode==='session'});
  if(dv!==docVersion)return;
  const name=mode==='archive'?pmcId(u)+'.pdf':decodeURIComponent(u.pathname.split('/').pop()||'document.pdf').replace(/\.pdf$/i,'')+'.pdf';
  await openFile(new File([blob],name,{type:'application/pdf'}));
  if(mode==='archive'&&doc&&docVersion===dv+1){$('data-source').hidden=false;$('data-source').textContent='PDF 来源：NIH / NLM PMC Article Datasets（官方公开正式版存档，可能与原链接版次不同）';}
 }catch(e){if(dv===docVersion){status('在线 PDF 读取失败：'+e.message+'。请选择下方重试方式，或返回原 PDF 下载。');onlineActions(true);}}
 finally{onlineBusy=false;}
}
$('retry-session').onclick=()=>{if(confirm('允许使用你当前网站的登录会话，仅向原始 HTTPS 网站重新请求此 PDF？不会读取或保存 Cookie 内容。'))retrieveOnline('session');};
$('retry-archive').onclick=async()=>{try{if(!await chrome.permissions.request({origins:[ARCHIVE+'/*']}))throw Error('未授权访问 NLM 官方公开存档');retrieveOnline('archive');}catch(e){status(e.message);}};
$('article-link').onclick=()=>{if(onlineURL&&articleURL(onlineURL))location.assign(articleURL(onlineURL));};
async function loadOnline(){const token=location.hash.slice(1);if(!/^[a-f0-9-]{36}$/i.test(token))return;try{const key='pdf:'+token;const stored=(await chrome.storage.session.get(key))[key];if(!stored)throw Error('链接会话已过期，请回到原 PDF 后重新打开。');const u=new URL(stored.url);if(!/^https?:$/.test(u.protocol)||u.username||u.password)throw Error('不支持此链接。');onlineURL=u;$('original-link').hidden=false;$('original-link').onclick=()=>location.assign(u.href);if(!lib){status('请先运行 setup-pdf.cmd 安装 PDF.js，再刷新此页。');return;}if(stored.source in L.languages||stored.source==='auto')$('source').value=stored.source;if(stored.target in L.languages)$('target').value=stored.target;await retrieveOnline();}catch(e){status('在线 PDF 读取失败：'+e.message);}}
loadOnline();
