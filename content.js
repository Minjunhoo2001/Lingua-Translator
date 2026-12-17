(() => {
  let selectionContext='',prefs={...Lingua.defaults},selected='',host=null,generation=0,rect=null,pointer=null,ctrlTap=null;
  Lingua.settings().then(p=>prefs=p).catch(()=>{});
  chrome.storage.onChanged.addListener((changes,area)=>{if(area==='local'&&changes.settings){prefs=Lingua.mergeSettings(changes.settings.newValue);ctrlTap=null;if(!prefs.selection&&prefs.hoverShortcut==='off')close();}});
  const css=`:host{all:initial;position:fixed;z-index:2147483647;color-scheme:dark;font:13px/1.5 system-ui,'Microsoft YaHei',sans-serif;color:#edf5ef}*{box-sizing:border-box}[hidden]{display:none!important}button,select{font:inherit;color:inherit;cursor:pointer}button:disabled{opacity:.55;cursor:wait}.bubble,.card{background:#18211f;color:#edf5ef;border:1px solid #4b6359;border-radius:11px;box-shadow:0 8px 32px #0005}.bubble{padding:7px 12px;font-weight:600;white-space:nowrap;color:#b9e9cd}.card{width:min(350px,calc(100vw - 16px));max-height:calc(100vh - 16px);overflow:auto;padding:13px}.top,.langs,.actions{display:flex;align-items:center;gap:7px}.top{justify-content:space-between;font-size:15px;font-weight:700}.top button,.actions button{background:none;border:none;color:#a6d8be;padding:4px}.langs{margin:10px 0}.langs select{min-width:0;flex:1;background:#26342f;border:1px solid #4b6359;border-radius:5px;padding:6px}.original,.result{white-space:pre-wrap;overflow-wrap:anywhere;max-height:140px;overflow:auto}.original{font-size:12px;color:#aab9b3;border-bottom:1px solid #3b4d46;padding-bottom:8px}.result{margin-top:10px;font-size:14px}.status{font-size:12px;color:#aab9b3;margin-top:7px}.error{color:#ffb8af}.actions{justify-content:flex-end;margin-top:7px}.actions .go{background:#a6d8be;color:#182d23;border-radius:5px;padding:6px 10px;font-weight:600}`;
  function close(){generation++;host?.remove();host=null;}
  function position(){if(!host||!rect)return;const w=host.offsetWidth,h=host.offsetHeight;host.style.left=`${Math.max(8,Math.min(rect.left,innerWidth-w-8))}px`;const below=rect.bottom+8;host.style.top=`${below+h<=innerHeight-8?Math.max(8,below):Math.max(8,Math.min(rect.top-h-8,innerHeight-h-8))}px`;}
  function root(){close();host=document.createElement('div');host.setAttribute('data-lingua-overlay','');const shadow=host.attachShadow({mode:'closed'});const style=document.createElement('style');style.textContent=css;shadow.append(style);document.documentElement.append(host);return shadow;}
  function el(tag,text,cls){const e=document.createElement(tag);if(text)e.textContent=text;if(cls)e.className=cls;return e;}
  function readSelection(){const s=window.getSelection();if(!s||s.isCollapsed||!s.rangeCount)return null;const anchor=s.anchorNode?.parentElement;if(anchor?.closest('input,textarea,[contenteditable]:not([contenteditable="false"]),[data-lingua-translation],[data-lingua-overlay]'))return null;const range=s.getRangeAt(0);const fragment=range.cloneContents();fragment.querySelectorAll('[data-lingua-translation],[data-lingua-overlay]').forEach(n=>n.remove());const text=(fragment.textContent||'').trim();if(!text)return null;const end=range.endContainer;const endElement=end.nodeType===Node.ELEMENT_NODE?end:end.parentElement;return {text,rect:range.getBoundingClientRect(),node:blockFor(endElement)||blockFor(anchor)};}
  function showBubble(){if(!prefs.selection)return;const s=readSelection();if(!s){close();return;}selected=s.text;selectionContext=blockText(s.node);rect=s.rect;const shadow=root(),b=el('button','文 A  ·  翻译','bubble');b.type='button';b.addEventListener('pointerdown',e=>e.preventDefault());b.onclick=()=>showCard(true);shadow.append(b);position();}
  function showCard(auto,mode='划词翻译'){const text=selected;const shadow=root();const id=generation;const card=el('section','','card');const top=el('div','','top'),title=el('span','Lingua.  '+mode),x=el('button','×');x.title='关闭';x.onclick=close;top.append(title,x);const langs=el('div','','langs'),source=el('select'),target=el('select');source.setAttribute('aria-label','源语言');target.setAttribute('aria-label','目标语言');Lingua.fill(source,true);Lingua.fill(target);source.value=prefs.source;target.value=prefs.target;langs.append(source,target);const orig=el('div',text,'original'),result=el('div','','result'),status=el('div','','status');status.setAttribute('role','status');const actions=el('div','','actions'),copy=el('button','复制'),go=el('button','翻译','go');copy.disabled=true;const star=el('button','收藏'),speak=el('button','发音');star.hidden=speak.hidden=true;actions.append(star,speak,copy,go);let lastResult=null;star.onclick=async()=>{try{await Lingua.saveWord(lastResult,selectionContext,location.origin+location.pathname);note('已收藏到生词本。');}catch(e){note(e.message,true);}};speak.onclick=()=>{try{Lingua.speak(text);note('正在播放本地发音。');}catch(e){note(e.message,true);}};card.append(top,langs,orig,result,status,actions);shadow.append(card);position();
    function note(t,error=false){if(id!==generation)return;status.textContent=t;status.classList.toggle('error',error);position();}
    async function run(){if(go.disabled)return;go.disabled=true;copy.disabled=true;star.hidden=speak.hidden=true;result.textContent='';note('正在识别语言…');try{const r=await Lingua.translate(text,source.value,target.value,note,{text:translationContext(selectionContext)});if(id!==generation)return;result.textContent=r.translation;copy.disabled=false;lastResult=r;star.hidden=!(r.source==='en'&&Lingua.isWord(text)&&!r.same);speak.hidden=!(r.source==='en'&&Lingua.isWord(text));note(r.same?'原文与目标语言相同。':`${(Lingua.languages[r.source]||'自动识别')} → ${Lingua.languages[r.target]}`);await Lingua.save(r);}catch(e){note(e.message||String(e),true);}finally{go.disabled=false;position();}}
    go.onclick=run;copy.onclick=async()=>{try{await Lingua.copy(result.textContent);note('已复制译文。');}catch{note('复制失败，请手动选中译文。',true);}};if(auto)run();
  }
  // Pointer translation: prefer explicit selection, otherwise the text block under the cursor.
  const editable='input,textarea,select,button,[role="textbox"],[contenteditable]:not([contenteditable="false"])';
  const excluded='[data-lingua-word-hover],[data-lingua-overlay],[data-lingua-page-ui],[data-lingua-translation],script,style,noscript,pre,code,svg,canvas,video,audio';
  const blocks='p,h1,h2,h3,h4,h5,h6,li,blockquote,figcaption,caption,td,th,dt,dd,label,summary';
  const nestedBlocks='p,h1,h2,h3,h4,h5,h6,li,blockquote,figcaption,td,th,dt,dd,section,article,div,ul,ol,table';
  // Ctrl inserts one independent translation per source block. No original text is replaced.
  const inlineEntries=new Map();
  const inlineOwners=new WeakMap();
  const inlineStyle='display:block!important;position:static!important;float:none!important;margin:.35em 0 .65em!important;padding:0 0 0 .65em!important;border:0!important;border-inline-start:2px solid #86a998!important;color:inherit!important;opacity:.88!important;font:inherit!important;font-size:.91em!important;font-weight:400!important;white-space:pre-wrap!important;overflow-wrap:anywhere!important;text-align:start!important;';
  function blockFor(hit){
    if(!hit||hit.closest(`${editable},${excluded}`))return null;
    const known=hit.closest(blocks);
    if(known&&!known.querySelector(nestedBlocks))return known;
    // For plain div-based articles use the closest small text block, never a page-wide container.
    let node=hit;
    while(node.parentElement&&!node.matches('div,p,section,article,main,body,html')&& !node.parentElement.querySelector(nestedBlocks)&&!node.parentElement.matches('body,html,main,article,section,nav,header,footer'))node=node.parentElement;
    if(['HTML','BODY','MAIN','ARTICLE','SECTION','NAV','HEADER','FOOTER'].includes(node.tagName)||node.querySelector(nestedBlocks)||node.closest(`${editable},${excluded}`))return null;
    return node;
  }
  function blockText(node){
    if(!node)return '';
    const pieces=[];
    const walk=document.createTreeWalker(node,NodeFilter.SHOW_TEXT,{acceptNode(t){
      const parent=t.parentElement;
      if(!parent||parent.closest(`${editable},${excluded},[hidden],[aria-hidden="true"]`))return NodeFilter.FILTER_REJECT;
      const st=getComputedStyle(parent);
      if(st.display==='none'||st.visibility==='hidden')return NodeFilter.FILTER_REJECT;
      const range=document.createRange();range.selectNodeContents(t);
      return range.getClientRects().length?NodeFilter.FILTER_ACCEPT:NodeFilter.FILTER_REJECT;
    }});
    while(walk.nextNode())pieces.push(walk.currentNode.textContent);
    return pieces.join('').replace(/\s+/g,' ').trim();
  }
  function pointText(){
    if(!pointer)return null;
    const {x,y}=pointer,hit=document.elementFromPoint(x,y);
    const own=hit?.closest('[data-lingua-translation]');
    const node=own?(inlineOwners.get(own)||Lingua.pageMode?.owner(own)):blockFor(hit);
    if(!node)return null;
    const text=blockText(node);
    if(!text||!/[\p{L}\p{N}]/u.test(text))return null;
    return {text,node,rect:{left:x,top:y,bottom:y}};
  }
  function removeInline(node){const entry=inlineEntries.get(node);if(!entry)return false;inlineEntries.delete(node);entry.view.remove();return true;}
  function clearInline(){for(const node of inlineEntries.keys())removeInline(node);}
  function hasInline(node){const entry=inlineEntries.get(node);if(entry&&!entry.view.isConnected){removeInline(node);return false;}return !!entry;}
  Lingua.inlineMode={has:hasInline,clear:clearInline};
  function translationContext(context=''){return [(document.title||'').trim().slice(0,250),context].filter(Boolean).join('\n').slice(0,700);}
  function toggleInline(s){
    close();
    const node=s.node;
    if(!node||!node.isConnected){selected=s.text;selectionContext=blockText(s.node);rect=s.rect;showCard(true,'快捷翻译');return;}
    // If full-page mode already translated the block, Ctrl simply removes that translation.
    if(removeInline(node)||Lingua.pageMode?.remove(node))return;
    for(const [n,e] of inlineEntries)if(!n.isConnected||!e.view.isConnected)removeInline(n);
    const view=el('span','正在翻译…');view.setAttribute('data-lingua-translation','');view.setAttribute('data-lingua-inline','');view.setAttribute('translate','no');view.setAttribute('role','status');view.dir='auto';view.lang=prefs.target;view.style.cssText=inlineStyle;
    // Avoid inserting the translation inside a clickable link or an inline-only container.
    if(node.matches('a,span,strong,b,em,i,label,summary')||getComputedStyle(node).display==='inline')node.after(view);else node.append(view);
    const snapshot=blockText(node),source=prefs.source,target=prefs.target,entry={view};inlineEntries.set(node,entry);inlineOwners.set(view,node);
    const current=()=>inlineEntries.get(node)===entry&&view.isConnected&&node.isConnected;
    const progress=t=>{if(current())view.textContent=t;};
    async function run(){
      if(!current())return;
      progress('正在翻译…');
      try{
        const r=await Lingua.translate(s.text,source,target,progress,{heading:/^H[1-6]$/.test(node.tagName),text:translationContext(s.text===snapshot?'':snapshot)});
        if(!current())return;
        if(blockText(node)!==snapshot){removeInline(node);return;}
        view.textContent=r.same?'原文与目标语言相同。':r.translation;
        view.lang=r.target;view.removeAttribute('role');
        await Lingua.save(r);
      }catch(e){
        if(!current())return;
        view.textContent=(e.message||String(e))+' ';
        const retry=el('button','重试');retry.type='button';retry.style.cssText='font:inherit;color:inherit;background:transparent;border:1px solid #86a998;border-radius:4px;padding:2px 7px;cursor:pointer;';retry.onclick=event=>{event.preventDefault();event.stopPropagation();run();};view.append(retry);
      }
    }
    run();
  }
  function track(e){if(e.pointerType==='touch')return;pointer={x:e.clientX,y:e.clientY};}
  document.addEventListener('pointermove',track,{passive:true,capture:true});
  document.addEventListener('pointerdown',e=>{ctrlTap=null;track(e);},{passive:true,capture:true});
  document.addEventListener('wheel',()=>{ctrlTap=null;},{passive:true,capture:true});
  document.documentElement.addEventListener('pointerleave',()=>{pointer=null;});
  window.addEventListener('blur',()=>{pointer=null;ctrlTap=null;});
  document.addEventListener('visibilitychange',()=>{if(document.hidden)ctrlTap=null;});
  function editing(e){return e.composedPath().includes(host)||e.composedPath().some(n=>n instanceof Element&&n.closest(editable))||document.activeElement?.closest(editable);}
  // A lone Ctrl tap triggers on release. Never intercept normal keyboard events.
  document.addEventListener('keydown',e=>{
    if(e.key!=='Control'){ctrlTap=null;return;}
    if(e.repeat){ctrlTap=null;return;}
    if(ctrlTap||prefs.hoverShortcut==='off'||e.isComposing||e.altKey||e.shiftKey||e.metaKey||editing(e)){ctrlTap=null;return;}
    ctrlTap={code:e.code,time:performance.now()};
  },true);
  document.addEventListener('keyup',e=>{
    if(e.key!=='Control')return;
    const tap=ctrlTap;ctrlTap=null;
    if(!tap||tap.code!==e.code||performance.now()-tap.time>700||prefs.hoverShortcut==='off'||e.ctrlKey||e.altKey||e.shiftKey||e.metaKey||e.isComposing||editing(e))return;
    const s=readSelection()||pointText();
    if(!s)return;
    if(prefs.hoverDisplay==='popup'){selected=s.text;selectionContext=blockText(s.node);rect=s.rect;showCard(true,'快捷翻译');}else toggleInline(s);
  },true);
  document.addEventListener('pointerup',e=>{if(host&&e.composedPath().includes(host))return;if(e.button!==0)return;showBubble();});
  document.addEventListener('keyup',e=>{if(e.key==='Escape'){close();return;}if(host&&e.composedPath().includes(host))return;if(e.shiftKey&&e.key.startsWith('Arrow'))showBubble();});
  window.addEventListener('resize',close);window.addEventListener('scroll',e=>{if(e.target===document||e.target===window)close();},true);
  chrome.runtime.onMessage.addListener((message,sender,reply)=>{if(sender.id===chrome.runtime.id&&message?.type==='lingua:selection')reply({text:readSelection()?.text||(host?selected:'')});});
})();
