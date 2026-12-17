/* Optional English word lookup. No automatic history writes, no page context sent. */
(() => {
  let prefs={...Lingua.defaults},candidate=null,host=null,job=null,wait=null,leave=null,epoch=0,lastRequest=0;
  const cache=new Map();
  const blocked='input,textarea,select,button,form,[role="textbox"],[contenteditable]:not([contenteditable="false"]),pre,code,kbd,samp,script,style,svg,math,[hidden],[aria-hidden="true"],[translate="no"],.notranslate,[data-lingua-overlay],[data-lingua-translation],[data-lingua-page-ui],[data-lingua-input-trigger],[data-lingua-input-notice],[data-lingua-word-hover]';
  Lingua.settings().then(p=>prefs=p).catch(()=>{});
  chrome.storage.onChanged.addListener((changes,area)=>{if(area==='local'&&changes.settings){prefs=Lingua.mergeSettings(changes.settings.newValue);cache.clear();reset();}});
  function reset(){epoch++;clearTimeout(wait);clearTimeout(leave);wait=leave=null;candidate=null;host?.remove();host=null;}
  function el(tag,text){const n=document.createElement(tag);if(text)n.textContent=text;return n;}
  function wordAt(x,y){
    const hit=document.elementFromPoint(x,y);if(!hit||hit.closest(blocked))return null;
    let node,offset;
    if(document.caretPositionFromPoint){const c=document.caretPositionFromPoint(x,y);node=c?.offsetNode;offset=c?.offset;}
    if(!node&&document.caretRangeFromPoint){const c=document.caretRangeFromPoint(x,y);node=c?.startContainer;offset=c?.startOffset;}
    if(node?.nodeType!==Node.TEXT_NODE||node.parentElement?.closest(blocked))return null;
    const text=node.data;
    // Match only whole Latin-script words, never fragments of accented words or identifiers.
    for(const m of text.matchAll(/[\p{L}\p{M}\p{N}_]+(?:['’\-][\p{L}\p{M}\p{N}_]+)*/gu)){
      const start=m.index,end=start+m[0].length;
      if(offset<start||offset>end||!Lingua.isWord(m[0])||m[0].length<2)continue;
      const range=document.createRange();range.setStart(node,start);range.setEnd(node,end);
      const rect=[...range.getClientRects()].find(r=>x>=r.left&&x<=r.right&&y>=r.top&&y<=r.bottom);
      if(rect)return {word:m[0],node,start,end,rect};
    }
    return null;
  }
  const same=(a,b)=>a&&b&&a.node===b.node&&a.start===b.start&&a.end===b.end&&a.word===b.word;
  function position(r){if(!host)return;const w=host.offsetWidth,h=host.offsetHeight;host.style.left=Math.max(6,Math.min(r.left,innerWidth-w-6))+'px';host.style.top=Math.max(6,r.bottom+6+h<=innerHeight?r.bottom+6:r.top-h-6)+'px';}
  function open(c){
    if(!same(candidate,c)||!prefs.wordHover||!c.node.isConnected||c.node.data.slice(c.start,c.end)!==c.word)return;
    const id=++epoch;host?.remove();host=el('div');host.setAttribute('data-lingua-word-hover','');host.style.cssText='all:initial;position:fixed;z-index:2147483647;';
    const root=host.attachShadow({mode:'closed'}),style=el('style',`:host{all:initial;position:fixed;z-index:2147483647;color-scheme:dark}*{box-sizing:border-box}.card{width:min(280px,calc(100vw - 12px));max-height:calc(100vh - 12px);overflow:auto;background:#18211f;color:#edf5ef;border:1px solid #4b6359;border-radius:10px;padding:12px;box-shadow:0 6px 24px #0005;font:13px/1.5 system-ui,'Microsoft YaHei',sans-serif}.top,.actions{display:flex;align-items:center;gap:8px}.top{justify-content:space-between}.word{font-size:17px;font-weight:700;overflow-wrap:anywhere}.caption{font-size:11px;color:#aab9b3;margin:4px 0}.result{white-space:pre-wrap;overflow-wrap:anywhere;margin:7px 0;font-size:14px}.actions{flex-wrap:wrap}button{font:inherit;color:#a6d8be;background:#26342f;border:1px solid #4b6359;border-radius:5px;padding:4px 8px;cursor:pointer}button:disabled{opacity:.5;cursor:default}[hidden]{display:none!important}`);
    const card=el('section');card.className='card';const top=el('div');top.className='top';const title=el('span',c.word);title.className='word';const x=el('button','×');x.title='关闭查词';x.onclick=reset;top.append(title,x);
    const label=el('div',`英文查词 · ${Lingua.languages[prefs.target]||prefs.target}`);label.className='caption';const result=el('div','正在查词…');result.className='result';result.setAttribute('role','status');const note=el('div');note.className='caption';const actions=el('div');actions.className='actions';const speak=el('button','发音'),save=el('button','收藏'),retry=el('button','重试');save.disabled=true;retry.hidden=true;actions.append(speak,save,retry);card.append(top,label,result,actions,note);root.append(style,card);document.documentElement.append(host);position(c.rect);
    let response=null;const current=()=>id===epoch&&host?.isConnected;
    const message=t=>{if(current()){note.textContent=t;position(c.rect);}};
    speak.onclick=()=>{try{Lingua.speak(c.word);message('正在播放本地发音。');}catch(e){message(e.message);}};
    save.onclick=async()=>{if(!response)return;try{const context=c.node.data.trim().slice(0,1200);await Lingua.saveWord(response,context,location.origin+location.pathname);message('已收藏到生词本。');save.disabled=true;}catch(e){message(e.message);}};
    async function run(){
      if(!current())return;retry.hidden=true;save.disabled=true;result.textContent='正在查词…';note.textContent='';
      const key=JSON.stringify([prefs.quality,prefs.ollamaModel,prefs.target,c.word]);
      try{
        if(cache.has(key))response=cache.get(key);
        else{
          if(job)throw Error('上一条查词仍在进行，请稍后重试。');
          if(Date.now()-lastRequest<1000)throw Error('查词过于频繁，请稍后重试。');
          lastRequest=Date.now();const pending=Lingua.translate(c.word,'en',prefs.target,t=>{if(current()){result.textContent=t;position(c.rect);}});job=pending;
          try{response=await pending;if(current()){cache.set(key,response);if(cache.size>150)cache.delete(cache.keys().next().value);}}finally{if(job===pending)job=null;}
        }
        if(!current())return;result.textContent=response.same?'目标语言为英语，请在插件中更换阅读目标语言。':response.translation;save.disabled=!!response.same;position(c.rect);
      }catch(e){if(current()){result.textContent=e.message||String(e);retry.hidden=false;position(c.rect);}}
    }
    retry.onclick=run;run();
  }
  function laterClose(){clearTimeout(wait);clearTimeout(leave);if(host)leave=setTimeout(reset,450);else reset();}
  document.addEventListener('pointermove',e=>{
    if(!prefs.wordHover||e.pointerType==='touch')return;
    if(e.composedPath().includes(host)){clearTimeout(leave);return;}
    if(e.buttons||e.ctrlKey||e.shiftKey||e.altKey||e.metaKey||!window.getSelection()?.isCollapsed){reset();return;}
    if(document.querySelector('[data-lingua-overlay]')){reset();return;}
    const c=wordAt(e.clientX,e.clientY);
    if(!c){laterClose();return;}
    clearTimeout(leave);
    if(same(candidate,c))return;
    // Give the user time to move across a small gap from the word to its card.
    if(host){clearTimeout(wait);clearTimeout(leave);leave=setTimeout(()=>{reset();candidate=c;wait=setTimeout(()=>open(c),prefs.wordHoverDelay);},300);return;}
    reset();candidate=c;wait=setTimeout(()=>open(c),prefs.wordHoverDelay);
  },{capture:true,passive:true});
  document.addEventListener('pointerdown',e=>{if(!e.composedPath().includes(host))reset();},true);
  document.addEventListener('keydown',e=>{if(e.key==='Escape'||!e.composedPath().includes(host))reset();},true);
  document.addEventListener('scroll',reset,true);document.addEventListener('wheel',reset,{capture:true,passive:true});
  document.documentElement.addEventListener('pointerleave',reset);window.addEventListener('blur',reset);window.addEventListener('resize',reset);
  document.addEventListener('visibilitychange',()=>{if(document.hidden)reset();});
})();
